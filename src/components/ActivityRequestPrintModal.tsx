import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Printer,
  Download,
  FileDown,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  FileText,
  Edit3,
  Maximize2,
  Minimize2,
  Layers,
  Droplet,
  Info,
  Check,
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft,
  ExternalLink,
  Palette,
  Type,
  LayoutGrid,
  ShieldCheck,
  Eye,
} from 'lucide-react';
import { PDFService } from '../services/pdfService';
import { PrintService } from '../services/printService';
import { useSchool } from '../context/SchoolContext';
import { formatSchoolWithCommune, resolveActiveLabRank } from '../lib/utils';
import {
  ActivityRequestPrintSettings,
  BorderStyleOption,
  ColorModeOption,
  DEFAULT_ACTIVITY_PRINT_SETTINGS,
  FontFamilyOption,
  FontSizeScaleOption,
  HeaderBannerStyleOption,
  MarginOption,
  PageOrientation,
  PagesPerSheet,
  PaperSize,
  TableDensityOption,
  TablesLayoutOption,
  getActivityMarginMm,
  getActivityPaperDimensions,
  loadActivityPrintSettings,
  resolveEffectiveTablesLayout,
  resolveSummaryCardColumns,
  saveActivityPrintSettings,
} from '../utils/activityRequestPrintUtils';

export type {
  PaperSize,
  PageOrientation,
  PagesPerSheet,
  MarginOption,
  FontFamilyOption,
  ColorModeOption,
  TableDensityOption,
  BorderStyleOption,
  FontSizeScaleOption,
  TablesLayoutOption,
  HeaderBannerStyleOption,
};

export interface ActivityRequestData {
  orderNum: string;
  teacherName: string;
  requestDate: string;
  requestTime: string;
  executionDate: string;
  timing: string;
  className: string;
  activityType: string;
  lab: string;
  activityTitle: string;
  jobTitle?: string;
  equipItems: Array<{ id?: string; name: string; quantity: number | string; notes?: string }>;
  chemItems: Array<{ id?: string; name: string; quantity: string; formula?: string; notes?: string }>;
  signDate?: string;
  schoolInfo?: {
    country?: string;
    ministry?: string;
    directorate?: string;
    school?: string;
    commune?: string;
    laboratory?: string;
    academicYear?: string;
  };
}

interface ActivityRequestPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ActivityRequestData;
  initialMode?: 'filled' | 'blank';
}

const PAPER_SIZE_OPTIONS: Array<{ id: PaperSize; label: string; dims: string }> = [
  { id: 'a4', label: 'A4', dims: '210×297' },
  { id: 'a5', label: 'A5', dims: '148×210' },
  { id: 'b5', label: 'B5', dims: '176×250' },
  { id: 'a3', label: 'A3', dims: '297×420' },
  { id: 'letter', label: 'Letter', dims: '216×279' },
  { id: 'legal', label: 'Legal', dims: '216×356' },
];

