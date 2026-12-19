import glob, os
import numpy as np
from fastapi.testclient import TestClient
from app import app

client = TestClient(app)
res = []
files = sorted(glob.glob("test_images/*.png"))
print("images found:", len(files))

for p in files:
    true = os.path.basename(p).split("__")[0]
    with open(p, "rb") as f:
        r = client.post("/predict", files={"file": f}).json()
    res.append((true == r["label"], r["confidence"]))

ok = np.array([a for a, _ in res])
conf = np.array([c for _, c in res])
print("accuracy:", ok.mean().round(3), "n =", len(ok))
print("mean confidence, correct:", conf[ok].mean().round(3),
      "| wrong:", conf[~ok].mean().round(3))
hi = conf >= 0.95
print(f"confidence >= 95%: {hi.sum()} images, accuracy among them: {ok[hi].mean().round(3)}")
print("wrong predictions with confidence >= 95%:", int((hi & ~ok).sum()))
