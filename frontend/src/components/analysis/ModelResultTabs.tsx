import type { ClassName, ModelKey, PredictionResponse } from "@/api/types";
import { ModelAgreementChart } from "@/components/analysis/ModelAgreementChart";
import { HeatmapComparison } from "@/components/explain/HeatmapComparison";
import { SHAPContributionChart } from "@/components/explain/SHAPContributionChart";
import { cn } from "@/utils";
import {
  CLASS_META,
  formatMs,
  formatPct,
  MODEL_LABELS,
  MODEL_ORDER,
  topClassFromProbs,
  UNCERTAIN_META,
} from "@/utils/format";
import { Clock, Cpu, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

export type ResultTabId = "overall" | ModelKey | "explainability";

interface ModelResultTabsProps {
  result: PredictionResponse;
  activeTab?: ResultTabId;
  onTabChange?: (tab: ResultTabId) => void;
}

const MODEL_DESCRIPTIONS: Record<ModelKey, string> = {
  CNN: "Fine-tuned ResNet50 convolutional neural network trained directly on 224×224 breast ultrasound images. Also acts as the 2048-d feature extractor for downstream classifiers and the Grad-CAM source.",
  LR: "Multinomial Logistic Regression classifier operating on StandardScaler-normalized 2048-d ResNet50 features. Member of the final soft-vote ensemble.",
  RF: "Random Forest ensemble of decision trees trained on scaled 2048-d ResNet50 features. Member of the final soft-vote ensemble.",
  XGB: "XGBoost gradient-boosted decision trees trained on scaled 2048-d ResNet50 features. Member of the final soft-vote ensemble and the source of SHAP TreeExplainer values.",
  Ensemble:
    "Unweighted soft-vote mean of Logistic Regression, Random Forest, and XGBoost class probabilities (CNN is excluded from the average). Predictions below 70% score are flagged as Uncertain.",
};

export function ModelResultTabs({
  result,
  activeTab: controlledTab,
  onTabChange,
}: ModelResultTabsProps) {
  const [internalTab, setInternalTab] = useState<ResultTabId>("overall");
  const activeTab = controlledTab ?? internalTab;
  const setTab = (t: ResultTabId) => {
    setInternalTab(t);
    onTabChange?.(t);
  };

  const classes: ClassName[] = result.classes ?? [
    "normal",
    "benign",
    "malignant",
  ];
  const availableModels = MODEL_ORDER.filter((k) => Boolean(result.models[k]));

  const tabs: { id: ResultTabId; label: string }[] = [
    { id: "overall", label: "Overall Result" },
    ...availableModels.map((k) => ({ id: k, label: MODEL_LABELS[k] })),
    { id: "explainability", label: "Explainability" },
  ];

  const renderModelPanel = (key: ModelKey) => {
    const probs = result.models[key];
    const top = topClassFromProbs(probs, classes);
    const meta = CLASS_META[top.label];
    const timeMs = result.timings_ms?.[key];
    const agreesWithEnsemble = top.label === result.label;

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Cpu className="size-4 text-brand-500" />
              <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                {MODEL_LABELS[key]}
              </h4>
            </div>
            <p className="max-w-2xl text-xs leading-relaxed text-gray-500 dark:text-gray-400">
              {MODEL_DESCRIPTIONS[key]}
            </p>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
                meta.badgeBg,
                meta.badgeText,
              )}
            >
              <span className={cn("size-2 rounded-full", meta.dot)} />
              Predicted: {meta.label}
            </span>
            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <span>
                Top score:{" "}
                <strong className="text-gray-900 tabular-nums dark:text-white">
                  {formatPct(top.score)}
                </strong>
              </span>
              {timeMs !== undefined && (
                <span className="inline-flex items-center gap-1 border-l border-gray-200 pl-2 dark:border-gray-700">
                  <Clock className="size-3" />
                  {formatMs(timeMs)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Per-class probability breakdown */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="mb-4 flex items-center justify-between">
            <h5 className="text-sm font-semibold text-gray-900 dark:text-white">
              Class Probability Scores
            </h5>
            {key !== "Ensemble" && (
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-xs font-medium",
                  agreesWithEnsemble
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                    : "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
                )}
              >
                {agreesWithEnsemble
                  ? "Agrees with Ensemble"
                  : `Differs from Ensemble (${CLASS_META[result.label].label})`}
              </span>
            )}
          </div>

          <div className="space-y-3.5">
            {classes.map((c, idx) => {
              const val = probs[idx] ?? 0;
              const cm = CLASS_META[c];
              return (
                <div key={c} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-gray-800 dark:text-gray-200">
                      {cm.label}
                    </span>
                    <span className="font-mono font-semibold text-gray-700 tabular-nums dark:text-gray-300">
                      {formatPct(val, 2)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(val * 100).toFixed(2)}%` }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      style={{ backgroundColor: cm.color }}
                      className="h-full rounded-full"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Glass-style tab container */}
      <div
        role="tablist"
        aria-label="Model result views"
        className="glass flex gap-1 overflow-x-auto rounded-2xl p-1.5 no-scrollbar"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setTab(tab.id)}
              className={cn(
                "relative shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors",
                active
                  ? "text-white"
                  : "text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white",
              )}
            >
              {active && (
                <motion.span
                  layoutId="result-tabs-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-brand-500 shadow-theme-xs"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Animated tab body */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          {activeTab === "overall" && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                      Model Agreement Overview
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Actual class probability scores across all{" "}
                      {availableModels.length} backend models
                    </p>
                  </div>
                  {result.uncertain && (
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-xs font-semibold",
                        UNCERTAIN_META.badgeBg,
                        UNCERTAIN_META.badgeText,
                      )}
                    >
                      Below {formatPct(result.threshold ?? 0.7, 0)} threshold
                    </span>
                  )}
                </div>
                <ModelAgreementChart result={result} />
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                <div className="mb-4 flex items-center gap-2">
                  <Sparkles className="size-4 text-brand-500" />
                  <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                    Top SHAP Feature Contributions (XGBoost)
                  </h4>
                </div>
                <SHAPContributionChart
                  items={result.shap}
                  targetClass={result.label}
                />
              </div>
            </div>
          )}

          {activeTab === "explainability" && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                <h4 className="mb-3 text-base font-semibold text-gray-900 dark:text-white">
                  Grad-CAM Visual Attention
                </h4>
                <HeatmapComparison result={result} initialMode="overlay" compact />
              </div>
              <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                <h4 className="mb-3 text-base font-semibold text-gray-900 dark:text-white">
                  SHAP Feature Attribution
                </h4>
                <SHAPContributionChart
                  items={result.shap}
                  targetClass={result.label}
                />
              </div>
            </div>
          )}

          {activeTab !== "overall" &&
            activeTab !== "explainability" &&
            result.models[activeTab] &&
            renderModelPanel(activeTab)}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
