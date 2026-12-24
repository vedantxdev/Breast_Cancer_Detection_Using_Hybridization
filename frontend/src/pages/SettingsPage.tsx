import type { ViewMode } from "@/components/explain/HeatmapComparison";
import { PageTransition } from "@/components/glass/PageTransition";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";
import { usePreferences, useTheme, useToast } from "@/contexts";
import { cn } from "@/utils";
import {
  Columns2,
  Flame,
  Image as ImageIcon,
  Layers,
  Monitor,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Sun,
} from "lucide-react";
import { motion } from "motion/react";
import { useState, type ReactNode } from "react";

type ThemeOption = "light" | "dark" | "auto";

const THEME_OPTIONS: {
  id: ThemeOption;
  label: string;
  description: string;
  icon: ReactNode;
}[] = [
  {
    id: "light",
    label: "Light",
    description: "Warm off-white canvas with deep clinical navy ink",
    icon: <Sun aria-hidden="true" className="size-4" />,
  },
  {
    id: "dark",
    label: "Dark",
    description: "Obsidian-navy surfaces tuned for low-light review",
    icon: <Moon aria-hidden="true" className="size-4" />,
  },
  {
    id: "auto",
    label: "System",
    description: "Follows your operating system colour preference",
    icon: <Monitor aria-hidden="true" className="size-4" />,
  },
];

const GRADCAM_OPTIONS: {
  id: ViewMode;
  label: string;
  description: string;
  icon: ReactNode;
}[] = [
  {
    id: "overlay",
    label: "Heatmap Overlay",
    description: "50/50 Grad-CAM blend on top of the ultrasound scan",
    icon: <Layers aria-hidden="true" className="size-4" />,
  },
  {
    id: "heatmap",
    label: "Grad-CAM Heatmap",
    description: "Raw jet activation map returned by the backend",
    icon: <Flame aria-hidden="true" className="size-4" />,
  },
  {
    id: "original",
    label: "Original Image",
    description: "Unmodified 224×224 ultrasound input",
    icon: <ImageIcon aria-hidden="true" className="size-4" />,
  },
  {
    id: "side-by-side",
    label: "Side-by-Side Compare",
    description: "Original, raw heatmap, and overlay together",
    icon: <Columns2 aria-hidden="true" className="size-4" />,
  },
];

