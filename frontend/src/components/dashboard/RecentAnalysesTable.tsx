import type { ClassName, HistorySummary } from "@/api/types";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAnalysis } from "@/contexts";
import { cn } from "@/utils";
import {
  CLASS_META,
  formatDateTime,
  formatPct,
  UNCERTAIN_META,
} from "@/utils/format";
import { ArrowRight, Eye } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router";

interface RecentAnalysesTableProps {
  items: HistorySummary[];
}

export function RecentAnalysesTable({ items }: RecentAnalysesTableProps) {
  const { loadAnalysisById } = useAnalysis();
  const navigate = useNavigate();
  const [filterClass, setFilterClass] = useState<"all" | ClassName>("all");

  const filtered = items
    .filter((item) =>
      filterClass === "all" ? true : item.label === filterClass,
    )
    .slice(0, 8);

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-theme-xs dark:border-gray-800 dark:bg-gray-900">
      <div className="flex flex-col gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:border-gray-800">
        <div>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">
            Recent Ultrasound Analyses
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Latest predictions stored by the FastAPI backend
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-gray-200 bg-gray-50 p-1 dark:border-gray-800 dark:bg-white/5">
            {(["all", "normal", "benign", "malignant"] as const).map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setFilterClass(cls)}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-xs font-medium capitalize transition",
                  filterClass === cls
                    ? "bg-white text-gray-900 shadow-theme-xs dark:bg-gray-800 dark:text-white"
                    : "text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white",
                )}
              >
                {cls}
              </button>
            ))}
          </div>

          <Link to="/history">
            <Button variant="outline" size="sm">
              See All
              <ArrowRight className="size-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="border-b border-gray-100 bg-gray-50/70 dark:border-gray-800 dark:bg-white/2">
            <TableRow>
              <TableCell
                isHeader
                className="px-6 py-3 text-start text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400"
              >
                Analysis ID
              </TableCell>
              <TableCell
                isHeader
                className="px-4 py-3 text-start text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400"
              >
                Image Filename
              </TableCell>
              <TableCell
                isHeader
                className="px-4 py-3 text-start text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400"
              >
                Predicted Class
              </TableCell>
              <TableCell
                isHeader
                className="px-4 py-3 text-start text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400"
              >
                Model
              </TableCell>
              <TableCell
                isHeader
                className="px-4 py-3 text-start text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400"
              >
                Date
              </TableCell>
              <TableCell
                isHeader
                className="px-4 py-3 text-start text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400"
              >
                Status
              </TableCell>
              <TableCell
                isHeader
                className="px-6 py-3 text-end text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400"
              >
                View Details
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="px-6 py-10 text-center text-sm text-gray-500 dark:text-gray-400"
                >
                  No analyses match the selected filter.{" "}
                  <Link
                    to="/new-analysis"
                    className="font-semibold text-brand-500 hover:underline"
                  >
                    Upload an ultrasound image
                  </Link>{" "}
                  to get started.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((item) => {
                const meta =
                  item.status === "failed"
                    ? null
                    : item.uncertain
                      ? UNCERTAIN_META
                      : item.label
                        ? CLASS_META[item.label]
                        : null;

                return (
                  <TableRow
                    key={item.id}
                    className="transition-colors hover:bg-gray-50/80 dark:hover:bg-white/2"
                  >
                    <TableCell className="px-6 py-3.5 font-mono text-xs font-semibold text-gray-700 dark:text-gray-300">
                      #{item.id}
                    </TableCell>
                    <TableCell className="max-w-56 truncate px-4 py-3.5 text-sm font-medium text-gray-900 dark:text-white/90">
                      {item.filename || "Unnamed file"}
                    </TableCell>
                    <TableCell className="px-4 py-3.5">
                      {meta ? (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                            meta.badgeBg,
                            meta.badgeText,
                          )}
                        >
                          <span className={cn("size-1.5 rounded-full", meta.dot)} />
                          {item.uncertain && item.label
                            ? `Uncertain (${CLASS_META[item.label].label})`
                            : meta.label}
                          {item.confidence !== null && (
                            <span className="opacity-75">
                              · {formatPct(item.confidence, 0)}
                            </span>
                          )}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-xs text-gray-600 dark:text-gray-400">
                      Ensemble (LR+RF+XGB)
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-xs text-gray-500 dark:text-gray-400">
                      {formatDateTime(item.created_at)}
                    </TableCell>
                    <TableCell className="px-4 py-3.5">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                          item.status === "completed"
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                            : "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-400",
                        )}
                      >
                        {item.status === "completed" ? "Completed" : "Failed"}
                      </span>
                    </TableCell>
                    <TableCell className="px-6 py-3.5 text-end">
                      {item.status === "completed" ? (
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={async () => {
                            await loadAnalysisById(item.id);
                            navigate(`/results/${item.id}`);
                          }}
                        >
                          <Eye className="size-3.5" />
                          Details
                        </Button>
                      ) : (
                        <span
                          className="text-xs text-red-500"
                          title={item.error ?? "Failed"}
                        >
                          Error
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
