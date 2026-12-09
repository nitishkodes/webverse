import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

export const IMAGES = {
  dashboardPreview:
    'https://lh3.googleusercontent.com/aida/ALJJyrAAx8TeJ7RChXfW_6ntl_aUKj3eRW0n9MSJsWwsltzM4qE3vjbsZ2Suy3bhbFqYhuqDr8kIsjTz6Tl-nDHCkybZkEt3L6B5LR-9qOt4or6ZcHEb7CRtV4Dn21tYliq9gwBHIZgB9cE0wb3XucnPCi238Z1Vo2WDwqhdw8iwzvIDD6lB9vwpwCzyVCg2210HszqMJ7Y8a3Uy0wRyG-_GmBwi6HQHitmGQO1-SJOm8oOujraNOw4IeNxIB2XvuQBiiKzcibAb',
  wastePlasticThumb:
    'https://lh3.googleusercontent.com/aida/ALJJyrBkrDODfgfJPPMIwhIBKUVX7sDFkGvCrf2Y8qFbHslbT6UgbuJbd81b5_22YAR9UeN1rr2GB90ayxA5FcHRJbvK_J-2NeJXJL2x7hGu7mX9kQ3C8mMu04Sqn7PRaLHM2HnIyd-QsGtAq_p5vFRzUVrjr8nKUBovRpksmSPp2lfjsg0nKxw-bfqEPpZEmBTi7b68Oqw1xOTNnArGenoi2hyUuEQ7bn5uPD_9YqP07eZ-pWysUa4D7HMqFvCSb8M',
  wasteEwasteThumb:
    'https://lh3.googleusercontent.com/aida/ALJJyrBD2rAdJFDfRJA9jY4FUAuJbbAZgRCcEe2r6-oQMiTEkcabwgEzQb4xChWMmZOfjzNzlgltx1Ogl8wvyJOvHeEvn1Edk2H2pfVYpLXLC4VBzGfWTNP3NED8iidhn_-mrYC3U-yp3EZKA2lE9I2e8vHLXOyu7Flq7n_uBHPStQs44a5BoloE_OpVYW04cCijAuefEqGRYzhbCsc9XCZAgO91bnE0SArmRgxXjXDXVUTN6B57622UhgY4byVyYQ',
  wasteMapDark:
    'https://lh3.googleusercontent.com/aida/ALJJyrCYOV7B3u6CBZGCuUyCo_SFnfglR0HwvpcfFU1vSZN9RfcJEHPl_DpmeTIwIUPau7ooOlrQ5FV2-BgK-NjXoOk4Jp1EzYG7mrsYR2_8m5mtDD3CsE0UqOX_jkc7P3JjhWDzeYCOeYF9Ql0arQFlC-auMZbksLiuTmNmbTDp9_TuG1L36wfKwqZtjIuRp6ECjstgclr85a9jkAeRXyvcMcpwK-fl0GQ1t-UlYGgxjstbDRnT2-ozzGo',
} as const;

export const BUILDING_DIRECTORY: Record<string, string> = {
  'NT-420': 'North Tower',
  'SA-118': 'South Annex',
  'HC-085': 'Harbor Center',
  'CB-290': 'Cedar Block',
};

export function resolveBuildingName(code: string): string {
  const upper = code.trim().toUpperCase();
  return BUILDING_DIRECTORY[upper] || `Building ${upper}`;
}

export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ET';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export type WasteType = 'wet' | 'dry' | 'plastic' | 'e-waste' | 'hazardous';
export type WasteStatus = 'Reported' | 'Assigned' | 'Collected';

export interface WasteReport {
  id: string;
  title: string;
  wasteType: WasteType;
  wasteTypeLabel: string;
  description: string;
  address: string;
  buildingName: string;
  coordinates: string;
  zoneLabel: string;
  status: WasteStatus;
  timestamp: string;
  thumbnail: string;
}

export type UtilityMode = 'water' | 'electricity';

