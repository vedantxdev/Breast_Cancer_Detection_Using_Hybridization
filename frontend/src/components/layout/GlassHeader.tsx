import { GlassDropdown } from "@/components/glass/GlassDropdown";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { useTheme } from "@/contexts";
import { cn } from "@/utils";
import {
  ChevronDown,
  HeartPulse,
  Menu,
  Moon,
  RotateCcwClock,
  ScanLine,
  Settings,
  Stethoscope,
  Sun,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState, type MouseEvent } from "react";
import { Link } from "react-router";

export function GlassHeader() {
  const { openMobile, toggleSidebar } = useSidebar();
  const { theme, toggleTheme } = useTheme();
  const [profileOpen, setProfileOpen] = useState(false);

  const handleThemeToggle = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    toggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  return (
    <header className="glass-bar sticky top-0 z-40 flex h-16 w-full shrink-0 items-center justify-between gap-3 px-4 sm:px-6">
      {/* Left: sidebar toggle + mobile brand */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Button
          variant="glass"
          size="icon-sm"
          onClick={toggleSidebar}
          aria-label="Toggle navigation sidebar"
          className="shrink-0"
        >
          <AnimatePresence mode="wait" initial={false}>
            {openMobile ? (
              <motion.span
                key="close"
                initial={{ opacity: 0, rotate: -90, scale: 0.7 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 90, scale: 0.7 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center justify-center"
              >
                <X aria-hidden="true" className="size-4" />
              </motion.span>
            ) : (
              <motion.span
                key="menu"
                initial={{ opacity: 0, rotate: 90, scale: 0.7 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: -90, scale: 0.7 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center justify-center"
              >
                <Menu aria-hidden="true" className="size-4" />
              </motion.span>
            )}
          </AnimatePresence>
        </Button>

        <Link
          to="/"
          className="group flex items-center gap-2 font-heading font-bold text-[var(--color-fg)] xl:hidden"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-[var(--color-primary)] text-[var(--color-on-primary)] shadow-theme-xs transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105">
            <HeartPulse aria-hidden="true" className="size-4" />
          </span>
          <span className="hidden text-sm sm:inline">BreastCare AI</span>
        </Link>
      </div>

      {/* Right: theme toggle + workspace menu */}
      <div className="flex items-center gap-2.5">
        {/* Tactile Liquid Glass Stadium Theme Switch */}
        <button
          type="button"
          role="switch"
          aria-checked={theme === "dark"}
          onClick={handleThemeToggle}
          title={
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
          }
          aria-label={
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
          }
          className="glass-track relative flex h-8.5 w-14.5 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-[border-color,box-shadow,transform] duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[var(--color-accent)]/55 hover:shadow-[0_4px_14px_-6px_rgba(14,124,123,0.35)] focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-surface)] focus-visible:outline-none active:scale-[0.95]"
        >
          <span
            aria-hidden="true"
            className="flex w-full items-center justify-between px-1.5 text-[var(--color-fg-muted)]"
          >
            <Sun className="size-3.5 opacity-55" />
            <Moon className="size-3.5 opacity-55" />
          </span>
          <motion.span
            layout
            transition={{ type: "spring", stiffness: 520, damping: 34 }}
            className={cn(
              "pointer-events-none absolute top-0.5 flex size-7 items-center justify-center rounded-full bg-[var(--color-surface)] text-[var(--color-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_6px_rgba(15,31,51,0.16)] ring-1 ring-black/6 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.45)] dark:ring-white/12",
              theme === "dark" ? "right-0.5" : "left-0.5",
            )}
          >
            <AnimatePresence mode="wait" initial={false}>
              {theme === "dark" ? (
                <motion.span
                  key="moon-thumb"
                  initial={{ opacity: 0, rotate: -40, scale: 0.72 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 40, scale: 0.72 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-center justify-center text-[var(--color-accent)]"
                >
                  <Moon aria-hidden="true" className="size-3.5" />
                </motion.span>
              ) : (
                <motion.span
                  key="sun-thumb"
                  initial={{ opacity: 0, rotate: -40, scale: 0.72 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 40, scale: 0.72 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-center justify-center text-amber-600"
                >
                  <Sun aria-hidden="true" className="size-3.5" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.span>
        </button>

        {/* Workspace GlassDropdown */}
        <GlassDropdown
          open={profileOpen}
          onClose={() => setProfileOpen(false)}
          widthClass="w-56"
          trigger={
            <button
              type="button"
              onClick={() => setProfileOpen((v) => !v)}
              aria-expanded={profileOpen}
              aria-haspopup="menu"
              aria-label="Workspace menu"
              className="glass-pill group flex h-9 cursor-pointer items-center gap-2 rounded-[10px] pr-2.5 pl-1.5 text-left transition-[border-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[var(--color-accent)]/50 hover:shadow-[inset_0_1px_0_var(--glass-highlight),0_6px_16px_-8px_rgba(15,31,51,0.2)] focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:outline-none active:scale-[0.97]"
            >
              <span className="flex size-6.5 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent)] transition-transform duration-200 group-hover:scale-105">
                <Stethoscope aria-hidden="true" className="size-3.5" />
              </span>
              <span className="hidden text-xs font-semibold text-[var(--color-fg)] sm:block">
                Workspace
              </span>
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "hidden size-3.5 text-[var(--color-fg-muted)] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] sm:block",
                  profileOpen && "rotate-180 text-[var(--color-accent)]",
                )}
              />
            </button>
          }
        >
          <div className="border-b border-[var(--glass-edge)] px-2.5 pb-2.5">
            <p className="text-xs font-semibold text-[var(--color-fg)]">
              BreastCare AI
            </p>
            <p className="mt-0.5 text-[11px] text-[var(--color-fg-muted)]">
              Clinical Ultrasound Workspace
            </p>
          </div>
          <div className="menu-cascade mt-1.5 space-y-0.5">
            <Link
              to="/new-analysis"
              onClick={() => setProfileOpen(false)}
              className="group/item flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--color-fg)] transition-[background-color,color,transform] duration-160 hover:bg-[var(--color-accent-soft)]/70 hover:text-[var(--color-fg)] active:scale-[0.985]"
            >
              <ScanLine
                aria-hidden="true"
                className="size-4 text-[var(--color-accent)] transition-transform duration-200 group-hover/item:translate-x-0.5"
              />
              New Analysis
            </Link>
            <Link
              to="/history"
              onClick={() => setProfileOpen(false)}
              className="group/item flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--color-fg)] transition-[background-color,color,transform] duration-160 hover:bg-[var(--color-accent-soft)]/70 hover:text-[var(--color-fg)] active:scale-[0.985]"
            >
              <RotateCcwClock
                aria-hidden="true"
                className="size-4 text-[var(--color-fg-muted)] transition-[color,transform] duration-200 group-hover/item:translate-x-0.5 group-hover/item:text-[var(--color-accent)]"
              />
              Prediction History
            </Link>
            <Link
              to="/settings"
              onClick={() => setProfileOpen(false)}
              className="group/item flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--color-fg)] transition-[background-color,color,transform] duration-160 hover:bg-[var(--color-accent-soft)]/70 hover:text-[var(--color-fg)] active:scale-[0.985]"
            >
              <Settings
                aria-hidden="true"
                className="size-4 text-[var(--color-fg-muted)] transition-[color,transform] duration-240 group-hover/item:rotate-45 group-hover/item:text-[var(--color-accent)]"
              />
              Settings
            </Link>
          </div>
        </GlassDropdown>
      </div>
    </header>
  );
}
