import type { ModelRunState } from "@/api/types";
import { cn } from "@/utils";

interface ModelProgressIndicatorProps {
  status: ModelRunState;
  className?: string;
}

/**
 * Displays honest progress:
 * - waiting: neutral empty bar
 * - processing: smooth indeterminate animation (no fabricated percentages)
 * - completed: full green bar
 * - failed: full red bar
 */
export function ModelProgressIndicator({
  status,
  className,
}: ModelProgressIndicatorProps) {
  return (
    <div
      className={cn(
        "relative h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800",
        className,
      )}
      role="progressbar"
      aria-busy={status === "processing"}
      aria-label={`Model status: ${status}`}
    >
      {status === "processing" && (
        <div className="progress-indeterminate h-full w-1/2 rounded-full bg-brand-500" />
      )}
      {status === "completed" && (
        <div className="h-full w-full rounded-full bg-emerald-500 transition-all duration-300" />
      )}
      {status === "failed" && (
        <div className="h-full w-full rounded-full bg-red-500 transition-all duration-300" />
      )}
    </div>
  );
}
