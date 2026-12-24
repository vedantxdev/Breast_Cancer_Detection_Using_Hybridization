import { cn } from "@/utils";
import { CircleCheck, CircleX, Info, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

type ToastKind = "success" | "error" | "info";

interface ToastItem {
  id: string;
  message: string;
  kind: ToastKind;
}

interface ToastContextValue {
  notify: (message: string, kind?: ToastKind) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

function ToastCard({
  item,
  onDismiss,
}: {
  item: ToastItem;
  onDismiss: (id: string) => void;
}) {
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (paused) return;
    timerRef.current = window.setTimeout(() => onDismiss(item.id), 4000);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [item.id, onDismiss, paused]);

  const icon =
    item.kind === "success" ? (
      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
        <CircleCheck aria-hidden="true" className="size-4" />
      </span>
    ) : item.kind === "error" ? (
      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[var(--color-coral-soft)] text-[var(--color-coral)]">
        <CircleX aria-hidden="true" className="size-4" />
      </span>
    ) : (
      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[var(--color-surface-subtle)] text-[var(--color-fg-secondary)]">
        <Info aria-hidden="true" className="size-4" />
      </span>
    );

  return (
    <motion.div
      layout
      role="status"
      aria-live="polite"
      initial={{ opacity: 0, y: 18, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 24, scale: 0.95 }}
      transition={{
        type: "spring",
        stiffness: 450,
        damping: 32,
        mass: 0.72,
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn(
        "glass-strong glass-rim pointer-events-auto relative flex max-w-sm items-center gap-3 overflow-hidden rounded-2xl px-3.5 py-3 text-sm text-[var(--color-fg)]",
      )}
    >
      <div className="relative z-10 flex w-full items-center gap-3">
        {icon}
        <span className="flex-1 text-xs font-medium leading-snug">
          {item.message}
        </span>
        <button
          type="button"
          onClick={() => onDismiss(item.id)}
          aria-label="Dismiss notification"
          className="group flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--color-fg-muted)] transition hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-fg)] focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:outline-none active:scale-[0.92]"
        >
          <X
            aria-hidden="true"
            className="size-3.5 transition-transform duration-200 group-hover:rotate-90"
          />
        </button>
      </div>
      {/* Subtle draining glass hairline */}
      {!paused && (
        <motion.span
          aria-hidden="true"
          initial={{ scaleX: 1 }}
          animate={{ scaleX: 0 }}
          transition={{ duration: 4, ease: "linear" }}
          style={{ transformOrigin: "left center" }}
          className={cn(
            "pointer-events-none absolute right-0 bottom-0 left-0 z-10 h-[2px] opacity-75",
            item.kind === "error"
              ? "bg-[var(--color-coral)]"
              : "bg-[var(--color-accent)]",
          )}
        />
      )}
    </motion.div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((message: string, kind: ToastKind = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, kind }]);
  }, []);

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div
        aria-label="Notifications"
        className="pointer-events-none fixed right-5 bottom-5 z-9999 flex flex-col items-end gap-2.5"
      >
        <AnimatePresence mode="popLayout">
          {toasts.map((item) => (
            <ToastCard key={item.id} item={item} onDismiss={dismiss} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a ToastProvider");
  return ctx;
}
