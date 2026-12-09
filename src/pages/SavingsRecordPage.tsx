import { useState, type FormEvent } from 'react';
import { AppShell } from '../components/AppShell';
import { useRouter } from '../lib/router';
import { getInitials, useEcoTrack } from '../lib/store';

export function SavingsRecordPage() {
  const { navigate } = useRouter();
  const { state, logout, updateSavingsGoal } = useEcoTrack();

  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(String(state.savingsGoal.targetDollars));

  const pctComplete = Math.min(
    100,
    Math.round(
      (state.savingsGoal.currentSavedDollars / Math.max(1, state.savingsGoal.targetDollars)) * 100
    )
  );

  const handleSaveGoal = (e: FormEvent) => {
    e.preventDefault();
    const num = Number(goalInput);
    if (!Number.isNaN(num) && num >= 100) {
      updateSavingsGoal(num);
      setEditingGoal(false);
    }
  };

  const historyRows = [
    { month: 'December 2026', water: '3,820 L', elec: '540 kWh', cost: '$245', change: '+11.4%' },
    { month: 'November 2026', water: '3,410 L', elec: '490 kWh', cost: '$220', change: '+7.3%' },
    { month: 'October 2026', water: '3,180 L', elec: '455 kWh', cost: '$205', change: '+6.2%' },
    { month: 'September 2026', water: '2,940 L', elec: '420 kWh', cost: '$193', change: '+4.9%' },
  ];

  return (
    <AppShell
      activeRoute="/savings"
      buildingLabel={`${state.user.buildingName} · ${state.user.unitNumber}`}
      userName={state.user.fullName}
      userInitials={getInitials(state.user.fullName)}
      lastUpdated={`Last updated: ${state.lastUpdated}`}
      onLogout={() => {
        logout();
        navigate('/login');
      }}
    >
      {/* Page Header + Set Goal Button */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase text-accent">
            Verified Ledger
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Savings Track Record
          </h1>
          <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
            Last updated: {state.lastUpdated}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setGoalInput(String(state.savingsGoal.targetDollars));
            setEditingGoal((v) => !v);
          }}
          className="inline-flex items-center justify-center bg-primary text-on-primary border border-outline-active rounded-none px-gutter-lg py-gutter-sm font-label text-label-lg uppercase tracking-wider transition-colors duration-state-change ease-state-change hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent shrink-0"
        >
          {editingGoal ? 'Close Goal Editor' : 'Set Goal'}
        </button>
      </section>

      {editingGoal && (
        <form
          onSubmit={handleSaveGoal}
          className="bg-surface-card/90 border border-outline-active rounded-none p-gutter-lg flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md"
        >
          <div className="flex flex-col gap-gutter-xs flex-1 max-w-sm">
            <label
              htmlFor="goal-target"
              className="font-label text-label-sm uppercase text-accent"
            >
              Q4 Cost Savings Target (USD)
            </label>
            <input
              id="goal-target"
              type="number"
              min={100}
              step={50}
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              className="w-full bg-surface text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-mono text-mono-sm tabular-nums focus:outline-none focus:border-outline-active focus:ring-0"
            />
          </div>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="submit"
              className="inline-flex items-center justify-center bg-primary text-on-primary border border-outline-active rounded-none px-gutter-lg py-gutter-sm font-label text-label-sm uppercase tracking-wider hover:bg-accent"
            >
              Update Target
            </button>
            <button
              type="button"
              onClick={() => setEditingGoal(false)}
              className="inline-flex items-center justify-center bg-transparent text-on-surface-muted border border-outline rounded-none px-gutter-md py-gutter-sm font-label text-label-sm uppercase tracking-wider hover:text-on-surface hover:border-outline-active"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Total Saved Summary Header Cards */}
      <section
        aria-label="Total savings summary"
        className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch"
      >
        <article className="h-full bg-surface-card/90 border border-outline rounded-none p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">
            Total Water Saved
          </span>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-display text-headline-lg-mobile md:text-headline-lg text-accent tabular-nums">
              {state.savingsGoal.totalWaterSavedL.toLocaleString()} L
            </span>
            <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
              6-month cumulative
            </span>
          </div>
        </article>

        <article className="h-full bg-surface-card/90 border border-outline rounded-none p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">
            Total Electricity Saved
          </span>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-display text-headline-lg-mobile md:text-headline-lg text-accent tabular-nums">
              {state.savingsGoal.totalElectricitySavedKwh.toLocaleString()} kWh
            </span>
            <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
              6-month cumulative
            </span>
          </div>
        </article>

        <article className="h-full bg-surface-card/90 border border-outline-active rounded-none p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <span className="font-label text-label-sm uppercase text-accent">
            Estimated Cost Saved
          </span>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-display text-headline-lg-mobile md:text-headline-lg text-accent tabular-nums">
              ${state.savingsGoal.currentSavedDollars.toLocaleString()}
            </span>
            <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
              At utility tariff rates
            </span>
          </div>
        </article>
      </section>

      {/* Month-by-Month Line Chart (Actual vs Baseline with Green Shaded Saved Area) */}
      <section className="bg-surface-card/90 border border-outline rounded-none p-gutter-xl flex flex-col gap-gutter-lg">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm pb-gutter-md border-b border-outline">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-title-md text-on-surface">
              Actual Use vs. Baseline
            </h2>
            <span className="font-mono text-mono-sm text-on-surface-muted">
              Shaded area represents verified monthly resource reduction
            </span>
          </div>
          <div className="flex items-center gap-gutter-lg">
            <div className="flex items-center gap-gutter-xs">
              <span className="inline-block w-3 h-0.5 bg-on-surface-muted" />
              <span className="font-label text-label-sm uppercase text-on-surface-muted">
                Baseline
              </span>
            </div>
            <div className="flex items-center gap-gutter-xs">
              <span className="inline-block w-3 h-0.5 bg-primary" />
              <span className="font-label text-label-sm uppercase text-accent">
                Actual
              </span>
            </div>
          </div>
        </header>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 720 220"
            className="w-full min-w-[520px] h-56 block"
            role="img"
            aria-label="Line chart comparing monthly actual consumption against baseline from July to December"
          >
            {/* Horizontal Grid Lines */}
            <line x1="40" y1="30" x2="700" y2="30" stroke="#262626" strokeWidth="1" />
            <line x1="40" y1="80" x2="700" y2="80" stroke="#262626" strokeWidth="1" />
            <line x1="40" y1="130" x2="700" y2="130" stroke="#262626" strokeWidth="1" />
            <line x1="40" y1="180" x2="700" y2="180" stroke="#262626" strokeWidth="1" />

            {/* Shaded Saved Area between Baseline and Actual */}
            <polygon
              points="60,55 184,52 308,58 432,50 556,48 680,46 680,142 556,128 432,115 308,104 184,82 60,70"
              fill="#22C55E"
              fillOpacity="0.18"
            />

            {/* Baseline Line (dashed grey) */}
            <polyline
              fill="none"
              stroke="#A3A3A3"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              points="60,55 184,52 308,58 432,50 556,48 680,46"
            />

            {/* Actual Use Line (solid green) */}
            <polyline
              fill="none"
              stroke="#22C55E"
              strokeWidth="2"
              points="60,70 184,82 308,104 432,115 556,128 680,142"
            />

            {/* Square Data Points on Actual Line */}
            <rect x="57" y="67" width="6" height="6" fill="#4ADE80" />
            <rect x="181" y="79" width="6" height="6" fill="#4ADE80" />
            <rect x="305" y="101" width="6" height="6" fill="#4ADE80" />
            <rect x="429" y="112" width="6" height="6" fill="#4ADE80" />
            <rect x="553" y="125" width="6" height="6" fill="#4ADE80" />
            <rect x="677" y="139" width="6" height="6" fill="#4ADE80" />

            {/* X-Axis Month Labels */}
            <text x="60" y="205" fill="#A3A3A3" fontSize="11" fontFamily="Roboto Mono, monospace" textAnchor="middle">
              JUL
            </text>
            <text x="184" y="205" fill="#A3A3A3" fontSize="11" fontFamily="Roboto Mono, monospace" textAnchor="middle">
              AUG
            </text>
            <text x="308" y="205" fill="#A3A3A3" fontSize="11" fontFamily="Roboto Mono, monospace" textAnchor="middle">
              SEP
            </text>
            <text x="432" y="205" fill="#A3A3A3" fontSize="11" fontFamily="Roboto Mono, monospace" textAnchor="middle">
              OCT
            </text>
            <text x="556" y="205" fill="#A3A3A3" fontSize="11" fontFamily="Roboto Mono, monospace" textAnchor="middle">
              NOV
            </text>
            <text x="680" y="205" fill="#4ADE80" fontSize="11" fontFamily="Roboto Mono, monospace" textAnchor="middle">
              DEC
            </text>
          </svg>
        </div>
      </section>

      {/* Progress Bar Toward Saving Goal (Square Ends) */}
      <section className="bg-surface-card/90 border border-outline rounded-none p-gutter-xl flex flex-col gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-xs">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm uppercase text-accent">
              Q4 Saving Goal
            </span>
            <h2 className="font-headline text-title-md text-on-surface tabular-nums">
              ${state.savingsGoal.currentSavedDollars.toLocaleString()} of $
              {state.savingsGoal.targetDollars.toLocaleString()} Target Saved
            </h2>
          </div>
          <span className="font-mono text-mono-sm text-accent tabular-nums">
            {pctComplete}% COMPLETE
          </span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={pctComplete}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progress toward saving goal"
          className="w-full h-4 bg-surface border border-outline rounded-none"
        >
          <div className="h-full bg-primary rounded-none" style={{ width: `${pctComplete}%` }} />
        </div>
      </section>

      {/* Milestone / Achievement Grid of Square Badges */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-title-md text-on-surface">
            Milestones
          </h2>
          <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
            3 / 4 EARNED
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
          <article className="h-full bg-surface-card/90 border border-outline-active rounded-none p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm uppercase text-accent">Earned</span>
              <svg
                aria-hidden="true"
                className="w-4 h-4 text-primary"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="square"
                strokeLinejoin="miter"
              >
                <path d="M5 13L9 17L19 7" />
              </svg>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md text-on-surface">
                10% Water Reduction
              </h3>
              <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                Achieved Nov 18
              </span>
            </div>
          </article>

          <article className="h-full bg-surface-card/90 border border-outline-active rounded-none p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm uppercase text-accent">Earned</span>
              <svg
                aria-hidden="true"
                className="w-4 h-4 text-primary"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="square"
                strokeLinejoin="miter"
              >
                <path d="M5 13L9 17L19 7" />
              </svg>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md text-on-surface">
                30 Day Streak
              </h3>
              <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                Achieved Dec 2
              </span>
            </div>
          </article>

          <article className="h-full bg-surface-card/90 border border-outline-active rounded-none p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm uppercase text-accent">Earned</span>
              <svg
                aria-hidden="true"
                className="w-4 h-4 text-primary"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="square"
                strokeLinejoin="miter"
              >
                <path d="M5 13L9 17L19 7" />
              </svg>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md text-on-surface">
                Zero Landfill Week
              </h3>
              <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                Achieved Dec 6
              </span>
            </div>
          </article>

          <article className="h-full bg-surface-card/90 border border-outline rounded-none p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm uppercase text-on-surface-muted">
                In Progress
              </span>
              <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                {pctComplete}%
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md text-on-surface">
                20% Peak kWh Cut
              </h3>
              <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                Target: Dec 31
              </span>
            </div>
          </article>
        </div>
      </section>

      {/* Monthly History Table */}
      <section className="bg-surface-card/90 border border-outline rounded-none p-gutter-xl flex flex-col gap-gutter-md">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-xs pb-gutter-md border-b border-outline">
          <h2 className="font-headline text-title-md text-on-surface">
            Monthly Savings History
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
                  Month
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-muted">
                  Water Saved
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-muted">
                  Electricity Saved
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-muted">
                  Cost Saved
                </th>
                <th className="py-gutter-sm pl-gutter-md text-right font-label text-label-sm uppercase text-on-surface-muted">
                  Change
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline">
              {historyRows.map((row) => (
                <tr key={row.month}>
                  <td className="py-gutter-md pr-gutter-md font-mono text-mono-sm text-on-surface">
                    {row.month}
                  </td>
                  <td className="py-gutter-md px-gutter-md font-mono text-mono-sm text-on-surface tabular-nums">
                    {row.water}
                  </td>
                  <td className="py-gutter-md px-gutter-md font-mono text-mono-sm text-on-surface tabular-nums">
                    {row.elec}
                  </td>
                  <td className="py-gutter-md px-gutter-md font-mono text-mono-sm text-on-surface tabular-nums">
                    {row.cost}
                  </td>
                  <td className="py-gutter-md pl-gutter-md text-right font-mono text-mono-sm text-accent tabular-nums">
                    {row.change}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
