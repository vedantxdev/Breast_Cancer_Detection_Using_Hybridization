import type { EvaluationReport } from "@/api/types";
import { SectionReveal } from "@/components/glass/PageTransition";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/contexts";
import { cn } from "@/utils";
import { formatPct, MODEL_ORDER } from "@/utils/format";
import type { ApexOptions } from "apexcharts";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import ReactApexChart from "react-apexcharts";
import { Link } from "react-router";

interface DashboardChartsProps {
  metrics: EvaluationReport | null;
}

/**
 * Single spacious Model Performance section per MASTER.md v2.0.
 * Solid card surface, backed strictly by real /api/metrics data.
 */
export function DashboardCharts({ metrics }: DashboardChartsProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [metricView, setMetricView] = useState<
    "accuracy" | "precision" | "recall" | "f1"
  >("accuracy");

  const labelColor = isDark ? "#94A3B8" : "#64748B";
  const valueColor = isDark ? "#F1F5F9" : "#0F1F33";
  const gridColor = isDark ? "#1E2E42" : "#E2E5E9";
  const primaryBar = isDark ? "#2AA6A4" : "#0F2942";
  const ensembleBar = isDark ? "#5EEAD4" : "#0E7C7B";

  const modelPerfData = MODEL_ORDER.map((k) => {
    const m = metrics?.models[k];
    if (!m) return 0;
    const raw =
      metricView === "accuracy"
        ? m.accuracy
        : metricView === "precision"
          ? m.precision
          : metricView === "recall"
            ? m.recall
            : m.f1;
    return Number((raw * 100).toFixed(1));
  });

  const perfOptions: ApexOptions = {
    chart: {
      type: "bar",
      fontFamily: '"DM Sans", system-ui, sans-serif',
      toolbar: { show: false },
      animations: { enabled: true, speed: 400 },
    },
    colors: MODEL_ORDER.map((k) => (k === "Ensemble" ? ensembleBar : primaryBar)),
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "42%",
        borderRadius: 7,
        distributed: true,
        dataLabels: { position: "top" },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (v: number) => `${v}%`,
      offsetY: -20,
      style: { fontSize: "12px", colors: [valueColor], fontWeight: 600 },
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

  const metricTabs = [
    { id: "accuracy", label: "Accuracy" },
    { id: "precision", label: "Precision" },
    { id: "recall", label: "Recall" },
    { id: "f1", label: "F1-Score" },
  ] as const;

  return (
    <SectionReveal delay={0.08}>
    <section
      aria-label="Model performance"
      className="clinical-card p-5 sm:p-6"
    >
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-[var(--color-fg)]">
            Model Performance
          </h2>
          <p className="mt-0.5 text-xs text-[var(--color-fg-secondary)]">
            {metrics
              ? `Evaluated on ${metrics.n} BUSI ultrasound images (${metrics.averaging} average)`
              : "Run python evaluate.py to generate verified per-model benchmarks"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Selective liquid glass segmented toggle */}
          <div
            role="tablist"
            aria-label="Benchmark metric selector"
            className="glass-track glass-rim relative inline-flex rounded-xl p-1"
          >
            {metricTabs.map((m) => {
              const active = metricView === m.id;
              return (
                <button
                  key={m.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setMetricView(m.id)}
                  className={cn(
                    "relative z-10 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-180 focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:outline-none active:scale-[0.97]",
                    active
                      ? "text-[var(--color-on-primary)]"
                      : "text-[var(--color-fg-secondary)] hover:text-[var(--color-fg)]",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="dashboard-metric-pill"
                      transition={{
                        type: "spring",
                        stiffness: 460,
                        damping: 35,
                      }}
                      className="liquid-pill absolute inset-0 rounded-lg"
                    />
                  )}
                  <span className="relative z-10">{m.label}</span>
                </button>
              );
            })}
          </div>

          <Link to="/model-comparison">
            <Button variant="outline" size="sm">
              Full Comparison
              <ArrowRight aria-hidden="true" className="btn-arrow size-3.5" />
            </Button>
          </Link>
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
                    : metricView === "precision"
                      ? "Precision"
                      : metricView === "recall"
                        ? "Recall"
                        : "F1-Score",
                data: modelPerfData,
              },
            ]}
            type="bar"
            height={250}
          />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3.5 text-xs text-[var(--color-fg-secondary)]">
            <span className="tabular-nums">
              Ensemble Accuracy:{" "}
              <strong className="font-semibold text-[var(--color-fg)]">
                {formatPct(metrics.models.Ensemble.accuracy)}
              </strong>{" "}
              · Precision:{" "}
              <strong className="font-semibold text-[var(--color-fg)]">
                {formatPct(metrics.models.Ensemble.precision)}
              </strong>{" "}
              · Recall:{" "}
              <strong className="font-semibold text-[var(--color-fg)]">
                {formatPct(metrics.models.Ensemble.recall)}
              </strong>{" "}
              · F1:{" "}
              <strong className="font-semibold text-[var(--color-fg)]">
                {formatPct(metrics.models.Ensemble.f1)}
              </strong>
            </span>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--color-border-strong)] px-6 py-12 text-center">
          <p className="text-sm font-medium text-[var(--color-fg)]">
            No evaluation benchmark loaded
          </p>
          <p className="mt-1 max-w-md text-xs text-[var(--color-fg-secondary)]">
            Run <code className="font-mono">python evaluate.py</code> in the
            project root to evaluate ResNet50, LR, RF, XGBoost, and the Ensemble
            on <code className="font-mono">test_images/</code>.
          </p>
        </div>
      )}
    </section>
    </SectionReveal>
  );
}
