# AcneScan — Offline On-Device Acne Screening App

AcneScan is a privacy-first mobile application built with **Expo** and **React Native** that analyzes front-facing skin photos **completely offline on the device** using a lightweight TensorFlow Lite model. It screens five facial regions for common non-inflammatory acne patterns (**whiteheads** and **blackheads**) or **normal (clear)** skin, highlights flagged areas on the photo, and provides product-neutral skincare tips based on the user's selected skin type.

> **Disclaimer:** AcneScan provides general skincare guidance only and is **not** a medical diagnosis tool. Consult a qualified dermatologist for persistent, painful, or severe skin concerns.

## Tech Stack

| Layer | Technology |
|---|---|
| Mobile frontend | Expo (`~58.1.2`), React Native (`0.88.2`), React (`19.3.0`), TypeScript (`~6.0.3`), Expo Router (`~58.1.1`) |
| On-device ML inference | `react-native-fast-tflite` (`^3.0.1`), `react-native-nitro-modules` (`^0.37.2`), TensorFlow Lite (`acne_model.tflite`) |
| Camera & media | `react-native-vision-camera` (`^5.2.5`), `react-native-vision-camera-face-detector` (`^2.1.0`), `expo-camera`, `expo-image-picker`, `expo-image-manipulator` |
| Image decoding | `jpeg-js` (`^0.4.4`), `base64-js` (`^1.5.1`) |
| UI & styling | `expo-linear-gradient`, `@expo/vector-icons`, `@expo-google-fonts/nunito`, `@expo-google-fonts/source-code-pro`, `react-native-reanimated` |
| State storage | In-memory React Context (`AppStateContext`) — no backend or cloud database |
| ML (offline training) | Python (`ml/` scaffold — training scripts and metrics to be added) |

See [`docs/04-TOOLS-AND-TECHNOLOGY.md`](docs/04-TOOLS-AND-TECHNOLOGY.md) for the full stack justification.

## Repository Structure

```text
AcneScan/
├── README.md
├── LICENSE
├── docs/
│   ├── 01-INTRODUCTION.md
│   ├── 02-PROJECT-DEFINITION.md
│   ├── 03-PROJECT-PROFILE.md
│   ├── 04-TOOLS-AND-TECHNOLOGY.md
│   ├── 05-FEASIBILITY-STUDY.md
│   ├── 06-MODULES-OF-THE-SYSTEM.md
│   ├── 07-FEATURES-OF-THE-SYSTEM.md
│   ├── 08-USERS-OF-THE-SYSTEM.md
│   ├── 09-ARCHITECTURE-DIAGRAM.md
│   ├── 10-UML-DIAGRAMS.md
│   ├── 11-DATABASE-DESIGN.md
│   ├── 12-GUI-DESIGN.md
│   ├── 13-MIS-REPORTS-DESIGN.md
│   ├── 14-CONCLUSION-AND-FUTURE-SCOPE.md
│   ├── openapi.yaml                  # Documents why no HTTP API exists + internal module contracts
│   ├── diagrams/                     # Architecture, ML pipeline, UML, and schema PNGs
│   ├── screens/                      # UI wireframes / screenshots for Section 12
│   └── Certificate.pdf               # Provided by the project guide after approval
├── frontend/
│   └── mobile/                       # Expo / React Native mobile application
│       ├── assets/
│       │   ├── acne_model.tflite     # Bundled on-device TFLite model (~237 KB)
│       │   ├── logo-mark.png         # Extracted transparent brand mark
│       │   ├── logo-wordmark.png     # Extracted transparent AcneScan wordmark
│       │   ├── logo.jpg / typography.jpg
│       │   ├── icon.png
│       │   ├── splash-icon.png
│       │   ├── favicon.png
│       │   └── android-icon-*.png
│       ├── src/
│       │   ├── analyzeSkin.ts        # Face box, clarity check, 5-region crop & TFLite inference
│       │   ├── app/                  # Expo Router screens (auth, tabs, scan flow)
│       │   ├── components/           # Shared UI, camera, overlay, and skeleton components
│       │   ├── context/              # AppStateContext (in-memory state)
│       │   ├── hooks/                # Custom hooks
│       │   └── theme/                # Design tokens (colors, spacing, radii, typography)
│       ├── app.json
│       ├── metro.config.js           # Registers `.tflite` as a bundleable asset extension
│       ├── tsconfig.json
│       ├── package.json
│       └── package-lock.json
├── ml/                               # Offline ML workspace (training, data notes, metrics)
│   ├── notebooks/
│   ├── src/
│   ├── data/
│   ├── models/
│   └── requirements.txt
└── ppt/                              # Project presentation slides
```

This project is an offline mobile-only application, so there are no `backend/` or `frontend/web/` folders.

The documents in `docs/` are numbered `01` to `14` in the order they appear in the final project report. The title page, college certificate, acknowledgement, and index are provided by the project guide; once approved, the signed certificate is committed as `docs/Certificate.pdf`.

