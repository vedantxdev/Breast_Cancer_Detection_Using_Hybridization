"""Offline evaluation of every model in the existing pipeline on ./test_images.

Uses app.infer() so preprocessing and model maths are exactly the served ones.
Ground truth comes from the filename prefix (e.g. "benign__benign (104).png").
Writes reports/metrics.json, which the API serves at GET /metrics.

Run:  python evaluate.py
"""
import glob, json, os, time
from datetime import datetime, timezone
import numpy as np
from PIL import Image
from sklearn.metrics import (accuracy_score, precision_recall_fscore_support,
                             roc_auc_score, confusion_matrix)
from app import infer, CLASSES, THRESHOLD

files = sorted(glob.glob("test_images/*.png"))
print("images found:", len(files))
y_true, probs, times = [], {}, {}
for i, p in enumerate(files, 1):
    y_true.append(CLASSES.index(os.path.basename(p).split("__")[0]))
    r = infer(Image.open(p).convert("RGB"), explain=False)
    for k, v in r["probs"].items():
        probs.setdefault(k, []).append(np.asarray(v, dtype=float))
    for k, v in r["timings"].items():
        times.setdefault(k, []).append(v)
    if i % 20 == 0:
        print(f"  {i}/{len(files)}")

y = np.array(y_true)
report = {
    "generated_at": datetime.now(timezone.utc).isoformat(),
    "dataset": "test_images (BUSI held-out images shipped with the project)",
    "n": int(len(y)),
    "class_counts": {c: int((y == i).sum()) for i, c in enumerate(CLASSES)},
    "classes": CLASSES,
    "threshold": THRESHOLD,
    "averaging": "macro",
    "caveat": ("Labels come from filenames. It cannot be verified from this repository "
               "that these images were excluded from training."),
    "models": {},
}
for k, P in probs.items():
    P = np.vstack(P)
    pred = P.argmax(1)
    pr, rc, f1, sup = precision_recall_fscore_support(y, pred, labels=[0, 1, 2], zero_division=0)
    mp, mr, mf, _ = precision_recall_fscore_support(y, pred, average="macro", zero_division=0)
    try:
        auc = float(roc_auc_score(y, P, multi_class="ovr", average="macro"))
    except ValueError:
        auc = None
    conf = P.max(1)
    report["models"][k] = {
        "accuracy": float(accuracy_score(y, pred)),
        "precision": float(mp), "recall": float(mr), "f1": float(mf),
        "roc_auc": auc,
        "confusion_matrix": confusion_matrix(y, pred, labels=[0, 1, 2]).tolist(),
        "per_class": {c: {"precision": float(pr[i]), "recall": float(rc[i]),
                          "f1": float(f1[i]), "support": int(sup[i])}
                      for i, c in enumerate(CLASSES)},
        "mean_score_correct": float(conf[pred == y].mean()) if (pred == y).any() else None,
        "mean_score_wrong": float(conf[pred != y].mean()) if (pred != y).any() else None,
        "below_threshold": int((conf < THRESHOLD).sum()),
        "mean_time_ms": float(np.mean(times[k])) if k in times else None,
    }
    m = report["models"][k]
    print(f"{k:9s} acc={m['accuracy']:.3f} f1={m['f1']:.3f} auc={m['roc_auc']}")

os.makedirs("reports", exist_ok=True)
with open("reports/metrics.json", "w", encoding="utf-8") as f:
    json.dump(report, f, indent=2)
print("wrote reports/metrics.json")
