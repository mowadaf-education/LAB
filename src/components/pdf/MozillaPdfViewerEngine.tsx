import React, { useEffect, useImperativeHandle, useRef } from 'react';
import type * as PdfJsViewerTypes from 'pdfjs-dist/web/pdf_viewer.js';
import 'pdfjs-dist/web/pdf_viewer.css';
import { loadPdfViewerModule, type PDFDocumentProxy } from '../../lib/pdfjsBootstrap';
import { getPdfJsAssetUrls } from '../../utils/pdfViewerUtils';

export interface FindMatchesState {
  current: number;
  total: number;
  state: number; // 0=FOUND, 1=NOT_FOUND, 2=WRAPPED, 3=PENDING
}

export interface MozillaPdfViewerHandle {
  goToPage: (pageNumber: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  setScaleValue: (value: string) => void;
  increaseScale: () => void;
  decreaseScale: () => void;
  setRotation: (deg: number) => void;
  setScrollMode: (mode: number) => void;
  setSpreadMode: (mode: number) => void;
  goToDestination: (dest: string | any[]) => Promise<void>;
  find: (params: {
    query: string;
    caseSensitive: boolean;
    highlightAll: boolean;
    matchDiacritics: boolean;
    findPrevious?: boolean;
    again?: boolean;
  }) => void;
  closeFind: () => void;
}

interface MozillaPdfViewerEngineProps {
  pdfDoc: PDFDocumentProxy;
  initialScale?: string;
  onPageChange?: (pageNumber: number, numPages: number) => void;
  onScaleChange?: (scale: number, scaleValue: string) => void;
  onFindMatchesChange?: (info: FindMatchesState) => void;
}

export const MozillaPdfViewerEngine = React.forwardRef<
  MozillaPdfViewerHandle,
  MozillaPdfViewerEngineProps
>(function MozillaPdfViewerEngine(
  {
    pdfDoc,
    initialScale = 'auto',
    onPageChange,
    onScaleChange,
    onFindMatchesChange,
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerDivRef = useRef<HTMLDivElement | null>(null);

  const eventBusRef = useRef<PdfJsViewerTypes.EventBus | null>(null);
  const linkServiceRef = useRef<PdfJsViewerTypes.PDFLinkService | null>(null);
  const findControllerRef = useRef<PdfJsViewerTypes.PDFFindController | null>(null);
  const pdfViewerRef = useRef<PdfJsViewerTypes.PDFViewer | null>(null);
  const lastFindParamsRef = useRef<{
    query: string;
    caseSensitive: boolean;
    highlightAll: boolean;
    matchDiacritics: boolean;
  } | null>(null);

  const callbacksRef = useRef({
    onPageChange,
    onScaleChange,
    onFindMatchesChange,
  });
  callbacksRef.current = {
    onPageChange,
    onScaleChange,
    onFindMatchesChange,
  };

  useEffect(() => {
    const container = containerRef.current;
    const viewerEl = viewerDivRef.current;
    if (!container || !viewerEl || !pdfDoc) return;

    let disposed = false;
    let resizeObserver: ResizeObserver | null = null;
    let cleanupEvents: (() => void) | null = null;

    loadPdfViewerModule()
      .then((pdfjsViewer) => {
        if (disposed) return;

        const { imageResourcesPath } = getPdfJsAssetUrls(
          import.meta.env.BASE_URL || '/',
          window.location.href
        );

        const eventBus = new pdfjsViewer.EventBus();
        const linkService = new pdfjsViewer.PDFLinkService({
          eventBus,
          externalLinkTarget: pdfjsViewer.LinkTarget.BLANK,
          externalLinkRel: 'noopener noreferrer nofollow',
        });

        const findController = new pdfjsViewer.PDFFindController({
          eventBus,
          linkService,
          updateMatchesCountOnProgress: true,
        });

        const pdfViewer = new pdfjsViewer.PDFViewer({
          container,
          viewer: viewerEl,
          eventBus,
          linkService,
          findController,
          textLayerMode: 1, // TextLayerMode.ENABLE for full Arabic text selection & search highlights
          annotationMode: 2, // AnnotationMode.ENABLE_FORMS
          imageResourcesPath,
          removePageBorders: false,
          maxCanvasPixels: 4096 * 4096,
        });

        linkService.setViewer(pdfViewer);

        eventBusRef.current = eventBus;
        linkServiceRef.current = linkService;
        findControllerRef.current = findController;
        pdfViewerRef.current = pdfViewer;

        const handlePagesInit = () => {
          try {
            pdfViewer.currentScaleValue = initialScale || 'auto';
            callbacksRef.current.onPageChange?.(pdfViewer.currentPageNumber || 1, pdfDoc.numPages);
            callbacksRef.current.onScaleChange?.(
              pdfViewer.currentScale || 1,
              pdfViewer.currentScaleValue || initialScale || 'auto'
            );
          } catch {
            // Ignore if unmounted during init
          }
        };

        const handlePageChanging = (evt: { pageNumber?: number }) => {
          if (evt?.pageNumber) {
            callbacksRef.current.onPageChange?.(evt.pageNumber, pdfDoc.numPages);
          }
        };

        const handleScaleChanging = (evt: { scale?: number; presetValue?: string }) => {
          if (typeof evt?.scale === 'number') {
            callbacksRef.current.onScaleChange?.(
              evt.scale,
              evt.presetValue || String(Number(evt.scale.toFixed(2)))
            );
          }
        };

        const handleUpdateMatchesCount = (evt: { matchesCount?: { current?: number; total?: number } }) => {
          callbacksRef.current.onFindMatchesChange?.({
            current: evt?.matchesCount?.current ?? 0,
            total: evt?.matchesCount?.total ?? 0,
            state: 0,
          });
        };

        const handleUpdateFindState = (evt: {
          state?: number;
          matchesCount?: { current?: number; total?: number };
        }) => {
          callbacksRef.current.onFindMatchesChange?.({
            current: evt?.matchesCount?.current ?? 0,
            total: evt?.matchesCount?.total ?? 0,
            state: evt?.state ?? 0,
          });
        };

        eventBus.on('pagesinit', handlePagesInit);
        eventBus.on('pagechanging', handlePageChanging);
        eventBus.on('scalechanging', handleScaleChanging);
        eventBus.on('updatefindmatchescount', handleUpdateMatchesCount);
        eventBus.on('updatefindcontrolstate', handleUpdateFindState);

        cleanupEvents = () => {
          eventBus.off('pagesinit', handlePagesInit);
          eventBus.off('pagechanging', handlePageChanging);
          eventBus.off('scalechanging', handleScaleChanging);
          eventBus.off('updatefindmatchescount', handleUpdateMatchesCount);
          eventBus.off('updatefindcontrolstate', handleUpdateFindState);
          try {
            pdfViewer.cleanup();
          } catch {
            // Ignore cleanup errors
          }
        };

        pdfViewer.setDocument(pdfDoc);
        linkService.setDocument(pdfDoc, null);

        resizeObserver = new ResizeObserver(() => {
          const currentVal = pdfViewer.currentScaleValue;
          if (currentVal === 'auto' || currentVal === 'page-fit' || currentVal === 'page-width') {
            pdfViewer.currentScaleValue = currentVal;
          }
        });
        resizeObserver.observe(container);
      })
      .catch((err) => {
        console.error('[MozillaPdfViewerEngine] Failed initializing PDF.js viewer:', err);
      });

    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      cleanupEvents?.();
      viewerEl.innerHTML = '';
      pdfViewerRef.current = null;
      findControllerRef.current = null;
      linkServiceRef.current = null;
      eventBusRef.current = null;
    };
  }, [pdfDoc, initialScale]);

  useImperativeHandle(
    ref,
    () => ({
      goToPage: (pageNumber: number) => {
        const viewer = pdfViewerRef.current;
        if (!viewer) return;
        const clamped = Math.max(1, Math.min(pdfDoc.numPages, pageNumber));
        viewer.currentPageNumber = clamped;
      },
      nextPage: () => {
        pdfViewerRef.current?.nextPage();
      },
      prevPage: () => {
        pdfViewerRef.current?.previousPage();
      },
      setScaleValue: (value: string) => {
        if (!pdfViewerRef.current) return;
        pdfViewerRef.current.currentScaleValue = value;
      },
      increaseScale: () => {
        pdfViewerRef.current?.increaseScale({ steps: 1 });
      },
      decreaseScale: () => {
        pdfViewerRef.current?.decreaseScale({ steps: 1 });
      },
      setRotation: (deg: number) => {
        if (!pdfViewerRef.current) return;
        pdfViewerRef.current.pagesRotation = ((deg % 360) + 360) % 360;
      },
      setScrollMode: (mode: number) => {
        if (!pdfViewerRef.current) return;
        pdfViewerRef.current.scrollMode = mode;
      },
      setSpreadMode: (mode: number) => {
        if (!pdfViewerRef.current) return;
        pdfViewerRef.current.spreadMode = mode;
      },
      goToDestination: async (dest: string | any[]) => {
        if (!linkServiceRef.current || !dest) return;
        await linkServiceRef.current.goToDestination(dest);
      },
      find: ({ query, caseSensitive, highlightAll, matchDiacritics, findPrevious = false, again = false }) => {
        const eventBus = eventBusRef.current;
        if (!eventBus) return;
        const prev = lastFindParamsRef.current;
        const isSameQuery =
          Boolean(prev) &&
          prev!.query === query &&
          prev!.caseSensitive === caseSensitive &&
          prev!.matchDiacritics === matchDiacritics;
        lastFindParamsRef.current = { query, caseSensitive, highlightAll, matchDiacritics };

        eventBus.dispatch('find', {
          source: window,
          type: again || isSameQuery ? 'again' : '',
          query,
          phraseSearch: true,
          caseSensitive,
          entireWord: false,
          highlightAll,
          findPrevious,
          matchDiacritics,
        });
      },
      closeFind: () => {
        lastFindParamsRef.current = null;
        eventBusRef.current?.dispatch('findbarclose', { source: window });
      },
    }),
    [pdfDoc]
  );

  return (
    <div className="relative w-full h-full mozilla-pdf-stage">
      {/* Keep the PDFViewer geometry container in LTR so textLayer/annotation coordinates match 1:1 on Arabic PDFs */}
      <div
        ref={containerRef}
        dir="ltr"
        className="absolute inset-0 overflow-auto px-2 sm:px-6 py-4"
        tabIndex={0}
      >
        <div ref={viewerDivRef} className="pdfViewer" dir="ltr" />
      </div>
    </div>
  );
});
