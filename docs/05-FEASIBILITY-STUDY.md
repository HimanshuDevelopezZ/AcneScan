# 5. Feasibility Study

## 5.1 Technical Feasibility

Running lightweight image classification on-device in React Native is well-supported today and is fully demonstrated by the working prototype in `frontend/mobile/`:

- **Model footprint:** `acne_model.tflite` is only **~237 KB**, small enough to bundle directly inside the app binary with negligible download impact.
- **Inference pipeline:** Cropping and resizing 5 small patches (`160×160` RGB) via `expo-image-manipulator` and running `model.runSync()` via `react-native-fast-tflite` executes cleanly on modern smartphones without GPU servers or internet connectivity.
- **Graceful preview fallback:** Checking `TurboModuleRegistry.get('NitroModules') != null` lets evaluators preview navigation and UI even on standard Expo Go when native build tooling is unavailable.
- **Main technical risk:** Native module compatibility across Expo SDK upgrades and camera orientation differences across Android vendors — mitigated by pinning versions in `package-lock.json` and normalizing EXIF orientation before cropping.

## 5.2 Economic Feasibility

AcneScan is highly economical because it eliminates server and cloud infrastructure costs:

| Cost Item | Estimated Cost (v1.0) | Notes |
|---|---|---|
| Cloud servers / inference GPUs | **Rs. 0 / month** | All inference runs locally on the user's phone |
| Database / image storage | **Rs. 0 / month** | No cloud DB or photo upload bucket |
| Core frameworks & libraries | **Rs. 0** | Expo, React Native, TFLite, VisionCamera, Google Fonts are open source |
| Development tooling | **Rs. 0** | VS Code, Git/GitHub, Android Studio are free |
| Optional store publishing | Play Store one-time fee / Apple Developer annual fee | Only needed if publishing publicly beyond APK/capstone demo |

## 5.3 Operational Feasibility

- **Minimal user effort:** Users can tap **Continue as Guest** and run a scan in three taps (Home → Start Scan → Shutter) without creating an account or verifying an email.
- **Guided capture:** An animated oval guide, lighting tips, and automatic clarity rejection reduce user mistakes (dark photos, covered lens, extreme tilt).
- **Calm, non-alarmist UX:** Avoids medical jargon, explains results gently, offers brand-neutral habits, and directs persistent concerns to a dermatologist.
- **Zero operations burden:** Because there are no live servers, there are no server outages, database migrations, or uptime monitoring requirements.

## 5.4 Schedule Feasibility

A realistic 14-week single-semester capstone schedule aligns with the project's modular structure:

| Phase | Weeks | Key Milestones |
|---|---|---|
| **1. Research & Planning** | Weeks 1–2 | Problem definition, scope, privacy-first architecture, UI wireframes |
| **2. ML Exploration & Model Export** | Weeks 3–5 | Dataset preparation, 5-region approach, model training, `.tflite` export |
| **3. Core Mobile App & Design System** | Weeks 6–8 | Expo Router screens, Dusty Mauve tokens, animations, brand assets |
| **4. Camera & On-Device Integration** | Weeks 9–10 | VisionCamera face detector, EXIF normalization, clarity check, TFLite hookup |
| **5. Testing, Polish & Edge Cases** | Weeks 11–12 | Permission flows, Expo Go fallback, lighting/clarity edge cases, type checks |
| **6. Documentation & Final Review** | Weeks 13–14 | Complete `docs/01`–`14`, diagrams, wireframes, README fresh-clone check, guide review |

*(Adjust week numbers to match your actual academic calendar if needed.)*

## 5.5 Legal and Ethical Feasibility

- **Non-diagnostic framing:** AcneScan explicitly states that it offers *general guidance only, not a medical diagnosis*, avoiding false medical claims and regulatory misclassification as a certified medical device.
- **Data minimization & privacy:** Facial photos are never transmitted off the device, reducing exposure under privacy regulations (such as India's DPDP Act or GDPR principles of data minimization and purpose limitation).
- **Permissions transparency:** Camera and photo-library permissions are requested only when needed, with clear fallback alerts if denied.
- **Dataset & software licensing:** All frontend dependencies carry permissive open-source licences (MIT / Apache 2.0). Dataset licensing and attribution for `acne_model.tflite` will be documented explicitly in `ml/data/README.md` and section 6.9 once training files are added.
- **Bias & fairness awareness:** Skin-tone lighting checks (`checkFaceInOval`) and acne classification models can perform unevenly across skin tones and lighting conditions; honest error analysis across skin tones is identified as an essential requirement before any real-world deployment.

## 5.6 Risks and Mitigation Plan

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Poor lighting / blurry photos causing inaccurate labels | High | Medium | Automatic clarity gate (`checkFaceClarity`) routes unclear images to `/retake` with lighting guidance |
| Misinterpretation as medical diagnosis | Medium | High | Prominent disclaimer pills on Home, Result, Normal Result, and Tips screens + dermatologist escalation card |
| Native build breakage with VisionCamera / Nitro | Medium | High | Pin versions in `package-lock.json`; keep Expo Go fallback path clean; test fresh `prebuild` |
| Static face-box crop misalignment on off-center gallery photos | Medium | Medium | Oval guide for camera captures; future upgrade will feed ML face bounds straight to `analyzeSkin()` |
| Data loss on app restart (in-memory state) | High | Low–Med | Clearly disclosed in UI notes and README; local SQLite persistence planned in section 14.5 |
| Skin-tone / dataset bias | Medium | High | Document dataset distribution in `ml/`; evaluate per-class & error cases before clinical claims |

## 5.7 Overall Conclusion

AcneScan is **technically, economically, operationally, legally, and schedule-wise feasible** as a semester capstone project. The offline-first design keeps recurring cost at zero, directly protects user facial privacy, and delivers a polished, testable end-to-end mobile experience.
