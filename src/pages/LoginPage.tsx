import { useState, type FormEvent } from 'react';
import { EcoTrackLogoIcon } from '../components/AppShell';
import { NodeWebCanvas } from '../components/NodeWebCanvas';
import { useRouter } from '../lib/router';
import { useEcoTrack } from '../lib/store';

export function LoginPage() {
  const { navigate } = useRouter();
  const { state, login } = useEcoTrack();
  const [email, setEmail] = useState(state.user.email || 'operator@ecotrack.io');
  const [password, setPassword] = useState('ecotrack-2026');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Enter your password.');
      return;
    }
    setError('');
    login(trimmedEmail);
    navigate('/dashboard');
  };

  return (
    <>
      <NodeWebCanvas opacity="full" cols={9} rows={6} hoverRadius={190} />

      <main className="relative z-10 min-h-screen w-full max-w-7xl mx-auto px-page-margin py-gutter-xl lg:py-section flex flex-col lg:grid lg:grid-cols-12 lg:items-center gap-gutter-xl bg-transparent text-on-surface">
        {/* Left Brand Column: Top-Left Logo & Bottom-Left Tagline over the Web */}
        <section
          id="web-panel"
          className="lg:col-span-6 lg:h-full flex flex-col justify-between gap-gutter-lg pointer-events-none"
        >
          {/* Top-Left: EcoTrack Logo */}
          <div className="pointer-events-auto">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-gutter-sm w-fit focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              <EcoTrackLogoIcon />
              <span className="font-headline text-title-md tracking-tight uppercase text-on-surface">
                EcoTrack
              </span>
            </button>
          </div>

          {/* Bottom-Left (Desktop): Tagline over the Web */}
          <div className="hidden lg:flex flex-col gap-gutter-xs max-w-md">
            <h2 className="font-headline text-headline-md text-on-surface text-balance">
              Track what you use. Report what you waste.
            </h2>
            <p className="font-body text-body-md text-on-surface-muted text-pretty">
              Building-level water, electricity, and waste telemetry in one static workspace.
            </p>
          </div>
        </section>

        {/* Right Side: Floating Frosted-Glass Login Card */}
        <section className="lg:col-span-6 w-full flex flex-col items-center lg:items-end justify-center my-auto lg:my-0">
          <div className="w-full max-w-md flex flex-col gap-gutter-lg">
            <div className="bg-surface-card/55 backdrop-blur-md border border-primary/40 rounded-none p-gutter-xl flex flex-col gap-gutter-lg">
              <header className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm uppercase text-accent">
                  ACCOUNT ACCESS
                </span>
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  Log in to EcoTrack
                </h1>
                <p className="font-body text-body-md text-on-surface-muted text-pretty">
                  Sign in with your building or personal account to continue.
                </p>
              </header>

              <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
                {/* Email */}
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="email"
                    className="font-label text-label-sm uppercase text-on-surface"
                  >
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="operator@ecotrack.io"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-black/50 text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-body text-body-md placeholder:text-on-surface-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:border-outline-active focus:ring-0"
                  />
                </div>

                {/* Password with Show/Hide Toggle */}
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <label
                      htmlFor="password"
                      className="font-label text-label-sm uppercase text-on-surface"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => navigate('/404')}
                      className="font-label text-label-sm uppercase text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative flex items-center">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full bg-black/50 text-on-surface border border-outline rounded-none pl-gutter-md pr-12 py-gutter-sm font-body text-body-md placeholder:text-on-surface-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:border-outline-active focus:ring-0"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-0 top-0 bottom-0 px-gutter-md inline-flex items-center justify-center text-on-surface-muted border-l border-outline bg-black/50 transition-colors duration-state-change ease-state-change hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-outline-active"
                    >
                      {showPassword ? (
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
                          <path d="M3 3L21 21M10.5 5.2C11 5.1 11.5 5 12 5C18 5 22 12 22 12C21.2 13.4 20.1 14.8 18.8 15.9M6.2 6.8C3.9 8.5 2 12 2 12C2 12 6 19 12 19C13.6 19 15 18.5 16.3 17.8" />
                        </svg>
                      ) : (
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
                          <path d="M2 12S6 5 12 5S22 12 22 12S18 19 12 19S2 12 2 12Z" />
                          <rect x="9.5" y="9.5" width="5" height="5" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <p className="border border-error bg-black/50 px-gutter-sm py-gutter-xs rounded-none font-label text-label-sm text-error">
                    {error}
                  </p>
                )}

                {/* Submit Button */}
                <div className="pt-gutter-sm">
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center bg-primary text-on-primary border border-outline-active rounded-none px-gutter-lg py-gutter-sm font-label text-label-lg uppercase tracking-wider transition-colors duration-state-change ease-state-change hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    LOG IN
                  </button>
                </div>
              </form>

              <div className="pt-gutter-md border-t border-outline flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-body-md text-on-surface-muted">
                  New here?
                </span>
                <button
                  type="button"
                  onClick={() => navigate('/signup')}
                  className="font-label text-label-lg uppercase text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                >
                  SIGN UP
                </button>
              </div>
            </div>

            {/* Staff Login Link Below Card */}
            <div className="flex items-center justify-center gap-gutter-xs">
              <span className="font-body text-body-md text-on-surface-muted">
                Collection staff?
              </span>
              <button
                type="button"
                onClick={() => navigate('/404')}
                className="font-label text-label-sm uppercase text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              >
                STAFF LOGIN
              </button>
            </div>
          </div>
        </section>

        {/* Mobile Bottom Tagline over the Web */}
        <div className="lg:hidden flex flex-col gap-gutter-xs max-w-md pointer-events-none">
          <h2 className="font-headline text-headline-lg-mobile text-on-surface text-balance">
            Track what you use. Report what you waste.
          </h2>
          <p className="font-body text-body-md text-on-surface-muted text-pretty">
            Building-level water, electricity, and waste telemetry in one static workspace.
          </p>
        </div>
      </main>
    </>
  );
}