export interface ConsumptionReading {
  id: string;
  mode: UtilityMode;
  isoDate: string;
  dateLabel: string;
  shortLabel: string;
  readingValue: number;
  usageValue: number;
  unit: 'L' | 'kWh' | 'm3';
  changePct: string;
  note?: string;
}

export interface UsageDailyEntry {
  id: string;
  dateLabel: string;
  shortLabel: string;
  meterReading: number;
  dailyUsage: number;
  note: string;
}

export interface UserProfile {
  fullName: string;
  email: string;
  phone: string;
  buildingCode: string;
  buildingName: string;
  unitNumber: string;
}

export interface SavingsGoalState {
  targetDollars: number;
  currentSavedDollars: number;
  totalWaterSavedL: number;
  totalElectricitySavedKwh: number;
}

export interface EcoTrackState {
  isAuthenticated: boolean;
  user: UserProfile;
  lastUpdated: string;
  wasteReports: WasteReport[];
  consumptionReadings: ConsumptionReading[];
  savingsGoal: SavingsGoalState;
  usageData: Record<string, UsageDailyEntry[]>;
}

const STORAGE_KEY = 'ecotrack_state_v1';

const DEFAULT_USAGE_DATA: Record<string, UsageDailyEntry[]> = {
  '2026-12:water': [
    { id: 'w-12-08', dateLabel: 'Dec 8, 2026', shortLabel: 'DEC 8', meterReading: 3420, dailyUsage: 380, note: 'Standard weekday' },
    { id: 'w-12-07', dateLabel: 'Dec 7, 2026', shortLabel: 'DEC 7', meterReading: 3040, dailyUsage: 392, note: 'Weekend low load' },
    { id: 'w-12-06', dateLabel: 'Dec 6, 2026', shortLabel: 'DEC 6', meterReading: 2648, dailyUsage: 406, note: 'Laundry cycle' },
    { id: 'w-12-05', dateLabel: 'Dec 5, 2026', shortLabel: 'DEC 5', meterReading: 2242, dailyUsage: 432, note: 'Dishwasher & prep' },
    { id: 'w-12-04', dateLabel: 'Dec 4, 2026', shortLabel: 'DEC 4', meterReading: 1810, dailyUsage: 418, note: 'Normal occupancy' },
    { id: 'w-12-03', dateLabel: 'Dec 3, 2026', shortLabel: 'DEC 3', meterReading: 1392, dailyUsage: 455, note: 'Guest visit' },
    { id: 'w-12-02', dateLabel: 'Dec 2, 2026', shortLabel: 'DEC 2', meterReading: 937, dailyUsage: 485, note: 'Peak morning draw' },
    { id: 'w-12-01', dateLabel: 'Dec 1, 2026', shortLabel: 'DEC 1', meterReading: 452, dailyUsage: 452, note: 'Month start' },
  ],
  '2026-11:water': [
    { id: 'w-11-30', dateLabel: 'Nov 30, 2026', shortLabel: 'NOV 30', meterReading: 3654, dailyUsage: 420, note: 'Month close' },
    { id: 'w-11-29', dateLabel: 'Nov 29, 2026', shortLabel: 'NOV 29', meterReading: 3234, dailyUsage: 445, note: 'Weekend cleaning' },
    { id: 'w-11-28', dateLabel: 'Nov 28, 2026', shortLabel: 'NOV 28', meterReading: 2789, dailyUsage: 460, note: 'Standard occupancy' },
    { id: 'w-11-27', dateLabel: 'Nov 27, 2026', shortLabel: 'NOV 27', meterReading: 2329, dailyUsage: 472, note: 'Evening laundry' },
    { id: 'w-11-26', dateLabel: 'Nov 26, 2026', shortLabel: 'NOV 26', meterReading: 1857, dailyUsage: 448, note: 'Routine usage' },
    { id: 'w-11-25', dateLabel: 'Nov 25, 2026', shortLabel: 'NOV 25', meterReading: 1409, dailyUsage: 492, note: 'Building flush test' },
    { id: 'w-11-24', dateLabel: 'Nov 24, 2026', shortLabel: 'NOV 24', meterReading: 917, dailyUsage: 465, note: 'Normal flow' },
    { id: 'w-11-23', dateLabel: 'Nov 23, 2026', shortLabel: 'NOV 23', meterReading: 452, dailyUsage: 452, note: 'Baseline' },
  ],
  '2026-10:water': [
    { id: 'w-10-31', dateLabel: 'Oct 31, 2026', shortLabel: 'OCT 31', meterReading: 3890, dailyUsage: 465, note: 'Month close' },
    { id: 'w-10-30', dateLabel: 'Oct 30, 2026', shortLabel: 'OCT 30', meterReading: 3425, dailyUsage: 480, note: 'Standard weekday' },
    { id: 'w-10-29', dateLabel: 'Oct 29, 2026', shortLabel: 'OCT 29', meterReading: 2945, dailyUsage: 495, note: 'Filter rinse' },
    { id: 'w-10-28', dateLabel: 'Oct 28, 2026', shortLabel: 'OCT 28', meterReading: 2450, dailyUsage: 470, note: 'Routine usage' },
    { id: 'w-10-27', dateLabel: 'Oct 27, 2026', shortLabel: 'OCT 27', meterReading: 1980, dailyUsage: 510, note: 'Peak load' },
    { id: 'w-10-26', dateLabel: 'Oct 26, 2026', shortLabel: 'OCT 26', meterReading: 1470, dailyUsage: 488, note: 'Laundry cycle' },
    { id: 'w-10-25', dateLabel: 'Oct 25, 2026', shortLabel: 'OCT 25', meterReading: 982, dailyUsage: 492, note: 'Weekend load' },
    { id: 'w-10-24', dateLabel: 'Oct 24, 2026', shortLabel: 'OCT 24', meterReading: 490, dailyUsage: 490, note: 'Baseline' },
  ],
  '2026-12:electricity': [
    { id: 'e-12-08', dateLabel: 'Dec 8, 2026', shortLabel: 'DEC 8', meterReading: 186.4, dailyUsage: 19.6, note: 'Off-peak HVAC' },
    { id: 'e-12-07', dateLabel: 'Dec 7, 2026', shortLabel: 'DEC 7', meterReading: 166.8, dailyUsage: 21.4, note: 'Weekend low load' },
    { id: 'e-12-06', dateLabel: 'Dec 6, 2026', shortLabel: 'DEC 6', meterReading: 145.4, dailyUsage: 22.8, note: 'Laundry dryer' },
    { id: 'e-12-05', dateLabel: 'Dec 5, 2026', shortLabel: 'DEC 5', meterReading: 122.6, dailyUsage: 24.0, note: 'Workstation day' },
    { id: 'e-12-04', dateLabel: 'Dec 4, 2026', shortLabel: 'DEC 4', meterReading: 98.6, dailyUsage: 23.1, note: 'Standard load' },
    { id: 'e-12-03', dateLabel: 'Dec 3, 2026', shortLabel: 'DEC 3', meterReading: 75.5, dailyUsage: 25.4, note: 'Evening heating' },
    { id: 'e-12-02', dateLabel: 'Dec 2, 2026', shortLabel: 'DEC 2', meterReading: 50.1, dailyUsage: 28.1, note: 'Peak evening draw' },
    { id: 'e-12-01', dateLabel: 'Dec 1, 2026', shortLabel: 'DEC 1', meterReading: 22.0, dailyUsage: 22.0, note: 'Month start' },
  ],
  '2026-11:electricity': [
    { id: 'e-11-30', dateLabel: 'Nov 30, 2026', shortLabel: 'NOV 30', meterReading: 194.4, dailyUsage: 23.2, note: 'Month close' },
    { id: 'e-11-29', dateLabel: 'Nov 29, 2026', shortLabel: 'NOV 29', meterReading: 171.2, dailyUsage: 24.8, note: 'Weekend HVAC' },
    { id: 'e-11-28', dateLabel: 'Nov 28, 2026', shortLabel: 'NOV 28', meterReading: 146.4, dailyUsage: 25.6, note: 'Normal load' },
    { id: 'e-11-27', dateLabel: 'Nov 27, 2026', shortLabel: 'NOV 27', meterReading: 120.8, dailyUsage: 24.2, note: 'Routine usage' },
    { id: 'e-11-26', dateLabel: 'Nov 26, 2026', shortLabel: 'NOV 26', meterReading: 96.6, dailyUsage: 26.0, note: 'Peak cooking' },
    { id: 'e-11-25', dateLabel: 'Nov 25, 2026', shortLabel: 'NOV 25', meterReading: 70.6, dailyUsage: 24.4, note: 'Standard weekday' },
    { id: 'e-11-24', dateLabel: 'Nov 24, 2026', shortLabel: 'NOV 24', meterReading: 46.2, dailyUsage: 23.4, note: 'Off-peak cycle' },
    { id: 'e-11-23', dateLabel: 'Nov 23, 2026', shortLabel: 'NOV 23', meterReading: 22.8, dailyUsage: 22.8, note: 'Baseline' },
  ],
  '2026-10:electricity': [
    { id: 'e-10-31', dateLabel: 'Oct 31, 2026', shortLabel: 'OCT 31', meterReading: 205.0, dailyUsage: 24.5, note: 'Month close' },
    { id: 'e-10-30', dateLabel: 'Oct 30, 2026', shortLabel: 'OCT 30', meterReading: 180.5, dailyUsage: 25.8, note: 'Workstation day' },
    { id: 'e-10-29', dateLabel: 'Oct 29, 2026', shortLabel: 'OCT 29', meterReading: 154.7, dailyUsage: 26.4, note: 'HVAC cooling' },
    { id: 'e-10-28', dateLabel: 'Oct 28, 2026', shortLabel: 'OCT 28', meterReading: 128.3, dailyUsage: 25.0, note: 'Routine usage' },
    { id: 'e-10-27', dateLabel: 'Oct 27, 2026', shortLabel: 'OCT 27', meterReading: 103.3, dailyUsage: 27.1, note: 'Peak afternoon' },
    { id: 'e-10-26', dateLabel: 'Oct 26, 2026', shortLabel: 'OCT 26', meterReading: 76.2, dailyUsage: 26.2, note: 'Dryer cycle' },
    { id: 'e-10-25', dateLabel: 'Oct 25, 2026', shortLabel: 'OCT 25', meterReading: 50.0, dailyUsage: 25.0, note: 'Weekend load' },
    { id: 'e-10-24', dateLabel: 'Oct 24, 2026', shortLabel: 'OCT 24', meterReading: 25.0, dailyUsage: 25.0, note: 'Baseline' },
  ],
};

