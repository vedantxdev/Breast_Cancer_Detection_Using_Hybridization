# Design System Master File — BreastCare AI (Revised Foundation)

> **LOGIC:** When building or refining any page in BreastCare AI, first check `design-system/breastcare-ai/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> Otherwise, strictly follow this Master file.

---

**Project:** BreastCare AI — Clinical Breast Ultrasound Analytics Platform
**Revision:** v2.0 (Revised Master Design Foundation — 2026-12-19)
**Category:** Human-Crafted Clinical Research SaaS / Medical Imaging Software
**Design Dials:** Variance `3/10` (Centered / Minimal) | Motion `4/10` (Refined Tactile Micro-interactions) | Density `5/10` (Spacious & Clear Hierarchy)
**Style Foundation:** Calm Swiss Clinical Grid + Tactile Precision Controls + Selective Liquid Glass
**Stack:** React 19, TypeScript, Vite, Tailwind CSS 4, TailAdmin UI Primitives, Motion (`motion/react`), ApexCharts, Lucide Icons
**Backend & Persistence:** FastAPI (`app.py`) + Local SQLite (`history.db`) — *never modify ML pipeline or add Supabase/Firebase*

---

## 1. Core Design Direction

BreastCare AI must feel like **human-crafted, trustworthy medical imaging software** — clean, spacious, visually consistent across every route, and responsive with refined tactile feedback.

### Principles
- **Spacious clarity over metric clutter:** Generous breathing room (`24px` section gaps, `20–24px` card padding) and strict information hierarchy.
- **Tactile precision:** Controls respond immediately with crisp, restrained motion (`150–240ms`), never sluggish and never theatrical.
- **Honest clinical data:** Every number, chart, status badge, and progress state comes from live FastAPI endpoints (`/api/stats`, `/api/metrics`, `/api/history`, `/api/predict`, `/api/info`). When data is absent, render calm, actionable empty states.

### Strictly Avoid
- Overcrowded dashboards or more than four primary statistic cards.
- Promotional cards, duplicate quick-action widgets, or decorative charts.
- Excessive gradients, neon glows, glowing borders, or AI purple/pink tropes.
- Full-app glassmorphism or translucent main content cards.
- Continuous looping glows, bouncing animations, or exaggerated scaling.

---

## 2. Information Architecture & Navigation (Unchanged)

### Permanent Sidebar (Exactly 7 Items — Fixed Order)
1. **Dashboard** (`/`)
2. **New Analysis** (`/new-analysis`)
3. **Prediction History** (`/history`)
4. **Model Comparison** (`/model-comparison`)
5. **Explainability** (`/explainability`)
6. **Performance Analytics** (`/performance`)
7. **Settings** (`/settings`)

### Contextual & Excluded Pages
- **Results (`/results`, `/results/:id`)**: Contextual page reached from New Analysis, Dashboard Recent Analyses, Prediction History, or Header Activity dropdown. **Never** a permanent sidebar item.
- **Dataset Information**: **Excluded** — do not create or link to a Dataset Information page.

---

## 3. Revised Dashboard Layout Architecture

The Dashboard (`/`) follows a **spacious, 5-block vertical hierarchy** with zero clutter:

1. **Compact Welcome Header**:
   - Page title (`BreastCare AI Dashboard`) + concise 1-line clinical subtitle.
   - Single primary CTA button: **New Analysis** (with subtle directional arrow/scan micro-interaction). No duplicate quick-action strips.
2. **Essential Statistics Row (Max 4 Solid Cards)**:
   - `1` Total Analyses · `2` Normal Predictions · `3` Benign Predictions · `4` Malignant Predictions.
   - Clean 4-column desktop grid (`grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5`), solid surfaces, `tabular-nums`, concise percentage subtitle. No secondary KPI strip stacked underneath.
3. **Model Performance Section (1 Section)**:
   - Single clean card backed by real `/api/metrics` (Accuracy / Macro F1 / ROC-AUC toggle across CNN, LR, RF, XGB, Ensemble) with honest caveat footer and link to full Model Comparison.
   - If `/api/metrics` is unavailable, show a clean empty state explaining `python evaluate.py`.
4. **Recent Analysis Section (1 Section)**:
   - Single TailAdmin-styled table backed by `/api/history` (latest 6–8 items: ID, Filename, Predicted Class, Model, Date, Status, View Details) with minimal class filter and "View All" link to Prediction History.
   - If no analyses exist, show a calm empty state with a single button to start an analysis.
5. **Compact System Status Section (1 Compact Bar/Card)**:
   - Single-row compact clinical status footer/card backed by `/api/info` + `/api/stats`: Backend status (`Online`/`Offline`), Active Models (`5 loaded`), Device (`CPU`), Avg. Processing Time, and Uncertainty Threshold (`70%`).

---

## 4. Colour & Typography (Preserved Clinical Identity)

> Preserved from v1.0 after verifying WCAG AA ≥ 4.5:1 text contrast and ≥ 3:1 UI boundary contrast in both light and dark modes.

### 4.1 Light Theme (`:root`)

| Role | Hex / Value | CSS Variable | Usage |
|---|---|---|---|
| Canvas Background | `#F7F6F2` | `--color-bg` | Warm off-white page canvas |
| Card Surface | `#FFFFFF` | `--color-surface` | Solid KPI cards, tables, charts |
| Subtle Surface | `#F1F0EB` | `--color-surface-subtle` | Table headers, input fills, inner wells |
| Primary (Clinical Navy) | `#0F2942` | `--color-primary` | Primary buttons, brand mark, high emphasis |
| Primary Hover | `#183B5E` | `--color-primary-hover` | Primary hover fill |
| On Primary | `#FFFFFF` | `--color-on-primary` | Ink on primary navy (14.7:1) |
| Accent (Muted Teal) | `#0E7C7B` | `--color-accent` | Active nav, secondary/toggle accent, focus rings |
| Accent Hover | `#0B6665` | `--color-accent-hover` | Muted teal hover fill |
| Accent Soft | `#E6F4F3` | `--color-accent-soft` | Active sidebar pill, benign soft tint |
| On Accent | `#FFFFFF` | `--color-on-accent` | Ink on muted teal (5.1:1) |
| Coral (Clinical Alert) | `#C94A38` | `--color-coral` | Malignant indicator, destructive actions |
| Coral Hover | `#B03B2A` | `--color-coral-hover` | Destructive button hover |
| Coral Soft | `#FDF0EE` | `--color-coral-soft` | Subtle coral badge/error surface |
| Text Primary | `#0F1F33` | `--color-fg` | Headings & KPI values (16:1) |
| Text Secondary | `#475569` | `--color-fg-secondary` | Descriptions, body text (7.5:1) |
| Text Muted | `#64748B` | `--color-fg-muted` | Timestamps, axis labels, placeholders (4.7:1) |
| Border | `#E2E5E9` | `--color-border` | Card borders, table dividers |
| Border Strong | `#CBD2D9` | `--color-border-strong` | Input borders, outline button borders |
| Focus Ring | `rgba(14, 124, 123, 0.30)` | `--color-ring` | Visible `focus-visible` ring |

### 4.2 Dark Theme (`.dark`)

| Role | Hex / Value | CSS Variable | Usage |
|---|---|---|---|
| Canvas Background | `#0B131E` | `--color-bg` | Deep obsidian-navy canvas |
| Card Surface | `#111C2B` | `--color-surface` | Solid dark cards, tables, charts |
| Subtle Surface | `#172538` | `--color-surface-subtle` | Table headers, inner wells, inputs |
| Primary | `#2AA6A4` | `--color-primary` | Primary CTA in dark mode |
| Primary Hover | `#35BDBB` | `--color-primary-hover` | Primary hover in dark mode |
| On Primary | `#071521` | `--color-on-primary` | Dark ink on teal (7.0:1) |
| Accent (Muted Teal) | `#2AA6A4` | `--color-accent` | Active nav, toggles, progress |
| Accent Soft | `rgba(42, 166, 164, 0.14)` | `--color-accent-soft` | Active sidebar pill in dark mode |
| Coral (Clinical Alert) | `#E86B58` | `--color-coral` | Malignant / destructive emphasis |
| Coral Hover | `#F07D6C` | `--color-coral-hover` | Destructive hover in dark mode |
| Coral Soft | `rgba(232, 107, 88, 0.15)` | `--color-coral-soft` | Dark coral badge/error surface |
| Text Primary | `#F1F5F9` | `--color-fg` | Headings & KPI values (15:1) |
| Text Secondary | `#94A3B8` | `--color-fg-secondary` | Descriptions & body text (6.8:1) |
| Text Muted | `#7E91A8` | `--color-fg-muted` | Timestamps, axis ticks (5.1:1) |
| Border | `#1E2E42` | `--color-border` | Visible dark borders & dividers |
| Border Strong | `#2D415A` | `--color-border-strong` | Input & outline button borders |
| Focus Ring | `rgba(42, 166, 164, 0.36)` | `--color-ring` | Visible `focus-visible` ring |

### 4.3 Clinical Semantic Tokens *(Never Colour Alone — Always Paired with Label/Icon)*
- **Normal:** `#2563EB` (`#EFF6FF` / `#1D4ED8` light; `rgba(59,130,246,0.16)` / `#93C5FD` dark)
- **Benign:** `#0E7C7B` (`#E6F4F3` / `#0B5F5E` light; `rgba(42,166,164,0.16)` / `#5EEAD4` dark)
- **Malignant:** `#C94A38` (`#FDF0EE` / `#A83222` light; `rgba(232,107,88,0.16)` / `#FCA5A5` dark)
- **Uncertain (`<70%`):** `#D97706` (`#FEF3C7` / `#92400E` light; `rgba(245,158,11,0.16)` / `#FCD34D` dark)
- **SHAP:** Positive `#0E7C7B` (dark `#2AA6A4`) · Negative `#C94A38` (dark `#E86B58`) · Neutral `#94A3B8`

### 4.4 Typography & Spacing Scale
- **Headings:** `Manrope` (`500, 600, 700, 800`), tight tracking (`-0.02em`), `line-height: 1.25`.
- **Body & UI:** `DM Sans` (`400, 500, 600, 700`), `14px/21px` body, `13px/18px` labels/cells, `12px/16px` captions, `11px` uppercase overlines.
- **Numeric / IDs / Timings:** Monospace + `font-variant-numeric: tabular-nums`.
- **Spacing Rhythm (Spacious 4/8px scale):** `4px`, `8px`, `12px`, `16px`, `20px`, `24px`, `32px`. Card padding `20–24px`, section vertical gap `24px`, grid gutter `20px`.
- **Radii:** `8px` badges/small controls · `10px` buttons/inputs · `12px` sidebar items/inner wells · `16px` cards/modals/glass panels.

---

## 5. Button Design System (High Priority)

> Inspired by modern tactile SaaS button interactions: crisp physical feedback, zero layout shift during async states, subtle directional icon choreography, and zero gimmicky glows or bounces.

### 5.1 Button Variants

| Variant | Light Styling | Dark Styling | Use Case |
|---|---|---|---|
| **Primary** | Fill `#0F2942`, text `#FFFFFF`, subtle `--shadow-xs` | Fill `#2AA6A4`, text `#071521`, subtle `--shadow-xs` | Main CTA (`Start Analysis`, `New Analysis`, `Save`) |
| **Secondary** | Fill `#E6F4F3`, text `#0B5F5E`, border `transparent` | Fill `rgba(42,166,164,0.15)`, text `#5EEAD4`, border `rgba(42,166,164,0.25)` | High-value supporting action (`View Grad-CAM Heatmap`) |
| **Outline** | Fill `#FFFFFF`, text `#0F1F33`, border `1px solid #CBD2D9` | Fill `#111C2B`, text `#F1F5F9`, border `1px solid #2D415A` | Neutral actions (`See All`, `Clear Selection`, `Export`, `Cancel`) |
| **Icon** | Square `36px` (`sm`) or `40px` (`md`), `10px` radius, outline or ghost surface | Same dimensions, dark border/hover surface | Toolbar actions (Sidebar toggle, Refresh, Theme, Notifications, Zoom) |
| **Destructive** | Fill `#C94A38`, text `#FFFFFF` (or subtle ghost-coral for row delete icon) | Fill `#E86B58`, text `#0B131E` (or ghost-coral text `#FCA5A5`) | Deleting history records, destructive confirmations |
| **Toggle Control** | Pill track (`44×24px`) or segmented glass pill with sliding `layoutId` thumb | Dark track `#1E2E42`, active thumb `#2AA6A4` | Settings switches, theme selector, metric/range filters |

### 5.2 Complete 7-State Specification

| State | Visual & Motion Behaviour | Implementation Rule |
|---|---|---|
| **1. Default** | Clean resting fill/border, `cursor-pointer`, `10px` radius, balanced icon+label gap (`8px`). | GPU-ready `transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]`. |
| **2. Hover** | Subtle lift (`translateY(-1px)`), deepened fill (`--color-primary-hover` / `--color-accent-hover`), shadow steps `--shadow-xs → --shadow-sm`, directional icon shift (see §5.3). | Never scale up or shift surrounding layout bounds. |
| **3. Focus** | Clear `2px` offset ring (`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2`). | Keyboard-only (`focus-visible`), never suppressed. |
| **4. Pressed** | Crisp tactile depression: `scale(0.98)` + `translateY(0)` over `90ms` ease-out, shadow flattens. | Immediate physical confirmation via CSS `active:scale-[0.98]` or `whileTap={{ scale: 0.98 }}`. |
| **5. Loading** | Label/icon crossfade to `opacity-0` while staying in DOM (`invisible`) so **exact width & height never change**; centered spinner (`16px`, `1.75px` stroke) fades in (`150ms`). | `disabled` + `aria-busy="true"` + `aria-live="polite"`. Zero layout shift guaranteed. |
| **6. Success** | Smooth `180ms` crossfade from spinner to crisp checkmark icon (`scale 0.85 → 1`, `opacity 0 → 1`, no bounce) + muted teal confirmation tint for `1200–1600ms`, then gently returns to Default. | Optional `status="success"` prop; respects `prefers-reduced-motion` (instant swap). |
| **7. Disabled** | `opacity-45`, muted surface/border, `cursor-not-allowed`, `pointer-events-none`, no hover lift or press scale. | Native `disabled` attribute on `<button>`. |

### 5.3 Contextual Icon Micro-Animations Inside Buttons
- **Arrow / Navigation Buttons** (`See All`, `View Details`, `Open Result`): Trailing arrow shifts smoothly `translateX(3px)` on hover (`180ms`, `--ease-fluid`), returns cleanly on leave.
- **Upload / Action Buttons** (`Upload Ultrasound`, `Start Analysis`): Upload/scan icon performs a gentle `translateY(-2px)` lift on hover (`180ms`), signalling readiness without looping.
- **Refresh / Sync Icon Button**: Rotates smoothly (`animate-spin`) *only* while `loadingData` is genuinely true.
- **Destructive Row Actions**: Muted grey at rest, transitions to coral tint (`--color-coral-soft` / `--color-coral`) on hover/focus.

---

## 6. Micro-Interaction Guidelines (`motion/react` & GPU-Only Properties)

> **Shared Motion Tokens:**
> - Easing: `--ease-fluid: cubic-bezier(0.22, 1, 0.36, 1)`
> - Exit duration is always slightly faster than enter (`150–180ms` exit vs `200–240ms` enter).
> - Animate **`transform`** and **`opacity`** only. Wrap app root in `<MotionConfig reducedMotion="user">`.

