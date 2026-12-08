import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Cloud,
  Columns2,
  Download,
  ExternalLink,
  FileCheck,
  FileText,
  Globe,
  HardDrive,
  Info,
  Layers,
  Maximize2,
  Minimize2,
  PanelRight,
  Printer,
  RotateCw,
  Rows3,
  Search,
  ShieldCheck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { auth } from '../firebase';
import {
  PDF_SCROLL_MODE,
  PDF_SPREAD_MODE,
  pdfjsLib,
  type PDFDocumentProxy,
} from '../lib/pdfjsBootstrap';
import { resolveFileToBlobUrl } from '../lib/fileStorage';
import { usePdfPreview } from '../context/PdfPreviewContext';
import { PDFService } from '../services/pdfService';
import {
  MozillaPdfViewerEngine,
  type FindMatchesState,
  type MozillaPdfViewerHandle,
} from './pdf/MozillaPdfViewerEngine';
import { PdfSidebarPanels, type PdfOutlineNode } from './pdf/PdfSidebarPanels';
import {
  PDF_ZOOM_PRESETS,
  buildArabicFindQueryVariants,
  formatPdfScaleLabel,
  getPdfJsAssetUrls,
  hasPdfMagicHeader,
  normalizeExternalPdfUrl,
  searchArabicPdfPages,
  type ArabicSearchPageMatch,
} from '../utils/pdfViewerUtils';
import { resolveExpressApiUrl } from '../utils/aiEndpointUtils';

interface PdfDocMetadataInfo {
  author?: string;
  creator?: string;
  producer?: string;
  subject?: string;
  pdfVersion?: string;
}