const DEFAULT_STATE: EcoTrackState = {
  isAuthenticated: true,
  user: {
    fullName: 'Maya Chen',
    email: 'operator@ecotrack.io',
    phone: '+1 (415) 555-0194',
    buildingCode: 'NT-420',
    buildingName: 'North Tower',
    unitNumber: 'A-04',
  },
  lastUpdated: 'Dec 8, 2026 · 21:00 PST',
  wasteReports: [
    {
      id: 'wr-1',
      title: 'Loading Dock B · Plastic',
      wasteType: 'plastic',
      wasteTypeLabel: 'Plastic',
      description: 'Two full commercial bins of sorted HDPE and PET containers ready for dock pickup.',
      address: '420 Harrison St · Loading Dock B',
      buildingName: 'North Tower',
      coordinates: '37.786° N, 122.393° W',
      zoneLabel: 'DOCK B',
      status: 'Reported',
      timestamp: 'Dec 8, 2026 · 19:40',
      thumbnail: IMAGES.wastePlasticThumb,
    },
    {
      id: 'wr-2',
      title: 'Server Room 2F · E-Waste',
      wasteType: 'e-waste',
      wasteTypeLabel: 'E-Waste',
      description: 'Decommissioned UPS batteries and Cat6 cable spools boxed for certified e-waste hauler.',
      address: '420 Harrison St · Floor 2',
      buildingName: 'North Tower',
      coordinates: '37.786° N, 122.393° W',
      zoneLabel: 'FLOOR 2',
      status: 'Assigned',
      timestamp: 'Dec 8, 2026 · 14:15',
      thumbnail: IMAGES.wasteEwasteThumb,
    },
    {
      id: 'wr-3',
      title: 'Floor 4 Pantry · Wet',
      wasteType: 'wet',
      wasteTypeLabel: 'Wet',
      description: 'Compostable organics and coffee grounds bin weighed at 18.4 kg prior to haul.',
      address: '420 Harrison St · Floor 4',
      buildingName: 'North Tower',
      coordinates: '37.786° N, 122.393° W',
      zoneLabel: 'FLOOR 4',
      status: 'Collected',
      timestamp: 'Dec 7, 2026 · 17:30',
      thumbnail: IMAGES.wastePlasticThumb,
    },
  ],
  consumptionReadings: [
    { id: 'cw-8', mode: 'water', isoDate: '2026-12-08', dateLabel: 'Dec 8, 2026', shortLabel: 'Dec 8', readingValue: 14280, usageValue: 410, unit: 'L', changePct: '-5.7%', note: 'Sub-meter W-01 · Lobby' },
    { id: 'cw-7', mode: 'water', isoDate: '2026-12-07', dateLabel: 'Dec 7, 2026', shortLabel: 'Dec 7', readingValue: 13870, usageValue: 435, unit: 'L', changePct: '+1.2%', note: 'Evening check' },
    { id: 'cw-6', mode: 'water', isoDate: '2026-12-06', dateLabel: 'Dec 6, 2026', shortLabel: 'Dec 6', readingValue: 13435, usageValue: 430, unit: 'L', changePct: '-3.4%', note: 'Weekend load' },
    { id: 'cw-5', mode: 'water', isoDate: '2026-12-05', dateLabel: 'Dec 5, 2026', shortLabel: 'Dec 5', readingValue: 13005, usageValue: 445, unit: 'L', changePct: '-3.3%', note: 'Regular draw' },
    { id: 'cw-4', mode: 'water', isoDate: '2026-12-04', dateLabel: 'Dec 4, 2026', shortLabel: 'Dec 4', readingValue: 12560, usageValue: 460, unit: 'L', changePct: '-6.1%', note: 'Routine meter log' },
    { id: 'cw-3', mode: 'water', isoDate: '2026-12-03', dateLabel: 'Dec 3, 2026', shortLabel: 'Dec 3', readingValue: 12100, usageValue: 490, unit: 'L', changePct: '-3.9%', note: 'Filter backwash' },
    { id: 'cw-2', mode: 'water', isoDate: '2026-12-02', dateLabel: 'Dec 2, 2026', shortLabel: 'Dec 2', readingValue: 11610, usageValue: 510, unit: 'L', changePct: '+2.4%', note: 'Peak weekday' },

    { id: 'ce-8', mode: 'electricity', isoDate: '2026-12-08', dateLabel: 'Dec 8, 2026', shortLabel: 'Dec 8', readingValue: 1840, usageValue: 58.4, unit: 'kWh', changePct: '-4.1%', note: 'Electricity Meter M-02 · North Wing' },
    { id: 'ce-7', mode: 'electricity', isoDate: '2026-12-07', dateLabel: 'Dec 7, 2026', shortLabel: 'Dec 7', readingValue: 1781.6, usageValue: 59.2, unit: 'kWh', changePct: '-3.6%', note: 'Weekend optimization' },
    { id: 'ce-6', mode: 'electricity', isoDate: '2026-12-06', dateLabel: 'Dec 6, 2026', shortLabel: 'Dec 6', readingValue: 1722.4, usageValue: 61.4, unit: 'kWh', changePct: '-2.8%', note: 'Lighting schedule' },
    { id: 'ce-5', mode: 'electricity', isoDate: '2026-12-05', dateLabel: 'Dec 5, 2026', shortLabel: 'Dec 5', readingValue: 1661.0, usageValue: 63.2, unit: 'kWh', changePct: '-4.2%', note: 'HVAC setback' },
    { id: 'ce-4', mode: 'electricity', isoDate: '2026-12-04', dateLabel: 'Dec 4, 2026', shortLabel: 'Dec 4', readingValue: 1597.8, usageValue: 66.0, unit: 'kWh', changePct: '-5.7%', note: 'Standard weekday' },
    { id: 'ce-3', mode: 'electricity', isoDate: '2026-12-03', dateLabel: 'Dec 3, 2026', shortLabel: 'Dec 3', readingValue: 1531.8, usageValue: 70.0, unit: 'kWh', changePct: '+4.5%', note: 'Peak chillers' },
    { id: 'ce-2', mode: 'electricity', isoDate: '2026-12-02', dateLabel: 'Dec 2, 2026', shortLabel: 'Dec 2', readingValue: 1461.8, usageValue: 67.0, unit: 'kWh', changePct: '-1.8%', note: 'Baseline meter' },
  ],
  savingsGoal: {
    targetDollars: 1600,
    currentSavedDollars: 1190,
    totalWaterSavedL: 18450,
    totalElectricitySavedKwh: 2640,
  },
  usageData: DEFAULT_USAGE_DATA,
};

