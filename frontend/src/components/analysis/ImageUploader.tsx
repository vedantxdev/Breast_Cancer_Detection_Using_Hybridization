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
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-label="Upload breast ultrasound image"
            onClick={openPicker}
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
              "glass group relative flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-200",
              isDragging
                ? "border-brand-500 bg-brand-50/70 dark:bg-brand-500/15"
                : "border-gray-300/90 hover:border-brand-400 hover:bg-white/85 dark:border-white/15 dark:hover:border-brand-400/70 dark:hover:bg-white/5",
              disabled && "pointer-events-none opacity-60",
            )}
          >
            <div
              className={cn(
                "flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 transition-transform duration-200 group-hover:scale-105 dark:bg-brand-500/15 dark:text-brand-400",
                isDragging && "scale-105 bg-brand-500 text-white",
              )}
            >
              <ImageUp className="size-7" />
            </div>

            <h3 className="mt-4 text-base font-semibold text-gray-900 dark:text-white">
              {isDragging
                ? "Drop ultrasound image to stage"
                : "Drop breast ultrasound image here"}
            </h3>
            <p className="mt-1 max-w-sm text-sm text-gray-500 dark:text-gray-400">
              or click to browse files from your computer. Images are resized to
              224×224 RGB before inference.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <span className="rounded-lg border border-gray-200/80 bg-white/80 px-2.5 py-1 dark:border-white/10 dark:bg-white/5">
                PNG / JPG / WEBP / BMP
              </span>
              <span className="rounded-lg border border-gray-200/80 bg-white/80 px-2.5 py-1 dark:border-white/10 dark:bg-white/5">
                Max 15 MB
              </span>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-theme-xs dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="relative flex min-h-64 items-center justify-center bg-gray-950 p-3">
              <img
                src={previewUrl}
                alt={`Preview of ${file.name}`}
                className="max-h-80 w-auto rounded-xl object-contain"
              />

              {/* Floating Liquid Glass image controls */}
              <div className="glass-dark absolute top-3 right-3 flex items-center gap-1.5 rounded-xl p-1.5 text-white">
                <button
                  type="button"
                  disabled={disabled}
                  onClick={openPicker}
                  title="Replace image"
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition hover:bg-white/15 disabled:opacity-50"
                >
                  <RefreshCw className="size-3.5" />
                  Replace
                </button>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={clearSelection}
                  title="Remove image"
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
                >
                  <Trash className="size-3.5" />
                  Remove
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-4 py-3 dark:border-gray-800">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400">
                  <FileImage className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                    {file.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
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

      {validationError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
        >
          <TriangleExclamationPoint className="mt-0.5 size-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}
    </div>
  );
}
