# 12. GUI Design (Real Device Screenshots & Wireframe)

## 12.1 Design Approach

The images below are **real Android screenshots** captured on a **Samsung Galaxy S24 FE (`SM_S721B`, 1080×2340)** running AcneScan via Expo Go (plus one wireframe for the transient `/analyzing` spinner screen). They showcase the **Dusty Mauve** design system (`frontend/mobile/src/theme/tokens.ts`):

- **Calm, low-stress palette:** Soft warm gradient backdrop (`#F3EFEA` → `#E6DDE3` → `#C9BAC4`), off-white rounded cards (`#F0EDE9`), muted mauve primary actions (`#776B75`), and dark plum ink (`#2F282E`).
- **Clear visual hierarchy:** Custom extracted brand mark (`logo-mark.png`) and wordmark (`logo-wordmark.png`), Nunito headings/body copy, and Source Code Pro for numeric confidence readouts.
- **Consistent navigation:** Floating bottom navigation bar (`BottomNavBar`) with four tabs and an elevated center **Scan FAB**; task screens use `TaskHeader` with back/close buttons and a centered title pill.
- **Complete states:** Screens cover loading skeletons, empty lists, inline validation errors, permission-denied recovery, and poor-lighting retake guidance — not only the happy path.

*(All screens except section 12.6 are genuine captures from a physical Android device; section 12.6 retains its wireframe because the Expo Go fallback resolves `/analyzing` too quickly to capture cleanly without a native TFLite run. The small floating gear icon visible in the top-right corner of the screenshots is the Expo Go developer menu overlay, which does not appear in release builds.)*

## 12.2 Screen Map

| # | Screen(s) | Route(s) | Capture Type | Users |
|---|---|---|---|---|
| 12.3 | Login / Guest, Validation Error & Register | `/`, `/register` | Real device | Guest, Named Local User |
| 12.4 | Home Dashboard & Skin Type Selector | `/(tabs)`, `/skin-type` | Real device | Guest, Named Local User |
| 12.5 | Face Capture | `/capture` | Real device | Guest, Named Local User |
| 12.6 | On-Device Analyzing | `/analyzing` | Wireframe (transient) | Guest, Named Local User |
| 12.7 | Acne Result & Normal Result | `/result`, `/normal-result` | Real device | Guest, Named Local User |
| 12.8 | Skincare Tips Tab | `/(tabs)/tips` | Real device | Guest, Named Local User |
| 12.9 | Scan History (Populated & Empty) & Dermatologists | `/(tabs)/history`, `/(tabs)/dermatologists` | Real device | Guest, Named Local User |

## 12.3 Login, Validation & Register

![Login and Register screen wireframes](screens/01-login-register.png)

**Users:** All users (Guest or Named Local User)  
**Purpose:** Let users personalize their local name via Login/Register or jump straight in offline as a guest.  
**Main elements:** Brand lockup (`logo-mark.png` + `logo-wordmark.png`), Email/Password inputs (with password visibility toggle), Login CTA, Register link, dedicated **Continue as Guest** card, and `TaskHeader` with wordmark on Register.  
**States and validation:**
- Login shows an inline error banner if email or password is empty.
- Register validates non-empty name, email, and password **≥ 8 characters** before proceeding.
- Error banner clears automatically as soon as the user types again.  
**State/module links:** `setUserName` (`AppStateContext`), `router.replace('/(tabs)')`.

## 12.4 Home Dashboard & Skin Type Selector

![Home dashboard and skin type real screenshots](screens/02-home-dashboard.png)

**Users:** All users  
**Purpose:** Primary landing hub showing a time-based greeting, quick scan launch, last scan preview, skin-type shortcut, tip of the day, and privacy/disclaimer notices — paired with the five-option **Skin Type** radio selector (`/skin-type`).  
**Main elements:** Status row with `logo-wordmark.png` · *Offline AI*, Quick Skin Check card with `logo-mark.png` + **Start Scan** button, Last Scan card with `See all` link, Skin Type shortcut card, Tip of the Day card, `BottomNavBar` with elevated Scan FAB, and radio cards (`Oily`, `Dry`, `Combination`, `Normal`, `Sensitive`) with **Save**.  
**States and validation:**
- **Loading state:** `ScreenSkeleton` displays pulsing rounded placeholders while fonts load and briefly on tab mount.
- **Empty last scan state:** Shows `"No scans yet. Start your first offline scan above."` if all history entries are deleted.
- **Unsaved skin type:** Selection remains local until **Save** is pressed; backing out discards changes cleanly.  
**State/module links:** Reads `userName`, `skinType`, `scans[0]`; updates via `setSkinType` (`AppStateContext`).

