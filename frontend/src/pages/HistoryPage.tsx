import { deleteHistoryItem } from "@/api/client";
import type { ClassName, HistorySummary } from "@/api/types";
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
import { useAnalysis } from "@/contexts";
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

type ClassFilter = "all" | ClassName | "uncertain" | "failed";
type DateFilter = "all" | "today" | "7d" | "30d";
type SortField = "created_at" | "filename" | "label" | "confidence" | "total_ms";

const PAGE_SIZE = 10;

export default function HistoryPage() {
  const { history, loadAnalysisById, refreshAll } = useAnalysis();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const [classFilter, setClassFilter] = useState<ClassFilter>("all");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [sortField, setSortField] = useState<SortField>("created_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q !== null) setSearch(q);
  }, [searchParams]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);

    return history
      .filter((item: HistorySummary) => {
        if (q) {
          const hay =
            `${item.id} ${item.filename ?? ""} ${item.label ?? ""} ${item.status}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (classFilter === "failed") {
          if (item.status !== "failed") return false;
        } else if (classFilter === "uncertain") {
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
  }, [history, search, classFilter, dateFilter, sortField, sortDir]);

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

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteHistoryItem(id);
      await refreshAll();
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <PageTransition className="space-y-6">
      <PageMeta
        title="Prediction History — BreastCare AI"
        description="Search, filter, sort and inspect past breast ultrasound analyses."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
            Prediction History
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            All logged ultrasound analyses stored in the backend SQLite
            database ({history.length} total).
          </p>
        </div>

        <Link to="/new-analysis">
          <Button size="sm">
            <ScanLine className="size-4" />
            New Analysis
          </Button>
        </Link>
      </div>

      {/* Filters bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-theme-xs lg:flex-row lg:items-center lg:justify-between dark:border-gray-800 dark:bg-gray-900">
        <div className="relative flex-1 lg:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
              if (searchParams.has("q")) setSearchParams({});
            }}
            placeholder="Search ID, filename, or class…"
            aria-label="Search history"
            className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50/70 pr-3 pl-10 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-400 focus:bg-white focus:outline-hidden dark:border-gray-800 dark:bg-white/5 dark:text-white/90"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <Funnel className="size-4 text-gray-400" />
            <select
              aria-label="Filter by classification"
              value={classFilter}
              onChange={(e) => {
                setClassFilter(e.target.value as ClassFilter);
                setPage(1);
              }}
              className="h-9 rounded-xl border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 focus:border-brand-500 focus:outline-hidden dark:border-gray-800 dark:bg-gray-950 dark:text-gray-200"
            >
              <option value="all">All Classes</option>
              <option value="normal">Normal</option>
              <option value="benign">Benign</option>
              <option value="malignant">Malignant</option>
              <option value="uncertain">Uncertain (&lt;70%)</option>
              <option value="failed">Failed</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <Calendar className="size-4 text-gray-400" />
            <select
              aria-label="Filter by date"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value as DateFilter);
                setPage(1);
              }}
              className="h-9 rounded-xl border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 focus:border-brand-500 focus:outline-hidden dark:border-gray-800 dark:bg-gray-950 dark:text-gray-200"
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
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-theme-xs dark:border-gray-800 dark:bg-gray-900">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="border-b border-gray-100 bg-gray-50/70 dark:border-gray-800 dark:bg-white/2">
              <TableRow>
                <TableCell
                  isHeader
                  className="px-6 py-3.5 text-start text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400"
                >
                  Analysis ID
                </TableCell>
                <TableCell
                  isHeader
                  className="px-4 py-3.5 text-start text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400"
                >
                  <button
                    type="button"
                    onClick={() => toggleSort("filename")}
                    className="inline-flex items-center gap-1 hover:text-gray-900 dark:hover:text-white"
                  >
                    Image Filename <ArrowUpDown className="size-3" />
                  </button>
                </TableCell>
                <TableCell
                  isHeader
                  className="px-4 py-3.5 text-start text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400"
                >
                  <button
                    type="button"
                    onClick={() => toggleSort("label")}
                    className="inline-flex items-center gap-1 hover:text-gray-900 dark:hover:text-white"
                  >
                    Predicted Class <ArrowUpDown className="size-3" />
                  </button>
                </TableCell>
                <TableCell
                  isHeader
                  className="px-4 py-3.5 text-start text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400"
                >
                  Model
                </TableCell>
                <TableCell
                  isHeader
                  className="px-4 py-3.5 text-start text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400"
                >
                  <button
                    type="button"
                    onClick={() => toggleSort("created_at")}
                    className="inline-flex items-center gap-1 hover:text-gray-900 dark:hover:text-white"
                  >
                    Date <ArrowUpDown className="size-3" />
                  </button>
                </TableCell>
                <TableCell
                  isHeader
                  className="px-4 py-3.5 text-start text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400"
                >
                  <button
                    type="button"
                    onClick={() => toggleSort("total_ms")}
                    className="inline-flex items-center gap-1 hover:text-gray-900 dark:hover:text-white"
                  >
                    Status / Time <ArrowUpDown className="size-3" />
                  </button>
                </TableCell>
                <TableCell
                  isHeader
                  className="px-6 py-3.5 text-end text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400"
                >
                  Action
                </TableCell>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
              {pageItems.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="px-6 py-12 text-center text-sm text-gray-500 dark:text-gray-400"
                  >
                    No analysis records match your filters.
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
                            <span
                              className={cn("size-1.5 rounded-full", meta.dot)}
                            />
                            {item.uncertain && item.label
                              ? `Uncertain (${CLASS_META[item.label].label})`
                              : meta.label}
                            {item.confidence !== null && (
                              <span className="opacity-75 tabular-nums">
                                · {formatPct(item.confidence, 1)}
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
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                              item.status === "completed"
                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                                : "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-400",
                            )}
                          >
                            {item.status === "completed"
                              ? "Completed"
                              : "Failed"}
                          </span>
                          <span className="text-xs text-gray-400 tabular-nums">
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
                              <Eye className="size-3.5" />
                              View
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            disabled={deletingId === item.id}
                            onClick={() => void handleDelete(item.id)}
                            title="Delete record"
                            aria-label={`Delete analysis ${item.id}`}
                            className="text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                          >
                            <Trash className="size-3.5" />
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
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-6 py-3.5 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
          <span>
            Showing{" "}
            <strong className="text-gray-800 dark:text-white">
              {filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}
            </strong>{" "}
            to{" "}
            <strong className="text-gray-800 dark:text-white">
              {Math.min(safePage * PAGE_SIZE, filtered.length)}
            </strong>{" "}
            of{" "}
            <strong className="text-gray-800 dark:text-white">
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
              <ChevronLeft className="size-3.5" />
              Prev
            </Button>
            <span className="px-2 font-medium text-gray-700 tabular-nums dark:text-gray-300">
              Page {safePage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="xs"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
