import type { ClassName, ModelKey } from "@/api/types";

export const MODEL_ORDER: ModelKey[] = ["CNN", "LR", "RF", "XGB", "Ensemble"];

export const MODEL_LABELS: Record<ModelKey, string> = {
  CNN: "CNN / ResNet50",
  LR: "Logistic Regression",
  RF: "Random Forest",
  XGB: "XGBoost",
  Ensemble: "Ensemble",
};

export const MODEL_SHORT: Record<ModelKey, string> = {
  CNN: "CNN",
  LR: "LR",
  RF: "RF",
  XGB: "XGB",
  Ensemble: "Ensemble",
};

export const CLASS_META: Record<
  ClassName,
  {
    label: string;
    color: string;
    badgeBg: string;
    badgeText: string;
    ring: string;
    dot: string;
  }
> = {
  normal: {
    label: "Normal",
    color: "#465FFF",
    badgeBg: "bg-brand-50 dark:bg-brand-500/15",
    badgeText: "text-brand-600 dark:text-brand-400",
    ring: "border-brand-200 dark:border-brand-500/30",
    dot: "bg-brand-500",
  },
  benign: {
    label: "Benign",
    color: "#12B76A",
    badgeBg: "bg-emerald-50 dark:bg-emerald-500/15",
    badgeText: "text-emerald-700 dark:text-emerald-400",
    ring: "border-emerald-200 dark:border-emerald-500/30",
    dot: "bg-emerald-500",
  },
  malignant: {
    label: "Malignant",
    color: "#F04438",
    badgeBg: "bg-red-50 dark:bg-red-500/15",
    badgeText: "text-red-700 dark:text-red-400",
    ring: "border-red-200 dark:border-red-500/30",
    dot: "bg-red-500",
  },
};

export const UNCERTAIN_META = {
  label: "Uncertain",
  color: "#F79009",
  badgeBg: "bg-amber-50 dark:bg-amber-500/15",
  badgeText: "text-amber-700 dark:text-amber-400",
  ring: "border-amber-200 dark:border-amber-500/30",
  dot: "bg-amber-500",
};

export function formatPct(v: number | null | undefined, digits = 1): string {
  if (v === null || v === undefined || Number.isNaN(v)) return "—";
  return `${(v * 100).toFixed(digits)}%`;
}

export function formatMs(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || Number.isNaN(ms)) return "—";
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)} s`;
  return `${Math.round(ms)} ms`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(d);
}

export function topClassFromProbs(
  probs: number[],
  classes: ClassName[] = ["normal", "benign", "malignant"],
): { label: ClassName; score: number; index: number } {
  let bestIdx = 0;
  for (let i = 1; i < probs.length; i++) {
    if (probs[i] > probs[bestIdx]) bestIdx = i;
  }
  return {
    label: classes[bestIdx] ?? "normal",
    score: probs[bestIdx] ?? 0,
    index: bestIdx,
  };
}
