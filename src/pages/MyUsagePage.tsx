import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AppShell } from '../components/AppShell';
import { useRouter } from '../lib/router';
import { getInitials, useEcoTrack, type UsageDailyEntry, type UtilityMode } from '../lib/store';

const MONTH_OPTIONS = [
  { value: '2026-12', label: 'December 2026', prevLabel: 'November 2026' },
  { value: '2026-11', label: 'November 2026', prevLabel: 'October 2026' },
  { value: '2026-10', label: 'October 2026', prevLabel: 'September 2026' },
] as const;

export function MyUsagePage() {
  const { navigate } = useRouter();
  const { state, logout, updateUsageEntry, addTodayUsageEntry } = useEcoTrack();

  const [selectedMonth, setSelectedMonth] = useState<'2026-12' | '2026-11' | '2026-10'>('2026-12');
  const [mode, setMode] = useState<UtilityMode>('water');
  const [showAddToday, setShowAddToday] = useState(false);
  const [newReadingInput, setNewReadingInput] = useState('');
  const [newNoteInput, setNewNoteInput] = useState('');
  const [savedRowId, setSavedRowId] = useState<string | null>(null);

  const dataKey = `${selectedMonth}:${mode}`;
  const entries = useMemo(() => state.usageData[dataKey] || [], [state.usageData, dataKey]);
  const unit = mode === 'water' ? 'L' : 'kWh';

  // Local editable drafts per row
  const [drafts, setDrafts] = useState<Record<string, { reading: string; note: string }>>({});

  useEffect(() => {
    const next: Record<string, { reading: string; note: string }> = {};
    entries.forEach((entry) => {
      next[entry.id] = {
        reading: String(entry.meterReading),
        note: entry.note,
      };
    });
    setDrafts(next);
  }, [entries]);

  const monthMeta = MONTH_OPTIONS.find((m) => m.value === selectedMonth) || MONTH_OPTIONS[0];
  const monthIdx = MONTH_OPTIONS.findIndex((m) => m.value === selectedMonth);

  const stats = useMemo(() => {
    if (entries.length === 0) {
      return {
        total: `0 ${unit}`,
        avg: `0 ${unit}`,
        highVal: `0 ${unit}`,
        highDate: '—',
        lowVal: `0 ${unit}`,
        lowDate: '—',
      };
    }
    const totalNum = entries.reduce((sum, e) => sum + e.dailyUsage, 0);
    const avgNum = totalNum / entries.length;
    let high = entries[0];
    let low = entries[0];
    entries.forEach((e) => {
      if (e.dailyUsage > high.dailyUsage) high = e;
      if (e.dailyUsage < low.dailyUsage) low = e;
    });
    const formatNum = (n: number) =>
      mode === 'water'
        ? `${Math.round(n).toLocaleString()} ${unit}`
        : `${Number(n.toFixed(1)).toLocaleString()} ${unit}`;

    return {
      total: formatNum(totalNum),
      avg: `${Number(avgNum.toFixed(1)).toLocaleString()} ${unit}`,
      highVal: formatNum(high.dailyUsage),
      highDate: high.shortLabel.replace(/^[A-Z]+/, (m) => m[0] + m.slice(1).toLowerCase()),
      lowVal: formatNum(low.dailyUsage),
      lowDate: low.shortLabel.replace(/^[A-Z]+/, (m) => m[0] + m.slice(1).toLowerCase()),
    };
  }, [entries, mode, unit]);

  // Chart points chronological left -> right
  const chartPoints = useMemo(() => {
    const chrono = [...entries].slice(0, 8).reverse();
    if (chrono.length === 0) return { points: [], ticks: [500, 450, 400, 350] };
    const vals = chrono.map((c) => c.dailyUsage);
    const minRaw = Math.min(...vals);
    const maxRaw = Math.max(...vals);
    const pad = Math.max(mode === 'water' ? 25 : 2, (maxRaw - minRaw) * 0.25);
    const minY = Math.max(0, Math.floor(minRaw - pad));
    const maxY = Math.ceil(maxRaw + pad);
    const span = Math.max(1, maxY - minY);

    const startX = 70;
    const endX = 714;
    const stepX = chrono.length > 1 ? (endX - startX) / (chrono.length - 1) : 0;

    const pts = chrono.map((item, idx) => {
      const x = Math.round(startX + idx * stepX);
      const y = Math.round(180 - ((item.dailyUsage - minY) / span) * 150);
      return {
        id: item.id,
        x,
        y,
        label: item.shortLabel,
        isLatest: idx === chrono.length - 1,
      };
    });

    const ticks = [
      Math.round(maxY),
      Math.round(minY + span * 0.66),
      Math.round(minY + span * 0.33),
      Math.round(minY),
    ];

    return { points: pts, ticks };
  }, [entries, mode]);

  const handleRowSave = (entry: UsageDailyEntry) => {
    const draft = drafts[entry.id];
    if (!draft) return;
    const val = Number(draft.reading);
    if (Number.isNaN(val) || val <= 0) return;
    updateUsageEntry(dataKey, entry.id, val, draft.note);
    setSavedRowId(entry.id);
    window.setTimeout(() => setSavedRowId(null), 1500);
  };

  const handleAddTodaySubmit = (e: FormEvent) => {
    e.preventDefault();
    const val = Number(newReadingInput);
    if (!newReadingInput || Number.isNaN(val) || val <= 0) return;
    addTodayUsageEntry(dataKey, val, newNoteInput);
    setNewReadingInput('');
    setNewNoteInput('');
    setShowAddToday(false);
  };

  const handleExportCsv = () => {
    const header = ['Date', `Meter Reading (${unit})`, `Daily Usage (${unit})`, 'Note'];
    const lines = entries.map((e) => [
      `"${e.dateLabel}"`,
      String(e.meterReading),
      String(e.dailyUsage),
      `"${e.note.replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...lines.map((l) => l.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ecotrack-${selectedMonth}-${mode}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const compareTagText = mode === 'water' ? '-6.4% LOWER' : '-4.1% LOWER';

  return (
    <AppShell
      activeRoute="/my-usage"
      buildingLabel={`${state.user.buildingName} · ${state.user.unitNumber}`}
      userName={state.user.fullName}
      userInitials={getInitials(state.user.fullName)}
      lastUpdated={`Last updated: ${state.lastUpdated}`}
      onLogout={() => {
        logout();
        navigate('/login');
      }}
    >
      {/* Page Header + Private Label + Action Buttons */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <div className="inline-flex items-center gap-gutter-xs w-fit bg-surface-card/90 border border-outline rounded-none px-gutter-sm py-gutter-xs">
            <svg
              aria-hidden="true"
              className="w-3.5 h-3.5 text-accent shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="square"
              strokeLinejoin="miter"
            >
              <rect x="5" y="11" width="14" height="10" />
              <path d="M8 11V7C8 4.8 9.8 3 12 3C14.2 3 16 4.8 16 7V11" />
            </svg>
            <span className="font-label text-label-sm uppercase text-on-surface-muted">
              Private: only you can see this
            </span>
          </div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            My Monthly Usage
          </h1>
          <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
            Last updated: {state.lastUpdated}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-md">
          <button
            type="button"
            onClick={() => setShowAddToday((v) => !v)}
            className="inline-flex items-center justify-center gap-gutter-xs bg-primary text-on-primary border border-outline-active rounded-none px-gutter-lg py-gutter-sm font-label text-label-lg uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <svg
              aria-hidden="true"
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="square"
              strokeLinejoin="miter"
            >
              <path d="M12 5V19M5 12H19" />
            </svg>
            <span>Add today&apos;s reading</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center justify-center gap-gutter-xs bg-transparent text-on-surface border border-outline rounded-none px-gutter-lg py-gutter-sm font-label text-label-lg uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:border-outline-active hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <svg
              aria-hidden="true"
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="square"
              strokeLinejoin="miter"
            >
              <path d="M12 4V16M7 11L12 16L17 11M4 20H20" />
            </svg>
            <span>Export CSV</span>
          </button>
        </div>
      </section>

      {showAddToday && (
        <form
          onSubmit={handleAddTodaySubmit}
          className="bg-surface-card/90 border border-outline-active rounded-none p-gutter-lg grid grid-cols-1 sm:grid-cols-12 gap-gutter-md items-end"
        >
          <div className="sm:col-span-4 flex flex-col gap-gutter-xs">
            <label
              htmlFor="today-reading-val"
              className="font-label text-label-sm uppercase text-accent"
            >
              New Meter Reading ({unit})
            </label>
            <input
              id="today-reading-val"
              type="number"
              step="0.1"
              value={newReadingInput}
              onChange={(e) => setNewReadingInput(e.target.value)}
              placeholder={mode === 'water' ? '3810' : '207.5'}
              className="w-full bg-surface text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-mono text-mono-sm tabular-nums focus:outline-none focus:border-outline-active focus:ring-0"
            />
          </div>
          <div className="sm:col-span-5 flex flex-col gap-gutter-xs">
            <label
              htmlFor="today-reading-note"
              className="font-label text-label-sm uppercase text-on-surface-muted"
            >
              Note
            </label>
            <input
              id="today-reading-note"
              type="text"
              value={newNoteInput}
              onChange={(e) => setNewNoteInput(e.target.value)}
              placeholder="e.g. Evening meter check"
              className="w-full bg-surface text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-body text-body-md focus:outline-none focus:border-outline-active focus:ring-0"
            />
          </div>
          <div className="sm:col-span-3 flex items-center gap-gutter-sm">
            <button
              type="submit"
              className="flex-1 bg-primary text-on-primary border border-outline-active rounded-none px-gutter-md py-gutter-sm font-label text-label-sm uppercase tracking-wider hover:bg-accent"
            >
              Save Entry
            </button>
            <button
              type="button"
              onClick={() => setShowAddToday(false)}
              className="bg-transparent text-on-surface-muted border border-outline rounded-none px-gutter-md py-gutter-sm font-label text-label-sm uppercase hover:text-on-surface"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Controls Row: Month Selector + Water/Electricity Switch + Prev Month Comparison */}
      <section className="bg-surface-card/90 border border-outline rounded-none p-gutter-lg flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-md">
          {/* Month Selector (Prev / Dropdown / Next) */}
          <div className="inline-flex items-stretch border border-outline bg-surface rounded-none">
            <button
              type="button"
              aria-label="Previous month"
              disabled={monthIdx >= MONTH_OPTIONS.length - 1}
              onClick={() => {
                if (monthIdx < MONTH_OPTIONS.length - 1) {
                  setSelectedMonth(MONTH_OPTIONS[monthIdx + 1].value);
                }
              }}
              className="px-gutter-md py-gutter-sm text-on-surface-muted border-r border-outline hover:text-accent hover:bg-surface-card/90 disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              <svg
                aria-hidden="true"
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="square"
                strokeLinejoin="miter"
              >
                <path d="M15 6L9 12L15 18" />
              </svg>
            </button>

            <select
              aria-label="Select month"
              value={selectedMonth}
              onChange={(e) =>
                setSelectedMonth(e.target.value as '2026-12' | '2026-11' | '2026-10')
              }
              className="bg-surface text-on-surface border-0 rounded-none px-gutter-md py-gutter-sm font-label text-label-sm uppercase focus:outline-none focus:ring-0"
            >
              {MONTH_OPTIONS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              aria-label="Next month"
              disabled={monthIdx <= 0}
              onClick={() => {
                if (monthIdx > 0) {
                  setSelectedMonth(MONTH_OPTIONS[monthIdx - 1].value);
                }
              }}
              className="px-gutter-md py-gutter-sm text-on-surface-muted border-l border-outline hover:text-accent hover:bg-surface-card/90 disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              <svg
                aria-hidden="true"
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="square"
                strokeLinejoin="miter"
              >
                <path d="M9 6L15 12L9 18" />
              </svg>
            </button>
          </div>

          {/* Water / Electricity Tab Switch */}
          <div
            role="tablist"
            aria-label="Utility type"
            className="inline-flex border border-outline bg-surface rounded-none"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'water'}
              onClick={() => setMode('water')}
              className={`px-gutter-lg py-gutter-sm font-label text-label-sm uppercase border-r border-outline rounded-none whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change ${
                mode === 'water'
                  ? 'bg-primary text-on-primary'
                  : 'bg-transparent text-on-surface-muted hover:text-on-surface'
              }`}
            >
              Water
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'electricity'}
              onClick={() => setMode('electricity')}
              className={`px-gutter-lg py-gutter-sm font-label text-label-sm uppercase rounded-none whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change ${
                mode === 'electricity'
                  ? 'bg-primary text-on-primary'
                  : 'bg-transparent text-on-surface-muted hover:text-on-surface'
              }`}
            >
              Electricity
            </button>
          </div>
        </div>

        {/* Comparison Against Previous Month */}
        <div className="flex items-center gap-gutter-sm">
          <span className="font-body text-body-md text-on-surface-muted">
            vs. {monthMeta.prevLabel}:
          </span>
          <span className="bg-surface text-accent border border-outline-active rounded-none px-gutter-sm py-gutter-xs font-mono text-mono-sm tabular-nums">
            {compareTagText}
          </span>
        </div>
      </section>

      {/* Summary Cards (Total usage, Daily average, Highest day, Lowest day) */}
      <section
        aria-label="Monthly personal usage summary"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md xl:gap-gutter-lg items-stretch"
      >
        <article className="h-full bg-surface-card/90 border border-outline rounded-none p-gutter-md xl:p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">
            Total usage
          </span>
          <span className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface tabular-nums">
            {stats.total}
          </span>
        </article>

        <article className="h-full bg-surface-card/90 border border-outline rounded-none p-gutter-md xl:p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">
            Daily average
          </span>
          <span className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface tabular-nums">
            {stats.avg}
          </span>
        </article>

        <article className="h-full bg-surface-card/90 border border-outline rounded-none p-gutter-md xl:p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">
            Highest day
          </span>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface tabular-nums">
              {stats.highVal}
            </span>
            <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
              {stats.highDate}
            </span>
          </div>
        </article>

        <article className="h-full bg-surface-card/90 border border-outline-active rounded-none p-gutter-md xl:p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <span className="font-label text-label-sm uppercase text-accent">
            Lowest day
          </span>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-display text-headline-lg-mobile md:text-headline-lg text-accent tabular-nums">
              {stats.lowVal}
            </span>
            <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
              {stats.lowDate}
            </span>
          </div>
        </article>
      </section>

      {/* Large Line Graph with Green Line and Square Data Points */}
      <section className="bg-surface-card/90 border border-outline rounded-none p-gutter-xl flex flex-col gap-gutter-lg">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm pb-gutter-md border-b border-outline">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-title-md text-on-surface">
              {monthMeta.label} ·{' '}
              {mode === 'water' ? 'Water Usage (L / day)' : 'Electricity Usage (kWh / day)'}
            </h2>
            <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
              Unit {state.user.unitNumber} Private Meter
            </span>
          </div>
          <span className="font-mono text-mono-sm text-accent tabular-nums">
            Last updated: 21:00 PST
          </span>
        </header>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 760 240"
            className="w-full min-w-[540px] h-60 block"
            role="img"
            aria-label={`Line graph of personal daily usage across ${monthMeta.label} with square data points`}
          >
            {/* Grid Lines */}
            <line x1="45" y1="30" x2="735" y2="30" stroke="#262626" strokeWidth="1" />
            <line x1="45" y1="80" x2="735" y2="80" stroke="#262626" strokeWidth="1" />
            <line x1="45" y1="130" x2="735" y2="130" stroke="#262626" strokeWidth="1" />
            <line x1="45" y1="180" x2="735" y2="180" stroke="#262626" strokeWidth="1" />

            {/* Y-Axis Labels */}
            {[34, 84, 134, 184].map((yPos, i) => (
              <text
                key={yPos}
                x="35"
                y={yPos}
                fill="#A3A3A3"
                fontSize="11"
                fontFamily="Roboto Mono, monospace"
                textAnchor="end"
              >
                {chartPoints.ticks[i]}
              </text>
            ))}

            {/* Green Line */}
            {chartPoints.points.length > 0 && (
              <polyline
                fill="none"
                stroke="#22C55E"
                strokeWidth="2"
                points={chartPoints.points.map((p) => `${p.x},${p.y}`).join(' ')}
              />
            )}

            {/* Square Data Points */}
            {chartPoints.points.map((p) => (
              <rect
                key={p.id}
                x={p.x - 4}
                y={p.y - 4}
                width="8"
                height="8"
                fill="#4ADE80"
              />
            ))}

            {/* X-Axis Date Labels */}
            {chartPoints.points.map((p) => (
              <text
                key={p.id}
                x={p.x}
                y="210"
                fill={p.isLatest ? '#4ADE80' : '#A3A3A3'}
                fontSize="11"
                fontFamily="Roboto Mono, monospace"
                textAnchor="middle"
              >
                {p.label}
              </text>
            ))}
          </svg>
        </div>
      </section>

      {/* Editable Table of Daily Entries */}
      <section className="bg-surface-card/90 border border-outline rounded-none p-gutter-xl flex flex-col gap-gutter-md">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-xs pb-gutter-md border-b border-outline">
          <h2 className="font-headline text-title-md text-on-surface">
            Daily Entries
          </h2>
          <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
            Inline editable · Auto-recalculates totals
          </span>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline">
                <th className="py-gutter-sm pr-gutter-md font-label text-label-sm uppercase text-on-surface-muted">
                  Date
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-muted">
                  Meter Reading
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-muted">
                  Daily Usage
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-muted">
                  Note
                </th>
                <th className="py-gutter-sm pl-gutter-md text-right font-label text-label-sm uppercase text-on-surface-muted">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline">
              {entries.map((entry, idx) => {
                const draft = drafts[entry.id] || {
                  reading: String(entry.meterReading),
                  note: entry.note,
                };
                const isSaved = savedRowId === entry.id;
                return (
                  <tr key={entry.id}>
                    <td className="py-gutter-sm pr-gutter-md font-mono text-mono-sm text-on-surface tabular-nums">
                      {entry.dateLabel}
                    </td>
                    <td className="py-gutter-sm px-gutter-md">
                      <input
                        aria-label={`${entry.dateLabel} meter reading`}
                        type="number"
                        step="0.1"
                        value={draft.reading}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [entry.id]: { ...draft, reading: e.target.value },
                          }))
                        }
                        className="w-28 bg-surface text-on-surface border border-outline rounded-none px-gutter-sm py-gutter-xs font-mono text-mono-sm tabular-nums focus:outline-none focus:border-outline-active focus:ring-0"
                      />
                    </td>
                    <td
                      className={`py-gutter-sm px-gutter-md font-mono text-mono-sm tabular-nums ${
                        idx === 0 ? 'text-accent' : 'text-on-surface'
                      }`}
                    >
                      {entry.dailyUsage} {unit}
                    </td>
                    <td className="py-gutter-sm px-gutter-md">
                      <input
                        aria-label={`${entry.dateLabel} note`}
                        type="text"
                        value={draft.note}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [entry.id]: { ...draft, note: e.target.value },
                          }))
                        }
                        className="w-full min-w-[140px] bg-surface text-on-surface border border-outline rounded-none px-gutter-sm py-gutter-xs font-body text-body-md focus:outline-none focus:border-outline-active focus:ring-0"
                      />
                    </td>
                    <td className="py-gutter-sm pl-gutter-md text-right">
                      <button
                        type="button"
                        onClick={() => handleRowSave(entry)}
                        className={`rounded-none px-gutter-sm py-gutter-xs font-label text-label-sm uppercase border transition-colors duration-state-change ${
                          isSaved
                            ? 'bg-primary text-on-primary border-outline-active'
                            : idx === 0
                            ? 'bg-transparent text-accent border-outline-active hover:bg-primary hover:text-on-primary'
                            : 'bg-transparent text-on-surface-muted border-outline hover:border-outline-active hover:text-accent'
                        }`}
                      >
                        {isSaved ? 'Saved' : 'Save'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