export default function SettingsPage() {
  const { themeMode, setThemeMode } = useTheme();
  const { preferences, setDefaultGradCamMode, resetPreferences } =
    usePreferences();
  const { notify } = useToast();

  const [resetSuccess, setResetSuccess] = useState(false);

  const handleThemeSelect = (
    mode: ThemeOption,
    origin?: { x: number; y: number },
  ) => {
    setThemeMode(mode, origin);
    notify(
      `Theme set to ${mode === "auto" ? "System" : mode === "dark" ? "Dark" : "Light"}`,
      "success",
    );
  };

  const handleGradCamSelect = (mode: ViewMode) => {
    setDefaultGradCamMode(mode);
    const chosen = GRADCAM_OPTIONS.find((o) => o.id === mode)?.label ?? mode;
    notify(`Default Grad-CAM view set to ${chosen}`, "success");
  };

  const handleReset = () => {
    resetPreferences();
    setThemeMode("light");
    setResetSuccess(true);
    notify("Display preferences restored to defaults", "info");
    window.setTimeout(() => setResetSuccess(false), 1400);
  };

  return (
    <PageTransition className="space-y-6">
      <PageMeta
        title="Settings — BreastCare AI"
        description="Configure appearance and Grad-CAM display defaults."
      />

      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-fg)]">
            Settings
          </h1>
          <p className="mt-1 text-sm text-[var(--color-fg-secondary)]">
            Configure interface appearance and Grad-CAM viewing defaults.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          success={resetSuccess}
          successLabel="Reset"
          onClick={handleReset}
        >
          <RotateCcw aria-hidden="true" className="btn-spin size-3.5" />
          Reset Preferences
        </Button>
      </div>

      {/* 1. Appearance */}
      <section className="clinical-card p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
            <Sun aria-hidden="true" className="size-4.5" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-[var(--color-fg)]">
              Appearance
            </h2>
            <p className="text-xs text-[var(--color-fg-secondary)]">
              Choose how BreastCare AI renders across light and dark clinical
              environments.
            </p>
          </div>
        </div>

        <div
          role="radiogroup"
          aria-label="Theme preference"
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {THEME_OPTIONS.map((opt) => {
            const active = themeMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  handleThemeSelect(opt.id, {
                    x: rect.left + rect.width / 2,
                    y: rect.top + rect.height / 2,
                  });
                }}
                className={cn(
                  "relative flex cursor-pointer flex-col items-start rounded-xl border p-4 text-left transition-[background-color,border-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:outline-none active:scale-[0.985]",
                  active
                    ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)] shadow-[0_8px_20px_-10px_rgba(14,124,123,0.35)]"
                    : "border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-subtle)]",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="settings-theme-indicator"
                    transition={{ type: "spring", stiffness: 440, damping: 36 }}
                    className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-[var(--color-accent)]/40"
                  />
                )}
                <div className="relative z-10 flex w-full items-center justify-between">
                  <span
                    className={cn(
                      "flex size-8 items-center justify-center rounded-lg",
                      active
                        ? "bg-[var(--color-accent)] text-[var(--color-on-accent)]"
                        : "bg-[var(--color-surface-subtle)] text-[var(--color-fg-secondary)]",
                    )}
                  >
                    {opt.icon}
                  </span>
                  {active && (
                    <span className="rounded-full bg-[var(--color-accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[#0B5F5E] dark:text-[#5EEAD4]">
                      Active
                    </span>
                  )}
                </div>
                <span className="relative z-10 mt-3 text-sm font-semibold text-[var(--color-fg)]">
                  {opt.label}
                </span>
                <span className="relative z-10 mt-0.5 text-xs text-[var(--color-fg-secondary)]">
                  {opt.description}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Analysis Preferences */}
      <section className="clinical-card p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
            <SlidersHorizontal aria-hidden="true" className="size-4.5" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-[var(--color-fg)]">
              Analysis Preferences
            </h2>
            <p className="text-xs text-[var(--color-fg-secondary)]">
              Default Grad-CAM display mode used when opening prediction results
              and the heatmap viewer.
            </p>
          </div>
        </div>

        <div
          role="radiogroup"
          aria-label="Default Grad-CAM display mode"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {GRADCAM_OPTIONS.map((opt) => {
            const active = preferences.defaultGradCamMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => handleGradCamSelect(opt.id)}
                className={cn(
                  "relative flex cursor-pointer flex-col items-start rounded-xl border p-4 text-left transition-[background-color,border-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:outline-none active:scale-[0.985]",
                  active
                    ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)] shadow-[0_8px_20px_-10px_rgba(14,124,123,0.35)]"
                    : "border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-subtle)]",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="settings-gradcam-indicator"
                    transition={{ type: "spring", stiffness: 460, damping: 35 }}
                    className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-[var(--color-accent)]/40"
                  />
                )}
                <span
                  className={cn(
                    "relative z-10 flex size-8 items-center justify-center rounded-lg",
                    active
                      ? "bg-[var(--color-accent)] text-[var(--color-on-accent)]"
                      : "bg-[var(--color-surface-subtle)] text-[var(--color-fg-secondary)]",
                  )}
                >
                  {opt.icon}
                </span>
                <span className="relative z-10 mt-3 text-sm font-semibold text-[var(--color-fg)]">
                  {opt.label}
                </span>
                <span className="relative z-10 mt-0.5 text-xs text-[var(--color-fg-secondary)]">
                  {opt.description}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </PageTransition>
  );
}
