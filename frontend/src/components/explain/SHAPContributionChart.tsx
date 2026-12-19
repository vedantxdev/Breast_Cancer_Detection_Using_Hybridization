import type { ClassName, ShapContribution } from "@/api/types";
import { CLASS_META } from "@/utils/format";
import { motion } from "motion/react";

interface SHAPContributionChartProps {
  items: ShapContribution[];
  targetClass: ClassName;
}

export function SHAPContributionChart({
  items,
  targetClass,
}: SHAPContributionChartProps) {
  if (!items || items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-200 p-6 text-center text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400">
        No SHAP feature contributions available for this prediction.
      </div>
    );
  }

  const maxAbs = Math.max(...items.map((s) => Math.abs(s.value)), 1e-6);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 dark:text-gray-400">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-xs bg-teal-600" />
            Positive (pushes toward {CLASS_META[targetClass].label})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-xs bg-red-500" />
            Negative (pushes away)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-xs bg-gray-400" />
            Neutral
          </span>
        </div>
        <span>Top {items.length} XGBoost features</span>
      </div>

      <div className="space-y-2.5">
        {items.map((item, idx) => {
          const absRatio = (Math.abs(item.value) / maxAbs) * 50;
          const isNeutral = Math.abs(item.value) < 0.005;
          const isPos = item.value >= 0;
          const barColor = isNeutral
            ? "bg-gray-400"
            : isPos
              ? "bg-teal-600 dark:bg-teal-500"
              : "bg-red-500";

          return (
            <div
              key={item.feature}
              className="grid grid-cols-[64px_1fr_72px] items-center gap-3 text-xs"
            >
              <span className="font-mono font-semibold text-gray-700 dark:text-gray-300">
                {item.feature}
              </span>

              <div className="relative h-3.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                {/* Center zero axis */}
                <div className="absolute inset-y-0 left-1/2 w-px bg-gray-300 dark:bg-gray-700" />
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(absRatio, 1.5)}%` }}
                  transition={{
                    duration: 0.45,
                    delay: idx * 0.04,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={isPos ? { left: "50%" } : { right: "50%" }}
                  className={`absolute top-0.5 bottom-0.5 rounded-full ${barColor}`}
                />
              </div>

              <span
                className={`text-right font-mono font-semibold tabular-nums ${
                  isNeutral
                    ? "text-gray-500"
                    : isPos
                      ? "text-teal-700 dark:text-teal-400"
                      : "text-red-600 dark:text-red-400"
                }`}
              >
                {item.value > 0 ? "+" : ""}
                {item.value.toFixed(3)}
              </span>
            </div>
          );
        })}
      </div>

      <p className="rounded-xl border border-gray-100 bg-gray-50/80 px-3.5 py-2.5 text-xs leading-relaxed text-gray-500 dark:border-gray-800 dark:bg-white/3 dark:text-gray-400">
        Computed via <strong className="text-gray-700 dark:text-gray-200">SHAP TreeExplainer</strong>{" "}
        on the XGBoost classifier for the ensemble&apos;s predicted class (
        {CLASS_META[targetClass].label}). Feature IDs (e.g.{" "}
        <code className="font-mono">f0–f2047</code>) correspond to scaled
        ResNet50 layer4 global-average-pooled features.
      </p>
    </div>
  );
}