function formatNowTimestamp(): string {
  const now = new Date();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const m = months[now.getMonth()];
  const d = now.getDate();
  const y = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${m} ${d}, ${y} · ${hh}:${mm}`;
}

function loadState(): EcoTrackState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<EcoTrackState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      user: { ...DEFAULT_STATE.user, ...(parsed.user || {}) },
      savingsGoal: { ...DEFAULT_STATE.savingsGoal, ...(parsed.savingsGoal || {}) },
      usageData: { ...DEFAULT_USAGE_DATA, ...(parsed.usageData || {}) },
      wasteReports: Array.isArray(parsed.wasteReports) && parsed.wasteReports.length > 0 ? parsed.wasteReports : DEFAULT_STATE.wasteReports,
      consumptionReadings:
        Array.isArray(parsed.consumptionReadings) && parsed.consumptionReadings.length > 0
          ? parsed.consumptionReadings
          : DEFAULT_STATE.consumptionReadings,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface EcoTrackContextValue {
  state: EcoTrackState;
  login: (email: string) => void;
  signup: (payload: {
    fullName: string;
    email: string;
    phone: string;
    buildingCode: string;
    unitNumber: string;
  }) => void;
  logout: () => void;
  updateProfile: (payload: Partial<UserProfile>) => void;
  addWasteReport: (payload: {
    wasteType: WasteType;
    wasteTypeLabel: string;
    description: string;
    address: string;
    coordinates: string;
    zoneLabel: string;
    thumbnail: string;
  }) => void;
  cycleWasteStatus: (reportId: string) => void;
  addConsumptionReading: (payload: {
    mode: UtilityMode;
    isoDate: string;
    readingValue: number;
    unit: 'L' | 'kWh' | 'm3';
    note: string;
  }) => void;
  updateSavingsGoal: (targetDollars: number) => void;
  updateUsageEntry: (key: string, entryId: string, meterReading: number, note: string) => void;
  addTodayUsageEntry: (key: string, meterReading: number, note: string) => void;
}

const EcoTrackContext = createContext<EcoTrackContextValue | null>(null);

export function EcoTrackProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<EcoTrackState>(loadState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const login = useCallback((email: string) => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      user: {
        ...prev.user,
        email: email.trim() || prev.user.email,
      },
    }));
  }, []);

  const signup = useCallback(
    (payload: {
      fullName: string;
      email: string;
      phone: string;
      buildingCode: string;
      unitNumber: string;
    }) => {
      const code = payload.buildingCode.trim().toUpperCase();
      setState((prev) => ({
        ...prev,
        isAuthenticated: true,
        user: {
          fullName: payload.fullName.trim(),
          email: payload.email.trim(),
          phone: payload.phone.trim(),
          buildingCode: code,
          buildingName: resolveBuildingName(code),
          unitNumber: payload.unitNumber.trim().toUpperCase(),
        },
        lastUpdated: `${formatNowTimestamp()} PST`,
      }));
    },
    []
  );

  const logout = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
    }));
  }, []);

  const updateProfile = useCallback((payload: Partial<UserProfile>) => {
    setState((prev) => {
      const nextCode = payload.buildingCode ? payload.buildingCode.trim().toUpperCase() : prev.user.buildingCode;
      return {
        ...prev,
        user: {
          ...prev.user,
          ...payload,
          buildingCode: nextCode,
          buildingName: payload.buildingCode ? resolveBuildingName(nextCode) : payload.buildingName || prev.user.buildingName,
        },
        lastUpdated: `${formatNowTimestamp()} PST`,
      };
    });
  }, []);

  const addWasteReport = useCallback(
    (payload: {
      wasteType: WasteType;
      wasteTypeLabel: string;
      description: string;
      address: string;
      coordinates: string;
      zoneLabel: string;
      thumbnail: string;
    }) => {
      setState((prev) => {
        const shortLoc = payload.address.split('·').pop()?.trim() || payload.zoneLabel || 'Zone A';
        const newReport: WasteReport = {
          id: `wr-${Date.now()}`,
          title: `${shortLoc} · ${payload.wasteTypeLabel}`,
          wasteType: payload.wasteType,
          wasteTypeLabel: payload.wasteTypeLabel,
          description: payload.description,
          address: payload.address,
          buildingName: prev.user.buildingName,
          coordinates: payload.coordinates,
          zoneLabel: payload.zoneLabel,
          status: 'Reported',
          timestamp: formatNowTimestamp(),
          thumbnail: payload.thumbnail || IMAGES.wastePlasticThumb,
        };
        return {
          ...prev,
          lastUpdated: `${formatNowTimestamp()} PST`,
          wasteReports: [newReport, ...prev.wasteReports],
        };
      });
    },
    []
  );

  const cycleWasteStatus = useCallback((reportId: string) => {
    const order: WasteStatus[] = ['Reported', 'Assigned', 'Collected'];
    setState((prev) => ({
      ...prev,
      wasteReports: prev.wasteReports.map((r) => {
        if (r.id !== reportId) return r;
        const nextIdx = (order.indexOf(r.status) + 1) % order.length;
        return { ...r, status: order[nextIdx] };
      }),
    }));
  }, []);

  const addConsumptionReading = useCallback(
    (payload: {
      mode: UtilityMode;
      isoDate: string;
      readingValue: number;
      unit: 'L' | 'kWh' | 'm3';
      note: string;
    }) => {
      setState((prev) => {
        const normalizedReading =
          payload.mode === 'water' && payload.unit === 'm3'
            ? Math.round(payload.readingValue * 1000)
            : payload.readingValue;
        const normalizedUnit: 'L' | 'kWh' = payload.mode === 'water' ? 'L' : 'kWh';

        const existingForMode = prev.consumptionReadings.filter((r) => r.mode === payload.mode);
        const latestPrev = existingForMode[0];
        const prevReading = latestPrev ? latestPrev.readingValue : normalizedReading - (payload.mode === 'water' ? 410 : 58);
        const deltaUsage = Math.max(1, Number((normalizedReading - prevReading).toFixed(1)));
        const usage = normalizedReading > prevReading ? deltaUsage : latestPrev ? latestPrev.usageValue : normalizedReading;

        const prevUsage = latestPrev ? latestPrev.usageValue : usage;
        const pct = prevUsage > 0 ? ((usage - prevUsage) / prevUsage) * 100 : 0;
        const changePct = `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`;

        const parsedDate = new Date(`${payload.isoDate}T12:00:00`);
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const dateLabel = Number.isNaN(parsedDate.getTime())
          ? payload.isoDate
          : `${months[parsedDate.getMonth()]} ${parsedDate.getDate()}, ${parsedDate.getFullYear()}`;
        const shortLabel = Number.isNaN(parsedDate.getTime())
          ? payload.isoDate
          : `${months[parsedDate.getMonth()]} ${parsedDate.getDate()}`;

        const entry: ConsumptionReading = {
          id: `cr-${Date.now()}`,
          mode: payload.mode,
          isoDate: payload.isoDate,
          dateLabel,
          shortLabel,
          readingValue: normalizedReading,
          usageValue: usage,
          unit: normalizedUnit,
          changePct,
          note: payload.note.trim() || undefined,
        };

        return {
          ...prev,
          lastUpdated: `${formatNowTimestamp()} PST`,
          consumptionReadings: [entry, ...prev.consumptionReadings],
        };
      });
    },
    []
  );

  const updateSavingsGoal = useCallback((targetDollars: number) => {
    setState((prev) => ({
      ...prev,
      lastUpdated: `${formatNowTimestamp()} PST`,
      savingsGoal: {
        ...prev.savingsGoal,
        targetDollars: Math.max(100, Math.round(targetDollars)),
      },
    }));
  }, []);

  const updateUsageEntry = useCallback((key: string, entryId: string, meterReading: number, note: string) => {
    setState((prev) => {
      const list = prev.usageData[key] || [];
      const updated = list.map((item) =>
        item.id === entryId ? { ...item, meterReading, note } : item
      );
      // Recalculate dailyUsage from bottom (oldest) to top (newest)
      const recalculated = [...updated];
      for (let i = recalculated.length - 1; i >= 0; i--) {
        if (i === recalculated.length - 1) {
          recalculated[i] = {
            ...recalculated[i],
            dailyUsage: Math.max(1, Number(recalculated[i].meterReading.toFixed(1))),
          };
        } else {
          const diff = recalculated[i].meterReading - recalculated[i + 1].meterReading;
          recalculated[i] = {
            ...recalculated[i],
            dailyUsage: Math.max(1, Number(diff.toFixed(1))),
          };
        }
      }
      return {
        ...prev,
        lastUpdated: `${formatNowTimestamp()} PST`,
        usageData: {
          ...prev.usageData,
          [key]: recalculated,
        },
      };
    });
  }, []);

  const addTodayUsageEntry = useCallback((key: string, meterReading: number, note: string) => {
    setState((prev) => {
      const list = prev.usageData[key] || [];
      const latest = list[0];
      const dailyUsage = latest
        ? Math.max(1, Number((meterReading - latest.meterReading).toFixed(1)))
        : meterReading;
      const now = new Date();
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const dateLabel = `${months[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
      const shortLabel = `${months[now.getMonth()].toUpperCase()} ${now.getDate()}`;
      const newEntry: UsageDailyEntry = {
        id: `u-${Date.now()}`,
        dateLabel,
        shortLabel,
        meterReading,
        dailyUsage,
        note: note.trim() || 'Manual reading',
      };
      return {
        ...prev,
        lastUpdated: `${formatNowTimestamp()} PST`,
        usageData: {
          ...prev.usageData,
          [key]: [newEntry, ...list],
        },
      };
    });
  }, []);

  return (
    <EcoTrackContext.Provider
      value={{
        state,
        login,
        signup,
        logout,
        updateProfile,
        addWasteReport,
        cycleWasteStatus,
        addConsumptionReading,
        updateSavingsGoal,
        updateUsageEntry,
        addTodayUsageEntry,
      }}
    >
      {children}
    </EcoTrackContext.Provider>
  );
}

export function useEcoTrack() {
  const ctx = useContext(EcoTrackContext);
  if (!ctx) {
    throw new Error('useEcoTrack must be used inside EcoTrackProvider');
  }
  return ctx;
}
