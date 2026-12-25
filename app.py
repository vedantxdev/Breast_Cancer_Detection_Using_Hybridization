import io, base64, threading, time, json, os, sqlite3, uuid
from datetime import datetime, timezone
import numpy as np, torch, torch.nn as nn, torch.nn.functional as F
import joblib, shap
import matplotlib.cm as cm
from fastapi import FastAPI, UploadFile, File, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from torchvision import models, transforms
from PIL import Image

CLASSES = ["normal", "benign", "malignant"]
THRESHOLD = 0.70  # below this confidence the app says "uncertain"
device = "cpu"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.environ.get("MODELS_DIR", os.path.join(BASE_DIR, "models"))

# --- Load models (files go in ./models/) ---
cnn = models.resnet50(weights=None)
cnn.fc = nn.Linear(2048, 3)
cnn.load_state_dict(torch.load(os.path.join(MODELS_DIR, "resnet50_busi_final.pth"), map_location=device))
cnn.eval()

scaler = joblib.load(os.path.join(MODELS_DIR, "scaler.pkl"))
import xgboost as xgblib
lr = joblib.load(os.path.join(MODELS_DIR, "lr.pkl"))
rf = joblib.load(os.path.join(MODELS_DIR, "rf.pkl"))
booster = xgblib.Booster()
booster.load_model(os.path.join(MODELS_DIR, "xgb_booster.json"))
explainer = shap.TreeExplainer(booster)


def xgb_proba(X):
    return booster.predict(xgblib.DMatrix(X))

# Must match eval_tf from training exactly
tf = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
])

app = FastAPI(title="BreastCare AI API")
lock = threading.Lock()  # hooks are shared state: one request at a time

# [B1] CORS for the React (Vite) frontend (local dev + Vercel production)
_raw_origins = os.environ.get("CORS_ORIGINS", "*").strip()
_cors_origins = ["*"] if _raw_origins == "*" else [o.strip() for o in _raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


def to_b64(arr):
    buf = io.BytesIO()
    Image.fromarray(arr).save(buf, format="PNG")
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()


def ms(t0):
    return round((time.perf_counter() - t0) * 1000, 1)


def infer(img, explain=True):
    """Original prediction pipeline (unchanged maths), with [B4] timers added."""
    timings = {}
    img224 = img.resize((224, 224))
    x = tf(img).unsqueeze(0)

    with lock:
        store = {}

        def hook(m, i, o):
            store["a"] = o
            o.register_hook(lambda g: store.update(g=g))

        h = cnn.layer4[-1].register_forward_hook(hook)
        t = time.perf_counter()
        out = cnn(x)
        feats = store["a"].mean(dim=(2, 3)).detach().numpy()  # 2048-d, same as avgpool
        cnn_probs = F.softmax(out, 1)[0].detach().numpy()
        timings["CNN"] = ms(t)

        t = time.perf_counter()
        Xs = scaler.transform(feats)
        timings["scaler"] = ms(t)
        t = time.perf_counter()
        p_lr = lr.predict_proba(Xs)[0]
        timings["LR"] = ms(t)
        t = time.perf_counter()
        p_rf = rf.predict_proba(Xs)[0]
        timings["RF"] = ms(t)
        t = time.perf_counter()
        p_xgb = xgb_proba(Xs)[0]
        timings["XGB"] = ms(t)
        t = time.perf_counter()
        probs = {
            "CNN": cnn_probs,
            "LR": p_lr,
            "RF": p_rf,
            "XGB": p_xgb,
            "Ensemble": (p_lr + p_rf + p_xgb) / 3,
        }
        c = int(np.argmax(probs["Ensemble"]))
        conf = float(probs["Ensemble"][c])
        timings["Ensemble"] = ms(t)

        if not explain:
            h.remove()
            return {"c": c, "conf": conf, "probs": probs, "timings": timings}

        # Grad-CAM for the ensemble's predicted class
        t = time.perf_counter()
        cnn.zero_grad()
        out[0, c].backward()
        h.remove()
        w = store["g"].mean(dim=(2, 3), keepdim=True)
        cam = torch.relu((w * store["a"]).sum(1, keepdim=True))
        cam = F.interpolate(cam, size=(224, 224), mode="bilinear", align_corners=False)
        cam = cam.squeeze().detach().numpy()
        cam = (cam - cam.min()) / (cam.max() - cam.min() + 1e-8)

    heat = (cm.jet(cam)[..., :3] * 255).astype(np.uint8)
    overlay = (0.5 * np.array(img224) + 0.5 * heat).astype(np.uint8)
    timings["GradCAM"] = ms(t)

    # SHAP on the XGBoost component, for the ensemble's predicted class
    t = time.perf_counter()
    sv = explainer.shap_values(Xs)
    contrib = np.array(sv[c][0] if isinstance(sv, list) else sv[0, :, c])
    top = np.argsort(np.abs(contrib))[::-1][:8]
    timings["SHAP"] = ms(t)

    return {
        "c": c, "conf": conf, "probs": probs, "timings": timings,
        "img224": img224, "heat": heat, "overlay": overlay,
        "contrib": contrib, "top": top,
    }


# ---------------- [B3] History storage (SQLite) ----------------
DB_PATH = os.environ.get("DB_PATH", os.path.join(BASE_DIR, "history.db"))
_db_dir = os.path.dirname(os.path.abspath(DB_PATH))
if _db_dir:
    os.makedirs(_db_dir, exist_ok=True)


def db():
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    return con


with db() as _con:
    _con.execute("""CREATE TABLE IF NOT EXISTS analyses (
        id TEXT PRIMARY KEY,
        created_at TEXT NOT NULL,
        filename TEXT,
        status TEXT NOT NULL,
        label TEXT,
        confidence REAL,
        uncertain INTEGER,
        model_labels TEXT,
        total_ms REAL,
        error TEXT,
        result TEXT
    )""")


def next_analysis_id():
    with db() as con:
        rows = con.execute("SELECT id FROM analyses").fetchall()
    max_num = 0
    for r in rows:
        rid = str(r["id"] or "")
        if rid.startswith("BC-") and rid[3:].isdigit():
            max_num = max(max_num, int(rid[3:]))
    return f"BC-{max_num + 1:04d}"


def save_record(rec, result=None):
    with db() as con:
        con.execute(
            "INSERT INTO analyses VALUES (?,?,?,?,?,?,?,?,?,?,?)",
            (rec["id"], rec["created_at"], rec["filename"], rec["status"],
             rec.get("label"), rec.get("confidence"),
             None if rec.get("uncertain") is None else int(rec["uncertain"]),
             json.dumps(rec.get("model_labels")) if rec.get("model_labels") else None,
             rec.get("total_ms"), rec.get("error"),
             json.dumps(result) if result is not None else None),
        )


def row_summary(r):
    return {
        "id": r["id"], "created_at": r["created_at"], "filename": r["filename"],
        "status": r["status"], "label": r["label"], "confidence": r["confidence"],
        "uncertain": None if r["uncertain"] is None else bool(r["uncertain"]),
        "model_labels": json.loads(r["model_labels"]) if r["model_labels"] else None,
        "total_ms": r["total_ms"], "error": r["error"],
    }


FRONTEND_DIST = os.path.join(os.path.dirname(os.path.abspath(__file__)), "frontend", "dist")


@app.get("/health")
@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "service": "BreastCare AI API",
        "device": device,
        "classes": CLASSES,
    }


