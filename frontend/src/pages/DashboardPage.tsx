import { DashboardCharts } from "@/components/dashboard/DashboardCharts";
import { DashboardStatistics } from "@/components/dashboard/DashboardStatistics";
import { RecentAnalysesTable } from "@/components/dashboard/RecentAnalysesTable";
import { PageTransition } from "@/components/glass/PageTransition";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";
import { useAnalysis } from "@/contexts";
import {
  ArrowRight,
  CircleExclamationPoint,
  ScanLine,
} from "lucide-react";
import { Link } from "react-router";

export default function DashboardPage() {
  const { stats, history, metrics, backendOnline, loadingData, refreshAll } =
    useAnalysis();

  return (
    <PageTransition className="space-y-6">
      <PageMeta
        title="BreastCare AI Dashboard"
        description="Monitor breast ultrasound analysis, classification results and machine learning performance."
      />

      {/* Compact Welcome Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-fg)]">
            BreastCare AI Dashboard
          </h1>
          <p className="mt-1 text-sm text-[var(--color-fg-secondary)]">
            Clinical ultrasound classification, multi-model consensus, and
            verified benchmark tracking.
          </p>
        </div>

        <Link to="/new-analysis">
          <Button size="lg">
            <ScanLine aria-hidden="true" className="btn-upload size-4" />
            New Analysis
            <ArrowRight aria-hidden="true" className="btn-arrow size-4" />
          </Button>
        </Link>
      </div>

      {/* Offline alert if FastAPI is unreachable */}
      {!backendOnline && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F5C6BE] bg-[#FDF0EE] px-4 py-3 text-sm text-[#A83222] dark:border-[#E86B58]/30 dark:bg-[#E86B58]/12 dark:text-[#FCA5A5]"
        >
          <div className="flex items-center gap-2.5">
            <CircleExclamationPoint
              aria-hidden="true"
              className="size-4.5 shrink-0"
            />
            <span className="text-xs font-medium sm:text-sm">
              Backend server is not reachable. Start FastAPI with{" "}
              <code className="rounded bg-black/5 px-1.5 py-0.5 font-mono text-xs dark:bg-white/10">
                .\venv\Scripts\python.exe -m uvicorn app:app --port 8000
              </code>
              .
            </span>
          </div>
          <Button
            variant="outline"
            size="xs"
            loading={loadingData}
            onClick={() => void refreshAll()}
          >
            Retry
          </Button>
        </div>
      )}

      {/* Four Essential Statistics Cards */}
      <DashboardStatistics stats={stats} loading={loadingData} />

      {/* Model Performance Section */}
      <DashboardCharts metrics={metrics} />

      {/* Recent Analysis Section */}
      <RecentAnalysesTable items={history} />
    </PageTransition>
  );
}
