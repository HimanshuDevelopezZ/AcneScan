# 2. Project Definition

## 2.1 Problem Statement

Users seeking quick feedback on common non-inflammatory acne (whiteheads and blackheads) face a trade-off between **privacy**, **accessibility**, and **trust**:

- Cloud-based skin scanners require uploading high-resolution facial photographs to third-party servers, raising data privacy and consent concerns.
- Poorly lit or blurry photos frequently produce misleading outputs when apps skip basic image-quality checks prior to inference.
- Many consumer skincare apps emphasize sponsored products rather than calm, neutral habits and timely escalation to a qualified dermatologist.

There is a clear need for a lightweight, offline-capable mobile application that keeps facial images strictly on the user's device, gates inference behind lighting/clarity checks, explains *which* facial regions triggered a flag, and provides honest, non-diagnostic skincare guidance.

## 2.2 Objectives

The project aims to achieve the following numbered objectives (revisited in section 14.2):

1. Build a cross-platform mobile application (Expo / React Native / TypeScript) that performs acne pattern screening **100% offline on the device** with no cloud photo uploads.
2. Guide users to capture well-aligned, front-facing photos using camera controls, gallery import, and live ML face-alignment feedback on native development builds.
3. Implement a deterministic **photo clarity check** that rejects overly dark, overexposed, or flat/covered images and directs users to retake tips before running ML inference.
4. Integrate a bundled TensorFlow Lite model (`acne_model.tflite`) that evaluates **five facial regions** (forehead, left cheek, right cheek, nose, chin) and aggregates class probabilities into an interpretable verdict (`Normal`, `Whiteheads`, or `Blackheads`).
5. Visually highlight affected facial regions over the scanned photo alongside confidence metrics and a calm, accessible user interface.
6. Provide personalized, **product-neutral skincare tips** tailored to the user's selected skin type (*Oily*, *Dry*, *Combination*, *Normal*, or *Sensitive*).
7. Maintain a local scan history view allowing users to revisit or delete past scan entries within the session.
8. Include a sample dermatologist directory with one-tap OS handoff to Phone (`tel:`) and Google Maps, paired with clear medical disclaimers throughout the app.

## 2.3 Scope

### 2.3.1 In Scope

- Mobile client (`frontend/mobile/`) targeting Android and iOS via Expo SDK 58.
- Local Login, Register, and **Continue as Guest** onboarding screens (no remote auth server).
- Camera capture (front/back flip, torch toggle, oval guide, live alignment in dev builds) and photo library import.
- EXIF orientation normalization, luminance/contrast clarity validation, and five-region `160×160` RGB preprocessing.
- Runtime detection of `NitroModules` so the app runs real TFLite inference in native development/release builds and gracefully falls back to UI preview mode in Expo Go.
- Result screen with animated confidence bar, region scribble overlays, Normal result screen, and Retake lighting-tips screen.
- In-memory scan history, skin-type selector, tailored skincare tips, and sample dermatologist clinic cards with `Linking.openURL` actions.
- Offline ML workspace scaffold (`ml/`) separated from the runtime mobile app.

### 2.3.2 Out of Scope (Deliberately Excluded)

- **Medical diagnosis or clinical grading:** Only three broad classes (`normal`, `whiteheads`, `blackheads`) are covered; inflammatory, cystic, or other dermatological conditions are out of scope.
- **Backend API & cloud accounts:** No remote authentication, cloud photo storage, server-side database, or push notifications exist in this version.
- **Persistent cross-restart storage:** State currently lives in React Context (`AppStateContext`) and resets when the app restarts (local SQLite persistence is listed in section 14.5).
- **Live dermatologist booking / real clinic search API:** Clinic cards are static demonstration entries in Washington State.
- **Commercial product recommendations or e-commerce:** Tips deliberately remain brand-neutral.

## 2.4 Assumptions and Constraints

### 2.4.1 Assumptions

- Users take front-facing photos in reasonably even lighting without heavy filters, sunglasses, or obstructions over the cheeks, forehead, nose, or chin.
- End users run a native development or release build when testing real on-device ML inference and live VisionCamera face detection.
- The bundled `acne_model.tflite` (~237 KB) uses the exact same `160×160` RGB (`0..255`) input scale and fractional crop coordinates used during offline training.

### 2.4.2 Constraints

- **Expo Go runtime limit:** Custom native modules (`react-native-fast-tflite`, `react-native-nitro-modules`, `react-native-vision-camera`) are not bundled in standard Expo Go, requiring a fallback preview path.
- **Static face-box crop during inference:** `getDefaultFaceBox()` currently uses a centered `65% × 72%` fraction of the normalized photo rather than passing live ML bounding-box coordinates directly to `analyzeSkin()`.
- **No external API budget or server hosting:** All functionality must operate locally at zero recurring cloud cost.
- **Solo capstone timeline & scope:** Real backend sync, encrypted SQLite persistence, and clinical validation datasets are deferred beyond v1.0.

## 2.5 Deliverables

| Deliverable | Location | Description |
|---|---|---|
| Mobile application source | `frontend/mobile/` | Complete Expo / React Native / TypeScript app with bundled TFLite model and brand assets |
| Offline ML workspace | `ml/` | Separated directory for training scripts, notebooks, dataset notes, and metrics |
| System documentation | `docs/01`–`14` | Fourteen numbered Markdown report chapters matching the FCAIT-PG capstone template |
| Diagrams & wireframes | `docs/diagrams/`, `docs/screens/` | Printable PNG diagrams (architecture, ML, UML, ER) and mobile UI wireframes |
| Module contract note | `docs/openapi.yaml` | Explains absence of HTTP API and documents internal TypeScript contracts |
| Setup guide | `README.md` | Fresh-clone instructions for running the app and reviewing the project |
| Guide approval certificate | `docs/Certificate.pdf` | Added after project guide approval |
