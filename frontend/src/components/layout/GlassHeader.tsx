import { GlassDropdown } from "@/components/glass/GlassDropdown";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { useAnalysis, useTheme } from "@/contexts";
import { cn } from "@/utils";
import {
  CLASS_META,
  formatDateTime,
  formatPct,
  UNCERTAIN_META,
} from "@/utils/format";
import {
  Bell,
  ChevronDown,
  Database,
  HeartPulse,
  Menu,
  Moon,
  RefreshCw,
  RotateCcwClock,
  ScanLine,
  Search,
  Stethoscope,
  Sun,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";

export function GlassHeader() {
  const { openMobile, toggleSidebar } = useSidebar();
  const { theme, toggleTheme } = useTheme();
  const { history, backendOnline, refreshAll, loadingData, loadAnalysisById } =
    useAnalysis();
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    navigate(`/history?q=${encodeURIComponent(trimmed)}`);
  };

  const recentItems = history.slice(0, 5);

  return (
    <header className="glass-bar sticky top-0 z-40 flex h-16 w-full shrink-0 items-center justify-between gap-3 px-4 sm:px-6">
      {/* Left: sidebar toggle + mobile brand + search */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          onClick={toggleSidebar}
          aria-label="Toggle navigation sidebar"
          className="shrink-0 bg-white/60 dark:bg-white/5"
        >
          {openMobile ? (
            <X className="size-5" />
          ) : (
            <Menu className="size-5" />
          )}
        </Button>

        <Link
          to="/"
          className="flex items-center gap-2 font-bold text-gray-900 xl:hidden dark:text-white"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-brand-500 text-white">
            <HeartPulse className="size-4" />
          </span>
          <span className="hidden text-sm sm:inline">BreastCare AI</span>
        </Link>

        <form
          onSubmit={handleSearch}
          className="relative hidden max-w-md flex-1 md:block"
        >
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-gray-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search analyses by ID, filename, or class…"
            aria-label="Search analyses"
            className="h-10 w-full rounded-xl border border-gray-200/80 bg-white/60 pr-14 pl-10 text-sm text-gray-800 placeholder:text-gray-400 transition focus:border-brand-400 focus:bg-white focus:ring-3 focus:ring-brand-500/15 focus:outline-hidden dark:border-white/10 dark:bg-white/5 dark:text-white/90 dark:placeholder:text-gray-500 dark:focus:bg-gray-900"
          />
          <kbd className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md border border-gray-200 bg-gray-50/90 px-1.5 py-0.5 text-[11px] font-medium text-gray-500 dark:border-white/10 dark:bg-white/5 dark:text-gray-400">
            Ctrl K
          </kbd>
        </form>
      </div>

      {/* Right: sync, theme, notifications, profile */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <Button
          variant="outline"
          size="icon"
          onClick={() => void refreshAll()}
          disabled={loadingData}
          title="Refresh data from backend"
          aria-label="Refresh data"
          className="bg-white/60 dark:bg-white/5"
        >
          <RefreshCw
            className={cn("size-4", loadingData && "animate-spin")}
          />
        </Button>

        <Button
          variant="outline"
          size="icon"
          onClick={toggleTheme}
          title={
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
          }
          aria-label="Toggle color theme"
          className="bg-white/60 dark:bg-white/5"
        >
          {theme === "dark" ? (
            <Sun className="size-4" />
          ) : (
            <Moon className="size-4" />
          )}
        </Button>

        {/* Notifications GlassDropdown */}
        <GlassDropdown
          open={notifOpen}
          onClose={() => setNotifOpen(false)}
          widthClass="w-80 sm:w-96"
          trigger={
            <Button
              variant="outline"
              size="icon"
              onClick={() => {
                setNotifOpen((v) => !v);
                setProfileOpen(false);
              }}
              aria-label="Recent analysis activity"
              className="relative bg-white/60 dark:bg-white/5"
            >
              <Bell className="size-4" />
              {recentItems.length > 0 && (
                <span className="absolute top-2 right-2 size-2 rounded-full bg-brand-500 ring-2 ring-white dark:ring-gray-900" />
              )}
            </Button>
          }
        >
          <div className="flex items-center justify-between border-b border-gray-200/70 px-2 pb-2.5 dark:border-white/10">
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                Recent Analyses
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Latest predictions logged by the backend
              </p>
            </div>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[11px] font-medium",
                backendOnline
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                  : "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-400",
              )}
            >
              {backendOnline ? "Live" : "Offline"}
            </span>
          </div>

          <div className="my-2 max-h-72 space-y-1 overflow-y-auto">
            {recentItems.length === 0 ? (
              <p className="px-2 py-6 text-center text-xs text-gray-500 dark:text-gray-400">
                No analyses recorded yet. Upload an ultrasound to begin.
              </p>
            ) : (
              recentItems.map((item) => {
                const meta =
                  item.status === "failed"
                    ? null
                    : item.uncertain
                      ? UNCERTAIN_META
                      : item.label
                        ? CLASS_META[item.label]
                        : null;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={async () => {
                      setNotifOpen(false);
                      if (item.status === "completed") {
                        await loadAnalysisById(item.id);
                        navigate(`/results/${item.id}`);
                      } else {
                        navigate("/history");
                      }
                    }}
                    className="flex w-full items-start justify-between gap-3 rounded-xl px-2.5 py-2 text-left transition hover:bg-gray-100/80 dark:hover:bg-white/5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-gray-800 dark:text-white/90">
                        {item.filename || item.id}
                      </p>
                      <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                        {formatDateTime(item.created_at)}
                      </p>
                    </div>
                    {meta ? (
                      <span
                        className={cn(
                          "shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-semibold",
                          meta.badgeBg,
                          meta.badgeText,
                        )}
                      >
                        {meta.label} · {formatPct(item.confidence, 0)}
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-lg bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700 dark:bg-red-500/15 dark:text-red-400">
                        Failed
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>

          <Link
            to="/history"
            onClick={() => setNotifOpen(false)}
            className="block rounded-xl border border-gray-200/80 bg-white/70 py-2 text-center text-xs font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-white/10 dark:bg-white/5 dark:text-gray-200 dark:hover:bg-white/10"
          >
            View All History
          </Link>
        </GlassDropdown>

        {/* Profile GlassDropdown */}
        <GlassDropdown
          open={profileOpen}
          onClose={() => setProfileOpen(false)}
          widthClass="w-60"
          trigger={
            <button
              type="button"
              onClick={() => {
                setProfileOpen((v) => !v);
                setNotifOpen(false);
              }}
              className="flex items-center gap-2.5 rounded-xl border border-gray-200/80 bg-white/60 py-1.5 pr-2.5 pl-1.5 text-left transition hover:bg-white dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
            >
              <span className="flex size-7 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-500/20 dark:text-brand-400">
                <Stethoscope className="size-4" />
              </span>
              <span className="hidden text-xs font-semibold text-gray-800 sm:block dark:text-white/90">
                Research Session
              </span>
              <ChevronDown
                className={cn(
                  "hidden size-3.5 text-gray-500 transition-transform duration-200 sm:block",
                  profileOpen && "rotate-180",
                )}
              />
            </button>
          }
        >
          <div className="border-b border-gray-200/70 px-2.5 pb-2.5 dark:border-white/10">
            <p className="text-xs font-semibold text-gray-900 dark:text-white">
              BreastCare AI Workspace
            </p>
            <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
              Educational Research Prototype
            </p>
          </div>
          <div className="mt-1.5 space-y-0.5">
            <Link
              to="/new-analysis"
              onClick={() => setProfileOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-100/80 dark:text-gray-200 dark:hover:bg-white/5"
            >
              <ScanLine className="size-4 text-brand-500" />
              New Ultrasound Analysis
            </Link>
            <Link
              to="/history"
              onClick={() => setProfileOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-100/80 dark:text-gray-200 dark:hover:bg-white/5"
            >
              <RotateCcwClock className="size-4 text-gray-500" />
              Prediction History
            </Link>
            <Link
              to="/dataset"
              onClick={() => setProfileOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-100/80 dark:text-gray-200 dark:hover:bg-white/5"
            >
              <Database className="size-4 text-gray-500" />
              Dataset Information
            </Link>
          </div>
        </GlassDropdown>
      </div>
    </header>
  );
}
