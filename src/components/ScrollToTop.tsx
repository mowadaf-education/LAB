import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import {
  resetAppScrollPosition,
  shouldResetScrollForNavigation,
} from '../utils/scrollNavigationUtils';

/**
 * Ensures every navigation to a new route starts cleanly from the top of the page.
 * Handles both synchronous layout frames and post-Suspense lazy chunk mounts.
 */
export default function ScrollToTop(): null {
  const { pathname } = useLocation();
  const prevPathnameRef = useRef<string | null>(null);

  useLayoutEffect(() => {
    if (!shouldResetScrollForNavigation(prevPathnameRef.current, pathname)) {
      return;
    }
    prevPathnameRef.current = pathname;
    resetAppScrollPosition();
  }, [pathname]);

  useEffect(() => {
    let raf1 = 0;
    let raf2 = 0;
    raf1 = window.requestAnimationFrame(() => {
      resetAppScrollPosition();
      raf2 = window.requestAnimationFrame(() => {
        resetAppScrollPosition();
      });
    });

    return () => {
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [pathname]);

  return null;
}