@app.get("/")
def home():
    dist_index = os.path.join(FRONTEND_DIST, "index.html")
    if os.path.exists(dist_index):
        return FileResponse(dist_index)
    return {
        "service": "BreastCare AI API",
        "status": "ok",
        "health": "/health",
        "docs": "/docs",
    }


@app.post("/predict")
@app.post("/api/predict")
def predict(file: UploadFile = File(...)):
    t_start = time.perf_counter()
    rec = {
        "id": next_analysis_id(),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "filename": file.filename,
    }
    try:
        img = Image.open(io.BytesIO(file.file.read())).convert("RGB")
    except Exception:
        save_record({**rec, "status": "failed", "error": "Could not read this file as an image.",
                     "total_ms": ms(t_start)})
        raise HTTPException(400, "Could not read this file as an image.")

    try:
        r = infer(img)
    except Exception as e:
        save_record({**rec, "status": "failed", "error": f"Inference error: {e}", "total_ms": ms(t_start)})
        raise HTTPException(500, "The model failed to process this image.")

    c, conf, probs, contrib, top = r["c"], r["conf"], r["probs"], r["contrib"], r["top"]
    model_labels = {k: CLASSES[int(np.argmax(v))] for k, v in probs.items()}
    total = ms(t_start)

    result = {
        "label": CLASSES[c],
        "confidence": conf,
        "uncertain": conf < THRESHOLD,
        "models": {k: [float(p) for p in v] for k, v in probs.items()},
        "classes": CLASSES,
        "original": to_b64(np.array(r["img224"])),
        "gradcam": to_b64(r["overlay"]),
        "shap": [{"feature": f"f{int(j)}", "value": float(contrib[j])} for j in top],
        # --- additive fields ---
        "heatmap": to_b64(r["heat"]),          # [B2]
        "timings_ms": {**r["timings"], "total": total},  # [B4]
        "id": rec["id"],
        "created_at": rec["created_at"],
        "filename": rec["filename"],
        "threshold": THRESHOLD,
    }
    save_record({**rec, "status": "completed", "label": CLASSES[c], "confidence": conf,
                 "uncertain": conf < THRESHOLD, "model_labels": model_labels, "total_ms": total},
                result)
    return result


