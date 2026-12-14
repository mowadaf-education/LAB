import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ClipboardList,
  Database,
  Download,
  Eye,
  FileDown,
  FileJson,
  FileSpreadsheet,
  FileText,
  FileUp,
  Loader2,
  Printer,
  SlidersHorizontal,
  Sparkles,
  Upload,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { cn, formatSchoolWithCommune } from '../../lib/utils';
import { ROUTES } from '../../config/routes';
import { routeMap } from '../Breadcrumbs';
import { usePrintSettings } from '../../context/PrintSettingsContext';
import { usePdfPreview } from '../../context/PdfPreviewContext';
import { useSchool } from '../../context/SchoolContext';
import { useFeedback } from '../../context/FeedbackContext';
import { useUserRole } from '../../context/UserRoleContext';
import {
  ExtraPageActionItem,
  PageActionIconKey,
  usePageActions,
} from '../../context/PageActionsContext';
import { PDFService } from '../../services/pdfService';
import {
  buildRecordsForJson,
  buildUniversalPrintPreviewData,
  extractUniversalPageData,
  resolveDropdownHorizontalAnchor,
  resolveUnifiedActionButtonClasses,
  sanitizeExportFilename,
} from '../../utils/universalPageActionsUtils';

type OpenMenuKey = 'print' | 'export' | null;

function renderActionIcon(icon?: PageActionIconKey, tone?: ExtraPageActionItem['tone']) {
  const toneClass =
    tone === 'emerald'
      ? 'text-emerald-600 dark:text-emerald-400'
      : tone === 'sky'
      ? 'text-sky-600 dark:text-sky-400'
      : tone === 'amber'
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-primary';

  const className = cn(toneClass, 'shrink-0');

  switch (icon) {
    case 'preview':
      return <Eye size={15} className={className} />;
    case 'pdf':
      return <FileText size={15} className={className} />;
    case 'word':
      return <FileDown size={15} className={className} />;
    case 'excel':
      return <FileSpreadsheet size={15} className={className} />;
    case 'json':
      return <FileJson size={15} className={className} />;
    case 'upload':
      return <FileUp size={15} className={className} />;
    case 'download':
      return <Download size={15} className={className} />;
    case 'cards':
      return <ClipboardList size={15} className={className} />;
    case 'settings':
      return <SlidersHorizontal size={15} className={className} />;
    case 'template':
      return <FileSpreadsheet size={15} className={className} />;
    case 'sparkle':
      return <Sparkles size={15} className={className} />;
    case 'list':
      return <ClipboardList size={15} className={className} />;
    case 'print':
    default:
      return <Printer size={15} className={className} />;
  }
}

