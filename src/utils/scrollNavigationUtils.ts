export interface ScrollableElementLike {
  scrollTop: number;
  scrollLeft?: number;
  scrollTo?: (options: { top: number; left?: number; behavior?: ScrollBehavior }) => void;
}

export interface ScrollWindowLike {
  scrollTo: ((options: ScrollToOptions) => void) & ((x: number, y: number) => void);
  history?: {
    scrollRestoration?: 'auto' | 'manual';
  };
}

export interface ScrollDocumentLike {
  documentElement?: ScrollableElementLike | null;
  body?: ScrollableElementLike | null;
  querySelectorAll?: (selector: string) => Iterable<ScrollableElementLike>;
}

/**
 * Normalizes a router pathname and checks whether a route transition moved to a new page.
 */
export function normalizeRoutePathname(pathname: string): string {
  const clean = (pathname || '/').split('?')[0].split('#')[0].trim();
  if (!clean || clean === '/') return '/';
  return clean.endsWith('/') ? clean.slice(0, -1) : clean;
}

export function shouldResetScrollForNavigation(
  previousPathname: string | null | undefined,
  nextPathname: string
): boolean {
  if (!previousPathname) return true;
  return normalizeRoutePathname(previousPathname) !== normalizeRoutePathname(nextPathname);
}

/**
 * Resets scroll offsets immediately on window, root document containers, and main layout regions
 * so every newly visited route starts cleanly at the top (0, 0).
 */
export function resetAppScrollPosition(
  win: ScrollWindowLike | undefined = typeof window !== 'undefined' ? (window as unknown as ScrollWindowLike) : undefined,
  doc: ScrollDocumentLike | undefined = typeof document !== 'undefined' ? (document as unknown as ScrollDocumentLike) : undefined
): void {
  if (win?.history && 'scrollRestoration' in win.history) {
    try {
      win.history.scrollRestoration = 'manual';
    } catch {
      // Ignore read-only history objects in restricted environments
    }
  }

  if (win && typeof win.scrollTo === 'function') {
    try {
      win.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    } catch {
      win.scrollTo(0, 0);
    }
  }

  if (doc?.documentElement) {
    doc.documentElement.scrollTop = 0;
    if (typeof doc.documentElement.scrollLeft === 'number') {
      doc.documentElement.scrollLeft = 0;
    }
  }

  if (doc?.body) {
    doc.body.scrollTop = 0;
    if (typeof doc.body.scrollLeft === 'number') {
      doc.body.scrollLeft = 0;
    }
  }

  if (doc && typeof doc.querySelectorAll === 'function') {
    const containers = doc.querySelectorAll('main[role="main"], [data-scroll-container="true"]');
    for (const container of containers) {
      if (typeof container.scrollTo === 'function') {
        try {
          container.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
        } catch {
          container.scrollTop = 0;
        }
      } else {
        container.scrollTop = 0;
      }
      if (typeof container.scrollLeft === 'number') {
        container.scrollLeft = 0;
      }
    }
  }
}
