import { Button } from "@/components/ui/button";
import { cn } from "@/utils";
import { formatBytes } from "@/utils/format";
import {
  FileImage,
  ImageUp,
  RefreshCw,
  Trash,
  TriangleExclamationPoint,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

const ACCEPTED_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/bmp",
  "image/tiff",
];
const MAX_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

interface ImageUploaderProps {
  file: File | null;
  onSelect: (file: File | null) => void;
  disabled?: boolean;
}

export function ImageUploader({
  file,
  onSelect,
  disabled = false,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const validateAndAccept = useCallback(
    (candidate: File | undefined) => {
      if (!candidate) return;
      setValidationError(null);

      const isImageType =
        ACCEPTED_TYPES.includes(candidate.type) ||
        /\.(png|jpe?g|webp|bmp|tiff?)$/i.test(candidate.name);

      if (!isImageType) {
        setValidationError(
          "Unsupported file format. Please upload a PNG, JPG, WEBP, or BMP ultrasound image.",
        );
        return;
      }

      if (candidate.size > MAX_SIZE_BYTES) {
        setValidationError(
          `File is too large (${formatBytes(candidate.size)}). Maximum supported size is 15 MB.`,
        );
        return;
      }

      onSelect(candidate);
    },
    [onSelect],
  );

  const openPicker = () => {
    if (disabled) return;
    inputRef.current?.click();
  };

  const clearSelection = () => {
    if (disabled) return;
    setValidationError(null);
    onSelect(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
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
  };

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/bmp,.png,.jpg,.jpeg,.webp,.bmp"
        disabled={disabled}
        onChange={(e) => {
          validateAndAccept(e.target.files?.[0]);
          e.target.value = "";
        }}
        className="hidden"
      />

      <AnimatePresence mode="wait">
        {!file || !previewUrl ? (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: isDragging ? 1.01 : 1 }}
            exit={{ opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-label="Upload breast ultrasound image"
            onClick={openPicker}
            onPointerMove={handlePointerMove}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openPicker();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              if (!disabled) setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (!disabled) validateAndAccept(e.dataTransfer.files?.[0]);
            }}
            className={cn(
              "glass glass-rim spotlight group relative flex min-h-64 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed p-8 text-center transition-[border-color,background-color,box-shadow] duration-240 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:outline-none",
              isDragging
                ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)]/70 shadow-[0_12px_32px_-12px_rgba(14,124,123,0.35)]"
                : "border-[var(--color-border-strong)] hover:border-[var(--color-accent)]/70",
              disabled && "pointer-events-none opacity-60",
            )}
          >
            {/* Animated marching dashed frame while dragging */}
            {isDragging && (
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 size-full"
              >
                <rect
                  x="2"
                  y="2"
                  width="calc(100% - 4px)"
                  height="calc(100% - 4px)"
                  rx="14"
                  ry="14"
                  fill="none"
                  stroke="var(--color-accent)"
                  strokeWidth="2"
                  strokeDasharray="10 10"
                  className="dash-march"
                />
              </svg>
            )}

            <div
              className={cn(
                "glass-pill relative z-10 flex size-14 items-center justify-center rounded-2xl bg-[var(--color-accent-soft)] text-[var(--color-accent)] transition-[transform,background-color,color,box-shadow] duration-260 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 group-hover:scale-105 group-hover:shadow-[0_10px_24px_-8px_rgba(14,124,123,0.35)]",
                isDragging &&
                  "-translate-y-1.5 scale-110 bg-[var(--color-accent)]! text-[var(--color-on-accent)]",
              )}
            >
              <ImageUp aria-hidden="true" className="size-7" />
            </div>

            <h3 className="relative z-10 mt-4 text-base font-semibold text-gray-900 dark:text-white">
              {isDragging
                ? "Drop ultrasound image to stage"
                : "Drop breast ultrasound image here"}
            </h3>
            <p className="relative z-10 mt-1 max-w-sm text-sm text-gray-500 dark:text-gray-400">
              or click to browse files from your computer. Images are resized to
              224×224 RGB before inference.
            </p>

            <div className="relative z-10 mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-[var(--color-fg-secondary)]">
              <span className="glass-pill rounded-lg px-2.5 py-1 font-medium">
                PNG / JPG / WEBP / BMP
              </span>
              <span className="glass-pill rounded-lg px-2.5 py-1 font-medium">
                Max 15 MB
              </span>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: 8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.985 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-theme-xs"
          >
            <div className="relative flex min-h-64 items-center justify-center overflow-hidden bg-gray-950 p-3">
              <motion.img
                key={previewUrl}
                src={previewUrl}
                alt={`Preview of ${file.name}`}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="max-h-80 w-auto rounded-xl object-contain"
              />

              {/* Subtle one-shot scan reveal sweep when a new scan is staged */}
              <div key={`sweep-${previewUrl}`} className="scan-sweep" aria-hidden="true" />

              {/* Floating Liquid Glass image controls */}
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="glass-dark absolute top-3 right-3 flex items-center gap-1 rounded-xl p-1 text-white"
              >
                <button
                  type="button"
                  disabled={disabled}
                  onClick={openPicker}
                  title="Replace image"
                  className="group/rep inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-[background-color,transform] duration-160 hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none active:scale-[0.95] disabled:opacity-50"
                >
                  <RefreshCw
                    aria-hidden="true"
                    className="size-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/rep:rotate-180"
                  />
                  Replace
                </button>
                <span className="h-4 w-px bg-white/15" aria-hidden="true" />
                <button
                  type="button"
                  disabled={disabled}
                  onClick={clearSelection}
                  title="Remove image"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-300 transition-[background-color,transform] duration-160 hover:bg-red-500/25 focus-visible:ring-2 focus-visible:ring-red-300/60 focus-visible:outline-none active:scale-[0.95] disabled:opacity-50"
                >
                  <Trash aria-hidden="true" className="size-3.5" />
                  Remove
                </button>
              </motion.div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                  <FileImage className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--color-fg)]">
                    {file.name}
                  </p>
                  <p className="text-xs text-[var(--color-fg-muted)]">
                    {formatBytes(file.size)} · {file.type || "Image file"}
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={disabled}
                onClick={clearSelection}
              >
                <X className="size-3.5" />
                Clear Selection
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {validationError && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
          >
            <TriangleExclamationPoint className="mt-0.5 size-4 shrink-0" />
            <span>{validationError}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
