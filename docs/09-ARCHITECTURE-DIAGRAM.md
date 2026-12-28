# 9. Architecture Diagram

## 9.1 System Architecture

![AcneScan system architecture diagram](diagrams/architecture.png)

AcneScan is structured as a **100% offline, single-process mobile application** located under `frontend/mobile/`, with zero backend services or cloud databases. Offline model training lives separately in `ml/` (ADR-001 and ADR-002 in section 9.3).

| Component | Responsibility |
|---|---|
| **Presentation & Navigation Layer** (`src/app/`) | Expo Router screens covering onboarding (`/` & `/register`), tabs (`Home`, `History`, `Tips`, `Dermatologists`), `/skin-type`, and the scan flow (`/capture`, `/analyzing`, `/result`, `/normal-result`, `/retake`). |
| **Local State & Theme** (`src/context/`, `src/theme/`) | `AppStateContext.tsx` holds `userName`, `skinType`, `scans[]`, and `pendingPhoto` in memory. `tokens.ts` centralizes colors, spacing, radii, and fonts. |
| **Camera & Media Layer** (`capture.tsx`, `VisionFaceCamera.tsx`) | Switches between `VisionFaceCamera` (with live ML face alignment in dev builds) and `expo-camera` (Expo Go), plus gallery picking (`expo-image-picker`) and EXIF normalization (`expo-image-manipulator`). |
| **On-Device Analysis Engine** (`src/analyzeSkin.ts`) | Computes the default face box (`65% × 72%`), runs luminance/contrast clarity gating, crops 5 facial regions to `160×160` RGB using `jpeg-js` + `base64-js`, and aggregates model probabilities. |
| **TFLite Runtime** (`assets/acne_model.tflite`) | Executes the bundled ~237 KB model synchronously via `react-native-fast-tflite` + `NitroModules` inside the mobile app process. |
| **Device Hardware** | Front/back camera, torch/flash, and photo library accessed via OS runtime permissions. |
| **External OS Apps** | Phone dialer (`tel:`) and Google Maps search opened via `Linking.openURL`. |
| **Offline ML Workspace** (`ml/`) | Build-time Python workspace for training, evaluating, and exporting `.tflite` artifacts (never ships inside the mobile runtime). |

## 9.2 Machine Learning Pipeline

![AcneScan machine learning pipeline diagram](diagrams/ml-pipeline.png)

The pipeline splits cleanly into two phases:

- **Phase A (Offline, `ml/`):** Dataset preparation, 5-region crop extraction (`160×160` RGB), model training/evaluation against a baseline, and export to `acne_model.tflite` (~237 KB).
- **Phase B (On-device runtime, `frontend/mobile/src/analyzeSkin.ts`):** Photo capture/pick → EXIF orientation normalization → centered face box (`65% × 72%`) → luminance/contrast clarity gate → 5 regional crops (`160×160` Float32 RGB in `0..255`) → `model.runSync()` per region → equal-weighted average → verdict + scribble region overlays.

Exact crop fractions and fallback rules are detailed in section 6.9 ([`06-MODULES-OF-THE-SYSTEM.md`](06-MODULES-OF-THE-SYSTEM.md)).

## 9.3 Key Design Decisions (ADRs)

Each Architecture Decision Record documents the **decision**, **reasoning**, and **trade-off accepted**.

### ADR-001: Offline mobile-only architecture (no backend server)
**Decision:** Run all application logic, state management, and ML screening directly inside the Expo mobile app with no backend API or cloud database.
**Why:** Facial skin photos are sensitive personal data. Avoiding uploads eliminates server-side privacy liability, keeps operating cost at Rs. 0, and ensures scanning works reliably without internet connectivity.
**Trade-off accepted:** No cross-device sync, no real multi-user authentication, and no remote model hot-swapping without shipping an app update.

### ADR-002: Bundled in-process TFLite model over remote inference API
**Decision:** Bundle `acne_model.tflite` (~237 KB) inside `frontend/mobile/assets/` (via `metro.config.js` adding `.tflite` to `assetExts`) and run real-time synchronous inference via `react-native-fast-tflite` + `NitroModules`.
**Why:** A ~237 KB model executes rapidly on modern smartphone CPUs with zero network latency, zero hosting cost, and full offline privacy.
**Trade-off accepted:** Requires native linking (`NitroModules`), meaning standard Expo Go cannot execute the real model and relies on a documented preview fallback.

### ADR-003: Five-region facial crop aggregation over single whole-face inference
**Decision:** Split the face box into five standardized regions (`forehead`, `left cheek`, `right cheek`, `nose`, `chin`), classify each at `160×160`, and average class probabilities equally (`acneScore = avg(whiteheads) + avg(blackheads)`).
**Why:** Whole-face downscaling blurs tiny pores and comedones. Five targeted patches preserve local skin texture *and* let the Result screen tell users **where** patterns were detected via `SkinScribbleOverlay`.
**Trade-off accepted:** Runs 5 sequential inferences per scan and relies on centered alignment; off-center gallery images can reduce accuracy until live ML face-box coordinates are wired into `analyzeSkin()`.

### ADR-004: Dual camera & runtime fallback (`NitroModules` gate)
**Decision:** Check `TurboModuleRegistry.get('NitroModules') != null` at runtime to select `VisionFaceCamera` + real TFLite in dev/release builds, and `expo-camera` + preview fallback (`Normal`, `92%`) in Expo Go.
**Why:** Allows fast UI iteration and easy capstone preview on Expo Go while preserving full ML accuracy and live head-angle face alignment in native builds.
**Trade-off accepted:** Slightly more conditional code inside `capture.tsx` and `analyzing.tsx`; evaluators must use a dev build/APK to test real AI classification.

### ADR-005: In-memory React Context over Redux or SQLite in v1.0
**Decision:** Store `userName`, `skinType`, `scans[]`, and `pendingPhoto` in `AppStateContext` (React Context).
**Why:** Keeps dependencies minimal and code easy to audit for four tiny state fields during initial prototyping.
**Trade-off accepted:** History and preferences reset when the app restarts (migrating to `expo-sqlite` is documented in section 11.1 and section 14.5).

### ADR-006: Mandatory EXIF normalization and luminance clarity gate before inference
**Decision:** Re-encode every image to upright JPEG and reject images with `mean < 12`, `mean > 250`, or `stdDev < 2.5` via `checkFaceClarity()` before calling TFLite.
**Why:** Unrotated EXIF metadata causes crops to hit the wrong facial area, and pitch-black or covered-lens photos otherwise produce arbitrary confident-looking predictions.
**Trade-off accepted:** Adds a small preprocessing step per scan and may reject unusually dark rooms (intentionally nudging users to Retake with better lighting).
