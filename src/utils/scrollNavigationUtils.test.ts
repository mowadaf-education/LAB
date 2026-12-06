import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeRoutePathname,
  resetAppScrollPosition,
  shouldResetScrollForNavigation,
} from './scrollNavigationUtils.ts';

describe('scrollNavigationUtils', () => {
  it('normalizes route pathnames and detects navigation to a new page', () => {
    assert.equal(normalizeRoutePathname('/chemicals/'), '/chemicals');
    assert.equal(normalizeRoutePathname('/'), '/');
    assert.equal(shouldResetScrollForNavigation('/chemicals', '/equipment'), true);
    assert.equal(shouldResetScrollForNavigation('/archive/', '/archive'), false);
    assert.equal(shouldResetScrollForNavigation(null, '/dashboard'), true);
  });

  it('resets window, documentElement, body, and main scroll containers to top', () => {
    const scrollCalls: Array<{ top: number; left?: number; behavior?: ScrollBehavior }> = [];
    const mockWin = {
      scrollTo: ((arg1: any, arg2?: number) => {
        if (typeof arg1 === 'object') {
          scrollCalls.push(arg1);
        } else {
          scrollCalls.push({ left: arg1, top: Number(arg2 ?? 0) });
        }
      }) as any,
      history: {
        scrollRestoration: 'auto' as const,
      },
    };

    const mainContainer = { scrollTop: 640, scrollLeft: 12 };
    const mockDoc = {
      documentElement: { scrollTop: 950, scrollLeft: 0 },
      body: { scrollTop: 420, scrollLeft: 0 },
      querySelectorAll: () => [mainContainer],
    };

    resetAppScrollPosition(mockWin, mockDoc);

    assert.equal(mockWin.history.scrollRestoration, 'manual');
    assert.equal(scrollCalls.length, 1);
    assert.equal(scrollCalls[0].top, 0);
    assert.equal(scrollCalls[0].left, 0);
    assert.equal(mockDoc.documentElement.scrollTop, 0);
    assert.equal(mockDoc.body.scrollTop, 0);
    assert.equal(mainContainer.scrollTop, 0);
    assert.equal(mainContainer.scrollLeft, 0);
  });

  it('falls back cleanly to positional scrollTo(0, 0) if instant behavior throws', () => {
    const calls: string[] = [];
    const mockWin = {
      scrollTo: ((arg1: any, arg2?: number) => {
        if (typeof arg1 === 'object') {
          throw new Error('unsupported options object');
        }
        calls.push(`${arg1},${arg2}`);
      }) as any,
    };

    resetAppScrollPosition(mockWin, { documentElement: { scrollTop: 300 } });
    assert.deepEqual(calls, ['0,0']);
  });
});
