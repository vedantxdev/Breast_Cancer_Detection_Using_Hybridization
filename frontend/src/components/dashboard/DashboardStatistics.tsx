import type { DashboardStats } from "@/api/types";
import { StaggerGroup, StaggerItem } from "@/components/glass/PageTransition";
import { cn } from "@/utils";
import {
  Activity,
  HeartPulse,
  ShieldCheck,
  TriangleExclamationPoint,
} from "lucide-react";

interface DashboardStatisticsProps {
  stats: DashboardStats | null;
  loading?: boolean;
}

/**
 * Strictly 4 essential statistics cards per MASTER.md v2.0.
 * Solid surfaces only — never glass.
 */
export function DashboardStatistics({
  stats,
  loading = false,
}: DashboardStatisticsProps) {
  const total = stats?.total ?? 0;
  const completed = stats?.completed ?? 0;
  const failed = stats?.failed ?? 0;
  const normal = stats?.by_label.normal ?? 0;
  const benign = stats?.by_label.benign ?? 0;
  const malignant = stats?.by_label.malignant ?? 0;

  const share = (n: number) =>
    completed > 0 ? `${((n / completed) * 100).toFixed(1)}% of completed` : "No completed runs";

  const cards = [
    {
      title: "Total Analyses",
      value: stats ? total : "—",
      sub: stats
        ? `${completed} completed${failed > 0 ? ` · ${failed} failed` : ""}`
        : "Waiting for backend",
      icon: (
        <Activity
          aria-hidden="true"
          className="size-4.5 text-[var(--color-primary)] dark:text-[var(--color-accent)]"
        />
      ),
      iconBg: "bg-[var(--color-surface-subtle)]",
      pill: stats?.uncertain ? `${stats.uncertain} uncertain` : "Logged",
      pillCls:
        "bg-[var(--color-surface-subtle)] text-[var(--color-fg-secondary)]",
    },
    {
      title: "Normal Predictions",
      value: stats ? normal : "—",
      sub: share(normal),
      icon: (
        <HeartPulse
          aria-hidden="true"
          className="size-4.5 text-blue-600 dark:text-blue-400"
        />
      ),
      iconBg: "bg-blue-50 dark:bg-blue-500/15",
      pill: "Normal",
      pillCls: "bg-blue-50 text-blue-700 dark:bg-blue-500/16 dark:text-blue-300",
    },
    {
      title: "Benign Predictions",
      value: stats ? benign : "—",
      sub: share(benign),
      icon: (
        <ShieldCheck
          aria-hidden="true"
          className="size-4.5 text-[#0E7C7B] dark:text-[#2AA6A4]"
        />
      ),
      iconBg: "bg-[#E6F4F3] dark:bg-[#2AA6A4]/15",
      pill: "Benign",
      pillCls:
        "bg-[#E6F4F3] text-[#0B5F5E] dark:bg-[#2AA6A4]/16 dark:text-[#5EEAD4]",
    },
    {
      title: "Malignant Predictions",
      value: stats ? malignant : "—",
      sub: share(malignant),
      icon: (
        <TriangleExclamationPoint
          aria-hidden="true"
          className="size-4.5 text-[#C94A38] dark:text-[#E86B58]"
        />
      ),
      iconBg: "bg-[#FDF0EE] dark:bg-[#E86B58]/15",
      pill: "Malignant",
      pillCls:
        "bg-[#FDF0EE] text-[#A83222] dark:bg-[#E86B58]/16 dark:text-[#FCA5A5]",
    },
  ];

  return (
    <section aria-label="Essential prediction statistics">
      <StaggerGroup className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <StaggerItem key={c.title}>
            <div
              onPointerMove={(e) => {
                if (e.pointerType !== "mouse") return;
                const rect = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty(
                  "--mx",
                  `${(e.clientX - rect.left).toFixed(1)}px`,
                );
                e.currentTarget.style.setProperty(
                  "--my",
                  `${(e.clientY - rect.top).toFixed(1)}px`,
                );
              }}
              className="clinical-card card-hover spotlight group relative h-full overflow-hidden p-5"
            >
              <div className="relative z-10 flex items-center justify-between gap-2">
                <div
                  className={cn(
                    "flex size-10 items-center justify-center rounded-xl transition-transform duration-240 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:scale-105",
                    c.iconBg,
                  )}
                >
                  {c.icon}
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                    c.pillCls,
                  )}
                >
                  {c.pill}
                </span>
              </div>

              <div className="relative z-10 mt-4">
                <p className="text-xs font-medium text-[var(--color-fg-secondary)]">
                  {c.title}
                </p>
                {loading && !stats ? (
                  <div className="skeleton-shimmer mt-2 h-7 w-16 rounded-lg" />
                ) : (
                  <p className="mt-1.5 font-heading text-2xl font-bold tracking-tight text-[var(--color-fg)] tabular-nums">
                    {c.value}
                  </p>
                )}
                <p className="mt-1 text-xs text-[var(--color-fg-muted)]">
                  {c.sub}
                </p>
              </div>
            </div>
          </StaggerItem>
        ))}
      </StaggerGroup>
    </section>
  );
}
