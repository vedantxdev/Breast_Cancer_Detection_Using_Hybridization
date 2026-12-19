import type { ClassName, ModelKey, PredictionResponse } from "@/api/types";
import { cn } from "@/utils";
import {
  CLASS_META,
  formatPct,
  MODEL_ORDER,
  MODEL_SHORT,
  topClassFromProbs,
} from "@/utils/format";
import { CircleCheck, CircleX } from "lucide-react";
import { motion } from "motion/react";

interface ModelAgreementChartProps {
  result: PredictionResponse;
}

export function ModelAgreementChart({ result }: ModelAgreementChartProps) {
  const classes: ClassName[] = result.classes ?? [
    "normal",
    "benign",
    "malignant",
  ];
  const ensembleClass = result.label;
  const availableKeys = MODEL_ORDER.filter((k) => Boolean(result.models[k]));

  const agreeingCount = availableKeys.filter((k) => {
    const top = topClassFromProbs(result.models[k], classes);
    return top.label === ensembleClass;
  }).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600 dark:text-gray-300">
          {classes.map((c) => (
            <span key={c} className="inline-flex items-center gap-1.5">
              <span
                className="size-2.5 rounded-xs"
                style={{ backgroundColor: CLASS_META[c].color }}
              />
              {CLASS_META[c].label}
            </span>
          ))}
        </div>
        <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700 dark:bg-white/10 dark:text-gray-300">
          {agreeingCount}/{availableKeys.length} agree with Ensemble
        </span>
      </div>

      <div className="space-y-3">
        {availableKeys.map((key: ModelKey, idx) => {
          const probs = result.models[key];
          const top = topClassFromProbs(probs, classes);
          const agrees = top.label === ensembleClass;
          const meta = CLASS_META[top.label];

          return (
            <div
              key={key}
              className="grid grid-cols-1 gap-2 rounded-xl border border-gray-100 bg-gray-50/70 p-3 sm:grid-cols-[88px_1fr_140px] sm:items-center dark:border-gray-800 dark:bg-white/3"
            >
              <div className="flex items-center justify-between sm:block">
                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                  {MODEL_SHORT[key]}
                </span>
                <span className="text-[11px] text-gray-500 sm:block dark:text-gray-400">
                  {key === "Ensemble" ? "LR+RF+XGB" : "Completed"}
                </span>
              </div>

              {/* Stacked class score bar */}
              <div className="space-y-1">
                <div
                  className="flex h-3 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800"
                  role="img"
                  aria-label={`${key} scores: ${classes
                    .map((c, i) => `${c} ${formatPct(probs[i], 0)}`)
                    .join(", ")}`}
                >
                  {probs.map((p, i) => (
                    <motion.div
                      key={classes[i]}
                      initial={{ width: 0 }}
                      animate={{ width: `${(p * 100).toFixed(2)}%` }}
                      transition={{
                        duration: 0.45,
                        delay: idx * 0.05,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      style={{ backgroundColor: CLASS_META[classes[i]].color }}
                      title={`${CLASS_META[classes[i]].label}: ${formatPct(p)}`}
                    />
                  ))}
                </div>
                <div className="flex justify-between text-[11px] text-gray-500 tabular-nums dark:text-gray-400">
                  {classes.map((c, i) => (
                    <span key={c}>
                      {CLASS_META[c].label.slice(0, 3)}:{" "}
                      {formatPct(probs[i], 1)}
                    </span>
                  ))}
                </div>
              </div>

              {/* Predicted class + agreement badge */}
              <div className="flex items-center justify-between gap-2 sm:justify-end">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-semibold",
                    meta.badgeBg,
                    meta.badgeText,
                  )}
                >
                  {meta.label}
                </span>
                <span
                  title={
                    agrees
                      ? "Agrees with Ensemble prediction"
                      : "Differs from Ensemble prediction"
                  }
                  className={cn(
                    "inline-flex items-center gap-1 text-xs font-medium",
                    agrees
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-amber-600 dark:text-amber-400",
                  )}
                >
                  {agrees ? (
                    <CircleCheck className="size-4" />
                  ) : (
                    <CircleX className="size-4" />
                  )}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
