import type { ClassName, ModelKey, ModelRunState } from "@/api/types";
import { ModelProgressIndicator } from "@/components/analysis/ModelProgressIndicator";
import { cn } from "@/utils";
import {
  CLASS_META,
  formatMs,
  formatPct,
  MODEL_LABELS,
} from "@/utils/format";
import {
  CircleCheck,
  CircleDashed,
  CircleX,
  Clock,
  LoaderCircle,
} from "lucide-react";

interface ModelProcessingCardProps {
  modelKey: ModelKey;
  role: string;
  status: ModelRunState;
  predictedClass?: ClassName;
  score?: number;
  timeMs?: number;
  error?: string;
  onInspect?: () => void;
}

const STATUS_BADGE: Record<
  ModelRunState,
  { label: string; cls: string; icon: React.ReactNode }
> = {
  waiting: {
    label: "Waiting",
    cls: "bg-gray-100 text-gray-600 dark:bg-white/8 dark:text-gray-400",
    icon: <CircleDashed className="size-3.5" />,
  },
  processing: {
    label: "Processing",
    cls: "bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400",
    icon: <LoaderCircle className="size-3.5 animate-spin" />,
  },
  completed: {
    label: "Completed",
    cls: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
    icon: <CircleCheck className="size-3.5" />,
  },
  failed: {
    label: "Failed",
    cls: "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-400",
    icon: <CircleX className="size-3.5" />,
  },
};

export function ModelProcessingCard({
  modelKey,
  role,
  status,
  predictedClass,
  score,
  timeMs,
  error,
  onInspect,
}: ModelProcessingCardProps) {
  const st = STATUS_BADGE[status];
  const clsMeta = predictedClass ? CLASS_META[predictedClass] : null;

  return (
    <div
      onClick={status === "completed" ? onInspect : undefined}
      className={cn(
        "rounded-2xl border border-gray-200 bg-white p-4 shadow-theme-xs transition-all duration-200 dark:border-gray-800 dark:bg-gray-900",
        status === "processing" &&
          "border-brand-300 ring-2 ring-brand-500/10 dark:border-brand-500/40",
        status === "completed" &&
          onInspect &&
          "card-hover cursor-pointer hover:border-brand-300",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="truncate text-sm font-semibold text-gray-900 dark:text-white">
            {MODEL_LABELS[modelKey]}
          </h4>
          <p className="mt-0.5 truncate text-xs text-gray-500 dark:text-gray-400">
            {role}
          </p>
        </div>

        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
            st.cls,
          )}
        >
          {st.icon}
          {st.label}
        </span>
      </div>

      <ModelProgressIndicator status={status} className="mt-3" />

      <div className="mt-3 flex min-h-7 items-center justify-between gap-2 text-xs">
        {status === "completed" && clsMeta ? (
          <>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-2 py-0.5 font-semibold",
                clsMeta.badgeBg,
                clsMeta.badgeText,
              )}
            >
              <span className={cn("size-1.5 rounded-full", clsMeta.dot)} />
              {clsMeta.label}
            </span>
            <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
              {score !== undefined && (
                <span className="font-semibold tabular-nums">
                  {formatPct(score)}
                </span>
              )}
              {timeMs !== undefined && (
                <span className="inline-flex items-center gap-1 text-gray-400 tabular-nums">
                  <Clock className="size-3" />
                  {formatMs(timeMs)}
                </span>
              )}
            </div>
          </>
        ) : status === "failed" ? (
          <span className="truncate text-red-600 dark:text-red-400">
            {error || "Prediction failed"}
          </span>
        ) : status === "processing" ? (
          <span className="text-brand-600 dark:text-brand-400">
            Running on backend…
          </span>
        ) : (
          <span className="text-gray-400 dark:text-gray-500">
            Ready for ultrasound input
          </span>
        )}
      </div>
    </div>
  );
}
