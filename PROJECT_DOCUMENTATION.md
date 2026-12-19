# BreastCare AI — Project Documentation

## Purpose and scope

BreastCare AI is a student/research prototype for classifying breast ultrasound images into **normal**, **benign**, or **malignant** categories. It combines a ResNet50 image feature extractor with three traditional classifiers and provides model agreement, Grad-CAM, SHAP, evaluation, and analysis history views. It is not a medical device and must not be used to diagnose or rule out cancer.

This guide describes the repository as inspected on 19 December 2026. It distinguishes implemented behavior from planned ideas in the supplied master prompt. The attached image screenshot mentioned in that prompt was not found among the available attachment files, so no screenshot is embedded here. The current frontend pages are described from their source files; capture the running app to add visual screenshots later.

## Repository map

| Path | Role |
|---|---|
| `app.py` | FastAPI application, model loading, inference, explanations, SQLite history, stats/info/metrics endpoints |
| `app_original_backup.py` | Earlier backend snapshot; useful for comparison, not the active API |
| `evaluate.py` | Offline evaluation using `app.infer(..., explain=False)` and filename-derived labels |
| `check_conf.py` | TestClient confidence/accuracy check across `test_images` |
| `requirements.txt` | Python packages; scikit-learn and XGBoost version placeholders need replacement |
| `models/` | ResNet50 weights, scaler, LR/RF/XGB artifacts, and ensemble artifact |
| `BUSI/` | BUSI dataset files (images and label images) |
| `test_images/` | Evaluation images with labels encoded in filename prefixes |
| `reports/metrics.json` | Stored evaluation metrics served by `/metrics` |
| `history.db` | SQLite analysis records/results |
| `index.html` | Older standalone upload interface (served by `app.py` at `/`) |
| `legacy_index_backup.html` | Backup of the older standalone interface |
| `frontend/` | React 19 + TypeScript + Vite + Tailwind 4 dashboard application |

The frontend route tree in `frontend/src/App.tsx` includes Dashboard, New Analysis, Results (including `/results/:id`), Model Comparison, History, Explainability, Performance Analytics, and Dataset Information. Layout components include `AppLayout`, `AnimatedSidebar`, and `GlassHeader`. The app entry configures theme, internationalization, motion reduced-motion preference, analysis context, and tooltips.

## Backend and prediction pipeline

### Startup and configuration

The documented command is `python -m uvicorn app:app --reload`, run from the project root with its Python environment active. Models are loaded when `app.py` imports. The backend sets `device = "cpu"`. CORS explicitly allows localhost/127.0.0.1 on Vite ports 5173 and preview port 4173. The old standalone HTML is returned from `GET /` using `FileResponse("index.html")`.

### Input preprocessing

`POST /predict` expects a multipart upload with field name **`file`**. PIL opens the bytes and converts the image to RGB. ResNet50 input is resized to 224×224, converted to a tensor, then normalized with ImageNet channel means `[0.485, 0.456, 0.406]` and standard deviations `[0.229, 0.224, 0.225]`. The same forward pass extracts average-pooled layer4 activations (2048 features); the saved scaler transforms them before LR, RF, and XGBoost inference.

### Models and ensemble

| Key | Implementation | Role |
|---|---|---|
| CNN | ResNet50 (`resnet50_busi_final.pth`) | End-to-end classifier and feature extractor; Grad-CAM source |
| LR | Logistic Regression (`lr.pkl`) | Classifier on scaled CNN features |
| RF | Random Forest (`rf.pkl`) | Classifier on scaled CNN features |
| XGB | XGBoost (`xgb_booster.json`) | Classifier on scaled CNN features; SHAP explainer source |
| Ensemble | Mean of LR, RF, XGB class scores | Final predicted class and confidence |

The final class is the argmax of the ensemble score vector. Despite CNN being shown alongside the other models, **CNN scores are not included in the ensemble**. `THRESHOLD = 0.70`; below it the response sets `uncertain=true`. This threshold is a UI/application rule, not proof of calibrated confidence.

### Explainability outputs

