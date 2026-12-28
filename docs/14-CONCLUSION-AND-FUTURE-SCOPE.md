# 14. Conclusion and Future Scope

## 14.1 Summary

**AcneScan** demonstrates how a privacy-first, offline-capable skincare screening mobile app can be engineered cleanly with Expo, React Native, TypeScript, and TensorFlow Lite. By keeping all facial photos, preprocessing, and inference strictly on-device (`acne_model.tflite`, ~237 KB), the app removes cloud privacy risks and server costs while delivering an approachable, calm user experience.

The architectural decisions documented in section 9.3 — especially the offline-only design (ADR-001), in-process TFLite execution (ADR-002), 5-region crop aggregation (ADR-003), graceful `NitroModules` fallback (ADR-004), and mandatory clarity gate (ADR-006) — keep the codebase cohesive, transparent, and honest about its current boundaries.

## 14.2 Objectives Achieved

| Objective (from section 2.2) | Outcome | Where Described |
|---|---|---|
| 1. Cross-platform mobile app running 100% offline with zero photo uploads | **Achieved** | Sections 4, 6.9, 7.3, 9.1 |
| 2. Guided photo capture (oval guide, flip, torch, gallery, live ML alignment) | **Achieved** | Sections 6.5, 12.5 |
| 3. Deterministic photo clarity check routing unclear photos to Retake | **Achieved** | Sections 6.6, 6.9.1, 10.4 |
| 4. Bundled TFLite model evaluating 5 facial regions with averaged verdict | **Achieved** (dev/release builds) | Sections 6.9, 9.2 |
| 5. Visual region highlighting (`SkinScribbleOverlay`) & confidence display | **Achieved** | Sections 6.6, 12.7 |
| 6. Product-neutral skincare tips tailored to 5 skin types | **Achieved** | Sections 6.7, 12.8 |
| 7. Local scan history (view, reopen, delete, empty state) | **Achieved** (in-memory session) | Sections 6.7, 11.1, 12.9 |
| 8. Sample dermatologist directory with Call/Map OS handoff + disclaimers | **Achieved** | Sections 6.8, 12.9 |

## 14.3 Testing and Quality Assurance

### 14.3.1 Testing Approach

Because v1.0 has no backend server or database transactions, QA focused on **static type correctness**, **configuration validity**, **runtime boundary handling** (missing permissions, EXIF rotation, dark/covered images, Expo Go without `NitroModules`), and **visual verification of branding and documentation assets**.

### 14.3.2 Software Verification Executed

| Check | Command / Method | Result |
|---|---|---|
| TypeScript strict typecheck | `cd frontend/mobile && npx tsc --noEmit` | **Pass** (`0` errors) |
| Expo config validation | `EXPO_NO_TELEMETRY=1 npx expo config --type public` | **Pass** (`0` errors; SDK 58, icons/splash/adaptiveIcon valid) |
| ESLint check (on modified brand files) | `EXPO_NO_TELEMETRY=1 npx expo lint` | **0 errors** on updated brand code; pre-existing `react-hooks/refs` errors noted across existing animation components using `useRef(new Animated.Value(...)).current` |
| Brand & diagram asset visual inspection | Inspected all generated PNG icons, 8 diagrams, and 7 wireframes directly | **Pass** (no halos, no clipped text, no missing glyphs) |
| Manual flow checklist | Verified routes, validation messages, permission-denied UI, Retake flow, and Expo Go fallback | **Completed** (automated E2E not yet added — see section 14.4) |

*(No automated Jest unit test suite or CI workflow exists in v1.0 yet; adding unit tests for `analyzeSkin.ts` math and validators is listed in section 14.5.)*

### 14.3.3 Model Evaluation

Software checks above verify that the app code compiles and routes properly. Offline ML **model quality** (dataset balance, accuracy, precision, recall, macro-F1, baseline comparison, and error analysis) is tracked separately in section 6.9.3 and `ml/models/`.

## 14.4 Limitations

- **In-memory state only:** User name, skin type, and scan history reset when the app closes (history starts with 3 seeded sample records).
- **No real authentication:** Login and Register perform client-side form checks only, without credential storage or password hashing.
- **Static face-box crop during inference:** `getDefaultFaceBox()` crops a centered `65% × 72%` box rather than consuming the live bounding box detected by `react-native-vision-camera-face-detector`.
- **Expo Go preview fallback:** Standard Expo Go cannot load `NitroModules` or `react-native-fast-tflite`, so real AI screening requires a native dev/release build or APK.
- **Scope of acne classification:** Only three classes (`normal`, `whiteheads`, `blackheads`) are supported; inflammatory/cystic acne and other dermatological conditions are not detected.
- **Sample clinic directory:** The Dermatologists tab holds static placeholder entries in Washington State rather than live location-based clinics.
- **ML documentation pending:** Offline training scripts, dataset metadata, and evaluation metrics in `ml/` still need to be added.
- **No automated tests / CI:** Unit tests for preprocessing helpers and end-to-end tests are not yet configured.

## 14.5 Future Scope

- **Local SQLite persistence (`expo-sqlite`):** Implement the schema designed in section 11.3 to persist scan history, preferences, and per-region probabilities across restarts, plus delete temporary photo files cleanly when a record is removed.
- **Dynamic face-box handoff:** Pass live ML face-detection bounds from `VisionFaceCamera` directly into `analyzeSkin()` to improve crop alignment on slightly off-center captures and gallery photos.
- **Personal progress reports:** Build the on-device summary views `R1`–`R4` designed in section 13.
- **Automated testing & CI:** Add Jest unit tests for `getDefaultFaceBox()`, `checkFaceClarity()` thresholds, aggregation logic, and validation rules, plus a GitHub Actions workflow running `tsc` and tests.
- **Expanded ML pipeline & fairness audit:** Complete `ml/` scripts, evaluate performance across diverse skin tones and lighting conditions, and consider adding broader acne categories with clinical guidance.
- **Location-aware clinic lookup:** Replace static Washington State sample cards with optional user-consented local clinic search or verified dermatology directories.
- **Lint cleanup:** Refactor animation `useRef(new Animated.Value(...)).current` declarations to satisfy React 19 `react-hooks/refs` ESLint rules cleanly.

## 14.6 Key Learnings

- Designing offline-first simplified architecture and eliminated privacy/hosting risks, while teaching practical trade-offs around native module linking (`NitroModules`) and Expo Go fallbacks.
- Preprocessing details (EXIF orientation normalization, luminance clarity checks, exact `0..255` pixel scaling, and matching crop fractions) matter just as much as the ML model itself.
- Recording Architecture Decision Records (ADRs) and honestly documenting current limitations creates a much clearer, more maintainable capstone deliverable than hiding gaps behind vague claims.
