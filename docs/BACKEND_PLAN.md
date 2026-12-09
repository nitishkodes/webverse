# EcoTrack Backend Plan

> **Status**: Awaiting approval before any code is written.
> **Generated**: 2026-12-09

---

## 1. Route Map

Every route found in the frontend, classified by type.

| Route | Classification | Notes |
|---|---|---|
| `/` | IMPLEMENTED | Landing page — public |
| `/login` | IMPLEMENTED | Login form — public |
| `/signup` | IMPLEMENTED | Registration form — public |
| `/dashboard` | IMPLEMENTED | Home dashboard — authenticated |
| `/report-waste` | IMPLEMENTED | Waste report form + list — authenticated |
| `/consumption` | IMPLEMENTED | Consumption tracking + log form — authenticated |
| `/savings` | IMPLEMENTED | Savings record + goal editor — authenticated |
| `/my-usage` | IMPLEMENTED | Personal daily usage + editable table — authenticated |
| `/profile` | IMPLEMENTED | Profile editor — authenticated |
| `/404` | IMPLEMENTED | Not-found catch-all — public |
| `#features` | AMBIGUOUS | Anchor on landing page, no backend needed |
| `#how-it-works` | AMBIGUOUS | Anchor on landing page, no backend needed |
| `#top` | AMBIGUOUS | Scroll-to-top anchor, no backend needed |
| `#login` | AMBIGUOUS | Anchor on landing page CTA section, no backend needed |
| Terms link (→ `/404`) | AMBIGUOUS | Currently routes to 404; no terms page exists |
| Privacy link (→ `/404`) | AMBIGUOUS | Currently routes to 404; no privacy page exists |
| "Forgot password?" (→ `/404`) | AMBIGUOUS | Currently routes to 404; no reset page exists |
| "Staff Login" (→ `/404`) | AMBIGUOUS | Currently routes to 404; no staff page exists |

---

## 2. Inferred Domain Model

### Entity: User
Inferred from: `store.tsx` (UserProfile interface), `LoginPage.tsx`, `SignUpPage.tsx`, `ProfilePage.tsx`
Confidence: **High**

| Field | Type | Notes |
|---|---|---|
| `id` | UUID | Primary key |
| `email` | string (unique) | Login identifier |
| `full_name` | string | Display name |
| `phone` | string | Phone number |
| `building_code` | string (FK → Building) | e.g. `NT-420` |
| `unit_number` | string | e.g. `A-04` |
| `password` | hashed string | bcrypt / argon2 |
| `created_at` | datetime | Auto |
| `updated_at` | datetime | Auto |

---

### Entity: Building
Inferred from: `store.tsx` (BUILDING_DIRECTORY), `SignUpPage.tsx` (building code validation)
Confidence: **High**

| Field | Type | Notes |
|---|---|---|
| `id` | UUID | Primary key |
| `code` | string (unique) | e.g. `NT-420` |
| `name` | string | e.g. `North Tower` |
| `address` | string | Optional street address |
| `created_at` | datetime | Auto |

Seed data: `NT-420 → North Tower`, `SA-118 → South Annex`, `HC-085 → Harbor Center`, `CB-290 → Cedar Block`.

---

### Entity: WasteReport
Inferred from: `store.tsx` (WasteReport interface + wasteReports seed), `ReportWastePage.tsx`
Confidence: **High**

| Field | Type | Notes |
|---|---|---|
| `id` | UUID | Primary key |
| `user` | FK → User | Report author |
| `building` | FK → Building | Resolved from user's building_code at time of submission |
| `title` | string | Auto-generated: `{zone} · {waste_type_label}` |
| `waste_type` | enum | `wet`, `dry`, `plastic`, `e-waste`, `hazardous` |
| `waste_type_label` | string | Human label: `Wet`, `Dry`, etc. |
| `description` | text | Freeform description |
| `address` | string | Street + zone text |
| `coordinates` | string | `37.786° N, 122.393° W` format |
| `zone_label` | string | e.g. `DOCK B` |
| `status` | enum | `Reported`, `Assigned`, `Collected` |
| `thumbnail` | string (URL/path) | Photo — file upload or URL |
| `created_at` | datetime | Doubles as `timestamp` shown in UI |
| `updated_at` | datetime | Auto |

---

### Entity: ConsumptionReading
Inferred from: `store.tsx` (ConsumptionReading interface + consumptionReadings seed), `ConsumptionPage.tsx`
Confidence: **High**

