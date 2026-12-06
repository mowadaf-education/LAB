import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.js?url';

export const PDF_SCROLL_MODE = {
  VERTICAL: 0,
  HORIZONTAL: 1,
  WRAPPED: 2,
  PAGE: 3,
} as const;

export const PDF_SPREAD_MODE = {
  NONE: 0,
  ODD: 1,
  EVEN: 2,
} as const;

if (typeof window !== 'undefined') {
  (globalThis as Record<string, unknown>).pdfjsLib = pdfjsLib;
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
}

type PdfViewerModule = typeof import('pdfjs-dist/web/pdf_viewer.js');
let cachedViewerModule: Promise<PdfViewerModule> | null = null;

/**
 * Guarantees globalThis.pdfjsLib is initialized BEFORE pdf_viewer.js UMD evaluates
 * (`module.exports = globalThis.pdfjsLib`), preventing Vite bundle-order undefined errors.
 */
export async function loadPdfViewerModule(): Promise<PdfViewerModule> {
  if (typeof window !== 'undefined') {
    (globalThis as Record<string, unknown>).pdfjsLib = pdfjsLib;
    if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
    }
  }
  if (!cachedViewerModule) {
    cachedViewerModule = import('pdfjs-dist/web/pdf_viewer.js');
  }
  return cachedViewerModule;
}

export { pdfjsLib };
export type { PDFDocumentProxy } from 'pdfjs-dist';
