# 8. Users of the System

## 8.1 User Roles

Because AcneScan is a **privacy-first, offline, single-device mobile application** with no backend server or multi-tenant platform, there is no Administrator portal or remote Dermatologist login in v1.0. Instead, the system serves two variations of the primary end-user role:

| Role | Description |
|---|---|
| **Guest User** | Enters directly via **Continue as Guest** on the Login screen. Display name defaults to `'Alex'`. Has full access to scanning, tips, history (in-memory), and the clinic directory without entering an email or password. |
| **Named Local User** | Enters via the local Login or Register screen (no server account created). Provides a name or email prefix used solely to personalize the greeting on the Home dashboard during the session. |

Two non-human **secondary actors** interact with the app (matching the use case diagram in section 10.2):

- **Device Camera & Gallery:** Supplies live preview frames, captured photos, and library images subject to OS runtime permissions.
- **External OS Apps (Dialer / Maps):** Receive `tel:` and Google Maps URL intents triggered from the Dermatologists tab.

> **Why no Admin or Doctor role in v1.0?** An admin console or clinician portal requires user accounts, remote databases, authentication, and healthcare-data compliance infrastructure. Those were deliberately kept out of scope (section 2.3.2) to prioritize offline privacy and a focused semester deliverable.

## 8.2 Permissions Matrix

| Action / Capability | Guest User | Named Local User | External OS / Hardware |
|---|:---:|:---:|:---:|
| Access Login / Register screens | Yes | Yes | — |
| Capture face photo via camera (after OS permission) | Yes | Yes | Provides frame/photo |
| Import photo from device gallery (after OS permission) | Yes | Yes | Provides image URI |
| Run on-device clarity check & TFLite scan | Yes | Yes | — |
| View Result, Normal Result & Retake guidance | Yes | Yes | — |
| View, reopen & delete local scan history entries | Yes | Yes | — |
| Select and update skin type preference | Yes | Yes | — |
| View tailored skincare tips | Yes | Yes | — |
| Trigger clinic Call (`tel:`) or Google Maps link | Yes | Yes | Launches Dialer / Maps |
| Sync data to cloud / view other users' scans | No | No | — |
| Access backend admin reports or manage clinics | No | No | — |

## 8.3 Expected Technical Skill and Usage Profile

- **Technical skill required:** Basic smartphone literacy (granting camera permission, tapping a shutter button, browsing tabs). No technical or medical background is needed.
- **Typical session flow:**
  1. Launch app → tap **Continue as Guest** (or enter local profile).
  2. Home dashboard → tap **Start Scan** (or center Scan FAB).
  3. Hold face inside oval guide in natural daylight → capture photo.
  4. Review on-device analysis result (`Normal`, `Whiteheads`, or `Blackheads` + highlighted regions).
  5. Read tailored skincare tips or, for persistent issues, tap **Call** or **Map** on a clinic card.
- **Environment:** Typically used indoors near a window or soft room light, either online or completely offline.