| Field | Type | Notes |
|---|---|---|
| `id` | UUID | Primary key |
| `user` | FK → User | Who logged it |
| `building` | FK → Building | Building context |
| `mode` | enum | `water`, `electricity` |
| `iso_date` | date | Meter reading date |
| `reading_value` | decimal | Cumulative meter value (L or kWh) |
| `usage_value` | decimal | Delta from previous reading (computed or stored) |
| `unit` | enum | `L`, `kWh` (m³ input is converted to L on save) |
| `change_pct` | string | e.g. `-5.7%` — computed on save |
| `note` | string (nullable) | Meter label or note |
| `created_at` | datetime | Auto |

---

### Entity: UsageDailyEntry
Inferred from: `store.tsx` (UsageDailyEntry interface + DEFAULT_USAGE_DATA), `MyUsagePage.tsx`
Confidence: **High**

This is the personal daily meter log — distinct from the building-level ConsumptionReading. The frontend keys these as `{YYYY-MM}:{mode}` (e.g. `2026-12:water`).

| Field | Type | Notes |
|---|---|---|
| `id` | UUID | Primary key |
| `user` | FK → User | Owner |
| `mode` | enum | `water`, `electricity` |
| `entry_date` | date | Calendar date of reading |
| `meter_reading` | decimal | Cumulative reading |
| `daily_usage` | decimal | Computed delta (backend recalculates when a row is updated) |
| `note` | string | Description |
| `created_at` | datetime | Auto |
| `updated_at` | datetime | Auto |

---

### Entity: SavingsGoal
Inferred from: `store.tsx` (SavingsGoalState interface), `SavingsRecordPage.tsx`
Confidence: **High**

One record per user (upsert pattern).

| Field | Type | Notes |
|---|---|---|
| `id` | UUID | Primary key |
| `user` | OneToOne → User | |
| `target_dollars` | integer | Q4 cost savings target (USD) |
| `current_saved_dollars` | integer | Computed or manually set |
| `total_water_saved_l` | integer | 6-month cumulative L |
| `total_electricity_saved_kwh` | integer | 6-month cumulative kWh |
| `updated_at` | datetime | Auto |

---

## 3. Inferred Features Per Page

| Page / Route | Features |
|---|---|
| **Landing** `/` | Public marketing page. Hero, features, how-it-works, stats band, CTA. Reads `lastUpdated`, `user.buildingName` from state (no auth required for display). No write operations. |
| **Login** `/login` | Email + password form. Submits → JWT pair returned. Redirects to `/dashboard`. "Forgot password?" and "Staff Login" links currently go to 404. |
| **Sign Up** `/signup` | Full registration form: name, email, phone, building code (validated against Building table), unit number, password + confirm, terms checkbox. On success → JWT pair + redirect to `/dashboard`. |
| **Dashboard** `/dashboard` | Auth required. Aggregate stat cards (water reading, electricity reading, waste report count, savings score). Quick actions (navigate to report-waste, consumption). Recent activity feed (derived from waste reports + consumption readings). Static 7-day electricity bar chart (data from consumption readings). |
| **Report Waste** `/report-waste` | Auth required. Create waste report (form): waste type, description, photo upload (file), GPS coordinates (browser geolocation), address, zone label. List own past reports with status badge. Status can be cycled (Reported → Assigned → Collected) via button click. |
| **Consumption** `/consumption` | Auth required. Toggle water/electricity. Date range filter (7d, 30d, 90d). Summary cards (today, week, month, change %). Bar chart of daily usage. Log new meter reading form (date, value, unit, note). Past readings table (all readings for selected mode, sortable by date). |
| **Savings Record** `/savings` | Auth required. Set/edit Q4 savings goal (target dollars). Summary cards: total water saved, total electricity saved, estimated cost saved. Static SVG line chart (actual vs baseline). Progress bar toward goal. Milestone badges (hardcoded 4, 3 earned). Monthly savings history table (hardcoded rows — backend should provide these). |
| **My Usage** `/my-usage` | Auth required. Private personal daily usage. Month selector (prev/next/dropdown). Water/electricity toggle. Summary cards (total, avg, highest day, lowest day). Line chart (SVG, dynamic from entries). Editable table of daily entries (inline edit meter reading + note, save per row). Add today's reading form. Export CSV (client-side). |
| **Profile** `/profile` | Auth required. Edit: full name, email, phone, building code, unit number. Save changes. Right panel: assigned meter space info + stats (active waste reports, meter readings logged). |
| **404** `/404` | Public. JSON `{"detail": "Not found."}` for API paths; HTML 404 for catch-all non-API. |

