import { PageTransition } from "@/components/glass/PageTransition";
import { PageMeta } from "@/components/shared/page-meta";
import { useAnalysis } from "@/contexts";
import { CLASS_META } from "@/utils/format";
import {
  Database,
  FileImage,
  Info,
  Layers,
  Microscope,
  SlidersHorizontal,
} from "lucide-react";

export default function DatasetInfoPage() {
  const { metrics, apiInfo } = useAnalysis();

  return (
    <PageTransition className="space-y-6">
      <PageMeta
        title="Dataset Information — BreastCare AI"
        description="Verified details on the BUSI breast ultrasound dataset, preprocessing pipeline, and evaluation split."
      />

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          Dataset Information
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Verified dataset configuration inspected directly from this workspace
          and backend preprocessing pipeline.
        </p>
      </div>

      {/* Overview cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Dataset Name",
            value: "BUSI",
            sub: "Breast Ultrasound Images Dataset",
            icon: <Database className="size-5 text-brand-500" />,
          },
          {
            label: "Image Modality",
            value: "Breast Ultrasound",
            sub: "Not mammography / CBIS-DDSM",
            icon: <Microscope className="size-5 text-teal-600" />,
          },
          {
            label: "Classification Categories",
            value: "3 Classes",
            sub: "Normal · Benign · Malignant",
            icon: <Layers className="size-5 text-emerald-600" />,
          },
          {
            label: "Input Tensor Size",
            value: apiInfo
              ? `${apiInfo.input_size[0]} × ${apiInfo.input_size[1]} RGB`
              : "224 × 224 RGB",
            sub: "ImageNet normalized",
            icon: <FileImage className="size-5 text-amber-500" />,
          },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                {card.label}
              </span>
              {card.icon}
            </div>
            <p className="mt-2 text-lg font-bold text-gray-900 dark:text-white">
              {card.value}
            </p>
            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
              {card.sub}
            </p>
          </div>
        ))}
      </div>

      {/* Source & Local Workspace Inventory */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-theme-xs lg:col-span-6 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-2.5">
            <Database className="size-5 text-brand-500" />
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Dataset Source &amp; Workspace Contents
            </h2>
          </div>

          <dl className="space-y-3 text-sm">
            <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3.5 dark:border-gray-800 dark:bg-white/3">
              <dt className="text-xs font-semibold text-gray-500 uppercase dark:text-gray-400">
                Dataset Source
              </dt>
              <dd className="mt-1 text-gray-800 dark:text-gray-200">
                Al-Dhabyani W, Gomaa M, Khaled H, Fahmy A.{" "}
                <em>Dataset of breast ultrasound images</em> (BUSI, Data in
                Brief, 2020; Baheya Hospital, Cairo, Egypt).
              </dd>
            </div>

            <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3.5 dark:border-gray-800 dark:bg-white/3">
              <dt className="text-xs font-semibold text-gray-500 uppercase dark:text-gray-400">
                Local BUSI Folder (BUSI/BUSI/)
              </dt>
              <dd className="mt-1 text-gray-800 dark:text-gray-200">
                <strong>629 ultrasound images</strong> (420 benign, 209
                malignant; 0 normal) alongside{" "}
                <strong>629 segmentation masks</strong> in{" "}
                <code className="font-mono text-xs">labels/</code>. This is a
                partial copy of the full 780-image BUSI dataset.
              </dd>
            </div>

            <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3.5 dark:border-gray-800 dark:bg-white/3">
              <dt className="text-xs font-semibold text-gray-500 uppercase dark:text-gray-400">
                Local Evaluation Folder (test_images/)
              </dt>
              <dd className="mt-1 text-gray-800 dark:text-gray-200">
                <strong>{metrics?.n ?? 117} labelled PNG images</strong> across
                all 3 classes
                {metrics && (
                  <>
                    {" "}
                    (Normal: {metrics.class_counts.normal}, Benign:{" "}
                    {metrics.class_counts.benign}, Malignant:{" "}
                    {metrics.class_counts.malignant})
                  </>
                )}
                , accompanied by{" "}
                <code className="font-mono text-xs">_labels.csv</code>.
              </dd>
            </div>
          </dl>
        </div>

        <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-theme-xs lg:col-span-6 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="size-5 text-brand-500" />
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Preprocessing &amp; Training Details
            </h2>
          </div>

          <div className="space-y-3 text-sm">
            <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3.5 dark:border-gray-800 dark:bg-white/3">
              <p className="text-xs font-semibold text-gray-500 uppercase dark:text-gray-400">
                Verified Inference Preprocessing (app.py)
              </p>
              <ol className="mt-1.5 list-inside list-decimal space-y-1 text-xs text-gray-700 dark:text-gray-300">
                <li>Convert uploaded image to 3-channel RGB (PIL).</li>
                <li>Resize to 224 × 224 pixels.</li>
                <li>Convert pixel values to tensor in [0, 1].</li>
                <li>
                  Normalize channels with ImageNet statistics: mean{" "}
                  <code className="font-mono">[0.485, 0.456, 0.406]</code>, std{" "}
                  <code className="font-mono">[0.229, 0.224, 0.225]</code>.
                </li>
                <li>
                  Extract 2048-d ResNet50 <code className="font-mono">layer4</code>{" "}
                  GAP features and apply{" "}
                  <code className="font-mono">scaler.pkl</code> (StandardScaler)
                  before LR, RF, and XGBoost.
                </li>
              </ol>
            </div>

            <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3.5 dark:border-gray-800 dark:bg-white/3">
              <p className="text-xs font-semibold text-gray-500 uppercase dark:text-gray-400">
                Classification Categories
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(["normal", "benign", "malignant"] as const).map((c) => (
                  <span
                    key={c}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${CLASS_META[c].badgeBg} ${CLASS_META[c].badgeText}`}
                  >
                    <span className={`size-2 rounded-full ${CLASS_META[c].dot}`} />
                    {CLASS_META[c].label}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-blue-200/80 bg-blue-50/70 p-3.5 text-xs text-blue-900 dark:border-blue-500/25 dark:bg-blue-500/10 dark:text-blue-200">
              <Info className="mt-0.5 size-4 shrink-0 text-blue-600 dark:text-blue-400" />
              <span>
                <strong>Training &amp; Split Provenance:</strong> Model training
                was executed externally in Google Colab and the training script
                is not included in this repository. Exact train/validation/test
                split ratios, epoch count, and data augmentations are not
                recorded in the project files.
              </span>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
