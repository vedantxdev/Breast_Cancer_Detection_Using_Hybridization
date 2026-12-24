import { predictImage } from "@/api/client";
import type { ModelKey, ModelRunState, PredictionResponse } from "@/api/types";
import { ImageUploader } from "@/components/analysis/ImageUploader";
import { ModelProcessingCard } from "@/components/analysis/ModelProcessingCard";
import type { ResultTabId } from "@/components/analysis/ModelResultTabs";
import { PredictionResult } from "@/components/analysis/PredictionResult";
import {
  PageTransition,
  StaggerGroup,
  StaggerItem,
} from "@/components/glass/PageTransition";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";
import { useAnalysis, useToast } from "@/contexts";
import {
  CLASS_META,
  formatMs,
  MODEL_ORDER,
  topClassFromProbs,
} from "@/utils/format";
import {
  ArrowRight,
  ScanLine,
  TriangleExclamationPoint,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { Link } from "react-router";

const MODEL_ROLES: Record<ModelKey, string> = {
  CNN: "Standalone ResNet50 classifier (not in ensemble)",
  LR: "Linear classifier on scaled features (in ensemble)",
  RF: "Random Forest classifier (in ensemble)",
  XGB: "XGBoost + SHAP source (in ensemble)",
  Ensemble: "3-model soft-vote mean (LR + RF + XGB only)",
};

export default function NewAnalysisPage() {
  const { setCurrentResult, refreshAll } = useAnalysis();
  const { notify } = useToast();

  const [file, setFile] = useState<File | null>(null);
  const [runState, setRunState] = useState<ModelRunState>("waiting");
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<ResultTabId>("overall");
  const [analysisSuccess, setAnalysisSuccess] = useState(false);
  const resultSectionRef = useRef<HTMLDivElement>(null);

  const handleFileChange = (nextFile: File | null) => {
    setFile(nextFile);
    setError(null);
    if (!nextFile) {
      setRunState("waiting");
      setResult(null);
      setElapsedMs(null);
    }
  };

  const handleStartAnalysis = async () => {
    if (!file) {
      setError("Please select a breast ultrasound image first.");
      return;
    }

    setError(null);
    setResult(null);
    setElapsedMs(null);
    setRunState("processing");
    const t0 = performance.now();

    try {
      const response = await predictImage(file);
      const clientMs = Math.round(performance.now() - t0);
      setElapsedMs(clientMs);
      setResult(response);
      setCurrentResult(response);
      setRunState("completed");
      setActiveTab("overall");
      setAnalysisSuccess(true);
      window.setTimeout(() => setAnalysisSuccess(false), 1600);
      notify(
        `Analysis complete — ${response.uncertain ? "Uncertain" : CLASS_META[response.label].label}`,
        "success",
      );
      void refreshAll();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Prediction failed. Please verify the backend is running.";
      setRunState("failed");
      setError(msg);
      notify(msg, "error");
      void refreshAll();
    }
  };

  const inspectModelTab = (key: ModelKey) => {
    setActiveTab(key);
    resultSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <PageTransition className="space-y-6">
      <PageMeta
        title="New Breast Ultrasound Analysis — BreastCare AI"
        description="Upload a breast ultrasound image for multi-model classification, Grad-CAM and SHAP analysis."
      />

      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-fg)]">
            New Breast Ultrasound Analysis
          </h1>
          <p className="mt-1 text-sm text-[var(--color-fg-secondary)]">
            Upload an ultrasound scan to run standalone ResNet50 and the 3-model
            soft-vote ensemble (LR, RF, XGBoost).
          </p>
        </div>

        {result && (
          <Link to={`/results/${result.id}`}>
            <Button variant="outline" size="sm">
              Open Full Result Page
              <ArrowRight aria-hidden="true" className="btn-arrow size-3.5" />
            </Button>
          </Link>
        )}
      </div>

      {/* Upload + Individual Model Processing Panel */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Upload Column */}
        <div className="clinical-card space-y-4 p-5 sm:p-6 xl:col-span-5">
          <div>
            <h2 className="text-base font-semibold text-[var(--color-fg)]">
              1. Select Ultrasound Image
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-fg-secondary)]">
              Drag &amp; drop or browse a local breast ultrasound image (PNG,
              JPG, WEBP, BMP).
            </p>
          </div>

          <ImageUploader
            file={file}
            onSelect={handleFileChange}
            disabled={runState === "processing"}
          />

          <Button
            type="button"
            size="lg"
            loading={runState === "processing"}
            success={analysisSuccess}
            successLabel="Analysis Complete"
            disabled={!file}
            onClick={() => void handleStartAnalysis()}
            className="w-full"
          >
            <ScanLine aria-hidden="true" className="btn-upload size-4" />
            Start Analysis
          </Button>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
            >
              <TriangleExclamationPoint className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Individual Model Processing Column — Liquid Glass panel */}
        <div className="glass glass-rim relative space-y-4 overflow-hidden rounded-2xl p-5 sm:p-6 xl:col-span-7">
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                2. Model Pipeline Status
              </h2>
              <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                {runState === "processing"
                  ? "Backend is running all 5 models synchronously (no simulated percentages)."
                  : runState === "completed"
                    ? `All models completed in ${formatMs(result?.timings_ms?.total ?? elapsedMs)}. Click any card to inspect.`
                    : "Each model updates when genuine backend outputs arrive."}
              </p>
            </div>
            <AnimatePresence>
              {elapsedMs !== null && runState === "completed" && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="glass-pill rounded-full bg-emerald-50/90 px-2.5 py-1 text-xs font-semibold text-emerald-700 tabular-nums dark:bg-emerald-500/15 dark:text-emerald-400"
                >
                  Round-trip: {formatMs(elapsedMs)}
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <StaggerGroup
            className="relative z-10 grid grid-cols-1 gap-3 sm:grid-cols-2"
            stagger={0.045}
          >
            {MODEL_ORDER.map((key) => {
              const probs = result?.models[key];
              const top =
                probs && result
                  ? topClassFromProbs(probs, result.classes)
                  : undefined;
              return (
                <StaggerItem key={key}>
                  <ModelProcessingCard
                    modelKey={key}
                    role={MODEL_ROLES[key]}
                    status={runState}
                    predictedClass={top?.label}
                    score={top?.score}
                    timeMs={result?.timings_ms?.[key]}
                    error={
                      runState === "failed" ? (error ?? undefined) : undefined
                    }
                    onInspect={
                      runState === "completed"
                        ? () => inspectModelTab(key)
                        : undefined
                    }
                  />
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </div>

      {/* Live Results Section */}
      <AnimatePresence>
        {result && (
          <motion.div
            ref={resultSectionRef}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="pt-2"
          >
            <PredictionResult
              result={result}
              activeTab={activeTab}
              onTabChange={setActiveTab}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
