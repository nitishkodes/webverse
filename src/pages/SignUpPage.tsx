import { useMemo, useState, type FormEvent } from 'react';
import { EcoTrackLogoIcon } from '../components/AppShell';
import { NodeWebCanvas } from '../components/NodeWebCanvas';
import { useRouter } from '../lib/router';
import { BUILDING_DIRECTORY, useEcoTrack } from '../lib/store';

export function SignUpPage() {
  const { navigate } = useRouter();
  const { signup } = useEcoTrack();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [buildingCode, setBuildingCode] = useState('');
  const [unitNumber, setUnitNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [terms, setTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const passwordScore = useMemo(() => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  }, [password]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const upperCode = buildingCode.trim().toUpperCase();
    const trimmedUnit = unitNumber.trim();

    const nextErrors: Record<string, boolean> = {
      fullName: !trimmedName,
      email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail),
      phone: trimmedPhone.length < 7,
      buildingCode: !(
        upperCode.length >= 4 &&
        (Object.prototype.hasOwnProperty.call(BUILDING_DIRECTORY, upperCode) ||
          /^[A-Z]{2,4}-[0-9]{2,4}$/.test(upperCode))
      ),
      unit: !trimmedUnit,
      password: password.length < 8,
      confirmPassword: !confirmPassword || confirmPassword !== password,
      terms: !terms,
    };

    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    signup({
      fullName: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      buildingCode: upperCode,
      unitNumber: trimmedUnit,
    });
    navigate('/dashboard');
  };

  return (
    <>
      <NodeWebCanvas opacity="full" cols={9} rows={6} hoverRadius={190} />

      <main className="relative z-10 min-h-screen w-full max-w-7xl mx-auto px-page-margin py-gutter-xl lg:py-section flex flex-col lg:grid lg:grid-cols-12 lg:items-center gap-gutter-xl bg-transparent text-on-surface">
        {/* Left Brand Column */}
        <section
          id="web-panel"
          className="lg:col-span-5 lg:h-full lg:relative flex flex-col lg:justify-center gap-gutter-lg pointer-events-none"
        >
          {/* Top-Left: EcoTrack Logo */}
          <div className="pointer-events-auto lg:absolute lg:top-0 lg:left-0">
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

          <div className="flex flex-col gap-gutter-sm max-w-md lg:pl-gutter-md">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface text-balance">
              Track what you use. Report what you waste.
            </h2>
            <p className="font-body text-body-md text-on-surface-muted text-pretty">
              Building-level water, electricity and waste tracking in one place.
            </p>
          </div>
        </section>

        {/* Right Side: Vertically Centered Frosted-Glass Sign Up Card */}
        <section className="lg:col-span-7 w-full flex flex-col items-center lg:items-end justify-center my-auto lg:my-0">
          <div className="w-full max-w-xl bg-surface-card/55 backdrop-blur-md border border-primary/40 rounded-none p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
            {/* Card Header */}
            <header className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm uppercase text-accent">
                CREATE ACCOUNT
              </span>
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                Join EcoTrack
              </h1>
              <p className="font-body text-body-md text-on-surface-muted text-pretty">
                Track your usage, report waste and save more.
              </p>
            </header>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                {/* Full Name */}
                <div className="sm:col-span-2 flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="full-name"
                    className="font-label text-label-sm uppercase text-on-surface-muted"
                  >
                    Full Name
                  </label>
                  <input
                    id="full-name"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    placeholder="Maya Chen"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="w-full bg-black/50 text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-body text-body-md placeholder:text-on-surface-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:border-outline-active focus:ring-0"
                  />
                  {errors.fullName && (
                    <p className="border border-error bg-black/50 px-gutter-sm py-gutter-xs rounded-none font-label text-label-sm text-error">
                      Please enter your full name.
                    </p>
                  )}
                </div>

                {/* Email */}
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="email"
                    className="font-label text-label-sm uppercase text-on-surface-muted"
                  >
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="maya.chen@northtower.io"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-black/50 text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-body text-body-md placeholder:text-on-surface-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:border-outline-active focus:ring-0"
                  />
                  {errors.email && (
                    <p className="border border-error bg-black/50 px-gutter-sm py-gutter-xs rounded-none font-label text-label-sm text-error">
                      Enter a valid email address.
                    </p>
                  )}
                </div>

                {/* Phone Number */}
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="phone"
                    className="font-label text-label-sm uppercase text-on-surface-muted"
                  >
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+1 (415) 555-0194"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="w-full bg-black/50 text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-body text-body-md placeholder:text-on-surface-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:border-outline-active focus:ring-0"
                  />
                  {errors.phone && (
                    <p className="border border-error bg-black/50 px-gutter-sm py-gutter-xs rounded-none font-label text-label-sm text-error">
                      Enter a valid phone number.
                    </p>
                  )}
                </div>

                {/* Building Code */}
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="building-code"
                    className="font-label text-label-sm uppercase text-on-surface-muted"
                  >
                    Building Code
                  </label>
                  <input
                    id="building-code"
                    name="buildingCode"
                    type="text"
                    placeholder="Enter your building code (e.g. NT-420)"
                    value={buildingCode}
                    onChange={(e) => setBuildingCode(e.target.value)}
                    required
                    className="w-full bg-black/50 text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-mono text-mono-sm placeholder:font-body placeholder:text-body-md placeholder:text-on-surface-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:border-outline-active focus:ring-0"
                  />
                  <span className="font-mono text-mono-sm text-on-surface-muted">
                    Get this code from your building admin (e.g. NT-420)
                  </span>
                  {errors.buildingCode && (
                    <p className="border border-error bg-black/50 px-gutter-sm py-gutter-xs rounded-none font-label text-label-sm text-error">
                      Building code not found
                    </p>
                  )}
                </div>

                {/* Flat / Unit Number */}
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="unit-number"
                    className="font-label text-label-sm uppercase text-on-surface-muted"
                  >
                    Flat / Unit Number
                  </label>
                  <input
                    id="unit-number"
                    name="unitNumber"
                    type="text"
                    placeholder="e.g. A-04"
                    value={unitNumber}
                    onChange={(e) => setUnitNumber(e.target.value)}
                    required
                    className="w-full bg-black/50 text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-body text-body-md placeholder:text-on-surface-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:border-outline-active focus:ring-0"
                  />
                  {errors.unit && (
                    <p className="border border-error bg-black/50 px-gutter-sm py-gutter-xs rounded-none font-label text-label-sm text-error">
                      Enter your flat or unit number.
                    </p>
                  )}
                </div>

                {/* Password with Show/Hide Toggle + 4-Segment Strength Bar */}
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="password"
                    className="font-label text-label-sm uppercase text-on-surface-muted"
                  >
                    Password
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Create password"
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

                  {/* 4-Segment Square Password Strength Bar */}
                  <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
                    <div aria-label="Password strength" className="grid grid-cols-4 gap-gutter-xs">
                      {[0, 1, 2, 3].map((idx) => (
                        <div
                          key={idx}
                          className={`h-1.5 rounded-none ${
                            idx < passwordScore
                              ? passwordScore <= 1
                                ? 'bg-error'
                                : 'bg-primary'
                              : 'bg-outline'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                      STRENGTH: {passwordScore} / 4
                    </span>
                  </div>
                  {errors.password && (
                    <p className="border border-error bg-black/50 px-gutter-sm py-gutter-xs rounded-none font-label text-label-sm text-error">
                      Password must be at least 8 characters.
                    </p>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="confirm-password"
                    className="font-label text-label-sm uppercase text-on-surface-muted"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="confirm-password"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="w-full bg-black/50 text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-body text-body-md placeholder:text-on-surface-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:border-outline-active focus:ring-0"
                  />
                  {errors.confirmPassword && (
                    <p className="border border-error bg-black/50 px-gutter-sm py-gutter-xs rounded-none font-label text-label-sm text-error">
                      Passwords do not match.
                    </p>
                  )}
                </div>
              </div>

              {/* Terms & Privacy Checkbox */}
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="terms" className="flex items-start gap-gutter-sm cursor-pointer">
                  <input
                    id="terms"
                    name="terms"
                    type="checkbox"
                    checked={terms}
                    onChange={(e) => setTerms(e.target.checked)}
                    className="mt-0.5 w-4 h-4 bg-black/50 text-primary border border-outline rounded-none focus:ring-0 focus:ring-offset-0 focus:border-outline-active accent-primary"
                  />
                  <span className="font-body text-body-md text-on-surface-muted">
                    I agree to the{' '}
                    <button
                      type="button"
                      onClick={() => navigate('/404')}
                      className="text-accent hover:underline"
                    >
                      Terms
                    </button>{' '}
                    and{' '}
                    <button
                      type="button"
                      onClick={() => navigate('/404')}
                      className="text-accent hover:underline"
                    >
                      Privacy Policy
                    </button>
                    .
                  </span>
                </label>
                {errors.terms && (
                  <p className="border border-error bg-black/50 px-gutter-sm py-gutter-xs rounded-none font-label text-label-sm text-error">
                    You must agree to the Terms and Privacy Policy.
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <div className="pt-gutter-xs">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center bg-primary text-on-primary border border-outline-active rounded-none px-gutter-lg py-gutter-sm font-label text-label-lg uppercase tracking-wider transition-colors duration-state-change ease-state-change hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  SIGN UP
                </button>
              </div>
            </form>

            {/* Divider & Login Link */}
            <div className="pt-gutter-md border-t border-outline flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-md text-on-surface-muted">
                Already have an account?
              </span>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="font-label text-label-lg uppercase text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              >
                LOG IN
              </button>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