## 12.5 Face Capture & Permission State

![Face capture and permission wireframes](screens/03-capture-camera.png)

**Users:** All users  
**Purpose:** Guide users to capture an evenly lit, centered front-facing photo or pick an image from the gallery.  
**Main elements:** `TaskHeader` with alignment progress pill (`85%` aligning / `100%` aligned), camera viewport with breathing dashed oval guide, Lighting Tips card, Flip / Shutter / Torch circular controls, and **Choose from Gallery** button.  
**States and validation:**
- **Aligned state (dev builds):** Oval border and pill animate to green (`Face aligned`, `100%`) when centered and facing forward.
- **Permission denied state:** Displays camera-off placeholder with **Allow Camera** CTA, disables shutter/flip/torch buttons, and keeps **Choose from Gallery** usable.
- **Expo Go state:** Shows visual oval guide without live ML alignment detection.  
**State/module links:** `setPendingPhoto` (`AppStateContext`), `VisionFaceCamera` / `CameraView`, `expo-image-picker`.

## 12.6 On-Device Analyzing

![Analyzing screen wireframe](screens/04-analyzing.png)

**Users:** All users  
**Purpose:** Display calm progress feedback while EXIF normalization, clarity checking, and 5-region TFLite inference run locally.  
**Main elements:** `TaskHeader` with close (`×`) button, captured photo preview with pulsing white ring + centered spinner, status card with pulsing skeleton bars, and privacy pill (*"Your photos stay on your phone"*).  
**States and validation:**
- Automatically cancels pending async routing if the user closes/backs out mid-analysis.
- Routes to `/retake` if photo URI is missing, image fails clarity check, or any preprocessing/model error occurs.  
**State/module links:** `getDefaultFaceBox`, `checkFaceClarity`, `analyzeSkin`, `addScan`.

## 12.7 Acne Result & Normal Result

![Result and normal result wireframes](screens/05-result-and-normal.png)

**Users:** All users  
**Purpose:** Communicate the screening outcome clearly, calmly, and honestly with actionable next steps.  
**Main elements:**
- **Acne Result (`/result`):** Scanned photo with `SkinScribbleOverlay` highlighting flagged regions, result vector badge (`Whiteheads` or `Blackheads`), clamped confidence pill (`50%–99%`), animated progress bar, 3 pattern-specific tips, CTAs to **View Skincare Tips** and **Find Dermatologists**, and disclaimer pill.
- **Normal Result (`/normal-result`):** Photo with **Clear & Balanced** badge, highlighted outcome card (`Normal` — *Great skin day!*), 3 basic maintenance tips, **Done** button, and disclaimer pill.  
**States and validation:** Falls back to a user silhouette placeholder if reopened from a seeded history entry with no `imageUri`.  
**State/module links:** Route params + `pendingPhoto` / `scans[0]` fallback.

## 12.8 Skincare Tips Tab

![Skincare tips real screenshot](screens/06-retake-and-tips.png)

**Users:** All users  
**Purpose:** Provide product-neutral skincare habits tailored to the user's selected skin type (`/(tabs)/tips`). *(When a captured photo fails `checkFaceClarity()`, users are routed to `/retake` showing an `"Image is not clear"` card, 3 lighting tips, and a **Retake** button.)*  
**Main elements:** Header with editable skin-type chip (`Combination`), Daily Routine, Do's and Don'ts, Lifestyle, highlighted *When to See a Dermatologist* card, and disclaimer pill.  
**States and validation:** Tips tab displays `ScreenSkeleton` briefly on mount and reflects any skin-type change immediately upon returning from `/skin-type`.

## 12.9 Scan History (Populated & Empty) & Dermatologists

![History populated, empty state, and dermatologists real screenshots](screens/07-history-skin-type-dermatologists.png)

**Users:** All users  
**Purpose:** Browse/manage past scans, inspect the empty state after deleting entries, and contact sample clinics.  
**Main elements:**
- **History (`/(tabs)/history`):** Total count badge (`3` populated / `0` empty), chronological scan cards (thumbnail/placeholder, status pill, date, delete button), tap-to-reopen.
- **Empty state:** Displays clock badge, *"No scans yet"*, explanation, and **Start Scan** CTA once all scans are deleted.
- **Dermatologists (`/(tabs)/dermatologists`):** Clinic cards with doctor name, clinic, city, **Call** (`tel:`) button, and **Map** (Google Maps) button.  
**State/module links:** `scans`, `deleteScan`, `Linking.openURL`.
