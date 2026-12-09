import { useMemo } from 'react';
import { AppShell } from '../components/AppShell';
import { useRouter } from '../lib/router';
import { getInitials, useEcoTrack } from '../lib/store';

export function HomeDashboardPage() {
  const { navigate } = useRouter();
  const { state, logout } = useEcoTrack();

  const firstName = state.user.fullName.trim().split(/\s+/)[0] || 'Maya';

  const waterLatest = useMemo(
    () => state.consumptionReadings.find((r) => r.mode === 'water'),
    [state.consumptionReadings]
  );
  const elecLatest = useMemo(
    () => state.consumptionReadings.find((r) => r.mode === 'electricity'),
    [state.consumptionReadings]
  );

  const waterThisMonth = waterLatest ? waterLatest.readingValue.toLocaleString() : '14,280';
  const elecThisMonth = elecLatest ? elecLatest.readingValue.toLocaleString() : '1,840';
  const totalWasteReports = 9 + state.wasteReports.length;

  const recentActivity = useMemo(() => {
    const newestWaste = state.wasteReports[0];
    const newestElec = state.consumptionReadings.find((r) => r.mode === 'electricity');
    const newestWater = state.consumptionReadings.find((r) => r.mode === 'water');
    const secondWaste = state.wasteReports[2] || state.wasteReports[1];

    const items = [
      newestWaste
        ? {
            id: newestWaste.id,
            title:
              newestWaste.id === 'wr-3'
                ? 'Organics & Compost · Floor 4'
                : newestWaste.title,
            category: 'Waste Report',
            value: newestWaste.wasteType === 'wet' ? '18.4 kg' : '24.0 kg',
            time: newestWaste.timestamp.replace(', 2026', ''),
            accent: true,
          }
        : null,
      newestElec
        ? {
            id: newestElec.id,
            title: newestElec.note || 'Electricity Meter M-02 · North Wing',
            category: 'Consumption Log',
            value: `${newestElec.usageValue} kWh`,
            time: `${newestElec.shortLabel} · 16:00`,
            accent: false,
          }
        : null,
      newestWater
        ? {
            id: newestWater.id,
            title: newestWater.note || 'Water Sub-Meter W-01 · Lobby',
            category: 'Consumption Log',
            value: `${newestWater.usageValue} L`,
            time: `${newestWater.shortLabel} · 12:15`,
            accent: false,
          }
        : null,
      secondWaste
        ? {
            id: `${secondWaste.id}-secondary`,
            title:
              secondWaste.id === 'wr-3'
                ? 'Mixed Recycling · Loading Dock'
                : secondWaste.title,
            category: 'Waste Report',
            value: '42.0 kg',
            time: 'Dec 7 · 17:30',
            accent: true,
          }
        : null,
    ].filter(Boolean) as Array<{
      id: string;
      title: string;
      category: string;
      value: string;
      time: string;
      accent: boolean;
    }>;

    // If user hasn't added custom reports yet, keep exact Stitch initial order
    if (state.wasteReports.length === 3 && state.consumptionReadings.length === 14) {
      return [
        {
          id: 'init-1',
          title: 'Organics & Compost · Floor 4',
          category: 'Waste Report',
          value: '18.4 kg',
          time: 'Dec 8 · 19:40',
          accent: true,
        },
        {
          id: 'init-2',
          title: 'Electricity Meter M-02 · North Wing',
          category: 'Consumption Log',
          value: '62.5 kWh',
          time: 'Dec 8 · 16:00',
          accent: false,
        },
        {
          id: 'init-3',
          title: 'Water Sub-Meter W-01 · Lobby',
          category: 'Consumption Log',
          value: '410 L',
          time: 'Dec 8 · 12:15',
          accent: false,
        },
        {
          id: 'init-4',
          title: 'Mixed Recycling · Loading Dock',
          category: 'Waste Report',
          value: '42.0 kg',
          time: 'Dec 7 · 17:30',
          accent: true,
        },
      ];
    }

    return items;
  }, [state.wasteReports, state.consumptionReadings]);

  const trendBars = [
    { day: 'M', height: 78, tone: 'bg-outline', labelTone: 'text-on-surface-muted' },
    { day: 'T', height: 84, tone: 'bg-outline', labelTone: 'text-on-surface-muted' },
    { day: 'W', height: 70, tone: 'bg-outline', labelTone: 'text-on-surface-muted' },
    { day: 'T', height: 64, tone: 'bg-outline', labelTone: 'text-on-surface-muted' },
    { day: 'F', height: 58, tone: 'bg-primary', labelTone: 'text-on-surface' },
    { day: 'S', height: 52, tone: 'bg-primary', labelTone: 'text-on-surface' },
    { day: 'S', height: 48, tone: 'bg-accent', labelTone: 'text-accent' },
  ];

  return (
    <AppShell
      activeRoute="/dashboard"
      buildingLabel={`${state.user.buildingName} · ${state.user.unitNumber}`}
      userName={state.user.fullName}
      userInitials={getInitials(state.user.fullName)}
      lastUpdated={`Last updated: ${state.lastUpdated}`}
      onLogout={() => {
        logout();
        navigate('/login');
      }}
    >
      {/* Greeting & Last Updated */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase text-accent">
            Operations Overview
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Welcome back, {firstName}
          </h1>
        </div>
        <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
          Last updated: {state.lastUpdated}
        </span>
      </section>

      {/* Four Square Stat Cards */}
      <section
        aria-label="Monthly resource metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md xl:gap-gutter-lg items-stretch"
      >
        {/* Card 1: Water this month */}
        <article className="h-full bg-surface-card/90 border border-outline rounded-none p-gutter-md xl:p-gutter-lg flex flex-col justify-between gap-gutter-lg">
          <header className="flex items-center justify-between gap-gutter-xs">
            <span className="font-label text-label-sm uppercase tracking-normal text-on-surface-muted">
              Water this month
            </span>
            <svg
              aria-hidden="true"
              className="w-4 h-4 text-primary shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="square"
              strokeLinejoin="miter"
            >
              <path d="M12 3L18 12C18 16 15.3 20 12 20C8.7 20 6 16 6 12L12 3Z" />
            </svg>
          </header>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface tabular-nums">
              {waterThisMonth} L
            </span>
            <span className="font-mono text-mono-sm text-accent tabular-nums">
              -6.4% vs November
            </span>
          </div>
        </article>

        {/* Card 2: Electricity this month */}
        <article className="h-full bg-surface-card/90 border border-outline rounded-none p-gutter-md xl:p-gutter-lg flex flex-col justify-between gap-gutter-lg">
          <header className="flex items-center justify-between gap-gutter-xs">
            <span className="font-label text-label-sm uppercase tracking-normal text-on-surface-muted">
              Electricity this month
            </span>
            <svg
              aria-hidden="true"
              className="w-4 h-4 text-primary shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="square"
              strokeLinejoin="miter"
            >
              <path d="M13 3L5 14H12L11 21L19 10H12L13 3Z" />
            </svg>
          </header>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface tabular-nums">
              {elecThisMonth} kWh
            </span>
            <span className="font-mono text-mono-sm text-accent tabular-nums">
              -4.1% vs November
            </span>
          </div>
        </article>

        {/* Card 3: Waste reports */}
        <article className="h-full bg-surface-card/90 border border-outline rounded-none p-gutter-lg flex flex-col justify-between gap-gutter-lg">
          <header className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm uppercase text-on-surface-muted">
              Waste reports
            </span>
            <svg
              aria-hidden="true"
              className="w-4 h-4 text-primary shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="square"
              strokeLinejoin="miter"
            >
              <path d="M4 7H20M9 7V4H15V7M6 7V20H18V7" />
            </svg>
          </header>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface tabular-nums">
              {totalWasteReports}
            </span>
            <span className="font-mono text-mono-sm text-accent tabular-nums">
              94% diverted
            </span>
          </div>
        </article>

        {/* Card 4: Savings score */}
        <article className="h-full bg-surface-card/90 border border-outline-active rounded-none p-gutter-lg flex flex-col justify-between gap-gutter-lg">
          <header className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm uppercase text-accent">
              Savings score
            </span>
            <svg
              aria-hidden="true"
              className="w-4 h-4 text-accent shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="square"
              strokeLinejoin="miter"
            >
              <path d="M4 20H20M6 16V11M12 16V7M18 16V4" />
            </svg>
          </header>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-display text-headline-lg-mobile md:text-headline-lg text-accent tabular-nums">
              88 / 100
            </span>
            <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
              +5 pts from baseline
            </span>
          </div>
        </article>
      </section>

      {/* Quick Actions Row */}
      <section
        aria-label="Quick actions"
        className="bg-surface-card/90 border border-outline rounded-none p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
      >
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase text-accent">
            Quick Actions
          </span>
          <p className="font-body text-body-md text-on-surface-muted">
            Submit a new waste entry or record a manual utility meter reading.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate('/report-waste')}
            className="inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary border border-outline-active rounded-none px-gutter-lg py-gutter-sm font-label text-label-lg uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
            <span>Report Waste</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/consumption')}
            className="inline-flex items-center justify-center gap-gutter-sm bg-transparent text-on-surface border border-outline rounded-none px-gutter-lg py-gutter-sm font-label text-label-lg uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:border-outline-active hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
              <path d="M13 3L5 14H12L11 21L19 10H12L13 3Z" />
            </svg>
            <span>Log Consumption</span>
          </button>
        </div>
      </section>

      {/* Lower Grid: Recent Activity + Small Trend Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* Recent Activity List */}
        <div className="lg:col-span-7 bg-surface-card/90 border border-outline rounded-none p-gutter-xl flex flex-col gap-gutter-md">
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-xs pb-gutter-md border-b border-outline">
            <h2 className="font-headline text-title-md text-on-surface">
              Recent Activity
            </h2>
            <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
              Last updated: 21:00 PST
            </span>
          </header>

          <ul className="divide-y divide-outline">
            {recentActivity.map((item) => (
              <li
                key={item.id}
                className="py-gutter-md flex items-center justify-between gap-gutter-md"
              >
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <span className="font-body text-body-md text-on-surface truncate">
                    {item.title}
                  </span>
                  <span className="font-label text-label-sm uppercase text-on-surface-muted">
                    {item.category}
                  </span>
                </div>
                <div className="flex flex-col items-end gap-gutter-xs shrink-0">
                  <span
                    className={`font-mono text-mono-sm tabular-nums ${
                      item.accent ? 'text-accent' : 'text-on-surface'
                    }`}
                  >
                    {item.value}
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                    {item.time}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Small Static Trend Chart */}
        <div className="lg:col-span-5 bg-surface-card/90 border border-outline rounded-none p-gutter-xl flex flex-col justify-between gap-gutter-lg">
          <header className="flex items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-title-md text-on-surface">
                7-Day Usage Trend
              </h2>
              <span className="font-label text-label-sm uppercase text-on-surface-muted">
                Electricity (kWh / day)
              </span>
            </div>
            <span className="font-mono text-mono-sm text-accent tabular-nums">
              -4.1%
            </span>
          </header>

          {/* Sharp 0px Bar Chart */}
          <div className="flex flex-col gap-gutter-sm">
            <div className="h-44 border-b border-outline grid grid-cols-7 gap-gutter-sm items-end pb-gutter-xs">
              {trendBars.map((bar, idx) => (
                <div key={idx} className="flex flex-col items-center justify-end h-full gap-gutter-xs">
                  <div className={`w-full ${bar.tone} rounded-none`} style={{ height: `${bar.height}%` }} />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-gutter-sm text-center">
              {trendBars.map((bar, idx) => (
                <span key={idx} className={`font-mono text-mono-sm ${bar.labelTone}`}>
                  {bar.day}
                </span>
              ))}
            </div>
          </div>

          <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-md border-t border-outline">
            <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
              Avg: 61.3 kWh/d
            </span>
            <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
              Last updated: 21:00
            </span>
          </footer>
        </div>
      </section>
    </AppShell>
  );
}
