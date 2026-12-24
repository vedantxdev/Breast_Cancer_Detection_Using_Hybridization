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
    color: "#2563EB",
    badgeBg: "bg-blue-50 dark:bg-blue-500/16",
    badgeText: "text-blue-700 dark:text-blue-300",
    ring: "border-blue-200 dark:border-blue-500/30",
    dot: "bg-blue-600 dark:bg-blue-400",
  },
  benign: {
    label: "Benign",
    color: "#0E7C7B",
    badgeBg: "bg-[#E6F4F3] dark:bg-[#2AA6A4]/16",
    badgeText: "text-[#0B5F5E] dark:text-[#5EEAD4]",
    ring: "border-[#99D3CF] dark:border-[#2AA6A4]/30",
    dot: "bg-[#0E7C7B] dark:bg-[#2AA6A4]",
  },
  malignant: {
    label: "Malignant",
    color: "#C94A38",
    badgeBg: "bg-[#FDF0EE] dark:bg-[#E86B58]/16",
    badgeText: "text-[#A83222] dark:text-[#FCA5A5]",
    ring: "border-[#F5C6BE] dark:border-[#E86B58]/30",
    dot: "bg-[#C94A38] dark:bg-[#E86B58]",
  },
};

export const UNCERTAIN_META = {
  label: "Uncertain",
  color: "#D97706",
  badgeBg: "bg-amber-50 dark:bg-amber-500/16",
  badgeText: "text-amber-800 dark:text-amber-300",
  ring: "border-amber-200 dark:border-amber-500/30",
  dot: "bg-amber-600 dark:bg-amber-400",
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
