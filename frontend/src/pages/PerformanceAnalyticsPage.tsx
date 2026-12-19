import { PageTransition } from "@/components/glass/PageTransition";
import { PageMeta } from "@/components/shared/page-meta";
import { useAnalysis, useTheme } from "@/contexts";
import { formatMs, formatPct, MODEL_ORDER } from "@/utils/format";
import type { ApexOptions } from "apexcharts";
import { Activity, CircleCheck, CircleX, Clock } from "lucide-react";
import ReactApexChart from "react-apexcharts";

export default function PerformanceAnalyticsPage() {
  const { stats, metrics } = useAnalysis();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const labelColor = isDark ? "#9CA3AF" : "#6B7280";
  const gridColor = isDark ? "#1F2937" : "#F3F4F6";

  const total = stats?.total ?? 0;
  const completed = stats?.completed ?? 0;
  const failed = stats?.failed ?? 0;
  const successRate = total > 0 ? completed / total : null;

  // 1. Average inference time per model (from real /metrics)
  const latencyOptions: ApexOptions = {
    chart: {
      type: "bar",
      fontFamily: "Outfit, sans-serif",
      toolbar: { show: false },
    },
    colors: ["#465FFF"],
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

  // 2. Classification trend line chart
  const daily = stats?.daily ?? [];
  const trendOptions: ApexOptions = {
    chart: {
      type: "area",
      fontFamily: "Outfit, sans-serif",
      toolbar: { show: false },
    },
    colors: ["#465FFF", "#12B76A", "#F04438"],
    stroke: { curve: "smooth", width: 2 },
    fill: {
      type: "gradient",
      gradient: { opacityFrom: 0.25, opacityTo: 0.02 },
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

  const trendSeries = [
    { name: "Normal", data: daily.map((d) => d.normal) },
    { name: "Benign", data: daily.map((d) => d.benign) },
    { name: "Malignant", data: daily.map((d) => d.malignant) },
  ];

  // 3. Score Calibration (Mean score when correct vs wrong from /metrics)
  const calibOptions: ApexOptions = {
    chart: {
      type: "bar",
      fontFamily: "Outfit, sans-serif",
      toolbar: { show: false },
    },
    colors: ["#12B76A", "#F04438"],
    plotOptions: {
      bar: { horizontal: false, columnWidth: "48%", borderRadius: 6 },
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories: MODEL_ORDER,
      labels: { style: { colors: labelColor } },
      axisBorder: { show: false },
    },
    yaxis: {
      min: 0,
      max: 100,
      labels: {
        style: { colors: labelColor },
        formatter: (v) => `${v}%`,
      },
    },
    grid: { borderColor: gridColor, strokeDashArray: 4 },
    legend: { position: "top", labels: { colors: labelColor } },
    tooltip: {
      theme: isDark ? "dark" : "light",
      y: { formatter: (v) => `${v}%` },
    },
  };

  const calibSeries = [
    {
      name: "Mean Score (Correct)",
      data: MODEL_ORDER.map((k) =>
        Number(((metrics?.models[k].mean_score_correct ?? 0) * 100).toFixed(1)),
      ),
    },
    {
      name: "Mean Score (Incorrect)",
      data: MODEL_ORDER.map((k) =>
        Number(((metrics?.models[k].mean_score_wrong ?? 0) * 100).toFixed(1)),
      ),
    },
  ];

  return (
    <PageTransition className="space-y-6">
      <PageMeta
        title="Performance Analytics — BreastCare AI"
        description="Operational latency, success rates, score calibration, and classification trends."
      />

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          Performance Analytics
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Real operational latency, success/failure rates, and classification
          trends from backend logs and evaluation benchmarks.
        </p>
      </div>

      {/* Top operational KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Success Rate",
            value: formatPct(successRate),
            sub: `${completed} of ${total} requests`,
            icon: <CircleCheck className="size-5 text-emerald-500" />,
          },
          {
            label: "Failed Requests",
            value: `${failed}`,
            sub: total > 0 ? formatPct(failed / total) : "0%",
            icon: <CircleX className="size-5 text-red-500" />,
          },
          {
            label: "Avg. End-to-End Time",
            value: formatMs(stats?.avg_total_ms),
            sub: "Includes Grad-CAM + SHAP",
            icon: <Clock className="size-5 text-brand-500" />,
          },
          {
            label: "Ensemble Benchmark Acc.",
            value: formatPct(metrics?.models.Ensemble.accuracy),
            sub: metrics ? `n = ${metrics.n} images` : "Not evaluated",
            icon: <Activity className="size-5 text-teal-600" />,
          },
        ].map((card) => (
          <div
            key={card.label}
            className="card-hover rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                {card.label}
              </span>
              {card.icon}
            </div>
            <p className="mt-2 text-2xl font-bold text-gray-900 tabular-nums dark:text-white">
              {card.value}
            </p>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {card.sub}
            </p>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6 xl:col-span-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            Mean Inference Latency by Model (CPU)
          </h2>
          <p className="mb-4 text-xs text-gray-500 dark:text-gray-400">
            Measured per-model runtime during offline evaluation on{" "}
            {metrics?.n ?? 0} images
          </p>
          {metrics ? (
            <ReactApexChart
              options={latencyOptions}
              series={latencySeries}
              type="bar"
              height={260}
            />
          ) : (
            <div className="flex h-60 items-center justify-center text-sm text-gray-500">
              No evaluation timings available.
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6 xl:col-span-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            Score Calibration (Correct vs Incorrect)
          </h2>
          <p className="mb-4 text-xs text-gray-500 dark:text-gray-400">
            Average winning class probability score when predictions are right vs
            wrong
          </p>
          {metrics ? (
            <ReactApexChart
              options={calibOptions}
              series={calibSeries}
              type="bar"
              height={260}
            />
          ) : (
            <div className="flex h-60 items-center justify-center text-sm text-gray-500">
              No calibration data available.
            </div>
          )}
        </div>
      </div>

      {/* Classification trends */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">
          Classification Trends Over Time
        </h2>
        <p className="mb-4 text-xs text-gray-500 dark:text-gray-400">
          Logged Normal, Benign, and Malignant predictions by date
        </p>
        {daily.length === 0 ? (
          <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-gray-200 text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400">
            Run analyses to populate daily classification trends.
          </div>
        ) : (
          <ReactApexChart
            options={trendOptions}
            series={trendSeries}
            type="area"
            height={260}
          />
        )}
      </div>
    </PageTransition>
  );
}