@app.get("/api/history")
def history(limit: int = Query(1000, ge=1, le=10000)):
    with db() as con:
        rows = con.execute(
            "SELECT * FROM analyses ORDER BY created_at DESC LIMIT ?", (limit,)).fetchall()
    return [row_summary(r) for r in rows]


@app.get("/api/history/{analysis_id}")
def history_item(analysis_id: str):
    with db() as con:
        r = con.execute("SELECT * FROM analyses WHERE id = ?", (analysis_id,)).fetchone()
    if r is None:
        raise HTTPException(404, "Analysis not found.")
    out = row_summary(r)
    out["result"] = json.loads(r["result"]) if r["result"] else None
    return out


@app.delete("/api/history/{analysis_id}")
def history_delete(analysis_id: str):
    with db() as con:
        n = con.execute("DELETE FROM analyses WHERE id = ?", (analysis_id,)).rowcount
    if n == 0:
        raise HTTPException(404, "Analysis not found.")
    return {"deleted": analysis_id}


@app.get("/api/stats")
def stats():
    with db() as con:
        rows = [row_summary(r) for r in con.execute("SELECT * FROM analyses").fetchall()]
    done = [r for r in rows if r["status"] == "completed"]
    by_label = {k: sum(1 for r in done if r["label"] == k) for k in CLASSES}
    times = [r["total_ms"] for r in done if r["total_ms"] is not None]
    daily = {}
    for r in rows:
        d = r["created_at"][:10]
        e = daily.setdefault(d, {"date": d, "normal": 0, "benign": 0, "malignant": 0, "failed": 0})
        if r["status"] == "completed":
            e[r["label"]] += 1
        else:
            e["failed"] += 1
    return {
        "total": len(rows),
        "completed": len(done),
        "failed": len(rows) - len(done),
        "uncertain": sum(1 for r in done if r["uncertain"]),
        "by_label": by_label,
        "avg_total_ms": round(sum(times) / len(times), 1) if times else None,
        "daily": sorted(daily.values(), key=lambda e: e["date"]),
    }


# ---------------- [B5] Offline evaluation metrics ----------------
METRICS_PATH = os.environ.get("METRICS_PATH", os.path.join(BASE_DIR, "reports", "metrics.json"))


@app.get("/api/metrics")
def metrics():
    if not os.path.exists(METRICS_PATH):
        raise HTTPException(404, "No evaluation report yet. Run: python evaluate.py")
    with open(METRICS_PATH, encoding="utf-8") as f:
        return json.load(f)


# ---------------- [B6] Model / pipeline info ----------------
@app.get("/api/info")
def info():
    return {
        "name": "BreastCare AI",
        "classes": CLASSES,
        "threshold": THRESHOLD,
        "device": device,
        "input_size": [224, 224],
        "normalization": {"mean": [0.485, 0.456, 0.406], "std": [0.229, 0.224, 0.225]},
        "models": [
            {"key": "CNN", "name": "ResNet50 (CNN)", "file": "resnet50_busi_final.pth",
             "role": "End-to-end classifier; feature extractor (2048-d layer4 GAP); Grad-CAM source"},
            {"key": "LR", "name": "Logistic Regression", "file": "lr.pkl",
             "role": "Classifier on scaled CNN features"},
            {"key": "RF", "name": "Random Forest", "file": "rf.pkl",
             "role": "Classifier on scaled CNN features"},
            {"key": "XGB", "name": "XGBoost", "file": "xgb_booster.json",
             "role": "Classifier on scaled CNN features; SHAP source"},
            {"key": "Ensemble", "name": "Ensemble (soft vote)", "file": None,
             "role": "Mean of LR, RF and XGB probabilities; final decision"},
        ],
        "ensemble_members": ["LR", "RF", "XGB"],
        "gradcam": {"model": "CNN", "layer": "layer4[-1]", "target": "ensemble predicted class"},
        "shap": {"model": "XGB", "explainer": "TreeExplainer", "top_k": 8,
                 "target": "ensemble predicted class"},
    }


# ---------------- Serve Built React Frontend (SPA) ----------------
_assets_dir = os.path.join(FRONTEND_DIST, "assets")
if os.path.isdir(_assets_dir):
    app.mount("/assets", StaticFiles(directory=_assets_dir), name="assets")


@app.get("/{full_path:path}")
def spa_fallback(full_path: str):
    if full_path.startswith("api/"):
        raise HTTPException(404, "API endpoint not found.")
    candidate = os.path.normpath(os.path.join(FRONTEND_DIST, full_path))
    if candidate.startswith(FRONTEND_DIST) and os.path.isfile(candidate):
        return FileResponse(candidate)
    dist_index = os.path.join(FRONTEND_DIST, "index.html")
    if os.path.exists(dist_index):
        return FileResponse(dist_index)
    raise HTTPException(500, "Frontend build not found. Run: cd frontend && npm run build")
