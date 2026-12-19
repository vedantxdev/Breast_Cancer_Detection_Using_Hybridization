import type { ApiInfo, DashboardStats } from "@/api/types";
import { cn } from "@/utils";
import { formatMs } from "@/utils/format";
import {
  Activity,
  CircleCheck,
  CircleX,
  Clock,
  Cpu,
  HeartPulse,
  ShieldCheck,
  TriangleExclamationPoint,
} from "lucide-react";

interface DashboardStatisticsProps {
  stats: DashboardStats | null;
  apiInfo: ApiInfo | null;
}

export function DashboardStatistics({
  stats,
  apiInfo,
}: DashboardStatisticsProps) {
  const total = stats?.total ?? 0;
  const completed = stats?.completed ?? 0;
  const failed = stats?.failed ?? 0;
  const normal = stats?.by_label.normal ?? 0;
  const benign = stats?.by_label.benign ?? 0;
  const malignant = stats?.by_label.malignant ?? 0;

  const pct = (n: number) =>
    completed > 0 ? `${((n / completed) * 100).toFixed(1)}%` : "0%";

  const primaryCards = [
    {
      title: "Total Analyses",
      value: total,
      sub: `${completed} completed · ${failed} failed`,
      icon: <Activity className="size-5 text-brand-500" />,
      iconBg: "bg-brand-50 dark:bg-brand-500/15",
      pill: stats?.uncertain ? `${stats.uncertain} uncertain` : "Logged",
      pillCls: "bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-300",
    },
    {
      title: "Normal Predictions",
      value: normal,
      sub: `${pct(normal)} of completed`,
      icon: <HeartPulse className="size-5 text-blue-600 dark:text-blue-400" />,
      iconBg: "bg-blue-50 dark:bg-blue-500/15",
      pill: "Normal",
      pillCls: "bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400",
    },
    {
      title: "Benign Predictions",
      value: benign,
      sub: `${pct(benign)} of completed`,
      icon: (
        <ShieldCheck className="size-5 text-emerald-600 dark:text-emerald-400" />
      ),
      iconBg: "bg-emerald-50 dark:bg-emerald-500/15",
      pill: "Benign",
      pillCls:
        "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
    },
    {
      title: "Malignant Predictions",
      value: malignant,
      sub: `${pct(malignant)} of completed`,
      icon: (
        <TriangleExclamationPoint className="size-5 text-red-600 dark:text-red-400" />
      ),
      iconBg: "bg-red-50 dark:bg-red-500/15",
      pill: "Malignant",
      pillCls: "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-400",
    },
  ];

  const secondaryItems = [
    {
      label: "Available Models",
      value: apiInfo ? `${apiInfo.models.length} active` : "—",
      icon: <Cpu className="size-4 text-brand-500" />,
    },
    {
      label: "Successful Analyses",
      value: `${completed}`,
      icon: <CircleCheck className="size-4 text-emerald-500" />,
    },
    {
      label: "Failed Analyses",
      value: `${failed}`,
      icon: <CircleX className="size-4 text-red-500" />,
    },
    {
      label: "Avg. Processing Time",
      value: formatMs(stats?.avg_total_ms),
      icon: <Clock className="size-4 text-amber-500" />,
    },
  ];

  return (
    <div className="space-y-4">
      {/* Primary 4 KPI cards — solid TailAdmin white with subtle hover lift */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {primaryCards.map((c) => (
          <div
            key={c.title}
            className="card-hover rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="flex items-center justify-between gap-2">
              <div
                className={cn(
                  "flex size-11 items-center justify-center rounded-xl",
                  c.iconBg,
                )}
              >
                {c.icon}
              </div>
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-xs font-medium",
                  c.pillCls,
                )}
              >
                {c.pill}
              </span>
            </div>

            <div className="mt-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                {c.title}
              </p>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <h3 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                  {c.value}
                </h3>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {c.sub}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Secondary operational metrics strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {secondaryItems.map((item) => (
          <div
            key={item.label}
            className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 dark:bg-white/5">
              {item.icon}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                {item.label}
              </p>
              <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                {item.value}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
