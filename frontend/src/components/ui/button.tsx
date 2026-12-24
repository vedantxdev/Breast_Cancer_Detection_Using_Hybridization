import { cn } from "@/utils";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";

const FLUID_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Premium tactile button.
 * Layer stack (bottom → top): liquid fill blob · top specular (::before) ·
 * click ripple · pointer rim / sheen (::after) · content.
 * All motion is transform/opacity based and disabled under reduced motion.
 */
const buttonVariants = cva(
  [
    "btn-liquid group/button relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[10px] border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap select-none outline-none",
    "transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
    "focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-surface)]",
    "disabled:pointer-events-none disabled:opacity-45",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    "[&_.btn-arrow]:transition-[translate] [&_.btn-arrow]:duration-220 [&_.btn-arrow]:ease-[cubic-bezier(0.22,1,0.36,1)] hover:[&_.btn-arrow]:translate-x-[3px]",
    "[&_.btn-icon-pop]:transition-transform [&_.btn-icon-pop]:duration-200 [&_.btn-icon-pop]:ease-[cubic-bezier(0.22,1,0.36,1)] hover:[&_.btn-icon-pop]:scale-[1.08]",
  ].join(" "),
  {
    variants: {
      variant: {
        default:
          "btn-sheen bg-[var(--color-primary)] text-[var(--color-on-primary)] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(15,31,51,0.14)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_10px_22px_-8px_rgba(15,31,51,0.34)] active:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]",
        secondary:
          "btn-rim bg-[var(--color-accent-soft)] text-[#0B5F5E] border border-[#0E7C7B]/18 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] hover:border-[#0E7C7B]/35 hover:shadow-[0_8px_18px_-8px_rgba(14,124,123,0.3)] dark:text-[#5EEAD4] dark:border-[#2AA6A4]/25 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]",
        outline:
          "btn-rim border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-fg)] shadow-theme-xs hover:border-[var(--color-accent)]/45 hover:shadow-[0_8px_18px_-8px_rgba(15,31,51,0.16)] active:shadow-none",
        ghost:
          "border-transparent bg-transparent text-[var(--color-fg-secondary)] hover:text-[var(--color-fg)]",
        glass:
          "btn-rim glass-pill border-[var(--glass-border)] text-[var(--color-fg)] hover:shadow-[inset_0_1px_0_var(--glass-highlight),0_8px_18px_-8px_rgba(15,31,51,0.2)]",
        destructive:
          "btn-sheen bg-[var(--color-coral)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_1px_2px_rgba(15,31,51,0.14)] hover:shadow-[0_10px_22px_-8px_rgba(201,74,56,0.42)] active:shadow-none dark:text-[#0B131E]",
        link: "h-auto! p-0! shadow-none! font-medium text-[var(--color-accent)] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 gap-2 px-4 py-2",
        xs: "h-8 gap-1.5 rounded-lg px-2.5 text-xs",
        sm: "h-9 gap-1.5 rounded-[9px] px-3.5 text-xs font-semibold",
        lg: "h-11 gap-2 px-5 text-sm font-semibold",
        icon: "size-10",
        "icon-xs": "size-8 rounded-lg",
        "icon-sm": "size-9 rounded-[9px]",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends ButtonPrimitive.Props,
    VariantProps<typeof buttonVariants> {
  /** Shows a centered spinner without changing button width or height */
  loading?: boolean;
  /** Briefly shows an animated path-drawn checkmark confirmation state */
  success?: boolean;
  /** Optional concise label shown alongside the checkmark during success state */
  successLabel?: string;
}

interface Ripple {
  id: number;
  x: number;
  y: number;
}

function localPoint(e: React.PointerEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  return {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top,
    w: rect.width,
    h: rect.height,
  };
}

function Button({
  className,
  variant = "default",
  size = "default",
  loading = false,
  success = false,
  successLabel,
  disabled,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  children,
  ...props
}: ButtonProps) {
  const reduceMotion = useReducedMotion();
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const rippleId = useRef(0);

  const isBusy = loading;
  const isLocked = Boolean(disabled || loading);
  const interactive = variant !== "link" && !isLocked;

  const handlePointerEnter: ButtonPrimitive.Props["onPointerEnter"] = (e) => {
    onPointerEnter?.(e);
    if (!interactive || e.pointerType !== "mouse") return;
    const { x, y } = localPoint(e);
    const el = e.currentTarget;
    el.style.setProperty("--fx", `${x.toFixed(1)}px`);
    el.style.setProperty("--fy", `${y.toFixed(1)}px`);
    el.style.setProperty("--mx", `${x.toFixed(1)}px`);
    el.style.setProperty("--my", `${y.toFixed(1)}px`);
  };

  const handlePointerMove: ButtonPrimitive.Props["onPointerMove"] = (e) => {
    onPointerMove?.(e);
    if (!interactive || e.pointerType !== "mouse") return;
    const { x, y, w, h } = localPoint(e);
    const el = e.currentTarget;
    el.style.setProperty("--mx", `${x.toFixed(1)}px`);
    el.style.setProperty("--my", `${y.toFixed(1)}px`);
    if (reduceMotion) return;
    // Subtle magnetic pull toward the pointer (stronger on compact icon buttons)
    const strength = w < 56 ? 2.5 : 1.5;
    const dx = ((x - w / 2) / (w / 2)) * strength;
    const dy = ((y - h / 2) / (h / 2)) * strength;
    el.style.setProperty("--tx", `${dx.toFixed(2)}px`);
    el.style.setProperty("--ty", `${dy.toFixed(2)}px`);
  };

  const handlePointerLeave: ButtonPrimitive.Props["onPointerLeave"] = (e) => {
    onPointerLeave?.(e);
    const el = e.currentTarget;
    el.style.setProperty("--tx", "0px");
    el.style.setProperty("--ty", "0px");
    if (e.pointerType !== "mouse") return;
    // Retract the liquid fill toward the exit point
    const { x, y } = localPoint(e);
    el.style.setProperty("--fx", `${x.toFixed(1)}px`);
    el.style.setProperty("--fy", `${y.toFixed(1)}px`);
  };

  const handlePointerDown: ButtonPrimitive.Props["onPointerDown"] = (e) => {
    onPointerDown?.(e);
    if (!interactive || reduceMotion) return;
    const { x, y } = localPoint(e);
    const id = ++rippleId.current;
    setRipples((prev) => [...prev.slice(-2), { id, x, y }]);
  };

  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      data-loading={loading || undefined}
      data-success={success || undefined}
      aria-busy={isBusy || undefined}
      disabled={isLocked}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      className={cn(
        buttonVariants({ variant, size, className }),
        success &&
          "bg-[var(--color-accent)]! text-[var(--color-on-accent)]! border-transparent!",
      )}
      {...props}
    >
      {/* Liquid fill blob (expands from pointer entry point) */}
      {variant !== "link" && (
        <span aria-hidden="true" className="btn-fill" />
      )}

      {/* Click ripples */}
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="btn-ripple"
          style={{ left: r.x, top: r.y }}
          onAnimationEnd={() =>
            setRipples((prev) => prev.filter((p) => p.id !== r.id))
          }
        />
      ))}

      {/* Travelling light — rendered only while genuinely loading */}
      {loading && <span aria-hidden="true" className="btn-loading-sheen" />}

      {/* Keep children in layout flow when loading/success to prevent any dimension shift */}
      <span
        className={cn(
          "relative z-10 inline-flex items-center justify-center gap-[inherit] transition-[opacity,transform,filter] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
          (loading || success) && "invisible translate-y-1 opacity-0 blur-[2px]",
        )}
      >
        {children}
      </span>

      <AnimatePresence initial={false}>
        {loading && (
          <motion.span
            key="loading"
            initial={{ opacity: 0, scale: 0.7, rotate: -90 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.22, ease: FLUID_EASE }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="size-4 animate-spin [animation-duration:0.8s]"
            >
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                strokeOpacity="0.22"
                strokeWidth="2.4"
              />
              <path
                d="M21 12a9 9 0 0 0-9-9"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </motion.span>
        )}
        {!loading && success && (
          <motion.span
            key="success"
            initial={{ opacity: 0, y: -4, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.9 }}
            transition={{ duration: 0.22, ease: FLUID_EASE }}
            className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center gap-1.5 text-xs font-semibold"
          >
            <motion.span
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 520, damping: 30 }}
              className="flex size-5 items-center justify-center rounded-full bg-white/22 ring-1 ring-white/30"
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                className="size-3.5"
                aria-hidden="true"
              >
                <motion.path
                  d="M4.5 10.5L8.2 14.2L15.5 6.5"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.32, delay: 0.08, ease: FLUID_EASE }}
                />
              </svg>
            </motion.span>
            {successLabel && (
              <motion.span
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.24, delay: 0.12, ease: FLUID_EASE }}
              >
                {successLabel}
              </motion.span>
            )}
          </motion.span>
        )}
      </AnimatePresence>
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants };
