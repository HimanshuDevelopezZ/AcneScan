# 6. Modules of the System

## 6.1 Module Overview

AcneScan is organized into nine cohesive client-side modules inside `frontend/mobile/src/` plus the offline ML workspace in `ml/`.

| ID | Module | Primary Files | Responsibility |
|---|---|---|---|
| M1 | Onboarding & Local Profile | `src/app/index.tsx`, `src/app/register.tsx` | Guest entry and local Login / Register form validation |
| M2 | Home Dashboard | `src/app/(tabs)/index.tsx` | Time-aware greeting, quick scan launch, last scan preview, skin-type shortcut, daily tip |
| M3 | Guided Face Capture | `src/app/capture.tsx`, `src/components/VisionFaceCamera.tsx` | Camera preview, live ML alignment (dev build), flip/torch controls, gallery picker |
| M4 | Analysis Orchestrator | `src/app/analyzing.tsx` | EXIF normalization, clarity gate, `NitroModules` check, inference call, result routing |
| M5 | Results & Retake Guidance | `src/app/result.tsx`, `src/app/normal-result.tsx`, `src/app/retake.tsx`, `src/components/SkinScribbleOverlay.tsx` | Verdict display, confidence meter, region overlays, lighting retake flow |
| M6 | Scan History | `src/app/(tabs)/history.tsx` | Local scan listing, tap-to-reopen, entry deletion, empty state |
| M7 | Skin Type & Skincare Tips | `src/app/skin-type.tsx`, `src/app/(tabs)/tips.tsx` | Five-option skin-type selector and brand-neutral tailored care habits |
| M8 | Dermatologist Directory | `src/app/(tabs)/dermatologists.tsx` | Sample clinic cards with native Call (`tel:`) and Google Maps (`Linking.openURL`) |
| M9 | Shared State, Theme & UI | `src/context/AppStateContext.tsx`, `src/theme/tokens.ts`, `src/components/*`, `src/hooks/useInitialSkeleton.ts` | In-memory state, Dusty Mauve design tokens, reusable UI primitives, skeleton loader |
| M10 | On-Device ML Module | `src/analyzeSkin.ts`, `assets/acne_model.tflite`, `ml/` | Face box calculation, clarity check, 5-region cropping, TFLite inference & aggregation |

## 6.2 Communication Conventions (No HTTP API)

AcneScan does **not** expose or consume a backend HTTP REST API. All modules communicate strictly on-device through three mechanisms:

1. **Expo Router navigation & route parameters** (`router.push` / `router.replace`) passing lightweight strings (`uri`, `label`, `confidence`, `regions`).
2. **React Context (`AppStateContext`)** sharing `userName`, `skinType`, `scans`, and `pendingPhoto` across screens without prop drilling.
3. **Typed TypeScript module calls** (`getDefaultFaceBox`, `checkFaceClarity`, `analyzeSkin`, `Linking.openURL`).

A machine-readable summary of these internal contracts is documented in [`openapi.yaml`](openapi.yaml) (which explicitly notes that no HTTP server exists).

## 6.3 M1 — Onboarding & Local Profile

- **Purpose:** Let users either enter directly as a guest or supply a name/email locally to personalize greetings.
- **Users:** Guest, Named Local User.
- **State used:** `setUserName`.
- **Validation:**
  - Login (`/`): requires non-empty email and password; derives display name from the prefix before `@`.
  - Register (`/register`): requires non-empty name, email, and password with **at least 8 characters**; uses the first word of `name`.
  - Guest button: sets `userName` to `'Alex'` and navigates straight to `/(tabs)`.

## 6.4 M2 — Home Dashboard

- **Purpose:** Central hub after onboarding displaying the brand wordmark (`logo-wordmark.png`), greeting, Quick Scan CTA (`logo-mark.png`), latest scan summary, skin-type shortcut, tip of the day, and privacy/disclaimer notices.
- **Key logic:** `getGreeting()` returns *Good morning* (< 12:00), *Good afternoon* (< 17:00), or *Good evening*. Tapping the last scan routes to `/normal-result` (if `Normal`) or `/result` with region parameters.

## 6.5 M3 — Guided Face Capture

- **Purpose:** Acquire a well-lit front-facing image via live camera or gallery picker.
- **Runtime branching:**
  - Checks `TurboModuleRegistry.get('NitroModules') != null`.
  - **Development / release build:** renders `VisionFaceCamera` (`react-native-vision-camera` + `react-native-vision-camera-face-detector`). `isFaceAlignedInOval()` checks:
    - Face center `cx ∈ [0.25, 0.75]` and `cy ∈ [0.20, 0.80]`
    - Relative face width `sizeRatio >= 0.18`
    - Head angles `|yawAngle| < 25°` and `|pitchAngle| < 25°`
  - **Expo Go:** renders `CameraView` (`expo-camera`) with the breathing oval visual guide only.
- **Controls:** Front/back flip (disables torch when returning to front), torch toggle (switches to back camera when enabled), shutter button (disabled until permission granted), and gallery import (`expo-image-picker`).

## 6.6 M4 — Analysis Orchestrator & M5 — Results / Retake

- **Purpose:** Orchestrate orientation normalization, clarity check, runtime inference, state saving, and screen routing.
- **Pipeline in `src/app/analyzing.tsx`:**
  1. Re-encode photo with `ImageManipulator.manipulateAsync(uri, [], { format: JPEG, compress: 0.95 })` to normalize EXIF orientation.
  2. Call `getDefaultFaceBox(width, height)` and `checkFaceClarity(targetUri, box)`. If `!clarity.clear`, replace route with `/retake`.
  3. If `NitroModules` is present, dynamically import `react-native-fast-tflite`, load `assets/acne_model.tflite`, and invoke `analyzeSkin(model, targetUri, box)`.
  4. Map `SkinResult` to a `ScanRecord` (clamping confidence to `50%–99%`), prepend it via `addScan()`, and route to `/normal-result` or `/result`.
  5. If `NitroModules` is unavailable (Expo Go), record a preview `Normal` (`92%`) entry and open `/normal-result`.
- **Region highlighting (`result.tsx` + `SkinScribbleOverlay.tsx`):** Any region whose top label is not `'normal'` is highlighted. If none individually topped `'normal'` despite `acneScore >= 0.5`, the 2 regions with the highest combined `(whiteheads + blackheads)` probability are highlighted as a fallback.

## 6.7 M6 — Scan History & M7 — Skin Type / Tips

- **Scan History (`/(tabs)/history`):** Lists `scans[]` in reverse chronological order with count badge, thumbnail/placeholder, status pill, date, tap-to-reopen, trash delete button (`deleteScan(id)`), and empty-state CTA when `scans.length === 0`.
- **Skin Type (`/skin-type`):** Radio selector for `Oily`, `Dry`, `Combination`, `Normal`, and `Sensitive`. Saving calls `setSkinType(selected)` and pops back.
- **Skincare Tips (`/(tabs)/tips`):** Displays Daily Routine, Do's and Don'ts, Lifestyle, and *When to See a Dermatologist* guidance tailored to `skinType`, with an editable chip linking back to `/skin-type`.

## 6.8 M8 — Dermatologist Directory

- **Purpose:** Demonstrate one-tap escalation from screening to in-person care.
- **Implementation:** Renders static sample clinic entries (`CLINICS` array in `src/app/(tabs)/dermatologists.tsx`).
- **External actions:**
  - **Call:** `Linking.openURL('tel:...')` opens the device dialer.
  - **Map:** `Linking.openURL('https://www.google.com/maps/search/?api=1&query=...')` opens Google Maps search.

## 6.9 M10 — On-Device Machine Learning Module (`analyzeSkin.ts` & `ml/`)

### 6.9.1 Runtime Preprocessing & Inference Contract (Verified from Code)

| Parameter | Exact Value in `frontend/mobile/src/analyzeSkin.ts` |
|---|---|
| Bundled model path | `frontend/mobile/assets/acne_model.tflite` (~237 KB) |
| Class labels (`LABELS`) | `['normal', 'whiteheads', 'blackheads']` |
| Input tensor | `160 × 160 × 3` `Float32Array` RGB pixel values kept in `0..255` |
| Default face box | Centered `65%` width × `72%` height of normalized photo |
| Clarity gate (`checkFaceClarity`) | `160×160` luminance (`0.299R + 0.587G + 0.114B`): rejects if `mean < 12`, `mean > 250`, or `stdDev < 2.5` |
| Aggregation rule | Equal average across all 5 regions; `acneScore = sum[1] + sum[2]`; `>= 0.5` → `'non-inflammatory acne'` (`whiteheads` if `sum[1] > sum[2]`, else `blackheads`), else `'clear'` |
| Displayed confidence | Clamped integer `50..99%` (`(1 - acneScore) * 100` for Normal; `acneScore * 100` for acne) |

**Exact 5 regional crop fractions `(x0, y0, x1, y1)` of the face box:**

| Region | `x0` | `y0` | `x1` | `y1` |
|---|--:|--:|--:|--:|
| `forehead` | `0.28` | `0.06` | `0.72` | `0.30` |
| `left cheek` | `0.12` | `0.42` | `0.46` | `0.74` |
| `right cheek` | `0.54` | `0.42` | `0.88` | `0.74` |
| `nose` | `0.36` | `0.32` | `0.64` | `0.64` |
| `chin` | `0.28` | `0.68` | `0.72` | `0.94` |

### 6.9.2 Example Internal Input / Output

**Input to `analyzeSkin(model, photoUri, box)`:**

```json
{
  "photoUri": "file:///data/user/0/com.himsdevelops.AcneScan/cache/ImageManipulator/normalized.jpg",
  "box": { "x": 190, "y": 210, "width": 702, "height": 1036 }
}
```

**Output (`SkinResult` — illustrative structure matching code types):**

```json
{
  "verdict": "non-inflammatory acne",
  "type": "blackheads",
  "acneScore": 0.68,
  "regions": [
    { "name": "forehead", "label": "blackheads", "probs": [0.18, 0.22, 0.60] },
    { "name": "left cheek", "label": "normal", "probs": [0.62, 0.16, 0.22] },
    { "name": "right cheek", "label": "normal", "probs": [0.58, 0.18, 0.24] },
    { "name": "nose", "label": "blackheads", "probs": [0.12, 0.20, 0.68] },
    { "name": "chin", "label": "normal", "probs": [0.54, 0.20, 0.26] }
  ]
}
```

### 6.9.3 Dataset, Model Choice, Training & Evaluation (`ml/`)

> **Action required:** Populate the items below once the offline training script/notebook and metrics are added to `ml/`. No metrics are fabricated here.

| Item | Status / Details |
|---|---|
| **Dataset name, source & licence** | Acne image dataset for this academic project, supplied as two sets: normal and non inflammatory acne
| **Class balance & preprocessing** | Target classes: normal, whiteheads, blackheads. Planned steps: split by original photo, crop skin patches, then augment the training data (flips, small rotations, brightness changes)   |
| **Model architecture & justification** | **Verified from `TFL3` flatbuffer (`ml/models/acne_model.tflite`, 236,980 bytes / ~231.4 KB):** lightweight depthwise-separable CNN (`rescaling` → 1× `conv2d` + 4× `separable_conv2d` blocks, each with `batch_normalization` and `Relu6`, 3× `max_pooling2d`, `global_average_pooling2d`, and 3-class `probs` output head). Built-in `rescaling` keeps preprocessing simple (`0..255` RGB), and separable convolutions keep the model small enough (~231 KB) for instant offline mobile inference. |
| **Training split & hyperparameters** | [TO BE PROVIDED — train/val/test split, seed, optimizer, learning rate, epochs, batch size] |
| **Evaluation vs. simple baseline** | [TO BE PROVIDED — precision, recall, macro-F1, confusion matrix, baseline comparison] |
| **Error analysis** | [TO BE PROVIDED — lighting, skin-tone, and whitehead-vs-blackhead failure modes] |
| **Reproducibility** | Trained artifact stored at `ml/models/acne_model.tflite` (identical runtime copy at `frontend/mobile/assets/acne_model.tflite`). Original training script/notebook and pinned `ml/requirements.txt` versions can be added when available. |