- **Grad-CAM:** hooks ResNet50 `layer4[-1]`, backpropagates the ensemble-selected class through CNN, produces a heatmap and blended overlay. It explains image regions influential to CNN for that class, not a tumor boundary or segmentation.
- **SHAP:** `shap.TreeExplainer` on XGBoost; returns up to eight features ranked by absolute contribution for the ensemble-selected class. Feature IDs such as `f123` refer to abstract CNN-derived dimensions, not human-readable clinical characteristics.
- **Agreement:** per-model vectors are returned, allowing each model's top class to be compared with the ensemble. Labels are categories; score vectors are model scores and should not be called validated clinical probabilities without calibration evidence.

## API reference

| Method / route | Behavior |
|---|---|
| `GET /` | Serves root `index.html` (older UI) |
| `POST /predict` | Accepts multipart `file`; returns prediction, scores, explanations, timings, ID, and timestamp |
| `GET /history?limit=1000` | Newest analysis summaries; limit 1–10,000 |
| `GET /history/{analysis_id}` | Summary plus stored result payload |
| `DELETE /history/{analysis_id}` | Deletes a record or returns 404 |
| `GET /stats` | Counts, label distribution, failures, uncertain count, average runtime, daily counts |
| `GET /metrics` | Returns `reports/metrics.json`, or 404 when absent |
| `GET /api/info` | Classes, threshold, device, input preprocessing, available models and explanation metadata |

Successful prediction response fields include `label`, `confidence`, `uncertain`, `models` (score arrays), `classes`, `original` (PNG data URL), `gradcam` (overlay data URL), `heatmap` (PNG data URL), `shap` (feature/value list), `timings_ms`, `id`, `created_at`, `filename`, and `threshold`. Invalid image bytes return HTTP 400. Inference failure returns HTTP 500 with a general message; failure details are recorded in history. No streaming or per-model incremental progress endpoint exists: one synchronous `/predict` response arrives when inference and explanations finish. Therefore UI progress can honestly be indeterminate during the request, not measured percentage per model.

History is SQLite at relative path `history.db`; records include status, label, confidence, uncertainty, model labels, elapsed time, error, and serialized result. Paths for models, database, index, and metrics are relative to the process working directory, so start the backend from the repository root.

## Frontend screens and UI documentation

The current React frontend is a separate Vite application in `frontend/`; its UI is not the root `index.html`. The source has pages/components for:

| Screen | Source | Intended content / data source |
|---|---|---|
| Dashboard | `frontend/src/pages/DashboardPage.tsx` | Summary and recent analysis view, using backend statistics/history where wired |
| New Analysis | `frontend/src/pages/NewAnalysisPage.tsx` | Image selection/preview and prediction workflow |
| Results | `frontend/src/pages/ResultsPage.tsx` | Prediction details and available explanation outputs |
| Model Comparison | `frontend/src/pages/ModelComparisonPage.tsx` | Stored evaluation metrics and model comparisons |
| Prediction History | `frontend/src/pages/HistoryPage.tsx` | Search/filter/table interactions and API history |
| Explainability | `frontend/src/pages/ExplainabilityPage.tsx` | Grad-CAM/SHAP and model agreement content |
| Performance Analytics | `frontend/src/pages/PerformanceAnalyticsPage.tsx` | `/stats` and `/metrics` analytics |
| Dataset Information | `frontend/src/pages/DatasetInfoPage.tsx` | Dataset and pipeline information |

Shared shell: `frontend/src/components/layout/AppLayout.tsx`, `AnimatedSidebar.tsx`, `GlassHeader.tsx`. Shared analysis state: `frontend/src/contexts/analysis-context.tsx`. Styling/theme: `frontend/src/index.css` and `theme-context.tsx`. The project has Motion, Lucide, ApexCharts, and TailAdmin UI components available. The supplied design prompt asks for TailAdmin Logistics structure and selectively applied glass effects, with reduced-motion support. Treat screenshots and product design claims as references; do not assume a control is functional until verified in the running app.

### Existing legacy screen

`legacy_index_backup.html` and root `index.html` implement a compact upload-and-result interface: drag/drop or click to upload, original and Grad-CAM images, predicted verdict and confidence/uncertainty, class-score bars for CNN/LR/RF/XGB/Ensemble, SHAP contribution bars, and research disclaimer. It calls `/predict` using field `file`. It does not provide a full analytics dashboard or separate history/metrics screens.

### Screenshot inventory

