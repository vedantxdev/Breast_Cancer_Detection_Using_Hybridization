import io, base64, threading
import numpy as np, torch, torch.nn as nn, torch.nn.functional as F
import joblib, shap
import matplotlib.cm as cm
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import FileResponse
from torchvision import models, transforms
from PIL import Image

CLASSES = ["normal", "benign", "malignant"]
THRESHOLD = 0.70  # below this confidence the app says "uncertain"
device = "cpu"

# --- Load models (files go in ./models/) ---
cnn = models.resnet50(weights=None)
cnn.fc = nn.Linear(2048, 3)
cnn.load_state_dict(torch.load("models/resnet50_busi_final.pth", map_location=device))
cnn.eval()

scaler = joblib.load("models/scaler.pkl")
import xgboost as xgblib
lr = joblib.load("models/lr.pkl")
rf = joblib.load("models/rf.pkl")
booster = xgblib.Booster()
booster.load_model("models/xgb_booster.json")
explainer = shap.TreeExplainer(booster)


def xgb_proba(X):
    return booster.predict(xgblib.DMatrix(X))

# Must match eval_tf from training exactly
tf = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
])

app = FastAPI()
lock = threading.Lock()  # hooks are shared state: one request at a time


def to_b64(arr):
    buf = io.BytesIO()
    Image.fromarray(arr).save(buf, format="PNG")
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()


@app.get("/")
def home():
    return FileResponse("index.html")


@app.post("/predict")
def predict(file: UploadFile = File(...)):
    try:
        img = Image.open(io.BytesIO(file.file.read())).convert("RGB")
    except Exception:
        raise HTTPException(400, "Could not read this file as an image.")
    img224 = img.resize((224, 224))
    x = tf(img).unsqueeze(0)

    with lock:
        store = {}

        def hook(m, i, o):
            store["a"] = o
            o.register_hook(lambda g: store.update(g=g))

        h = cnn.layer4[-1].register_forward_hook(hook)
        out = cnn(x)
        feats = store["a"].mean(dim=(2, 3)).detach().numpy()  # 2048-d, same as avgpool
        cnn_probs = F.softmax(out, 1)[0].detach().numpy()

        Xs = scaler.transform(feats)
        p_lr = lr.predict_proba(Xs)[0]
        p_rf = rf.predict_proba(Xs)[0]
        p_xgb = xgb_proba(Xs)[0]
        probs = {
            "CNN": cnn_probs,
            "LR": p_lr,
            "RF": p_rf,
            "XGB": p_xgb,
            "Ensemble": (p_lr + p_rf + p_xgb) / 3,
        }
        c = int(np.argmax(probs["Ensemble"]))
        conf = float(probs["Ensemble"][c])

        # Grad-CAM for the ensemble's predicted class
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

    # SHAP on the XGBoost component, for the ensemble's predicted class
    sv = explainer.shap_values(Xs)
    contrib = np.array(sv[c][0] if isinstance(sv, list) else sv[0, :, c])
    top = np.argsort(np.abs(contrib))[::-1][:8]

    return {
        "label": CLASSES[c],
        "confidence": conf,
        "uncertain": conf < THRESHOLD,
        "models": {k: [float(p) for p in v] for k, v in probs.items()},
        "classes": CLASSES,
        "original": to_b64(np.array(img224)),
        "gradcam": to_b64(overlay),
        "shap": [{"feature": f"f{int(j)}", "value": float(contrib[j])} for j in top],
    }
