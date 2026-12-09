# Frontend Changes Required

The Django backend uses `snake_case` throughout — this is idiomatic for Python/DRF.
All API responses return `snake_case` field names. The frontend mock data uses `camelCase`.
You need a thin adapter layer so React never sees `snake_case` from the real API.

---

## 1. Install a case-conversion helper

```bash
npm install camelcase-keys
# or use the already-present lodash camelCase if you prefer
```

---

## 2. Add an Axios response interceptor

Create `src/lib/apiClient.ts` (or update your existing axios instance):

```ts
import axios from "axios";
import camelcaseKeys from "camelcase-keys";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000",
  withCredentials: false,
});

// Store tokens in memory (not localStorage) for security
let _access = "";
let _refresh = "";

export function setTokens(access: string, refresh: string) {
  _access = access;
  _refresh = refresh;
}

// Attach JWT on every request
api.interceptors.request.use((config) => {
  if (_access) config.headers.Authorization = `Bearer ${_access}`;
  return config;
});

// Convert snake_case → camelCase on every response
api.interceptors.response.use(
  (res) => {
    res.data = camelcaseKeys(res.data, { deep: true });
    return res;
  },
  async (err) => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry && _refresh) {
      original._retry = true;
      try {
        const { data } = await axios.post(
          `${original.baseURL ?? ""}/api/auth/token/refresh/`,
          { refresh: _refresh }
        );
        setTokens(data.access, _refresh);
        original.headers.Authorization = `Bearer ${data.access}`;
        return api(original);
      } catch {
        setTokens("", "");
      }
    }
    return Promise.reject(err);
  }
);
```

---

## 3. Update auth calls

Replace mock login/register with real API calls. Example for login:

```ts
// Before (mock)
const user = MOCK_USERS.find(u => u.email === email);

// After (real API)
const { data } = await api.post("/api/auth/login/", { email, password });
setTokens(data.access, data.refresh);
// data.user is already camelCase thanks to the interceptor
```

---

## 4. Field name mappings (snake_case → camelCase)

The interceptor handles this automatically, but for reference:

| Backend field | Frontend field (after interceptor) |
|---|---|
| `full_name` | `fullName` |
| `unit_number` | `unitNumber` |
| `building_name` | `buildingName` |
| `waste_type` | `wasteType` |
| `waste_type_label` | `wasteTypeLabel` |
| `zone_label` | `zoneLabel` |
| `iso_date` | `isoDate` |
| `reading_value` | `readingValue` |
| `usage_value` | `usageValue` |
| `change_pct` | `changePct` |
| `entry_date` | `entryDate` |
| `meter_reading` | `meterReading` |
| `daily_usage` | `dailyUsage` |
| `target_dollars` | `targetDollars` |
| `current_saved_dollars` | `currentSavedDollars` |
| `total_water_saved_l` | `totalWaterSavedL` |
| `total_electricity_saved_kwh` | `totalElectricitySavedKwh` |
| `water_this_month` | `waterThisMonth` |
| `elec_this_month` | `elecThisMonth` |
| `total_waste_reports` | `totalWasteReports` |
| `savings_score` | `savingsScore` |
| `recent_activity` | `recentActivity` |
| `elec_trend_7d` | `elecTrend7d` |

---

## 5. Building registration

The registration form must send `building_code` (not `buildingId`) to match the backend:

```ts
await api.post("/api/auth/register/", {
  full_name: form.fullName,
  email: form.email,
  phone: form.phone,
  building_code: form.buildingCode,   // <-- this field name, not buildingId
  unit_number: form.unitNumber,
  password: form.password,
  confirm_password: form.confirmPassword,
});
```

---

## 6. Add VITE_API_BASE_URL to your .env

```
VITE_API_BASE_URL=http://localhost:8000
```

---

## 7. No other changes needed

All routes match 1-to-1. The dashboard, waste reports, consumption, usage, and savings
pages only need their data-fetching hooks updated to call `api.*` instead of returning
mock data. The component logic and UI are unchanged.
