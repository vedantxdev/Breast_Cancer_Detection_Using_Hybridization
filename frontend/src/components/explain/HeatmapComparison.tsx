import type { PredictionResponse } from "@/api/types";
import { usePreferences } from "@/contexts";
import { cn } from "@/utils";
import {
  Columns2,
  Flame,
  Image as ImageIcon,
  Layers,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

export type ViewMode = "original" | "heatmap" | "overlay" | "side-by-side";

interface HeatmapComparisonProps {
  result: PredictionResponse;
  initialMode?: ViewMode;
  compact?: boolean;
}

export function HeatmapComparison({
  result,
  initialMode,
  compact = false,
}: HeatmapComparisonProps) {
  const { preferences } = usePreferences();
  const hasRawHeatmap = Boolean(result.heatmap);
  const resolvedInitial = initialMode ?? preferences.defaultGradCamMode;
  const safeInitial: ViewMode =
    resolvedInitial === "heatmap" && !hasRawHeatmap
      ? "overlay"
      : resolvedInitial === "side-by-side" && compact
        ? "overlay"
        : resolvedInitial;
  const [mode, setMode] = useState<ViewMode>(safeInitial);
  const [zoom, setZoom] = useState(1);

  const modes: {
    id: ViewMode;
    label: string;
    icon: React.ReactNode;
    show: boolean;
  }[] = [
    {
      id: "original",
      label: "Original Image",
      icon: <ImageIcon className="size-3.5" />,
      show: true,
    },
    {
      id: "heatmap",
      label: "Grad-CAM Heatmap",
      icon: <Flame className="size-3.5" />,
      show: hasRawHeatmap,
    },
    {
      id: "overlay",
      label: "Heatmap Overlay",
      icon: <Layers className="size-3.5" />,
      show: true,
    },
    {
      id: "side-by-side",
      label: "Compare",
      icon: <Columns2 className="size-3.5" />,
      show: !compact,
    },
  ];

  const visibleModes = modes.filter((m) => m.show);

  const activeSrc =
    mode === "original"
      ? result.original
      : mode === "heatmap" && result.heatmap
        ? result.heatmap
        : result.gradcam;

  const activeCaption =
    mode === "original"
      ? "Original 224×224 ultrasound input"
      : mode === "heatmap"
        ? "Raw Grad-CAM activation map (jet colormap)"
        : "50% Grad-CAM overlay on ultrasound image";

  return (
    <div className="space-y-3">
      {/* Liquid Glass mode switcher + zoom toolbar */}
      <div className="glass-track glass-rim relative flex flex-wrap items-center justify-between gap-2 rounded-2xl p-1.5">
        <div
          role="tablist"
          aria-label="Grad-CAM display mode"
          className="relative z-10 flex flex-wrap items-center gap-1"
        >
          {visibleModes.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setMode(m.id)}
                className={cn(
                  "relative inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors duration-180 focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:outline-none active:scale-[0.97]",
                  active
                    ? "text-[var(--color-on-primary)]"
                    : "text-[var(--color-fg-secondary)] hover:text-[var(--color-fg)]",
                )}
              >
                {active && (
                  <motion.span
                    layoutId={
                      compact ? "gradcam-compact-pill" : "gradcam-mode-pill"
                    }
                    transition={{ type: "spring", stiffness: 460, damping: 35 }}
                    className="liquid-pill absolute inset-0 rounded-xl"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  {m.icon}
                  {m.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Zoom controls */}
        <div className="relative z-10 flex items-center gap-1 px-1">
          <button
            type="button"
            onClick={() =>
              setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))
            }
            disabled={zoom <= 1}
            title="Zoom out"
            aria-label="Zoom out"
            className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-[var(--color-fg-secondary)] transition-[background-color,color,transform] duration-150 hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-fg)] focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:outline-none active:scale-[0.92] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ZoomOut aria-hidden="true" className="size-3.5" />
          </button>
          <span className="min-w-10 text-center font-mono text-[11px] font-semibold text-[var(--color-fg-secondary)] tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() =>
              setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))
            }
            disabled={zoom >= 3}
            title="Zoom in"
            aria-label="Zoom in"
            className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-[var(--color-fg-secondary)] transition-[background-color,color,transform] duration-150 hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-fg)] focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:outline-none active:scale-[0.92] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ZoomIn aria-hidden="true" className="size-3.5" />
          </button>
          <AnimatePresence>
            {zoom > 1 && (
              <motion.button
                key="reset-zoom"
                type="button"
                initial={{ opacity: 0, scale: 0.75 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.75 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => setZoom(1)}
                title="Reset zoom"
                aria-label="Reset zoom"
                className="group/rst flex size-7 cursor-pointer items-center justify-center rounded-lg text-[var(--color-fg-secondary)] transition-[background-color,color,transform] duration-150 hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-fg)] focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:outline-none active:scale-[0.92]"
              >
                <RotateCcw
                  aria-hidden="true"
                  className="size-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/rst:-rotate-180"
                />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Image display stage */}
      <AnimatePresence mode="wait">
        {mode === "side-by-side" ? (
          <motion.div
            key="side-by-side"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 gap-3 sm:grid-cols-3"
          >
            {[
              { label: "Original", src: result.original, isHeatmap: false },
              ...(result.heatmap
                ? [
                    {
                      label: "Grad-CAM Heatmap",
                      src: result.heatmap,
                      isHeatmap: true,
                    },
                  ]
                : []),
              { label: "Heatmap Overlay", src: result.gradcam, isHeatmap: true },
            ].map((pane, idx) => (
              <motion.figure
                key={pane.label}
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: 0.3,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative overflow-hidden rounded-2xl border border-gray-200 bg-gray-950 dark:border-gray-800"
              >
                <div className="relative overflow-hidden p-2">
                  <img
                    src={pane.src}
                    alt={pane.label}
                    style={{ transform: `scale(${zoom})` }}
                    className="mx-auto aspect-square w-full rounded-xl object-contain transition-transform duration-240 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  />
                  {pane.isHeatmap && (
                    <div
                      key={`sweep-${result.id}-${pane.label}`}
                      className="scan-sweep"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <figcaption className="border-t border-white/10 bg-white/[0.03] px-3 py-2 text-center text-xs font-medium text-gray-300">
                  {pane.label}
                </figcaption>
              </motion.figure>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="single-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="relative overflow-hidden rounded-2xl border border-gray-200 bg-gray-950 dark:border-gray-800"
          >
            <div className="relative flex min-h-64 items-center justify-center overflow-auto p-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${result.id}-${mode}`}
                  initial={{ opacity: 0, scale: 0.975 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.985 }}
                  transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                  className="relative overflow-hidden rounded-xl"
                >
                  <img
                    src={activeSrc}
                    alt={activeCaption}
                    style={{ transform: `scale(${zoom})` }}
                    className={cn(
                      "rounded-xl object-contain transition-transform duration-240 ease-[cubic-bezier(0.22,1,0.36,1)]",
                      compact ? "max-h-64" : "max-h-96",
                    )}
                  />
                  {mode !== "original" && (
                    <div className="scan-sweep" aria-hidden="true" />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="glass-dark absolute bottom-3 left-3 rounded-lg px-2.5 py-1 text-[11px] font-medium text-white/92">
              {activeCaption}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Required clinical interpretation note */}
      <p className="rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
        Grad-CAM highlights image regions that influenced the model&apos;s
        prediction. Highlighted regions should not be interpreted as confirmed
        tumour boundaries.
      </p>
    </div>
  );
}
