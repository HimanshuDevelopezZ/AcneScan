# 11. Database Design

## 11.1 Choice of Storage and Database Justification

**Current v1.0 state:** AcneScan intentionally ships **without a remote database server or cloud storage** (ADR-001 in section 9.3). All runtime state lives **in memory** inside `AppStateContext` (`frontend/mobile/src/context/AppStateContext.tsx`):

- `userName` (string, defaults to `'Alex'`)
- `skinType` (`SkinTypeOption`, defaults to `'Combination'`)
- `scans` (`ScanRecord[]`, initialized with 3 sample demonstration entries)
- `pendingPhoto` (`PendingPhoto | null`, transient photo handoff from `/capture` to `/analyzing`)

**Why no PostgreSQL / MongoDB backend?** A cloud database would require user authentication, encrypted image uploads, server hosting costs, and ongoing GDPR/DPDP compliance — directly contradicting the project's privacy-first, offline-only goal.

**Recommended local persistence for v2.0 (`expo-sqlite`):** To persist scan history and preferences across app restarts *without* sacrificing offline privacy, **SQLite** (relational, embedded on-device) is the strongest fit over key-value AsyncStorage or a NoSQL store because:

- Each scan maps cleanly to **one parent record** (`scan_records`) and **five regional prediction rows** (`region_predictions`) with `ON DELETE CASCADE`.
- Structured numeric columns (`confidence`, `acne_score`, `prob_*`) make trend queries and summary reports (section 13) straightforward and reliable.
- SQLite stays zero-cost, serverless, and strictly inside app-private device storage.

## 11.2 Entity-Relationship Diagram

![Entity-relationship diagram](diagrams/er-diagram.png)

The diagram maps the exact runtime data structures in v1.0 to the equivalent four-table **logical / planned local SQLite schema**. The `Status Notice` banner explicitly indicates that no database engine is connected in v1.0 yet.

Compare this relational view with the application-level TypeScript type diagram in section 10.1.

## 11.3 Data Dictionary (Planned Local SQLite Schema)

All IDs use UUID strings (`TEXT`) except auto-incremented `region_predictions.id`. Dates are stored as ISO-8601 UTC strings (`TEXT`).

### 11.3.1 `user_profile`

Stores the local profile preference (maps to `userName` and `skinType` in `AppStateContext.tsx`).

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `TEXT` | Primary key | Unique local profile identifier (UUID) |
| `display_name` | `TEXT` | `NOT NULL` | Name shown in Home greeting (defaults to `'Alex'`) |
| `email` | `TEXT` | `UNIQUE`, nullable | Optional local email entered in Login/Register |
| `skin_type` | `TEXT` | `NOT NULL`, `CHECK` in (`Oily`, `Dry`, `Combination`, `Normal`, `Sensitive`) | Selected skin type used to tailor skincare tips |
| `is_guest` | `INTEGER` | `NOT NULL`, `DEFAULT 1` | `1` for Guest mode, `0` for named local profile |
| `created_at` | `TEXT` | `NOT NULL` | Profile creation timestamp (ISO-8601 UTC) |

### 11.3.2 `scan_records`

Stores one row per completed scan (maps to `ScanRecord` in `AppStateContext.tsx`).

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `TEXT` | Primary key | Unique scan identifier (e.g., `scan-<timestamp>` or UUID) |
| `user_id` | `TEXT` | `NOT NULL`, FK → `user_profile(id)` | Owning local profile |
| `label` | `TEXT` | `NOT NULL`, `CHECK` in (`Normal`, `Whiteheads`, `Blackheads`) | Top-level scan verdict displayed in UI |
| `confidence` | `INTEGER` | `NOT NULL`, `CHECK` (`50 <= confidence <= 99`) | Clamped display confidence percentage |
| `acne_score` | `REAL` | `NOT NULL`, `CHECK` (`0.0 <= acne_score <= 1.0`) | Raw averaged score `avg(whiteheads) + avg(blackheads)` |
| `image_uri` | `TEXT` | Nullable | Local device file URI of normalized JPEG (never a cloud URL) |
| `scanned_at` | `TEXT` | `NOT NULL` | Scan date/time (ISO-8601 UTC) |

