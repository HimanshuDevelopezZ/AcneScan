# AcneScan

**AcneScan** is a privacy-first mobile application built with **Expo** and **React Native** that checks front-facing skin photos **completely offline on your phone** using a lightweight TensorFlow Lite model. It screens for common non-inflammatory acne patterns—**whiteheads** and **blackheads**—or indicates **normal (clear)** skin, highlights affected facial regions, and offers gentle, product-neutral skincare guidance.

> **Disclaimer:** AcneScan provides general skincare guidance only and is **not** a medical diagnosis tool. Always consult a qualified dermatologist for persistent, painful, or severe skin concerns.

---

## Table of Contents

- [Key Features](#key-features)
- [How the On-Device AI Scan Works](#how-the-on-device-ai-scan-works)
- [App Screens & Navigation](#app-screens--navigation)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Running the App](#running-the-app)
  - [Expo Go vs. Development Build](#expo-go-vs-development-build)
- [Useful Commands](#useful-commands)
- [Configuration](#configuration)
- [Design System](#design-system)
- [Current Limitations & Notes](#current-limitations--notes)
- [License](#license)

---

## Key Features

- **100% Offline, On-Device Analysis** — Skin photos are processed locally using TensorFlow Lite (`react-native-fast-tflite`). Photos are never uploaded to the cloud.
- **Guided Face Capture** — Front/back camera toggle, flashlight toggle (switches to back camera when enabled), gallery image picker, and a breathing oval alignment guide. In development/release builds, real-time ML face detection (`react-native-vision-camera-face-detector`) turns the guide green when your face is centered and facing forward.
- **Photo Clarity Check** — Automatically checks lighting and contrast before inference. Overly dark, overexposed, or flat/covered photos are routed to a friendly **Retake** screen with lighting tips.
- **5-Region Skin Breakdown** — Analyzes the **forehead**, **left cheek**, **right cheek**, **nose**, and **chin** separately, combines predictions into an overall verdict, and overlays hand-drawn style scribble markers (`SkinScribbleOverlay`) on flagged areas.
- **Scan History** — Browse past scans, tap any entry to reopen its detailed result view, or delete individual entries.
- **Personalized Skincare Tips** — Select your skin type (*Oily*, *Dry*, *Combination*, *Normal*, or *Sensitive*) to tailor general daily routine tips, do's & don'ts, lifestyle habits, and guidance on when to see a dermatologist.
- **Dermatologist Directory** — Sample clinic cards with one-tap **Call** (`tel:`) and **Map** (Google Maps search) actions.
- **Guest Mode & Account Screens** — Jump straight in offline as a guest, or use the Login / Register flow to personalize your greeting name.
- **Calm, Accessible UI** — Soft dusty-mauve gradient design system with Nunito + Source Code Pro typography, staggered card entrance animations, skeleton loaders, and tactile button feedback.

---

## How the On-Device AI Scan Works

All inference logic lives in [`src/analyzeSkin.ts`](src/analyzeSkin.ts) and uses the bundled model at [`assets/acne_model.tflite`](assets/acne_model.tflite) (~0.23 MB).

```mermaid
flowchart LR
    A["Capture or Pick Photo"] --> B["Normalize EXIF Orientation"]
    B --> C["Extract Default Face Box (65% W x 72% H)"]
    C --> D{"Clarity Check: Lighting & Contrast"}
    D -- "Unclear" --> E["Retake Screen (Lighting Tips)"]
    D -- "Clear" --> F["Crop 5 Face Regions (160x160 RGB)"]
    F --> G["Run TFLite Model per Region"]
    G --> H["Average Scores Across 5 Regions"]
    H -- "acneScore >= 0.5" --> I["Result Screen (Whiteheads / Blackheads + Overlays)"]
    H -- "acneScore < 0.5" --> J["Normal Result Screen (Clear & Balanced)"]
```

### Step-by-Step Pipeline

1. **Orientation Normalization** — `src/app/analyzing.tsx` re-encodes the photo via `expo-image-manipulator` so crop coordinates match the actual upright pixel dimensions.
2. **Face Box Calculation** — `getDefaultFaceBox()` selects a centered crop covering **65%** of the photo width and **72%** of the photo height.
3. **Clarity Validation** — `checkFaceClarity()` crops and resizes the face box to `160×160`, converts pixels to luminance (`0.299R + 0.587G + 0.114B`), and rejects the photo if:
   - Mean brightness is `< 12` (too dark) or `> 250` (too bright/blown out)
   - Brightness standard deviation is `< 2.5` (covered lens, flat image, or severely out of focus)
4. **Regional Patch Extraction** — Each of the 5 regions below is cropped from the face box, resized to `160×160`, decoded from JPEG via `jpeg-js`, and passed as an RGB `Float32Array` (values kept in `0..255`):

   | Region | `x0` | `y0` | `x1` | `y1` |
   | :--- | :---: | :---: | :---: | :---: |
   | `forehead` | `0.28` | `0.06` | `0.72` | `0.30` |
   | `left cheek` | `0.12` | `0.42` | `0.46` | `0.74` |
   | `right cheek` | `0.54` | `0.42` | `0.88` | `0.74` |
   | `nose` | `0.36` | `0.32` | `0.64` | `0.64` |
   | `chin` | `0.28` | `0.68` | `0.72` | `0.94` |

5. **Model Inference & Aggregation** — `model.runSync([input.buffer])` returns probabilities for `['normal', 'whiteheads', 'blackheads']`. Probabilities are averaged equally across all 5 regions:
   - `acneScore = avg(whiteheads) + avg(blackheads)`
   - If `acneScore >= 0.5` → verdict is **`non-inflammatory acne`**, classified as **`whiteheads`** (if `avg(whiteheads) > avg(blackheads)`) or **`blackheads`**.
   - Otherwise → verdict is **`clear`**.
   - Confidence displayed in the UI is clamped to `50%–99%`:
     - Clear / Normal: `(1 - acneScore) × 100`
     - Whiteheads / Blackheads: `acneScore × 100`
6. **Region Highlighting** — For acne results, any region whose top label isn't `normal` is highlighted on the photo using `SkinScribbleOverlay` (falling back to the 2 highest-scoring regions if none individually exceeded `normal`).

> **Helper Note:** `src/analyzeSkin.ts` also exports `checkFaceInOval(uri)`, a lightweight YCbCr skin-tone and contrast checker (64×64 sample), while live camera alignment in native builds uses `react-native-vision-camera-face-detector` checking centering, face size ratio (`>= 0.18`), and head angle (`|yaw| < 25°`, `|pitch| < 25°`).

---

## App Screens & Navigation

Navigation uses **Expo Router** file-based routing under `src/app/`.

```mermaid
flowchart TD
    Login["/ (Login / Guest)"] --> Register["/register"]
    Login --> TabBar
    Register --> TabBar

    subgraph TabBar["Bottom Tab Bar (src/app/(tabs)/)"]
        Home["Home (index)"]
        History["History"]
        Tips["Tips"]
        Doctors["Dermatologists"]
    end

    Home --> SkinType["/skin-type"]
    Tips --> SkinType
    TabBar -- "Center Scan FAB" --> Capture["/capture"]
    Home --> Capture
    History --> Capture

    Capture --> Analyzing["/analyzing"]
    Analyzing -- "Unclear / Error" --> Retake["/retake"]
    Retake --> Capture
    Analyzing -- "Whiteheads / Blackheads" --> Result["/result"]
    Analyzing -- "Normal" --> NormalResult["/normal-result"]

    Result --> Tips
    Result --> Doctors
    NormalResult --> Home
```

| Route | File | Purpose |
| :--- | :--- | :--- |
| `/` | `src/app/index.tsx` | Login screen with email/password validation and **Continue as Guest** button |
| `/register` | `src/app/register.tsx` | Account creation screen with name, email, and password (≥ 8 chars) validation |
| `/(tabs)` | `src/app/(tabs)/index.tsx` | Home dashboard: time-based greeting, Quick Scan CTA, last scan card, skin type shortcut, tip of the day, and privacy/disclaimer notice |
| `/(tabs)/history` | `src/app/(tabs)/history.tsx` | Local scan history list with tap-to-view details, delete button, and empty state |
| `/(tabs)/tips` | `src/app/(tabs)/tips.tsx` | Daily routine, do's & don'ts, lifestyle habits, and dermatologist guidance tailored to selected skin type |
| `/(tabs)/dermatologists` | `src/app/(tabs)/dermatologists.tsx` | Sample dermatologist directory with Call and Google Maps links |
| `/skin-type` | `src/app/skin-type.tsx` | Radio selector for *Oily*, *Dry*, *Combination*, *Normal*, or *Sensitive* skin |
| `/capture` | `src/app/capture.tsx` | Camera preview with oval guide, live alignment feedback (dev builds), camera flip, flashlight toggle, and gallery picker |
| `/analyzing` | `src/app/analyzing.tsx` | Runs image normalization, clarity check, and TFLite inference with pulsing progress UI |
| `/result` | `src/app/result.tsx` | Displays Whiteheads/Blackheads result, scribble overlays on affected regions, animated confidence bar, care tips, and quick links |
| `/normal-result` | `src/app/normal-result.tsx` | Displays Normal (clear) result with confidence badge and basic maintenance tips |
| `/retake` | `src/app/retake.tsx` | Shown when a photo is too dark, too bright, or unclear, with lighting tips and a **Retake** button |

---

## Tech Stack

| Category | Packages & Versions |
| :--- | :--- |
| **Framework** | Expo `~58.1.2`, React `19.3.0`, React Native `0.88.2`, TypeScript `~6.0.3` |
| **Routing** | `expo-router` `~58.1.1`, `expo-linking`, `react-native-screens`, `react-native-safe-area-context` |
| **On-Device ML** | `react-native-fast-tflite` `^3.0.1`, `react-native-nitro-modules` `^0.37.2`, `react-native-nitro-image` `^0.15.2` |
| **Camera & Media** | `react-native-vision-camera` `^5.2.5`, `react-native-vision-camera-face-detector` `^2.1.0`, `expo-camera` `~58.0.15`, `expo-image-picker` `~58.0.10`, `expo-image-manipulator` `~58.0.16` |
| **Image Decoding** | `jpeg-js` `^0.4.4`, `base64-js` `^1.5.1` |
| **UI, Icons & Fonts** | `expo-linear-gradient`, `@expo/vector-icons`, `@expo-google-fonts/nunito`, `@expo-google-fonts/source-code-pro`, `expo-font`, `expo-status-bar` |
| **Animation & Runtime** | `react-native-reanimated` `4.7.1`, `react-native-worklets` `0.13.3`, `react-native-worklets-core` `^1.6.3` |
| **Linting** | ESLint `^9.0.0`, `eslint-config-expo` `~58.0.4` |

---

## Project Structure

```text
AcneScan/
├── assets/
│   ├── acne_model.tflite            # Bundled on-device TFLite model (~0.23 MB)
│   ├── icon.png                     # App icon
│   ├── splash-icon.png              # Splash screen icon
│   ├── favicon.png                  # Web favicon
│   └── android-icon-*.png           # Android adaptive icon layers
├── src/
│   ├── analyzeSkin.ts               # Face box, clarity check, region cropping & TFLite inference
│   ├── app/                         # Expo Router screens
│   │   ├── _layout.tsx              # Root Stack, font loading & AppStateProvider
│   │   ├── index.tsx                # Login / Guest screen
│   │   ├── register.tsx             # Registration screen
│   │   ├── skin-type.tsx            # Skin type selector
│   │   ├── capture.tsx              # Camera & gallery capture screen
│   │   ├── analyzing.tsx            # Processing & inference screen
│   │   ├── result.tsx               # Whiteheads / Blackheads result screen
│   │   ├── normal-result.tsx        # Clear skin result screen
│   │   ├── retake.tsx               # Unclear photo retake screen
│   │   └── (tabs)/
│   │       ├── _layout.tsx          # Bottom tab navigator config
│   │       ├── index.tsx            # Home tab
│   │       ├── history.tsx          # History tab
│   │       ├── tips.tsx             # Skincare Tips tab
│   │       └── dermatologists.tsx   # Dermatologists tab
│   ├── components/
│   │   ├── AnimatedEntrance.tsx     # Fade + upward slide entrance animation
│   │   ├── BottomNavBar.tsx         # Custom bottom bar with elevated center Scan FAB
│   │   ├── Card.tsx                 # Rounded surface / highlight card primitive
│   │   ├── DustyMauveBackground.tsx # Full-screen soft gradient + SafeAreaView
│   │   ├── InputField.tsx           # Labeled text input with password visibility toggle
│   │   ├── PrimaryButton.tsx        # Spring-animated primary CTA button
│   │   ├── Skeleton.tsx             # Pulsing SkeletonBox & ScreenSkeleton loader
│   │   ├── SkinScribbleOverlay.tsx  # Animated region markers drawn over scan photo
│   │   ├── TaskHeader.tsx           # Back/close button + centered title pill header
│   │   ├── TrustPill.tsx            # Privacy / disclaimer pill badge
│   │   └── VisionFaceCamera.tsx     # VisionCamera wrapper with live face alignment
│   ├── context/
│   │   └── AppStateContext.tsx      # In-memory state (userName, skinType, scans, pendingPhoto)
│   ├── hooks/
│   │   └── useInitialSkeleton.ts    # Brief skeleton delay hook on tab mount
│   └── theme/
│       └── tokens.ts                # Colors, spacing, radii, fonts & typography tokens
├── android/                         # Generated Android native project (for dev builds)
├── app.json                         # Expo app config & native plugins
├── metro.config.js                  # Adds `.tflite` to Metro resolver assetExts
├── tsconfig.json                    # TypeScript strict configuration
├── package.json                     # Dependencies & npm scripts
├── App.tsx / index.ts               # Unused default Expo template files (`main` uses `expo-router/entry`)
└── LICENSE                          # MIT License
```

---

## Getting Started

### Prerequisites

- **Node.js** (LTS recommended) and **npm**
- For **full on-device AI & face detection** (recommended):
  - **Android:** Android Studio + Android SDK, or a physical Android device with USB debugging enabled
  - **iOS:** macOS with Xcode (or build remotely with EAS Build)
- For **UI preview only**: the **Expo Go** app on your phone

### Installation

```bash
git clone <your-repo-url>
cd AcneScan
npm install
```

### Running the App

#### Option 1: Development Build (Full Features — Recommended)

Because this app uses native modules (`react-native-fast-tflite`, `react-native-nitro-modules`, `react-native-vision-camera`, and `react-native-vision-camera-face-detector`), run a native development build to enable real AI inference and live face alignment:

```bash
# Android (builds & installs on connected device/emulator)
npm run android

# iOS (macOS only)
npm run ios
```

Or build in the cloud with [EAS Build](https://docs.expo.dev/eas/index.md):

```bash
npx eas-cli@latest build --profile development --platform android
```

Once the dev build is installed, start Metro with:

```bash
npm start
```

#### Option 2: Expo Go (UI Preview & Fallback Mode)

```bash
npm start
```

Scan the QR code with Expo Go. The app automatically detects whether `NitroModules` is available at runtime:

### Expo Go vs. Development Build

| Feature | Development / Release Build | Expo Go |
| :--- | :---: | :---: |
| UI, Navigation, Tips, History, Directory | Full | Full |
| Camera Preview & Gallery Picker | `react-native-vision-camera` | `expo-camera` |
| Real-Time Face Alignment Detection | Yes (ML face detector) | Visual oval guide only |
| Photo Clarity Check | Yes | Yes |
| On-Device TFLite Acne Inference | Yes (`acne_model.tflite`) | Fallback (returns `Normal`, `92%`) |

---

## Useful Commands

```bash
npm start             # Start Expo development server
npm run android       # Build & run native Android app
npm run ios           # Build & run native iOS app
npm run web           # Start Expo web bundler
npx expo lint         # Run ESLint checks
npx tsc --noEmit      # Run TypeScript type checking
npx expo-doctor       # Check dependency & Expo config health
```

---

## Configuration

- **[`app.json`](app.json)**
  - **Name / Slug:** `AcneScan`
  - **Deep-link scheme:** `acnescan`
  - **Orientation / Style:** `portrait`, `light` UI
  - **Android package:** `com.himsdevelops.AcneScan`
  - **Android permissions:** `CAMERA`
  - **iOS:** `supportsTablet: true`
  - **Config plugins:** `react-native-fast-tflite`, `expo-router`, `expo-font`
- **[`metro.config.js`](metro.config.js)** — Registers `.tflite` as a bundleable asset extension (`config.resolver.assetExts.push('tflite')`) so `require('../../assets/acne_model.tflite')` works at build time.
- **[`tsconfig.json`](tsconfig.json)** — Extends `expo/tsconfig.base` with `"strict": true`.

---

## Design System

All visual tokens are centralized in [`src/theme/tokens.ts`](src/theme/tokens.ts) and paired with the **Dusty Mauve** background gradient (`#F3EFEA` → `#E6DDE3` → `#C9BAC4`):

- **Primary / Accent:** `#776B75` (pressed container: `#5E545C`)
- **Surface / Card:** `#F0EDE9` (highlight: `#E5DFE4`, bright input: `#FAF8F6`)
- **Text:** `#2F282E` (muted: `#6A5F68`)
- **Outline:** `#C9C0C7` / `#776B75`
- **Semantic:** Success `#2D6A4F`, Warning `#8C5400`, Error `#BA1A1A`
- **Typography:** **Nunito** (400 / 600 / 700 / 800) for headings & body copy, **Source Code Pro** (600) for numeric metrics like confidence percentages and scan progress.

---

## Current Limitations & Notes

- **In-Memory State:** User name, selected skin type, and scan history are stored in React Context (`src/context/AppStateContext.tsx`) and reset when the app restarts. Scan history starts with 3 seeded sample entries.
- **No Backend Authentication:** The Login and Register screens validate inputs locally and navigate into the app, without contacting a server or persisting accounts.
- **Sample Dermatologist Data:** The clinics listed in `src/app/(tabs)/dermatologists.tsx` are placeholder entries in Washington State for demonstration.
- **Native Modules Required for ML:** Real TFLite inference and VisionCamera face detection only run inside a development or release build where `NitroModules` is linked.
- **Unused Template Files:** `App.tsx` and `index.ts` are leftover files from the default Expo template; the app actually boots from `expo-router/entry` (`src/app/_layout.tsx`).
- **Scope of Detection:** The bundled model classifies three categories (`normal`, `whiteheads`, `blackheads`) targeting non-inflammatory acne patterns only—it does not detect inflammatory/cystic acne or other dermatological conditions.

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
