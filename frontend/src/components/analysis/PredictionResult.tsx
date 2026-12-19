import type { PredictionResponse } from "@/api/types";
import {
  ModelResultTabs,
  type ResultTabId,
} from "@/components/analysis/ModelResultTabs";
import { GradCAMViewer } from "@/components/explain/GradCAMViewer";
import { HeatmapComparison } from "@/components/explain/HeatmapComparison";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils";
import {
  CLASS_META,
  formatDateTime,
  formatMs,
  formatPct,
  UNCERTAIN_META,
} from "@/utils/format";
import {
  Calendar,
  Clock,
  Flame,
  Maximize2,
  TriangleExclamationPoint,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

interface PredictionResultProps {
  result: PredictionResponse;
  activeTab?: ResultTabId;
  onTabChange?: (tab: ResultTabId) => void;
}

export function PredictionResult({
  result,
  activeTab,
  onTabChange,
}: PredictionResultProps) {
  const [gradcamOpen, setGradcamOpen] = useState(false);

  const verdictMeta = result.uncertain
    ? UNCERTAIN_META
    : CLASS_META[result.label];
  const classMeta = CLASS_META[result.label];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      {/* Top 2-column summary: LEFT = Ultrasound & Grad-CAM, RIGHT = Final Prediction */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT SECTION */}
        <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs lg:col-span-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                Ultrasound &amp; Grad-CAM
              </h3>
              <p className="max-w-56 truncate text-xs text-gray-500 dark:text-gray-400">
                {result.filename || `Analysis #${result.id}`}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={() => setGradcamOpen(true)}
            >
              <Flame className="size-4" />
              View Grad-CAM Heatmap
            </Button>
          </div>

          <HeatmapComparison result={result} initialMode="overlay" compact />

          <div className="flex justify-end">
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => setGradcamOpen(true)}
            >
              <Maximize2 className="size-3.5" />
              Open Fullscreen Comparison
            </Button>
          </div>
        </div>

        {/* RIGHT SECTION */}
        <div className="flex flex-col justify-between space-y-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6 lg:col-span-7 dark:border-gray-800 dark:bg-gray-900">
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold tracking-wider text-gray-400 uppercase">
                  Final Ensemble Verdict
                </span>
                <div className="mt-1.5 flex flex-wrap items-center gap-3">
                  <h2
                    className="text-3xl font-bold tracking-tight"
                    style={{ color: verdictMeta.color }}
                  >
                    {result.uncertain ? "Uncertain" : classMeta.label}
                  </h2>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
                      verdictMeta.badgeBg,
                      verdictMeta.badgeText,
                      verdictMeta.ring,
                    )}
                  >
                    <span
                      className={cn("size-2 rounded-full", verdictMeta.dot)}
                    />
                    Model Score: {formatPct(result.confidence)}
                  </span>
                </div>
              </div>

              <span className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 font-mono text-xs font-semibold text-gray-700 dark:border-gray-800 dark:bg-white/5 dark:text-gray-300">
                ID #{result.id}
              </span>
            </div>

            {result.uncertain && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs leading-relaxed text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                <TriangleExclamationPoint className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>
                  Highest class score is{" "}
                  <strong>
                    {classMeta.label} ({formatPct(result.confidence)})
                  </strong>
                  , which is below the{" "}
                  {formatPct(result.threshold ?? 0.7, 0)} certainty threshold.
                  Uncertain outputs must not be treated as confident
                  classifications.
                </span>
              </div>
            )}

            {/* Metadata grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3 dark:border-gray-800 dark:bg-white/3">
                <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                  Highest Class
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                  {classMeta.label}
                </p>
              </div>
              <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3 dark:border-gray-800 dark:bg-white/3">
                <p className="flex items-center gap-1 text-[11px] font-medium text-gray-500 dark:text-gray-400">
                  <Calendar className="size-3" /> Timestamp
                </p>
                <p className="mt-1 truncate text-xs font-semibold text-gray-900 dark:text-white">
                  {formatDateTime(result.created_at)}
                </p>
              </div>
              <div className="col-span-2 rounded-xl border border-gray-100 bg-gray-50/70 p-3 sm:col-span-1 dark:border-gray-800 dark:bg-white/3">
                <p className="flex items-center gap-1 text-[11px] font-medium text-gray-500 dark:text-gray-400">
                  <Clock className="size-3" /> Processing Time
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-900 tabular-nums dark:text-white">
                  {formatMs(result.timings_ms?.total)}
                </p>
              </div>
            </div>

            {/* Per-stage timings breakdown if returned */}
            {result.timings_ms && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Backend Stage Timings
                </p>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ["CNN", result.timings_ms.CNN],
                      ["LR", result.timings_ms.LR],
                      ["RF", result.timings_ms.RF],
                      ["XGB", result.timings_ms.XGB],
                      ["Grad-CAM", result.timings_ms.GradCAM],
                      ["SHAP", result.timings_ms.SHAP],
                    ] as const
                  ).map(
                    ([name, val]) =>
                      val !== undefined && (
                        <span
                          key={name}
                          className="rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1 text-[11px] font-medium text-gray-600 tabular-nums dark:border-gray-800 dark:bg-white/5 dark:text-gray-300"
                        >
                          {name}:{" "}
                          <strong className="text-gray-900 dark:text-white">
                            {formatMs(val)}
                          </strong>
                        </span>
                      ),
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Separate Model Result Tabs */}
      <ModelResultTabs
        result={result}
        activeTab={activeTab}
        onTabChange={onTabChange}
      />

      {/* Dedicated Grad-CAM Glass Modal */}
      <GradCAMViewer
        open={gradcamOpen}
        onClose={() => setGradcamOpen(false)}
        result={result}
      />
    </motion.div>
  );
}
