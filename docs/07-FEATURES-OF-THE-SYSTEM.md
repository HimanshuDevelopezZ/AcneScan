# 7. Features of the System

## 7.1 User Features (Guest & Named Local User)

Because AcneScan is a single-user offline app with no admin dashboard or separate clinician portal, both Guest and Named Local Users share the full feature set (with only the display name differing):

- **Flexible local onboarding:** Enter immediately via **Continue as Guest** or provide a local name/email via Login or Register to personalize the greeting.
- **Guided photo capture:**
  - Animated breathing oval guide with green lock-in feedback when centered and facing forward (native dev builds).
  - Front/rear camera toggle and rear-camera flashlight (torch) toggle.
  - Photo library import (`expo-image-picker`) for analyzing existing photos.
- **Automatic photo quality gate:** Rejects pitch-black, blown-out, or covered/flat images and navigates to the Retake screen with three clear lighting tips.
- **Five-region on-device screening:** Evaluates forehead, left cheek, right cheek, nose, and chin locally using `acne_model.tflite` (~237 KB) and shows:
  - Classified pattern (`Normal`, `Whiteheads`, or `Blackheads`).
  - Clamped confidence percentage (`50%–99%`) and animated progress bar.
  - Region-level scribble markers (`SkinScribbleOverlay`) on affected areas.
- **Personalized, product-neutral skincare guidance:** Choose among *Oily*, *Dry*, *Combination*, *Normal*, or *Sensitive* skin to tailor Daily Routine, Do's & Don'ts, Lifestyle, and *When to See a Dermatologist* cards.
- **Local scan history:** View past scans, inspect total scan count, tap any entry to reopen its detailed result screen, or delete entries individually.
- **Dermatologist contact handoff:** One-tap **Call** (`tel:`) and **Map** (Google Maps search) actions on sample clinic cards.

## 7.2 Platform-Wide Features

- **100% offline inference:** Works in airplane mode with zero server latency or mobile data usage.
- **Graceful Expo Go compatibility:** Detects `NitroModules` at runtime so evaluators can test UI, navigation, and camera preview without compiling native code.
- **Calm, consistent design system:** Dusty Mauve gradient backdrop, custom brand assets (`logo-mark.png`, `logo-wordmark.png`), Nunito + Source Code Pro typography, staggered card entrance animations (`AnimatedEntrance`), tactile spring buttons (`PrimaryButton`), and pulsing skeleton loaders (`ScreenSkeleton`).
- **Accessibility touches:** Meaningful `accessibilityLabel` attributes on icon buttons, headers, wordmarks, camera controls, and delete actions; radio roles/states on skin-type options.
- **Clear medical framing:** Non-diagnostic disclaimer pills placed on Home, Result, Normal Result, and Tips screens.

## 7.3 Privacy and Security Features

| Area | Current Implementation |
|---|---|
| **Photo privacy / data minimization** | Photos never leave the device. There are no cloud upload endpoints, analytics SDKs, or remote image buckets. |
| **Zero stored secrets** | No API keys, JWT secrets, database passwords, or `.env` files exist in the app or repository. |
| **Minimal OS permissions** | Requests only camera access (`CAMERA`) and on-demand photo-library permission (`expo-image-picker`), showing alert guidance if denied. |
| **Local form validation** | Login checks non-empty email and password; Register requires name, email, and password length ≥ 8 characters before proceeding. |
| **ML input validation** | `checkFaceClarity()` rejects extreme luminance (`mean < 12` or `> 250`) and flat/covered inputs (`stdDev < 2.5`) before calling the TFLite model. `getDefaultFaceBox()` clamps crop coordinates strictly inside image bounds. |
| **Safe external links** | `Map` URLs encode query text with `encodeURIComponent()`; `Call` links use fixed `tel:` clinic strings. |
| **Safe error handling** | Inference or preprocessing exceptions in `analyzing.tsx` are caught and routed gracefully to `/retake` instead of crashing the app. |

## 7.4 Known Security and Privacy Gaps

Honest disclosure of current limitations (revisited in section 14.4):

- **No real authentication or password hashing:** Login and Register validate format only on the client and do not authenticate against a credential store or hash passwords. Entering any non-empty email/password logs in locally.
- **Unencrypted temporary image cache:** Captured and EXIF-normalized JPEG files remain in the OS app cache directory during the session; explicit cleanup after scanning is not yet implemented.
- **No encrypted persistent storage:** If local SQLite persistence is added in the future, sensitive scan records should be stored in app-private storage (optionally encrypted via OS keystore / SQLCipher).
- **No model training data privacy audit yet:** Confirm consent/licensing and anonymization of the offline training dataset in `ml/data/README.md` before any public release.
- **No rate limiting or server-side controls:** Not applicable today because no backend exists, though it would be required if cloud sync is introduced later.
