import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { trackPageView } from '../utils/analytics';

const PRIVATE_ROBOTS_PREFIXES = [
  '/admin',
  '/employee',
  '/employee-login',
  '/activate-account',
  '/forgot-password',
  '/reset-password',
];

function syncRobotsDirective(pathname) {
  if (typeof document === 'undefined') return;
  const isPrivate = PRIVATE_ROBOTS_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  let meta = document.querySelector('meta[name="robots"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'robots';
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', isPrivate ? 'noindex, nofollow' : 'index, follow');
}

/**
 * RouteScrollWatcher:
 * 1. Resets scroll position on route transitions unless navigating to a hash anchor.
 * 2. Initializes and triggers scroll reveal animations across all pages.
 * 3. Tracks route page views with de-duplication against React re-renders.
 * 4. Keeps private workspace/auth routes marked noindex, nofollow for search crawlers.
 */
export default function RouteScrollWatcher() {
  const location = useLocation();
  const lastTracked = useRef('');
  useScrollReveal();

  useEffect(() => {
    syncRobotsDirective(location.pathname);
    if (lastTracked.current === location.pathname) return;

    // Defer by one animation frame so route page components finish updating document.title
    const rafId = requestAnimationFrame(() => {
      lastTracked.current = location.pathname;
      trackPageView(location.pathname);
    });
    return () => cancelAnimationFrame(rafId);
  }, [location.pathname]);

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash]);

  return null;
}