export default function ActivityRequestPrintModal({
  isOpen,
  onClose,
  data,
  initialMode = 'filled',
}: ActivityRequestPrintModalProps) {
  const [mode, setMode] = useState<'filled' | 'blank'>(initialMode);
  const [zoom, setZoom] = useState<number>(100);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showSettingsDrawer, setShowSettingsDrawer] = useState<boolean>(true);
  const [showPrintTips, setShowPrintTips] = useState<boolean>(false);

  const [prefs, setPrefs] = useState<ActivityRequestPrintSettings>(() => loadActivityPrintSettings());

  const updatePref = useCallback(
    <K extends keyof ActivityRequestPrintSettings>(key: K, value: ActivityRequestPrintSettings[K]) => {
      setPrefs((prev) => {
        const next = { ...prev, [key]: value };
        saveActivityPrintSettings(next);
        return next;
      });
    },
    []
  );

  const handleResetPrefs = useCallback(() => {
    const fresh = { ...DEFAULT_ACTIVITY_PRINT_SETTINGS };
    setPrefs(fresh);
    saveActivityPrintSettings(fresh);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
    }
  }, [isOpen, initialMode]);

  const {
    paperSize,
    orientation,
    pagesPerSheet,
    margins,
    scale,
    fontFamily,
    fontSizeScale,
    colorMode,
    tableDensity,
    borderStyle,
    tablesLayout,
    headerBannerStyle,
    showHeader,
    showInstitution,
    showSummaryCards,
    showEquipTable,
    showChemTable,
    includeStampBox,
    includeTeacherSig,
    includeWatermark,
    showFormulasHighlight,
    showImportantNote,
    prepNoticeHours,
    showSignDateLine,
    showCutLine,
    reserveStampSpace,
    showPageFooter,
    stripedRows,
    backgroundGraphics,
    isEconomical,
    copies,
    lineStyle,
    blankRowsCount,
  } = prefs;

  const isBlank = mode === 'blank';

  const schoolInfo = {
    country: data.schoolInfo?.country || 'الجمهورية الجزائرية الديمقراطية الشعبية',
    ministry: data.schoolInfo?.ministry || 'وزارة التربية الوطنية',
    directorate: data.schoolInfo?.directorate || 'مديرية التربية لولاية أم البواقي',
    school: data.schoolInfo?.school || 'متوسطة قطاف الطاهر - عين كرشة',
    commune: data.schoolInfo?.commune || 'عين كرشة',
    laboratory: data.lab || data.schoolInfo?.laboratory || 'مخبر العلوم الفيزيائية و العلوم الطبيعية',
    academicYear: data.schoolInfo?.academicYear || '2026 / 2027',
    date: data.requestDate || new Date().toISOString().split('T')[0],
  };

  const { jobTitle: settingsJobTitle } = useSchool();
  const formattedSchool = formatSchoolWithCommune(schoolInfo.school, schoolInfo.commune);
  const labOfficerTitle = resolveActiveLabRank(data.jobTitle, settingsJobTitle);

  const docTitle = 'طلب تحضير نشاط تجريبي / تطبيقي';
  const docSubtitle = isBlank
    ? 'المخبر المخصص: .................................... — عنوان النشاط التطبيقي: ....................................................................'
    : `المخبر المخصص: ${schoolInfo.laboratory} — عنوان النشاط التطبيقي: ${data.activityTitle || 'نشاط مخبري'}`;

  const summaryCards = isBlank
    ? [
        { label: 'الرقم', value: '...............' },
        { label: 'الأستاذ/ة المادة', value: '....................' },
        { label: 'القسم', value: '.........' },
        { label: 'توقيت الحصة', value: '...... : ......' },
        { label: 'تاريخ الطلب', value: '..... / ..... / 2026' },
        { label: 'ساعة الطلب', value: '...... : ......' },
        { label: 'تاريخ الإجراء', value: '..... / ..... / 2026' },
        { label: 'نوع النشاط', value: 'عملي / محاكاة' },
      ]
    : [
        { label: 'الرقم', value: data.orderNum || '---' },
        { label: 'الأستاذ/ة المادة', value: data.teacherName || '---' },
        { label: 'القسم', value: data.className || '---' },
        { label: 'توقيت الحصة', value: data.timing || '---' },
        { label: 'تاريخ الطلب', value: data.requestDate || '---' },
        { label: 'ساعة الطلب', value: data.requestTime || '---' },
        { label: 'تاريخ الإجراء', value: data.executionDate || data.requestDate || '---' },
        { label: 'نوع النشاط', value: data.activityType || 'عملي' },
      ];

  const validEquip = data.equipItems?.filter((e) => e.name?.trim()) || [];
  const validChem = data.chemItems?.filter((c) => c.name?.trim()) || [];

  const buildHtmlPayload = useCallback(
    (standaloneToolbar: boolean) => ({
      ...data,
      schoolInfo,
      jobTitle: labOfficerTitle,
      isBlank,
      ...prefs,
      colorMode: isEconomical ? ('bw' as ColorModeOption) : colorMode,
      backgroundGraphics: backgroundGraphics && !isEconomical && colorMode === 'color',
      standaloneToolbar,
    }),
    [data, schoolInfo, labOfficerTitle, isBlank, prefs, isEconomical, colorMode, backgroundGraphics]
  );

  const handlePrint = useCallback(async () => {
    setIsPrinting(true);
    try {
      const html = PDFService.generateActivityRequestHtml(buildHtmlPayload(false));
      await PrintService.printHtml(html, { title: docTitle });
    } catch (e) {
      console.error('Print error:', e);
    } finally {
      setIsPrinting(false);
    }
  }, [buildHtmlPayload, docTitle]);

  const handleOpenSeparateTab = useCallback(async () => {
    try {
      const html = PDFService.generateActivityRequestHtml(buildHtmlPayload(true));
      await PrintService.printInNewTab(html, {
        title: `طلب_تحضير_نشاط_${data.orderNum ? data.orderNum.replace(/\//g, '_') : 'مخبري'}${isBlank ? '_فارغ' : ''}`,
        autoPrint: false,
      });
    } catch (e) {
      console.error('Error opening separate tab:', e);
    }
  }, [buildHtmlPayload, data.orderNum, isBlank]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        handlePrint();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handlePrint]);

  const handleDownloadPDF = async () => {
    setIsDownloadingPdf(true);
    try {
      await PDFService.generateActivityRequestPDF({
        ...data,
        schoolInfo,
        jobTitle: labOfficerTitle,
        isBlank,
        paperSize,
        orientation,
        save: true,
      });
    } catch (e) {
      console.error('PDF error:', e);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleDownloadWord = () => {
    PDFService.generateActivityRequestWord(buildHtmlPayload(false));
  };

  if (!isOpen) return null;

  const paperDim = getActivityPaperDimensions(paperSize, orientation);
  const marginMm = getActivityMarginMm(margins, paperSize);
  const effectiveTablesLayout = resolveEffectiveTablesLayout(
    tablesLayout,
    paperSize,
    orientation,
    pagesPerSheet,
    showEquipTable,
    showChemTable
  );
  const summaryCols = resolveSummaryCardColumns(paperSize, orientation, pagesPerSheet);

  const getSelectedFontFamily = () => {
    switch (fontFamily) {
      case 'cairo':
        return "'Cairo', 'Segoe UI', Tahoma, sans-serif";
      case 'tajawal':
        return "'Tajawal', 'Cairo', sans-serif";
      case 'system':
        return 'system-ui, -apple-system, sans-serif';
      case 'amiri':
      default:
        return "'Amiri', 'Traditional Arabic', serif";
    }
  };

  const isBwMode = colorMode === 'bw' || isEconomical;
  const isGrayMode = colorMode === 'grayscale';
  const effectiveBackgroundGraphics = backgroundGraphics && !isBwMode;

  const baseScaleFactor =
    (fontSizeScale === 'compact' ? 0.94 : fontSizeScale === 'large' ? 1.05 : 1) *
    (pagesPerSheet === 4 ? 0.72 : pagesPerSheet === 2 ? 0.84 : paperDim.isCompactPaper ? 0.86 : 1);

  const fs = (px: number) => `${(px * baseScaleFactor).toFixed(2)}px`;

  const getBorderColorClass = () => {
    if (isBwMode) return 'border-black';
    if (isGrayMode) return 'border-zinc-500';
    return effectiveBackgroundGraphics ? 'border-[#c8d2c3]' : 'border-zinc-400';
  };

  const getBorderWidthClass = () => {
    if (borderStyle === 'prominent') return 'border-2';
    if (borderStyle === 'thin') return 'border';
    return 'border-[1.5px]';
  };

  const getHeaderBgColor = () => {
    if (isBwMode) return 'bg-white text-black border-b border-black';
    if (isGrayMode) return 'bg-zinc-800 text-white border-b border-zinc-800';
    return effectiveBackgroundGraphics ? 'bg-[#2b3d22] text-white border-b border-[#2b3d22]' : 'bg-zinc-800 text-white border-b border-zinc-800';
  };

  const getCellPaddingStyle = (): React.CSSProperties => ({
    padding:
      tableDensity === 'compact'
        ? paperDim.isCompactPaper || pagesPerSheet > 1
          ? '1.5px 3px'
          : '2px 4px'
        : tableDensity === 'spacious'
        ? paperDim.isCompactPaper || pagesPerSheet > 1
          ? '4px 6px'
          : '7px 8px'
        : paperDim.isCompactPaper || pagesPerSheet > 1
        ? '2.5px 4px'
        : '4px 6px',
  });

  const renderDocumentContent = (miniBadge?: string, sheetIndex = 1, totalSheets = 1) => (
    <div
      style={{ fontFamily: getSelectedFontFamily() }}
      className="w-full flex-1 flex flex-col justify-between select-text text-right"
    >
      {/* Upper Content */}
      <div>
        {miniBadge && (
          <div className="flex justify-between items-center mb-1 text-zinc-500 font-sans" style={{ fontSize: fs(9) }}>
            <span className="bg-zinc-100 border border-zinc-300 px-1.5 py-0.5 rounded font-bold">{miniBadge}</span>
            <span>استمارة نشاط تجريبي</span>
          </div>
        )}

        {/* Header: Republic + Ministry */}
        {showHeader && (
          <div className="text-center mb-1">
            <div
              className={`font-black tracking-wide leading-snug ${isBwMode ? 'text-black' : isGrayMode ? 'text-zinc-900' : 'text-[#1e2819]'}`}
              style={{ fontSize: fs(13.5) }}
            >
              {schoolInfo.country}
            </div>
            <div
              className={`font-bold leading-snug ${isBwMode ? 'text-zinc-800' : isGrayMode ? 'text-zinc-700' : 'text-[#3c4632]'}`}
              style={{ fontSize: fs(11.5) }}
            >
              {schoolInfo.ministry}
            </div>
          </div>
        )}

        {/* Institution and Laboratory Bar */}
        {showInstitution && (
          <div
            className={`flex justify-between items-start gap-2.5 font-bold border-b pb-1 mb-2 leading-relaxed ${
              isBwMode
                ? 'text-black border-black'
                : isGrayMode
                ? 'text-zinc-800 border-zinc-400'
                : effectiveBackgroundGraphics
                ? 'text-[#32382c] border-[#c8d2c3]'
                : 'text-zinc-800 border-zinc-400'
            }`}
            style={{ fontSize: fs(10.5) }}
          >
            <div className="text-right">
              <div>{schoolInfo.directorate}</div>
              <div>{formattedSchool}</div>
            </div>
            <div className="text-left">
              <div>السنة الدراسية: {schoolInfo.academicYear}</div>
              <div>المخبر: {schoolInfo.laboratory}</div>
            </div>
          </div>
        )}

        {/* Document Title Banner */}
        <div
          className={`text-center mb-2 ${
            headerBannerStyle === 'boxed'
              ? `${getBorderWidthClass()} rounded-md px-2 py-1.5 ${
                  isBwMode
                    ? 'border-black bg-white'
                    : isGrayMode
                    ? 'border-zinc-700 bg-zinc-100'
                    : effectiveBackgroundGraphics
                    ? 'border-[#2b3d22] bg-[#f4f7f0]'
                    : 'border-zinc-600 bg-zinc-100'
                }`
              : ''
          }`}
        >
          <h2
            className={`font-black m-0 tracking-tight leading-snug ${
              isBwMode ? 'text-black' : isGrayMode ? 'text-zinc-950' : 'text-[#1b2614]'
            }`}
            style={{ fontSize: fs(15.5) }}
          >
            {docTitle}
          </h2>
          <p className="font-bold text-zinc-600 m-0 mt-0.5 leading-snug" style={{ fontSize: fs(9.5) }}>
            {docSubtitle}
          </p>
        </div>

        {/* 8 Detailed Summary Cards */}
        {showSummaryCards && (
          <div
            className="grid gap-1.5 mb-2"
            style={{ gridTemplateColumns: `repeat(${summaryCols}, minmax(0, 1fr))` }}
          >
            {summaryCards.map((card, idx) => (
              <div
                key={idx}
                className={`border rounded flex justify-between items-center gap-1 ${
                  paperDim.isCompactPaper || pagesPerSheet > 1 ? 'px-1.5 py-0.5' : 'px-1.5 py-1'
                } ${
                  isBwMode
                    ? 'bg-white border-black text-black'
                    : isGrayMode
                    ? 'bg-zinc-100 border-zinc-400 text-zinc-900'
                    : effectiveBackgroundGraphics
                    ? 'bg-[#f4f7f0] border-[#c8d2c3]'
                    : 'bg-white border-zinc-400'
                }`}
                style={{ fontSize: fs(9.5) }}
              >
                <span
                  className={`font-bold ${
                    isBwMode
                      ? 'text-black'
                      : isGrayMode
                      ? 'text-zinc-700'
                      : effectiveBackgroundGraphics
                      ? 'text-[#424f3c]'
                      : 'text-zinc-800'
                  }`}
                >
                  {card.label}
                </span>
                <span
                  className={`font-black ${
                    isBwMode
                      ? 'text-black'
                      : isGrayMode
                      ? 'text-zinc-950'
                      : effectiveBackgroundGraphics
                      ? 'text-[#1b2614]'
                      : 'text-zinc-950'
                  }`}
                  style={{ fontSize: fs(9) }}
                >
                  {card.value}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Dual Tables */}
        {(showEquipTable || showChemTable) && (
          <div
            className={`grid gap-2 mb-2 items-start ${
              effectiveTablesLayout === 'side_by_side' ? 'grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {showEquipTable && (
              <div className={`${getBorderWidthClass()} rounded overflow-hidden bg-white ${getBorderColorClass()}`}>
                <div className={`font-bold py-1 px-2.5 text-center ${getHeaderBgColor()}`} style={{ fontSize: fs(10.5) }}>
                  الوسائل والتجهيزات
                </div>
                <table className="w-full border-collapse text-right" style={{ fontSize: fs(10) }}>
                  <thead>
                    <tr
                      className={
                        isBwMode
                          ? 'bg-zinc-100 text-black border-b border-black'
                          : isGrayMode
                          ? 'bg-zinc-200 text-zinc-900 border-b border-zinc-400'
                          : effectiveBackgroundGraphics
                          ? 'bg-[#f5f8f2] text-[#2b3d22]'
                          : 'bg-zinc-100 text-zinc-900'
                      }
                      style={{ fontSize: fs(9) }}
                    >
                      <th className={`border-b border-l text-center w-6 ${getBorderColorClass()}`} style={getCellPaddingStyle()}>#</th>
                      <th className={`border-b border-l ${getBorderColorClass()}`} style={getCellPaddingStyle()}>الوسيلة / التجهيز المطلوب</th>
                      <th className={`border-b border-l text-center w-11 ${getBorderColorClass()}`} style={getCellPaddingStyle()}>الكمية</th>
                      <th className={`border-b w-14 ${getBorderColorClass()}`} style={getCellPaddingStyle()}>الملاحظات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isBlank ? (
                      Array.from({ length: blankRowsCount }, (_, idx) => (
                        <tr
                          key={idx}
                          className={`border-b last:border-0 ${
                            tableDensity === 'compact' ? 'h-5' : tableDensity === 'spacious' ? 'h-7' : 'h-6'
                          } ${isBwMode ? 'border-black' : lineStyle === 'solid' ? 'border-zinc-300' : 'border-[#e1e6d7]'}`}
                        >
                          <td
                            className={`text-center font-bold w-6 border-l ${
                              isBwMode
                                ? 'text-black bg-white border-black'
                                : effectiveBackgroundGraphics
                                ? 'text-[#2b3d22] bg-[#fafbf9] border-[#e1e6d7]'
                                : 'text-zinc-800 bg-white border-zinc-300'
                            }`}
                            style={{ ...getCellPaddingStyle(), fontSize: fs(9.5) }}
                          >
                            {idx + 1}
                          </td>
                          <td
                            className={`border-l overflow-hidden ${
                              isBwMode ? 'border-black' : effectiveBackgroundGraphics ? 'border-[#e1e6d7]' : 'border-zinc-300'
                            } ${lineStyle === 'solid' ? '' : 'text-[#94a3b8] tracking-widest select-none'}`}
                            style={{ ...getCellPaddingStyle(), fontSize: fs(8.5) }}
                          >
                            {lineStyle === 'solid' ? '' : '....................................'}
                          </td>
                          <td
                            className={`text-center border-l w-11 ${
                              isBwMode ? 'border-black' : effectiveBackgroundGraphics ? 'border-[#e1e6d7]' : 'border-zinc-300'
                            } ${lineStyle === 'solid' ? '' : 'text-[#94a3b8] select-none'}`}
                            style={{ ...getCellPaddingStyle(), fontSize: fs(8.5) }}
                          >
                            {lineStyle === 'solid' ? '' : '.......'}
                          </td>
                          <td
                            className={`w-14 ${lineStyle === 'solid' ? '' : 'text-[#94a3b8] select-none'}`}
                            style={{ ...getCellPaddingStyle(), fontSize: fs(8.5) }}
                          >
                            {lineStyle === 'solid' ? '' : '................'}
                          </td>
                        </tr>
                      ))
                    ) : validEquip.length > 0 ? (
                      validEquip.map((item, idx) => (
                        <tr
                          key={`equip-${idx}`}
                          className={`border-b border-[#e1e6d7] last:border-0 ${
                            stripedRows && idx % 2 === 1 && effectiveBackgroundGraphics ? 'bg-[#fcfaf6]' : 'bg-white'
                          }`}
                        >
                          <td
                            className={`text-center font-bold border-l border-[#e1e6d7] ${
                              effectiveBackgroundGraphics ? 'text-[#2b3d22] bg-[#fafbf9]' : 'text-zinc-900 bg-white'
                            }`}
                            style={{ ...getCellPaddingStyle(), fontSize: fs(9.5) }}
                          >
                            {idx + 1}
                          </td>
                          <td className="font-bold text-[#0f172a] border-l border-[#e1e6d7]" style={{ ...getCellPaddingStyle(), fontSize: fs(9.5) }}>
                            {item.name}
                          </td>
                          <td
                            className={`text-center font-bold border-l border-[#e1e6d7] ${isBwMode ? 'text-black' : 'text-[#2b3d22]'}`}
                            style={{ ...getCellPaddingStyle(), fontSize: fs(9.5) }}
                            dir="auto"
                          >
                            {item.quantity || 1}
                          </td>
                          <td className="text-[#475569]" style={{ ...getCellPaddingStyle(), fontSize: fs(9) }}>
                            {item.notes || 'جاهزة'}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td className="text-center font-bold text-[#2b3d22] bg-[#fafbf9] border-l border-[#e1e6d7]" style={{ ...getCellPaddingStyle(), fontSize: fs(9.5) }}>
                          1
                        </td>
                        <td className="font-bold text-[#0f172a] border-l border-[#e1e6d7]" style={{ ...getCellPaddingStyle(), fontSize: fs(9.5) }}>
                          وسائل وتجهيزات التجربة المقررة
                        </td>
                        <td className="text-center font-bold text-[#2b3d22] border-l border-[#e1e6d7]" style={{ ...getCellPaddingStyle(), fontSize: fs(9.5) }}>
                          1
                        </td>
                        <td className="text-[#475569]" style={{ ...getCellPaddingStyle(), fontSize: fs(9) }}>
                          جاهزة بالمخبر
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {showChemTable && (
              <div className={`${getBorderWidthClass()} rounded overflow-hidden bg-white ${getBorderColorClass()}`}>
                <div className={`font-bold py-1 px-2.5 text-center ${getHeaderBgColor()}`} style={{ fontSize: fs(10.5) }}>
                  المواد الكيميائية
                </div>
                <table className="w-full border-collapse text-right" style={{ fontSize: fs(10) }}>
                  <thead>
                    <tr
                      className={
                        isBwMode
                          ? 'bg-zinc-100 text-black border-b border-black'
                          : isGrayMode
                          ? 'bg-zinc-200 text-zinc-900 border-b border-zinc-400'
                          : effectiveBackgroundGraphics
                          ? 'bg-[#f5f8f2] text-[#2b3d22]'
                          : 'bg-zinc-100 text-zinc-900'
                      }
                      style={{ fontSize: fs(9) }}
                    >
                      <th className={`border-b border-l text-center w-6 ${getBorderColorClass()}`} style={getCellPaddingStyle()}>#</th>
                      <th className={`border-b border-l ${getBorderColorClass()}`} style={getCellPaddingStyle()}>المادة الكيميائية المطلوبة</th>
                      <th className={`border-b border-l text-center w-12 ${getBorderColorClass()}`} style={getCellPaddingStyle()}>الصيغة</th>
                      <th className={`border-b text-center w-11 ${getBorderColorClass()}`} style={getCellPaddingStyle()}>الكمية</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isBlank ? (
                      Array.from({ length: blankRowsCount }, (_, idx) => (
                        <tr
                          key={idx}
                          className={`border-b last:border-0 ${
                            tableDensity === 'compact' ? 'h-5' : tableDensity === 'spacious' ? 'h-7' : 'h-6'
                          } ${isBwMode ? 'border-black' : lineStyle === 'solid' ? 'border-zinc-300' : 'border-[#e1e6d7]'}`}
                        >
                          <td
                            className={`text-center font-bold w-6 border-l ${
                              isBwMode
                                ? 'text-black bg-white border-black'
                                : effectiveBackgroundGraphics
                                ? 'text-[#1e3a8a] bg-[#fafbf9] border-[#e1e6d7]'
                                : 'text-zinc-800 bg-white border-zinc-300'
                            }`}
                            style={{ ...getCellPaddingStyle(), fontSize: fs(9.5) }}
                          >
                            {idx + 1}
                          </td>
                          <td
                            className={`border-l overflow-hidden ${
                              isBwMode ? 'border-black' : effectiveBackgroundGraphics ? 'border-[#e1e6d7]' : 'border-zinc-300'
                            } ${lineStyle === 'solid' ? '' : 'text-[#94a3b8] tracking-widest select-none'}`}
                            style={{ ...getCellPaddingStyle(), fontSize: fs(8.5) }}
                          >
                            {lineStyle === 'solid' ? '' : '....................................'}
                          </td>
                          <td
                            className={`text-center border-l w-12 ${
                              isBwMode ? 'border-black' : effectiveBackgroundGraphics ? 'border-[#e1e6d7]' : 'border-zinc-300'
                            } ${lineStyle === 'solid' ? '' : 'text-[#94a3b8] select-none'}`}
                            style={{ ...getCellPaddingStyle(), fontSize: fs(8.5) }}
                          >
                            {lineStyle === 'solid' ? '' : '.......'}
                          </td>
                          <td
                            className={`text-center w-11 ${lineStyle === 'solid' ? '' : 'text-[#94a3b8] select-none'}`}
                            style={{ ...getCellPaddingStyle(), fontSize: fs(8.5) }}
                          >
                            {lineStyle === 'solid' ? '' : '.......'}
                          </td>
                        </tr>
                      ))
                    ) : validChem.length > 0 ? (
                      validChem.map((item, idx) => (
                        <tr
                          key={`chem-${idx}`}
                          className={`border-b border-[#e1e6d7] last:border-0 ${
                            stripedRows && idx % 2 === 1 && effectiveBackgroundGraphics ? 'bg-[#fcfaf6]' : 'bg-white'
                          }`}
                        >
                          <td
                            className={`text-center font-bold border-l border-[#e1e6d7] ${
                              effectiveBackgroundGraphics ? 'text-[#1e3a8a] bg-[#fafbf9]' : 'text-zinc-900 bg-white'
                            }`}
                            style={{ ...getCellPaddingStyle(), fontSize: fs(9.5) }}
                          >
                            {idx + 1}
                          </td>
                          <td className="font-bold text-[#0f172a] border-l border-[#e1e6d7]" style={{ ...getCellPaddingStyle(), fontSize: fs(9.5) }}>
                            {item.name}
                          </td>
                          <td className="text-center font-mono font-bold border-l border-[#e1e6d7]" style={getCellPaddingStyle()} dir="ltr">
                            <span
                              className={
                                showFormulasHighlight && !isBwMode
                                  ? 'text-blue-700 bg-blue-50/80 px-1.5 py-0.5 rounded inline-block'
                                  : 'text-zinc-800'
                              }
                              style={{ fontSize: fs(9) }}
                            >
                              {item.formula || '---'}
                            </span>
                          </td>
                          <td
                            className={`text-center font-bold ${isBwMode ? 'text-black' : 'text-[#2b3d22]'}`}
                            style={{ ...getCellPaddingStyle(), fontSize: fs(9.5) }}
                            dir="auto"
                          >
                            {item.quantity || 'حسب التجربة'}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td className="text-center font-bold text-[#1e3a8a] bg-[#fafbf9] border-l border-[#e1e6d7]" style={{ ...getCellPaddingStyle(), fontSize: fs(9.5) }}>
                          1
                        </td>
                        <td className="font-bold text-[#0f172a] border-l border-[#e1e6d7]" style={{ ...getCellPaddingStyle(), fontSize: fs(9.5) }}>
                          لا تتطلب محاليل كيميائية خاصة
                        </td>
                        <td className="text-center text-[#64748b] border-l border-[#e1e6d7]" style={{ ...getCellPaddingStyle(), fontSize: fs(9) }}>
                          ---
                        </td>
                        <td className="text-center text-[#64748b]" style={{ ...getCellPaddingStyle(), fontSize: fs(9) }}>
                          ---
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Section: Note, Location, Date & Signatures */}
      <div className="mt-auto pt-1">
        {showImportantNote && (
          <div
            className={`mb-1.5 p-1.5 border border-dashed rounded leading-relaxed ${
              isBwMode
                ? 'bg-white border-black text-black'
                : isGrayMode
                ? 'bg-zinc-100 border-zinc-400 text-zinc-800'
                : effectiveBackgroundGraphics
                ? 'bg-[#fafbf9] border-[#c8d2c3] text-[#475569]'
                : 'bg-white border-zinc-400 text-zinc-700'
            }`}
            style={{ fontSize: fs(9) }}
          >
            <strong>ملاحظة هامة:</strong> تقدم هذه الاستمارة لدى {labOfficerTitle} قبل {prepNoticeHours} ساعة على الأقل من موعد إنجاز الحصة لضمان التحضير الأمثل للعتاد والمحاليل.
          </div>
        )}

        {showSignDateLine && (
          <div className={`text-left font-bold mb-1.5 ${isBwMode ? 'text-black' : 'text-[#2b3d22]'}`} style={{ fontSize: fs(10.5) }}>
            حرر بـ : {schoolInfo.commune} في :{' '}
            {isBlank ? (
              <span className="inline-block border-b-2 border-dashed border-[#55694d] min-w-[120px] text-center font-mono text-transparent select-none mr-1">
                &nbsp;
              </span>
            ) : (
              <span dir="ltr">{data.signDate || schoolInfo.date}</span>
            )}
          </div>
        )}

        {(includeTeacherSig || includeStampBox) && (
          <div className={`grid ${includeTeacherSig && includeStampBox ? 'grid-cols-2 gap-3.5' : 'grid-cols-1'} text-center`}>
            {includeTeacherSig && (
              <div
                className={`border rounded-lg p-2 bg-white flex flex-col justify-between ${getBorderColorClass()}`}
                style={{
                  height: reserveStampSpace
                    ? paperDim.isCompactPaper || pagesPerSheet > 1
                      ? '76px'
                      : '96px'
                    : paperDim.isCompactPaper || pagesPerSheet > 1
                    ? '60px'
                    : '76px',
                }}
              >
                <div className={`font-bold ${isBwMode ? 'text-black' : 'text-[#2b3d22]'}`} style={{ fontSize: fs(11) }}>
                  أستاذ(ة) المادة
                </div>
                <div className="text-[#828c7d]" style={{ fontSize: fs(9) }}>
                  (الاسم والتوقيع)
                </div>
              </div>
            )}

            {includeStampBox && (
              <div
                className={`border rounded-lg p-2 bg-white flex flex-col justify-between ${getBorderColorClass()}`}
                style={{
                  height: reserveStampSpace
                    ? paperDim.isCompactPaper || pagesPerSheet > 1
                      ? '76px'
                      : '96px'
                    : paperDim.isCompactPaper || pagesPerSheet > 1
                    ? '60px'
                    : '76px',
                }}
              >
                <div className={`font-bold ${isBwMode ? 'text-black' : 'text-[#2b3d22]'}`} style={{ fontSize: fs(11) }}>
                  {labOfficerTitle}
                </div>
                <div className="text-[#828c7d]" style={{ fontSize: fs(9) }}>
                  (التأشيرة والختم الرسمي)
                </div>
              </div>
            )}
          </div>
        )}

        {includeWatermark && (
          <div className="mt-1.5 text-center text-zinc-500 border-t border-dashed border-zinc-300 pt-1 font-sans" style={{ fontSize: fs(8.5) }}>
            الأرضية الرقمية لتسيير المخابر المدرسية — وثيقة بيداغوجية رسمية مطابقة لمناشير وزارة التربية الوطنية
          </div>
        )}

        {showPageFooter && (
          <div className="mt-1.5 flex items-center justify-between text-slate-500 border-t border-dotted border-slate-300 pt-1 font-sans tabular-nums" style={{ fontSize: fs(8) }}>
            <span>{formattedSchool} · {schoolInfo.academicYear}</span>
            <span>ورقة {paperDim.label} ({paperDim.dimensionsText}) · صفحة {sheetIndex} من {totalSheets}</span>
          </div>
        )}
      </div>
    </div>
  );

  const totalSheets = pagesPerSheet === 1 ? copies : 1;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-1 sm:p-3 md:p-4 bg-black/70 backdrop-blur-sm rtl font-sans" dir="rtl">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          className={`relative w-full bg-surface rounded-3xl shadow-2xl border border-outline/10 flex flex-col overflow-hidden transition-all duration-300 ${
            isFullscreen ? 'max-w-[99vw] h-[98vh] max-h-[99vh] rounded-xl' : 'max-w-7xl h-[95vh] max-h-[980px]'
          }`}
        >
          {/* Top Modal Header & Primary Actions */}
          <div className="px-4 sm:px-5 py-2.5 bg-surface-container-low border-b border-outline/10 flex flex-wrap items-center justify-between gap-2.5 select-none shrink-0">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-primary/10 text-primary rounded-xl">
                <Printer size={18} />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-primary leading-tight">معاينة وإعدادات طباعة استمارة الطلب</h3>
              </div>
            </div>

            {/* Mode Switcher Tabs (Filled vs Blank) */}
            <div className="flex items-center bg-surface p-1 rounded-xl border border-outline/10 shadow-xs">
              <button
                type="button"
                onClick={() => setMode('filled')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 ${
                  !isBlank ? 'bg-primary text-on-primary shadow-xs' : 'text-on-surface/60 hover:text-primary'
                }`}
              >
                <FileText size={13} />
                الطلب المعبأ
              </button>
              <button
                type="button"
                onClick={() => setMode('blank')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 ${
                  isBlank ? 'bg-primary text-on-primary shadow-xs' : 'text-on-surface/60 hover:text-primary'
                }`}
              >
                <Edit3 size={13} />
                استمارة فارغة (للملء اليدوي)
              </button>
            </div>

            {/* Primary Action Buttons */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setShowSettingsDrawer((prev) => !prev)}
                className={`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all border ${
                  showSettingsDrawer
                    ? 'bg-primary/15 text-primary border-primary/30 shadow-xs'
                    : 'bg-surface text-on-surface/70 border-outline/10 hover:text-primary hover:bg-surface-container'
                }`}
                title="إظهار / إخفاء لوحة إعدادات الطباعة المتقدمة"
              >
                <SlidersHorizontal size={14} />
                <span className="hidden sm:inline">خيارات الطباعة</span>
              </button>

              <button
                type="button"
                onClick={handleOpenSeparateTab}
                className="px-3 py-2 bg-emerald-600/15 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-600/25 border border-emerald-600/30 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all active:scale-95 shadow-2xs"
                title="فتح نفس النموذج المطابق في تبويب متصفح مستقل للمعاينة والطباعة"
              >
                <ExternalLink size={14} />
                <span>تبويب مستقل</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                disabled={isPrinting}
                className="px-3.5 sm:px-4 py-2 bg-primary text-on-primary rounded-xl text-xs font-black flex items-center gap-1.5 sm:gap-2 hover:bg-primary/90 shadow-md transition-all active:scale-95 disabled:opacity-50"
                title="طباعة مباشرة عبر الطابعة (Ctrl + P)"
              >
                <Printer size={15} />
                <span>{isPrinting ? 'جاري التحضير...' : `طباعة (${copies} ${copies === 1 ? 'نسخة' : copies === 2 ? 'نسختان' : 'نسخ'})`}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPDF}
                disabled={isDownloadingPdf}
                className="px-3 py-2 bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all active:scale-95 border border-rose-500/20 disabled:opacity-50"
                title="تنزيل كملف PDF رسمي"
              >
                <Download size={14} />
                PDF
              </button>

              <button
                type="button"
                onClick={handleDownloadWord}
                className="px-2.5 sm:px-3 py-2 bg-blue-500/10 text-blue-700 dark:text-blue-300 hover:bg-blue-500/20 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all active:scale-95 border border-blue-500/20"
                title="تنزيل كملف Word قابل للتعديل (.doc)"
              >
                <FileDown size={14} />
                Word
              </button>

              <button
                type="button"
                onClick={() => setIsFullscreen((prev) => !prev)}
                className="p-2 text-on-surface/60 hover:text-primary hover:bg-surface-container rounded-xl transition-all"
                title={isFullscreen ? 'استعادة الحجم الطبيعي' : 'ملء الشاشة'}
              >
                {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="p-2 text-on-surface/50 hover:text-on-surface hover:bg-surface-container-high rounded-xl transition-all mr-1"
                title="إغلاق النافذة"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Modal Content Split: Settings Sidebar + Live Canvas */}
          <div className="flex-1 flex overflow-hidden">
            {/* Collapsible Settings Drawer */}
            <AnimatePresence initial={false}>
              {showSettingsDrawer && (
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 325, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="bg-surface border-l border-outline/10 flex flex-col shrink-0 overflow-y-auto overflow-x-hidden text-xs"
                >
                  <div className="p-4 space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-outline/10">
                      <span className="font-black text-primary flex items-center gap-1.5 text-xs">
                        <SlidersHorizontal size={14} />
                        لوحة خيارات وإعدادات الطباعة
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={handleResetPrefs}
                          className="px-2 py-1 text-[10px] font-bold text-on-surface/60 hover:text-primary bg-surface-container-low rounded-lg border border-outline/10"
                          title="استعادة الإعدادات الافتراضية"
                        >
                          ضبط افتراضي
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowSettingsDrawer(false)}
                          className="p-1 text-on-surface/40 hover:text-on-surface rounded-lg"
                          title="إخفاء اللوحة"
                        >
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    </div>

                    {/* Quick Standalone Tab Action in Drawer */}
                    <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-emerald-800 dark:text-emerald-300 text-[11px] flex items-center gap-1">
                          <ExternalLink size={13} />
                          معاينة في تبويب مستقل
                        </span>
                        <span className="text-[9px] bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 px-1.5 py-0.5 rounded font-black">
                          مطابق 100%
                        </span>
                      </div>
                      <p className="text-[10px] text-on-surface/70 leading-relaxed">
                        يفتح نفس النموذج وإعدادات الورق الحالية في تبويب متصفح مستقل للطباعة المباشرة.
                      </p>
                      <button
                        type="button"
                        onClick={handleOpenSeparateTab}
                        className="w-full py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-black text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                      >
                        <ExternalLink size={13} />
                        <span>فتح الاستمارة في تبويب مستقل</span>
                      </button>
                    </div>

                    {/* Section 1: Paper & Layout */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-1.5 text-primary font-black text-[11px]">
                        <Layers size={13} />
                        <span>1. حجم الورق والتخطيط:</span>
                      </div>

                      {/* Paper Size (including A5 & B5) */}
                      <div>
                        <label className="block text-[10.5px] font-bold text-on-surface/70 mb-1">
                          حجم الورق (Paper Size):
                        </label>
                        <div className="grid grid-cols-3 gap-1">
                          {PAPER_SIZE_OPTIONS.map((size) => (
                            <button
                              key={size.id}
                              type="button"
                              onClick={() => updatePref('paperSize', size.id)}
                              className={`py-1.5 px-1 rounded-lg transition-all border text-center ${
                                paperSize === size.id
                                  ? 'bg-primary text-on-primary border-primary shadow-xs'
                                  : 'bg-surface-container-low text-on-surface/70 border-outline/10 hover:text-primary'
                              }`}
                            >
                              <div className="font-black text-[11px]">{size.label}</div>
                              <div className={`text-[9px] font-mono tabular-nums ${paperSize === size.id ? 'text-on-primary/85' : 'text-on-surface/45'}`} dir="ltr">
                                {size.dims}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Orientation */}
                      <div>
                        <label className="block text-[10.5px] font-bold text-on-surface/70 mb-1">
                          الاتجاه والتخطيط (Layout):
                        </label>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => updatePref('orientation', 'portrait')}
                            className={`py-1.5 px-2 rounded-xl font-bold text-[11px] flex items-center justify-center gap-1.5 transition-all border ${
                              orientation === 'portrait'
                                ? 'bg-primary text-on-primary border-primary shadow-xs'
                                : 'bg-surface-container-low text-on-surface/70 border-outline/10 hover:text-primary'
                            }`}
                          >
                            <span className="inline-block w-3 h-4 border-2 border-current rounded-xs" />
                            <span>عمودي (Portrait)</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => updatePref('orientation', 'landscape')}
                            className={`py-1.5 px-2 rounded-xl font-bold text-[11px] flex items-center justify-center gap-1.5 transition-all border ${
                              orientation === 'landscape'
                                ? 'bg-primary text-on-primary border-primary shadow-xs'
                                : 'bg-surface-container-low text-on-surface/70 border-outline/10 hover:text-primary'
                            }`}
                          >
                            <span className="inline-block w-4 h-3 border-2 border-current rounded-xs" />
                            <span>أفقي (Landscape)</span>
                          </button>
                        </div>
                      </div>

                      {/* Tables Arrangement */}
                      <div>
                        <label className="block text-[10.5px] font-bold text-on-surface/70 mb-1">
                          ترتيب جدولي العتاد والمواد:
                        </label>
                        <div className="grid grid-cols-3 gap-1">
                          {[
                            { id: 'auto', label: 'تلقائي' },
                            { id: 'side_by_side', label: 'متجاوران' },
                            { id: 'stacked', label: 'متتاليان' },
                          ].map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updatePref('tablesLayout', opt.id as TablesLayoutOption)}
                              className={`py-1.5 px-1 rounded-lg font-bold text-[10.5px] transition-all border text-center ${
                                tablesLayout === opt.id
                                  ? 'bg-primary text-on-primary border-primary shadow-xs'
                                  : 'bg-surface-container-low text-on-surface/70 border-outline/10 hover:text-primary'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Pages per sheet */}
                      <div>
                        <label className="block text-[10.5px] font-bold text-on-surface/70 mb-1">
                          صفحات في الورقة (Pages per Sheet):
                        </label>
                        <div className="grid grid-cols-3 gap-1">
                          {([1, 2, 4] as PagesPerSheet[]).map((num) => (
                            <button
                              key={num}
                              type="button"
                              onClick={() => updatePref('pagesPerSheet', num)}
                              className={`py-1.5 px-1 rounded-lg font-bold text-[10.5px] transition-all border text-center ${
                                pagesPerSheet === num
                                  ? 'bg-primary text-on-primary border-primary shadow-xs'
                                  : 'bg-surface-container-low text-on-surface/70 border-outline/10 hover:text-primary'
                              }`}
                            >
                              {num === 1 ? '1 صفحة' : num === 2 ? 'صفحتان (2-up)' : '4 صفحات'}
                            </button>
                          ))}
                        </div>
                        {pagesPerSheet > 1 && (
                          <label className="flex items-center gap-2 cursor-pointer select-none mt-1.5">
                            <input
                              type="checkbox"
                              checked={showCutLine}
                              onChange={(e) => updatePref('showCutLine', e.target.checked)}
                              className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary cursor-pointer"
                            />
                            <span className="text-[10.5px] font-bold text-emerald-700 dark:text-emerald-400">
                              إظهار خط القص المنقط بين النسخ
                            </span>
                          </label>
                        )}
                      </div>

                      {/* Margins */}
                      <div>
                        <label className="block text-[10.5px] font-bold text-on-surface/70 mb-1">
                          الهوامش (Margins):
                        </label>
                        <div className="grid grid-cols-4 gap-1">
                          {[
                            { id: 'default', label: 'عادي' },
                            { id: 'minimum', label: 'ضيق' },
                            { id: 'none', label: 'بدون' },
                            { id: 'wide', label: 'عريض' },
                          ].map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => updatePref('margins', item.id as MarginOption)}
                              className={`py-1.5 px-1 rounded-lg font-bold text-[10px] transition-all border text-center ${
                                margins === item.id
                                  ? 'bg-primary text-on-primary border-primary shadow-xs'
                                  : 'bg-surface-container-low text-on-surface/70 border-outline/10 hover:text-primary'
                              }`}
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Scale */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[10.5px] font-bold text-on-surface/70">المقياس (Scale):</label>
                          <span className="font-mono font-black text-primary text-[11px]">{scale}%</span>
                        </div>
                        <div className="flex items-center gap-1.5 mb-1.5">
                          {[100, 90, 80].map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => updatePref('scale', s)}
                              className={`flex-1 py-1 rounded-md text-[10.5px] font-bold transition-all border ${
                                scale === s
                                  ? 'bg-primary text-on-primary border-primary shadow-2xs'
                                  : 'bg-surface-container-low text-on-surface/70 border-outline/10 hover:text-primary'
                              }`}
                            >
                              {s}%
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => updatePref('scale', 100)}
                            className="px-2 py-1 bg-surface-container-low text-on-surface/60 hover:text-primary rounded-md text-[10px] font-bold border border-outline/10"
                          >
                            ملاءمة
                          </button>
                        </div>
                        <input
                          type="range"
                          min="60"
                          max="140"
                          step="5"
                          value={scale}
                          onChange={(e) => updatePref('scale', Number(e.target.value))}
                          className="w-full accent-primary h-1 bg-surface-container-high rounded cursor-pointer"
                        />
                      </div>
                    </div>

                    {/* Section 2: Typography & Fonts */}
                    <div className="pt-3 border-t border-outline/10 space-y-2.5">
                      <div className="flex items-center gap-1.5 text-primary font-black text-[11px]">
                        <Type size={13} />
                        <span>2. الخط والتنسيق البيداغوجي:</span>
                      </div>

                      <div>
                        <label className="block text-[10.5px] font-bold text-on-surface/70 mb-1">الخط المعتمد (Font Family):</label>
                        <div className="grid grid-cols-2 gap-1.5">
                          {[
                            { id: 'amiri', label: 'الأميري الرسمي' },
                            { id: 'cairo', label: 'خط القاهرة الحديث' },
                            { id: 'tajawal', label: 'خط تجوال المتزن' },
                            { id: 'system', label: 'خط النظام الأساسي' },
                          ].map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => updatePref('fontFamily', f.id as FontFamilyOption)}
                              className={`py-1.5 px-2 rounded-xl text-[10.5px] font-bold transition-all border text-center ${
                                fontFamily === f.id
                                  ? 'bg-primary text-on-primary border-primary shadow-xs'
                                  : 'bg-surface-container-low text-on-surface/70 border-outline/10 hover:text-primary'
                              }`}
                            >
                              {f.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-on-surface/70 mb-1">حجم النص:</label>
                          <div className="grid grid-cols-3 gap-1">
                            {[
                              { id: 'compact', label: 'صغير' },
                              { id: 'normal', label: 'عادي' },
                              { id: 'large', label: 'كبير' },
                            ].map((fsOpt) => (
                              <button
                                key={fsOpt.id}
                                type="button"
                                onClick={() => updatePref('fontSizeScale', fsOpt.id as FontSizeScaleOption)}
                                className={`py-1 rounded-lg text-[10px] font-bold transition-all border text-center ${
                                  fontSizeScale === fsOpt.id
                                    ? 'bg-primary text-on-primary border-primary shadow-xs'
                                    : 'bg-surface-container-low text-on-surface/70 border-outline/10 hover:text-primary'
                                }`}
                              >
                                {fsOpt.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-on-surface/70 mb-1">نمط العنوان:</label>
                          <div className="grid grid-cols-2 gap-1">
                            {[
                              { id: 'clean', label: 'نظيف' },
                              { id: 'boxed', label: 'مؤطر' },
                            ].map((hb) => (
                              <button
                                key={hb.id}
                                type="button"
                                onClick={() => updatePref('headerBannerStyle', hb.id as HeaderBannerStyleOption)}
                                className={`py-1 rounded-lg text-[10px] font-bold transition-all border text-center ${
                                  headerBannerStyle === hb.id
                                    ? 'bg-primary text-on-primary border-primary shadow-xs'
                                    : 'bg-surface-container-low text-on-surface/70 border-outline/10 hover:text-primary'
                                }`}
                              >
                                {hb.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Section 3: Colors & Toner Saver */}
                    <div className="pt-3 border-t border-outline/10 space-y-2.5">
                      <div className="flex items-center gap-1.5 text-primary font-black text-[11px]">
                        <Palette size={13} />
                        <span>3. نمط الألوان واستهلاك الحبر:</span>
                      </div>

                      <div className="grid grid-cols-3 gap-1">
                        {[
                          { id: 'color', label: 'ملون كامل' },
                          { id: 'grayscale', label: 'رمادي Eco' },
                          { id: 'bw', label: 'أبيض وأسود' },
                        ].map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => updatePref('colorMode', c.id as ColorModeOption)}
                            className={`py-1.5 px-1 rounded-lg font-bold text-[10.5px] transition-all border text-center ${
                              colorMode === c.id
                                ? 'bg-primary text-on-primary border-primary shadow-xs'
                                : 'bg-surface-container-low text-on-surface/70 border-outline/10 hover:text-primary'
                            }`}
                          >
                            {c.label}
                          </button>
                        ))}
                      </div>

                      <div className="space-y-1.5 pt-1">
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={backgroundGraphics}
                            onChange={(e) => updatePref('backgroundGraphics', e.target.checked)}
                            className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary cursor-pointer"
                          />
                          <span className="text-[10.5px] font-bold text-on-surface/80">رسومات الخلفية والتعبئة الملونة</span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={isEconomical}
                            onChange={(e) => updatePref('isEconomical', e.target.checked)}
                            className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary cursor-pointer"
                          />
                          <span className="text-[10.5px] font-bold text-on-surface/80 flex items-center gap-1">
                            <Droplet size={11} className={isEconomical ? 'text-amber-500' : 'text-on-surface/40'} />
                            توفير الحبر السريع (تباين عالي)
                          </span>
                        </label>
                      </div>
                    </div>

                    {/* Section 4: Table Density & Border Style */}
                    <div className="pt-3 border-t border-outline/10 space-y-2.5">
                      <div className="flex items-center gap-1.5 text-primary font-black text-[11px]">
                        <LayoutGrid size={13} />
                        <span>4. كثافة وتباعد الجداول:</span>
                      </div>

                      <div>
                        <label className="block text-[10.5px] font-bold text-on-surface/70 mb-1">كثافة الأسطر والخلايا:</label>
                        <div className="grid grid-cols-3 gap-1">
                          {[
                            { id: 'compact', label: 'مدمج' },
                            { id: 'normal', label: 'عادي' },
                            { id: 'spacious', label: 'مريح' },
                          ].map((d) => (
                            <button
                              key={d.id}
                              type="button"
                              onClick={() => updatePref('tableDensity', d.id as TableDensityOption)}
                              className={`py-1.5 px-1 rounded-lg text-[10px] font-bold transition-all border text-center ${
                                tableDensity === d.id
                                  ? 'bg-primary text-on-primary border-primary shadow-xs'
                                  : 'bg-surface-container-low text-on-surface/70 border-outline/10 hover:text-primary'
                              }`}
                            >
                              {d.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10.5px] font-bold text-on-surface/70 mb-1">نمط حدود الجداول:</label>
                        <div className="grid grid-cols-3 gap-1">
                          {[
                            { id: 'thin', label: 'دقيق' },
                            { id: 'normal', label: 'قياسي' },
                            { id: 'prominent', label: 'بارز' },
                          ].map((b) => (
                            <button
                              key={b.id}
                              type="button"
                              onClick={() => updatePref('borderStyle', b.id as BorderStyleOption)}
                              className={`py-1 rounded-lg text-[10px] font-bold transition-all border text-center ${
                                borderStyle === b.id
                                  ? 'bg-primary text-on-primary border-primary shadow-xs'
                                  : 'bg-surface-container-low text-on-surface/70 border-outline/10 hover:text-primary'
                              }`}
                            >
                              {b.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={stripedRows}
                          onChange={(e) => updatePref('stripedRows', e.target.checked)}
                          className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary cursor-pointer"
                        />
                        <span className="text-[10.5px] font-bold text-on-surface/80">تظليل الصفوف المتناوبة في الجداول</span>
                      </label>
                    </div>

                    {/* Section 5: Document Sections Toggle */}
                    <div className="pt-3 border-t border-outline/10 space-y-2">
                      <div className="flex items-center gap-1.5 text-primary font-black text-[11px]">
                        <Eye size={13} />
                        <span>5. إظهار وإخفاء عناصر النموذج:</span>
                      </div>

                      <div className="space-y-1.5">
                        {[
                          { key: 'showHeader' as const, label: 'ترويسة الجمهورية والوزارة' },
                          { key: 'showInstitution' as const, label: 'بيانات المؤسسة والمديرية والمخبر' },
                          { key: 'showSummaryCards' as const, label: 'بطاقات ملخص الحصة (8 بطاقات)' },
                          { key: 'showEquipTable' as const, label: 'جدول الوسائل والتجهيزات المخبرية' },
                          { key: 'showChemTable' as const, label: 'جدول المواد الكيميائية والمحاليل' },
                          { key: 'showFormulasHighlight' as const, label: 'تمييز الصيغ الكيميائية بالخط العلمي' },
                          { key: 'showImportantNote' as const, label: 'ملاحظة التحضير المسبق (48 ساعة)' },
                          { key: 'showSignDateLine' as const, label: 'سطر مكان وتاريخ التحرير' },
                          { key: 'showPageFooter' as const, label: 'تذييل رقم الصفحة ومقاس الورق' },
                        ].map((item) => (
                          <label key={item.key} className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={prefs[item.key]}
                              onChange={(e) => updatePref(item.key, e.target.checked)}
                              className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary cursor-pointer"
                            />
                            <span className="text-[10.5px] font-bold text-on-surface/80">{item.label}</span>
                          </label>
                        ))}

                        {showImportantNote && (
                          <div className="flex items-center justify-between pt-1 pr-6 text-[10px] font-bold text-on-surface/70">
                            <span>مهلة تقديم الطلب:</span>
                            <div className="flex items-center gap-1">
                              {[24, 48, 72].map((hrs) => (
                                <button
                                  key={hrs}
                                  type="button"
                                  onClick={() => updatePref('prepNoticeHours', hrs)}
                                  className={`px-2 py-0.5 rounded border font-mono ${
                                    prepNoticeHours === hrs
                                      ? 'bg-primary text-on-primary border-primary'
                                      : 'bg-surface-container-low text-on-surface/65 border-outline/10'
                                  }`}
                                >
                                  {hrs}س
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Section 6: Signatures & Verification */}
                    <div className="pt-3 border-t border-outline/10 space-y-2">
                      <div className="flex items-center gap-1.5 text-primary font-black text-[11px]">
                        <ShieldCheck size={13} />
                        <span>6. التأشيرات والأختام الرسمية:</span>
                      </div>

                      <div className="space-y-1.5">
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={includeStampBox}
                            onChange={(e) => updatePref('includeStampBox', e.target.checked)}
                            className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary cursor-pointer"
                          />
                          <span className="text-[10.5px] font-bold text-on-surface/80">تأشيرة ومربع ختم {labOfficerTitle}</span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={includeTeacherSig}
                            onChange={(e) => updatePref('includeTeacherSig', e.target.checked)}
                            className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary cursor-pointer"
                          />
                          <span className="text-[10.5px] font-bold text-on-surface/80">صندوق توقيع أستاذ(ة) المادة</span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={reserveStampSpace}
                            onChange={(e) => updatePref('reserveStampSpace', e.target.checked)}
                            className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary cursor-pointer"
                          />
                          <span className="text-[10.5px] font-bold text-on-surface/80">توسيع ارتفاع خانة الختم والإمضاء</span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={includeWatermark}
                            onChange={(e) => updatePref('includeWatermark', e.target.checked)}
                            className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary cursor-pointer"
                          />
                          <span className="text-[10.5px] font-bold text-on-surface/80">شريط التوثيق البيداغوجي المعتمد</span>
                        </label>
                      </div>
                    </div>

                    {/* Section 7: Copies */}
                    <div className="pt-3 border-t border-outline/10">
                      <label className="block text-[10.5px] font-bold text-on-surface/70 mb-1.5">عدد النسخ المطبوعة (Copies):</label>
                      <div className="flex items-center gap-1.5 bg-surface-container-low p-1.5 rounded-xl border border-outline/10">
                        <button
                          type="button"
                          onClick={() => updatePref('copies', Math.max(1, copies - 1))}
                          className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-on-surface/70 bg-surface hover:text-primary shadow-xs transition-colors"
                        >
                          -
                        </button>
                        <span className="flex-1 font-mono font-black text-center text-primary text-sm tabular-nums">{copies}</span>
                        <button
                          type="button"
                          onClick={() => updatePref('copies', Math.min(10, copies + 1))}
                          className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-on-surface/70 bg-surface hover:text-primary shadow-xs transition-colors"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => updatePref('copies', 2)}
                          className={`text-[10px] font-black px-2 py-1 rounded-lg transition-all ${
                            copies === 2 ? 'bg-primary text-on-primary shadow-2xs' : 'bg-surface text-on-surface/60 hover:text-primary'
                          }`}
                        >
                          نسختان
                        </button>
                      </div>
                    </div>

                    {/* Blank Form Specific Controls */}
                    {isBlank && (
                      <div className="pt-3 border-t border-outline/10 space-y-2">
                        <label className="block text-[10.5px] font-bold text-on-surface/70">تخصيص النموذج اليدوي:</label>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updatePref('lineStyle', 'dotted')}
                            className={`flex-1 py-1 rounded-lg text-[10.5px] font-bold transition-all border ${
                              lineStyle === 'dotted'
                                ? 'bg-primary text-on-primary border-primary shadow-2xs'
                                : 'bg-surface-container-low text-on-surface/60 border-outline/10 hover:text-primary'
                            }`}
                          >
                            أسطر منقطة
                          </button>
                          <button
                            type="button"
                            onClick={() => updatePref('lineStyle', 'solid')}
                            className={`flex-1 py-1 rounded-lg text-[10.5px] font-bold transition-all border ${
                              lineStyle === 'solid'
                                ? 'bg-primary text-on-primary border-primary shadow-2xs'
                                : 'bg-surface-container-low text-on-surface/60 border-outline/10 hover:text-primary'
                            }`}
                          >
                            أسطر مسطرة
                          </button>
                        </div>

                        <div className="flex items-center justify-between text-[10.5px] font-bold text-on-surface/70 pt-1">
                          <span>عدد الأسطر الفارغة:</span>
                          <div className="flex items-center gap-1">
                            {[6, 8, 10, 12, 16].map((c) => (
                              <button
                                key={c}
                                type="button"
                                onClick={() => updatePref('blankRowsCount', c)}
                                className={`px-2 py-0.5 rounded text-[10.5px] font-mono font-bold border transition-all ${
                                  blankRowsCount === c
                                    ? 'bg-primary text-on-primary border-primary shadow-2xs'
                                    : 'bg-surface-container-low text-on-surface/60 border-outline/10 hover:text-primary'
                                }`}
                              >
                                {c}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Main Preview Area */}
            <div className="flex-1 flex flex-col overflow-hidden bg-surface-container-lowest/80">
              {/* Toolbar Sub-bar */}
              <div className="px-4 py-2 bg-surface/80 border-b border-outline/10 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 flex-wrap">
                  {!showSettingsDrawer && (
                    <button
                      type="button"
                      onClick={() => setShowSettingsDrawer(true)}
                      className="px-2.5 py-1 bg-surface-container-low hover:bg-primary/10 hover:text-primary text-on-surface/70 rounded-lg font-bold flex items-center gap-1 transition-all border border-outline/10"
                    >
                      <ChevronLeft size={14} />
                      <span>فتح إعدادات الطباعة</span>
                    </button>
                  )}
                  <span className="text-[11px] font-bold text-on-surface/65 tabular-nums">
                    ورق: <strong className="text-primary uppercase">{paperDim.label}</strong> ({orientation === 'portrait' ? 'عمودي' : 'أفقي'} ·{' '}
                    <span dir="ltr">{paperDim.dimensionsText}</span>) |{' '}
                    {pagesPerSheet === 1 ? 'صفحة/ورقة' : `${pagesPerSheet} صفحات/ورقة`}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {/* Zoom Controls */}
                  <div className="flex items-center gap-1 bg-surface px-2 py-0.5 rounded-xl border border-outline/10 shadow-xs">
                    <button
                      type="button"
                      onClick={() => setZoom((prev) => Math.max(50, prev - 10))}
                      className="p-1 text-on-surface/60 hover:text-primary transition-colors"
                      title="تصغير المعاينة"
                    >
                      <ZoomOut size={14} />
                    </button>
                    <span className="text-[11px] font-mono font-bold px-1 text-on-surface/70 tabular-nums">{zoom}%</span>
                    <button
                      type="button"
                      onClick={() => setZoom((prev) => Math.min(150, prev + 10))}
                      className="p-1 text-on-surface/60 hover:text-primary transition-colors"
                      title="تكبير المعاينة"
                    >
                      <ZoomIn size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoom(100)}
                      className="p-1 text-on-surface/40 hover:text-primary transition-colors"
                      title="الحجم الطبيعي 100%"
                    >
                      <RotateCcw size={12} />
                    </button>
                  </div>

                  {/* Print Tips Button */}
                  <button
                    type="button"
                    onClick={() => setShowPrintTips((prev) => !prev)}
                    className={`px-2 py-1 rounded-xl font-bold flex items-center gap-1 text-[11px] border transition-all ${
                      showPrintTips
                        ? 'bg-primary/15 text-primary border-primary/25'
                        : 'bg-surface text-on-surface/60 border-outline/10 hover:text-primary'
                    }`}
                  >
                    <Info size={13} />
                    <span className="hidden sm:inline">نصائح الطباعة</span>
                  </button>
                </div>
              </div>

              {/* Tips Banner */}
              {showPrintTips && (
                <div className="px-5 py-2 bg-emerald-50 dark:bg-emerald-950/40 border-b border-emerald-200 dark:border-emerald-800/40 text-emerald-900 dark:text-emerald-200 text-xs flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Check size={14} className="text-emerald-600 shrink-0" />
                    <span>
                      <strong>نصيحة المتصفح:</strong> في نافذة الطباعة اختر نفس مقاس الورق (<strong>{paperDim.label}</strong>)، والاتجاه (
                      <strong>{orientation === 'portrait' ? 'عمودي' : 'أفقي'}</strong>)، وفعّل خيار <strong>رسومات الخلفية</strong> لظهور الألوان، أو عطّله لتوفير الحبر.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPrintTips(false)}
                    className="text-emerald-700 hover:text-emerald-950 font-bold text-[11px] underline"
                  >
                    إغلاق
                  </button>
                </div>
              )}

              {/* Document Canvas Display */}
              <div className="flex-1 overflow-auto p-4 sm:p-8 flex justify-center items-start">
                <div
                  style={{
                    transform: `scale(${(zoom / 100) * (scale / 100)})`,
                    transformOrigin: 'top center',
                  }}
                  className="transition-transform duration-150 ease-out flex flex-col gap-5"
                >
                  {Array.from({ length: totalSheets }, (_, sheetIdx) => {
                    const sheetNum = sheetIdx + 1;
                    return (
                      <div
                        key={sheetNum}
                        id={sheetNum === 1 ? 'activity-request-sheet' : undefined}
                        style={{
                          width: paperDim.wCss,
                          minHeight: paperDim.hCss,
                          padding: `${marginMm}mm`,
                          fontFamily: getSelectedFontFamily(),
                        }}
                        className={`bg-white text-[#282d23] shadow-2xl rounded-sm border flex flex-col select-text transition-all duration-200 ${
                          effectiveBackgroundGraphics ? 'border-[#d2d7cd]' : 'border-zinc-400'
                        }`}
                      >
                        {pagesPerSheet === 1 &&
                          renderDocumentContent(copies > 1 ? `النسخة ${sheetNum} من ${copies}` : undefined, sheetNum, totalSheets)}

                        {pagesPerSheet === 2 && (
                          <div className={`flex flex-1 gap-2.5 h-full ${orientation === 'landscape' ? 'flex-row' : 'flex-col'}`}>
                            <div className="flex-1 min-w-0 min-h-0 border border-dashed border-zinc-300 p-2 rounded-lg flex flex-col justify-between">
                              {renderDocumentContent('النسخة 1: الأصلية (المخبر)', 1, 1)}
                            </div>
                            {showCutLine && (
                              orientation === 'landscape' ? (
                                <div className="border-r-2 border-dashed border-slate-400 flex items-center justify-center px-0.5">
                                  <span className="bg-white py-1 text-[9px] text-slate-500 font-sans" style={{ writingMode: 'vertical-rl' }}>
                                    ✂ خط القص
                                  </span>
                                </div>
                              ) : (
                                <div className="border-t-2 border-dashed border-slate-400 text-center leading-none my-0.5">
                                  <span className="bg-white px-2 text-[9px] text-slate-500 font-sans">✂ خط القص</span>
                                </div>
                              )
                            )}
                            <div className="flex-1 min-w-0 min-h-0 border border-dashed border-zinc-300 p-2 rounded-lg flex flex-col justify-between">
                              {renderDocumentContent('النسخة 2: نسخة أستاذ(ة) المادة', 1, 1)}
                            </div>
                          </div>
                        )}

                        {pagesPerSheet === 4 && (
                          <div className="grid grid-cols-2 grid-rows-2 gap-2.5 flex-1">
                            {[1, 2, 3, 4].map((idx) => (
                              <div
                                key={idx}
                                className={`border border-dashed ${showCutLine ? 'border-slate-400' : 'border-zinc-300'} p-2 rounded-lg flex flex-col justify-between`}
                              >
                                {renderDocumentContent(`نسخة مصغرة ${idx}`, 1, 1)}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
