export type ClassName = "normal" | "benign" | "malignant";

export type ModelKey = "CNN" | "LR" | "RF" | "XGB" | "Ensemble";

export interface ShapContribution {
  feature: string;
  value: number;
}

export interface PredictionTimings {
  CNN?: number;
  scaler?: number;
  LR?: number;
  RF?: number;
  XGB?: number;
  Ensemble?: number;
  GradCAM?: number;
  SHAP?: number;
  total?: number;
}

export interface PredictionResponse {
  id: string;
  created_at: string;
  filename: string;
  label: ClassName;
  confidence: number;
  uncertain: boolean;
  threshold: number;
  models: Record<ModelKey, number[]>;
  classes: ClassName[];
  original: string;
  gradcam: string;
  heatmap?: string;
  shap: ShapContribution[];
  timings_ms?: PredictionTimings;
}

export interface HistorySummary {
  id: string;
  created_at: string;
  filename: string | null;
  status: "completed" | "failed";
  label: ClassName | null;
  confidence: number | null;
  uncertain: boolean | null;
  model_labels: Record<ModelKey, ClassName> | null;
  total_ms: number | null;
  error: string | null;
}

export interface HistoryDetail extends HistorySummary {
  result: PredictionResponse | null;
}

export interface DailyActivity {
  date: string;
  normal: number;
  benign: number;
  malignant: number;
  failed: number;
}

export interface DashboardStats {
  total: number;
  completed: number;
  failed: number;
  uncertain: number;
  by_label: Record<ClassName, number>;
  avg_total_ms: number | null;
  daily: DailyActivity[];
}

export interface PerClassMetrics {
  precision: number;
  recall: number;
  f1: number;
  support: number;
}

export interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  roc_auc: number | null;
  confusion_matrix: number[][];
  per_class: Record<ClassName, PerClassMetrics>;
  mean_score_correct: number | null;
  mean_score_wrong: number | null;
  below_threshold: number;
  mean_time_ms: number | null;
}

export interface EvaluationReport {
  generated_at: string;
  dataset: string;
  n: number;
  class_counts: Record<ClassName, number>;
  classes: ClassName[];
  threshold: number;
  averaging: string;
  caveat: string;
  models: Record<ModelKey, ModelMetrics>;
}

export interface ModelDescriptor {
  key: ModelKey;
  name: string;
  file: string | null;
  role: string;
}

export interface ApiInfo {
  name: string;
  classes: ClassName[];
  threshold: number;
  device: string;
  input_size: [number, number];
  normalization: { mean: number[]; std: number[] };
  models: ModelDescriptor[];
  ensemble_members: ModelKey[];
  gradcam: { model: string; layer: string; target: string };
  shap: { model: string; explainer: string; top_k: number; target: string };
}

export type ModelRunState = "waiting" | "processing" | "completed" | "failed";
