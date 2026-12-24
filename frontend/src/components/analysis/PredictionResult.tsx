import type { PredictionResponse } from "@/api/types";
import {
  ModelResultTabs,
  type ResultTabId,
} from "@/components/analysis/ModelResultTabs";
import { GradCAMViewer } from "@/components/explain/GradCAMViewer";
import { HeatmapComparison } from "@/components/explain/HeatmapComparison";
import { StaggerGroup, StaggerItem } from "@/components/glass/PageTransition";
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
      key={result.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      {/* Top 2-column summary: LEFT = Ultrasound & Grad-CAM, RIGHT = Final Prediction */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT SECTION */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
          className="clinical-card space-y-4 p-5 lg:col-span-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-[var(--color-fg)]">
                Ultrasound &amp; Grad-CAM
              </h3>
              <p className="max-w-56 truncate text-xs text-[var(--color-fg-muted)]">
                {result.filename || `Analysis #${result.id}`}
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setGradcamOpen(true)}
            >
              <Flame aria-hidden="true" className="btn-icon-pop size-4" />
              View Grad-CAM Heatmap
            </Button>
          </div>

          <HeatmapComparison result={result} compact />

          <div className="flex justify-end">
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => setGradcamOpen(true)}
            >
              <Maximize2 className="btn-icon-pop size-3.5" />
              Open Fullscreen Comparison
            </Button>
          </div>
        </motion.div>

        {/* RIGHT SECTION */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.09, ease: [0.22, 1, 0.36, 1] }}
          className="clinical-card flex flex-col justify-between space-y-5 p-5 sm:p-6 lg:col-span-7"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold tracking-wider text-gray-400 uppercase">
                  Final Ensemble Verdict
                </span>
                <div className="mt-1.5 flex flex-wrap items-center gap-3">
                  <motion.h2
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.34,
                      delay: 0.14,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="text-3xl font-bold tracking-tight"
                    style={{ color: verdictMeta.color }}
                  >
                    {result.uncertain ? "Uncertain" : classMeta.label}
                  </motion.h2>
                  <motion.span
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      duration: 0.28,
                      delay: 0.2,
                      ease: [0.22, 1, 0.36, 1],
                    }}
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
                  </motion.span>
                </div>
              </div>

              <span className="glass-pill rounded-xl px-3 py-1.5 font-mono text-xs font-semibold text-[var(--color-fg-secondary)]">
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
            <StaggerGroup className="grid grid-cols-2 gap-3 sm:grid-cols-3" stagger={0.05}>
              <StaggerItem>
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)]/70 p-3">
                  <p className="text-[11px] font-medium text-[var(--color-fg-muted)]">
                    Highest Class
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[var(--color-fg)]">
                    {classMeta.label}
                  </p>
                </div>
              </StaggerItem>
              <StaggerItem>
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)]/70 p-3">
                  <p className="flex items-center gap-1 text-[11px] font-medium text-[var(--color-fg-muted)]">
                    <Calendar className="size-3" /> Timestamp
                  </p>
                  <p className="mt-1 truncate text-xs font-semibold text-[var(--color-fg)]">
                    {formatDateTime(result.created_at)}
                  </p>
                </div>
              </StaggerItem>
              <StaggerItem className="col-span-2 sm:col-span-1">
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)]/70 p-3">
                  <p className="flex items-center gap-1 text-[11px] font-medium text-[var(--color-fg-muted)]">
                    <Clock className="size-3" /> Processing Time
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[var(--color-fg)] tabular-nums">
                    {formatMs(result.timings_ms?.total)}
                  </p>
                </div>
              </StaggerItem>
            </StaggerGroup>
          </div>
        </motion.div>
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
