import type { ModelRunState } from "@/api/types";
import { cn } from "@/utils";
import { motion } from "motion/react";

interface ModelProgressIndicatorProps {
  status: ModelRunState;
  className?: string;
}

/**
 * Honest visual progress indicator:
 * - waiting: calm empty track
 * - processing: smooth liquid indeterminate teal glide (no fake percentages)
 * - completed: smooth GPU scaleX fill in muted clinical teal + single-pass glint
 * - failed: smooth GPU scaleX fill in clinical coral
 */
export function ModelProgressIndicator({
  status,
  className,
}: ModelProgressIndicatorProps) {
  return (
    <div
      className={cn(
        "relative h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-subtle)]",
        className,
      )}
      role="progressbar"
      aria-busy={status === "processing"}
      aria-label={`Model status: ${status}`}
    >
      {status === "processing" && (
        <div
          className="progress-indeterminate h-full w-1/2 rounded-full"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, var(--color-accent) 42%, #5eead4 62%, transparent 100%)",
          }}
        />
      )}
      {status === "completed" && (
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: "left center" }}
          className="relative h-full w-full overflow-hidden rounded-full bg-[var(--color-accent)]"
        >
          <span aria-hidden="true" className="progress-glint" />
        </motion.div>
      )}
      {status === "failed" && (
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: "left center" }}
          className="h-full w-full rounded-full bg-[var(--color-coral)]"
        />
      )}
    </div>
  );
}
