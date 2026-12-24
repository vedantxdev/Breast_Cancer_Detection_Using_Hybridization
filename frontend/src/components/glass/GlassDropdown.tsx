import { cn } from "@/utils";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";

interface GlassDropdownProps {
  open: boolean;
  onClose: () => void;
  trigger: ReactNode;
  children: ReactNode;
  align?: "left" | "right";
  widthClass?: string;
  className?: string;
}

export function GlassDropdown({
  open,
  onClose,
  trigger,
  children,
  align = "right",
  widthClass = "w-80",
  className,
}: GlassDropdownProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open, onClose]);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {trigger}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{
              type: "spring",
              stiffness: 480,
              damping: 32,
              mass: 0.68,
            }}
            style={{
              transformOrigin: align === "right" ? "top right" : "top left",
            }}
            className={cn(
              "glass-strong glass-rim absolute top-full z-50 mt-2.5 overflow-hidden rounded-2xl p-3",
              align === "right" ? "right-0" : "left-0",
              widthClass,
            )}
          >
            <div className="relative z-10">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
