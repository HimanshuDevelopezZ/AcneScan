# 10. UML Diagrams

This section presents the class/type, use case, sequence, and activity diagrams for AcneScan. The system architecture and ML pipeline diagrams are in section 9, and the logical entity-relationship diagram is in section 11.

## 10.1 Class Diagram

![AcneScan class diagram](diagrams/class-diagram.png)

AcneScan is built with functional React Native components and TypeScript modules rather than class inheritance. The diagram therefore shows the **core domain types, union enumerations, and context interface** defined in `frontend/mobile/src/context/AppStateContext.tsx`, `frontend/mobile/src/analyzeSkin.ts`, and `frontend/mobile/src/app/(tabs)/dermatologists.tsx`.

**How this diagram differs from the ER diagram (section 11.2):**

| Entity-relationship diagram (section 11.2) | Class diagram (this section) |
|---|---|
| Logical/planned SQLite tables, columns, and SQL types (`TEXT`, `INTEGER`, `REAL`) | TypeScript types, string unions, and runtime arrays (`string`, `number`, `number[3]`) |
| Foreign keys (`user_id`, `scan_id`) and cardinality (`1:0..*`, `1:5`) | Ownership/data-flow relationships passed between modules |
| Static schema view of persisted data | Includes transient runtime types never stored on disk (`PendingPhoto`, `FaceBox`, `SkinResult`, `LABELS & REGIONS`) |
| Represents planned local persistence | Matches the exact in-memory types executed by the current v1.0 app |

Field names use `camelCase` in TypeScript code and `snake_case` in the planned SQLite schema (section 11.3).

## 10.2 Use Case Diagram

![AcneScan use case diagram](diagrams/use-case.png)

The diagram shows the primary **User / Guest** actor, two secondary device/OS actors (**Device Camera & Gallery** and **External OS**), and the nine core use cases (`UC1`–`UC9`). Note the `«include»` chain from photo capture (`UC2`) → clarity gate (`UC3`) → on-device inference (`UC4`) → result/retake presentation (`UC5`).

| ID | Use case | Actor(s) | Description |
|---|---|---|---|
| UC1 | Login / Register / Continue as Guest | User / Guest | Personalize display name locally or enter offline as guest |
| UC2 | Capture Face Photo or Pick Gallery | User / Guest, Device Camera & Gallery | Take a guided front/back photo or import an image from library |
| UC3 | Check Photo Clarity & Lighting | Included by UC2 | Reject dark, blown-out, or flat/covered images before ML inference |
| UC4 | Run On-Device Skin Analysis (TFLite) | Included by UC3 | Crop 5 facial regions and classify with `acne_model.tflite` |
| UC5 | View Result, Overlays & Retake Tips | User / Guest | Display verdict, confidence, region highlights, or lighting tips |
| UC6 | View, Reopen & Delete Scan History | User / Guest | Browse past session scans, reopen details, or delete an entry |
| UC7 | Select Skin Type Preference | User / Guest | Choose Oily, Dry, Combination, Normal, or Sensitive |
| UC8 | View Tailored Skincare Tips | User / Guest | Read product-neutral daily care, do's & don'ts, and lifestyle habits |
| UC9 | Contact Dermatologist (Call / Map) | User / Guest, External OS | Launch OS dialer (`tel:`) or Google Maps search for a sample clinic |

## 10.3 Sequence Diagrams

### 10.3.1 Skin Scan Flow

![Sequence diagram: skin scan flow](diagrams/sequence-skin-scan.png)

Shows the most critical end-to-end flow: capturing or selecting a photo, saving `pendingPhoto` in `AppStateContext`, normalizing EXIF orientation inside `analyzing.tsx`, running `checkFaceClarity()`, invoking `model.runSync()` across five `160×160` RGB regions, storing the resulting `ScanRecord`, and routing to `/result`, `/normal-result`, or `/retake`. Notice there are **zero network calls** anywhere in this sequence.

### 10.3.2 Skin Type, History & Dermatologist Handoff

![Sequence diagram: skin type, history and clinics](diagrams/sequence-history-tips.png)

Groups three concise secondary flows: updating `skinType` via `/skin-type`, reading/reopening/deleting `scans[]` in `/(tabs)/history`, and handing off Call/Map intents from `/(tabs)/dermatologists` to the device OS via `Linking.openURL`.

## 10.4 Activity Diagram

![Activity diagram: scan and classification workflow](diagrams/activity-scan-workflow.png)

Captures the exact decision points and branching paths implemented in `capture.tsx`, `analyzing.tsx`, and `analyzeSkin.ts`:

- **Permission gate:** blocks shutter if camera/library permission is denied (while keeping Gallery available independently).
- **Clarity gate:** routes images failing `mean ∈ [12, 250]` or `stdDev ≥ 2.5` to `/retake` with a loop back to `/capture`.
- **Runtime capability check (`NitroModules`):** runs real 5-region TFLite inference in dev/release builds or records a `Normal (92%)` preview result in Expo Go.
- **Classification threshold:** `acneScore >= 0.50` distinguishes non-inflammatory acne (`whiteheads` if `sum[1] > sum[2]`, else `blackheads`, highlighting flagged regions or top-2 fallback) from `Normal`.
