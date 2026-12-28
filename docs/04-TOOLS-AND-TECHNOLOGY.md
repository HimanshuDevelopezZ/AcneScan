# 4. Tools and Technology

## 4.1 Technology Stack and Justification

Each major technology choice below explains *why* it was selected, what alternatives were considered, and what trade-off was accepted.

| Layer | Selected Choice | Why Selected (and Alternatives Considered) | Trade-off Accepted |
|---|---|---|---|
| **Mobile framework** | **Expo (`~58.1.2`) + React Native (`0.88.2`)** | Lets a single TypeScript codebase target both Android and iOS with managed native config plugins (`app.json`) and Expo Go for fast UI iteration. Considered **Flutter** (strong performance, separate Dart ecosystem) and **native Kotlin/Swift** (best platform control, but doubles effort for one capstone team). | Custom ML/camera modules require a native development build rather than running fully in Expo Go. |
| **Language** | **TypeScript (`~6.0.3`, `strict: true`)** | Catches shape mismatches across scan records, face-box coordinates, and route parameters at compile time. Considered plain JavaScript, which is faster to start but easier to break when refactoring preprocessing code. | Slight type-definition boilerplate (e.g., for dynamic imports and route strings). |
| **Navigation** | **Expo Router (`~58.1.1`)** | File-based routing maps directly to the screen structure (`src/app/(tabs)/`, `/capture`, `/analyzing`, `/result`, `/normal-result`, `/retake`), reducing manual stack boilerplate compared to raw React Navigation setup. | Requires keeping route names aligned with folder structure and casting dynamic route strings cleanly. |
| **On-device ML runtime** | **`react-native-fast-tflite` (`^3.0.1`) + `NitroModules` (`^0.37.2`)** | Executes `acne_model.tflite` synchronously via JSI/Nitro with zero network hop and minimal bundle overhead (~237 KB model). Considered **hosting a Python FastAPI inference server** (breaks offline privacy and adds hosting cost) and **TensorFlow.js** (larger JS runtime overhead and slower CPU inference on mid-range phones). | Requires native linking (`NitroModules`) and guarding imports at runtime so Expo Go stays functional. |
| **Camera & live alignment** | **`react-native-vision-camera` (`^5.2.5`) + face detector (`^2.1.0`) + `expo-camera` fallback** | Provides high-quality photo output and real-time face bounds/yaw/pitch checks in native builds while `expo-camera` keeps the UI previewable inside Expo Go. Considered `expo-camera` alone, which lacks real-time ML head-angle/alignment detection in this setup. | Maintaining two camera paths in `capture.tsx` adds conditional code complexity. |
| **Image preprocessing** | **`expo-image-manipulator` + `jpeg-js` + `base64-js`** | Reliably normalizes EXIF orientation, crops/resizes patches to `160×160`, and decodes RGB pixel bytes directly into a `Float32Array` in pure JS/Expo APIs without writing custom Kotlin/Swift image code. Considered native OpenCV/C++ modules, which would significantly complicate builds. | Pure-JS JPEG decoding adds a small CPU latency compared to native C++ decoders, acceptable for 5 small `160×160` patches. |
| **State management** | **React Context (`AppStateContext`)** | Zero extra dependencies and trivial to trace for four small pieces of state (`userName`, `skinType`, `scans`, `pendingPhoto`). Considered **Redux Toolkit** or **Zustand**, which add unnecessary ceremony for a single-user offline app with no server cache. | State does not persist across app restarts (see section 11.1 and section 14.5). |
| **Design, icons & fonts** | **`expo-linear-gradient`, `@expo/vector-icons`, Nunito, Source Code Pro, `react-native-reanimated`** | Creates a calm, consistent Dusty Mauve interface with tabular monospace numbers for confidence percentages and smooth entrance/progress animations. | Loading Google Font packages requires showing a skeleton briefly on first launch. |
| **Asset bundling** | **Metro config (`metro.config.js`)** | Adding `'tflite'` to `config.resolver.assetExts` bundles `acne_model.tflite` straight into the app binary with zero download step on first run. | Updating the model requires rebuilding/repackaging the app. |

## 4.2 Development Tools

| Category | Tool | Purpose |
|---|---|---|
| **Editor / IDE** | Visual Studio Code | TypeScript, React Native, Markdown authoring, and integrated terminal |
| **Version control** | Git & GitHub | Branching, incremental commits, and capstone submission repository |
| **Runtime & packages** | Node.js (v22.x LTS) + npm | JavaScript tooling, Metro bundler, and dependency management |
| **Android toolchain** | Android Studio, Android SDK, USB Debugging | Native development builds (`npm run android`) and device testing |
| **Static checks** | TypeScript (`tsc --noEmit`), ESLint (`eslint-config-expo`), `expo config` | Type safety, code checks, and config validation |
| **Asset & diagram tooling** | Python 3.13, Pillow 13.0, Matplotlib 3.10 | Logo background removal, app icon generation, and A4-printable PNG diagrams/wireframes |

## 4.3 Hardware and Software Requirements

### 4.3.1 Developer Environment

- **OS:** Windows 10/11, macOS, or Linux (macOS required only for local iOS Xcode builds).
- **CPU / RAM / Storage:** Quad-core CPU, 8–16 GB RAM (16 GB recommended when running Android emulator + Metro), ~15 GB free disk space for Android SDK and build caches.
- **Software:** Node.js LTS, npm, Git, Android Studio + SDK (or Expo Go for UI preview), Python 3.10+ (for offline `ml/` tooling and asset scripts).

### 4.3.2 End-User Device Requirements

- **Platform:** Android 8.0+ (recommended for modern camera/adaptive icons) or iOS 15+.
- **Hardware:** Working front or rear camera (rear camera required for torch toggle), minimum ~100 MB free storage for the app binary and temporary captures.
- **Network:** **Not required** for scanning, history, tips, or skin-type customization. Internet/cellular is only needed when opening external Google Maps links or placing a phone call from the Dermatologists tab.

## 4.4 Deployment Environment

Because AcneScan has no backend server or cloud database, there is no web server deployment, database host, or `.env` secret configuration required.

### 4.4.1 Build and Distribution Strategy

1. **Local Development Build (Android):**
   - Generate the native project (gitignored Continuous Native Generation) from `frontend/mobile/`:
     ```bash
     npx expo prebuild --platform android
     npm run android
     ```
2. **Cloud APK / Release Build (EAS Build):**
   - Configure EAS Build (`eas build --profile preview --platform android`) to produce a distributable installable APK containing `acne_model.tflite` and all native modules (`NitroModules`, `react-native-fast-tflite`, `react-native-vision-camera`).
3. **UI Preview Distribution:**
   - Run `npm start` inside `frontend/mobile/` and open via Expo Go (runs camera and UI in fallback preview mode without native TFLite).

### 4.4.2 Environment Variables Required

None at runtime. Optional tooling flags used only during CLI automation/debugging:

- `EXPO_NO_TELEMETRY` — disables Expo CLI telemetry during offline/CI checks.
- No API keys, database URLs, or signing secrets are stored in the repository.

### 4.4.3 Key App Configuration (`frontend/mobile/app.json`)

- **App name / slug / scheme:** `AcneScan` / `AcneScan` / `acnescan`
- **Orientation / theme:** `portrait`, `userInterfaceStyle: "light"`
- **Android package:** `com.himsdevelops.AcneScan` with `CAMERA` permission
- **Adaptive icon & splash background:** `#F0EDE9` matched to the app surface token
- **Config plugins:** `react-native-fast-tflite`, `expo-router`, `expo-font`
