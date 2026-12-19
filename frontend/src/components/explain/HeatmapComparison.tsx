import type { PredictionResponse } from "@/api/types";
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
  initialMode = "overlay",
  compact = false,
}: HeatmapComparisonProps) {
  const hasRawHeatmap = Boolean(result.heatmap);
  const [mode, setMode] = useState<ViewMode>(
    initialMode === "heatmap" && !hasRawHeatmap ? "overlay" : initialMode,
  );
  const [zoom, setZoom] = useState(1);

  const modes: { id: ViewMode; label: string; icon: React.ReactNode; show: boolean }[] = [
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
      {/* Glass-style floating mode switcher */}
      <div className="glass flex flex-wrap items-center justify-between gap-2 rounded-2xl p-1.5">
        <div className="flex flex-wrap items-center gap-1">
          {visibleModes.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={cn(
                  "relative inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors",
                  active
                    ? "text-white"
                    : "text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white",
                )}
              >
                {active && (
                  <motion.span
                    layoutId={compact ? "gradcam-compact-pill" : "gradcam-mode-pill"}
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-brand-500 shadow-theme-xs"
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
        <div className="flex items-center gap-1 px-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
            disabled={zoom <= 1}
            title="Zoom out"
            aria-label="Zoom out"
            className="flex size-7 items-center justify-center rounded-lg text-gray-600 transition hover:bg-gray-200/70 disabled:opacity-35 dark:text-gray-300 dark:hover:bg-white/10"
          >
            <ZoomOut className="size-3.5" />
          </button>
          <span className="min-w-10 text-center text-[11px] font-semibold text-gray-600 tabular-nums dark:text-gray-300">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
            disabled={zoom >= 3}
            title="Zoom in"
            aria-label="Zoom in"
            className="flex size-7 items-center justify-center rounded-lg text-gray-600 transition hover:bg-gray-200/70 disabled:opacity-35 dark:text-gray-300 dark:hover:bg-white/10"
          >
            <ZoomIn className="size-3.5" />
          </button>
          {zoom > 1 && (
            <button
              type="button"
              onClick={() => setZoom(1)}
              title="Reset zoom"
              aria-label="Reset zoom"
              className="flex size-7 items-center justify-center rounded-lg text-gray-600 transition hover:bg-gray-200/70 dark:text-gray-300 dark:hover:bg-white/10"
            >
              <RotateCcw className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Image display stage */}
      {mode === "side-by-side" ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { label: "Original", src: result.original },
            ...(result.heatmap
              ? [{ label: "Grad-CAM Heatmap", src: result.heatmap }]
              : []),
            { label: "Heatmap Overlay", src: result.gradcam },
          ].map((pane) => (
            <figure
              key={pane.label}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-gray-950 dark:border-gray-800"
            >
              <div className="overflow-hidden p-2">
                <img
                  src={pane.src}
                  alt={pane.label}
                  style={{ transform: `scale(${zoom})` }}
                  className="mx-auto aspect-square w-full rounded-xl object-contain transition-transform duration-200"
                />
              </div>
              <figcaption className="border-t border-white/10 px-3 py-2 text-center text-xs font-medium text-gray-300">
                {pane.label}
              </figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-gray-950 dark:border-gray-800">
          <div className="flex min-h-64 items-center justify-center overflow-auto p-4">
            <AnimatePresence mode="wait">
              <motion.img
                key={mode}
                src={activeSrc}
                alt={activeCaption}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                style={{ transform: `scale(${zoom})` }}
                className={cn(
                  "rounded-xl object-contain transition-transform duration-200",
                  compact ? "max-h-64" : "max-h-96",
                )}
              />
            </AnimatePresence>
          </div>
          <div className="glass-dark absolute bottom-3 left-3 rounded-lg px-2.5 py-1 text-[11px] font-medium text-white/90">
            {activeCaption}
          </div>
        </div>
      )}

      {/* Required clinical interpretation note */}
      <p className="rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
        Grad-CAM highlights image regions that influenced the model&apos;s
        prediction. Highlighted regions should not be interpreted as confirmed
        tumour boundaries.
      </p>
    </div>
  );
}
