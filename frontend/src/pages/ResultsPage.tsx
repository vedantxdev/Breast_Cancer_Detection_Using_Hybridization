import { PredictionResult } from "@/components/analysis/PredictionResult";
import { PageTransition } from "@/components/glass/PageTransition";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";
import { useAnalysis } from "@/contexts";
import { CLASS_META, formatShortDate } from "@/utils/format";
import { LoaderCircle, ScanLine } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

export default function ResultsPage() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { currentResult, history, loadAnalysisById } = useAnalysis();
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) {
      setNotFound(false);
      return;
    }
    if (currentResult?.id === id) {
      setNotFound(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    void loadAnalysisById(id)
      .then((res) => {
        if (!cancelled && !res) setNotFound(true);
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, currentResult?.id, loadAnalysisById]);

  const completedHistory = history.filter((h) => h.status === "completed");

  return (
    <PageTransition className="space-y-6">
      <PageMeta
        title="Analysis Results — BreastCare AI"
        description="Inspect multi-model predictions, confidence scores, Grad-CAM heatmaps and SHAP explanations."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-fg)]">
            Analysis Results
          </h1>
          <p className="mt-1 text-sm text-[var(--color-fg-secondary)]">
            Contextual multi-model classification output, Grad-CAM attention,
            and SHAP feature contributions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {completedHistory.length > 0 && (
            <select
              aria-label="Select analysis record"
              value={currentResult?.id ?? ""}
              onChange={async (e) => {
                const selectedId = e.target.value;
                if (!selectedId) return;
                await loadAnalysisById(selectedId);
                navigate(`/results/${selectedId}`);
              }}
              className="h-9 rounded-[10px] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-fg)] shadow-theme-xs focus:border-[var(--color-accent)] focus:outline-none"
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
              <ScanLine aria-hidden="true" className="btn-upload size-4" />
              New Analysis
            </Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center gap-2 rounded-2xl border border-gray-200 bg-white text-sm text-gray-500 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400">
          <LoaderCircle className="size-5 animate-spin text-brand-500" />
          Loading analysis #{id}…
        </div>
      ) : notFound ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Analysis #{id} not found
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            This record may have been deleted or failed during processing.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link to="/history">
              <Button variant="outline">View History</Button>
            </Link>
            <Link to="/new-analysis">
              <Button>Start New Analysis</Button>
            </Link>
          </div>
        </div>
      ) : currentResult ? (
        <PredictionResult result={currentResult} />
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center dark:border-gray-700 dark:bg-gray-900">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            No Analysis Selected Yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-gray-500 dark:text-gray-400">
            Upload a breast ultrasound image to run the 5-model inference
            pipeline and inspect Grad-CAM and SHAP results here.
          </p>
          <Link to="/new-analysis" className="mt-5 inline-block">
            <Button>
              <ScanLine className="size-4" />
              Upload Ultrasound Image
            </Button>
          </Link>
        </div>
      )}
    </PageTransition>
  );
}