export default function UnifiedPageActions({ className }: { className?: string }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { snapshot, activeSlot, invokeHandler, invokeExtraItem } = usePageActions();
  const { openPrintPreview, directPrint, openPrintSettingsModal } = usePrintSettings();
  const { openPdfPreview } = usePdfPreview();
  const { schoolName, directorate, commune, academicYear, jobTitle } = useSchool();
  const { userProfile } = useUserRole();
  const { notify } = useFeedback();

  const [openMenu, setOpenMenu] = useState<OpenMenuKey>(null);
  const [menuAnchor, setMenuAnchor] = useState<'left-0' | 'right-0'>('left-0');
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const printBtnRef = useRef<HTMLButtonElement>(null);
  const exportBtnRef = useRef<HTMLButtonElement>(null);

  const toggleMenu = (key: Exclude<OpenMenuKey, null>) => {
    setOpenMenu((prev) => {
      if (prev === key) return null;
      const btn = key === 'print' ? printBtnRef.current : exportBtnRef.current;
      if (btn && typeof window !== 'undefined') {
        const rect = btn.getBoundingClientRect();
        const isRtl =
          document.documentElement.dir === 'rtl' ||
          getComputedStyle(btn).direction === 'rtl';
        setMenuAnchor(
          resolveDropdownHorizontalAnchor({
            triggerLeft: rect.left,
            triggerRight: rect.right,
            viewportWidth: window.innerWidth,
            isRtl,
          })
        );
      }
      return key;
    });
  };

  // Close menus on route navigation
  useEffect(() => {
    setOpenMenu(null);
  }, [location.pathname, location.search]);

  // Close on click-outside or Escape key
  useEffect(() => {
    if (!openMenu) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      const activeContainer = activeSlot?.element || containerRef.current;
      if (activeContainer && !activeContainer.contains(target)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu, activeSlot?.element]);

  const cleanSlug = location.pathname.replace(/^\/+|\/+$/g, '').split('/').pop() || '';
  const fallbackRouteTitle =
    snapshot?.title || routeMap[cleanSlug] || 'تقرير مخبري';

  const getMainExtractedData = () => {
    const mainEl = typeof document !== 'undefined' ? (document.querySelector('main') as HTMLElement | null) : null;
    const extracted = extractUniversalPageData(mainEl, fallbackRouteTitle);
    if (snapshot?.title) {
      extracted.title = snapshot.title;
    }
    if (snapshot?.subtitle && !extracted.subtitle) {
      extracted.subtitle = snapshot.subtitle;
    }
    return extracted;
  };

  const getSchoolInfoPayload = () => ({
    school: formatSchoolWithCommune(schoolName, commune) || schoolName,
    commune,
    directorate,
    academicYear,
    laboratory: jobTitle || userProfile?.grade || 'مخبر العلوم التجريبية',
  });

  // ── Print & Preview Actions ──────────────────────────────────────────────
  const handlePrintPreview = async () => {
    setOpenMenu(null);
    if (invokeHandler('onPrintPreview')) return;
    const extracted = getMainExtractedData();
    openPrintPreview(buildUniversalPrintPreviewData(extracted));
  };

  const handlePdfPreview = async () => {
    setOpenMenu(null);
    if (invokeHandler('onPdfPreview')) return;
    try {
      setBusyAction('pdf_preview');
      const extracted = getMainExtractedData();
      const previewPayload = buildUniversalPrintPreviewData(extracted);
      const doc = await PDFService.exportLabReportPDF({
        title: previewPayload.title,
        subtitle: previewPayload.subtitle,
        headers: previewPayload.headers,
        rows: previewPayload.rows,
        summaryCards: previewPayload.summaryCards,
        notes: previewPayload.notes,
        orientation: previewPayload.suggestedOrientation === 'landscape' ? 'landscape' : 'portrait',
        schoolInfo: getSchoolInfoPayload(),
        save: false,
      });
      const blob = doc.output('blob');
      openPdfPreview({
        file: blob,
        title: previewPayload.title,
        fileName: sanitizeExportFilename(previewPayload.title, 'pdf'),
        category: 'معاينة وثيقة الصفحة',
      });
    } catch (err) {
      console.error('[UnifiedPageActions] PDF preview fallback failed:', err);
      notify('تعذر تحضير معاينة PDF لهذه الصفحة.', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleDirectPrint = async () => {
    setOpenMenu(null);
    if (invokeHandler('onDirectPrint')) return;
    if (invokeHandler('onPrintPreview')) return;
    try {
      setBusyAction('direct_print');
      const extracted = getMainExtractedData();
      await directPrint(buildUniversalPrintPreviewData(extracted));
    } catch (err) {
      console.error('[UnifiedPageActions] Direct print fallback failed:', err);
      window.print();
    } finally {
      setBusyAction(null);
    }
  };

  // ── Export & Import Actions ──────────────────────────────────────────────
  const handleExportExcel = async () => {
    setOpenMenu(null);
    if (invokeHandler('onExportExcel')) return;
    try {
      setBusyAction('export_excel');
      const extracted = getMainExtractedData();
      const aoa: Array<Array<string | number>> = [
        [extracted.title],
        ...(extracted.subtitle ? [[extracted.subtitle]] : []),
        [],
        extracted.headers,
        ...extracted.rows,
      ];
      const ws = XLSX.utils.aoa_to_sheet(aoa);
      ws['!cols'] = extracted.headers.map(() => ({ wch: 24 }));
      const wb = XLSX.utils.book_new();
      if (!wb.Workbook) wb.Workbook = {};
      wb.Workbook.Views = [{ RTL: true }];
      XLSX.utils.book_append_sheet(wb, ws, 'البيانات');
      XLSX.writeFile(wb, sanitizeExportFilename(extracted.title, 'xlsx'));
      notify(`تم تصدير «${extracted.title}» إلى Excel بنجاح.`, 'success');
    } catch (err) {
      console.error('[UnifiedPageActions] Excel export fallback failed:', err);
      notify('تعذر تصدير ملف Excel لهذه الصفحة.', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleExportPdf = async () => {
    setOpenMenu(null);
    if (invokeHandler('onExportPdf')) return;
    try {
      setBusyAction('export_pdf');
      const extracted = getMainExtractedData();
      const previewPayload = buildUniversalPrintPreviewData(extracted);
      await PDFService.exportLabReportPDF({
        title: previewPayload.title,
        subtitle: previewPayload.subtitle,
        headers: previewPayload.headers,
        rows: previewPayload.rows,
        summaryCards: previewPayload.summaryCards,
        notes: previewPayload.notes,
        orientation: previewPayload.suggestedOrientation === 'landscape' ? 'landscape' : 'portrait',
        schoolInfo: getSchoolInfoPayload(),
        fileName: sanitizeExportFilename(previewPayload.title, 'pdf'),
        save: true,
      });
      notify(`تم تصدير ملف PDF الرسمي لـ «${previewPayload.title}».`, 'success');
    } catch (err) {
      console.error('[UnifiedPageActions] PDF export fallback failed:', err);
      notify('تعذر تصدير ملف PDF لهذه الصفحة.', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleExportWord = async () => {
    setOpenMenu(null);
    if (invokeHandler('onExportWord')) return;
    try {
      setBusyAction('export_word');
      const extracted = getMainExtractedData();
      const previewPayload = buildUniversalPrintPreviewData(extracted);
      PDFService.downloadTableWord(
        previewPayload.title,
        previewPayload.headers || [],
        previewPayload.rows || [],
        sanitizeExportFilename(previewPayload.title, 'docx'),
        {
          summaryCards: previewPayload.summaryCards,
          notes: previewPayload.notes,
          orientation: previewPayload.suggestedOrientation === 'landscape' ? 'landscape' : 'portrait',
          schoolInfo: getSchoolInfoPayload(),
        }
      );
      notify(`تم تنزيل مستند Word (.docx) لـ «${previewPayload.title}».`, 'success');
    } catch (err) {
      console.error('[UnifiedPageActions] Word export fallback failed:', err);
      notify('تعذر تصدير مستند Word لهذه الصفحة.', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleExportJson = async () => {
    setOpenMenu(null);
    if (invokeHandler('onExportJson')) return;
    try {
      setBusyAction('export_json');
      const extracted = getMainExtractedData();
      const payload = buildRecordsForJson(
        extracted.title,
        location.pathname,
        extracted.headers,
        extracted.rows,
        extracted.summaryCards
      );
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = sanitizeExportFilename(extracted.title, 'json');
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      notify(`تم تصدير بيانات «${extracted.title}» بصيغة JSON.`, 'success');
    } catch (err) {
      console.error('[UnifiedPageActions] JSON export fallback failed:', err);
      notify('تعذر تصدير ملف JSON.', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleImport = () => {
    setOpenMenu(null);
    if (invokeHandler('onImportFile')) return;
    navigate(ROUTES.BACKUP_CENTER);
  };

  const isAnyBusy = Boolean(busyAction) || Boolean(snapshot?.isImporting) || Boolean(snapshot?.isExporting);

  const printButtonClass = resolveUnifiedActionButtonClasses({
    appearance: activeSlot?.appearance || 'default',
    isOpen: openMenu === 'print',
    buttonClassName: activeSlot?.buttonClassName,
    activeButtonClassName: activeSlot?.activeButtonClassName,
  });

  const exportButtonClass = resolveUnifiedActionButtonClasses({
    appearance: activeSlot?.appearance || 'default',
    isOpen: openMenu === 'export',
    buttonClassName: activeSlot?.buttonClassName,
    activeButtonClassName: activeSlot?.activeButtonClassName,
  });

  const dropdownAlignmentClass = menuAnchor === 'left-0' ? 'sm:left-0 sm:right-auto' : 'sm:right-0 sm:left-auto';

  const actionButtonsContent = (
    <>
      {/* ── Menu 1: Print & Preview ───────────────────────────────────────── */}
      <div className="relative">
        <button
          ref={printBtnRef}
          type="button"
          data-testid="unified-print-menu-trigger"
          aria-haspopup="menu"
          aria-expanded={openMenu === 'print'}
          onClick={() => toggleMenu('print')}
          className={printButtonClass}
        >
          {busyAction === 'pdf_preview' || busyAction === 'direct_print' ? (
            <Loader2 size={15} className="animate-spin shrink-0" />
          ) : (
            <Printer size={15} className="shrink-0" />
          )}
          <span>الطباعة والمعاينة</span>
          <ChevronDown
            size={14}
            className={cn('transition-transform duration-150 shrink-0', openMenu === 'print' && 'rotate-180')}
          />
        </button>

        {openMenu === 'print' && (
          <div
            role="menu"
            aria-label="خيارات الطباعة والمعاينة"
            className={cn(
              'max-sm:fixed max-sm:inset-x-4 max-sm:top-32 sm:absolute mt-2 sm:w-72 max-h-[75vh] overflow-y-auto rounded-2xl bg-surface border border-outline/15 shadow-2xl p-1.5 z-50',
              dropdownAlignmentClass
            )}
          >
            <p className="px-3 py-1.5 text-[11px] font-bold text-on-surface/55">
              المعاينة والطباعة الرسمية
            </p>

            <button
              type="button"
              role="menuitem"
              onClick={handlePrintPreview}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer"
            >
              <Eye size={15} className="text-primary shrink-0" />
              <span>{snapshot?.printPreviewLabel || 'معاينة قبل الطباعة'}</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={handlePdfPreview}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer"
            >
              <FileText size={15} className="text-sky-600 dark:text-sky-400 shrink-0" />
              <span>{snapshot?.pdfPreviewLabel || 'معاينة PDF (عارض متصفح عربي)'}</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={handleDirectPrint}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer"
            >
              <Printer size={15} className="text-primary shrink-0" />
              <span>{snapshot?.directPrintLabel || 'طباعة مباشرة'}</span>
            </button>

            {snapshot && snapshot.extraPrintItems.length > 0 && (
              <>
                <div className="my-1.5 border-t border-outline/10" />
                <p className="px-3 py-1.5 text-[11px] font-bold text-on-surface/55">
                  خيارات مخصصة للصفحة
                </p>
                {snapshot.extraPrintItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    disabled={item.disabled}
                    onClick={() => {
                      setOpenMenu(null);
                      invokeExtraItem('extraPrintItems', item.id);
                    }}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start disabled:opacity-45 cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      {renderActionIcon(item.icon, item.tone)}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span className="px-1.5 py-0.5 rounded-md bg-surface-container text-[11px] font-mono tabular-nums text-on-surface/75 shrink-0">
                        {item.badge}
                      </span>
                    )}
                  </button>
                ))}
              </>
            )}

            <div className="my-1.5 border-t border-outline/10" />
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpenMenu(null);
                openPrintSettingsModal();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-secondary hover:bg-surface-container-low hover:text-primary transition-colors text-start cursor-pointer"
            >
              <SlidersHorizontal size={15} className="shrink-0" />
              <span>إعدادات الطباعة والهوية الرسمية</span>
            </button>
          </div>
        )}
      </div>

      {/* ── Menu 2: Export & Import ──────────────────────────────────────── */}
      <div className="relative">
        <button
          ref={exportBtnRef}
          type="button"
          data-testid="unified-export-menu-trigger"
          aria-haspopup="menu"
          aria-expanded={openMenu === 'export'}
          disabled={isAnyBusy}
          onClick={() => toggleMenu('export')}
          className={exportButtonClass}
        >
          {isAnyBusy ? (
            <Loader2 size={15} className="animate-spin shrink-0" />
          ) : (
            <FileSpreadsheet size={15} className="shrink-0" />
          )}
          <span>تصدير واستيراد</span>
          <ChevronDown
            size={14}
            className={cn('transition-transform duration-150 shrink-0', openMenu === 'export' && 'rotate-180')}
          />
        </button>

        {openMenu === 'export' && (
          <div
            role="menu"
            aria-label="خيارات التصدير والاستيراد"
            className={cn(
              'max-sm:fixed max-sm:inset-x-4 max-sm:top-32 sm:absolute mt-2 sm:w-72 max-h-[75vh] overflow-y-auto rounded-2xl bg-surface border border-outline/15 shadow-2xl p-1.5 z-50',
              dropdownAlignmentClass
            )}
          >
            <p className="px-3 py-1.5 text-[11px] font-bold text-on-surface/55">
              تصدير البيانات والوثائق
            </p>

            <button
              type="button"
              role="menuitem"
              onClick={handleExportExcel}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-on-surface hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors text-start cursor-pointer"
            >
              <FileSpreadsheet size={15} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{snapshot?.exportExcelLabel || 'تصدير Excel (.xlsx)'}</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={handleExportPdf}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer"
            >
              <FileText size={15} className="text-primary shrink-0" />
              <span>{snapshot?.exportPdfLabel || 'تصدير PDF رسمي'}</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={handleExportWord}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-on-surface hover:bg-sky-500/10 hover:text-sky-700 dark:hover:text-sky-300 transition-colors text-start cursor-pointer"
            >
              <FileDown size={15} className="text-sky-600 dark:text-sky-400 shrink-0" />
              <span>{snapshot?.exportWordLabel || 'تصدير Word (.docx)'}</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={handleExportJson}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer"
            >
              <FileJson size={15} className="text-primary/80 shrink-0" />
              <span>{snapshot?.exportJsonLabel || 'تصدير بيانات JSON'}</span>
            </button>

            {snapshot && snapshot.extraExportItems.length > 0 && (
              <div className="mt-1 space-y-0.5">
                {snapshot.extraExportItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    disabled={item.disabled}
                    onClick={() => {
                      setOpenMenu(null);
                      invokeExtraItem('extraExportItems', item.id);
                    }}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start disabled:opacity-45 cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      {renderActionIcon(item.icon || 'download', item.tone)}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span className="px-1.5 py-0.5 rounded-md bg-surface-container text-[11px] font-mono tabular-nums text-on-surface/75 shrink-0">
                        {item.badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}

            <div className="my-1.5 border-t border-outline/10" />
            <p className="px-3 py-1.5 text-[11px] font-bold text-on-surface/55">
              الاستيراد والقوالب
            </p>

            {snapshot?.hasCustomImportFile ? (
              <button
                type="button"
                role="menuitem"
                disabled={snapshot.isImporting}
                onClick={handleImport}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start disabled:opacity-50 cursor-pointer"
              >
                <FileUp size={15} className="text-primary shrink-0" />
                <span>
                  {snapshot.isImporting ? 'جاري الاستيراد...' : snapshot.importLabel || 'استيراد ملف (Excel / بيانات)'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                role="menuitem"
                onClick={handleImport}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer"
              >
                <Upload size={15} className="text-primary shrink-0" />
                <span>مركز الاستيراد واستعادة البيانات</span>
              </button>
            )}

            {snapshot && snapshot.extraImportItems.length > 0 && (
              <div className="mt-0.5 space-y-0.5">
                {snapshot.extraImportItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    disabled={item.disabled}
                    onClick={() => {
                      setOpenMenu(null);
                      invokeExtraItem('extraImportItems', item.id);
                    }}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start disabled:opacity-45 cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      {renderActionIcon(item.icon || 'upload', item.tone)}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span className="px-1.5 py-0.5 rounded-md bg-surface-container text-[11px] font-mono tabular-nums text-on-surface/75 shrink-0">
                        {item.badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {snapshot?.hasCustomImportFile && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpenMenu(null);
                  navigate(ROUTES.BACKUP_CENTER);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-secondary hover:bg-surface-container-low hover:text-primary transition-colors text-start cursor-pointer"
              >
                <Database size={15} className="shrink-0" />
                <span>مركز النسخ والاستيراد الشامل</span>
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );

  if (activeSlot?.element && activeSlot.element.isConnected) {
    return createPortal(actionButtonsContent, activeSlot.element);
  }

  return (
    <div
      ref={containerRef}
      data-testid="unified-page-actions"
      className={cn('flex flex-wrap items-center gap-2 ms-auto shrink-0 no-print', className)}
    >
      {actionButtonsContent}
    </div>
  );
}