---

## 4. Auth Requirements

### Public routes (no token required)
- `GET /` (landing)
- `POST /api/auth/register/`
- `POST /api/auth/login/`
- `POST /api/auth/token/refresh/`
- `GET /api/schema/`, `GET /api/docs/`

### Authenticated routes (Bearer JWT required)
- All `/dashboard`, `/report-waste`, `/consumption`, `/savings`, `/my-usage`, `/profile` pages and all their API counterparts

### Role-based UI
The frontend shows no admin-specific UI. The "Staff Login" link goes to 404, implying a staff/admin role exists but is not yet implemented in the frontend. We will add an `is_staff` boolean on the User model and an `IsStaff` permission class, but no frontend pages will reference it yet.

### Auth fields

**Register** (`POST /api/auth/register/`):
- `full_name` (string)
- `email` (string, unique)
- `phone` (string)
- `building_code` (string, validated against Building table)
- `unit_number` (string)
- `password` (string, min 8 chars)
- `confirm_password` (string, must match)

**Login** (`POST /api/auth/login/`):
- `email` (string)
- `password` (string)

**Response** (both):
```json
{
  "access": "<jwt>",
  "refresh": "<jwt>",
  "user": { "id": "...", "email": "...", "full_name": "...", ... }
}
```

---

## 5. Proposed API

**Convention**: The API will use **snake_case** throughout (both request fields and response fields). This matches DRF defaults and Django's field naming. The frontend currently uses camelCase in its TypeScript types but reads from localStorage, not a live API — the React code will need a thin adapter layer when wired to the backend, documented in `FRONTEND_CHANGES.md`.

**Base path**: `/api/`  
**Auth**: JWT Bearer token (`Authorization: Bearer <access_token>`)

---

### Auth endpoints

| Method | Path | Request Body | Response | Auth | Used by |
|---|---|---|---|---|---|
| POST | `/api/auth/register/` | `{full_name, email, phone, building_code, unit_number, password, confirm_password}` | `{access, refresh, user}` | None | SignUpPage |
| POST | `/api/auth/login/` | `{email, password}` | `{access, refresh, user}` | None | LoginPage |
| POST | `/api/auth/token/refresh/` | `{refresh}` | `{access}` | None | (interceptor) |
| POST | `/api/auth/logout/` | `{refresh}` | `204` | Bearer | AppShell logout button |
| GET | `/api/auth/me/` | — | `{id, email, full_name, phone, building_code, building_name, unit_number}` | Bearer | ProfilePage, AppShell |
| PATCH | `/api/auth/me/` | `{full_name?, email?, phone?, building_code?, unit_number?}` | updated `user` object | Bearer | ProfilePage save |
| POST | `/api/auth/change-password/` | `{old_password, new_password, confirm_password}` | `204` | Bearer | (future; not in UI yet) |

---

### Buildings

| Method | Path | Request Body | Response | Auth | Used by |
|---|---|---|---|---|---|
| GET | `/api/buildings/` | — | `[{code, name, address}]` | None | SignUpPage building code validation |
| GET | `/api/buildings/{code}/` | — | `{code, name, address}` | None | Validation |

---

### Waste Reports

| Method | Path | Request Body | Response | Auth | Used by |
|---|---|---|---|---|---|
| GET | `/api/waste-reports/` | — | `[WasteReport]` (paginated, ordered by `-created_at`) | Bearer | ReportWastePage list |
| POST | `/api/waste-reports/` | `{waste_type, description, address, coordinates, zone_label, thumbnail?}` | `WasteReport` | Bearer | ReportWastePage form submit |
| GET | `/api/waste-reports/{id}/` | — | `WasteReport` | Bearer | (detail) |
| PATCH | `/api/waste-reports/{id}/status/` | `{status}` | `WasteReport` | Bearer | ReportWastePage status badge cycle |
| DELETE | `/api/waste-reports/{id}/` | — | `204` | Bearer | (not in UI yet) |

**WasteReport shape**:
```json
{
  "id": "uuid",
  "title": "Loading Dock B · Plastic",
  "waste_type": "plastic",
  "waste_type_label": "Plastic",
  "description": "...",
  "address": "420 Harrison St · Loading Dock B",
  "building_name": "North Tower",
  "coordinates": "37.786° N, 122.393° W",
  "zone_label": "DOCK B",
  "status": "Reported",
  "thumbnail": "https://...",
  "created_at": "2026-12-08T19:40:00Z"
}
```

