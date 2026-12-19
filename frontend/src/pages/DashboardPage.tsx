import { DashboardCharts } from "@/components/dashboard/DashboardCharts";
import { DashboardStatistics } from "@/components/dashboard/DashboardStatistics";
import { RecentAnalysesTable } from "@/components/dashboard/RecentAnalysesTable";
import { PageTransition } from "@/components/glass/PageTransition";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";
import { useAnalysis } from "@/contexts";
import { CircleExclamationPoint, ScanLine } from "lucide-react";
import { Link } from "react-router";

export default function DashboardPage() {
  const { stats, history, metrics, apiInfo, backendOnline, refreshAll } =
    useAnalysis();

  return (
    <PageTransition className="space-y-6">
      <PageMeta
        title="BreastCare AI Dashboard"
        description="Monitor breast ultrasound analysis, classification results and machine learning performance."
      />

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
            BreastCare AI Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Monitor breast ultrasound analysis, classification results and
            machine learning performance.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link to="/model-comparison">
            <Button variant="outline">Model Comparison</Button>
          </Link>
          <Link to="/new-analysis">
            <Button>
              <ScanLine className="size-4" />
              New Analysis
            </Button>
          </Link>
        </div>
      </div>

      {/* Offline warning banner */}
      {!backendOnline && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <div className="flex items-center gap-2.5">
            <CircleExclamationPoint className="size-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>
              Backend server is not reachable. Start FastAPI with{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs dark:bg-amber-500/20">
                python -m uvicorn app:app --reload
              </code>
              .
            </span>
          </div>
          <Button
            variant="outline"
            size="xs"
            onClick={() => void refreshAll()}
          >
            Retry
          </Button>
        </div>
      )}

      <DashboardStatistics stats={stats} apiInfo={apiInfo} />
      <DashboardCharts stats={stats} metrics={metrics} />
      <RecentAnalysesTable items={history} />
    </PageTransition>
  );
}
