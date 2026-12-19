import type { ModelKey } from "@/api/types";
import { PageTransition } from "@/components/glass/PageTransition";
import { PageMeta } from "@/components/shared/page-meta";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAnalysis, useTheme } from "@/contexts";
import { cn } from "@/utils";
import {
  CLASS_META,
  formatMs,
  formatPct,
  MODEL_LABELS,
  MODEL_ORDER,
} from "@/utils/format";
import type { ApexOptions } from "apexcharts";
import { TriangleExclamationPoint } from "lucide-react";
import { useState } from "react";
import ReactApexChart from "react-apexcharts";

export default function ModelComparisonPage() {
  const { metrics } = useAnalysis();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [selectedModel, setSelectedModel] = useState<ModelKey>("Ensemble");

  if (!metrics) {
    return (
      <PageTransition className="space-y-6">
        <PageMeta
          title="Model Comparison — BreastCare AI"
          description="Compare accuracy, precision, recall, F1-score, ROC-AUC and confusion matrices."
        />
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          Model Comparison
        </h1>
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400">
          Evaluation metrics have not been generated yet. Run{" "}
          <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs dark:bg-white/10">
            python evaluate.py
          </code>{" "}
          in the project root to evaluate all 5 models on{" "}
          <code className="font-mono text-xs">test_images/</code>.
        </div>
      </PageTransition>
    );
  }

  const labelColor = isDark ? "#9CA3AF" : "#6B7280";
  const gridColor = isDark ? "#1F2937" : "#F3F4F6";

  const chartOptions: ApexOptions = {
    chart: {
      type: "bar",
      fontFamily: "Outfit, sans-serif",
      toolbar: { show: false },
      animations: { enabled: true, speed: 450 },
    },
    colors: ["#465FFF", "#12B76A", "#0D9488", "#F79009", "#7C3AED"],
    plotOptions: {
      bar: { horizontal: false, columnWidth: "56%", borderRadius: 5 },
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories: MODEL_ORDER,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: labelColor, fontSize: "12px" } },
    },
    yaxis: {
      min: 0,
      max: 100,
      tickAmount: 4,
      labels: {
        style: { colors: labelColor, fontSize: "12px" },
        formatter: (v) => `${v}%`,
      },
    },
    grid: {
      borderColor: gridColor,
      strokeDashArray: 4,
      xaxis: { lines: { show: false } },
    },
    legend: { position: "top", labels: { colors: labelColor } },
    tooltip: {
      theme: isDark ? "dark" : "light",
      y: { formatter: (v) => `${v}%` },
    },
  };

  const toPctNum = (v: number | null) =>
    v === null ? 0 : Number((v * 100).toFixed(1));

  const series = [
    {
      name: "Accuracy",
      data: MODEL_ORDER.map((k) => toPctNum(metrics.models[k].accuracy)),
    },
    {
      name: "Precision",
      data: MODEL_ORDER.map((k) => toPctNum(metrics.models[k].precision)),
    },
    {
      name: "Recall",
      data: MODEL_ORDER.map((k) => toPctNum(metrics.models[k].recall)),
    },
    {
      name: "F1-Score",
      data: MODEL_ORDER.map((k) => toPctNum(metrics.models[k].f1)),
    },
    {
      name: "ROC-AUC",
      data: MODEL_ORDER.map((k) => toPctNum(metrics.models[k].roc_auc)),
    },
  ];

  const activeMetrics = metrics.models[selectedModel];
  const cm = activeMetrics.confusion_matrix;
  const maxCell = Math.max(...cm.flat(), 1);

  return (
    <PageTransition className="space-y-6">
      <PageMeta
        title="Model Comparison — BreastCare AI"
        description="Side-by-side comparison of ResNet50, Logistic Regression, Random Forest, XGBoost, and Ensemble."
      />

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          Model Comparison
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Verified evaluation metrics across all 5 backend models on{" "}
          <strong>{metrics.n}</strong> BUSI ultrasound images (
          {metrics.averaging} averaging).
        </p>
      </div>

      {/* Caveat banner */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
        <TriangleExclamationPoint className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <span>
          <strong>Evaluation Note:</strong> {metrics.caveat} Class counts in{" "}
          <code className="font-mono">test_images/</code>: Normal ={" "}
          {metrics.class_counts.normal}, Benign = {metrics.class_counts.benign},
          Malignant = {metrics.class_counts.malignant}.
        </span>
      </div>

      {/* Grouped Bar Chart */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="mb-1 text-base font-semibold text-gray-900 dark:text-white">
          Metrics Comparison Across Models
        </h2>
        <p className="mb-4 text-xs text-gray-500 dark:text-gray-400">
          Accuracy, Macro Precision, Macro Recall, Macro F1-score, and One-vs-Rest
          Macro ROC-AUC
        </p>
        <ReactApexChart
          options={chartOptions}
          series={series}
          type="bar"
          height={300}
        />
      </div>

      {/* Detailed Comparison Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-theme-xs dark:border-gray-800 dark:bg-gray-900">
        <div className="border-b border-gray-100 px-6 py-4 dark:border-gray-800">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            Per-Model Summary Metrics
          </h2>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="border-b border-gray-100 bg-gray-50/70 dark:border-gray-800 dark:bg-white/2">
              <TableRow>
                {[
                  "Model",
                  "Accuracy",
                  "Precision",
                  "Recall",
                  "F1-Score",
                  "ROC-AUC",
                  "Mean Time",
                ].map((h) => (
                  <TableCell
                    key={h}
                    isHeader
                    className="px-5 py-3 text-start text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400"
                  >
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
              {MODEL_ORDER.map((k) => {
                const m = metrics.models[k];
                const isSelected = selectedModel === k;
                return (
                  <TableRow
                    key={k}
                    className={cn(
                      "cursor-pointer transition-colors hover:bg-gray-50/80 dark:hover:bg-white/3",
                      isSelected && "bg-brand-50/50 dark:bg-brand-500/10",
                    )}
                  >
                    <TableCell
                      onClick={() => setSelectedModel(k)}
                      className="px-5 py-3.5 text-sm font-semibold text-gray-900 dark:text-white"
                    >
                      {MODEL_LABELS[k]}
                    </TableCell>
                    <TableCell
                      onClick={() => setSelectedModel(k)}
                      className="px-5 py-3.5 font-mono text-sm font-semibold text-gray-800 tabular-nums dark:text-gray-200"
                    >
                      {formatPct(m.accuracy)}
                    </TableCell>
                    <TableCell
                      onClick={() => setSelectedModel(k)}
                      className="px-5 py-3.5 font-mono text-sm text-gray-700 tabular-nums dark:text-gray-300"
                    >
                      {formatPct(m.precision)}
                    </TableCell>
                    <TableCell
                      onClick={() => setSelectedModel(k)}
                      className="px-5 py-3.5 font-mono text-sm text-gray-700 tabular-nums dark:text-gray-300"
                    >
                      {formatPct(m.recall)}
                    </TableCell>
                    <TableCell
                      onClick={() => setSelectedModel(k)}
                      className="px-5 py-3.5 font-mono text-sm text-gray-700 tabular-nums dark:text-gray-300"
                    >
                      {formatPct(m.f1)}
                    </TableCell>
                    <TableCell
                      onClick={() => setSelectedModel(k)}
                      className="px-5 py-3.5 font-mono text-sm font-semibold text-brand-600 tabular-nums dark:text-brand-400"
                    >
                      {formatPct(m.roc_auc)}
                    </TableCell>
                    <TableCell
                      onClick={() => setSelectedModel(k)}
                      className="px-5 py-3.5 font-mono text-xs text-gray-500 tabular-nums dark:text-gray-400"
                    >
                      {formatMs(m.mean_time_ms)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Confusion Matrix + Per-Class Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6 lg:col-span-6 dark:border-gray-800 dark:bg-gray-900">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                Confusion Matrix — {MODEL_LABELS[selectedModel]}
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Rows = True Label · Columns = Predicted Label
              </p>
            </div>
            <div className="flex flex-wrap gap-1">
              {MODEL_ORDER.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSelectedModel(k)}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-xs font-semibold transition",
                    selectedModel === k
                      ? "bg-brand-500 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-white/8 dark:text-gray-300",
                  )}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-2 text-center text-xs">
              <thead>
                <tr>
                  <th className="p-2 text-left text-gray-400">True \ Pred</th>
                  {metrics.classes.map((c) => (
                    <th
                      key={c}
                      className="p-2 font-semibold text-gray-700 dark:text-gray-300"
                    >
                      {CLASS_META[c].label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cm.map((row, rIdx) => (
                  <tr key={metrics.classes[rIdx]}>
                    <td className="p-2 text-left font-semibold text-gray-700 dark:text-gray-300">
                      {CLASS_META[metrics.classes[rIdx]].label}
                    </td>
                    {row.map((val, cIdx) => {
                      const intensity = val / maxCell;
                      const isDiag = rIdx === cIdx;
                      return (
                        <td
                          key={cIdx}
                          style={{
                            backgroundColor: isDiag
                              ? `rgba(70, 95, 255, ${0.14 + intensity * 0.65})`
                              : val > 0
                                ? `rgba(240, 68, 56, ${0.1 + intensity * 0.45})`
                                : undefined,
                          }}
                          className={cn(
                            "rounded-xl py-4 font-mono text-sm font-bold tabular-nums",
                            isDiag && intensity > 0.45
                              ? "text-white"
                              : "bg-gray-50 text-gray-800 dark:bg-white/5 dark:text-gray-200",
                          )}
                        >
                          {val}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6 lg:col-span-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="mb-1 text-base font-semibold text-gray-900 dark:text-white">
            Per-Class Breakdown — {MODEL_LABELS[selectedModel]}
          </h2>
          <p className="mb-4 text-xs text-gray-500 dark:text-gray-400">
            Precision, Recall, F1-score, and Support per ultrasound category
          </p>

          <div className="space-y-3">
            {metrics.classes.map((cls) => {
              const pc = activeMetrics.per_class[cls];
              const meta = CLASS_META[cls];
              return (
                <div
                  key={cls}
                  className="rounded-xl border border-gray-100 bg-gray-50/70 p-4 dark:border-gray-800 dark:bg-white/3"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        meta.badgeBg,
                        meta.badgeText,
                      )}
                    >
                      <span className={cn("size-1.5 rounded-full", meta.dot)} />
                      {meta.label}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      Support: <strong>{pc.support}</strong> images
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-white p-2 dark:bg-gray-900">
                      <p className="text-[11px] text-gray-500">Precision</p>
                      <p className="font-mono text-sm font-bold text-gray-900 dark:text-white">
                        {formatPct(pc.precision)}
                      </p>
                    </div>
                    <div className="rounded-lg bg-white p-2 dark:bg-gray-900">
                      <p className="text-[11px] text-gray-500">Recall</p>
                      <p className="font-mono text-sm font-bold text-gray-900 dark:text-white">
                        {formatPct(pc.recall)}
                      </p>
                    </div>
                    <div className="rounded-lg bg-white p-2 dark:bg-gray-900">
                      <p className="text-[11px] text-gray-500">F1-Score</p>
                      <p className="font-mono text-sm font-bold text-gray-900 dark:text-white">
                        {formatPct(pc.f1)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
