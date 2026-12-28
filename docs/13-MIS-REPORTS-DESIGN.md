# 13. MIS Reports Design

In a traditional multi-user business system, Management Information System (MIS) reports serve platform administrators. Because AcneScan is an **offline, single-user personal skincare app** with no central server or admin role (section 8.1), MIS reports are scoped as **personal skin-progress summary views** designed to run strictly on-device from local scan history.

> **Implementation status note:** In v1.0, the app implements the raw **Scan History** list and total scan **count badge** (`/(tabs)/history`). The four analytical reports below (`R1`–`R4`) are the **proposed design specification** to be enabled once persistent local SQLite storage (section 11.1) is connected. All rows in the sample layouts are illustrative.

## 13.1 Report Catalogue

| ID | Report | Main User | Purpose |
|---|---|---|---|
| R1 | Personal Scan Summary | End User | Track total scans and distribution of `Normal`, `Whiteheads`, and `Blackheads` over time |
| R2 | Facial Region Frequency | End User | Identify which facial zones (`forehead`, cheeks, `nose`, `chin`) are flagged most often |
| R3 | Confidence & Score Trend | End User | Observe how averaged `acne_score` and confidence change across consecutive scans |
| R4 | Retake & Lighting Quality Log | End User / Developer (QA) | Spot recurring lighting or framing issues leading to rejected photos |

## 13.2 Common Design Standards

| Aspect | Standard |
|---|---|
| **Privacy** | Generated 100% locally on the device; no aggregated data is sent to any external server. |
| **Filters** | Date range selector (default: last 30 days) and optional verdict filter. |
| **Scoring rule** | Reports `R1`–`R3` include only completed scans stored in `scan_records`. Preview fallback entries (Expo Go) should be flagged `is_preview = 1` and excluded from trend averages. |
| **Output format** | Compact mobile summary cards on screen, optional printable PDF / CSV local export saved via OS share sheet (user-initiated only). |
| **Footer** | Displays selected date range, generated timestamp, and the non-diagnostic disclaimer. |

## 13.3 R1: Personal Scan Summary Report

| Item | Design |
|---|---|
| **Purpose** | Summarize how many scans occurred in a period and the breakdown by verdict |
| **Input parameters** | Date range (e.g., last 30 days / 90 days), optional skin-type tag |
| **Source table** | `scan_records` |
| **Grouping / sorting** | Grouped by `label`; ordered by scan count descending |

**Sample layout (illustrative)**

| Verdict | Scan Count | Share (%) | Avg. Display Confidence (%) |
|---|--:|--:|--:|
| Normal | 5 | 50.0% | 89% |
| Blackheads | 3 | 30.0% | 83% |
| Whiteheads | 2 | 20.0% | 78% |
| **Total** | **10** | **100.0%** | **85%** |

## 13.4 R2: Facial Region Frequency Report

| Item | Design |
|---|---|
| **Purpose** | Highlight which facial zones are most frequently flagged as non-normal so users can notice recurring patterns |
| **Input parameters** | Date range, pattern filter (`whiteheads` / `blackheads` / both) |
| **Source tables** | `scan_records` joined with `region_predictions` |
| **Grouping / sorting** | Grouped by `region_name`; sorted by flagged count descending |

**Sample layout (illustrative)**

| Facial Region | Scans Analyzed | Flagged Non-Normal | Most Common Pattern | Avg. `acne_score` (Zone) |
|---|--:|--:|---|--:|
| Nose | 10 | 4 | Blackheads | 0.44 |
| Forehead | 10 | 3 | Blackheads | 0.36 |
| Chin | 10 | 2 | Whiteheads | 0.28 |
| Left Cheek | 10 | 1 | Whiteheads | 0.19 |
| Right Cheek | 10 | 1 | Normal | 0.17 |

## 13.5 R3: Confidence & Score Trend Report

| Item | Design |
|---|---|
| **Purpose** | Help users track whether their gentle skincare routine coincides with clearer readings over consecutive weeks |
| **Input parameters** | Date range, period grouping (`scan` / `week` / `month`) |
| **Source table** | `scan_records` |
| **Sorting** | Chronological (`scanned_at ASC`) |

**Sample layout (illustrative)**

| Scan Date | Verdict | `acne_score` (0.00–1.00) | Confidence (%) | Flagged Regions |
|---|---|--:|--:|---|
| 26 Nov 2026 | Normal | 0.18 | 82% | — |
| 04 Dec 2026 | Whiteheads | 0.61 | 61% | Left Cheek, Chin |
| 11 Dec 2026 | Blackheads | 0.56 | 56% | Forehead, Nose |
| 18 Dec 2026 | Normal | 0.22 | 78% | — |

## 13.6 R4: Retake & Lighting Quality Log

| Item | Design |
|---|---|
| **Purpose** | Track why photos were rejected by `checkFaceClarity()` so users (and developers during QA) can improve lighting guidance |
| **Input parameters** | Date range, rejection reason |
| **Source** | Local clarity-gate event log (optional future table) |
| **Output format** | Summary count card inside an optional Diagnostics view |

**Sample layout (illustrative)**

| Rejection Reason | Trigger Condition (`analyzeSkin.ts`) | Count (Last 30 Days) | Share (%) |
|---|---|--:|--:|
| Too dark | `mean < 12` | 3 | 50.0% |
| Covered / flat / blurry | `stdDev < 2.5` | 2 | 33.3% |
| Overexposed / blown out | `mean > 250` | 1 | 16.7% |
| **Total** | — | **6** | **100.0%** |