| Surface / Control | Enter / Active Motion | Exit / Idle Motion | Rules & Guardrails |
|---|---|---|---|
| **Light / Dark Theme Toggle** | Icon swaps with `180ms` crossfade + subtle `rotate(-25deg → 0)` & `scale(0.85 → 1)`. | Previous icon fades out `rotate(0 → 25deg)` in `140ms`. | Single click updates `ThemeProvider` (`light`/`dark`/`auto`); no full-page flash. |
| **Sidebar Active Indicator** | Shared `layoutId="sidebar-active-pill"` slides smoothly between the 7 nav items (`spring: stiffness 420, damping 36`). | Active text/icon transitions to muted teal (`150ms`). | Never shifts item height; tooltip shown when sidebar is collapsed to icon mode. |
| **Tabs & Segmented Controls** | Shared `layoutId` active pill glides across options (`stiffness 440, damping 36`); panel body crossfades (`opacity 0→1`, `y: 6→0`, `200ms`). | Previous panel exits (`opacity 1→0`, `140ms`) with `AnimatePresence mode="wait"`. | Tab bar uses `.glass` container; keyboard `ArrowLeft`/`ArrowRight` + `aria-selected`. |
| **Dropdown Menus** | Opens from trigger anchor (`opacity 0→1`, `y: -6→0`, `scale 0.98→1`, `190ms`). | Closes (`opacity 1→0`, `y: 0→-4`, `140ms`). | `.glass-strong` surface; closes on outside click or `Escape`; trigger exposes `aria-expanded` & `aria-haspopup`. |
| **Modal Windows** | Backdrop scrim fades (`180ms`); `.glass-strong` panel enters (`opacity 0→1`, `y: 10→0`, `scale 0.98→1`, `220ms`). | Panel exits (`y: 0→6`, `opacity 1→0`, `160ms`); scrim fades out. | Traps keyboard `Tab` focus inside modal; restores focus to trigger element on close. |
| **File Upload Area** | Drag-over highlights border to muted teal (`--color-accent`) with soft teal wash + upload icon lifts `-2px`; staged preview fades in (`240ms`). | Clear/Replace crossfades cleanly (`180ms`). | Supports both drag-and-drop AND keyboard (`Enter`/`Space` + browse button); inline `role="alert"` validation. |
| **Analysis Progress Indicator** | Honest indeterminate horizontal slide bar (`1.4s` smooth ease-in-out) with `aria-busy="true"` while `/api/predict` runs. | Snaps smoothly to completed solid teal/emerald (`300ms`) or coral on error. | **Never fabricate percentage progress.** Display real server `timings_ms` once returned. |
| **Toast Notifications** | Enters bottom-right (`opacity 0→1`, `y: 12→0`, `220ms`) with `.glass-strong` surface + semantic icon + dismiss button. | Auto-dismisses after `4s` (`opacity 1→0`, `y: 0→8`, `160ms`); pauses timer on hover/focus. | Non-critical feedback only (`Analysis saved`, `Record deleted`, `Settings updated`); `role="status"` / `aria-live="polite"`. |
| **Interactive Charts** | ApexCharts single-play smooth entry (`400ms`), smooth series update on filter toggle, theme-synced tooltips. | No continuous idle or looping chart animations. | Paired with legends and numeric summaries; zero decorative charts. |

---

## 7. Liquid Glass Usage Rules (Selective Only)

- **Glass Permitted ONLY On:**
  1. Sticky top header (`.glass-bar`)
  2. Dropdown menus & modal dialogs (`.glass-strong`)
  3. Floating image controls over ultrasound scans (`.glass-dark`)
  4. Segmented tab bars & Grad-CAM mode switchers (`.glass`)
  5. Analysis progress container & sidebar status badge (`.glass`)
- **Solid Surfaces Mandatory On:** All KPI cards, data tables, chart containers, Settings panels, and main page surfaces (`#FFFFFF` light / `#111C2B` dark, `1px solid var(--color-border)`).
- **Performance & Fallback:** `blur(18px)` desktop, `blur(12px)` under `768px`, and solid `rgba(255,255,255,0.97)` / `rgba(17,28,43,0.97)` via `@supports not (backdrop-filter: blur(1px))`.

---

## 8. Accessibility, Performance & Pre-Delivery Checklist

- [ ] **Keyboard & Focus:** Every button, tab, dropdown, uploader, and modal is keyboard operable; `focus-visible:ring-2` visible in both themes; `scroll-padding-top: 80px` prevents sticky header from obscuring `:focus`.
- [ ] **ARIA Semantics:** Decorative Lucide icons beside text carry `aria-hidden="true"`; icon-only buttons have descriptive `aria-label`; dropdown triggers declare `aria-expanded` / `aria-haspopup`; modals trap and restore focus.
- [ ] **Contrast Parity:** Verified ≥ 4.5:1 text contrast and ≥ 3:1 border/icon contrast independently in both light and dark modes.
- [ ] **Zero Layout Shift:** Loading buttons preserve exact width/height; skeletons/placeholders reserve space; hover states never scale-shift neighbours.
- [ ] **Reduced Motion:** `<MotionConfig reducedMotion="user">` + CSS `@media (prefers-reduced-motion: reduce)` disables non-essential motion immediately.
- [ ] **Honest States:** Zero fake progress percentages, zero fabricated metrics, meaningful empty states when data is absent.
- [ ] **Responsive Verification:** Tested cleanly at `375px`, `768px`, `1024px`, and `1440px` with zero horizontal page scroll and touch-friendly hit targets.
