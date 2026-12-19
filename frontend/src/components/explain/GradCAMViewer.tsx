import type { PredictionResponse } from "@/api/types";
import { HeatmapComparison } from "@/components/explain/HeatmapComparison";
import { GlassModal } from "@/components/glass/GlassModal";
import { CLASS_META, formatPct } from "@/utils/format";

interface GradCAMViewerProps {
  open: boolean;
  onClose: () => void;
  result: PredictionResponse;
}

export function GradCAMViewer({ open, onClose, result }: GradCAMViewerProps) {
  return (
    <GlassModal
      open={open}
      onClose={onClose}
      title="Grad-CAM Heatmap Viewer"
      subtitle={`ResNet50 layer4[-1] activation map for Ensemble prediction: ${CLASS_META[result.label].label} (${formatPct(result.confidence)})`}
      maxWidthClass="max-w-4xl"
    >
      <HeatmapComparison result={result} initialMode="overlay" />
    </GlassModal>
  );
}