## Getting Started

### Prerequisites

- **Node.js** (LTS recommended) and **npm**
- For **full on-device AI and live face detection** (recommended):
  - **Android:** Android Studio + Android SDK, or a physical Android device with USB debugging enabled
  - **iOS:** macOS with Xcode (or remote builds via EAS Build)
- For **UI preview only:** the **Expo Go** app on a phone

### Mobile App Setup & Run

```bash
git clone https://github.com/HimanshuDevelopezZ/AcneScan.git
cd AcneScan/frontend/mobile
npm install
```

#### Option 1: Development Build (Full Features — Recommended)

Because on-device inference (`react-native-fast-tflite`, `react-native-nitro-modules`) and live ML face detection (`react-native-vision-camera`, `react-native-vision-camera-face-detector`) use native modules, run a native development build:

```bash
# Android (builds & installs on a connected device/emulator)
npx expo prebuild --platform android
npm run android

# iOS (macOS only)
npm run ios
```

Once installed, start the Metro server with:

```bash
npm start
```

#### Option 2: Expo Go (UI Preview & Fallback Mode)

```bash
npm start
```

Scan the QR code in Expo Go. The app checks for `NitroModules` at runtime and switches smoothly between native and fallback behavior:

| Feature | Development / Release Build | Expo Go |
|---|---|---|
| UI, navigation, tips, history, directory | Full | Full |
| Camera preview & gallery picker | `react-native-vision-camera` | `expo-camera` |
| Live face-alignment detection | Yes (ML face detector) | Visual oval guide only |
| Photo clarity check (lighting & contrast) | Yes | Yes |
| On-device TFLite acne inference | Yes (`acne_model.tflite`) | Fallback (`Normal`, `92%`) |

### Useful Mobile Commands (run inside `frontend/mobile/`)

```bash
npm start              # Start Expo dev server
npm run android        # Build & run native Android app
npm run ios            # Build & run native iOS app
npm run web            # Start Expo web bundler
npx tsc --noEmit       # Run TypeScript type checking
npx expo config        # Validate app.json configuration
npx expo-doctor        # Check dependency & Expo health
```

### Offline ML Workspace (`ml/`)

The trained runtime model is already bundled at `frontend/mobile/assets/acne_model.tflite` (~237 KB), so no Python setup is required to run the mobile app. Once the training script and pinned requirements are added to `ml/`, retraining will follow:

```bash
cd ml
pip install -r requirements.txt
# Run training & export scripts added to ml/src/
```

See [`ml/README.md`](ml/README.md) and section 6.9 of [`docs/06-MODULES-OF-THE-SYSTEM.md`](docs/06-MODULES-OF-THE-SYSTEM.md).

## Documentation Index

| Section | Document | Covers |
|---|---|---|
| 1 | [Introduction](docs/01-INTRODUCTION.md) | Background, purpose, and system overview |
| 2 | [Project Definition](docs/02-PROJECT-DEFINITION.md) | Problem statement, objectives, scope, assumptions, deliverables |
| 3 | [Project Profile](docs/03-PROJECT-PROFILE.md) | Key project facts at a glance |
| 4 | [Tools and Technology](docs/04-TOOLS-AND-TECHNOLOGY.md) | Stack with justification, tools, hardware/software, deployment |
| 5 | [Feasibility Study](docs/05-FEASIBILITY-STUDY.md) | Technical, economic, operational, schedule, legal feasibility |
| 6 | [Modules of the System](docs/06-MODULES-OF-THE-SYSTEM.md) | Functional modules, internal contracts, and ML module |
| 7 | [Features of the System](docs/07-FEATURES-OF-THE-SYSTEM.md) | Features, privacy/security measures, known gaps |
| 8 | [Users of the System](docs/08-USERS-OF-THE-SYSTEM.md) | User roles, permissions matrix, usage profile |
| 9 | [Architecture Diagram](docs/09-ARCHITECTURE-DIAGRAM.md) | System architecture, ML pipeline, and ADRs |
| 10 | [UML Diagrams](docs/10-UML-DIAGRAMS.md) | Class/type, use case, sequence, and activity diagrams |
| 11 | [Database Design](docs/11-DATABASE-DESIGN.md) | Storage justification, schema/ER diagram, data dictionary |
| 12 | [GUI Design](docs/12-GUI-DESIGN.md) | Mock screens, states, and validation |
| 13 | [MIS Reports Design](docs/13-MIS-REPORTS-DESIGN.md) | Personal/analytics summary report designs |
| 14 | [Conclusion and Future Scope](docs/14-CONCLUSION-AND-FUTURE-SCOPE.md) | Summary, objectives achieved, testing, limitations, future scope |

The internal module interface note (in place of an HTTP REST API spec) is in [`docs/openapi.yaml`](docs/openapi.yaml).

## License

This project is licensed under the **MIT License** — see [`LICENSE`](LICENSE).