**Thumbnail upload**: multipart/form-data with an `image` field. Backend stores to `MEDIA_ROOT/waste_thumbnails/`. URL returned in `thumbnail` field.

---

### Consumption Readings

| Method | Path | Request Body | Response | Auth | Used by |
|---|---|---|---|---|---|
| GET | `/api/consumption/` | `?mode=water&limit=7` | `[ConsumptionReading]` (ordered by `-iso_date`) | Bearer | ConsumptionPage chart + table |
| POST | `/api/consumption/` | `{mode, iso_date, reading_value, unit, note?}` | `ConsumptionReading` | Bearer | ConsumptionPage log form |
| GET | `/api/consumption/{id}/` | — | `ConsumptionReading` | Bearer | (detail) |
| GET | `/api/consumption/summary/` | `?mode=water` | `{today, week, month, change_pct}` | Bearer | ConsumptionPage summary cards |

**ConsumptionReading shape**:
```json
{
  "id": "uuid",
  "mode": "water",
  "iso_date": "2026-12-08",
  "date_label": "Dec 8, 2026",
  "short_label": "Dec 8",
  "reading_value": 14280,
  "usage_value": 410,
  "unit": "L",
  "change_pct": "-5.7%",
  "note": "Sub-meter W-01 · Lobby",
  "created_at": "2026-12-08T21:00:00Z"
}
```

---

### Savings Goal

| Method | Path | Request Body | Response | Auth | Used by |
|---|---|---|---|---|---|
| GET | `/api/savings/goal/` | — | `SavingsGoal` | Bearer | SavingsRecordPage |
| PUT | `/api/savings/goal/` | `{target_dollars}` | `SavingsGoal` | Bearer | SavingsRecordPage goal editor |
| GET | `/api/savings/history/` | — | `[{month, water_saved_l, electricity_saved_kwh, cost_saved_usd, change_pct}]` | Bearer | SavingsRecordPage monthly table |

**SavingsGoal shape**:
```json
{
  "target_dollars": 1600,
  "current_saved_dollars": 1190,
  "total_water_saved_l": 18450,
  "total_electricity_saved_kwh": 2640
}
```

---

### Daily Usage (My Usage)

| Method | Path | Request Body | Response | Auth | Used by |
|---|---|---|---|---|---|
| GET | `/api/usage/` | `?mode=water&month=2026-12` | `[UsageDailyEntry]` ordered by `-entry_date` | Bearer | MyUsagePage table + chart |
| POST | `/api/usage/` | `{mode, entry_date, meter_reading, note?}` | `UsageDailyEntry` | Bearer | MyUsagePage "Add today's reading" |
| PATCH | `/api/usage/{id}/` | `{meter_reading?, note?}` | `UsageDailyEntry` | Bearer | MyUsagePage inline row save |

**UsageDailyEntry shape**:
```json
{
  "id": "uuid",
  "mode": "water",
  "entry_date": "2026-12-08",
  "date_label": "Dec 8, 2026",
  "short_label": "DEC 8",
  "meter_reading": 3420,
  "daily_usage": 380,
  "note": "Standard weekday"
}
```

`daily_usage` is recomputed server-side on every PATCH by diffing `meter_reading` from the preceding entry for that user+mode.

---

### Dashboard aggregates

| Method | Path | Request Body | Response | Auth | Used by |
|---|---|---|---|---|---|
| GET | `/api/dashboard/` | — | `{water_this_month, elec_this_month, total_waste_reports, savings_score, recent_activity[]}` | Bearer | HomeDashboardPage |

---

## 6. Assumptions & Open Questions

### Assumptions made

1. **Snake_case API, camelCase frontend**: The backend returns snake_case. The React frontend currently reads from localStorage (not a live API), so no frontend changes break any existing behavior. When the team wires the frontend to this API, a thin camelCase adapter (axios interceptor or a utility) will be needed. This is documented in `FRONTEND_CHANGES.md`.

2. **Single tenant per user**: Each user belongs to one building and one unit. There is no multi-unit or multi-building concept implied by the UI.

3. **Status cycling is user-initiated**: The `cycleWasteStatus` action in the frontend lets any authenticated user cycle their own report's status (Reported → Assigned → Collected). We will restrict `PATCH /api/waste-reports/{id}/status/` to the report's owner, unless a staff flag is set.

4. **SavingsGoal is one-per-user**: The `SavingsGoal` model is a OneToOne with User. The backend initializes it on registration with defaults.