### 11.3.3 `region_predictions`

Stores the five per-region TFLite model outputs for each scan (maps to `SkinResult.regions` in `analyzeSkin.ts`; v1.0 keeps only flagged region names in `ScanRecord.regions`).

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `INTEGER` | Primary key, `AUTOINCREMENT` | Unique regional prediction row ID |
| `scan_id` | `TEXT` | `NOT NULL`, FK → `scan_records(id)` `ON DELETE CASCADE` | Parent scan record |
| `region_name` | `TEXT` | `NOT NULL`, `CHECK` in (`forehead`, `left cheek`, `right cheek`, `nose`, `chin`) | One of the 5 standardized facial zones |
| `top_label` | `TEXT` | `NOT NULL`, `CHECK` in (`normal`, `whiteheads`, `blackheads`) | Highest-probability class for that zone |
| `prob_normal` | `REAL` | `NOT NULL` | Model probability for `normal` (`0.0..1.0`) |
| `prob_whiteheads` | `REAL` | `NOT NULL` | Model probability for `whiteheads` (`0.0..1.0`) |
| `prob_blackheads` | `REAL` | `NOT NULL` | Model probability for `blackheads` (`0.0..1.0`) |
| — | — | `UNIQUE(scan_id, region_name)` | Guarantees at most one row per zone per scan |

### 11.3.4 `dermatologist_clinics`

Maps to the static `CLINICS` array in `frontend/mobile/src/app/(tabs)/dermatologists.tsx`.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `TEXT` | Primary key | Clinic identifier (e.g., `clinic-1`) |
| `doctor_name` | `TEXT` | `NOT NULL` | Dermatologist display name |
| `clinic_name` | `TEXT` | `NOT NULL` | Clinic name |
| `location` | `TEXT` | `NOT NULL` | City / region text |
| `phone_url` | `TEXT` | `NOT NULL` | Dialer URI (`tel:+...`) |
| `map_query` | `TEXT` | `NOT NULL` | Search string passed to Google Maps URL |

## 11.4 Relationships and Recommended Indexes

| Parent table | Child table | Relationship | Foreign key | Notes |
|---|---|---|---|---|
| `user_profile` | `scan_records` | `1 : 0..*` | `scan_records.user_id` | One local profile accumulates zero or more scans |
| `scan_records` | `region_predictions` | `1 : 5` | `region_predictions.scan_id` | Fixed 5 facial zones per real TFLite scan; `ON DELETE CASCADE` removes orphan rows |

Recommended indexes once SQLite is introduced:

- `idx_scan_records_user_date` on `scan_records(user_id, scanned_at DESC)` — speeds up Home's latest scan lookup and History chronological list.
- `idx_scan_records_label` on `scan_records(label)` — speeds up trend/summary reports (section 13).
- `idx_region_predictions_scan` on `region_predictions(scan_id)` — speeds up Result overlay loading.

## 11.5 Non-Obvious Design Notes

- **Local file URIs, never BLOBs:** Storing `image_uri` instead of raw JPEG bytes inside SQLite keeps the database tiny and fast, and allows deleting the photo file when a scan is deleted.
- **Separate `acne_score` and `confidence`:** Storing the un-clamped `acne_score` (`0..1`) preserves exact model output for future threshold tuning and reports, while `confidence` (`50..99`) mirrors the user-facing badge.
- **Seeded demonstration records in v1.0:** `INITIAL_SCANS` inside `AppStateContext.tsx` seeds three sample scans (Dec 11, Dec 4, Nov 26, 2026) with no `imageUri` so reviewers immediately see realistic History and Home cards on first launch.
