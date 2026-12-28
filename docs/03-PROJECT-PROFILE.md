# 3. Project Profile

> **Action required before final PDF submission:** Replace the `[TO BE PROVIDED]` cells below with your official university, team, guide, and demo details. All technical fields already match the repository.

| Item | Details |
|---|---|
| **Project title** | AcneScan: Offline On-Device Acne Screening Mobile Application |
| **Project type** | Capstone project |
| **Domain** | Mobile Health / Digital Skincare Awareness with On-Device Machine Learning |
| **Platform** | Cross-platform Mobile Application (Android & iOS via Expo) |
| **Team members** | [TO BE PROVIDED — Student name(s) and enrolment number(s)] |
| **Project guide** | [TO BE PROVIDED — Guide name and designation] |
| **Project coordinator** | [TO BE PROVIDED — Coordinator name] |
| **Department** | [TO BE PROVIDED — Department name] |
| **Institution** | [TO BE PROVIDED — Institution name] |
| **Academic year** | [TO BE PROVIDED — e.g., 2026–2027] |
| **Project duration** | [TO BE PROVIDED — e.g., 14 weeks (see section 5.4)] |
| **Mobile frontend** | Expo (`~58.1.2`), React Native (`0.88.2`), React (`19.3.0`), TypeScript (`~6.0.3`), Expo Router (`~58.1.1`) |
| **Back end** | None (100% offline, on-device architecture — see ADR-001 in section 9.3) |
| **Database / state** | In-memory React Context (`AppStateContext`); planned local SQLite schema in section 11 |
| **On-device ML** | TensorFlow Lite (`acne_model.tflite`, ~237 KB) via `react-native-fast-tflite` (`^3.0.1`) & `react-native-nitro-modules` (`^0.37.2`) |
| **Camera & detection** | `react-native-vision-camera` (`^5.2.5`), `react-native-vision-camera-face-detector` (`^2.1.0`), `expo-camera`, `expo-image-picker`, `expo-image-manipulator` |
| **Deployment / build** | Native dev/release build (Android Studio / EAS Build); UI preview via Expo Go |
| **Source code repository** | https://github.com/HimanshuDevelopezZ/AcneScan |
| **Live demo / APK** | [TO BE PROVIDED — Expo/EAS link or APK release URL, if published] |
| **Licence** | MIT License (`LICENSE`) |
