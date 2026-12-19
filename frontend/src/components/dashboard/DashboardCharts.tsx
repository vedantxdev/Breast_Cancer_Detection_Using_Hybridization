import type { DashboardStats, EvaluationReport } from "@/api/types";
import { useTheme } from "@/contexts";
import { cn } from "@/utils";
import { formatPct, MODEL_ORDER } from "@/utils/format";
import type { ApexOptions } from "apexcharts";
import { useMemo, useState } from "react";
import ReactApexChart from "react-apexcharts";

interface DashboardChartsProps {
  stats: DashboardStats | null;
  metrics: EvaluationReport | null;
}

export function DashboardCharts({ stats, metrics }: DashboardChartsProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [range, setRange] = useState<"all" | "7d" | "30d">("all");
  const [metricView, setMetricView] = useState<"accuracy" | "f1" | "roc_auc">(
    "accuracy",
  );

  const labelColor = isDark ? "#9CA3AF" : "#6B7280";
  const gridColor = isDark ? "#1F2937" : "#F3F4F6";

  // 1. Activity over time (filtered)
  const filteredDaily = useMemo(() => {
    const all = stats?.daily ?? [];
    if (range === "all") return all;
    const days = range === "7d" ? 7 : 30;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const cutoffIso = cutoff.toISOString().slice(0, 10);
    return all.filter((d) => d.date >= cutoffIso);
  }, [stats, range]);

  const activityOptions: ApexOptions = {
    chart: {
      type: "bar",
      stacked: true,
      fontFamily: "Outfit, sans-serif",
      toolbar: { show: false },
      animations: { enabled: true, speed: 450 },
    },
    colors: ["#465FFF", "#12B76A", "#F04438", "#9CA3AF"],
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "42%",
        borderRadius: 6,
      },
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories: filteredDaily.map((d) => d.date),
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: labelColor, fontSize: "12px" } },
    },
    yaxis: {
      labels: {
        style: { colors: labelColor, fontSize: "12px" },
        formatter: (val) => `${Math.round(val)}`,
      },
      min: 0,
      forceNiceScale: true,
    },
    grid: {
      borderColor: gridColor,
      strokeDashArray: 4,
      xaxis: { lines: { show: false } },
    },
    legend: {
      position: "top",
      horizontalAlign: "left",
      labels: { colors: labelColor },
    },
    tooltip: { theme: isDark ? "dark" : "light" },
  };

  const activitySeries = [
    { name: "Normal", data: filteredDaily.map((d) => d.normal) },
    { name: "Benign", data: filteredDaily.map((d) => d.benign) },
    { name: "Malignant", data: filteredDaily.map((d) => d.malignant) },
    { name: "Failed", data: filteredDaily.map((d) => d.failed) },
  ];

  // 2. Prediction distribution donut
  const distSeries = [
    stats?.by_label.normal ?? 0,
    stats?.by_label.benign ?? 0,
    stats?.by_label.malignant ?? 0,
  ];
  const distTotal = distSeries.reduce((a, b) => a + b, 0);

  const distOptions: ApexOptions = {
    chart: {
      type: "donut",
      fontFamily: "Outfit, sans-serif",
      animations: { enabled: true, speed: 450 },
    },
    labels: ["Normal", "Benign", "Malignant"],
    colors: ["#465FFF", "#12B76A", "#F04438"],
    stroke: { width: 2, colors: [isDark ? "#111827" : "#FFFFFF"] },
    dataLabels: { enabled: false },
    legend: {
      position: "bottom",
      labels: { colors: labelColor },
    },
    plotOptions: {
      pie: {
        donut: {
          size: "70%",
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

  // 3. Model performance comparison chart (from real /metrics)
  const modelPerfData = MODEL_ORDER.map((k) => {
    const m = metrics?.models[k];
    if (!m) return 0;
    const raw =
      metricView === "accuracy"
        ? m.accuracy
        : metricView === "f1"
          ? m.f1
          : (m.roc_auc ?? 0);
    return Number((raw * 100).toFixed(1));
  });

  const perfOptions: ApexOptions = {
    chart: {
      type: "bar",
      fontFamily: "Outfit, sans-serif",
      toolbar: { show: false },
      animations: { enabled: true, speed: 450 },
    },
    colors: ["#465FFF"],
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "46%",
        borderRadius: 8,
        distributed: true,
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (v: number) => `${v}%`,
      offsetY: -18,
      style: { fontSize: "12px", colors: [labelColor], fontWeight: 600 },
    },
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
    legend: { show: false },
    tooltip: {
      theme: isDark ? "dark" : "light",
      y: { formatter: (v) => `${v}%` },
    },
  };

  return (
    <div className="space-y-6">
      {/* Logistics-style 12-col row: Activity (8) + Distribution (4) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6 xl:col-span-8 dark:border-gray-800 dark:bg-gray-900">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                Analysis Activity Over Time
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Daily predictions grouped by predicted class and status
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-gray-200 bg-gray-50 p-1 dark:border-gray-800 dark:bg-white/5">
              {(["7d", "30d", "all"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-xs font-medium transition",
                    range === r
                      ? "bg-white text-gray-900 shadow-theme-xs dark:bg-gray-800 dark:text-white"
                      : "text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white",
                  )}
                >
                  {r === "all" ? "All" : r === "7d" ? "7 Days" : "30 Days"}
                </button>
              ))}
            </div>
          </div>

          {filteredDaily.length === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-gray-200 text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400">
              No analysis activity recorded in this period yet.
            </div>
          ) : (
            <ReactApexChart
              options={activityOptions}
              series={activitySeries}
              type="bar"
              height={265}
            />
          )}
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6 xl:col-span-4 dark:border-gray-800 dark:bg-gray-900">
          <div className="mb-3">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              Prediction Distribution
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Completed ensemble predictions
            </p>
          </div>

          {distTotal === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-gray-200 text-center text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400">
              Run an ultrasound analysis to populate distribution.
            </div>
          ) : (
            <ReactApexChart
              options={distOptions}
              series={distSeries}
              type="donut"
              height={265}
            />
          )}
        </div>
      </div>

      {/* Model performance chart (real evaluation metrics on test_images) */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6 dark:border-gray-800 dark:bg-gray-900">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              Model Performance Benchmark
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {metrics
                ? `Measured on ${metrics.n} BUSI test images (${metrics.averaging} average)`
                : "Evaluation metrics unavailable (run python evaluate.py)"}
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-gray-200 bg-gray-50 p-1 dark:border-gray-800 dark:bg-white/5">
            {(
              [
                { id: "accuracy", label: "Accuracy" },
                { id: "f1", label: "Macro F1" },
                { id: "roc_auc", label: "ROC-AUC" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMetricView(m.id)}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-xs font-medium transition",
                  metricView === m.id
                    ? "bg-white text-gray-900 shadow-theme-xs dark:bg-gray-800 dark:text-white"
                    : "text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white",
                )}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {metrics ? (
          <>
            <ReactApexChart
              options={perfOptions}
              series={[
                {
                  name:
                    metricView === "accuracy"
                      ? "Accuracy"
                      : metricView === "f1"
                        ? "Macro F1"
                        : "ROC-AUC",
                  data: modelPerfData,
                },
              ]}
              type="bar"
              height={240}
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
              <span>
                Ensemble accuracy:{" "}
                <strong className="text-gray-800 dark:text-white">
                  {formatPct(metrics.models.Ensemble.accuracy)}
                </strong>{" "}
                · ROC-AUC:{" "}
                <strong className="text-gray-800 dark:text-white">
                  {formatPct(metrics.models.Ensemble.roc_auc)}
                </strong>
              </span>
              <span className="text-[11px]">{metrics.caveat}</span>
            </div>
          </>
        ) : (
          <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-gray-200 text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400">
            No evaluation report loaded.
          </div>
        )}
      </div>
    </div>
  );
}
