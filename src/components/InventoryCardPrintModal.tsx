import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Printer, 
  Download, 
  FileSpreadsheet, 
  X, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  FileText, 
  Edit3,
  Maximize2, 
  Minimize2, 
  Layers, 
  SlidersHorizontal, 
  ChevronRight, 
  ChevronLeft,
  Check,
  Info,
  Sliders,
  QrCode,
  ShieldCheck,
  Eye,
  Search,
  ArrowRight,
  ArrowLeft,
  Building2,
  Calendar,
  Package,
  Sparkles
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import * as XLSX from 'xlsx';
import { 
  InventoryItemForPrint, 
  PaperFormat, 
  PrintSides, 
  PrintScope,
  PrintColorMode,
  InventoryCardTemplate,
  FinancialTableHeight,
  DuplexOrder,
  QrPayloadMode,
  PrintFontScale,
  calculatePrintMetrics,
  getItemCategoryBilingual,
  printInventoryCards,
  downloadInventoryCardsHtml,
} from '../services/inventoryCardPrintService';
import { formatSchoolWithCommune } from '../lib/utils';

interface InventoryCardPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: InventoryItemForPrint[];
  initialItem?: InventoryItemForPrint | null;
  initialScope?: PrintScope;
  initialMode?: 'filled' | 'blank';
  initialPaperFormat?: PaperFormat;
  initialPrintSides?: PrintSides;
  initialColorMode?: PrintColorMode;
  initialIncludeHeader?: boolean;
  initialIncludeQr?: boolean;
  initialIncludeSupervisorStamp?: boolean;
  initialCopies?: number;
  initialLineStyle?: 'dotted' | 'solid';
  initialFinancialTableHeight?: FinancialTableHeight;
  initialDuplexOrder?: DuplexOrder;
  initialQrPayloadMode?: QrPayloadMode;
  initialIncludePageFooter?: boolean;
  initialPrintFontScale?: PrintFontScale;
  initialDidacticOverrides?: {
    fichier?: string;
    section?: string;
    characteristics?: string;
    accessories?: string;
    entryDate?: string;
    affectation?: string;
  };
  schoolInfo: {
    directorate: string;
    schoolName: string;
    commune: string;
    academicYear?: string;
  };
}

