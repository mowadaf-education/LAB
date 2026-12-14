import test from 'node:test';
import assert from 'node:assert/strict';
import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createPortal } from 'react-dom';
import { act } from 'react';
import { createRequire } from 'node:module';
import {
  PageActionsProvider,
  usePageActions,
  useRegisterPageActions,
} from './PageActionsContext';
import { PageActionsSlot } from '../components/layout/PageActionsSlot';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom') as {
  JSDOM: new (
    html: string,
    options?: { url?: string }
  ) => {
    window: Window & typeof globalThis;
  };
};

function installDom(): () => void {
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
    url: 'http://localhost:3000/',
  });
  const prev = {
    window: globalThis.window,
    document: globalThis.document,
    HTMLElement: globalThis.HTMLElement,
    Node: globalThis.Node,
    IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
  };

  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    HTMLElement: dom.window.HTMLElement,
    Node: dom.window.Node,
    IS_REACT_ACT_ENVIRONMENT: true,
  });

  return () => {
    dom.window.close();
    Object.assign(globalThis, {
      window: prev.window,
      document: prev.document,
      HTMLElement: prev.HTMLElement,
      Node: prev.Node,
      IS_REACT_ACT_ENVIRONMENT: prev.IS_REACT_ACT_ENVIRONMENT,
    });
  };
}

test('PageActionsProvider + PageActionsSlot + useRegisterPageActions mount, portal, update, and unmount without infinite loops', async () => {
  const restoreDom = installDom();
  let renderCount = 0;

  try {
    const container = document.getElementById('root')!;
    const root = createRoot(container);

    function Consumer() {
      const { activeSlot, snapshot } = usePageActions();
      renderCount += 1;
      if (renderCount > 50) {
        throw new Error('Excessive re-renders detected in PageActions consumer');
      }
      if (!activeSlot?.element || !activeSlot.element.isConnected) {
        return React.createElement('div', { 'data-testid': 'fallback' }, snapshot?.title || 'fallback');
      }
      return createPortal(
        React.createElement(
          'button',
          {
            type: 'button',
            'data-testid': 'portaled-action',
            'data-appearance': activeSlot.appearance,
          },
          snapshot?.title || 'print'
        ),
        activeSlot.element
      );
    }

    function SamplePage({ title, appearance }: { title: string; appearance: 'default' | 'pill' }) {
      useRegisterPageActions({
        pageId: 'sample-page',
        title,
        onPrintPreview: () => {},
      });
      return React.createElement(
        'section',
        null,
        React.createElement(PageActionsSlot, { appearance })
      );
    }

    function Harness() {
      const [showPage, setShowPage] = useState(true);
      const [title, setTitle] = useState('سجل الوسائل');
      const [appearance, setAppearance] = useState<'default' | 'pill'>('default');

      useEffect(() => {
        (window as unknown as Record<string, unknown>).__setTestState = {
          setShowPage,
          setTitle,
          setAppearance,
        };
      }, []);

      return React.createElement(
        PageActionsProvider,
        null,
        React.createElement(Consumer),
        showPage ? React.createElement(SamplePage, { title, appearance }) : null
      );
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    const slotEl = document.querySelector('[data-testid="page-actions-slot"]');
    assert.ok(slotEl, 'PageActionsSlot element should exist in DOM');
    const portaledBtn = slotEl.querySelector('[data-testid="portaled-action"]');
    assert.ok(portaledBtn, 'Unified action should portal inside PageActionsSlot');
    assert.equal(portaledBtn.textContent, 'سجل الوسائل');
    assert.equal(portaledBtn.getAttribute('data-appearance'), 'default');

    const controls = (window as unknown as {
      __setTestState: {
        setShowPage: (v: boolean) => void;
        setTitle: (v: string) => void;
        setAppearance: (v: 'default' | 'pill') => void;
      };
    }).__setTestState;

    await act(async () => {
      controls.setTitle('بطاقات الجرد');
      controls.setAppearance('pill');
    });

    const updatedBtn = slotEl.querySelector('[data-testid="portaled-action"]');
    assert.ok(updatedBtn);
    assert.equal(updatedBtn.textContent, 'بطاقات الجرد');
    assert.equal(updatedBtn.getAttribute('data-appearance'), 'pill');

    await act(async () => {
      controls.setShowPage(false);
    });

    assert.equal(document.querySelector('[data-testid="page-actions-slot"]'), null);
    assert.ok(document.querySelector('[data-testid="fallback"]'), 'Fallback should render after slot unmounts');
    assert.ok(renderCount < 20, `Expected bounded renders, got ${renderCount}`);

    await act(async () => {
      root.unmount();
    });
  } finally {
    restoreDom();
  }
});