No uploaded UI screenshot was available in the attachment directory during documentation creation. To add reliable visual documentation, run the frontend and capture Dashboard, New Analysis (empty and selected image), completed Results, History, Model Comparison, Explainability, Performance Analytics, and Dataset Information at desktop and mobile widths. Use a non-sensitive sample image and label whether the screenshot contains real backend output or a static empty state. Do not place patient-identifiable data in documentation.

## Evaluation results and interpretation

`reports/metrics.json` records a 117-image BUSI evaluation set: 20 normal, 66 benign, 31 malignant. Ground truth is parsed from filename prefixes. The report itself cautions that repository evidence cannot establish that these images were excluded from training. Therefore these are **reported results on this project set**, not demonstrated independent clinical generalization.

| Model | Accuracy | Macro precision | Macro recall | Macro F1 | Macro ROC-AUC |
|---|---:|---:|---:|---:|---:|
| CNN | 81.2% | 79.5% | 82.0% | 80.6% | 92.4% |
| LR | 77.8% | 75.4% | 80.0% | 77.2% | 90.2% |
| RF | 82.1% | 81.4% | 83.1% | 82.0% | 91.7% |
| XGB | 82.9% | 82.9% | 83.6% | 83.1% | 91.2% |
| Ensemble | 81.2% | 79.9% | 82.6% | 81.0% | 91.8% |

The ensemble confusion matrix (actual rows, predicted columns ordered normal/benign/malignant) is `[[17,3,0],[4,52,10],[0,5,26]]`. It missed 5 of 31 malignant samples (malignant recall 83.9% on this set). The single strongest accuracy in this report is XGB at 82.9%; the ensemble did not beat it on this evaluation set. The evaluation file `check_conf.py` also reports 81.2% accuracy, and among predictions at >=95% score, 79 images had 87.3% accuracy, including 10 incorrect predictions. High scores should not be presented as guarantees.

Priorities for stronger evidence: confirm patient-level train/validation/test separation and no image leakage; evaluate on a larger independent external set; report class-specific sensitivity and specificity with confidence intervals; assess calibration and select operating thresholds on validation data; document dataset provenance and preprocessing. Malignant misses deserve particular review. The dataset imbalance makes accuracy alone inadequate.

## Dataset, limitations, and responsible use

The repository identifies the data as BUSI breast ultrasound, with image and label directories. The checked-in metric report identifies `test_images` as BUSI held-out images but explicitly says non-overlap with training cannot be verified. Do not infer patient independence, acquisition diversity, or formal external validation from folder names. The API reports RGB conversion, resizing, ImageNet normalization, and 224×224 model input.

Known limitations include small evaluation sample, uncertain split provenance, class imbalance, no calibration evidence, CPU-only inference configuration, synchronous request processing, no true progress telemetry, and abstract SHAP features. The project disclaimer should remain visible: **“This application is an experimental educational research prototype. It is not a medical device and must not be used to diagnose or rule out breast cancer.”**

## Environment and run notes

Backend command (from project root):

```powershell
python -m uvicorn app:app --reload
```

Frontend commands (from `frontend/`):

```powershell
npm install
npm run dev
```

Backend requirements currently contain `scikit-learn==REPLACE_ME` and `xgboost==REPLACE_ME`; replace these with the artifact-compatible versions before relying on a fresh environment. A frontend API base URL such as `VITE_API_BASE_URL=http://127.0.0.1:8000` is requested by the design prompt; confirm the frontend actually reads it before assuming it is wired. Backend CORS already includes Vite origins.

## Instructions for future ChatGPT questions

When asking ChatGPT to work on this project, include this document and the relevant source files. State the goal, whether you want advice/documentation/UI changes/backend changes, and whether it may modify files. Ask it to inspect actual code before claiming functionality, use real API outputs only, preserve trained models and inference math unless explicitly authorized, and clearly distinguish measured results from design plans. For UI tasks, attach current screenshots and name the target screen. For accuracy questions, include the evaluation split/provenance if known and request per-class analysis rather than accuracy alone. Never request or present the prototype as a diagnostic substitute.

Useful prompts:

- “Review the evaluation methodology and identify leakage risks. Do not edit files.”
- “Audit the frontend screen against the actual API schema and list unsupported controls.”
- “Improve the dashboard UI while preserving the backend and model files. First propose the file-level plan.”
- “Explain this confusion matrix and malignant-class recall for a student presentation, including limitations.”
- “Create a reproducible, patient-level evaluation protocol; do not claim metrics until it is run on verified splits.”

