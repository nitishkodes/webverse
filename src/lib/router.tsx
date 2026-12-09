import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

export type AppRoute =
  | '/'
  | '/login'
  | '/signup'
  | '/dashboard'
  | '/report-waste'
  | '/consumption'
  | '/savings'
  | '/my-usage'
  | '/profile'
  | '/404';

const KNOWN_ROUTES: Set<string> = new Set([
  '/',
  '/login',
  '/signup',
  '/dashboard',
  '/report-waste',
  '/consumption',
  '/savings',
  '/my-usage',
  '/profile',
  '/404',
]);

function normalizePath(pathname: string): AppRoute {
  const cleaned = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  if (KNOWN_ROUTES.has(cleaned)) {
    return cleaned as AppRoute;
  }
  return '/404';
}

interface RouterContextValue {
  route: AppRoute;
  rawPath: string;
  navigate: (to: string, options?: { hash?: string }) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export function RouterProvider({ children }: { children: ReactNode }) {
  const [rawPath, setRawPath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  const navigate = useCallback((to: string, options?: { hash?: string }) => {
    if (typeof window === 'undefined') return;
    const targetUrl = options?.hash ? `${to}#${options.hash}` : to;
    if (window.location.pathname + window.location.hash !== targetUrl) {
      window.history.pushState({}, '', targetUrl);
    }
    setRawPath(to);
    if (options?.hash) {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(options.hash!);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRawPath(window.location.pathname);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const route = normalizePath(rawPath);

  return (
    <RouterContext.Provider value={{ route, rawPath, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used inside RouterProvider');
  }
  return ctx;
}
