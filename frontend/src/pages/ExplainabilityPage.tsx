import { HeatmapComparison } from "@/components/explain/HeatmapComparison";
import { SHAPContributionChart } from "@/components/explain/SHAPContributionChart";
import { PageTransition } from "@/components/glass/PageTransition";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";
import { useAnalysis } from "@/contexts";
import { CLASS_META, formatPct, formatShortDate } from "@/utils/format";
import { Brain, Flame, ScanLine, Sparkles } from "lucide-react";
import { Link } from "react-router";

export default function ExplainabilityPage() {
  const { currentResult, history, loadAnalysisById } = useAnalysis();
  const completedHistory = history.filter((h) => h.status === "completed");

  return (
    <PageTransition className="space-y-6">
      <PageMeta
        title="Model Explainability — BreastCare AI"
        description="Explore Grad-CAM visual attention heatmaps and SHAP feature attributions."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
            Model Explainability
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Inspect Grad-CAM visual attention from ResNet50 and SHAP feature
            contributions from XGBoost.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {completedHistory.length > 0 && (
            <select
              aria-label="Choose analyzed ultrasound"
              value={currentResult?.id ?? ""}
              onChange={(e) => {
                if (e.target.value) void loadAnalysisById(e.target.value);
              }}
              className="h-9 rounded-xl border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 shadow-theme-xs focus:border-brand-500 focus:outline-hidden dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200"
            >
              {completedHistory.slice(0, 30).map((item) => (
                <option key={item.id} value={item.id}>
                  #{item.id} · {item.filename || "Image"} (
                  {item.label ? CLASS_META[item.label].label : "—"} ·{" "}
                  {formatShortDate(item.created_at)})
                </option>
              ))}
            </select>
          )}
          <Link to="/new-analysis">
            <Button size="sm">
              <ScanLine className="size-4" />
              New Analysis
            </Button>
          </Link>
        </div>
      </div>

      {!currentResult ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center dark:border-gray-700 dark:bg-gray-900">
          <Sparkles className="mx-auto size-10 text-brand-500" />
          <h2 className="mt-3 text-lg font-semibold text-gray-900 dark:text-white">
            Run an Analysis to Inspect Explainability
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-gray-500 dark:text-gray-400">
            Grad-CAM heatmaps and SHAP feature contributions are generated live
            by the backend for each uploaded breast ultrasound image.
          </p>
          <Link to="/new-analysis" className="mt-5 inline-block">
            <Button>
              <ScanLine className="size-4" />
              Start New Analysis
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Grad-CAM Full Viewer */}
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6 dark:border-gray-800 dark:bg-gray-900">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400">
                  <Flame className="size-5" />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                    Grad-CAM Spatial Attention Viewer
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Target: Ensemble predicted class (
                    {CLASS_META[currentResult.label].label},{" "}
                    {formatPct(currentResult.confidence)}) · ResNet50{" "}
                    <code className="font-mono">layer4[-1]</code>
                  </p>
                </div>
              </div>
              <span className="rounded-lg bg-gray-100 px-2.5 py-1 font-mono text-xs text-gray-600 dark:bg-white/5 dark:text-gray-300">
                #{currentResult.id} · {currentResult.filename}
              </span>
            </div>

            <HeatmapComparison result={currentResult} initialMode="side-by-side" />
          </div>

          {/* SHAP + Methodology row */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6 lg:col-span-7 dark:border-gray-800 dark:bg-gray-900">
              <div className="mb-4 flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
                  <Sparkles className="size-5" />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                    SHAP Feature Contributions
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Top 8 features ranked by absolute SHAP impact on XGBoost
                  </p>
                </div>
              </div>

              <SHAPContributionChart
                items={currentResult.shap}
                targetClass={currentResult.label}
              />
            </div>

            <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6 lg:col-span-5 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-200">
                  <Brain className="size-5" />
                </span>
                <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                  How Explainability Works Here
                </h2>
              </div>

              <dl className="space-y-3 text-xs leading-relaxed text-gray-600 dark:text-gray-300">
                <div className="rounded-xl border border-gray-100 bg-gray-50/80 p-3 dark:border-gray-800 dark:bg-white/3">
                  <dt className="font-semibold text-gray-900 dark:text-white">
                    1. Grad-CAM on ResNet50
                  </dt>
                  <dd className="mt-1">
                    Gradients of the Ensemble&apos;s chosen class logit are
                    backpropagated through ResNet50 to the final convolutional
                    block (<code className="font-mono">layer4[-1]</code>),
                    channel-averaged, ReLU-clipped, and upsampled to 224×224.
                  </dd>
                </div>
                <div className="rounded-xl border border-gray-100 bg-gray-50/80 p-3 dark:border-gray-800 dark:bg-white/3">
                  <dt className="font-semibold text-gray-900 dark:text-white">
                    2. SHAP TreeExplainer on XGBoost
                  </dt>
                  <dd className="mt-1">
                    ResNet50&apos;s global-average-pooled 2048-d feature vector
                    is standardized via <code className="font-mono">StandardScaler</code>{" "}
                    and passed to XGBoost. Exact TreeSHAP values quantify how
                    each abstract feature pushed the prediction toward or away
                    from the predicted class.
                  </dd>
                </div>
                <div className="rounded-xl border border-gray-100 bg-gray-50/80 p-3 dark:border-gray-800 dark:bg-white/3">
                  <dt className="font-semibold text-gray-900 dark:text-white">
                    3. Interpretation Boundary
                  </dt>
                  <dd className="mt-1">
                    Neither Grad-CAM nor SHAP constitutes a clinical lesion
                    segmentation or diagnostic proof. Both are research
                    diagnostics for inspecting model behavior.
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}
    </PageTransition>
  );
}
