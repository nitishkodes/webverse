import { useState } from 'react';
import { EcoTrackLogoIcon } from '../components/AppShell';
import { NodeWebCanvas } from '../components/NodeWebCanvas';
import { ResilientImage } from '../components/ResilientImage';
import { useRouter } from '../lib/router';
import { IMAGES, useEcoTrack } from '../lib/store';

export function LandingPage() {
  const { navigate } = useRouter();
  const { state } = useEcoTrack();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleGetStarted = () => {
    navigate(state.isAuthenticated ? '/dashboard' : '/signup');
  };

  return (
    <>
      <NodeWebCanvas opacity="full" cols={9} rows={6} hoverRadius={190} />

      <div className="relative z-10 min-h-screen flex flex-col bg-transparent text-on-surface">
        {/* Top Navigation */}
        <header className="w-full border-b border-outline bg-surface/85 sticky top-0 z-30">
          <div className="max-w-7xl mx-auto px-page-margin h-16 flex items-center justify-between gap-gutter-lg">
            {/* Logo */}
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-gutter-sm whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              <EcoTrackLogoIcon />
              <span className="font-headline text-title-md tracking-tight uppercase text-on-surface">
                EcoTrack
              </span>
            </a>

            {/* Desktop Nav Links */}
            <nav aria-label="Primary" className="hidden md:flex items-center gap-gutter-xl">
              <a
                href="#features"
                className="font-label text-label-lg uppercase text-on-surface-muted whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:text-on-surface"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                className="font-label text-label-lg uppercase text-on-surface-muted whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:text-on-surface"
              >
                How it works
              </a>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="font-label text-label-lg uppercase text-on-surface-muted whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:text-on-surface"
              >
                Login
              </button>
            </nav>

            {/* Desktop Primary CTA + Mobile Toggle */}
            <div className="flex items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={handleGetStarted}
                className="inline-flex items-center justify-center bg-primary text-on-primary border border-outline-active rounded-none px-gutter-md py-gutter-sm font-label text-label-lg uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Get Started
              </button>

              <button
                type="button"
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-menu"
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="md:hidden inline-flex items-center justify-center bg-surface-card/90 text-on-surface border border-outline rounded-none p-gutter-sm transition-colors duration-state-change ease-state-change hover:border-outline-active hover:text-accent"
              >
                <svg
                  aria-hidden="true"
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                >
                  <path d="M4 7H20M4 12H20M4 17H20" />
                </svg>
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div
              id="mobile-menu"
              className="md:hidden border-t border-outline bg-surface-card/90 px-page-margin py-gutter-md"
            >
              <nav aria-label="Mobile" className="flex flex-col gap-gutter-md">
                <a
                  href="#features"
                  onClick={() => setMobileMenuOpen(false)}
                  className="font-label text-label-lg uppercase text-on-surface-muted hover:text-on-surface"
                >
                  Features
                </a>
                <a
                  href="#how-it-works"
                  onClick={() => setMobileMenuOpen(false)}
                  className="font-label text-label-lg uppercase text-on-surface-muted hover:text-on-surface"
                >
                  How it works
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('/login');
                  }}
                  className="text-left font-label text-label-lg uppercase text-on-surface-muted hover:text-on-surface"
                >
                  Login
                </button>
              </nav>
            </div>
          )}
        </header>

        <main id="top" className="flex-1">
          {/* Hero Section */}
          <section className="max-w-7xl mx-auto px-page-margin py-section lg:py-section-lg">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
              {/* Hero Copy */}
              <div className="lg:col-span-6 flex flex-col gap-gutter-lg items-start">
                <div className="flex flex-wrap items-center gap-gutter-md">
                  <span className="inline-flex items-center gap-gutter-xs bg-surface-card/90 text-accent border border-outline-active rounded-none px-gutter-sm py-gutter-xs font-label text-label-sm uppercase">
                    Building Resource Console
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                    Last updated: {state.lastUpdated}
                  </span>
                </div>

                <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
                  Track what you use. Report what you waste. Save more.
                </h1>

                <p className="font-body text-body-lg text-on-surface-muted max-w-prose text-pretty">
                  EcoTrack gives individuals and building operations a single static workspace to log waste streams, monitor water and electricity meters, and verify resource savings.
                </p>

                <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
                  <button
                    type="button"
                    onClick={handleGetStarted}
                    className="inline-flex items-center justify-center bg-primary text-on-primary border border-outline-active rounded-none px-gutter-lg py-gutter-sm font-label text-label-lg uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    Get Started
                  </button>

                  <a
                    href="#features"
                    className="inline-flex items-center justify-center bg-transparent text-on-surface border border-outline rounded-none px-gutter-lg py-gutter-sm font-label text-label-lg uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:border-outline-active hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    Learn More
                  </a>
                </div>
              </div>

              {/* Hero Dashboard Preview */}
              <div className="lg:col-span-6">
                <div className="bg-surface-card/90 border border-outline-active rounded-none">
                  <div className="flex items-center justify-between px-gutter-md py-gutter-sm border-b border-outline">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="inline-block w-2 h-2 bg-primary rounded-none" aria-hidden="true" />
                      <span className="font-mono text-mono-sm text-on-surface uppercase">
                        Console Preview · {state.user.buildingName}
                      </span>
                    </div>
                    <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                      Snapshot 21:00
                    </span>
                  </div>
                  <ResilientImage
                    src={IMAGES.dashboardPreview}
                    alt="EcoTrack dark mode dashboard showing electricity, water, and waste tracking charts"
                    className="w-full aspect-video object-cover rounded-none block"
                    fallbackLabel="ECOTRACK DASHBOARD CONSOLE"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Three-Column Features Row */}
          <section id="features" className="border-t border-outline">
            <div className="max-w-7xl mx-auto px-page-margin py-section">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-xl">
                <div className="flex flex-col gap-gutter-sm">
                  <span className="font-label text-label-sm uppercase text-accent">
                    Core Capabilities
                  </span>
                  <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
                    Built for verifiable resource control.
                  </h2>
                </div>
                <p className="font-body text-body-md text-on-surface-muted max-w-md text-pretty">
                  Every module outputs clean, auditable records with zero visual noise.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
                {/* Feature 1: Waste Reporting */}
                <article className="h-full bg-surface-card/90 text-on-surface-card border border-outline-active rounded-none p-gutter-xl flex flex-col justify-between gap-gutter-xl">
                  <header className="flex items-center justify-between gap-gutter-md">
                    <span className="font-label text-label-sm uppercase text-accent">
                      01 / Waste Reporting
                    </span>
                    <svg
                      aria-hidden="true"
                      className="w-5 h-5 text-primary"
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
                  <div className="flex flex-col gap-gutter-sm">
                    <h3 className="font-title text-title-md text-on-surface-card">
                      Waste Reporting
                    </h3>
                    <p className="font-body text-body-md text-on-surface-muted text-pretty">
                      Log landfill, recycling, and organics by floor or unit in seconds. Tag haul weights and attach zone notes for facility audits.
                    </p>
                  </div>
                </article>

                {/* Feature 2: Consumption Tracking */}
                <article className="h-full bg-surface-card/90 text-on-surface-card border border-outline-active rounded-none p-gutter-xl flex flex-col justify-between gap-gutter-xl">
                  <header className="flex items-center justify-between gap-gutter-md">
                    <span className="font-label text-label-sm uppercase text-accent">
                      02 / Consumption Tracking
                    </span>
                    <svg
                      aria-hidden="true"
                      className="w-5 h-5 text-primary"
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
                  <div className="flex flex-col gap-gutter-sm">
                    <h3 className="font-title text-title-md text-on-surface-card">
                      Consumption Tracking
                    </h3>
                    <p className="font-body text-body-md text-on-surface-muted text-pretty">
                      Track electricity in kilowatt-hours and water in liters across meters. Compare daily and monthly snapshots against targets.
                    </p>
                  </div>
                </article>

                {/* Feature 3: Savings Record */}
                <article className="h-full bg-surface-card/90 text-on-surface-card border border-outline-active rounded-none p-gutter-xl flex flex-col justify-between gap-gutter-xl">
                  <header className="flex items-center justify-between gap-gutter-md">
                    <span className="font-label text-label-sm uppercase text-accent">
                      03 / Savings Record
                    </span>
                    <svg
                      aria-hidden="true"
                      className="w-5 h-5 text-primary"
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
                  <div className="flex flex-col gap-gutter-sm">
                    <h3 className="font-title text-title-md text-on-surface-card">
                      Savings Record
                    </h3>
                    <p className="font-body text-body-md text-on-surface-muted text-pretty">
                      Maintain a permanent ledger of kilowatt-hours, liters, and waste diverted from landfill with timestamped verification.
                    </p>
                  </div>
                </article>
              </div>
            </div>
          </section>

          {/* 3-Step "How it works" Strip */}
          <section id="how-it-works" className="border-t border-outline bg-surface/85">
            <div className="max-w-7xl mx-auto px-page-margin py-section">
              <div className="flex flex-col gap-gutter-sm mb-gutter-xl">
                <span className="font-label text-label-sm uppercase text-accent">
                  Workflow
                </span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  How it works
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 border border-outline rounded-none divide-y md:divide-y-0 md:divide-x divide-outline bg-surface-card/90">
                <div className="p-gutter-xl flex flex-col gap-gutter-md">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center justify-center bg-surface text-accent border border-outline-active rounded-none px-gutter-sm py-gutter-xs font-mono text-mono-sm tabular-nums">
                      STEP 01
                    </span>
                  </div>
                  <h3 className="font-title text-title-md text-on-surface">
                    Connect your space
                  </h3>
                  <p className="font-body text-body-md text-on-surface-muted text-pretty">
                    Add your home, office floor, or building meters and define baseline waste streams.
                  </p>
                </div>

                <div className="p-gutter-xl flex flex-col gap-gutter-md">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center justify-center bg-surface text-accent border border-outline-active rounded-none px-gutter-sm py-gutter-xs font-mono text-mono-sm tabular-nums">
                      STEP 02
                    </span>
                  </div>
                  <h3 className="font-title text-title-md text-on-surface">
                    Report &amp; record
                  </h3>
                  <p className="font-body text-body-md text-on-surface-muted text-pretty">
                    Submit waste logs and review water and electricity meter snapshots in one place.
                  </p>
                </div>

                <div className="p-gutter-xl flex flex-col gap-gutter-md">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center justify-center bg-surface text-accent border border-outline-active rounded-none px-gutter-sm py-gutter-xs font-mono text-mono-sm tabular-nums">
                      STEP 03
                    </span>
                  </div>
                  <h3 className="font-title text-title-md text-on-surface">
                    Measure net savings
                  </h3>
                  <p className="font-body text-body-md text-on-surface-muted text-pretty">
                    Compare verified reductions month over month and export clean audit summaries.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Stats Band */}
          <section className="border-t border-b border-outline bg-surface-card/90">
            <div className="max-w-7xl mx-auto px-page-margin py-section">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm pb-gutter-lg mb-gutter-xl border-b border-outline">
                <span className="font-label text-label-sm uppercase text-accent">
                  Verified Network Snapshot
                </span>
                <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                  Last updated: {state.lastUpdated}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-xl">
                <div className="flex flex-col gap-gutter-xs border-l border-outline-active pl-gutter-lg">
                  <span className="font-display text-headline-lg-mobile md:text-headline-lg text-accent tabular-nums">
                    14,820 kg
                  </span>
                  <span className="font-label text-label-sm uppercase text-on-surface-muted">
                    Total Waste Reported
                  </span>
                </div>

                <div className="flex flex-col gap-gutter-xs border-l border-outline-active pl-gutter-lg">
                  <span className="font-display text-headline-lg-mobile md:text-headline-lg text-accent tabular-nums">
                    312,400 L
                  </span>
                  <span className="font-label text-label-sm uppercase text-on-surface-muted">
                    Water Saved
                  </span>
                </div>

                <div className="flex flex-col gap-gutter-xs border-l border-outline-active pl-gutter-lg">
                  <span className="font-display text-headline-lg-mobile md:text-headline-lg text-accent tabular-nums">
                    48,950 kWh
                  </span>
                  <span className="font-label text-label-sm uppercase text-on-surface-muted">
                    Energy Saved
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Final Call-to-Action */}
          <section id="login" className="max-w-7xl mx-auto px-page-margin py-section">
            <div className="bg-surface-card/90 border border-outline-active rounded-none p-gutter-xl lg:p-section flex flex-col md:flex-row md:items-center justify-between gap-gutter-xl">
              <div className="flex flex-col gap-gutter-sm max-w-xl">
                <span className="font-label text-label-sm uppercase text-accent">
                  Ready to deploy
                </span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
                  Start tracking your building today.
                </h2>
                <p className="font-body text-body-md text-on-surface-muted text-pretty">
                  Set up your first meter and waste log in under three minutes.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-md">
                <button
                  type="button"
                  onClick={handleGetStarted}
                  className="inline-flex items-center justify-center bg-primary text-on-primary border border-outline-active rounded-none px-gutter-lg py-gutter-sm font-label text-label-lg uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  Get Started
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="inline-flex items-center justify-center bg-transparent text-on-surface border border-outline rounded-none px-gutter-lg py-gutter-sm font-label text-label-lg uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:border-outline-active hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  Login
                </button>
              </div>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="border-t border-outline bg-surface/85">
          <div className="max-w-7xl mx-auto px-page-margin py-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
            <div className="flex items-center gap-gutter-sm">
              <EcoTrackLogoIcon className="w-5 h-5 text-primary" />
              <span className="font-headline text-label-lg uppercase text-on-surface">
                EcoTrack
              </span>
              <span className="font-mono text-mono-sm text-on-surface-muted">
                © 2026
              </span>
            </div>

            <nav aria-label="Footer" className="flex flex-wrap items-center gap-gutter-lg">
              <a
                href="#features"
                className="font-label text-label-sm uppercase text-on-surface-muted hover:text-on-surface"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                className="font-label text-label-sm uppercase text-on-surface-muted hover:text-on-surface"
              >
                How it works
              </a>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="font-label text-label-sm uppercase text-on-surface-muted hover:text-on-surface"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => navigate('/404')}
                className="font-label text-label-sm uppercase text-on-surface-muted hover:text-on-surface"
              >
                Privacy
              </button>
              <button
                type="button"
                onClick={() => navigate('/404')}
                className="font-label text-label-sm uppercase text-on-surface-muted hover:text-on-surface"
              >
                Terms
              </button>
            </nav>
          </div>
        </footer>
      </div>
    </>
  );
}
