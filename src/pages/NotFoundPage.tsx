import { EcoTrackLogoIcon } from '../components/AppShell';
import { NodeWebCanvas } from '../components/NodeWebCanvas';
import { useRouter } from '../lib/router';
import { useEcoTrack } from '../lib/store';

export function NotFoundPage() {
  const { navigate } = useRouter();
  const { state } = useEcoTrack();

  return (
    <>
      <NodeWebCanvas opacity="full" cols={8} rows={6} hoverRadius={200} />

      <main
        id="web-panel"
        className="relative z-10 min-h-screen bg-transparent text-on-surface overflow-hidden flex flex-col justify-between p-page-margin lg:p-section"
      >
        {/* Top-Left Overlay: EcoTrack Logo */}
        <header className="relative z-10 pointer-events-none flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="pointer-events-auto inline-flex items-center gap-gutter-sm w-fit focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <EcoTrackLogoIcon />
            <span className="font-headline text-title-md tracking-tight uppercase text-on-surface">
              EcoTrack
            </span>
          </button>

          <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
            Last updated: {state.lastUpdated}
          </span>
        </header>

        {/* Center 404 Card */}
        <section className="relative z-10 pointer-events-none flex items-center justify-center my-gutter-xl">
          <div className="pointer-events-auto w-full max-w-lg bg-surface-card/90 border border-outline-active rounded-none p-gutter-xl flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm uppercase text-accent tabular-nums">
                ERROR 404 · ROUTE NOT FOUND
              </span>
              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface">
                Page not found
              </h1>
              <p className="font-body text-body-md text-on-surface-muted text-pretty">
                The requested EcoTrack route does not exist or has not been configured yet. Return to the dashboard or jump to an active module below.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-md">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="inline-flex items-center justify-center bg-primary text-on-primary border border-outline-active rounded-none px-gutter-lg py-gutter-sm font-label text-label-lg uppercase tracking-wider transition-colors duration-state-change ease-state-change hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Go to Home
              </button>

              <button
                type="button"
                onClick={() => navigate('/')}
                className="inline-flex items-center justify-center bg-transparent text-on-surface border border-outline rounded-none px-gutter-lg py-gutter-sm font-label text-label-lg uppercase tracking-wider transition-colors duration-state-change ease-state-change hover:border-outline-active hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Back to Landing
              </button>
            </div>

            {/* Connected Routes */}
            <nav
              aria-label="Available routes"
              className="pt-gutter-md border-t border-outline flex flex-wrap items-center gap-gutter-md"
            >
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="font-label text-label-sm uppercase text-on-surface-muted hover:text-accent"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => navigate('/report-waste')}
                className="font-label text-label-sm uppercase text-on-surface-muted hover:text-accent"
              >
                Report Waste
              </button>
              <button
                type="button"
                onClick={() => navigate('/consumption')}
                className="font-label text-label-sm uppercase text-on-surface-muted hover:text-accent"
              >
                Consumption
              </button>
              <button
                type="button"
                onClick={() => navigate('/savings')}
                className="font-label text-label-sm uppercase text-on-surface-muted hover:text-accent"
              >
                Savings Record
              </button>
              <button
                type="button"
                onClick={() => navigate('/my-usage')}
                className="font-label text-label-sm uppercase text-on-surface-muted hover:text-accent"
              >
                My Usage
              </button>
            </nav>
          </div>
        </section>

        {/* Bottom-Left Footer Note */}
        <footer className="relative z-10 pointer-events-none flex flex-wrap items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">
            EcoTrack Resource &amp; Waste Console
          </span>
          <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
            STATUS 404
          </span>
        </footer>
      </main>
    </>
  );
}
