import { useState, type FormEvent } from 'react';
import { AppShell } from '../components/AppShell';
import { useRouter } from '../lib/router';
import { getInitials, useEcoTrack } from '../lib/store';

export function ProfilePage() {
  const { navigate } = useRouter();
  const { state, logout, updateProfile } = useEcoTrack();

  const [fullName, setFullName] = useState(state.user.fullName);
  const [email, setEmail] = useState(state.user.email);
  const [phone, setPhone] = useState(state.user.phone);
  const [buildingCode, setBuildingCode] = useState(state.user.buildingCode);
  const [unitNumber, setUnitNumber] = useState(state.user.unitNumber);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    updateProfile({
      fullName: fullName.trim() || state.user.fullName,
      email: email.trim() || state.user.email,
      phone: phone.trim() || state.user.phone,
      buildingCode: buildingCode.trim().toUpperCase() || state.user.buildingCode,
      unitNumber: unitNumber.trim().toUpperCase() || state.user.unitNumber,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <AppShell
      activeRoute="/profile"
      buildingLabel={`${state.user.buildingName} · ${state.user.unitNumber}`}
      userName={state.user.fullName}
      userInitials={getInitials(state.user.fullName)}
      lastUpdated={`Last updated: ${state.lastUpdated}`}
      onLogout={() => {
        logout();
        navigate('/login');
      }}
    >
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase text-accent">
            Account Settings
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Operator Profile
          </h1>
        </div>
        <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
          Last updated: {state.lastUpdated}
        </span>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-surface-card/90 border border-outline rounded-none p-gutter-xl flex flex-col gap-gutter-lg"
        >
          <header className="flex flex-col gap-gutter-xs pb-gutter-md border-b border-outline">
            <h2 className="font-headline text-title-md text-on-surface">
              Identity &amp; Space Assignment
            </h2>
            <p className="font-body text-body-md text-on-surface-muted">
              Update your building code, unit assignment, and contact details.
            </p>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="sm:col-span-2 flex flex-col gap-gutter-xs">
              <label htmlFor="prof-name" className="font-label text-label-sm uppercase text-on-surface">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-surface text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-body text-body-md focus:outline-none focus:border-outline-active focus:ring-0"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="prof-email" className="font-label text-label-sm uppercase text-on-surface">
                Email
              </label>
              <input
                id="prof-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-surface text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-body text-body-md focus:outline-none focus:border-outline-active focus:ring-0"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="prof-phone" className="font-label text-label-sm uppercase text-on-surface">
                Phone Number
              </label>
              <input
                id="prof-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-surface text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-body text-body-md focus:outline-none focus:border-outline-active focus:ring-0"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="prof-building" className="font-label text-label-sm uppercase text-on-surface">
                Building Code
              </label>
              <input
                id="prof-building"
                type="text"
                value={buildingCode}
                onChange={(e) => setBuildingCode(e.target.value)}
                className="w-full bg-surface text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-mono text-mono-sm focus:outline-none focus:border-outline-active focus:ring-0"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="prof-unit" className="font-label text-label-sm uppercase text-on-surface">
                Flat / Unit Number
              </label>
              <input
                id="prof-unit"
                type="text"
                value={unitNumber}
                onChange={(e) => setUnitNumber(e.target.value)}
                className="w-full bg-surface text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-mono text-mono-sm focus:outline-none focus:border-outline-active focus:ring-0"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm">
            <button
              type="submit"
              className="inline-flex items-center justify-center bg-primary text-on-primary border border-outline-active rounded-none px-gutter-lg py-gutter-sm font-label text-label-lg uppercase tracking-wider transition-colors duration-state-change ease-state-change hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Save Changes
            </button>
            {savedNotice && (
              <span className="font-mono text-mono-sm text-accent uppercase">
                Profile updated
              </span>
            )}
          </div>
        </form>

        <div className="lg:col-span-5 bg-surface-card/90 border border-outline rounded-none p-gutter-xl flex flex-col gap-gutter-md">
          <header className="flex flex-col gap-gutter-xs pb-gutter-md border-b border-outline">
            <span className="font-label text-label-sm uppercase text-accent">
              Assigned Meter Space
            </span>
            <h2 className="font-headline text-title-md text-on-surface">
              {state.user.buildingName} · {state.user.unitNumber}
            </h2>
          </header>

          <dl className="divide-y divide-outline">
            <div className="py-gutter-sm flex items-center justify-between gap-gutter-md">
              <dt className="font-label text-label-sm uppercase text-on-surface-muted">Building Code</dt>
              <dd className="font-mono text-mono-sm text-on-surface tabular-nums">{state.user.buildingCode}</dd>
            </div>
            <div className="py-gutter-sm flex items-center justify-between gap-gutter-md">
              <dt className="font-label text-label-sm uppercase text-on-surface-muted">Active Waste Reports</dt>
              <dd className="font-mono text-mono-sm text-accent tabular-nums">{state.wasteReports.length}</dd>
            </div>
            <div className="py-gutter-sm flex items-center justify-between gap-gutter-md">
              <dt className="font-label text-label-sm uppercase text-on-surface-muted">Meter Readings Logged</dt>
              <dd className="font-mono text-mono-sm text-on-surface tabular-nums">
                {state.consumptionReadings.length}
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </AppShell>
  );
}