export default function PdfReviewModal() {
  const { isPdfPreviewOpen, previewTarget, closePdfPreview } = usePdfPreview();

  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [resolvedType, setResolvedType] = useState<string>('application/pdf');
  const [resolvedName, setResolvedName] = useState<string>('document.pdf');
  const [resolvedSize, setResolvedSize] = useState<number | undefined>(undefined);
  const [isArchivalSummary, setIsArchivalSummary] = useState<boolean>(false);
  const [loadedViaProxy, setLoadedViaProxy] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Mozilla PDF.js Document & Viewer State
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageInputValue, setPageInputValue] = useState<string>('1');
  const [currentScale, setCurrentScale] = useState<number>(1);
  const [scaleValue, setScaleValue] = useState<string>('auto');
  const [rotation, setRotation] = useState<number>(0);
  const [scrollMode, setScrollMode] = useState<number>(PDF_SCROLL_MODE.VERTICAL);
  const [spreadMode, setSpreadMode] = useState<number>(PDF_SPREAD_MODE.NONE);

  // Chrome & Panels
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isPrinting, setIsPrinting] = useState<boolean>(false);
  const [showSidebar, setShowSidebar] = useState<boolean>(false);
  const [sidebarTab, setSidebarTab] = useState<'thumbnails' | 'outline' | 'search'>('thumbnails');
  const [showInfoDrawer, setShowInfoDrawer] = useState<boolean>(false);
  const [outline, setOutline] = useState<PdfOutlineNode[]>([]);
  const [docMeta, setDocMeta] = useState<PdfDocMetadataInfo>({});

  // Arabic Find Bar State
  const [showFindBar, setShowFindBar] = useState<boolean>(false);
  const [findQuery, setFindQuery] = useState<string>('');
  const [highlightAll, setHighlightAll] = useState<boolean>(true);
  const [ignoreDiacritics, setIgnoreDiacritics] = useState<boolean>(true);
  const [caseSensitive, setCaseSensitive] = useState<boolean>(false);
  const [findMatches, setFindMatches] = useState<FindMatchesState>({
    current: 0,
    total: 0,
    state: 0,
  });
  const [arabicSearchResults, setArabicSearchResults] = useState<ArabicSearchPageMatch[]>([]);
  const [isIndexingSearch, setIsIndexingSearch] = useState<boolean>(false);

  // Image mode fallback controls
  const [imageZoom, setImageZoom] = useState<number>(1.0);
  const [imageRotation, setImageRotation] = useState<number>(0);

  const viewerRef = useRef<MozillaPdfViewerHandle | null>(null);
  const findInputRef = useRef<HTMLInputElement | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const activePdfDocRef = useRef<PDFDocumentProxy | null>(null);
  const extractedPagesCacheRef = useRef<Array<{ pageNumber: number; text: string }> | null>(null);
  const autoVariantAttemptedRef = useRef<string>('');

  // Load PDF or image safely using self-hosted Arabic CMaps, Standard Fonts, and CORS proxy fallback
  useEffect(() => {
    if (!isPdfPreviewOpen || !previewTarget) {
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }
      if (activePdfDocRef.current) {
        activePdfDocRef.current.destroy().catch(() => {});
        activePdfDocRef.current = null;
      }
      extractedPagesCacheRef.current = null;
      setBlobUrl(null);
      setPdfDoc(null);
      setNumPages(0);
      setCurrentPage(1);
      setPageInputValue('1');
      setLoading(false);
      setLoadError(null);
      setIsArchivalSummary(false);
      setLoadedViaProxy(false);
      setIsFullscreen(false);
      setShowSidebar(false);
      setShowFindBar(false);
      setShowInfoDrawer(false);
      setFindQuery('');
      setArabicSearchResults([]);
      setOutline([]);
      setDocMeta({});
      setRotation(0);
      setScaleValue('auto');
      setScrollMode(PDF_SCROLL_MODE.VERTICAL);
      setSpreadMode(PDF_SPREAD_MODE.NONE);
      setImageZoom(1.0);
      setImageRotation(0);
      return;
    }

    let isSubscribed = true;
    extractedPagesCacheRef.current = null;
    setLoading(true);
    setLoadError(null);
    setIsArchivalSummary(false);
    setLoadedViaProxy(false);
    setOutline([]);
    setDocMeta({});
    setArabicSearchResults([]);
    setFindQuery('');
    setFindMatches({ current: 0, total: 0, state: 0 });
    setRotation(0);
    setScaleValue('auto');
    setCurrentPage(1);
    setPageInputValue('1');

    const { cMapUrl, standardFontDataUrl } = getPdfJsAssetUrls(
      import.meta.env.BASE_URL || '/',
      window.location.href
    );

    const loadViaServerProxy = async (targetUrl: string): Promise<{ bytes: Uint8Array; mime: string }> => {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      };
      const idToken = await auth.currentUser?.getIdToken().catch((): null => null);
      if (idToken) {
        headers.Authorization = `Bearer ${idToken}`;
      }
      const proxyResp = await fetch(resolveExpressApiUrl('/api/pdf-proxy'), {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({ url: targetUrl }),
      });

      if (!proxyResp.ok) {
        const errJson = await proxyResp.json().catch((): null => null);
        throw new Error(errJson?.error || 'تعذر تحميل الوثيقة عبر وسيط الخادم الآمن.');
      }

      const contentType = (proxyResp.headers.get('content-type') || 'application/pdf').split(';')[0].trim();
      const buffer = await proxyResp.arrayBuffer();
      return {
        bytes: new Uint8Array(buffer),
        mime: contentType,
      };
    };

    const loadTarget = async () => {
      try {
        if (cleanupRef.current) {
          cleanupRef.current();
          cleanupRef.current = null;
        }
        if (activePdfDocRef.current) {
          await activePdfDocRef.current.destroy().catch(() => {});
          activePdfDocRef.current = null;
        }

        const source = previewTarget.file || previewTarget.url;
        if (!source) {
          throw new Error('لم يتم توفير رابط أو ملف للمعاينة.');
        }

        const defaultType =
          previewTarget.fileType ||
          (typeof source === 'string' && /\.(png|jpe?g|webp|gif)(\?|$)/i.test(source)
            ? 'image/jpeg'
            : 'application/pdf');

        const result = await resolveFileToBlobUrl(
          source,
          defaultType,
          previewTarget.fileName || previewTarget.title || 'document.pdf',
          {
            title: previewTarget.title,
            reference: previewTarget.reference,
            category: previewTarget.category,
            date: previewTarget.date,
            description: previewTarget.description,
            isPublic: previewTarget.isPublic,
          }
        );

        if (!isSubscribed) {
          result.cleanup();
          return;
        }

        let activeCleanup = result.cleanup;
        let finalBlobUrl = result.url;
        let finalMime = result.type;
        let finalSize =
          result.size || (typeof previewTarget.fileSize === 'number' ? previewTarget.fileSize : undefined);
        let uint8Data: Uint8Array | null = null;

        if (typeof source !== 'string' && source instanceof Blob) {
          const buffer = await source.arrayBuffer();
          uint8Data = new Uint8Array(buffer);
          finalSize = source.size;
        } else if (result.isExternal) {
          const normalizedExternalUrl = normalizeExternalPdfUrl(result.url);
          let fetchedBytes: Uint8Array | null = null;
          let fetchedMime = finalMime;

          // Attempt direct fetch first; fall back seamlessly to SSRF-safe server proxy on CORS/network failure
          try {
            const directResp = await fetch(normalizedExternalUrl);
            if (directResp.ok) {
              const directMime = (directResp.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
              const buf = new Uint8Array(await directResp.arrayBuffer());
              if (hasPdfMagicHeader(buf) || directMime.startsWith('image/')) {
                fetchedBytes = buf;
                fetchedMime = hasPdfMagicHeader(buf) ? 'application/pdf' : directMime;
              }
            }
          } catch {
            // Direct browser fetch blocked by CORS or network; proceed to server proxy
          }

          if (!fetchedBytes) {
            const proxied = await loadViaServerProxy(normalizedExternalUrl);
            fetchedBytes = proxied.bytes;
            fetchedMime = proxied.mime;
            if (isSubscribed) setLoadedViaProxy(true);
          }

          uint8Data = fetchedBytes;
          finalMime = fetchedMime;
          finalSize = fetchedBytes.byteLength;

          const localBlob = new Blob([fetchedBytes], { type: finalMime });
          const objUrl = URL.createObjectURL(localBlob);
          activeCleanup();
          activeCleanup = () => URL.revokeObjectURL(objUrl);
          finalBlobUrl = objUrl;
        } else if (!finalMime.startsWith('image/')) {
          const res = await fetch(result.url);
          const buffer = await res.arrayBuffer();
          uint8Data = new Uint8Array(buffer);
          finalSize = uint8Data.byteLength;
        }

        if (!isSubscribed) {
          activeCleanup();
          return;
        }

        cleanupRef.current = activeCleanup;
        setBlobUrl(finalBlobUrl);
        setResolvedType(finalMime);
        setResolvedName(result.name || previewTarget.fileName || 'document.pdf');
        setResolvedSize(finalSize);
        if (result.isArchivalSummary) {
          setIsArchivalSummary(true);
        }

        if (finalMime.startsWith('image/')) {
          setLoading(false);
          return;
        }

        if (!uint8Data) {
          throw new Error('تعذر قراءة بيانات ملف PDF.');
        }

        const loadingTask = pdfjsLib.getDocument({
          data: uint8Data,
          cMapUrl,
          cMapPacked: true,
          standardFontDataUrl,
          useSystemFonts: true,
          enableXfa: true,
          isEvalSupported: false,
        });

        const doc = await loadingTask.promise;
        if (!isSubscribed) {
          doc.destroy().catch(() => {});
          return;
        }

        activePdfDocRef.current = doc;
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setCurrentPage(1);
        setPageInputValue('1');
        setLoading(false);

        // Load Document Outline (Bookmarks) & Metadata asynchronously
        doc
          .getOutline()
          .then((rawOutline) => {
            if (isSubscribed && Array.isArray(rawOutline)) {
              setOutline(rawOutline as PdfOutlineNode[]);
            }
          })
          .catch(() => {});

        doc
          .getMetadata()
          .then((meta) => {
            if (!isSubscribed || !meta?.info) return;
            const info = meta.info as Record<string, unknown>;
            setDocMeta({
              author: typeof info.Author === 'string' ? info.Author : undefined,
              creator: typeof info.Creator === 'string' ? info.Creator : undefined,
              producer: typeof info.Producer === 'string' ? info.Producer : undefined,
              subject: typeof info.Subject === 'string' ? info.Subject : undefined,
              pdfVersion: typeof info.PDFFormatVersion === 'string' ? info.PDFFormatVersion : undefined,
            });
          })
          .catch(() => {});
      } catch (err: any) {
        if (!isSubscribed) return;
        console.warn('[PdfReviewModal] Primary load failed, trying archival fallback:', err);

        // Generate official archival sheet fallback only for local/missing references, or show retry for external links
        if (typeof previewTarget.url === 'string' && /^https?:\/\//i.test(previewTarget.url)) {
          setLoadError(
            err?.message || 'تعذر تحميل ملف PDF من الرابط الخارجي. يمكنك فتح الرابط في نافذة جديدة أو تنزيله مباشرة.'
          );
          setLoading(false);
          return;
        }

        try {
          const fallbackBlob = await PDFService.generateLegislationSheetPDF({
            title: previewTarget.title || previewTarget.fileName || 'وثيقة تشريعية',
            reference: previewTarget.reference,
            category: previewTarget.category,
            date: previewTarget.date,
            description: previewTarget.description,
            fileName: previewTarget.fileName,
            isPublic: previewTarget.isPublic,
          });
          const fallbackBuffer = await fallbackBlob.arrayBuffer();
          const fallbackTask = pdfjsLib.getDocument({
            data: new Uint8Array(fallbackBuffer),
            cMapUrl,
            cMapPacked: true,
            standardFontDataUrl,
            useSystemFonts: true,
            isEvalSupported: false,
          });
          const fallbackDoc = await fallbackTask.promise;
          if (isSubscribed) {
            const fallbackUrl = URL.createObjectURL(fallbackBlob);
            cleanupRef.current = () => URL.revokeObjectURL(fallbackUrl);
            activePdfDocRef.current = fallbackDoc;
            setBlobUrl(fallbackUrl);
            setPdfDoc(fallbackDoc);
            setNumPages(fallbackDoc.numPages);
            setCurrentPage(1);
            setPageInputValue('1');
            setIsArchivalSummary(true);
            setLoading(false);
            setLoadError(null);
            return;
          }
        } catch (fallbackErr) {
          console.error('[PdfReviewModal] Fallback archival PDF error:', fallbackErr);
        }

        setLoadError(err?.message || 'تعذر تحليل وعرض ملف PDF.');
        setLoading(false);
      }
    };

    loadTarget();

    return () => {
      isSubscribed = false;
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }
      if (activePdfDocRef.current) {
        activePdfDocRef.current.destroy().catch(() => {});
        activePdfDocRef.current = null;
      }
    };
  }, [isPdfPreviewOpen, previewTarget]);

  // Extract all pages text lazily once for Smart Arabic Search (Presentation Forms + Visual Reverse fallback)
  const ensureSearchTextIndex = useCallback(async () => {
    if (!pdfDoc) return [];
    if (extractedPagesCacheRef.current) return extractedPagesCacheRef.current;

    setIsIndexingSearch(true);
    try {
      const pages: Array<{ pageNumber: number; text: string }> = [];
      for (let i = 1; i <= pdfDoc.numPages; i++) {
        const page = await pdfDoc.getPage(i);
        const textContent = await page.getTextContent();
        const combined = textContent.items
          .map((item: any) => (typeof item?.str === 'string' ? item.str : ''))
          .join(' ');
        pages.push({ pageNumber: i, text: combined });
      }
      extractedPagesCacheRef.current = pages;
      return pages;
    } finally {
      setIsIndexingSearch(false);
    }
  }, [pdfDoc]);

  const executeSearch = useCallback(
    async (queryText: string, options: { findPrevious?: boolean; again?: boolean } = {}) => {
      const trimmed = queryText.trim();
      if (!trimmed) {
        setArabicSearchResults([]);
        setFindMatches({ current: 0, total: 0, state: 0 });
        viewerRef.current?.closeFind();
        return;
      }

      autoVariantAttemptedRef.current = '';
      viewerRef.current?.find({
        query: trimmed,
        caseSensitive,
        highlightAll,
        matchDiacritics: !ignoreDiacritics,
        findPrevious: options.findPrevious,
        again: options.again,
      });

      const indexedPages = await ensureSearchTextIndex();
      const hits = searchArabicPdfPages(indexedPages, trimmed, { caseSensitive });
      setArabicSearchResults(hits);
    },
    [caseSensitive, highlightAll, ignoreDiacritics, ensureSearchTextIndex]
  );

  // If Mozilla PDFFindController reports NOT_FOUND (state === 1) for Arabic Hamza query, retry plain Alef variant
  useEffect(() => {
    if (findMatches.state === 1 && findQuery.trim() && autoVariantAttemptedRef.current !== findQuery) {
      const variants = buildArabicFindQueryVariants(findQuery);
      const fallbackVariant = variants.find((v) => v !== findQuery.trim());
      if (fallbackVariant) {
        autoVariantAttemptedRef.current = findQuery;
        viewerRef.current?.find({
          query: fallbackVariant,
          caseSensitive,
          highlightAll,
          matchDiacritics: !ignoreDiacritics,
        });
      }
    }
  }, [findMatches.state, findQuery, caseSensitive, highlightAll, ignoreDiacritics]);

  // Keyboard shortcuts
  useEffect(() => {
    if (!isPdfPreviewOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.tagName === 'SELECT';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        if (!resolvedType.startsWith('image/') && pdfDoc) {
          e.preventDefault();
          setShowFindBar(true);
          setTimeout(() => {
            findInputRef.current?.focus();
            findInputRef.current?.select();
          }, 40);
        }
        return;
      }

      if (e.key === 'Escape') {
        if (showFindBar) {
          setShowFindBar(false);
          viewerRef.current?.closeFind();
        } else if (isFullscreen) {
          setIsFullscreen(false);
        } else {
          closePdfPreview();
        }
        return;
      }

      if (isTyping) return;

      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        if (resolvedType.startsWith('image/')) {
          setImageZoom((z) => Math.min(3, Number((z + 0.2).toFixed(2))));
        } else {
          viewerRef.current?.increaseScale();
        }
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        if (resolvedType.startsWith('image/')) {
          setImageZoom((z) => Math.max(0.5, Number((z - 0.2).toFixed(2))));
        } else {
          viewerRef.current?.decreaseScale();
        }
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        if (resolvedType.startsWith('image/')) {
          setImageRotation((r) => (r + 90) % 360);
        } else {
          setRotation((prev) => {
            const next = (prev + 90) % 360;
            viewerRef.current?.setRotation(next);
            return next;
          });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPdfPreviewOpen, isFullscreen, showFindBar, closePdfPreview, resolvedType, pdfDoc]);

  const handlePageChange = useCallback((pageNum: number, total: number) => {
    setCurrentPage(pageNum);
    setPageInputValue(String(pageNum));
    setNumPages(total);
  }, []);

  const handleScaleChange = useCallback((newScale: number, presetOrValue: string) => {
    setCurrentScale(newScale);
    setScaleValue(presetOrValue);
  }, []);

  const handleRotate = () => {
    if (resolvedType.startsWith('image/')) {
      setImageRotation((r) => (r + 90) % 360);
      return;
    }
    const next = (rotation + 90) % 360;
    setRotation(next);
    viewerRef.current?.setRotation(next);
  };

  const handleToggleSpreadMode = () => {
    const next =
      spreadMode === PDF_SPREAD_MODE.NONE
        ? PDF_SPREAD_MODE.ODD
        : PDF_SPREAD_MODE.NONE;
    setSpreadMode(next);
    viewerRef.current?.setSpreadMode(next);
  };

  const handleCycleScrollMode = () => {
    const order: number[] = [
      PDF_SCROLL_MODE.VERTICAL,
      PDF_SCROLL_MODE.PAGE,
      PDF_SCROLL_MODE.WRAPPED,
    ];
    const currentIdx = order.indexOf(scrollMode);
    const next = order[(currentIdx + 1) % order.length];
    setScrollMode(next);
    viewerRef.current?.setScrollMode(next);
  };

  const handleDownload = () => {
    if (!blobUrl) return;
    const isImg = resolvedType.startsWith('image/');
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = isImg
      ? resolvedName
      : resolvedName.toLowerCase().endsWith('.pdf')
        ? resolvedName
        : `${resolvedName}.pdf`;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // High-DPI canvas rasterized print ensures Arabic fonts print reliably inside Chrome/iframe sandboxes
  const handlePrint = async () => {
    if (!blobUrl && !pdfDoc) return;
    setIsPrinting(true);

    try {
      if (pdfDoc && pdfDoc.numPages <= 45) {
        const renderedImages: string[] = [];
        for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
          const page = await pdfDoc.getPage(pageNum);
          const viewport = page.getViewport({
            scale: 2,
            rotation: (page.rotate + rotation) % 360,
          });
          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          const ctx = canvas.getContext('2d');
          if (ctx) {
            await page.render({ canvasContext: ctx, viewport }).promise;
            renderedImages.push(canvas.toDataURL('image/png'));
          }
        }

        const printIframe = document.createElement('iframe');
        printIframe.style.position = 'fixed';
        printIframe.style.right = '0';
        printIframe.style.bottom = '0';
        printIframe.style.width = '0';
        printIframe.style.height = '0';
        printIframe.style.border = '0';

        const imagesHtml = renderedImages
          .map(
            (src, idx) =>
              `<div class="print-page"><img src="${src}" alt="Page ${idx + 1}" /></div>`
          )
          .join('');

        printIframe.srcdoc = `<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
<meta charset="utf-8" />
<title>${(previewTarget?.title || resolvedName).replace(/[<>&"]/g, '')}</title>
<style>
  @page { margin: 0; }
  html, body { margin: 0; padding: 0; background: #fff; }
  .print-page { width: 100%; page-break-after: always; break-after: page; display: flex; justify-content: center; }
  .print-page:last-child { page-break-after: auto; break-after: auto; }
  img { width: 100%; height: auto; display: block; }
</style>
</head>
<body>${imagesHtml}</body>
</html>`;

        document.body.appendChild(printIframe);
        printIframe.onload = () => {
          setTimeout(() => {
            try {
              printIframe.contentWindow?.focus();
              printIframe.contentWindow?.print();
            } catch {
              window.print();
            }
            setTimeout(() => {
              if (document.body.contains(printIframe)) {
                document.body.removeChild(printIframe);
              }
              setIsPrinting(false);
            }, 1500);
          }, 150);
        };
        return;
      }

      if (blobUrl) {
        const printIframe = document.createElement('iframe');
        printIframe.style.position = 'fixed';
        printIframe.style.right = '0';
        printIframe.style.bottom = '0';
        printIframe.style.width = '0';
        printIframe.style.height = '0';
        printIframe.style.border = '0';
        printIframe.src = blobUrl;
        document.body.appendChild(printIframe);
        printIframe.onload = () => {
          try {
            printIframe.contentWindow?.focus();
            printIframe.contentWindow?.print();
          } catch {
            window.print();
          }
          setTimeout(() => {
            if (document.body.contains(printIframe)) {
              document.body.removeChild(printIframe);
            }
            setIsPrinting(false);
          }, 1500);
        };
      }
    } catch (e) {
      console.error('[PdfReviewModal] Print error:', e);
      setIsPrinting(false);
    }
  };

  const formatFileSize = (bytes?: number | string) => {
    if (!bytes) return null;
    if (typeof bytes === 'string') return bytes;
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  if (!isPdfPreviewOpen || !previewTarget) {
    return null;
  }

  const isImage = resolvedType.startsWith('image/');
  const externalFallbackHref =
    previewTarget.url && /^https?:\/\//i.test(previewTarget.url) ? previewTarget.url : blobUrl;

  const scrollModeLabel =
    scrollMode === PDF_SCROLL_MODE.PAGE
      ? 'صفحة بصفحة'
      : scrollMode === PDF_SCROLL_MODE.WRAPPED
        ? 'عرض شبكي'
        : 'تمرير عمودي';

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[150] flex items-center justify-center p-1 sm:p-3 bg-slate-950/85 backdrop-blur-md overflow-hidden"
        dir="rtl"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 12 }}
          transition={{ duration: 0.18 }}
          className={`bg-[#1f2226] text-white flex flex-col shadow-2xl border border-white/10 overflow-hidden transition-all duration-300 ${
            isFullscreen ? 'w-full h-full rounded-none border-0' : 'w-full max-w-[96vw] xl:max-w-[1440px] h-[95vh] rounded-2xl'
          }`}
        >
          {/* ── TOP MOZILLA PDF.JS TOOLBAR ── */}
          <header className="px-3 sm:px-4 py-2 bg-[#23262b] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0 shadow-md z-30">
            {/* Sidebar Toggle & Title */}
            <div className="flex items-center gap-2.5 min-w-0">
              {!isImage && numPages > 0 && (
                <button
                  type="button"
                  onClick={() => setShowSidebar((v) => !v)}
                  className={`p-2 rounded-xl transition-all ${
                    showSidebar
                      ? 'bg-emerald-600 text-white shadow'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                  title={showSidebar ? 'إخفاء الشريط الجانبي' : 'إظهار الفهرس والمصغرات'}
                >
                  <PanelRight size={18} />
                </button>
              )}

              <div className="w-9 h-9 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 flex items-center justify-center shrink-0">
                {isImage ? <Layers size={18} /> : <FileText size={18} />}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm sm:text-base font-bold text-white truncate max-w-[180px] sm:max-w-sm">
                    {previewTarget.title || resolvedName}
                  </h2>
                  {isArchivalSummary && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1 shrink-0">
                      <ShieldCheck size={11} />
                      <span>بطاقة أرشفة</span>
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-[11px] text-slate-400 truncate">
                  <span className="truncate max-w-[150px]" dir="ltr">
                    {resolvedName}
                  </span>
                  {resolvedSize && (
                    <>
                      <span>•</span>
                      <span>{formatFileSize(resolvedSize)}</span>
                    </>
                  )}
                  {previewTarget.category && (
                    <>
                      <span>•</span>
                      <span className="text-amber-300 font-medium">{previewTarget.category}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Page Navigation */}
            {!isImage && numPages > 0 && (
              <div className="flex items-center gap-1 bg-[#181a1e] rounded-xl px-2 py-1 border border-white/10">
                <button
                  type="button"
                  onClick={() => viewerRef.current?.prevPage()}
                  disabled={currentPage <= 1}
                  className="p-1 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-all disabled:opacity-30"
                  title="الصفحة السابقة"
                >
                  <ChevronRight size={16} />
                </button>

                <div className="flex items-center gap-1 text-xs font-mono font-bold px-1">
                  <input
                    type="number"
                    min={1}
                    max={numPages}
                    value={pageInputValue}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setPageInputValue(raw);
                      const val = parseInt(raw, 10);
                      if (!isNaN(val) && val >= 1 && val <= numPages) {
                        viewerRef.current?.goToPage(val);
                      }
                    }}
                    onBlur={() => setPageInputValue(String(currentPage))}
                    aria-label="رقم الصفحة"
                    className="w-11 bg-white/10 text-center py-0.5 rounded text-xs text-white border-0 outline-none focus:ring-1 focus:ring-emerald-400"
                  />
                  <span className="text-slate-400">/</span>
                  <span className="text-slate-300">{numPages}</span>
                </div>

                <button
                  type="button"
                  onClick={() => viewerRef.current?.nextPage()}
                  disabled={currentPage >= numPages}
                  className="p-1 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-all disabled:opacity-30"
                  title="الصفحة التالية"
                >
                  <ChevronLeft size={16} />
                </button>
              </div>
            )}

            {/* Zoom & Layout Controls */}
            {!isImage && numPages > 0 && (
              <div className="flex items-center gap-1 bg-[#181a1e] rounded-xl p-1 border border-white/10">
                <button
                  type="button"
                  onClick={() => viewerRef.current?.decreaseScale()}
                  disabled={currentScale <= 0.25}
                  className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-all disabled:opacity-30"
                  title="تصغير (-)"
                >
                  <ZoomOut size={15} />
                </button>

                <select
                  aria-label="نسبة التكبير"
                  value={
                    PDF_ZOOM_PRESETS.some((p) => p.value === scaleValue)
                      ? scaleValue
                      : 'custom'
                  }
                  onChange={(e) => {
                    if (e.target.value !== 'custom') {
                      viewerRef.current?.setScaleValue(e.target.value);
                    }
                  }}
                  className="bg-[#262a30] text-white text-[11px] font-bold rounded-lg px-2 py-1 border border-white/10 outline-none cursor-pointer"
                >
                  {!PDF_ZOOM_PRESETS.some((p) => p.value === scaleValue) && (
                    <option value="custom">{Math.round(currentScale * 100)}%</option>
                  )}
                  {PDF_ZOOM_PRESETS.map((preset) => (
                    <option key={preset.value} value={preset.value}>
                      {preset.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => viewerRef.current?.increaseScale()}
                  disabled={currentScale >= 4}
                  className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-all disabled:opacity-30"
                  title="تكبير (+)"
                >
                  <ZoomIn size={15} />
                </button>

                <div className="w-[1px] h-4 bg-white/15 mx-0.5 hidden sm:block" />

                <button
                  type="button"
                  onClick={handleToggleSpreadMode}
                  className={`hidden sm:flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold transition-all ${
                    spreadMode !== PDF_SPREAD_MODE.NONE
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                  title={
                    spreadMode === PDF_SPREAD_MODE.NONE
                      ? 'عرض صفحتين متقابلتين (وضع الكتاب)'
                      : 'العودة لعرض صفحة واحدة'
                  }
                >
                  {spreadMode === PDF_SPREAD_MODE.NONE ? (
                    <BookOpen size={14} />
                  ) : (
                    <Columns2 size={14} />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleCycleScrollMode}
                  className="hidden md:flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold text-slate-300 hover:text-white hover:bg-white/10 transition-all"
                  title={`نمط التمرير: ${scrollModeLabel}`}
                >
                  <Rows3 size={14} />
                  <span className="hidden xl:inline">{scrollModeLabel}</span>
                </button>

                <button
                  type="button"
                  onClick={handleRotate}
                  className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-all"
                  title="تدوير 90 درجة (R)"
                >
                  <RotateCw size={15} />
                </button>
              </div>
            )}

            {/* Image zoom controls */}
            {isImage && (
              <div className="flex items-center gap-1 bg-[#181a1e] rounded-xl p-1 border border-white/10">
                <button
                  type="button"
                  onClick={() => setImageZoom((z) => Math.max(0.5, Number((z - 0.2).toFixed(2))))}
                  className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg"
                >
                  <ZoomOut size={15} />
                </button>
                <span className="px-2 text-xs font-mono font-bold">{Math.round(imageZoom * 100)}%</span>
                <button
                  type="button"
                  onClick={() => setImageZoom((z) => Math.min(3.0, Number((z + 0.2).toFixed(2))))}
                  className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg"
                >
                  <ZoomIn size={15} />
                </button>
                <button
                  type="button"
                  onClick={handleRotate}
                  className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg"
                >
                  <RotateCw size={15} />
                </button>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex items-center gap-1.5">
              {!isImage && numPages > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const next = !showFindBar;
                    setShowFindBar(next);
                    if (next) {
                      setTimeout(() => findInputRef.current?.focus(), 40);
                    } else {
                      viewerRef.current?.closeFind();
                    }
                  }}
                  className={`p-2 rounded-xl transition-all ${
                    showFindBar
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                  title="البحث في المستند (Ctrl+F)"
                >
                  <Search size={17} />
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowInfoDrawer((v) => !v)}
                className={`p-2 rounded-xl transition-all ${
                  showInfoDrawer
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
                title="بطاقة ومعلومات الوثيقة"
              >
                <Info size={17} />
              </button>

              <button
                type="button"
                onClick={handlePrint}
                disabled={isPrinting || (!blobUrl && !pdfDoc)}
                className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-all disabled:opacity-40"
                title={isPrinting ? 'جاري التجهيز للطباعة...' : 'طباعة الوثيقة'}
              >
                <Printer size={17} className={isPrinting ? 'animate-pulse text-emerald-400' : ''} />
              </button>

              {blobUrl && (
                <a
                  href={blobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:flex p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-all"
                  title="فتح في نافذة جديدة"
                >
                  <ExternalLink size={17} />
                </a>
              )}

              <button
                type="button"
                onClick={handleDownload}
                disabled={!blobUrl}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all disabled:opacity-40"
                title="تنزيل الملف"
              >
                <Download size={14} />
                <span className="hidden sm:inline">تحميل</span>
              </button>

              <button
                type="button"
                onClick={() => setIsFullscreen((v) => !v)}
                className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-all"
                title={isFullscreen ? 'تصغير' : 'ملء الشاشة'}
              >
                {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
              </button>

              <div className="w-[1px] h-5 bg-white/15 mx-0.5" />

              <button
                type="button"
                onClick={closePdfPreview}
                className="p-2 bg-error/20 text-error hover:bg-error hover:text-white rounded-xl transition-all"
                title="إغلاق المعاينة (Esc)"
              >
                <X size={17} />
              </button>
            </div>
          </header>

          {/* ── ARABIC RTL FIND BAR ── */}
          <AnimatePresence>
            {showFindBar && !isImage && pdfDoc && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="bg-[#1b1e22] border-b border-white/10 px-4 py-2 overflow-hidden shrink-0 z-20"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 min-w-[200px] max-w-md">
                    <Search
                      size={14}
                      className="absolute top-1/2 -translate-y-1/2 start-3 text-slate-400 pointer-events-none"
                    />
                    <input
                      ref={findInputRef}
                      type="text"
                      value={findQuery}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFindQuery(val);
                        executeSearch(val);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          executeSearch(findQuery, { findPrevious: e.shiftKey, again: true });
                        }
                      }}
                      placeholder="ابحث بالعربية أو اللاتينية (يدعم تجاهل التشكيل والألف)..."
                      className="w-full bg-[#2a2e34] text-white placeholder:text-slate-400 text-xs rounded-xl ps-9 pe-3 py-1.5 border border-white/15 outline-none focus:border-emerald-400"
                    />
                  </div>

                  {/* Match Next/Prev + Counter */}
                  <div className="flex items-center gap-1 bg-[#262a30] rounded-xl px-2 py-1 border border-white/10">
                    <button
                      type="button"
                      onClick={() => executeSearch(findQuery, { findPrevious: true, again: true })}
                      disabled={!findQuery.trim()}
                      className="p-1 text-slate-300 hover:text-white hover:bg-white/10 rounded disabled:opacity-30"
                      title="النتيجة السابقة (Shift+Enter)"
                    >
                      <ChevronUp size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => executeSearch(findQuery, { findPrevious: false, again: true })}
                      disabled={!findQuery.trim()}
                      className="p-1 text-slate-300 hover:text-white hover:bg-white/10 rounded disabled:opacity-30"
                      title="النتيجة التالية (Enter)"
                    >
                      <ChevronDown size={15} />
                    </button>
                    <span className="text-[11px] font-mono text-slate-300 px-1.5 min-w-[68px] text-center">
                      {findMatches.total > 0
                        ? `${findMatches.current} / ${findMatches.total}`
                        : arabicSearchResults.length > 0
                          ? `${arabicSearchResults.reduce((s, r) => s + r.matchCount, 0)} (ذكي)`
                          : findQuery.trim()
                            ? '0 نتائج'
                            : '—'}
                    </span>
                  </div>

                  {/* Search Options */}
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer px-2 py-1 rounded-lg hover:bg-white/5">
                    <input
                      type="checkbox"
                      checked={highlightAll}
                      onChange={(e) => {
                        setHighlightAll(e.target.checked);
                        if (findQuery.trim()) {
                          viewerRef.current?.find({
                            query: findQuery.trim(),
                            caseSensitive,
                            highlightAll: e.target.checked,
                            matchDiacritics: !ignoreDiacritics,
                          });
                        }
                      }}
                      className="accent-emerald-500 rounded"
                    />
                    <span>تمييز الكل</span>
                  </label>

                  <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer px-2 py-1 rounded-lg hover:bg-white/5">
                    <input
                      type="checkbox"
                      checked={ignoreDiacritics}
                      onChange={(e) => {
                        setIgnoreDiacritics(e.target.checked);
                        if (findQuery.trim()) {
                          viewerRef.current?.find({
                            query: findQuery.trim(),
                            caseSensitive,
                            highlightAll,
                            matchDiacritics: !e.target.checked,
                          });
                        }
                      }}
                      className="accent-emerald-500 rounded"
                    />
                    <span>تجاهل التشكيل</span>
                  </label>

                  <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer px-2 py-1 rounded-lg hover:bg-white/5">
                    <input
                      type="checkbox"
                      checked={caseSensitive}
                      onChange={(e) => {
                        setCaseSensitive(e.target.checked);
                        if (findQuery.trim()) executeSearch(findQuery);
                      }}
                      className="accent-emerald-500 rounded"
                    />
                    <span>حالة الأحرف</span>
                  </label>

                  {arabicSearchResults.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowSidebar(true);
                        setSidebarTab('search');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 text-[11px] font-bold transition-colors"
                    >
                      {arabicSearchResults.length === 1
                        ? 'عرض صفحة مطابقة'
                        : arabicSearchResults.length === 2
                          ? 'عرض صفحتين مطابقتين'
                          : `عرض ${arabicSearchResults.length} صفحات مطابقة`}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setShowFindBar(false);
                      viewerRef.current?.closeFind();
                    }}
                    className="ms-auto p-1 text-slate-400 hover:text-white rounded-lg"
                    title="إغلاق البحث"
                  >
                    <X size={15} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── MAIN WORKSPACE: SIDEBAR + MOZILLA PDF.JS VIEWER STAGE ── */}
          <div className="relative flex-1 flex overflow-hidden bg-[#2b2e33]">
            {/* Loading Overlay */}
            {loading && (
              <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#23262b]/95 text-white gap-4">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 border-emerald-500/25 border-t-emerald-400 animate-spin" />
                  <FileText
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-emerald-400"
                    size={24}
                  />
                </div>
                <div className="text-center space-y-1">
                  <h3 className="text-base sm:text-lg font-bold">
                    جاري تجهيز عارض Mozilla PDF.js باللغة العربية...
                  </h3>
                  <p className="text-xs text-slate-400">
                    تحميل خرائط الأحرف العربية (CMaps) وطبقات النص القابلة للنسخ والبحث
                  </p>
                </div>
              </div>
            )}

            {/* Error Overlay */}
            {loadError && (
              <div className="absolute inset-0 z-30 flex flex-col items-center justify-center p-8 text-center bg-[#23262b]/98 text-white gap-4">
                <div className="w-16 h-16 rounded-3xl bg-error/20 text-error flex items-center justify-center shadow-lg">
                  <AlertTriangle size={32} />
                </div>
                <div className="max-w-md space-y-2">
                  <h3 className="text-xl font-bold text-error">تعذر عرض الملف</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{loadError}</p>
                </div>
                <div className="flex flex-wrap justify-center gap-3 mt-2">
                  {externalFallbackHref && (
                    <a
                      href={externalFallbackHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold text-sm flex items-center gap-2 transition-all shadow-lg"
                    >
                      <Globe size={18} />
                      فتح الرابط في نافذة مستقلة
                    </a>
                  )}
                  {blobUrl && (
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="px-6 py-3 bg-white/15 hover:bg-white/25 text-white rounded-2xl font-bold text-sm flex items-center gap-2 transition-all"
                    >
                      <Download size={18} />
                      تحميل الملف
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={closePdfPreview}
                    className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-2xl font-bold text-sm transition-all"
                  >
                    إغلاق
                  </button>
                </div>
              </div>
            )}

            {/* Sidebar: Thumbnails, Outline/Bookmarks, Smart Arabic Search */}
            {!isImage && showSidebar && pdfDoc && numPages > 0 && (
              <PdfSidebarPanels
                activeTab={sidebarTab}
                onTabChange={setSidebarTab}
                pdfDoc={pdfDoc}
                numPages={numPages}
                currentPage={currentPage}
                outline={outline}
                searchQuery={findQuery}
                searchResults={arabicSearchResults}
                isIndexingSearch={isIndexingSearch}
                onSelectPage={(pageNum) => viewerRef.current?.goToPage(pageNum)}
                onNavigateOutline={async (node) => {
                  if (node.dest) {
                    await viewerRef.current?.goToDestination(node.dest);
                  } else if (node.url) {
                    window.open(node.url, '_blank', 'noopener,noreferrer');
                  }
                }}
                onClickSearchHit={(hit) => {
                  viewerRef.current?.goToPage(hit.pageNumber);
                  if (findQuery.trim()) {
                    viewerRef.current?.find({
                      query: findQuery.trim(),
                      caseSensitive,
                      highlightAll,
                      matchDiacritics: !ignoreDiacritics,
                    });
                  }
                }}
              />
            )}

            {/* Main Viewport Stage */}
            <div className="relative flex-1 overflow-hidden">
              {isImage && blobUrl ? (
                <div className="w-full h-full overflow-auto flex items-center justify-center p-6">
                  <div
                    className="transition-transform duration-200 ease-out origin-center"
                    style={{
                      transform: `scale(${imageZoom}) rotate(${imageRotation}deg)`,
                    }}
                  >
                    <img
                      src={blobUrl}
                      alt={previewTarget.title}
                      className="max-w-full max-h-[82vh] object-contain rounded-xl shadow-2xl bg-white"
                    />
                  </div>
                </div>
              ) : pdfDoc ? (
                <MozillaPdfViewerEngine
                  ref={viewerRef}
                  pdfDoc={pdfDoc}
                  initialScale="auto"
                  onPageChange={handlePageChange}
                  onScaleChange={handleScaleChange}
                  onFindMatchesChange={setFindMatches}
                />
              ) : null}
            </div>

            {/* Document Details Drawer */}
            <AnimatePresence>
              {showInfoDrawer && (
                <motion.div
                  initial={{ opacity: 0, x: -40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  className="absolute top-0 bottom-0 end-0 w-80 bg-[#23262b]/95 backdrop-blur-xl border-s border-white/10 shadow-2xl p-5 overflow-y-auto z-30 flex flex-col justify-between text-white"
                >
                  <div className="space-y-5">
                    <div className="flex items-center justify-between pb-3 border-b border-white/10">
                      <h3 className="font-bold text-white flex items-center gap-2 text-sm">
                        <FileCheck size={17} className="text-emerald-400" />
                        بطاقة ومعلومات الوثيقة
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowInfoDrawer(false)}
                        className="p-1 text-slate-400 hover:text-white rounded-lg"
                      >
                        <X size={16} />
                      </button>
                    </div>

                    <div className="space-y-3.5 text-xs text-slate-300">
                      <div>
                        <span className="block text-slate-400 mb-1">العنوان</span>
                        <p className="text-white text-sm font-bold leading-snug">{previewTarget.title}</p>
                      </div>

                      {previewTarget.description && (
                        <div>
                          <span className="block text-slate-400 mb-1">الوصف</span>
                          <p className="text-slate-300 leading-relaxed">{previewTarget.description}</p>
                        </div>
                      )}

                      <div>
                        <span className="block text-slate-400 mb-1">اسم الملف</span>
                        <p className="font-mono text-white text-xs break-all" dir="ltr">
                          {resolvedName}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 pt-1">
                        <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                          <span className="text-[10px] text-slate-400 block">المحرك</span>
                          <span className="font-bold text-emerald-400 text-xs">Mozilla PDF.js</span>
                        </div>
                        <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                          <span className="text-[10px] text-slate-400 block">الصفحات</span>
                          <span className="font-bold text-white text-xs font-mono">
                            {numPages || 1}
                          </span>
                        </div>
                      </div>

                      {(docMeta.author || docMeta.creator || docMeta.producer || docMeta.pdfVersion) && (
                        <div className="bg-white/5 p-3 rounded-xl border border-white/10 space-y-1.5 text-[11px]">
                          {docMeta.author && (
                            <p>
                              <span className="text-slate-400">المؤلف: </span>
                              <span className="text-white" dir="auto">{docMeta.author}</span>
                            </p>
                          )}
                          {docMeta.creator && (
                            <p>
                              <span className="text-slate-400">أداة الإنشاء: </span>
                              <span className="text-white" dir="auto">{docMeta.creator}</span>
                            </p>
                          )}
                          {docMeta.producer && (
                            <p>
                              <span className="text-slate-400">المُنتِج: </span>
                              <span className="text-white" dir="ltr">{docMeta.producer}</span>
                            </p>
                          )}
                          {docMeta.pdfVersion && (
                            <p>
                              <span className="text-slate-400">إصدار PDF: </span>
                              <span className="font-mono text-white">{docMeta.pdfVersion}</span>
                            </p>
                          )}
                        </div>
                      )}

                      {previewTarget.date && (
                        <div>
                          <span className="block text-slate-400 mb-1">التاريخ</span>
                          <p className="text-white font-bold flex items-center gap-1.5">
                            <Calendar size={13} className="text-amber-400" />
                            {previewTarget.date}
                          </p>
                        </div>
                      )}

                      <div>
                        <span className="block text-slate-400 mb-1">مصدر الجلب والحفظ</span>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          {loadedViaProxy ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px]">
                              <Globe size={12} />
                              وسيط الخادم الآمن
                            </span>
                          ) : previewTarget.storageType === 'local' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-slate-200 text-[11px]">
                              <HardDrive size={12} />
                              محلياً (IndexedDB)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-[11px]">
                              <Cloud size={12} />
                              سحابي / ذاكرة محلية
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-5 border-t border-white/10 space-y-2">
                    {blobUrl && (
                      <a
                        href={blobUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all"
                      >
                        <ExternalLink size={14} />
                        فتح في لسان مستقل
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={handleDownload}
                      disabled={!blobUrl}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-sm disabled:opacity-40"
                    >
                      <Download size={14} />
                      تنزيل الوثيقة
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── FOOTER BAR ── */}
          <footer className="px-4 py-1.5 bg-[#1b1e22] border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 shrink-0">
            <div className="flex items-center gap-2">
              <FileText size={13} className="text-emerald-400 shrink-0" />
              <span className="text-slate-300 font-medium inline-flex items-center gap-1.5">
                <span>عارض</span>
                <bdi dir="ltr" className="font-mono text-emerald-300">Mozilla PDF.js</bdi>
                <span>— دعم كامل للعربية وتحديد النص والبحث</span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              {!isImage && numPages > 0 && (
                <span className="bg-white/10 px-2 py-0.5 rounded text-white font-mono">
                  صفحة {currentPage} من {numPages}
                </span>
              )}
              <span className="bg-white/10 px-2 py-0.5 rounded text-white font-mono">
                {isImage ? `${Math.round(imageZoom * 100)}%` : formatPdfScaleLabel(scaleValue)}
              </span>
            </div>
          </footer>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
