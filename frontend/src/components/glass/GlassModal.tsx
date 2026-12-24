import { cn } from "@/utils";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, type ReactNode } from "react";

interface GlassModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: ReactNode;
  maxWidthClass?: string;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function GlassModal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = "max-w-4xl",
}: GlassModalProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Move focus inside modal on open
    const focusTimer = window.requestAnimationFrame(() => {
      const first =
        panelRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      if (first) {
        first.focus();
      } else {
        panelRef.current?.focus();
      }
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab" && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-9999 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={onClose}
            className="fixed inset-0 bg-[#07101B]/52 backdrop-blur-md"
          />
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            initial={{ opacity: 0, y: 18, scale: 0.955 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{
              type: "spring",
              stiffness: 430,
              damping: 34,
              mass: 0.78,
            }}
            className={cn(
              "glass-strong glass-rim relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl focus:outline-none",
              maxWidthClass,
            )}
          >
            {(title || subtitle) && (
              <div className="relative z-10 flex items-start justify-between gap-4 border-b border-[var(--glass-edge)] bg-white/25 px-6 py-4 dark:bg-white/[0.02]">
                <div>
                  {title && (
                    <h3
                      id={titleId}
                      className="text-lg font-semibold text-[var(--color-fg)]"
                    >
                      {title}
                    </h3>
                  )}
                  {subtitle && (
                    <p className="mt-0.5 text-sm text-[var(--color-fg-secondary)]">
                      {subtitle}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="glass-pill group flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[var(--color-fg-secondary)] transition-[background-color,color,border-color,transform] duration-180 hover:border-[var(--color-accent)]/45 hover:text-[var(--color-fg)] focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:outline-none active:scale-[0.94]"
                >
                  <X
                    aria-hidden="true"
                    className="size-4 transition-transform duration-240 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-90"
                  />
                </button>
              </div>
            )}
            <div className="custom-scrollbar relative z-10 overflow-y-auto p-6">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
