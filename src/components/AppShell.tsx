import type { ReactNode } from 'react';
import { NodeWebCanvas } from './NodeWebCanvas';
import { useRouter, type AppRoute } from '../lib/router';

interface AppShellProps {
  activeRoute: AppRoute;
  buildingLabel: string;
  userName: string;
  userInitials: string;
  lastUpdated: string;
  onLogout: () => void;
  children: ReactNode;
}

interface NavItem {
  route: AppRoute;
  label: string;
  icon: ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  {
    route: '/dashboard',
    label: 'Home',
    icon: (
      <svg
        aria-hidden="true"
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        <path d="M3 10L12 3L21 10V20H14V14H10V20H3V10Z" />
      </svg>
    ),
  },
  {
    route: '/report-waste',
    label: 'Report Waste',
    icon: (
      <svg
        aria-hidden="true"
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        <path d="M4 7H20M9 7V4H15V7M6 7V20H18V7" />
      </svg>
    ),
  },
  {
    route: '/consumption',
    label: 'Consumption',
    icon: (
      <svg
        aria-hidden="true"
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        <path d="M13 3L5 14H12L11 21L19 10H12L13 3Z" />
      </svg>
    ),
  },
  {
    route: '/savings',
    label: 'Savings Record',
    icon: (
      <svg
        aria-hidden="true"
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        <path d="M4 20H20M6 16V11M12 16V7M18 16V4" />
      </svg>
    ),
  },
  {
    route: '/my-usage',
    label: 'My Usage',
    icon: (
      <svg
        aria-hidden="true"
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        <rect x="4" y="4" width="16" height="16" />
        <path d="M8 15L11 11L14 13L17 8" />
      </svg>
    ),
  },
  {
    route: '/profile',
    label: 'Profile',
    icon: (
      <svg
        aria-hidden="true"
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        <rect x="8" y="4" width="8" height="8" />
        <path d="M4 20V17H20V20" />
      </svg>
    ),
  },
];

export function EcoTrackLogoIcon({ className = 'w-6 h-6 text-primary shrink-0' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      strokeLinejoin="miter"
    >
      <rect x="3" y="3" width="18" height="18" />
      <path d="M8 12H16M12 8V16" />
    </svg>
  );
}

export function AppShell({
  activeRoute,
  buildingLabel,
  userName,
  userInitials,
  lastUpdated,
  onLogout,
  children,
}: AppShellProps) {
  const { navigate } = useRouter();

  return (
    <>
      <NodeWebCanvas opacity="subtle" cols={9} rows={6} hoverRadius={190} />

      <div className="relative z-10 min-h-screen flex bg-transparent text-on-surface">
        {/* Left Sidebar (Desktop) */}
        <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-surface-card/90 border-r border-outline min-h-screen justify-between">
          <div className="flex flex-col">
            {/* Brand Header */}
            <div className="h-16 px-gutter-lg border-b border-outline flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="inline-flex items-center gap-gutter-sm text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              >
                <EcoTrackLogoIcon />
                <span className="font-headline text-title-md tracking-tight uppercase text-on-surface whitespace-nowrap">
                  EcoTrack
                </span>
              </button>
            </div>

            {/* Primary Sidebar Navigation */}
            <nav aria-label="Sidebar" className="p-gutter-md flex flex-col gap-gutter-xs">
              {NAV_ITEMS.map((item) => {
                const isActive = activeRoute === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => navigate(item.route)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full text-left flex items-center gap-gutter-sm px-gutter-md py-gutter-sm border rounded-none font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                      isActive
                        ? 'bg-surface text-accent border-outline-active'
                        : 'text-on-surface-muted border-transparent hover:text-on-surface hover:border-outline'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar Footer Snapshot */}
          <div className="p-gutter-lg border-t border-outline flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm uppercase text-accent">
              Static Snapshot
            </span>
            <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
              {lastUpdated}
            </span>
          </div>
        </aside>

        {/* Main Area */}
        <div className="flex-1 flex flex-col min-w-0 pb-24 lg:pb-0">
          {/* Top Bar */}
          <header className="h-16 border-b border-outline bg-surface/85 px-page-margin flex items-center justify-between gap-gutter-md sticky top-0 z-20">
            <div className="flex items-center gap-gutter-sm min-w-0">
              <button
                type="button"
                aria-label="EcoTrack Home"
                onClick={() => navigate('/dashboard')}
                className="lg:hidden inline-flex items-center"
              >
                <EcoTrackLogoIcon className="w-5 h-5 text-primary shrink-0" />
              </button>
              <span className="font-label text-label-sm uppercase text-accent shrink-0">
                Building
              </span>
              <span className="font-title text-title-md text-on-surface truncate">
                {buildingLabel}
              </span>
            </div>

            <div className="flex items-center gap-gutter-md shrink-0">
              <button
                type="button"
                onClick={() => navigate('/profile')}
                className="flex items-center gap-gutter-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              >
                <div
                  aria-label={`User avatar ${userName}`}
                  className="w-8 h-8 bg-surface-card/90 border border-outline-active rounded-none flex items-center justify-center font-label text-label-sm text-accent shrink-0"
                >
                  <span>{userInitials}</span>
                </div>
                <span className="hidden sm:inline font-body text-body-md text-on-surface whitespace-nowrap">
                  {userName}
                </span>
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center justify-center bg-transparent text-on-surface border border-outline rounded-none px-gutter-md py-gutter-xs font-label text-label-sm uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:border-outline-active hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              >
                Logout
              </button>
            </div>
          </header>

          {/* Main Content */}
          <main className="max-w-7xl w-full mx-auto px-page-margin py-gutter-xl pb-24 lg:pb-gutter-xl flex flex-col gap-gutter-xl">
            {children}
          </main>
        </div>

        {/* Mobile Bottom Tab Bar */}
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-surface-card/90 border-t border-outline flex items-stretch overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => navigate(item.route)}
                aria-current={isActive ? 'page' : undefined}
                className={`shrink-0 flex-1 min-w-[84px] px-gutter-sm py-gutter-sm flex flex-col items-center justify-center gap-gutter-xs transition-colors duration-state-change ease-state-change ${
                  isActive
                    ? 'bg-surface text-accent border-t-2 border-outline-active'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                {item.icon}
                <span className="font-label text-label-sm uppercase whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </>
  );
}
