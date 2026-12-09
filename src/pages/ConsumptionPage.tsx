import { useMemo, useState, type FormEvent } from 'react';
import { AppShell } from '../components/AppShell';
import { useRouter } from '../lib/router';
import { getInitials, useEcoTrack, type UtilityMode } from '../lib/store';

export function ConsumptionPage() {
  const { navigate } = useRouter();
  const { state, logout, addConsumptionReading } = useEcoTrack();

  const [mode, setMode] = useState<UtilityMode>('water');
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d'>('7d');

  const [readingDate, setReadingDate] = useState('2026-12-08');
  const [readingInput, setReadingInput] = useState('');
  const [readingUnit, setReadingUnit] = useState<'L' | 'm3' | 'kWh'>('L');
  const [readingNote, setReadingNote] = useState('');
  const [formMessage, setFormMessage] = useState('');

  const handleModeChange = (nextMode: UtilityMode) => {
    setMode(nextMode);
    setReadingUnit(nextMode === 'water' ? 'L' : 'kWh');
    setFormMessage('');
  };

  const modeReadings = useMemo(
    () => state.consumptionReadings.filter((r) => r.mode === mode),
    [state.consumptionReadings, mode]
  );

  const unitLabel = mode === 'water' ? 'L' : 'kWh';

  const summary = useMemo(() => {
    const latest = modeReadings[0];
    const todayVal = latest ? latest.usageValue : mode === 'water' ? 410 : 58.4;
    const weekSum = modeReadings
      .slice(0, 7)
      .reduce((acc, r) => acc + r.usageValue, 0);
    const monthBase = mode === 'water' ? 14280 : 1840;
    const monthVal = latest ? Math.max(monthBase, latest.readingValue) : monthBase;
    const changeVal = mode === 'water' ? '-6.4%' : '-4.1%';

    return {
      today: `${todayVal.toLocaleString()} ${unitLabel}`,
      week: `${Number(weekSum.toFixed(1)).toLocaleString()} ${unitLabel}`,
      month: `${monthVal.toLocaleString()} ${unitLabel}`,
      change: changeVal,
    };
  }, [mode, modeReadings, unitLabel]);

  const chartSeries = useMemo(() => {
    const sliceCount = dateRange === '7d' ? 7 : dateRange === '30d' ? 10 : 12;
    const base = [...modeReadings].slice(0, sliceCount).reverse();
    const maxVal = Math.max(...base.map((b) => b.usageValue), 1);
    return base.map((item, idx) => ({
      id: item.id,
      label: item.shortLabel,
      value: item.usageValue,
      pct: Math.max(20, Math.round((item.usageValue / maxVal) * 86)),
      isLatest: idx === base.length - 1,
    }));
  }, [modeReadings, dateRange]);

  const handleAddReading = (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(readingInput);
    if (!readingInput || Number.isNaN(parsed) || parsed <= 0) {
      setFormMessage('Enter a valid positive meter reading.');
      return;
    }
    addConsumptionReading({
      mode,
      isoDate: readingDate,
      readingValue: parsed,
      unit: readingUnit,
      note: readingNote,
    });
    setReadingInput('');
    setReadingNote('');
    setFormMessage('Meter reading recorded.');
    window.setTimeout(() => setFormMessage(''), 2500);
  };

  return (
    <AppShell
      activeRoute="/consumption"
      buildingLabel={`${state.user.buildingName} · ${state.user.unitNumber}`}
      userName={state.user.fullName}
      userInitials={getInitials(state.user.fullName)}
      lastUpdated={`Last updated: ${state.lastUpdated}`}
      onLogout={() => {
        logout();
        navigate('/login');
      }}
    >
      {/* Page Header + Top Water/Electricity Toggle + Date Range Filter */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase text-accent">
            Utility Meters
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Consumption Tracking
          </h1>
          <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
            Last updated: {state.lastUpdated}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-md">
          {/* Top Toggle: Water / Electricity */}
          <div
            role="tablist"
            aria-label="Utility type"
            className="inline-flex border border-outline bg-surface-card/90 rounded-none"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'water'}
              onClick={() => handleModeChange('water')}
              className={`px-gutter-lg py-gutter-sm font-label text-label-lg uppercase border-r border-outline rounded-none whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change ${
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
              onClick={() => handleModeChange('electricity')}
              className={`px-gutter-lg py-gutter-sm font-label text-label-lg uppercase rounded-none whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change ${
                mode === 'electricity'
                  ? 'bg-primary text-on-primary'
                  : 'bg-transparent text-on-surface-muted hover:text-on-surface'
              }`}
            >
              Electricity
            </button>
          </div>

          {/* Date Range Filter */}
          <div className="flex items-center gap-gutter-sm">
            <label htmlFor="date-range" className="sr-only">
              Date Range
            </label>
            <select
              id="date-range"
              name="date-range"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as '7d' | '30d' | '90d')}
              className="bg-surface-card/90 text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-label text-label-sm uppercase focus:outline-none focus:border-outline-active focus:ring-0"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
          </div>
        </div>
      </section>

      {/* Summary Cards (Today, This week, This month, Change vs last month) */}
      <section
        aria-label="Consumption summary"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md xl:gap-gutter-lg items-stretch"
      >
        <article className="h-full bg-surface-card/90 border border-outline rounded-none p-gutter-md xl:p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">
            Today
          </span>
          <span className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface tabular-nums">
            {summary.today}
          </span>
        </article>

        <article className="h-full bg-surface-card/90 border border-outline rounded-none p-gutter-md xl:p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">
            This week
          </span>
          <span className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface tabular-nums">
            {summary.week}
          </span>
        </article>

        <article className="h-full bg-surface-card/90 border border-outline rounded-none p-gutter-md xl:p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">
            This month
          </span>
          <span className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface tabular-nums">
            {summary.month}
          </span>
        </article>

        <article className="h-full bg-surface-card/90 border border-outline-active rounded-none p-gutter-md xl:p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <span className="font-label text-label-sm uppercase tracking-normal text-accent">
            Change vs last month
          </span>
          <span className="font-display text-headline-lg-mobile md:text-headline-lg text-accent tabular-nums">
            {summary.change}
          </span>
        </article>
      </section>

      {/* Middle Grid: Bar Chart + Log Reading Form */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
        {/* Static Bar Chart Card */}
        <div className="lg:col-span-7 bg-surface-card/90 border border-outline rounded-none p-gutter-xl flex flex-col justify-between gap-gutter-lg">
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm pb-gutter-md border-b border-outline">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-title-md text-on-surface">
                {mode === 'water'
                  ? 'Daily Water Consumption (L)'
                  : 'Daily Electricity Consumption (kWh)'}
              </h2>
              <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                Static snapshot · {dateRange === '7d' ? 'Dec 2 – Dec 8, 2026' : `Rolling ${dateRange.toUpperCase()} window`}
              </span>
            </div>
            <span className="font-mono text-mono-sm text-accent tabular-nums">
              Last updated: 21:00
            </span>
          </header>

          {/* Sharp 0px Green Bars */}
          <div className="flex flex-col gap-gutter-sm pt-gutter-md">
            <div
              className="h-56 border-b border-outline grid gap-gutter-md items-end pb-gutter-xs"
              style={{ gridTemplateColumns: `repeat(${chartSeries.length}, minmax(0, 1fr))` }}
            >
              {chartSeries.map((bar) => (
                <div
                  key={bar.id}
                  className="h-full flex flex-col justify-end items-center gap-gutter-xs"
                >
                  <span
                    className={`font-mono text-mono-sm tabular-nums ${
                      bar.isLatest ? 'text-accent' : 'text-on-surface-muted'
                    }`}
                  >
                    {bar.value}
                  </span>
                  <div
                    className={`w-full rounded-none ${
                      bar.isLatest ? 'bg-accent' : 'bg-primary'
                    }`}
                    style={{ height: `${bar.pct}%` }}
                  />
                </div>
              ))}
            </div>

            <div
              className="grid gap-gutter-md text-center"
              style={{ gridTemplateColumns: `repeat(${chartSeries.length}, minmax(0, 1fr))` }}
            >
              {chartSeries.map((bar) => (
                <span
                  key={bar.id}
                  className={`font-mono text-mono-sm truncate ${
                    bar.isLatest ? 'text-accent' : 'text-on-surface-muted'
                  }`}
                >
                  {bar.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Log a Reading Form Card */}
        <div className="lg:col-span-5 bg-surface-card/90 border border-outline rounded-none p-gutter-xl flex flex-col gap-gutter-lg">
          <header className="flex flex-col gap-gutter-xs pb-gutter-md border-b border-outline">
            <h2 className="font-headline text-title-md text-on-surface">
              Log Meter Reading
            </h2>
            <p className="font-body text-body-md text-on-surface-muted">
              Record a new snapshot for the selected utility meter.
            </p>
          </header>

          <form onSubmit={handleAddReading} className="flex flex-col gap-gutter-md">
            {/* Date */}
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="reading-date"
                className="font-label text-label-sm uppercase text-on-surface"
              >
                Date
              </label>
              <input
                id="reading-date"
                name="date"
                type="date"
                value={readingDate}
                onChange={(e) => setReadingDate(e.target.value)}
                className="w-full bg-surface text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-mono text-mono-sm focus:outline-none focus:border-outline-active focus:ring-0"
              />
            </div>

            {/* Meter Reading + Unit */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="meter-reading"
                  className="font-label text-label-sm uppercase text-on-surface"
                >
                  Meter Reading
                </label>
                <input
                  id="meter-reading"
                  name="reading"
                  type="number"
                  step="0.1"
                  value={readingInput}
                  onChange={(e) => setReadingInput(e.target.value)}
                  placeholder={mode === 'water' ? '14690' : '1898'}
                  className="w-full bg-surface text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-mono text-mono-sm placeholder:text-on-surface-muted focus:outline-none focus:border-outline-active focus:ring-0"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="reading-unit"
                  className="font-label text-label-sm uppercase text-on-surface"
                >
                  Unit
                </label>
                <select
                  id="reading-unit"
                  name="unit"
                  value={readingUnit}
                  onChange={(e) => setReadingUnit(e.target.value as 'L' | 'm3' | 'kWh')}
                  className="w-full bg-surface text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-body text-body-md focus:outline-none focus:border-outline-active focus:ring-0"
                >
                  <option value="L">Liters (L)</option>
                  <option value="m3">Cubic meters (m³)</option>
                  <option value="kWh">Kilowatt-hours (kWh)</option>
                </select>
              </div>
            </div>

            {/* Optional Note */}
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="reading-note"
                className="font-label text-label-sm uppercase text-on-surface"
              >
                Optional Note
              </label>
              <input
                id="reading-note"
                name="note"
                type="text"
                value={readingNote}
                onChange={(e) => setReadingNote(e.target.value)}
                placeholder="e.g. Sub-meter W-01 evening check"
                className="w-full bg-surface text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-body text-body-md placeholder:text-on-surface-muted focus:outline-none focus:border-outline-active focus:ring-0"
              />
            </div>

            {formMessage && (
              <p className="border border-outline-active bg-surface px-gutter-sm py-gutter-xs rounded-none font-mono text-mono-sm text-accent">
                {formMessage}
              </p>
            )}

            {/* Add Reading Button */}
            <div className="pt-gutter-sm">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center bg-primary text-on-primary border border-outline-active rounded-none px-gutter-lg py-gutter-sm font-label text-label-lg uppercase tracking-wider transition-colors duration-state-change ease-state-change hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Add Reading
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Past Readings Table */}
      <section className="bg-surface-card/90 border border-outline rounded-none p-gutter-xl flex flex-col gap-gutter-md">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-xs pb-gutter-md border-b border-outline">
          <h2 className="font-headline text-title-md text-on-surface">
            Past Readings
          </h2>
          <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
            Last updated: {state.lastUpdated}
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
                  Reading
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-muted">
                  Usage
                </th>
                <th className="py-gutter-sm pl-gutter-md text-right font-label text-label-sm uppercase text-on-surface-muted">
                  Change
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline">
              {modeReadings.map((row) => {
                const isReduction = row.changePct.startsWith('-');
                return (
                  <tr key={row.id}>
                    <td className="py-gutter-md pr-gutter-md font-mono text-mono-sm text-on-surface tabular-nums">
                      {row.dateLabel}
                    </td>
                    <td className="py-gutter-md px-gutter-md font-mono text-mono-sm text-on-surface tabular-nums">
                      {row.readingValue.toLocaleString()} {row.unit}
                    </td>
                    <td className="py-gutter-md px-gutter-md font-mono text-mono-sm text-on-surface tabular-nums">
                      {row.usageValue.toLocaleString()} {row.unit}
                    </td>
                    <td
                      className={`py-gutter-md pl-gutter-md text-right font-mono text-mono-sm tabular-nums ${
                        isReduction ? 'text-accent' : 'text-on-surface-muted'
                      }`}
                    >
                      {row.changePct}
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
