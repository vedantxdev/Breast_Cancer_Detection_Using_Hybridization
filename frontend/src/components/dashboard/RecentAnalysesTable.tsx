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
import { ArrowRight, Eye, ScanLine } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Link, useNavigate } from "react-router";

interface RecentAnalysesTableProps {
  items: HistorySummary[];
}

export function RecentAnalysesTable({ items }: RecentAnalysesTableProps) {
  const { loadAnalysisById } = useAnalysis();
  const navigate = useNavigate();
  const [filterClass, setFilterClass] = useState<"all" | ClassName>("all");
  const [openingId, setOpeningId] = useState<string | null>(null);

  const filtered = items
    .filter((item) =>
      filterClass === "all" ? true : item.label === filterClass,
    )
    .slice(0, 5);

  return (
    <section
      aria-label="Recent ultrasound analyses"
      className="clinical-card min-w-0 overflow-hidden"
    >
      <div className="flex flex-col gap-3 border-b border-[var(--color-border)] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="text-base font-semibold text-[var(--color-fg)]">
            Recent Analysis
          </h2>
          <p className="mt-0.5 text-xs text-[var(--color-fg-secondary)]">
            Latest ultrasound predictions stored in SQLite
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="tablist"
            aria-label="Filter recent analyses by class"
            className="glass-track glass-rim relative inline-flex rounded-xl p-1"
          >
            {(["all", "normal", "benign", "malignant"] as const).map((cls) => {
              const active = filterClass === cls;
              return (
                <button
                  key={cls}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setFilterClass(cls)}
                  className={cn(
                    "relative z-10 cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium capitalize transition-colors duration-180 focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:outline-none active:scale-[0.97]",
                    active
                      ? "font-semibold text-[var(--color-on-primary)]"
                      : "text-[var(--color-fg-secondary)] hover:text-[var(--color-fg)]",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="recent-filter-pill"
                      transition={{
                        type: "spring",
                        stiffness: 460,
                        damping: 35,
                      }}
                      className="liquid-pill absolute inset-0 rounded-lg"
                    />
                  )}
                  <span className="relative z-10">{cls}</span>
                </button>
              );
            })}
          </div>

          <Link to="/history">
            <Button variant="outline" size="sm">
              View All
              <ArrowRight aria-hidden="true" className="btn-arrow size-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)]/65">
            <TableRow>
              <TableCell
                isHeader
                className="px-6 py-3 text-start text-[11px] font-semibold tracking-wider text-[var(--color-fg-muted)] uppercase"
              >
                Analysis ID
              </TableCell>
              <TableCell
                isHeader
                className="px-4 py-3 text-start text-[11px] font-semibold tracking-wider text-[var(--color-fg-muted)] uppercase"
              >
                Image Filename
              </TableCell>
              <TableCell
                isHeader
                className="px-4 py-3 text-start text-[11px] font-semibold tracking-wider text-[var(--color-fg-muted)] uppercase"
              >
                Prediction
              </TableCell>
              <TableCell
                isHeader
                className="px-4 py-3 text-start text-[11px] font-semibold tracking-wider text-[var(--color-fg-muted)] uppercase"
              >
                Confidence
              </TableCell>
              <TableCell
                isHeader
                className="px-4 py-3 text-start text-[11px] font-semibold tracking-wider text-[var(--color-fg-muted)] uppercase"
              >
                Date
              </TableCell>
              <TableCell
                isHeader
                className="px-4 py-3 text-start text-[11px] font-semibold tracking-wider text-[var(--color-fg-muted)] uppercase"
              >
                Status
              </TableCell>
              <TableCell
                isHeader
                className="px-6 py-3 text-end text-[11px] font-semibold tracking-wider text-[var(--color-fg-muted)] uppercase"
              >
                Action
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-[var(--color-border)]">
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="px-6 py-12 text-center">
                  <p className="text-sm font-medium text-[var(--color-fg)]">
                    {items.length === 0
                      ? "No ultrasound analyses recorded yet"
                      : "No analyses match the selected filter"}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-fg-secondary)]">
                    Upload a breast ultrasound scan to run the 5-model pipeline
                    and log results here.
                  </p>
                  {items.length === 0 && (
                    <Link to="/new-analysis" className="mt-4 inline-block">
                      <Button size="sm">
                        <ScanLine aria-hidden="true" className="size-3.5" />
                        Start First Analysis
                      </Button>
                    </Link>
                  )}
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
                    className="transition-colors hover:bg-[var(--color-surface-subtle)]/45"
                  >
                    <TableCell className="px-6 py-3.5 font-mono text-xs font-semibold text-[var(--color-fg-secondary)]">
                      #{item.id}
                    </TableCell>
                    <TableCell className="max-w-56 truncate px-4 py-3.5 text-[13px] font-medium text-[var(--color-fg)]">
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
                          <span
                            aria-hidden="true"
                            className={cn("size-1.5 rounded-full", meta.dot)}
                          />
                          {item.uncertain && item.label
                            ? `Uncertain (${CLASS_META[item.label].label})`
                            : meta.label}
                        </span>
                      ) : (
                        <span className="text-xs text-[var(--color-fg-muted)]">
                          —
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="px-4 py-3.5 font-mono text-xs font-semibold text-[var(--color-fg)] tabular-nums">
                      {item.confidence !== null
                        ? formatPct(item.confidence, 1)
                        : "—"}
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-xs text-[var(--color-fg-muted)]">
                      {formatDateTime(item.created_at)}
                    </TableCell>
                    <TableCell className="px-4 py-3.5">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                          item.status === "completed"
                            ? "bg-[#E6F4F3] text-[#0B5F5E] dark:bg-[#2AA6A4]/16 dark:text-[#5EEAD4]"
                            : "bg-[#FDF0EE] text-[#A83222] dark:bg-[#E86B58]/16 dark:text-[#FCA5A5]",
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
                          loading={openingId === item.id}
                          onClick={async () => {
                            setOpeningId(item.id);
                            try {
                              await loadAnalysisById(item.id);
                              navigate(`/results/${item.id}`);
                            } finally {
                              setOpeningId(null);
                            }
                          }}
                        >
                          <Eye aria-hidden="true" className="size-3.5" />
                          Details
                        </Button>
                      ) : (
                        <span
                          className="text-xs text-[var(--color-coral)]"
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
    </section>
  );
}
