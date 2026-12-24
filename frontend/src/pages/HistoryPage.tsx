import { deleteHistoryItem } from "@/api/client";
import type { ClassName, HistorySummary } from "@/api/types";
import { GlassModal } from "@/components/glass/GlassModal";
import { PageTransition } from "@/components/glass/PageTransition";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAnalysis, useToast } from "@/contexts";
import { cn } from "@/utils";
import {
  CLASS_META,
  formatDateTime,
  formatMs,
  formatPct,
  UNCERTAIN_META,
} from "@/utils/format";
import {
  ArrowUpDown,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Eye,
  Funnel,
  ScanLine,
  Search,
  Trash,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";

type ClassFilter = "all" | ClassName | "uncertain";
type StatusFilter = "all" | "completed" | "failed";
type DateFilter = "all" | "today" | "7d" | "30d";
type SortField = "created_at" | "filename" | "label" | "confidence" | "total_ms";

const PAGE_SIZE = 10;

export default function HistoryPage() {
  const { history, loadAnalysisById, refreshAll } = useAnalysis();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const [classFilter, setClassFilter] = useState<ClassFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [sortField, setSortField] = useState<SortField>("created_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [confirmTarget, setConfirmTarget] = useState<HistorySummary | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q !== null) setSearch(q);
  }, [searchParams]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const todayStr = new Date().toISOString().slice(0, 10);

    return history
      .filter((item: HistorySummary) => {
        if (q) {
          const hay =
            `${item.id} ${item.filename ?? ""} ${item.label ?? ""} ${item.status}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (statusFilter !== "all" && item.status !== statusFilter) {
          return false;
        }
        if (classFilter === "uncertain") {
          if (!item.uncertain) return false;
        } else if (classFilter !== "all") {
          if (item.label !== classFilter) return false;
        }
        if (dateFilter !== "all") {
          const itemDate = item.created_at.slice(0, 10);
          if (dateFilter === "today" && itemDate !== todayStr) return false;
          if (dateFilter === "7d" || dateFilter === "30d") {
            const d = new Date();
            d.setDate(d.getDate() - (dateFilter === "7d" ? 7 : 30));
            if (itemDate < d.toISOString().slice(0, 10)) return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        const dir = sortDir === "asc" ? 1 : -1;
        switch (sortField) {
          case "filename":
            return (a.filename ?? "").localeCompare(b.filename ?? "") * dir;
          case "label":
            return (a.label ?? "zzz").localeCompare(b.label ?? "zzz") * dir;
          case "confidence":
            return ((a.confidence ?? -1) - (b.confidence ?? -1)) * dir;
          case "total_ms":
            return ((a.total_ms ?? -1) - (b.total_ms ?? -1)) * dir;
          case "created_at":
          default:
            return a.created_at.localeCompare(b.created_at) * dir;
        }
      });
  }, [history, search, classFilter, statusFilter, dateFilter, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir(field === "filename" || field === "label" ? "asc" : "desc");
    }
  };

  const confirmDelete = async () => {
    if (!confirmTarget) return;
    setDeleting(true);
    try {
      await deleteHistoryItem(confirmTarget.id);
      await refreshAll();
      notify(`Analysis #${confirmTarget.id} deleted`, "success");
      setConfirmTarget(null);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Failed to delete record",
        "error",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <PageTransition className="space-y-6">
      <PageMeta
        title="Prediction History — BreastCare AI"
        description="Search, filter, sort, inspect and manage past breast ultrasound analyses."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-fg)]">
            Prediction History
          </h1>
          <p className="mt-1 text-sm text-[var(--color-fg-secondary)]">
            All logged ultrasound analyses stored in SQLite ({history.length}{" "}
            total).
          </p>
        </div>

        <Link to="/new-analysis">
          <Button size="sm">
            <ScanLine aria-hidden="true" className="btn-upload size-4" />
            New Analysis
          </Button>
        </Link>
      </div>

      {/* Filters bar */}
      <div className="clinical-card flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-sm">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[var(--color-fg-muted)]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
              if (searchParams.has("q")) setSearchParams({});
            }}
            placeholder="Search by filename or analysis ID…"
            aria-label="Search history"
            className="h-9.5 w-full rounded-[10px] border border-[var(--color-border-strong)] bg-[var(--color-surface-subtle)]/65 pr-3 pl-10 text-sm text-[var(--color-fg)] placeholder:text-[var(--color-fg-muted)] focus:border-[var(--color-accent)] focus:bg-[var(--color-surface)] focus:ring-2 focus:ring-[var(--color-ring)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <Funnel
              aria-hidden="true"
              className="size-4 text-[var(--color-fg-muted)]"
            />
            <select
              aria-label="Filter by prediction class"
              value={classFilter}
              onChange={(e) => {
                setClassFilter(e.target.value as ClassFilter);
                setPage(1);
              }}
              className="h-9 rounded-[10px] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none"
            >
              <option value="all">All Classes</option>
              <option value="normal">Normal</option>
              <option value="benign">Benign</option>
              <option value="malignant">Malignant</option>
              <option value="uncertain">Uncertain (&lt;70%)</option>
            </select>
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as StatusFilter);
              setPage(1);
            }}
            className="h-9 rounded-[10px] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none"
          >
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
          </select>

          <div className="flex items-center gap-1.5">
            <Calendar
              aria-hidden="true"
              className="size-4 text-[var(--color-fg-muted)]"
            />
            <select
              aria-label="Filter by date"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value as DateFilter);
                setPage(1);
              }}
              className="h-9 rounded-[10px] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table card */}
      <div className="clinical-card min-w-0 overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)]/65">
              <TableRow>
                <TableCell
                  isHeader
                  className="px-6 py-3.5 text-start text-[11px] font-semibold tracking-wider text-[var(--color-fg-muted)] uppercase"
                >
                  Analysis ID
                </TableCell>
                <TableCell
                  isHeader
                  className="px-4 py-3.5 text-start text-[11px] font-semibold tracking-wider text-[var(--color-fg-muted)] uppercase"
                >
                  <button
                    type="button"
                    onClick={() => toggleSort("filename")}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-[var(--color-fg)]"
                  >
                    Image Filename{" "}
                    <ArrowUpDown aria-hidden="true" className="size-3" />
                  </button>
                </TableCell>
                <TableCell
                  isHeader
                  className="px-4 py-3.5 text-start text-[11px] font-semibold tracking-wider text-[var(--color-fg-muted)] uppercase"
                >
                  <button
                    type="button"
                    onClick={() => toggleSort("label")}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-[var(--color-fg)]"
                  >
                    Prediction{" "}
                    <ArrowUpDown aria-hidden="true" className="size-3" />
                  </button>
                </TableCell>
                <TableCell
                  isHeader
                  className="px-4 py-3.5 text-start text-[11px] font-semibold tracking-wider text-[var(--color-fg-muted)] uppercase"
                >
                  <button
                    type="button"
                    onClick={() => toggleSort("confidence")}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-[var(--color-fg)]"
                  >
                    Confidence{" "}
                    <ArrowUpDown aria-hidden="true" className="size-3" />
                  </button>
                </TableCell>
                <TableCell
                  isHeader
                  className="px-4 py-3.5 text-start text-[11px] font-semibold tracking-wider text-[var(--color-fg-muted)] uppercase"
                >
                  <button
                    type="button"
                    onClick={() => toggleSort("created_at")}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-[var(--color-fg)]"
                  >
                    Date <ArrowUpDown aria-hidden="true" className="size-3" />
                  </button>
                </TableCell>
                <TableCell
                  isHeader
                  className="px-4 py-3.5 text-start text-[11px] font-semibold tracking-wider text-[var(--color-fg-muted)] uppercase"
                >
                  <button
                    type="button"
                    onClick={() => toggleSort("total_ms")}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-[var(--color-fg)]"
                  >
                    Status / Time{" "}
                    <ArrowUpDown aria-hidden="true" className="size-3" />
                  </button>
                </TableCell>
                <TableCell
                  isHeader
                  className="px-6 py-3.5 text-end text-[11px] font-semibold tracking-wider text-[var(--color-fg-muted)] uppercase"
                >
                  Action
                </TableCell>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-[var(--color-border)]">
              {pageItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="px-6 py-12 text-center">
                    <p className="text-sm font-medium text-[var(--color-fg)]">
                      {history.length === 0
                        ? "No prediction history yet"
                        : "No analysis records match your filters"}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-fg-secondary)]">
                      {history.length === 0
                        ? "Upload a breast ultrasound scan to create your first logged analysis."
                        : "Try clearing or adjusting your search and filter criteria."}
                    </p>
                    {history.length === 0 && (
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
                pageItems.map((item) => {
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
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                              item.status === "completed"
                                ? "bg-[#E6F4F3] text-[#0B5F5E] dark:bg-[#2AA6A4]/16 dark:text-[#5EEAD4]"
                                : "bg-[#FDF0EE] text-[#A83222] dark:bg-[#E86B58]/16 dark:text-[#FCA5A5]",
                            )}
                          >
                            {item.status === "completed"
                              ? "Completed"
                              : "Failed"}
                          </span>
                          <span className="font-mono text-xs text-[var(--color-fg-muted)] tabular-nums">
                            {formatMs(item.total_ms)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-3.5 text-end">
                        <div className="inline-flex items-center gap-1.5">
                          {item.status === "completed" && (
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={async () => {
                                await loadAnalysisById(item.id);
                                navigate(`/results/${item.id}`);
                              }}
                            >
                              <Eye aria-hidden="true" className="size-3.5" />
                              View
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => setConfirmTarget(item)}
                            title="Delete record"
                            aria-label={`Delete analysis ${item.id}`}
                            className="text-[var(--color-fg-muted)] hover:bg-[var(--color-coral-soft)] hover:text-[var(--color-coral)]"
                          >
                            <Trash aria-hidden="true" className="size-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] px-6 py-3.5 text-xs text-[var(--color-fg-secondary)]">
          <span>
            Showing{" "}
            <strong className="text-[var(--color-fg)]">
              {filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}
            </strong>{" "}
            to{" "}
            <strong className="text-[var(--color-fg)]">
              {Math.min(safePage * PAGE_SIZE, filtered.length)}
            </strong>{" "}
            of{" "}
            <strong className="text-[var(--color-fg)]">
              {filtered.length}
            </strong>{" "}
            results
          </span>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="xs"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft aria-hidden="true" className="size-3.5" />
              Prev
            </Button>
            <span className="px-2 font-medium text-[var(--color-fg)] tabular-nums">
              Page {safePage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="xs"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
              <ChevronRight aria-hidden="true" className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation GlassModal */}
      <GlassModal
        open={Boolean(confirmTarget)}
        onClose={() => !deleting && setConfirmTarget(null)}
        title="Delete Analysis Record"
        subtitle={
          confirmTarget
            ? `Permanently remove #${confirmTarget.id} (${confirmTarget.filename || "Unnamed file"}) from SQLite history?`
            : undefined
        }
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-[var(--color-fg-secondary)]">
          This removes the saved prediction summary, Grad-CAM images, and SHAP
          values for this analysis. This action cannot be undone.
        </p>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <Button
            variant="outline"
            size="sm"
            disabled={deleting}
            onClick={() => setConfirmTarget(null)}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            size="sm"
            loading={deleting}
            onClick={() => void confirmDelete()}
          >
            <Trash aria-hidden="true" className="size-3.5" />
            Delete Record
          </Button>
        </div>
      </GlassModal>
    </PageTransition>
  );
}