5. **Savings history is per-user computed data**: The monthly savings history table (Jul–Dec 2026) shown in `SavingsRecordPage` has hardcoded rows in the frontend. The backend will compute and store these monthly aggregates as a `MonthlySavingsSummary` model, populated by a scheduled computation or by the seed command.

6. **Photo upload for waste reports**: The frontend reads files via FileReader and stores base64 in state. The backend will accept multipart file upload; the frontend will need a small change to POST FormData instead of JSON (noted in `FRONTEND_CHANGES.md`).

7. **Geolocation coordinates are stored as a string**: The frontend stores them as `"37.786° N, 122.393° W"`. The backend stores this as-is in a `CharField`. We do not parse into separate lat/lng fields since the UI never queries by proximity.

8. **UsageDailyEntry recalculation**: On PATCH of a daily entry's `meter_reading`, the backend recomputes `daily_usage` by subtracting the previous day's `meter_reading`. This matches the frontend logic in `updateUsageEntry`.

9. **Dashboard savings score (88/100)**: This appears hardcoded in the frontend. The backend will return a computed value: `round((current_saved_dollars / target_dollars) * 100)`, capped at 100. If no goal is set, returns 0.

10. **No real-time features**: The frontend says "Static Snapshot" throughout. No WebSockets or push are needed.

11. **SQLite for local dev, PostgreSQL for production**: Settings will be split accordingly via env var `DATABASE_URL`.

12. **JWT access token lifetime**: 60 minutes. Refresh token: 7 days. These are sane defaults that can be overridden via env vars.

13. **Rate limiting**: Auth endpoints (`/register/`, `/login/`) will be limited to 10 requests per minute per IP using `django-ratelimit`.

14. **Image storage**: Local `MEDIA_ROOT` for dev; production would use S3 (not implemented but left as a stub env var `USE_S3=false`).

15. **`m3` → `L` conversion**: Performed server-side during `ConsumptionReading` creation (multiply by 1000), consistent with frontend logic.

---

### Open Questions

**Q1**: Should the "Forgot password?" flow be built as part of this phase, even though the frontend currently routes it to `/404`? 
*Conservative assumption*: Build the backend endpoints (`/api/auth/password-reset/request/` and `/api/auth/password-reset/confirm/`) but leave the UI wired to 404 for now. Endpoints are listed in `FRONTEND_CHANGES.md` as future.

**Q2**: Should `cycleWasteStatus` be restricted to the report owner, or should any authenticated user be able to change any report's status (e.g., building staff)?
*Conservative assumption*: Owner-only for now. A staff flag overrides this later.

**Q3**: The savings history table rows (Jul–Dec 2026) are hardcoded in the frontend. Should the backend compute these from actual consumption data, or store them as a separate manually-updated record?
*Conservative assumption*: Seed them as `MonthlySavingsSummary` rows, computed from consumption data at seed time. The API returns them computed from real data going forward.

**Q4**: The 7-day trend chart on the dashboard (bar chart) shows electricity data only. Should the dashboard API return both water and electricity series?
*Conservative assumption*: Return both; the frontend can pick which to render.

---

## 7. Proposed Django App Structure

```
backend/
├── config/                   # Project config package
│   ├── settings/
│   │   ├── base.py
│   │   ├── dev.py
│   │   └── prod.py
│   ├── urls.py
│   ├── wsgi.py
│   └── asgi.py
├── apps/
│   ├── accounts/             # Custom User, auth, buildings
│   ├── waste/                # WasteReport
│   ├── consumption/          # ConsumptionReading
│   ├── usage/                # UsageDailyEntry
│   └── savings/              # SavingsGoal, MonthlySavingsSummary
├── Dockerfile
├── docker-compose.yml
├── requirements.txt
├── .env.example
└── manage.py
```

---

## 8. Tech Stack Summary

| Component | Choice |
|---|---|
| Framework | Django 5.x + Django REST Framework 3.15 |
| Auth | djangorestframework-simplejwt (JWT) |
| Schema / Docs | drf-spectacular (OpenAPI 3 + Swagger UI) |
| Filtering | django-filter |
| File uploads | Pillow + Django FileField |
| Rate limiting | django-ratelimit |
| Testing | pytest + pytest-django + factory-boy |
| DB (dev) | SQLite |
| DB (prod) | PostgreSQL (via DATABASE_URL env) |
| Container | Docker + docker-compose |

---

*Stop here — waiting for approval before writing any code.*