export default function InventoryCardPrintModal({
  isOpen,
  onClose,
  items,
  initialItem,
  initialScope = 'all',
  initialMode = 'filled',
  initialPaperFormat = 'A5',
  initialPrintSides = 'both',
  initialColorMode = 'color',
  initialIncludeHeader = true,
  initialIncludeQr = true,
  initialIncludeSupervisorStamp = true,
  initialCopies = 1,
  initialLineStyle = 'dotted',
  initialFinancialTableHeight = 'compact',
  initialDuplexOrder = 'interleaved',
  initialQrPayloadMode = 'short',
  initialIncludePageFooter = false,
  initialPrintFontScale = 'normal',
  initialDidacticOverrides,
  schoolInfo
}: InventoryCardPrintModalProps) {
  // Modal display modes
  const [mode, setMode] = useState<'filled' | 'blank'>(initialMode);
  const cardTemplate: InventoryCardTemplate = 'bilingual_didactic';
  const [printScope, setPrintScope] = useState<PrintScope>(initialScope);
  const [paperFormat, setPaperFormat] = useState<PaperFormat>(initialPaperFormat);
  const [printSides, setPrintSides] = useState<PrintSides>(initialPrintSides);
  const [activeSide, setActiveSide] = useState<'front' | 'back'>('front');

  // Optional custom bilingual card fields
  const [didacticOverrides, setDidacticOverrides] = useState<{
    fichier: string;
    section: string;
    characteristics: string;
    accessories: string;
    entryDate: string;
    affectation: string;
  }>({
    fichier: '',
    section: '',
    characteristics: '',
    accessories: '',
    entryDate: '',
    affectation: '',
  });

  // Selected item index for single card preview / navigation
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [itemSearchQuery, setItemSearchQuery] = useState('');

  // Viewport & Zoom controls
  const [zoom, setZoom] = useState<number>(100);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showSettingsDrawer, setShowSettingsDrawer] = useState<boolean>(true);
  const [showPrintTips, setShowPrintTips] = useState<boolean>(false);

  // Advanced print preferences
  const [copies, setCopies] = useState<number>(initialCopies);
  const [colorMode, setColorMode] = useState<PrintColorMode>(initialColorMode);
  const [isEconomical, setIsEconomical] = useState<boolean>(initialColorMode === 'grayscale');
  const [includeOfficialHeader, setIncludeOfficialHeader] = useState<boolean>(initialIncludeHeader);
  const [includeQrCode, setIncludeQrCode] = useState<boolean>(initialIncludeQr);
  const [includeSupervisorStamp, setIncludeSupervisorStamp] = useState<boolean>(initialIncludeSupervisorStamp);
  const [lineStyle, setLineStyle] = useState<'dotted' | 'solid'>(initialLineStyle);
  const [financialTableHeight, setFinancialTableHeight] = useState<FinancialTableHeight>(initialFinancialTableHeight);
  const [duplexOrder, setDuplexOrder] = useState<DuplexOrder>(initialDuplexOrder);
  const [qrPayloadMode, setQrPayloadMode] = useState<QrPayloadMode>(initialQrPayloadMode);
  const [includePageFooter, setIncludePageFooter] = useState<boolean>(initialIncludePageFooter);
  const [printFontScale, setPrintFontScale] = useState<PrintFontScale>(initialPrintFontScale);

  // Status
  const [isPrinting, setIsPrinting] = useState<boolean>(false);
  const [isExportingExcel, setIsExportingExcel] = useState<boolean>(false);

  // Initialize state when modal opens
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setPrintScope(initialScope);
      setPaperFormat(initialPaperFormat);
      setPrintSides(initialPrintSides);
      setColorMode(initialColorMode);
      setIsEconomical(initialColorMode === 'grayscale');
      setIncludeOfficialHeader(initialIncludeHeader);
      setIncludeQrCode(initialIncludeQr);
      setIncludeSupervisorStamp(initialIncludeSupervisorStamp);
      setCopies(initialCopies);
      setLineStyle(initialLineStyle);
      setFinancialTableHeight(initialFinancialTableHeight);
      setDuplexOrder(initialDuplexOrder);
      setQrPayloadMode(initialQrPayloadMode);
      setIncludePageFooter(initialIncludePageFooter);
      setPrintFontScale(initialPrintFontScale);
      setDidacticOverrides({
        fichier: initialDidacticOverrides?.fichier || '',
        section: initialDidacticOverrides?.section || '',
        characteristics: initialDidacticOverrides?.characteristics || '',
        accessories: initialDidacticOverrides?.accessories || '',
        entryDate: initialDidacticOverrides?.entryDate || '',
        affectation: initialDidacticOverrides?.affectation || '',
      });
      if (initialItem && items.length > 0) {
        const found = items.findIndex(i => i.id === initialItem.id || i.serialNumber === initialItem.serialNumber);
        setSelectedIndex(found >= 0 ? found : 0);
      } else {
        setSelectedIndex(0);
      }
    }
  }, [
    isOpen, 
    initialItem, 
    initialScope, 
    initialMode,
    initialPaperFormat, 
    initialPrintSides, 
    initialColorMode, 
    initialIncludeHeader, 
    initialIncludeQr, 
    initialIncludeSupervisorStamp, 
    initialCopies,
    initialLineStyle,
    initialFinancialTableHeight,
    initialDuplexOrder,
    initialQrPayloadMode,
    initialIncludePageFooter,
    initialPrintFontScale,
    initialDidacticOverrides,
    items.length
  ]);

  // Current active item
  const currentItem: InventoryItemForPrint = useMemo(() => {
    if (items.length === 0) {
      return {
        id: 'dummy',
        serialNumber: '001/2026',
        name: 'مجهر ضوئي ثنائي العينية',
        foundationalInventory: 'تأسيسي 2024',
        decennialReview: 'عشرية 2025',
        totalQuantity: 4,
        supplier: 'الديوان الوطني للمطبوعات المدرسية',
        price: '45000.00 دج',
        location: 'مخبر العلوم الفيزيائية والعلوم الطبيعية - خزانة 02',
        status: 'جيدة',
        notes: 'معدات بصرية كاملة الملحقات'
      };
    }
    return items[selectedIndex] || items[0];
  }, [items, selectedIndex]);

  // Filtered items list for quick dropdown selection
  const filteredSearchItems = useMemo(() => {
    if (!itemSearchQuery.trim()) return items;
    const q = itemSearchQuery.toLowerCase();
    return items.filter(i => 
      i.name.toLowerCase().includes(q) || 
      i.serialNumber.toLowerCase().includes(q) ||
      (i.supplier && i.supplier.toLowerCase().includes(q))
    );
  }, [items, itemSearchQuery]);

  const isBlank = mode === 'blank';

  const printMetrics = useMemo(() => calculatePrintMetrics({
    itemCount: items.length,
    paperFormat,
    printSides,
    printScope,
    copies,
    isBlank,
  }), [items.length, paperFormat, printSides, printScope, copies, isBlank]);

  const applySmartPreset = (preset: 'official_a5' | 'eco_dual' | 'front_audit' | 'blank_batch') => {
    if (preset === 'official_a5') {
      setMode('filled');
      setPaperFormat('A5');
      setPrintSides('both');
      setColorMode('color');
      setIsEconomical(false);
      setIncludeOfficialHeader(true);
      setIncludeQrCode(true);
      setFinancialTableHeight('compact');
      setCopies(1);
    } else if (preset === 'eco_dual') {
      setMode('filled');
      setPaperFormat('A4_DUAL');
      setPrintSides('both');
      setColorMode('grayscale');
      setIsEconomical(true);
      setFinancialTableHeight('compact');
      setDuplexOrder('front_then_back');
    } else if (preset === 'front_audit') {
      setMode('filled');
      setPaperFormat('A4');
      setPrintSides('front');
      setColorMode('color');
      setIsEconomical(false);
      setIncludeQrCode(true);
      setQrPayloadMode('full');
      setIncludePageFooter(true);
    } else if (preset === 'blank_batch') {
      setMode('blank');
      setPrintScope('single');
      setPaperFormat('A5');
      setPrintSides('both');
      setLineStyle('dotted');
      setFinancialTableHeight('compact');
      setCopies(10);
    }
  };

  // Build print payload honoring template & didactic overrides
  const buildPrintPayload = useCallback(() => {
    const mergeDidactic = (it: InventoryItemForPrint): InventoryItemForPrint => ({
      ...it,
      fichier: didacticOverrides.fichier.trim() || it.fichier,
      section: didacticOverrides.section.trim() || it.section,
      characteristics: didacticOverrides.characteristics.trim() || it.characteristics,
      accessories: didacticOverrides.accessories.trim() || it.accessories,
      entryDate: didacticOverrides.entryDate.trim() || it.entryDate,
      affectation: didacticOverrides.affectation.trim() || it.affectation,
    });

    let targetItems: InventoryItemForPrint[] = [];
    if (isBlank) {
      targetItems = [{
        id: 'blank',
        serialNumber: '',
        name: '',
        foundationalInventory: '',
        decennialReview: '',
        totalQuantity: 0,
        supplier: '',
        price: '',
        location: '',
        status: '',
        notes: '',
        ...didacticOverrides,
      }];
    } else if (printScope === 'table' || printScope === 'all') {
      targetItems = items.map(mergeDidactic);
    } else {
      targetItems = [mergeDidactic(currentItem)];
    }

    return {
      items: targetItems,
      paperFormat,
      printSides,
      printScope: isBlank ? ('single' as PrintScope) : printScope,
      cardTemplate,
      directorate: schoolInfo.directorate,
      schoolName: schoolInfo.schoolName,
      commune: schoolInfo.commune,
      academicYear: schoolInfo.academicYear || '2026/2027',
      includeOfficialHeader,
      includeQrCode,
      includeSupervisorStamp,
      colorMode,
      isEconomical: colorMode === 'grayscale' || isEconomical,
      copies,
      lineStyle,
      financialTableHeight,
      duplexOrder,
      qrPayloadMode,
      includePageFooter,
      printFontScale,
    };
  }, [
    isBlank,
    printScope,
    items,
    currentItem,
    paperFormat,
    printSides,
    schoolInfo,
    includeOfficialHeader,
    includeQrCode,
    includeSupervisorStamp,
    colorMode,
    isEconomical,
    copies,
    lineStyle,
    financialTableHeight,
    duplexOrder,
    qrPayloadMode,
    includePageFooter,
    printFontScale,
    didacticOverrides,
  ]);

  // Print Trigger Handler
  const handlePrint = useCallback(async () => {
    setIsPrinting(true);
    try {
      await printInventoryCards(buildPrintPayload());
    } catch (e) {
      console.error('Print cards error:', e);
    } finally {
      setIsPrinting(false);
    }
  }, [buildPrintPayload]);

  const handleDownloadHtml = useCallback(() => {
    downloadInventoryCardsHtml(buildPrintPayload());
  }, [buildPrintPayload]);

  // Global Ctrl+P keyboard shortcut
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        handlePrint();
      } else if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && printScope === 'single' && !isBlank) {
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : items.length - 1));
      } else if (e.key === 'ArrowLeft' && printScope === 'single' && !isBlank) {
        setSelectedIndex(prev => (prev < items.length - 1 ? prev + 1 : 0));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handlePrint, onClose, printScope, isBlank, items.length]);

  // Export to Excel / CSV
  const handleExportExcel = () => {
    setIsExportingExcel(true);
    try {
      const dataToExport = items.map((item, idx) => ({
        'الرقم الترتيبي': idx + 1,
        'رقم الجرد العام': item.serialNumber,
        'تعيين الشيء / التجهيز': item.name,
        'الجرد التأسيسي': item.foundationalInventory || '---',
        'المراجعة العشرية': item.decennialReview || '---',
        'الكمية الإجمالية': item.totalQuantity,
        'المصدر والممون': item.supplier || '---',
        'مكان الحفظ والتواجد': item.location || '---',
        'الحالة الوظيفية': item.status || 'جيدة',
        'تاريخ الخروج': item.exitDate || '---',
        'ملاحظات': item.notes || '---'
      }));

      const ws = XLSX.utils.json_to_sheet(dataToExport);
      ws['!cols'] = [
        { wch: 10 }, { wch: 15 }, { wch: 30 }, { wch: 15 }, 
        { wch: 15 }, { wch: 10 }, { wch: 25 }, { wch: 25 }, 
        { wch: 15 }, { wch: 15 }, { wch: 30 }
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'سجل بطاقات الجرد');
      XLSX.writeFile(wb, `سجل_بطاقات_الجرد_${schoolInfo.schoolName}_${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch (err) {
      console.error('Excel export error:', err);
    } finally {
      setIsExportingExcel(false);
    }
  };

  if (!isOpen) return null;

  const formattedSchool = formatSchoolWithCommune(schoolInfo.schoolName, schoolInfo.commune);

  // Paper Dimensions for live canvas
  const getSimulatedDimensions = () => {
    if (printScope === 'table') {
      return { w: '297mm', h: '210mm', isLandscape: true };
    }
    if (paperFormat === 'A5') {
      return { w: '148mm', h: '210mm', isLandscape: false };
    }
    return { w: '210mm', h: '297mm', isLandscape: false };
  };

  const simDim = getSimulatedDimensions();

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-1 sm:p-3 md:p-4 bg-black/75 backdrop-blur-sm rtl font-sans no-print select-none" dir="rtl">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          className={`relative w-full bg-surface rounded-3xl shadow-2xl border border-outline/15 flex flex-col overflow-hidden transition-all duration-300 ${
            isFullscreen 
              ? 'max-w-[99vw] h-[98vh] max-h-[99vh] rounded-xl' 
              : 'max-w-7xl h-[95vh] max-h-[980px]'
          }`}
        >
          {/* ══════════════════════════════════════════════════════════════════ */}
          {/* ── 1. Top Modal Header & Primary Actions ─────────────────────── */}
          {/* ══════════════════════════════════════════════════════════════════ */}
          <div className="px-4 sm:px-5 py-3 bg-surface-container-low border-b border-outline/10 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center border border-amber-500/25 shrink-0">
                <Printer size={20} />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-primary leading-tight">
                  معاينة وإعدادات طباعة بطاقات الجرد الرسمية
                </h3>
                <p className="text-[11px] text-on-surface/60 font-medium tabular-nums">
                  {formattedSchool} · {schoolInfo.directorate} · {items.length} تجهيز · {printMetrics.pagesCount} صفحة ({printMetrics.sheetsNeeded} ورقة)
                </p>
              </div>
            </div>

            {/* Mode Switcher Tabs */}
            <div className="flex items-center bg-surface p-1 rounded-2xl border border-outline/10 shadow-xs">
              <button
                type="button"
                onClick={() => { setMode('filled'); setPrintScope('single'); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                  !isBlank && printScope === 'single'
                    ? 'bg-primary text-on-primary shadow-xs' 
                    : 'text-on-surface/70 hover:text-primary'
                }`}
              >
                <FileText size={13} />
                بطاقة مفردة
              </button>
              <button
                type="button"
                onClick={() => { setMode('filled'); setPrintScope('all'); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                  !isBlank && printScope === 'all'
                    ? 'bg-primary text-on-primary shadow-xs' 
                    : 'text-on-surface/70 hover:text-primary'
                }`}
              >
                <Layers size={13} />
                جميع البطاقات ({items.length})
              </button>
              <button
                type="button"
                onClick={() => { setMode('blank'); setPrintScope('single'); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                  isBlank 
                    ? 'bg-amber-600 text-white shadow-xs' 
                    : 'text-on-surface/70 hover:text-amber-700'
                }`}
              >
                <Edit3 size={13} />
                استمارة فارغة (للملء اليدوي)
              </button>
              <button
                type="button"
                onClick={() => { setMode('filled'); setPrintScope('table'); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                  !isBlank && printScope === 'table'
                    ? 'bg-primary text-on-primary shadow-xs' 
                    : 'text-on-surface/70 hover:text-primary'
                }`}
              >
                <FileSpreadsheet size={13} />
                السجل كجدول
              </button>
            </div>

            {/* Primary Action Buttons */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Toggle Settings Drawer */}
              <button
                type="button"
                onClick={() => setShowSettingsDrawer(prev => !prev)}
                className={`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all border cursor-pointer ${
                  showSettingsDrawer
                    ? 'bg-primary/15 text-primary border-primary/30 shadow-xs'
                    : 'bg-surface text-on-surface/70 border-outline/10 hover:text-primary hover:bg-surface-container'
                }`}
                title="إظهار / إخفاء لوحة خيارات وتنسيق الطباعة"
              >
                <SlidersHorizontal size={14} />
                <span className="hidden sm:inline">خيارات الطباعة</span>
              </button>

              {/* Excel Export */}
              <button
                type="button"
                onClick={handleExportExcel}
                disabled={isExportingExcel}
                className="px-3 py-2 rounded-xl text-xs font-black bg-surface text-emerald-700 dark:text-emerald-400 border border-emerald-300/40 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                title="تصدير السجل إلى ملف Excel"
              >
                <FileSpreadsheet size={14} />
                <span className="hidden md:inline">تصدير Excel</span>
              </button>

              {/* HTML Standalone Printable Download */}
              <button
                type="button"
                onClick={handleDownloadHtml}
                className="px-3 py-2 rounded-xl text-xs font-black bg-surface text-primary border border-primary/25 hover:bg-primary/5 flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
                title="تنزيل ملف HTML جاهز للطباعة (A4 / A5)"
              >
                <FileText size={14} />
                <span className="hidden md:inline">تصدير HTML</span>
              </button>

              {/* PDF Download / Save Button */}
              <button
                type="button"
                onClick={handlePrint}
                disabled={isPrinting}
                className="px-3 py-2 rounded-xl text-xs font-black bg-surface text-rose-700 dark:text-rose-400 border border-rose-300/40 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                title="حفظ أو تحميل كملف PDF (عبر نافذة الطباعة الرسمية)"
              >
                <Download size={14} />
                <span className="hidden md:inline">تحميل PDF</span>
              </button>

              {/* Fullscreen Toggle */}
              <button
                type="button"
                onClick={() => setIsFullscreen(prev => !prev)}
                className="p-2 text-on-surface/60 hover:text-primary hover:bg-surface-container rounded-xl transition-colors cursor-pointer border border-outline/10"
                title={isFullscreen ? 'إنهاء ملء الشاشة' : 'ملء الشاشة'}
              >
                {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>

              {/* Main Print Button */}
              <button
                type="button"
                onClick={handlePrint}
                disabled={isPrinting}
                className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-black shadow-lg shadow-primary/25 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isPrinting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>جاري الطباعة...</span>
                  </>
                ) : (
                  <>
                    <Printer size={16} />
                    <span>طباعة الآن (Ctrl+P)</span>
                  </>
                )}
              </button>

              {/* Close Modal Button */}
              <button
                type="button"
                onClick={onClose}
                className="p-2 text-on-surface/60 hover:text-error hover:bg-error/10 rounded-xl transition-colors cursor-pointer border border-outline/10"
                title="إغلاق النافذة (Esc)"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* ══════════════════════════════════════════════════════════════════ */}
          {/* ── 2. Modal Center Area: Sidebar Settings & Live Canvas ───────── */}
          {/* ══════════════════════════════════════════════════════════════════ */}
          <div className="flex-1 flex overflow-hidden relative">

            {/* ── Left/Side Drawer: Printing Tools & Document Formatter ────── */}
            <AnimatePresence initial={false}>
              {showSettingsDrawer && (
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 320, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="bg-surface-container-low border-e border-outline/10 flex flex-col shrink-0 overflow-y-auto no-scrollbar z-10"
                >
                  <div className="p-4 space-y-5 text-right">

                    {/* Smart Print Presets */}
                    <div className="p-3 bg-surface rounded-2xl border border-outline/15 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-primary flex items-center gap-1.5">
                          <Sparkles size={13} />
                          <span>أوضاع طباعة ذكية سريعة</span>
                        </span>
                        <span className="text-[10px] font-mono font-bold text-on-surface/60 tabular-nums">
                          {printMetrics.pagesCount} ص / {printMetrics.sheetsNeeded} ورقة
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => applySmartPreset('official_a5')}
                          className="py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-primary/10 hover:text-primary border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate"
                        >
                          A5 رسمي (الوجهان)
                        </button>
                        <button
                          type="button"
                          onClick={() => applySmartPreset('eco_dual')}
                          className="py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-primary/10 hover:text-primary border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate"
                        >
                          A4 مزدوج اقتصادي
                        </button>
                        <button
                          type="button"
                          onClick={() => applySmartPreset('front_audit')}
                          className="py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-primary/10 hover:text-primary border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate"
                        >
                          مراجعة أمامية + QR شامل
                        </button>
                        <button
                          type="button"
                          onClick={() => applySmartPreset('blank_batch')}
                          className="py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-amber-500/15 hover:text-amber-800 border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate"
                        >
                          10 استمارات فارغة
                        </button>
                      </div>
                    </div>

                    {/* Optional Quick Fields for Bilingual Didactic Card */}
                    {printScope !== 'table' && (
                      <div className="p-3 bg-surface rounded-2xl border border-primary/15 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-black text-primary">
                            تخصيص حقول البطاقة (اختياري)
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const suggested = getItemCategoryBilingual(currentItem.name) || 'وسائل تعليمية / Matériel didactique';
                              setDidacticOverrides(prev => ({
                                ...prev,
                                fichier: prev.fichier || suggested,
                                section: prev.section || 'مخبر العلوم / Labo Sciences',
                                affectation: prev.affectation || currentItem.location || 'مخبر الوسائل التعليمية',
                              }));
                            }}
                            className="text-[10px] font-black text-primary hover:underline cursor-pointer whitespace-nowrap shrink-0"
                          >
                            اقتراح تلقائي
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          <input
                            type="text"
                            placeholder="الفهرس / Fichier"
                            value={didacticOverrides.fichier}
                            onChange={(e) => setDidacticOverrides(prev => ({ ...prev, fichier: e.target.value }))}
                            className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                          />
                          <input
                            type="text"
                            placeholder="الفرع / Section"
                            value={didacticOverrides.section}
                            onChange={(e) => setDidacticOverrides(prev => ({ ...prev, section: e.target.value }))}
                            className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                          />
                        </div>
                        <input
                          type="text"
                          placeholder="تاريخ الدخول / Date d'entrée"
                          value={didacticOverrides.entryDate}
                          onChange={(e) => setDidacticOverrides(prev => ({ ...prev, entryDate: e.target.value }))}
                          className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                        />
                        <input
                          type="text"
                          placeholder="الخصائص / Caractéristiques"
                          value={didacticOverrides.characteristics}
                          onChange={(e) => setDidacticOverrides(prev => ({ ...prev, characteristics: e.target.value }))}
                          className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                        />
                        <input
                          type="text"
                          placeholder="اللواحق / Accessoires Éventuels"
                          value={didacticOverrides.accessories}
                          onChange={(e) => setDidacticOverrides(prev => ({ ...prev, accessories: e.target.value }))}
                          className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                        />
                        <input
                          type="text"
                          placeholder="التخصيص / Affectation"
                          value={didacticOverrides.affectation}
                          onChange={(e) => setDidacticOverrides(prev => ({ ...prev, affectation: e.target.value }))}
                          className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                        />
                      </div>
                    )}
                    
                    {/* Item Navigation Selector (if single card) */}
                    {printScope === 'single' && !isBlank && (
                      <div className="p-3.5 bg-surface rounded-2xl border border-primary/15 shadow-xs space-y-2.5">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-black text-primary flex items-center gap-1.5">
                            <Package size={14} />
                            <span>التجهيز المحدد للمعاينة</span>
                          </label>
                          <span className="text-[10px] font-mono font-bold text-on-surface/60 bg-surface-container px-2 py-0.5 rounded-full">
                            {selectedIndex + 1} / {items.length}
                          </span>
                        </div>

                        {/* Navigation Arrows */}
                        <div className="flex items-center justify-between gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedIndex(prev => (prev > 0 ? prev - 1 : items.length - 1))}
                            className="p-1.5 rounded-xl bg-surface-container hover:bg-primary hover:text-white transition-all text-xs font-bold border border-outline/10 flex items-center gap-1 cursor-pointer"
                            title="التجهيز السابق"
                          >
                            <ChevronRight size={14} />
                            <span>السابق</span>
                          </button>

                          <div className="text-[11px] font-black text-primary truncate max-w-[150px] text-center">
                            {currentItem.name}
                          </div>

                          <button
                            type="button"
                            onClick={() => setSelectedIndex(prev => (prev < items.length - 1 ? prev + 1 : 0))}
                            className="p-1.5 rounded-xl bg-surface-container hover:bg-primary hover:text-white transition-all text-xs font-bold border border-outline/10 flex items-center gap-1 cursor-pointer"
                            title="التجهيز التالي"
                          >
                            <span>التالي</span>
                            <ChevronLeft size={14} />
                          </button>
                        </div>

                        {/* Dropdown Selector */}
                        <div className="relative pt-1">
                          <select
                            value={selectedIndex}
                            onChange={(e) => setSelectedIndex(Number(e.target.value))}
                            className="w-full px-2.5 py-1.5 rounded-xl border border-outline/15 bg-surface text-xs font-bold focus:border-primary outline-none cursor-pointer"
                          >
                            {items.map((it, idx) => (
                              <option key={it.id || idx} value={idx}>
                                {idx + 1}. {it.serialNumber} — {it.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}

                    {/* Paper Format (مقاس الورق) */}
                    {printScope !== 'table' && (
                      <div className="space-y-2">
                        <label className="text-xs font-black text-on-surface/80 flex items-center justify-between">
                          <span>1. مقاس الورق (Format):</span>
                          <span className="text-[10px] text-primary font-bold">A5 قياسي</span>
                        </label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { id: 'A5', label: 'A5 قياسي', desc: '148×210 mm' },
                            { id: 'A4', label: 'A4 كامل', desc: '210×297 mm' },
                            { id: 'A4_DUAL', label: 'A4 مزدوج', desc: 'بطاقتان/ورقة' }
                          ].map((fmt) => (
                            <button
                              key={fmt.id}
                              type="button"
                              onClick={() => setPaperFormat(fmt.id as PaperFormat)}
                              className={`p-2 rounded-xl text-center border-2 transition-all cursor-pointer ${
                                paperFormat === fmt.id
                                  ? 'border-primary bg-primary/10 text-primary shadow-xs'
                                  : 'border-outline/15 hover:border-outline/30 bg-surface text-on-surface/70'
                              }`}
                            >
                              <div className="text-xs font-black">{fmt.label}</div>
                              <div className="text-[9px] text-on-surface/50 font-mono mt-0.5">{fmt.desc}</div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Card Sides (أوجه البطاقة المراد طباعتها) */}
                    {printScope !== 'table' && (
                      <div className="space-y-2">
                        <label className="text-xs font-black text-on-surface/80 flex items-center justify-between">
                          <span>2. أوجه الطباعة (Recto / Verso):</span>
                        </label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { id: 'both', label: 'الوجهان معاً' },
                            { id: 'front', label: 'أمامي فقط' },
                            { id: 'back', label: 'خلفي فقط' }
                          ].map((side) => (
                            <button
                              key={side.id}
                              type="button"
                              onClick={() => setPrintSides(side.id as PrintSides)}
                              className={`py-2 px-1 rounded-xl text-center border-2 transition-all cursor-pointer text-xs font-black ${
                                printSides === side.id
                                  ? 'border-primary bg-primary/10 text-primary shadow-xs'
                                  : 'border-outline/15 hover:border-outline/30 bg-surface text-on-surface/70'
                              }`}
                            >
                              {side.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Copies Counter */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-on-surface/80 flex items-center justify-between">
                        <span>3. عدد النسخ للطباعة:</span>
                        <span className="text-xs font-mono font-bold text-primary">{copies} نسخة</span>
                      </label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setCopies(prev => Math.max(1, prev - 1))}
                          className="w-9 h-9 rounded-xl bg-surface border border-outline/15 flex items-center justify-center font-black text-base hover:bg-surface-container cursor-pointer"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="1"
                          max="99"
                          value={copies}
                          onChange={(e) => setCopies(Math.max(1, parseInt(e.target.value) || 1))}
                          className="flex-1 py-1.5 bg-surface text-center rounded-xl border border-outline/15 font-bold font-mono text-xs outline-none focus:border-primary"
                        />
                        <button
                          type="button"
                          onClick={() => setCopies(prev => prev + 1)}
                          className="w-9 h-9 rounded-xl bg-surface border border-outline/15 flex items-center justify-center font-black text-base hover:bg-surface-container cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Toggle Options: QR, Header, Stamp */}
                    <div className="space-y-2 pt-2 border-t border-outline/10">
                      <span className="text-xs font-black text-on-surface/80 block">
                        4. خيارات المظهر والتوثيق الرسمي:
                      </span>

                      {/* Header Toggle (Card templates only) */}
                      {printScope !== 'table' && (
                        <label className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-outline/10 cursor-pointer text-xs font-bold text-on-surface/80 hover:bg-surface-container-low transition-colors">
                          <span>إدراج الترويسة الرسمية للجمهورية</span>
                          <input
                            type="checkbox"
                            checked={includeOfficialHeader}
                            onChange={(e) => setIncludeOfficialHeader(e.target.checked)}
                            className="rounded text-primary focus:ring-primary h-4 w-4"
                          />
                        </label>
                      )}

                      {/* QR Code Toggle (Card templates only) */}
                      {printScope !== 'table' && (
                        <label className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-outline/10 cursor-pointer text-xs font-bold text-on-surface/80 hover:bg-surface-container-low transition-colors">
                          <span className="flex items-center gap-1.5">
                            <QrCode size={14} className="text-primary" />
                            <span>رمز QR في خانة ختم المؤسسة</span>
                          </span>
                          <input
                            type="checkbox"
                            checked={includeQrCode}
                            onChange={(e) => setIncludeQrCode(e.target.checked)}
                            className="rounded text-primary focus:ring-primary h-4 w-4"
                          />
                        </label>
                      )}

                      {/* Nazir Stamp toggle (Registry Table) */}
                      {printScope === 'table' && (
                        <label className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-primary/20 cursor-pointer text-xs font-bold text-primary hover:bg-primary/5 transition-colors">
                          <span>تضمين خانة الناظر (التوقيع والختم)</span>
                          <input
                            type="checkbox"
                            checked={includeSupervisorStamp}
                            onChange={(e) => setIncludeSupervisorStamp(e.target.checked)}
                            className="rounded text-primary focus:ring-primary h-4 w-4"
                          />
                        </label>
                      )}

                      {/* Financial Table Height (Bilingual Didactic Card) */}
                      {printScope !== 'table' && (
                        <div className="p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5">
                          <span className="text-[11px] font-black text-on-surface/80 block">
                            ارتفاع جدول القيد المالي (5 صفوف):
                          </span>
                          <div className="grid grid-cols-3 gap-1">
                            {[
                              { id: 'compact', label: 'منخفض' },
                              { id: 'standard', label: 'قياسي' },
                              { id: 'expanded', label: 'موسع' }
                            ].map(h => (
                              <button
                                key={h.id}
                                type="button"
                                onClick={() => setFinancialTableHeight(h.id as FinancialTableHeight)}
                                className={`py-1.5 px-1 rounded-lg text-[10.5px] font-black border transition-all cursor-pointer text-center ${
                                  financialTableHeight === h.id
                                    ? 'bg-primary text-white border-primary shadow-xs'
                                    : 'bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container'
                                }`}
                              >
                                {h.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Smart Duplex Ordering (for manual 2-sided printing) */}
                      {printScope !== 'table' && printSides === 'both' && (
                        <div className="p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5">
                          <span className="text-[11px] font-black text-on-surface/80 block">
                            ترتيب الوجهين (للطابعات الآلية أو اليدوية):
                          </span>
                          <div className="grid grid-cols-2 gap-1">
                            <button
                              type="button"
                              onClick={() => setDuplexOrder('interleaved')}
                              className={`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${
                                duplexOrder === 'interleaved'
                                  ? 'bg-primary text-white border-primary shadow-xs'
                                  : 'bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container'
                              }`}
                            >
                              متسلسل (أمام / خلف)
                            </button>
                            <button
                              type="button"
                              onClick={() => setDuplexOrder('front_then_back')}
                              className={`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${
                                duplexOrder === 'front_then_back'
                                  ? 'bg-primary text-white border-primary shadow-xs'
                                  : 'bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container'
                              }`}
                              title="يطبع جميع الأوجه الأمامية أولاً ثم الخلفية لتسهيل قلب الورق يدوياً"
                            >
                              يدوي (الأمام ثم الخلف)
                            </button>
                          </div>
                        </div>
                      )}

                      {/* QR Detail Mode + Font Scale + Footer */}
                      {printScope !== 'table' && (
                        <div className="p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2">
                          {includeQrCode && (
                            <div className="space-y-1">
                              <span className="text-[11px] font-black text-on-surface/80 block">بيانات رمز QR:</span>
                              <div className="grid grid-cols-2 gap-1">
                                <button
                                  type="button"
                                  onClick={() => setQrPayloadMode('short')}
                                  className={`py-1 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${
                                    qrPayloadMode === 'short' ? 'bg-primary text-white border-primary' : 'bg-surface border-outline/15 text-on-surface/70'
                                  }`}
                                >
                                  مختصر (الرقم + الاسم)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setQrPayloadMode('full')}
                                  className={`py-1 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${
                                    qrPayloadMode === 'full' ? 'bg-primary text-white border-primary' : 'bg-surface border-outline/15 text-on-surface/70'
                                  }`}
                                >
                                  بطاقة شاملة (الموقع + السعر)
                                </button>
                              </div>
                            </div>
                          )}

                          <div className="space-y-1">
                            <span className="text-[11px] font-black text-on-surface/80 block">حجم خط البطاقة:</span>
                            <div className="grid grid-cols-3 gap-1">
                              {[
                                { id: 'compact', label: 'مضغوط' },
                                { id: 'normal', label: 'قياسي' },
                                { id: 'large', label: 'واضح +' }
                              ].map(fs => (
                                <button
                                  key={fs.id}
                                  type="button"
                                  onClick={() => setPrintFontScale(fs.id as PrintFontScale)}
                                  className={`py-1 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${
                                    printFontScale === fs.id ? 'bg-primary text-white border-primary' : 'bg-surface border-outline/15 text-on-surface/70'
                                  }`}
                                >
                                  {fs.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          <label className="flex items-center justify-between pt-1 border-t border-outline/10 cursor-pointer text-[11px] font-bold text-on-surface/80">
                            <span>ترقيم الصفحات وتاريخ الطباعة أسفل الورقة</span>
                            <input
                              type="checkbox"
                              checked={includePageFooter}
                              onChange={(e) => setIncludePageFooter(e.target.checked)}
                              className="rounded text-primary focus:ring-primary h-4 w-4"
                            />
                          </label>
                        </div>
                      )}

                      {/* Color Mode Selector */}
                      <div className="p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5">
                        <span className="text-[11px] font-black text-on-surface/80 block">
                          نمط الألوان واستهلاك الحبر:
                        </span>
                        <div className="grid grid-cols-3 gap-1">
                          <button
                            type="button"
                            onClick={() => { setColorMode('color'); setIsEconomical(false); }}
                            className={`py-1.5 px-1.5 rounded-lg text-[10.5px] font-black border transition-all cursor-pointer text-center ${
                              colorMode === 'color'
                                ? 'bg-primary text-white border-primary shadow-xs'
                                : 'bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container'
                            }`}
                          >
                            ملون رسمي
                          </button>
                          <button
                            type="button"
                            onClick={() => { setColorMode('grayscale'); setIsEconomical(true); }}
                            className={`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${
                              colorMode === 'grayscale'
                                ? 'bg-zinc-800 text-white border-zinc-900 shadow-xs'
                                : 'bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container'
                            }`}
                            title="تدرج رمادي لتوفير الحبر مع نصوص سوداء واضحة"
                          >
                            تدرج رمادي
                          </button>
                          <button
                            type="button"
                            onClick={() => { setColorMode('bw'); setIsEconomical(true); }}
                            className={`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${
                              colorMode === 'bw'
                                ? 'bg-black text-white border-black shadow-xs'
                                : 'bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container'
                            }`}
                            title="أبيض وأسود للنسخ والتصوير"
                          >
                            أبيض وأسود
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Blank mode line style */}
                    {isBlank && (
                      <div className="space-y-2 pt-2 border-t border-outline/10">
                        <span className="text-xs font-black text-amber-800 dark:text-amber-300 block">
                          تنسيق الاستمارة الفارغة:
                        </span>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => setLineStyle('dotted')}
                            className={`py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                              lineStyle === 'dotted' ? 'bg-amber-600 text-white' : 'bg-surface border-outline/15'
                            }`}
                          >
                            أسطر منقطة (...)
                          </button>
                          <button
                            type="button"
                            onClick={() => setLineStyle('solid')}
                            className={`py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                              lineStyle === 'solid' ? 'bg-amber-600 text-white' : 'bg-surface border-outline/15'
                            }`}
                          >
                            أسطر متصلة (___)
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Official Tips Dropdown */}
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => setShowPrintTips(prev => !prev)}
                        className="w-full text-right text-[11px] font-bold text-primary hover:underline flex items-center justify-between"
                      >
                        <span className="flex items-center gap-1">
                          <Info size={13} />
                          <span>إرشادات طباعة الوجهين (Recto-Verso)</span>
                        </span>
                        <span>{showPrintTips ? '▲' : '▼'}</span>
                      </button>

                      {showPrintTips && (
                        <div className="mt-2 p-3 rounded-xl bg-primary/5 border border-primary/15 text-[10px] text-on-surface/80 leading-relaxed space-y-1">
                          <p>• <b>مقاس A5:</b> هو المقاس الرسمي المعتمد لبطاقات جرد الوسائل التعليمية بالجزائر.</p>
                          <p>• <b>الطباعة على وجهين:</b> قم بتحديد (الوجهان معاً) وضبط الطابعة على "Flip on short edge" لقلب الورقة بشكل سليم.</p>
                          <p>• <b>توفير الورق (A4 مزدوج):</b> يتيح طباعة بطاقتين مستقلتين في ورقة واحدة وقصها لاحقاً.</p>
                        </div>
                      )}
                    </div>

                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Right/Center Panel: Interactive Live Visual Canvas ──────── */}
            <div className="flex-1 bg-zinc-200/70 dark:bg-zinc-950 flex flex-col items-center justify-start overflow-y-auto p-4 md:p-6 relative">
              
              {/* Floating Top Bar: Side Toggler, Pagination & Zoom Controls */}
              <div className="w-full max-w-3xl flex flex-wrap items-center justify-between gap-3 mb-4 sticky top-0 z-20 bg-surface/90 backdrop-blur-md p-2 rounded-2xl border border-outline/15 shadow-sm">
                
                {/* Recto / Verso Selector */}
                {printScope !== 'table' && (
                  <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline/10 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setActiveSide('front')}
                      className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                        activeSide === 'front'
                          ? 'bg-primary text-white shadow-xs'
                          : 'text-on-surface/70 hover:text-primary'
                      }`}
                    >
                      الوجه الأمامي (Recto)
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSide('back')}
                      className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                        activeSide === 'back'
                          ? 'bg-primary text-white shadow-xs'
                          : 'text-on-surface/70 hover:text-primary'
                      }`}
                    >
                      الوجه الخلفي (Verso)
                    </button>
                  </div>
                )}

                {/* Card Scope Label */}
                <div className="text-xs font-bold text-on-surface/75 tabular-nums">
                  {printScope === 'table'
                    ? `معاينة السجل كجدول · ${printMetrics.pagesCount} صفحة`
                    : printScope === 'all'
                      ? `البطاقة ${selectedIndex + 1} من ${items.length} · ${printMetrics.sheetsNeeded} ورقة`
                      : isBlank
                        ? `استمارة فارغة · ${copies} نسخة`
                        : `بطاقة رقم: ${currentItem.serialNumber}`}
                </div>

                {/* Zoom Controls */}
                <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline/10">
                  <button
                    type="button"
                    onClick={() => setZoom(prev => Math.max(50, prev - 15))}
                    className="p-1 rounded-lg hover:bg-surface text-on-surface/70 hover:text-primary transition-colors cursor-pointer"
                    title="تصغير"
                  >
                    <ZoomOut size={15} />
                  </button>
                  <span className="text-[11px] font-mono font-bold px-1.5 text-on-surface/80">
                    {zoom}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoom(prev => Math.min(180, prev + 15))}
                    className="p-1 rounded-lg hover:bg-surface text-on-surface/70 hover:text-primary transition-colors cursor-pointer"
                    title="تكبير"
                  >
                    <ZoomIn size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom(100)}
                    className="p-1 rounded-lg hover:bg-surface text-on-surface/50 hover:text-primary transition-colors cursor-pointer"
                    title="إعادة ضبط 100%"
                  >
                    <RotateCcw size={13} />
                  </button>
                </div>
              </div>

              {/* ── Simulated Paper Sheet ───────────────────────────────── */}
              <div 
                className="transition-transform duration-200 origin-top my-auto shadow-2xl rounded-sm"
                style={{
                  transform: `scale(${zoom / 100})`,
                  width: simDim.w,
                  height: printScope === 'table' ? 'auto' : simDim.h,
                  minHeight: simDim.h,
                  backgroundColor: '#ffffff',
                  color: '#000000',
                  boxShadow: '0 20px 40px -15px rgba(0,0,0,0.3)',
                  border: '1px solid #d4d4d8',
                  filter: colorMode === 'grayscale' ? 'grayscale(100%)' : 'none'
                }}
              >
                {/* ── Scope A: TABLE REGISTRY VIEW ───────────────────────── */}
                {printScope === 'table' ? (
                  <div className="p-6 text-right font-sans text-black" dir="rtl">
                    {/* Header */}
                    <div className="border-b-2 border-black pb-3 mb-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4">
                      <div className="text-right">
                        <div className="font-bold text-xs">{schoolInfo.directorate}</div>
                        <div className="font-bold text-xs">{formattedSchool}</div>
                        <div className="font-bold text-[10px] text-gray-700">مخبر العلوم الفيزيائية والعلوم الطبيعية</div>
                      </div>
                      <div className="text-center">
                        <div className="font-black text-sm whitespace-nowrap">الجمهورية الجزائرية الديمقراطية الشعبية</div>
                        <div className="font-bold text-xs">وزارة التربية الوطنية</div>
                        <h2 className="text-base font-black mt-2 underline">سجل بطاقات الجرد العام للوسائل والتجهيزات</h2>
                      </div>
                      <div className="text-left font-bold text-xs">
                        <div>السنة الدراسية: {schoolInfo.academicYear || '2026/2027'}</div>
                        <div>العدد الإجمالي: {items.length}</div>
                      </div>
                    </div>

                    {/* Table */}
                    <table className="w-full border-collapse border border-black text-[9px] text-center">
                      <thead>
                        <tr className="bg-gray-100 font-bold border-b border-black">
                          <th className="border border-black p-1.5 w-8">#</th>
                          <th className="border border-black p-1.5 w-24">رقم الجرد</th>
                          <th className="border border-black p-1.5 text-right">تعيين الشيء ومواصفاته</th>
                          <th className="border border-black p-1.5 w-20">الجرد التأسيسي</th>
                          <th className="border border-black p-1.5 w-20">المراجعة العشرية</th>
                          <th className="border border-black p-1.5 w-12">الكمية</th>
                          <th className="border border-black p-1.5 w-28">الممون / المصدر</th>
                          <th className="border border-black p-1.5 w-16">الحالة</th>
                          <th className="border border-black p-1.5 w-24">ملاحظات</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.slice(0, 15).map((it, idx) => (
                          <tr key={it.id || idx} className="border-b border-black h-6">
                            <td className="border border-black p-1 font-bold">{idx + 1}</td>
                            <td className="border border-black p-1 font-mono font-bold">{it.serialNumber}</td>
                            <td className="border border-black p-1 text-right font-bold">{it.name}</td>
                            <td className="border border-black p-1">{it.foundationalInventory || '---'}</td>
                            <td className="border border-black p-1">{it.decennialReview || '---'}</td>
                            <td className="border border-black p-1 font-bold">{it.totalQuantity}</td>
                            <td className="border border-black p-1">{it.supplier || '---'}</td>
                            <td className="border border-black p-1">{it.status || 'جيدة'}</td>
                            <td className="border border-black p-1">{it.notes || '---'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {items.length > 15 && (
                      <div className="text-center text-[8px] text-gray-500 mt-2 italic">
                        (يتم طباعة كافة التجهيزات الـ {items.length} موزعة على صفحات السجل تلقائياً)
                      </div>
                    )}
                  </div>
                ) : (
                  /* ── Scope B: BILINGUAL DIDACTIC INVENTORY CARD (عربي / فرنسي) ── */
                  <div className="p-4 sm:p-5 flex flex-col h-full font-sans text-black" dir="rtl" style={{ height: simDim.h }}>
                    {activeSide === 'front' ? (
                      <div className="flex-1 min-h-0 flex flex-col gap-1.5">
                        <div className="flex-1 min-h-0 flex flex-col">
                          {includeOfficialHeader && (
                            <div className="border-b-2 border-[#2b3d22] pb-1 mb-1.5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 text-[6.6pt] font-bold shrink-0">
                              <div className="text-right truncate">{formattedSchool}</div>
                              <div className="text-center font-black text-[#2b3d22] whitespace-nowrap">مخبر العلوم الفيزيائية والعلوم الطبيعية</div>
                              <div className="text-left truncate"> 2.6.2 </div>
                            </div>
                          )}

                          <div className="border border-black bg-[#f4f6f2] px-2.5 py-1 mb-1.5 flex items-center justify-between shrink-0">
                            <div className="text-[9.5pt] font-black">بطاقة جرد الوسائل التعليمية</div>
                            <div className="text-[7.5pt] font-extrabold tracking-wide text-gray-800" dir="ltr">FICHE D'INVENTAIRE</div>
                          </div>

                          {/* أ. الترويسة العلوية — En-tête supérieur */}
                          <div className={`border border-black px-2.5 mb-1.5 text-[7.5pt] font-bold bg-white shrink-0 ${paperFormat === 'A4' ? 'py-2.5 space-y-2' : 'py-2 space-y-1.5'}`}>
                            <div className="flex items-baseline gap-2">
                              <span className="whitespace-nowrap font-extrabold">الجرد التأسيسي لسنة / Inventaire Constitutif de :</span>
                              <span className={`flex-1 border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-600 text-center font-mono font-black`}>
                                {isBlank ? '' : (currentItem.foundationalInventory || '')}
                              </span>
                            </div>
                            <div className="flex items-baseline gap-2">
                              <span className="whitespace-nowrap font-extrabold">المراجعة العشرية لسنة / Réception Décennale :</span>
                              <span className={`flex-1 border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-600 text-center font-mono font-black`}>
                                {isBlank ? '' : (currentItem.decennialReview || '')}
                              </span>
                            </div>
                          </div>

                          {/* ب. شريط الترقيم والختم — Identification et Cachet */}
                          <div className="grid grid-cols-4 border border-black text-center mb-1.5 divide-x divide-x-reverse divide-black shrink-0">
                            <div>
                              <div className="bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold leading-tight">
                                <div>الفهرس</div>
                                <div className="text-[5.8pt] font-bold text-gray-700" dir="ltr">Fichier</div>
                              </div>
                              <div className={`${paperFormat === 'A4' ? 'min-h-[68px]' : 'min-h-[48px]'} flex items-center justify-center p-1.5 text-[7.5pt] font-black`}>
                                {isBlank ? <span className="text-gray-400">............</span> : (didacticOverrides.fichier.trim() || currentItem.fichier || 'وسائل تعليمية / Matériel didactique')}
                              </div>
                            </div>
                            <div>
                              <div className="bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold leading-tight">
                                <div>الفرع</div>
                                <div className="text-[5.8pt] font-bold text-gray-700" dir="ltr">Section</div>
                              </div>
                              <div className={`${paperFormat === 'A4' ? 'min-h-[68px]' : 'min-h-[48px]'} flex items-center justify-center p-1.5 text-[7.5pt] font-black`}>
                                {isBlank ? <span className="text-gray-400">............</span> : (didacticOverrides.section.trim() || currentItem.section || 'مخبر العلوم / Labo Sciences')}
                              </div>
                            </div>
                            <div>
                              <div className="bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold leading-tight">
                                <div>رقم الجرد</div>
                                <div className="text-[5.8pt] font-bold text-gray-700" dir="ltr">N° d'inventaire</div>
                              </div>
                              <div className={`${paperFormat === 'A4' ? 'min-h-[68px]' : 'min-h-[48px]'} flex items-center justify-center p-1.5 text-[9.5pt] font-black font-mono tabular-nums`}>
                                {isBlank ? <span className="text-gray-400">............</span> : currentItem.serialNumber}
                              </div>
                            </div>
                            <div>
                              <div className="bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold leading-tight">
                                <div>ختم المؤسسة</div>
                                <div className="text-[5.8pt] font-bold text-gray-700" dir="ltr">Cachet de l'établissement</div>
                              </div>
                              <div className={`${paperFormat === 'A4' ? 'min-h-[68px]' : 'min-h-[48px]'} flex items-center justify-center p-1.5`}>
                                {includeQrCode && !isBlank ? (
                                  <QRCodeSVG
                                    value={`DZ-EDU-DIDACTIC:${currentItem.serialNumber}:${currentItem.name}`}
                                    size={paperFormat === 'A4' ? 42 : 34}
                                    level="M"
                                  />
                                ) : (
                                  <span className="text-[6pt] text-gray-400">الختم الرسمي / Cachet</span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* ج. التعيين — DÉSIGNATION */}
                          <div className="border border-black mb-1.5 bg-white flex-[0.9] min-h-0 flex flex-col">
                            <div className="bg-[#eef1ec] border-b border-black px-2 py-1 flex items-center justify-between text-[7pt] font-black shrink-0">
                              <span>التعيين / DÉSIGNATION</span>
                              <span className="text-[6pt] font-bold text-gray-700">(أحرف طباعية كبيرة / Lettres Capitales d'Imprimerie)</span>
                            </div>
                            <div className={`p-2.5 flex-1 ${paperFormat === 'A4' ? 'min-h-[80px]' : 'min-h-[54px]'} flex flex-col justify-center`}>
                              {!isBlank ? (
                                <div className="text-[9.5pt] font-black uppercase tracking-wide">{currentItem.name}</div>
                              ) : (
                                <div className="space-y-3 pt-1">
                                  <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-3`} />
                                  <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-3`} />
                                  <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-3`} />
                                </div>
                              )}
                            </div>
                          </div>

                          {/* د. الخصائص — CARACTÉRISTIQUES */}
                          <div className="border border-black mb-1.5 bg-white flex-[1.3] min-h-0 flex flex-col">
                            <div className="bg-[#eef1ec] border-b border-black px-2 py-1 flex items-center justify-between text-[7pt] font-black shrink-0">
                              <span>الخصائص / CARACTÉRISTIQUES</span>
                              <span className="text-[6pt] font-bold text-gray-700">Spécifications techniques</span>
                            </div>
                            <div className={`p-2.5 flex-1 ${paperFormat === 'A4' ? 'min-h-[104px]' : 'min-h-[68px]'} flex flex-col justify-center`}>
                              {!isBlank && (didacticOverrides.characteristics.trim() || currentItem.characteristics || currentItem.notes) ? (
                                <div className="text-[7.5pt] font-semibold leading-relaxed">
                                  {didacticOverrides.characteristics.trim() || currentItem.characteristics || currentItem.notes}
                                </div>
                              ) : (
                                <div className="space-y-3 pt-1">
                                  <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-3`} />
                                  <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-3`} />
                                  <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-3`} />
                                  {paperFormat === 'A4' && <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-3`} />}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* هـ. اللواحق وتاريخ الدخول — Accessoires Éventuels & Date d'entrée */}
                          <div className="grid grid-cols-12 border border-black bg-white flex-[0.95] min-h-0">
                            <div className="col-span-4 border-l border-black flex flex-col min-h-0">
                              <div className="bg-[#eef1ec] border-b border-black py-1 px-1.5 text-center text-[6.5pt] font-extrabold leading-tight shrink-0">
                                <div>تاريخ الدخول</div>
                                <div className="text-[5.8pt] font-bold text-gray-700" dir="ltr">Date d'entrée</div>
                              </div>
                              <div className={`flex-1 flex items-center justify-center p-2.5 font-mono font-bold text-[7.5pt] ${paperFormat === 'A4' ? 'min-h-[78px]' : 'min-h-[54px]'}`}>
                                {!isBlank && (didacticOverrides.entryDate.trim() || currentItem.entryDate || currentItem.foundationalInventory)
                                  ? (didacticOverrides.entryDate.trim() || currentItem.entryDate || currentItem.foundationalInventory)
                                  : <div className={`w-full border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-3`} />}
                              </div>
                            </div>
                            <div className="col-span-8 flex flex-col min-h-0">
                              <div className="bg-[#eef1ec] border-b border-black py-1 px-1.5 text-center text-[6.5pt] font-extrabold leading-tight shrink-0">
                                <div>اللواحق</div>
                                <div className="text-[5.8pt] font-bold text-gray-700" dir="ltr">Accessoires Éventuels</div>
                              </div>
                              <div className={`p-2.5 flex-1 ${paperFormat === 'A4' ? 'min-h-[78px]' : 'min-h-[54px]'} flex flex-col justify-center`}>
                                {!isBlank && (didacticOverrides.accessories.trim() || currentItem.accessories) ? (
                                  <div className="text-[7.5pt] font-semibold leading-relaxed">
                                    {didacticOverrides.accessories.trim() || currentItem.accessories}
                                  </div>
                                ) : (
                                  <div className="space-y-3 pt-1">
                                    <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-3`} />
                                    <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-3`} />
                                    <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-3`} />
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* و. جدول القيد المالي والتخصيص — Suivi Financier et Affectation (5 rows, compact height) */}
                        <div className="shrink-0">
                          <table className="w-full border-collapse border border-black text-[6.5pt] text-center table-fixed">
                            <thead>
                              <tr className="bg-[#eef1ec] font-extrabold border-b border-black">
                                <th className="border border-black p-1 w-[15%]">
                                  <div>تاريخ الدخول</div>
                                  <div className="text-[5.5pt] font-bold text-gray-700" dir="ltr">Date d'entrée</div>
                                </th>
                                <th className="border border-black p-1 w-[9%]">
                                  <div>الكمية</div>
                                  <div className="text-[5.5pt] font-bold text-gray-700" dir="ltr">Qté</div>
                                </th>
                                <th className="border border-black p-1 w-[15%]">
                                  <div>سعر الوحدة</div>
                                  <div className="text-[5.5pt] font-bold text-gray-700" dir="ltr">Prix Unitaire (P.U.)</div>
                                </th>
                                <th className="border border-black p-1 w-[16%]">
                                  <div>المبلغ</div>
                                  <div className="text-[5.5pt] font-bold text-gray-700" dir="ltr">Montant</div>
                                </th>
                                <th className="border border-black p-1 w-[23%]">
                                  <div>الممون</div>
                                  <div className="text-[5.5pt] font-bold text-gray-700" dir="ltr">Fournisseur</div>
                                </th>
                                <th className="border border-black p-1 w-[22%]">
                                  <div>التخصيص</div>
                                  <div className="text-[5.5pt] font-bold text-gray-700" dir="ltr">Affectation</div>
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {(() => {
                                const rowHeightClass =
                                  financialTableHeight === 'expanded'
                                    ? (paperFormat === 'A4' ? 'h-[52px]' : 'h-[38px]')
                                    : financialTableHeight === 'standard'
                                      ? (paperFormat === 'A4' ? 'h-[40px]' : 'h-[30px]')
                                      : (paperFormat === 'A4' ? 'h-[30px]' : 'h-[23px]');
                                return (
                                  <>
                                    {!isBlank && (
                                      <tr className={`${rowHeightClass} border-b border-black font-bold tabular-nums leading-tight`}>
                                        <td className="border border-black px-1 py-0.5 align-middle">{didacticOverrides.entryDate.trim() || currentItem.entryDate || currentItem.foundationalInventory || '—'}</td>
                                        <td className="border border-black px-1 py-0.5 align-middle font-black">{currentItem.totalQuantity}</td>
                                        <td className="border border-black px-1 py-0.5 align-middle" dir="ltr">
                                          {(() => {
                                            const rawP = String(currentItem.price || '').trim();
                                            const cleanP = rawP ? (rawP.includes('دج') ? rawP.replace(/دج/g, '').trim() : rawP) : '';
                                            return cleanP ? `${cleanP} دج` : '—';
                                          })()}
                                        </td>
                                        <td className="border border-black px-1 py-0.5 align-middle font-black" dir="ltr">
                                          {(() => {
                                            const rawP = String(currentItem.price || '').trim();
                                            const cleanP = rawP ? (rawP.includes('دج') ? rawP.replace(/دج/g, '').trim() : rawP) : '';
                                            const n = cleanP ? Number(cleanP.replace(/[^\d.]/g, '')) : NaN;
                                            return !Number.isNaN(n) && n > 0 && currentItem.totalQuantity > 0
                                              ? `${Math.round(n * currentItem.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} دج`
                                              : '—';
                                          })()}
                                        </td>
                                        <td className="border border-black px-1 py-0.5 align-middle truncate">{currentItem.supplier || '—'}</td>
                                        <td className="border border-black px-1 py-0.5 align-middle truncate">{didacticOverrides.affectation.trim() || currentItem.affectation || currentItem.location || 'مخبر الوسائل التعليمية'}</td>
                                      </tr>
                                    )}
                                    {[...Array(isBlank ? 5 : 4)].map((_, idx) => (
                                      <tr key={idx} className={`${rowHeightClass} border-b border-black`}>
                                        <td className="border border-black px-1 py-0.5">&nbsp;</td>
                                        <td className="border border-black px-1 py-0.5">&nbsp;</td>
                                        <td className="border border-black px-1 py-0.5">&nbsp;</td>
                                        <td className="border border-black px-1 py-0.5">&nbsp;</td>
                                        <td className="border border-black px-1 py-0.5">&nbsp;</td>
                                        <td className="border border-black px-1 py-0.5">&nbsp;</td>
                                      </tr>
                                    ))}
                                  </>
                                );
                              })()}
                            </tbody>
                          </table>
                        </div>

                        {includePageFooter && (
                          <div className="border-t border-dotted border-gray-400 pt-1 flex items-center justify-between text-[6pt] text-gray-600 tabular-nums shrink-0">
                            <span>{schoolInfo.schoolName} · {schoolInfo.academicYear || '2026/2027'}</span>
                            <span>الوجه الأمامي · صفحة 1 من {printMetrics.pagesCount}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      /* ── BILINGUAL CARD BACK ── */
                      <div className="flex-1 min-h-0 flex flex-col gap-1.5">
                        <div className="border border-black bg-[#f4f6f2] px-2.5 py-1 flex items-center justify-between shrink-0">
                          <div className="text-[9.5pt] font-black">
                            بطاقة جرد الوسائل التعليمية
                            {!isBlank && <span className="font-mono text-[8pt] ms-1.5">({currentItem.serialNumber})</span>}
                          </div>
                          <div className="text-[7.5pt] font-extrabold tracking-wide text-gray-800" dir="ltr">FICHE D'INVENTAIRE</div>
                        </div>

                        <div className="flex-1 min-h-0 flex flex-col gap-1.5">
                          {/* أ. التكفل المستمر — Prise en charge continue */}
                          <div className="flex-[1.15] min-h-0 flex flex-col">
                            <div className="bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex items-center justify-between text-[7pt] font-black shrink-0">
                              <span>أ. التكفل المستمر</span>
                              <span dir="ltr">Prise en charge continue</span>
                            </div>
                            <table className="w-full h-full flex-1 border-collapse border border-black text-[6.5pt] text-center table-fixed">
                              <thead>
                                <tr className="bg-[#eef1ec] font-extrabold border-b border-black h-6">
                                  <th className="border border-black p-1 w-[22%]">التاريخ<span className="block text-[5.5pt] font-bold text-gray-700" dir="ltr">Date</span></th>
                                  <th className="border border-black p-1 w-[50%]">اسم الموظف المسؤول<span className="block text-[5.5pt] font-bold text-gray-700" dir="ltr">Nom de l'agent responsable</span></th>
                                  <th className="border border-black p-1 w-[28%]">الإمضاء<span className="block text-[5.5pt] font-bold text-gray-700" dir="ltr">Signature</span></th>
                                </tr>
                              </thead>
                              <tbody>
                                {[...Array(paperFormat === 'A4' ? 10 : 7)].map((_, idx) => (
                                  <tr key={idx} className="border-b border-black">
                                    <td className="border border-black" /><td className="border border-black" /><td className="border border-black" />
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          {/* ب. تغيير التعيين — Changement d'affectation */}
                          <div className="flex-1 min-h-0 flex flex-col">
                            <div className="bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex items-center justify-between text-[7pt] font-black shrink-0">
                              <span>ب. تغيير التعيين</span>
                              <span dir="ltr">Changement d'affectation</span>
                            </div>
                            <table className="w-full h-full flex-1 border-collapse border border-black text-[6.5pt] text-center table-fixed">
                              <thead>
                                <tr className="bg-[#eef1ec] font-extrabold border-b border-black">
                                  <th rowSpan={2} className="border border-black p-1 w-[15%]">تاريخ القرار<span className="block text-[5.5pt] font-bold text-gray-700" dir="ltr">Date de décision</span></th>
                                  <th rowSpan={2} className="border border-black p-1 w-[8%]">الكمية<span className="block text-[5.5pt] font-bold text-gray-700" dir="ltr">Qté</span></th>
                                  <th colSpan={2} className="border border-black p-0.5 w-[32%]">الإمضاء<span className="block text-[5.5pt] font-bold text-gray-700" dir="ltr">Signature</span></th>
                                  <th rowSpan={2} className="border border-black p-1 w-[18%]">رقم الجرد<span className="block text-[5.5pt] font-bold text-gray-700" dir="ltr">N° d'inventaire</span></th>
                                  <th rowSpan={2} className="border border-black p-1 w-[27%]">التعيين الجديد<span className="block text-[5.5pt] font-bold text-gray-700" dir="ltr">Nouvelle affectation</span></th>
                                </tr>
                                <tr className="bg-[#eef1ec] font-extrabold border-b border-black">
                                  <th className="border border-black p-0.5 w-[16%]">المقتصد<span className="block text-[5.5pt] font-bold text-gray-700" dir="ltr">Économe</span></th>
                                  <th className="border border-black p-0.5 w-[16%]">العون المسؤول<span className="block text-[5.5pt] font-bold text-gray-700" dir="ltr">Agent responsable</span></th>
                                </tr>
                              </thead>
                              <tbody>
                                {[...Array(paperFormat === 'A4' ? 8 : 6)].map((_, idx) => (
                                  <tr key={idx} className="border-b border-black">
                                    <td className="border border-black" /><td className="border border-black" /><td className="border border-black" /><td className="border border-black" /><td className="border border-black" /><td className="border border-black" />
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          {/* ج. الإتلاف — Réforme / Mise au rebut */}
                          <div className="flex-1 min-h-0 flex flex-col">
                            <div className="bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex items-center justify-between text-[7pt] font-black shrink-0">
                              <span>ج. الإتلاف</span>
                              <span dir="ltr">Réforme / Mise au rebut</span>
                            </div>
                            <table className="w-full h-full flex-1 border-collapse border border-black text-[6.5pt] text-center table-fixed">
                              <thead>
                                <tr className="bg-[#eef1ec] font-extrabold border-b border-black">
                                  <th rowSpan={2} className="border border-black p-1 w-[15%]">تاريخ القرار<span className="block text-[5.5pt] font-bold text-gray-700" dir="ltr">Date de décision</span></th>
                                  <th rowSpan={2} className="border border-black p-1 w-[8%]">الكمية<span className="block text-[5.5pt] font-bold text-gray-700" dir="ltr">Qté</span></th>
                                  <th colSpan={2} className="border border-black p-0.5 w-[32%]">الإمضاء<span className="block text-[5.5pt] font-bold text-gray-700" dir="ltr">Signature</span></th>
                                  <th rowSpan={2} className="border border-black p-1 w-[18%]">رقم الجرد<span className="block text-[5.5pt] font-bold text-gray-700" dir="ltr">N° d'inventaire</span></th>
                                  <th rowSpan={2} className="border border-black p-1 w-[27%]">ملاحظة (التعيين)<span className="block text-[5.5pt] font-bold text-gray-700" dir="ltr">Observation (Affectation)</span></th>
                                </tr>
                                <tr className="bg-[#eef1ec] font-extrabold border-b border-black">
                                  <th className="border border-black p-0.5 w-[16%]">المقتصد<span className="block text-[5.5pt] font-bold text-gray-700" dir="ltr">Économe</span></th>
                                  <th className="border border-black p-0.5 w-[16%]">العون المسؤول<span className="block text-[5.5pt] font-bold text-gray-700" dir="ltr">Agent responsable</span></th>
                                </tr>
                              </thead>
                              <tbody>
                                {[...Array(paperFormat === 'A4' ? 8 : 6)].map((_, idx) => (
                                  <tr key={idx} className="border-b border-black">
                                    <td className="border border-black" /><td className="border border-black" /><td className="border border-black" /><td className="border border-black" /><td className="border border-black" /><td className="border border-black" />
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        <div className="text-[6pt] text-gray-600 border-t border-black pt-1 text-center shrink-0">
                          بطاقة جرد فردية مزدوجة اللغة (عربي / فرنسي) — Fiche d'inventaire bilingue du matériel didactique
                        </div>
                      </div>
                    )}
                    {includePageFooter && (
                      <div className="border-t border-dotted border-gray-400 pt-1 mt-1 flex items-center justify-between text-[6pt] text-gray-600 tabular-nums shrink-0">
                        <span>{schoolInfo.schoolName} · {schoolInfo.academicYear || '2026/2027'}</span>
                        <span>{activeSide === 'front' ? 'الوجه الأمامي' : 'الوجه الخلفي'} · صفحة {activeSide === 'front' ? 1 : 2} من {printMetrics.pagesCount}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* ══════════════════════════════════════════════════════════════════ */}
          {/* ── 3. Modal Footer Bar ───────────────────────────────────────── */}
          {/* ══════════════════════════════════════════════════════════════════ */}
          <div className="px-5 py-3 bg-surface-container-low border-t border-outline/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="text-xs font-bold text-on-surface/70 flex items-center gap-2">
              <span className="p-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                <Check size={14} />
              </span>
              <span>
                النموذج جاهز للطباعة بالتنسيق المعتمد (
                {paperFormat} • {printSides === 'both' ? 'الوجهان معاً' : printSides === 'front' ? 'وجه أمامي' : 'وجه خلفي'} • {
                  printScope === 'table' ? 'السجل كجدول' : printScope === 'all' ? `جميع البطاقات (${items.length})` : 'بطاقة مفردة'
                }
                )
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-surface text-on-surface/70 hover:text-on-surface hover:bg-surface-container rounded-xl text-xs font-bold transition-all border border-outline/10 cursor-pointer"
              >
                إغلاق
              </button>
              <button
                type="button"
                onClick={handlePrint}
                disabled={isPrinting}
                className="px-7 py-2.5 bg-primary hover:bg-primary-container text-white rounded-xl font-black text-xs shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isPrinting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>جاري الطباعة...</span>
                  </>
                ) : (
                  <>
                    <Printer size={15} />
                    <span>طباعة البطاقات الآن</span>
                  </>
                )}
              </button>
            </div>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
}
