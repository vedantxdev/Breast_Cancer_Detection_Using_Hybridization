import { predictImage } from "@/api/client";
import type { ModelKey, ModelRunState, PredictionResponse } from "@/api/types";
import { ImageUploader } from "@/components/analysis/ImageUploader";
import { ModelProcessingCard } from "@/components/analysis/ModelProcessingCard";
import type { ResultTabId } from "@/components/analysis/ModelResultTabs";
import { PredictionResult } from "@/components/analysis/PredictionResult";
import { PageTransition } from "@/components/glass/PageTransition";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";
import { useAnalysis } from "@/contexts";
import {
  formatMs,
  MODEL_ORDER,
  topClassFromProbs,
} from "@/utils/format";
import {
  ArrowRight,
  LoaderCircle,
  ScanLine,
  TriangleExclamationPoint,
} from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "react-router";

const MODEL_ROLES: Record<ModelKey, string> = {
  CNN: "ResNet50 feature extractor & classifier",
  LR: "Linear classifier on scaled features",
  RF: "Decision-tree forest classifier",
  XGB: "Gradient-boosted trees + SHAP source",
  Ensemble: "Soft-vote mean (LR + RF + XGB)",
};

export default function NewAnalysisPage() {
  const { setCurrentResult, refreshAll } = useAnalysis();

  const [file, setFile] = useState<File | null>(null);
  const [runState, setRunState] = useState<ModelRunState>("waiting");
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<ResultTabId>("overall");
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
      void refreshAll();
    } catch (err) {
      setRunState("failed");
      setError(
        err instanceof Error
          ? err.message
          : "Prediction failed. Please verify the backend is running.",
      );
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
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
            New Breast Ultrasound Analysis
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Upload an ultrasound image to run ResNet50, Logistic Regression,
            Random Forest, XGBoost, and the Ensemble pipeline.
          </p>
        </div>

        {result && (
          <Link to={`/results/${result.id}`}>
            <Button variant="outline" size="sm">
              Open Dedicated Result Page
              <ArrowRight className="size-3.5" />
            </Button>
          </Link>
        )}
      </div>

      {/* Upload + Individual Model Processing Panel */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Upload Column */}
        <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6 xl:col-span-5 dark:border-gray-800 dark:bg-gray-900">
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              1. Select Ultrasound Image
            </h2>
            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
              Drag &amp; drop or browse a local breast ultrasound image.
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
            disabled={!file || runState === "processing"}
            onClick={() => void handleStartAnalysis()}
            className="w-full"
          >
            {runState === "processing" ? (
              <>
                <LoaderCircle className="size-4 animate-spin" />
                Analyzing Ultrasound…
              </>
            ) : (
              <>
                <ScanLine className="size-4" />
                Start Analysis
              </>
            )}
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
        <div className="glass space-y-4 rounded-2xl p-5 sm:p-6 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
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
            {elapsedMs !== null && runState === "completed" && (
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 tabular-nums dark:bg-emerald-500/15 dark:text-emerald-400">
                Round-trip: {formatMs(elapsedMs)}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {MODEL_ORDER.map((key) => {
              const probs = result?.models[key];
              const top =
                probs && result
                  ? topClassFromProbs(probs, result.classes)
                  : undefined;
              return (
                <ModelProcessingCard
                  key={key}
                  modelKey={key}
                  role={MODEL_ROLES[key]}
                  status={runState}
                  predictedClass={top?.label}
                  score={top?.score}
                  timeMs={result?.timings_ms?.[key]}
                  error={runState === "failed" ? (error ?? undefined) : undefined}
                  onInspect={
                    runState === "completed"
                      ? () => inspectModelTab(key)
                      : undefined
                  }
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Results Section */}
      {result && (
        <div ref={resultSectionRef} className="pt-2">
          <PredictionResult
            result={result}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />
        </div>
      )}
    </PageTransition>
  );
}
