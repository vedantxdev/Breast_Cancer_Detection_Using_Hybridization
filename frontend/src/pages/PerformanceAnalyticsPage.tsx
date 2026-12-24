import type { ModelKey } from "@/api/types";
import { PageTransition } from "@/components/glass/PageTransition";
import { PageMeta } from "@/components/shared/page-meta";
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
import { Activity, CircleCheck, Clock } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import ReactApexChart from "react-apexcharts";

export default function PerformanceAnalyticsPage() {
  const { stats, metrics } = useAnalysis();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [selectedModel, setSelectedModel] = useState<ModelKey>("Ensemble");

  const labelColor = isDark ? "#94A3B8" : "#64748B";
  const gridColor = isDark ? "#1E2E42" : "#E2E5E9";
  const navyBar = isDark ? "#2AA6A4" : "#0F2942";

  const total = stats?.total ?? 0;
  const completed = stats?.completed ?? 0;
  const failed = stats?.failed ?? 0;
  const successRate = total > 0 ? completed / total : null;

  // 1. Model Accuracy / Precision / Recall / F1 / ROC-AUC
  const evalOptions: ApexOptions = {
    chart: {
      type: "bar",
      fontFamily: '"DM Sans", system-ui, sans-serif',
      toolbar: { show: false },
      animations: { enabled: true, speed: 400 },
    },
    colors: ["#0F2942", "#0E7C7B", "#2563EB", "#D97706", "#C94A38"],
    plotOptions: {
      bar: { horizontal: false, columnWidth: "56%", borderRadius: 5 },
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories: MODEL_ORDER,
      labels: { style: { colors: labelColor } },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      min: 0,
      max: 100,
      tickAmount: 4,
      labels: {
        style: { colors: labelColor },
        formatter: (v) => `${v}%`,
      },
    },
    grid: { borderColor: gridColor, strokeDashArray: 4 },
    legend: { position: "top", labels: { colors: labelColor } },
    tooltip: {
      theme: isDark ? "dark" : "light",
      y: { formatter: (v) => (v != null ? `${v}%` : "—") },
    },
  };

  const toPct = (v: number | null) =>
    v === null ? 0 : Number((v * 100).toFixed(1));

  const evalSeries = metrics
    ? [
        {
          name: "Accuracy",
          data: MODEL_ORDER.map((k) => toPct(metrics.models[k].accuracy)),
        },
        {
          name: "Precision",
          data: MODEL_ORDER.map((k) => toPct(metrics.models[k].precision)),
        },
        {
          name: "Recall",
          data: MODEL_ORDER.map((k) => toPct(metrics.models[k].recall)),
        },
        {
          name: "F1-Score",
          data: MODEL_ORDER.map((k) => toPct(metrics.models[k].f1)),
        },
        {
          name: "ROC-AUC",
          data: MODEL_ORDER.map((k) => toPct(metrics.models[k].roc_auc)),
        },
      ]
    : [];

  // 2. Prediction Distribution Donut (/api/stats)
  const distSeries = [
    stats?.by_label.normal ?? 0,
    stats?.by_label.benign ?? 0,
    stats?.by_label.malignant ?? 0,
  ];
  const distTotal = distSeries.reduce((a, b) => a + b, 0);

  const distOptions: ApexOptions = {
    chart: {
      type: "donut",
      fontFamily: '"DM Sans", system-ui, sans-serif',
      animations: { enabled: true, speed: 400 },
    },
    labels: ["Normal", "Benign", "Malignant"],
    colors: ["#2563EB", "#0E7C7B", "#C94A38"],
    stroke: { width: 2, colors: [isDark ? "#111C2B" : "#FFFFFF"] },
    dataLabels: { enabled: false },
    legend: { position: "bottom", labels: { colors: labelColor } },
    plotOptions: {
      pie: {
        donut: {
          size: "68%",
          labels: {
            show: true,
            total: {
              show: true,
              label: "Completed",
              color: labelColor,
              formatter: () => `${distTotal}`,
            },
          },
        },
      },
    },
    tooltip: { theme: isDark ? "dark" : "light" },
  };

  // 3. Mean Inference Time per Model (/api/metrics)
  const latencyOptions: ApexOptions = {
    chart: {
      type: "bar",
      fontFamily: '"DM Sans", system-ui, sans-serif',
      toolbar: { show: false },
    },
    colors: [navyBar],
    plotOptions: {
      bar: { horizontal: true, borderRadius: 6, barHeight: "50%" },
    },
    dataLabels: {
      enabled: true,
      formatter: (v: number) => `${v.toFixed(1)} ms`,
      style: { fontSize: "12px", colors: [labelColor] },
      offsetX: 6,
    },
    xaxis: {
      categories: MODEL_ORDER,
      labels: { style: { colors: labelColor } },
    },
    yaxis: { labels: { style: { colors: labelColor } } },
    grid: { borderColor: gridColor, strokeDashArray: 4 },
    tooltip: {
      theme: isDark ? "dark" : "light",
      y: { formatter: (v) => (v != null ? `${v.toFixed(1)} ms` : "—") },
    },
  };

  const latencySeries = [
    {
      name: "Mean Inference Time (ms)",
      data: MODEL_ORDER.map((k) =>
        Number((metrics?.models[k].mean_time_ms ?? 0).toFixed(1)),
      ),
    },
  ];

  // 4. Daily Analysis Activity (/api/stats)
  const daily = stats?.daily ?? [];
  const dailyOptions: ApexOptions = {
    chart: {
      type: "bar",
      stacked: true,
      fontFamily: '"DM Sans", system-ui, sans-serif',
      toolbar: { show: false },
    },
    colors: ["#2563EB", "#0E7C7B", "#C94A38", "#94A3B8"],
    plotOptions: {
      bar: { horizontal: false, columnWidth: "40%", borderRadius: 5 },
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories: daily.map((d) => d.date),
      labels: { style: { colors: labelColor } },
      axisBorder: { show: false },
    },
    yaxis: {
      min: 0,
      forceNiceScale: true,
      labels: {
        style: { colors: labelColor },
        formatter: (v) => `${Math.round(v)}`,
      },
    },
    grid: { borderColor: gridColor, strokeDashArray: 4 },
    legend: { position: "top", labels: { colors: labelColor } },
    tooltip: { theme: isDark ? "dark" : "light" },
  };

  const dailySeries = [
    { name: "Normal", data: daily.map((d) => d.normal) },
    { name: "Benign", data: daily.map((d) => d.benign) },
    { name: "Malignant", data: daily.map((d) => d.malignant) },
    { name: "Failed", data: daily.map((d) => d.failed) },
  ];

  const activeMetrics = metrics?.models[selectedModel];
  const cm = activeMetrics?.confusion_matrix ?? [];
  const maxCell = Math.max(...cm.flat(), 1);

  return (
    <PageTransition className="space-y-6">
      <PageMeta
        title="Performance Analytics — BreastCare AI"
        description="Model evaluation benchmarks, confusion matrices, prediction distribution, daily activity, and latency."
      />

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--color-fg)]">
          Performance Analytics
        </h1>
        <p className="mt-1 text-sm text-[var(--color-fg-secondary)]">
          Verified offline evaluation benchmarks (
          <code className="font-mono text-xs">/api/metrics</code>) paired with
          live operational telemetry (
          <code className="font-mono text-xs">/api/stats</code>).
        </p>
      </div>

      {/* Top 3 operational KPIs */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {[
          {
            label: "Logged Success Rate",
            value: formatPct(successRate),
            sub: `${completed} completed · ${failed} failed`,
            icon: (
              <CircleCheck
                aria-hidden="true"
                className="size-4.5 text-[var(--color-accent)]"
              />
            ),
          },
          {
            label: "Avg. End-to-End Time",
            value: formatMs(stats?.avg_total_ms),
            sub: "Includes Grad-CAM + SHAP",
            icon: (
              <Clock
                aria-hidden="true"
                className="size-4.5 text-[var(--color-primary)] dark:text-[var(--color-accent)]"
              />
            ),
          },
          {
            label: "Ensemble Benchmark Acc.",
            value: formatPct(metrics?.models.Ensemble.accuracy),
            sub: metrics ? `ROC-AUC ${formatPct(metrics.models.Ensemble.roc_auc)}` : "Unavailable",
            icon: (
              <Activity
                aria-hidden="true"
                className="size-4.5 text-blue-600 dark:text-blue-400"
              />
            ),
          },
        ].map((card) => (
          <div key={card.label} className="clinical-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--color-fg-secondary)]">
                {card.label}
              </span>
              {card.icon}
            </div>
            <p className="mt-2 font-heading text-2xl font-bold text-[var(--color-fg)] tabular-nums">
              {card.value}
            </p>
            <p className="mt-1 text-xs text-[var(--color-fg-muted)]">
              {card.sub}
            </p>
          </div>
        ))}
      </div>

      {/* Model Evaluation Benchmark + Prediction Distribution */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="clinical-card p-5 sm:p-6 xl:col-span-8">
          <h2 className="text-base font-semibold text-[var(--color-fg)]">
            Model Evaluation Metrics Comparison
          </h2>
          <p className="mb-4 text-xs text-[var(--color-fg-secondary)]">
            Accuracy, Precision, Recall, F1-score, and ROC-AUC across all 5
            models
          </p>
          {metrics ? (
            <ReactApexChart
              options={evalOptions}
              series={evalSeries}
              type="bar"
              height={275}
            />
          ) : (
            <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-[var(--color-border-strong)] text-sm text-[var(--color-fg-muted)]">
              No evaluation report found. Run python evaluate.py.
            </div>
          )}
        </div>

        <div className="clinical-card p-5 sm:p-6 xl:col-span-4">
          <h2 className="text-base font-semibold text-[var(--color-fg)]">
            Prediction Distribution
          </h2>
          <p className="mb-3 text-xs text-[var(--color-fg-secondary)]">
            Logged ensemble predictions by class
          </p>
          {distTotal === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-[var(--color-border-strong)] px-4 text-center text-sm text-[var(--color-fg-muted)]">
              No completed predictions logged yet.
            </div>
          ) : (
            <ReactApexChart
              options={distOptions}
              series={distSeries}
              type="donut"
              height={275}
            />
          )}
        </div>
      </div>

      {/* Daily Activity + Mean Inference Latency */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="clinical-card p-5 sm:p-6 xl:col-span-7">
          <h2 className="text-base font-semibold text-[var(--color-fg)]">
            Daily Analysis Activity
          </h2>
          <p className="mb-4 text-xs text-[var(--color-fg-secondary)]">
            Analyses logged per day grouped by prediction class and status
          </p>
          {daily.length === 0 ? (
            <div className="flex h-60 items-center justify-center rounded-xl border border-dashed border-[var(--color-border-strong)] text-sm text-[var(--color-fg-muted)]">
              No daily analysis activity recorded yet.
            </div>
          ) : (
            <ReactApexChart
              options={dailyOptions}
              series={dailySeries}
              type="bar"
              height={255}
            />
          )}
        </div>

        <div className="clinical-card p-5 sm:p-6 xl:col-span-5">
          <h2 className="text-base font-semibold text-[var(--color-fg)]">
            Average Inference Time by Model (CPU)
          </h2>
          <p className="mb-4 text-xs text-[var(--color-fg-secondary)]">
            Mean per-model runtime measured on {metrics?.n ?? 0} test images
          </p>
          {metrics ? (
            <ReactApexChart
              options={latencyOptions}
              series={latencySeries}
              type="bar"
              height={255}
            />
          ) : (
            <div className="flex h-60 items-center justify-center rounded-xl border border-dashed border-[var(--color-border-strong)] text-sm text-[var(--color-fg-muted)]">
              No latency metrics available.
            </div>
          )}
        </div>
      </div>

      {/* Confusion Matrix & Per-Class Metrics */}
      {metrics && activeMetrics && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="clinical-card p-5 sm:p-6 lg:col-span-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-[var(--color-fg)]">
                  Confusion Matrix — {MODEL_LABELS[selectedModel]}
                </h2>
                <p className="text-xs text-[var(--color-fg-secondary)]">
                  Rows = True Label · Columns = Predicted Label
                </p>
              </div>
              <div
                role="tablist"
                aria-label="Select model confusion matrix"
                className="glass-track glass-rim relative inline-flex flex-wrap gap-1 rounded-xl p-1"
              >
                {MODEL_ORDER.map((k) => {
                  const active = selectedModel === k;
                  return (
                    <button
                      key={k}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setSelectedModel(k)}
                      className={cn(
                        "relative z-10 cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors duration-180 focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:outline-none active:scale-[0.97]",
                        active
                          ? "text-[var(--color-on-primary)]"
                          : "text-[var(--color-fg-secondary)] hover:text-[var(--color-fg)]",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="perf-cm-pill"
                          transition={{
                            type: "spring",
                            stiffness: 460,
                            damping: 35,
                          }}
                          className="liquid-pill absolute inset-0 rounded-lg"
                        />
                      )}
                      <span className="relative z-10">{k}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-separate border-spacing-2 text-center text-xs">
                <thead>
                  <tr>
                    <th className="p-2 text-left text-[var(--color-fg-muted)]">
                      True \ Pred
                    </th>
                    {metrics.classes.map((c) => (
                      <th
                        key={c}
                        className="p-2 font-semibold text-[var(--color-fg-secondary)]"
                      >
                        {CLASS_META[c].label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {cm.map((row, rIdx) => (
                    <tr key={metrics.classes[rIdx]}>
                      <td className="p-2 text-left font-semibold text-[var(--color-fg-secondary)]">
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
                                ? `rgba(14, 124, 123, ${0.14 + intensity * 0.65})`
                                : val > 0
                                  ? `rgba(201, 74, 56, ${0.1 + intensity * 0.45})`
                                  : undefined,
                            }}
                            className={cn(
                              "rounded-xl py-3.5 font-mono text-sm font-bold tabular-nums",
                              isDiag && intensity > 0.45
                                ? "text-white"
                                : "bg-[var(--color-surface-subtle)] text-[var(--color-fg)]",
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

          <div className="clinical-card p-5 sm:p-6 lg:col-span-6">
            <h2 className="mb-1 text-base font-semibold text-[var(--color-fg)]">
              Per-Class Metrics — {MODEL_LABELS[selectedModel]}
            </h2>
            <p className="mb-4 text-xs text-[var(--color-fg-secondary)]">
              Precision, Recall, F1-score, and Support by ultrasound class
            </p>
            <div className="space-y-3">
              {metrics.classes.map((cls) => {
                const pc = activeMetrics.per_class[cls];
                const meta = CLASS_META[cls];
                return (
                  <div
                    key={cls}
                    className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)]/60 p-3.5"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          meta.badgeBg,
                          meta.badgeText,
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn("size-1.5 rounded-full", meta.dot)}
                        />
                        {meta.label}
                      </span>
                      <span className="text-xs text-[var(--color-fg-muted)]">
                        Support: <strong className="text-[var(--color-fg)]">{pc.support}</strong>
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-lg bg-[var(--color-surface)] p-2">
                        <p className="text-[11px] text-[var(--color-fg-muted)]">
                          Precision
                        </p>
                        <p className="font-mono text-sm font-bold text-[var(--color-fg)] tabular-nums">
                          {formatPct(pc.precision)}
                        </p>
                      </div>
                      <div className="rounded-lg bg-[var(--color-surface)] p-2">
                        <p className="text-[11px] text-[var(--color-fg-muted)]">
                          Recall
                        </p>
                        <p className="font-mono text-sm font-bold text-[var(--color-fg)] tabular-nums">
                          {formatPct(pc.recall)}
                        </p>
                      </div>
                      <div className="rounded-lg bg-[var(--color-surface)] p-2">
                        <p className="text-[11px] text-[var(--color-fg-muted)]">
                          F1-Score
                        </p>
                        <p className="font-mono text-sm font-bold text-[var(--color-fg)] tabular-nums">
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
      )}
    </PageTransition>
  );
}
