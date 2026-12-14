import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Edit3,
  Layers,
  Info,
  QrCode,
  Building2,
  Package,
  Sparkles,
  ExternalLink,
  Save,
  RotateCcw,
  Palette,
  PenTool,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import {
  InventoryItemForPrint,
  PaperFormat,
  PrintSides,
  PrintScope,
  PrintColorMode,
  FinancialTableHeight,
  DuplexOrder,
  QrPayloadMode,
  PrintFontScale,
  PaperMargins,
  CardBorderStyle,
  VersoRowDensity,
  PrintOrientationOption,
  PrintFontFamilyOption,
  PrintLineHeightOption,
  PrintWatermarkOption,
  PrintHeaderStyleOption,
  getPaperFormatCapabilities,
  calculatePrintMetrics,
  INVENTORY_CATEGORIES_1963,
  CATEGORY_C_SECTIONS_1963,
  CATEGORY_A_SECTIONS_1963,
  SPECIAL_CATEGORY_SECTIONS_1963,
  resolveInventoryCardClassification,
  resolveInventoryCardDesignations,
} from '../../services/inventoryCardPrintService';

export interface DidacticOverridesState {
  registryName?: string;
  designationAr?: string;
  designationFr?: string;
  fichier: string;
  section: string;
  characteristics: string;
  accessories: string;
  entryDate: string;
  affectation: string;
}

export type SettingsTabId = 'page' | 'appearance' | 'watermark' | 'header' | 'signatures' | 'fields';

export interface InventoryPrintSettingsDrawerProps {
  showSettingsDrawer: boolean;
  formatCaps: ReturnType<typeof getPaperFormatCapabilities>;
  resolvedOrientation: 'portrait' | 'landscape';
  activeSettingsTab: SettingsTabId;
  setActiveSettingsTab: (tab: SettingsTabId) => void;
  paperFormat: PaperFormat;
  setPaperFormat: (fmt: PaperFormat) => void;
  handlePrintInNewTab: () => void;
  isPrinting: boolean;
  printMetrics: ReturnType<typeof calculatePrintMetrics>;
  applySmartPreset: (preset: 'official_a5' | 'eco_dual' | 'front_audit' | 'blank_batch') => void;
  printScope: PrintScope;
  isBlank: boolean;
  selectedIndex: number;
  setSelectedIndex: React.Dispatch<React.SetStateAction<number>>;
  items: InventoryItemForPrint[];
  currentItem: InventoryItemForPrint;
  orientation: PrintOrientationOption;
  setOrientation: (o: PrintOrientationOption) => void;
  paperMargins: PaperMargins;
  setPaperMargins: (m: PaperMargins) => void;
  gutterMm: number;
  setGutterMm: (mm: number) => void;
  printSides: PrintSides;
  setPrintSides: (s: PrintSides) => void;
  duplexOrder: DuplexOrder;
  setDuplexOrder: (d: DuplexOrder) => void;
  showDualCutLine: boolean;
  setShowDualCutLine: (v: boolean) => void;
  copies: number;
  setCopies: React.Dispatch<React.SetStateAction<number>>;
  fontFamily: PrintFontFamilyOption;
  setFontFamily: (f: PrintFontFamilyOption) => void;
  printFontScale: PrintFontScale;
  setPrintFontScale: (s: PrintFontScale) => void;
  customScalePercent: number;
  setCustomScalePercent: (n: number) => void;
  colorMode: PrintColorMode;
  setColorMode: (m: PrintColorMode) => void;
  setIsEconomical: (v: boolean) => void;
  cardBorderStyle: CardBorderStyle;
  setCardBorderStyle: (s: CardBorderStyle) => void;
  lineHeight: PrintLineHeightOption;
  setLineHeight: (lh: PrintLineHeightOption) => void;
  highContrastBorders: boolean;
  setHighContrastBorders: (v: boolean) => void;
  tableStriped: boolean;
  setTableStriped: (v: boolean) => void;
  compactRows: boolean;
  setCompactRows: (v: boolean) => void;
  printBackgrounds: boolean;
  setPrintBackgrounds: (v: boolean) => void;
  financialTableHeight: FinancialTableHeight;
  setFinancialTableHeight: (h: FinancialTableHeight) => void;
  versoRowDensity: VersoRowDensity;
  setVersoRowDensity: (d: VersoRowDensity) => void;
  lineStyle: 'dotted' | 'solid';
  setLineStyle: (s: 'dotted' | 'solid') => void;
  watermark: PrintWatermarkOption;
  setWatermark: (w: PrintWatermarkOption) => void;
  customWatermarkText: string;
  setCustomWatermarkText: (v: string) => void;
  headerStyle: PrintHeaderStyleOption;
  setHeaderStyle: (s: PrintHeaderStyleOption) => void;
  includeOfficialHeader: boolean;
  setIncludeOfficialHeader: (v: boolean) => void;
  showRepublicHeader: boolean;
  setShowRepublicHeader: (v: boolean) => void;
  showMinistry: boolean;
  setShowMinistry: (v: boolean) => void;
  showInstitutionDetails: boolean;
  setShowInstitutionDetails: (v: boolean) => void;
  showLogo: boolean;
  setShowLogo: (v: boolean) => void;
  showDate: boolean;
  setShowDate: (v: boolean) => void;
  countryOverride: string;
  setCountryOverride: (v: string) => void;
  ministryOverride: string;
  setMinistryOverride: (v: string) => void;
  directorateOverride: string;
  setDirectorateOverride: (v: string) => void;
  schoolNameOverride: string;
  setSchoolNameOverride: (v: string) => void;
  communeOverride: string;
  setCommuneOverride: (v: string) => void;
  laboratoryOverride: string;
  setLaboratoryOverride: (v: string) => void;
  academicYearOverride: string;
  setAcademicYearOverride: (v: string) => void;
  customLogoUrl: string;
  setCustomLogoUrl: (v: string) => void;
  includeStampBox: boolean;
  setIncludeStampBox: (v: boolean) => void;
  includeQrCode: boolean;
  setIncludeQrCode: (v: boolean) => void;
  qrPayloadMode: QrPayloadMode;
  setQrPayloadMode: (m: QrPayloadMode) => void;
  includePageFooter: boolean;
  setIncludePageFooter: (v: boolean) => void;
  showPrintDateTime: boolean;
  setShowPrintDateTime: (v: boolean) => void;
  customDisclaimer: string;
  setCustomDisclaimer: (v: string) => void;
  showSignatures: boolean;
  setShowSignatures: (v: boolean) => void;
  includeCardSignatures: boolean;
  setIncludeCardSignatures: (v: boolean) => void;
  reserveStampSpace: boolean;
  setReserveStampSpace: (v: boolean) => void;
  showEconomist: boolean;
  setShowEconomist: (v: boolean) => void;
  economistTitle: string;
  setEconomistTitle: (v: string) => void;
  showLabManager: boolean;
  setShowLabManager: (v: boolean) => void;
  labManagerTitle: string;
  setLabManagerTitle: (v: string) => void;
  defaultLabRankLabel: string;
  includeSupervisorStamp: boolean;
  setIncludeSupervisorStamp: (v: boolean) => void;
  nazirTitle: string;
  setNazirTitle: (v: string) => void;
  showTeacher: boolean;
  setShowTeacher: (v: boolean) => void;
  teacherTitle: string;
  setTeacherTitle: (v: string) => void;
  showInspector: boolean;
  setShowInspector: (v: boolean) => void;
  inspectorTitle: string;
  setInspectorTitle: (v: string) => void;
  showPrincipal: boolean;
  setShowPrincipal: (v: boolean) => void;
  principalTitle: string;
  setPrincipalTitle: (v: string) => void;
  showPrintTips: boolean;
  setShowPrintTips: React.Dispatch<React.SetStateAction<boolean>>;
  didacticOverrides: DidacticOverridesState;
  setDidacticOverrides: React.Dispatch<React.SetStateAction<DidacticOverridesState>>;
  saveFeedback: string;
  handleSaveAsDefaults: () => void;
  isSaving: boolean;
  handleResetOptions: () => void;
}

export default function InventoryPrintSettingsDrawer({
  showSettingsDrawer,
  formatCaps,
  resolvedOrientation,
  activeSettingsTab,
  setActiveSettingsTab,
  paperFormat,
  setPaperFormat,
  handlePrintInNewTab,
  isPrinting,
  printMetrics,
  applySmartPreset,
  printScope,
  isBlank,
  selectedIndex,
  setSelectedIndex,
  items,
  currentItem,
  orientation,
  setOrientation,
  paperMargins,
  setPaperMargins,
  gutterMm,
  setGutterMm,
  printSides,
  setPrintSides,
  duplexOrder,
  setDuplexOrder,
  showDualCutLine,
  setShowDualCutLine,
  copies,
  setCopies,
  fontFamily,
  setFontFamily,
  printFontScale,
  setPrintFontScale,
  customScalePercent,
  setCustomScalePercent,
  colorMode,
  setColorMode,
  setIsEconomical,
  cardBorderStyle,
  setCardBorderStyle,
  lineHeight,
  setLineHeight,
  highContrastBorders,
  setHighContrastBorders,
  tableStriped,
  setTableStriped,
  compactRows,
  setCompactRows,
  printBackgrounds,
  setPrintBackgrounds,
  financialTableHeight,
  setFinancialTableHeight,
  versoRowDensity,
  setVersoRowDensity,
  lineStyle,
  setLineStyle,
  watermark,
  setWatermark,
  customWatermarkText,
  setCustomWatermarkText,
  headerStyle,
  setHeaderStyle,
  includeOfficialHeader,
  setIncludeOfficialHeader,
  showRepublicHeader,
  setShowRepublicHeader,
  showMinistry,
  setShowMinistry,
  showInstitutionDetails,
  setShowInstitutionDetails,
  showLogo,
  setShowLogo,
  showDate,
  setShowDate,
  countryOverride,
  setCountryOverride,
  ministryOverride,
  setMinistryOverride,
  directorateOverride,
  setDirectorateOverride,
  schoolNameOverride,
  setSchoolNameOverride,
  communeOverride,
  setCommuneOverride,
  laboratoryOverride,
  setLaboratoryOverride,
  academicYearOverride,
  setAcademicYearOverride,
  customLogoUrl,
  setCustomLogoUrl,
  includeStampBox,
  setIncludeStampBox,
  includeQrCode,
  setIncludeQrCode,
  qrPayloadMode,
  setQrPayloadMode,
  includePageFooter,
  setIncludePageFooter,
  showPrintDateTime,
  setShowPrintDateTime,
  customDisclaimer,
  setCustomDisclaimer,
  showSignatures,
  setShowSignatures,
  includeCardSignatures,
  setIncludeCardSignatures,
  reserveStampSpace,
  setReserveStampSpace,
  showEconomist,
  setShowEconomist,
  economistTitle,
  setEconomistTitle,
  showLabManager,
  setShowLabManager,
  labManagerTitle,
  setLabManagerTitle,
  defaultLabRankLabel,
  includeSupervisorStamp,
  setIncludeSupervisorStamp,
  nazirTitle,
  setNazirTitle,
  showTeacher,
  setShowTeacher,
  teacherTitle,
  setTeacherTitle,
  showInspector,
  setShowInspector,
  inspectorTitle,
  setInspectorTitle,
  showPrincipal,
  setShowPrincipal,
  principalTitle,
  setPrincipalTitle,
  showPrintTips,
  setShowPrintTips,
  didacticOverrides,
  setDidacticOverrides,
  saveFeedback,
  handleSaveAsDefaults,
  isSaving,
  handleResetOptions,
}: InventoryPrintSettingsDrawerProps) {
  return (
    <AnimatePresence initial={false}>
      {showSettingsDrawer && (
        <motion.div
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 376, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="bg-surface-container-low border-e border-outline/10 flex flex-col shrink-0 overflow-hidden z-10"
        >
          {/* Top Fixed Summary + 6 Independent Tabs */}
          <div className="p-3 pb-2 border-b border-outline/10 space-y-2.5 shrink-0 bg-surface-container-low">
            {/* Active Paper Format Context Strip */}
            <div className="px-2.5 py-2 rounded-xl bg-surface border border-primary/15 flex items-center justify-between gap-2 text-[10.5px]">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                <span className="font-black text-primary truncate">{formatCaps.paperLabel}</span>
              </div>
              <span className="font-mono font-bold text-on-surface/65 shrink-0 tabular-nums">
                {formatCaps.dimensionsMm} · {resolvedOrientation === 'landscape' ? 'أفقي' : 'عمودي'}
              </span>
            </div>

            {/* 6 Independent Settings Tabs */}
            <div
              role="tablist"
              aria-label="أقسام خيارات الطباعة"
              className="grid grid-cols-3 gap-1 bg-surface p-1 rounded-xl border border-outline/15"
            >
              {[
                { id: 'page', label: 'الصفحة', icon: Layers },
                { id: 'appearance', label: 'المظهر', icon: Palette },
                { id: 'watermark', label: 'العلامة', icon: Sparkles },
                { id: 'header', label: 'الترويسة', icon: Building2 },
                { id: 'signatures', label: 'التوقيعات', icon: PenTool },
                { id: 'fields', label: 'الحقول', icon: Edit3 },
              ].map((tab) => {
                const TabIcon = tab.icon;
                const active = activeSettingsTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveSettingsTab(tab.id as SettingsTabId)}
                    className={`py-1.5 px-1.5 rounded-lg text-[10.5px] font-black transition-all flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-primary text-white shadow-xs'
                        : 'text-on-surface/70 hover:text-primary hover:bg-surface-container-low'
                    }`}
                  >
                    <TabIcon size={12} className="shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Panels Body */}
          <div className="flex-1 overflow-y-auto no-scrollbar p-3.5 space-y-3.5 text-right">
            {/* TAB 1: الصفحة والتخطيط والخط */}
            {activeSettingsTab === 'page' && (
              <div role="tabpanel" className="space-y-3.5">
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-1.5 whitespace-nowrap">
                      <ExternalLink size={14} className="shrink-0" />
                      <span>الطباعة في تبويب مستقل</span>
                    </span>
                    <span className="text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-300 tabular-nums whitespace-nowrap shrink-0">
                      {paperFormat === 'A4_DUAL' ? 'A4 مزدوج' : paperFormat}
                    </span>
                  </div>
                  <p className="text-[10.5px] text-on-surface/70 leading-relaxed">
                    يفتح بطاقة الوسائل التعليمية (عربي/فرنسي) في تبويب متصفح مستقل بكامل العرض للطباعة المباشرة.
                  </p>
                  <button
                    type="button"
                    onClick={handlePrintInNewTab}
                    disabled={isPrinting}
                    className="w-full py-2 px-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-black text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    <ExternalLink size={13} />
                    <span>فتح وطباعة البطاقة في تبويب مستقل</span>
                  </button>
                </div>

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
                      مراجعة أمامية + QR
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

                {/* Item Navigation Selector (if single card) */}
                {printScope === 'single' && !isBlank && (
                  <div className="p-3 bg-surface rounded-2xl border border-primary/15 shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-black text-primary flex items-center gap-1.5">
                        <Package size={14} />
                        <span>التجهيز المحدد للمعاينة</span>
                      </label>
                      <span className="text-[10px] font-mono font-bold text-on-surface/60 bg-surface-container px-2 py-0.5 rounded-full">
                        {selectedIndex + 1} / {items.length}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedIndex(prev => (prev > 0 ? prev - 1 : items.length - 1))}
                        className="p-1.5 rounded-xl bg-surface-container hover:bg-primary hover:text-white transition-all text-xs font-bold border border-outline/10 flex items-center gap-1 cursor-pointer"
                      >
                        <ChevronRight size={14} />
                        <span>السابق</span>
                      </button>
                      <div className="text-[11px] font-black text-primary truncate max-w-[140px] text-center">
                        {currentItem.name}
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedIndex(prev => (prev < items.length - 1 ? prev + 1 : 0))}
                        className="p-1.5 rounded-xl bg-surface-container hover:bg-primary hover:text-white transition-all text-xs font-bold border border-outline/10 flex items-center gap-1 cursor-pointer"
                      >
                        <span>التالي</span>
                        <ChevronLeft size={14} />
                      </button>
                    </div>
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
                )}

                {/* Paper Format */}
                {formatCaps.supportsCardOptions ? (
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-on-surface/80 flex items-center justify-between">
                      <span>مقاس الورق (Format):</span>
                      <span className="text-[10px] text-primary font-mono font-bold">{formatCaps.dimensionsMm}</span>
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
                ) : (
                  <div className="p-2.5 rounded-xl bg-primary/5 border border-primary/20 space-y-1 text-xs">
                    <div className="font-black text-primary">تنسيق جدول السجل العام</div>
                    <p className="text-[10.5px] text-on-surface/70 leading-relaxed">
                      وضع الجدول يطبع افتراضياً على مقاس <b>A4 أفقي (297×210 mm)</b> ويمكنك تغيير الاتجاه أدناه.
                    </p>
                  </div>
                )}

                {/* Orientation */}
                <div className="p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5">
                  <span className="text-[11px] font-black text-on-surface/80 block">اتجاه الورقة (Orientation):</span>
                  <div className="grid grid-cols-3 gap-1">
                    {[
                      { id: 'auto', label: 'تلقائي' },
                      { id: 'portrait', label: 'عمودي' },
                      { id: 'landscape', label: 'أفقي' },
                    ].map(o => (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => setOrientation(o.id as PrintOrientationOption)}
                        className={`py-1.5 px-1 rounded-lg text-[10.5px] font-black border transition-all cursor-pointer text-center ${
                          orientation === o.id
                            ? 'bg-primary text-white border-primary shadow-xs'
                            : 'bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container'
                        }`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Paper Margins */}
                <div className="p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-on-surface/80">هوامش الصفحة:</span>
                    <span className="text-[10px] font-mono font-bold text-primary">{formatCaps.marginMm[paperMargins]}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {[
                      { id: 'narrow', label: 'ضيق' },
                      { id: 'standard', label: 'قياسي' },
                      { id: 'wide', label: 'واسع' },
                    ].map(m => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaperMargins(m.id as PaperMargins)}
                        className={`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${
                          paperMargins === m.id
                            ? 'bg-primary text-white border-primary shadow-xs'
                            : 'bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container'
                        }`}
                      >
                        {m.label} ({formatCaps.marginMm[m.id as PaperMargins]})
                      </button>
                    ))}
                  </div>
                </div>

                {/* Binding Gutter */}
                <div className="p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-on-surface/80">هامش التثقيب والتجليد (Binding Gutter):</span>
                    <span className="text-[10px] font-mono font-black text-primary bg-primary/10 px-1.5 py-0.5 rounded tabular-nums">
                      {gutterMm} mm
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {[0, 5, 10, 15].map(mm => (
                      <button
                        key={mm}
                        type="button"
                        onClick={() => setGutterMm(mm)}
                        className={`py-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer tabular-nums ${
                          gutterMm === mm
                            ? 'bg-primary text-white border-primary shadow-xs'
                            : 'bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container'
                        }`}
                      >
                        {mm === 0 ? 'بدون' : `${mm} مم`}
                      </button>
                    ))}
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    step={1}
                    value={gutterMm}
                    onChange={(e) => setGutterMm(Number(e.target.value))}
                    className="w-full accent-primary cursor-pointer"
                    aria-label="هامش التثقيب والتجليد بالمليمتر"
                  />
                  {gutterMm > 0 && (
                    <p className="text-[10px] font-bold text-on-surface/65 leading-relaxed">
                      تلقائي على الوجهين: <span className="text-primary">اليمين</span> في وجه الصفحة و<span className="text-primary">اليسار</span> في الصفحة الخلفية للورقة.
                    </p>
                  )}
                </div>

                {/* Card Sides + Duplex Ordering + Dual Cut Line */}
                {formatCaps.supportsCardOptions && (
                  <div className="space-y-2">
                    <label className="text-xs font-black text-on-surface/80 flex items-center justify-between">
                      <span>أوجه الطباعة (Recto / Verso):</span>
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

                {formatCaps.supportsDuplexOrdering && printSides === 'both' && (
                  <div className="p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5">
                    <span className="text-[11px] font-black text-on-surface/80 block">
                      ترتيب الوجهين ({paperFormat === 'A4_DUAL' ? 'لكل ورقة مزدوجة' : 'لكل بطاقة'}):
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

                {formatCaps.supportsCutLine && (
                  <label className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-primary/20 cursor-pointer text-xs font-bold text-primary hover:bg-primary/5 transition-colors">
                    <span>إظهار خط القص الفاصل بين البطاقتين</span>
                    <input
                      type="checkbox"
                      checked={showDualCutLine}
                      onChange={(e) => setShowDualCutLine(e.target.checked)}
                      className="rounded text-primary focus:ring-primary h-4 w-4"
                    />
                  </label>
                )}

                {/* Copies Counter */}
                {formatCaps.supportsCardOptions && (
                  <div className="p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black text-on-surface/80">عدد النسخ للطباعة:</span>
                      <span className="text-[10.5px] font-mono font-bold text-primary tabular-nums">{copies} نسخة</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {[1, 2, 3, 5].map(c => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setCopies(c)}
                          className={`py-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer tabular-nums ${
                            copies === c
                              ? 'bg-primary text-white border-primary shadow-xs'
                              : 'bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container'
                          }`}
                        >
                          {c}×
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setCopies(prev => Math.max(1, prev - 1))}
                        className="w-8 h-8 rounded-xl bg-surface-container-low border border-outline/15 flex items-center justify-center font-black text-sm hover:bg-surface-container cursor-pointer"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="1"
                        max="99"
                        value={copies}
                        onChange={(e) => setCopies(Math.max(1, Math.min(99, parseInt(e.target.value) || 1)))}
                        className="flex-1 py-1.5 bg-surface-container-low text-center rounded-xl border border-outline/15 font-bold font-mono text-xs outline-none focus:border-primary"
                      />
                      <button
                        type="button"
                        onClick={() => setCopies(prev => Math.min(99, prev + 1))}
                        className="w-8 h-8 rounded-xl bg-surface-container-low border border-outline/15 flex items-center justify-center font-black text-sm hover:bg-surface-container cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                )}

                {/* Font Family */}
                <div className="p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2">
                  <span className="text-[11px] font-black text-on-surface/80 block">الخط العربي المعتمد (Font Family):</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: 'Cairo', label: 'Cairo (عصري إداري)' },
                      { id: 'Amiri', label: 'Amiri (أميري رسمي)' },
                      { id: 'ManaraDocs', label: 'ManaraDocs (ديواني/أماتي)' },
                      { id: 'system', label: 'خط النظام الافتراضي' },
                    ].map(f => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFontFamily(f.id as PrintFontFamilyOption)}
                        className={`py-1.5 px-2 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-start truncate ${
                          fontFamily === f.id
                            ? 'bg-primary text-white border-primary shadow-xs'
                            : 'bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Base Font Scale */}
                <div className="p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-on-surface/80">حجم الخط الأساسي:</span>
                    <span className="text-[10px] font-mono font-bold text-primary">
                      {(formatCaps.baseFontPt * (printFontScale === 'compact' ? 0.93 : printFontScale === 'large' ? 1.08 : 1)).toFixed(1)}pt
                    </span>
                  </div>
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
                        className={`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${
                          printFontScale === fs.id ? 'bg-primary text-white border-primary' : 'bg-surface-container-low border-outline/15 text-on-surface/70'
                        }`}
                      >
                        {fs.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Scale Percent */}
                <div className="p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-on-surface/80">نسبة ملاءمة النصوص (Scale %):</span>
                    <span className="text-[10px] font-mono font-black text-primary bg-primary/10 px-1.5 py-0.5 rounded tabular-nums">
                      {customScalePercent}%
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    {[75, 90, 100, 110, 125].map(pct => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setCustomScalePercent(pct)}
                        className={`py-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer tabular-nums ${
                          customScalePercent === pct
                            ? 'bg-primary text-white border-primary shadow-xs'
                            : 'bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container'
                        }`}
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                  <input
                    type="range"
                    min={60}
                    max={140}
                    step={2}
                    value={customScalePercent}
                    onChange={(e) => setCustomScalePercent(Number(e.target.value))}
                    className="w-full accent-primary cursor-pointer"
                    aria-label="نسبة ملاءمة النصوص بالمئة"
                  />
                </div>
              </div>
            )}

            {/* TAB 2: المظهر والألوان والحدود */}
            {activeSettingsTab === 'appearance' && (
              <div role="tabpanel" className="space-y-3">
                <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2">
                  <span className="text-xs font-black text-primary block">
                    نمط الألوان واستهلاك الحبر:
                  </span>
                  <div className="grid grid-cols-3 gap-1">
                    <button
                      type="button"
                      onClick={() => { setColorMode('color'); setIsEconomical(false); }}
                      className={`py-2 px-1 rounded-lg text-[10.5px] font-black border transition-all cursor-pointer text-center ${
                        colorMode === 'color'
                          ? 'bg-primary text-white border-primary shadow-xs'
                          : 'bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container'
                      }`}
                    >
                      ملون رسمي
                    </button>
                    <button
                      type="button"
                      onClick={() => { setColorMode('grayscale'); setIsEconomical(true); }}
                      className={`py-2 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${
                        colorMode === 'grayscale'
                          ? 'bg-zinc-800 text-white border-zinc-900 shadow-xs'
                          : 'bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container'
                      }`}
                    >
                      تدرج رمادي
                    </button>
                    <button
                      type="button"
                      onClick={() => { setColorMode('bw'); setIsEconomical(true); }}
                      className={`py-2 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${
                        colorMode === 'bw'
                          ? 'bg-black text-white border-black shadow-xs'
                          : 'bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container'
                      }`}
                    >
                      أبيض وأسود
                    </button>
                  </div>
                </div>

                {formatCaps.supportsCardOptions && (
                  <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2">
                    <span className="text-[11px] font-black text-on-surface/80 block">
                      نمط الإطار الخارجي للبطاقة ({paperFormat}):
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { id: 'classic', label: 'كلاسيكي قياسي' },
                        { id: 'double', label: 'إطار مزدوج رسمي' },
                        { id: 'minimal', label: 'خط خفيف 1px' },
                        { id: 'high_contrast', label: 'تباين عالٍ 2.5px' },
                      ].map(bs => (
                        <button
                          key={bs.id}
                          type="button"
                          onClick={() => setCardBorderStyle(bs.id as CardBorderStyle)}
                          className={`py-1.5 px-2 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${
                            cardBorderStyle === bs.id
                              ? 'bg-primary text-white border-primary shadow-xs'
                              : 'bg-surface-container-low border-outline/15 text-on-surface/70'
                          }`}
                        >
                          {bs.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2">
                  <span className="text-[11px] font-black text-on-surface/80 block">تباعد الأسطر (Line Height):</span>
                  <div className="grid grid-cols-3 gap-1">
                    {[
                      { id: 'compact', label: 'مضغوط (1.15)' },
                      { id: 'normal', label: 'قياسي (1.25)' },
                      { id: 'relaxed', label: 'مريح (1.45)' },
                    ].map(lh => (
                      <button
                        key={lh.id}
                        type="button"
                        onClick={() => setLineHeight(lh.id as PrintLineHeightOption)}
                        className={`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${
                          lineHeight === lh.id
                            ? 'bg-primary text-white border-primary shadow-xs'
                            : 'bg-surface-container-low border-outline/15 text-on-surface/70'
                        }`}
                      >
                        {lh.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2">
                  <span className="text-[11px] font-black text-primary block">خيارات الجداول والخلفيات:</span>
                  <label className="flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80">
                    <span>حدود بارزة عالية التباين (High Contrast)</span>
                    <input
                      type="checkbox"
                      checked={highContrastBorders}
                      onChange={(e) => setHighContrastBorders(e.target.checked)}
                      className="rounded text-primary focus:ring-primary h-4 w-4"
                    />
                  </label>
                  <label className="flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2">
                    <span>تظليل الصفوف المتناوبة في الجداول (Striped)</span>
                    <input
                      type="checkbox"
                      checked={tableStriped}
                      onChange={(e) => setTableStriped(e.target.checked)}
                      className="rounded text-primary focus:ring-primary h-4 w-4"
                    />
                  </label>
                  <label className="flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2">
                    <span>ضغط ارتفاع صفوف الجداول (Compact Rows)</span>
                    <input
                      type="checkbox"
                      checked={compactRows}
                      onChange={(e) => setCompactRows(e.target.checked)}
                      className="rounded text-primary focus:ring-primary h-4 w-4"
                    />
                  </label>
                  <label className="flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2">
                    <span>طباعة الخلفيات والتظليل الملون (Backgrounds)</span>
                    <input
                      type="checkbox"
                      checked={printBackgrounds}
                      onChange={(e) => setPrintBackgrounds(e.target.checked)}
                      className="rounded text-primary focus:ring-primary h-4 w-4"
                    />
                  </label>
                </div>

                {formatCaps.supportsCardOptions && (
                  <>
                    <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black text-on-surface/80">ارتفاع جدول القيد المالي (5 صفوف):</span>
                        <span className="text-[10px] font-mono font-bold text-primary">
                          {formatCaps.financeRowHeightPx[financialTableHeight]}px
                        </span>
                      </div>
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
                            className={`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${
                              financialTableHeight === h.id
                                ? 'bg-primary text-white border-primary shadow-xs'
                                : 'bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container'
                            }`}
                          >
                            {h.label} ({formatCaps.financeRowHeightPx[h.id as FinancialTableHeight]}px)
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black text-on-surface/80">كثافة أسطر الظهر الخلفي (Verso):</span>
                        <span className="text-[10px] font-mono font-bold text-primary">
                          {formatCaps.versoRows[versoRowDensity].priseEnCharge}+{formatCaps.versoRows[versoRowDensity].affectation}+{formatCaps.versoRows[versoRowDensity].reforme} سطر
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        {[
                          { id: 'compact', label: 'مكثف' },
                          { id: 'standard', label: 'قياسي' },
                          { id: 'spacious', label: 'مريح' },
                        ].map(vd => (
                          <button
                            key={vd.id}
                            type="button"
                            onClick={() => setVersoRowDensity(vd.id as VersoRowDensity)}
                            className={`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${
                              versoRowDensity === vd.id
                                ? 'bg-primary text-white border-primary shadow-xs'
                                : 'bg-surface-container-low border-outline/15 text-on-surface/70'
                            }`}
                          >
                            {vd.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 space-y-2">
                  <span className="text-xs font-black text-amber-800 dark:text-amber-300 block">
                    تنسيق أسطر الكتابة والحقول الفارغة:
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setLineStyle('dotted')}
                      className={`py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        lineStyle === 'dotted' ? 'bg-amber-600 text-white border-amber-600' : 'bg-surface border-outline/15'
                      }`}
                    >
                      أسطر منقطة (...)
                    </button>
                    <button
                      type="button"
                      onClick={() => setLineStyle('solid')}
                      className={`py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        lineStyle === 'solid' ? 'bg-amber-600 text-white border-amber-600' : 'bg-surface border-outline/15'
                      }`}
                    >
                      أسطر متصلة (___)
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: العلامة المائية */}
            {activeSettingsTab === 'watermark' && (
              <div role="tabpanel" className="space-y-3">
                <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2.5">
                  <span className="text-xs font-black text-primary block">
                    العلامة المائية للوثيقة (Watermark):
                  </span>
                  <p className="text-[10.5px] text-on-surface/65 leading-relaxed">
                    تُطبع بشكل مائل وخفيف في خلفية كل صفحة أو بطاقة دون التأثير على وضوح البيانات.
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: 'none', label: 'بدون علامة' },
                      { id: 'official', label: 'رسمي — OFFICIAL' },
                      { id: 'draft', label: 'مسودة عمل — DRAFT' },
                      { id: 'confidential', label: 'سري للغاية — CONF' },
                      { id: 'certified', label: 'للمصادقة — CERTIFIED' },
                      { id: 'lab_copy', label: 'خاص بالمخبر — LAB' },
                      { id: 'custom', label: 'نص مخصص...' },
                    ].map(wm => (
                      <button
                        key={wm.id}
                        type="button"
                        onClick={() => setWatermark(wm.id as PrintWatermarkOption)}
                        className={`py-2 px-2 rounded-xl text-[10.5px] font-black border transition-all cursor-pointer text-start truncate ${
                          watermark === wm.id
                            ? 'bg-primary text-white border-primary shadow-xs'
                            : 'bg-surface-container-low border-outline/15 text-on-surface/75 hover:bg-surface-container'
                        }`}
                      >
                        {wm.label}
                      </button>
                    ))}
                  </div>

                  {watermark === 'custom' && (
                    <div className="pt-2 border-t border-outline/10 space-y-1.5">
                      <label className="text-[11px] font-black text-on-surface/80 block">
                        نص العلامة المائية المخصصة:
                      </label>
                      <input
                        type="text"
                        placeholder="مثال: نسخة أرشيف المخبر 2026"
                        value={customWatermarkText}
                        onChange={(e) => setCustomWatermarkText(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-xl border border-outline/15 bg-surface-container-low text-xs font-bold outline-none focus:border-primary"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: الترويسة والشعار و QR والتذييل */}
            {activeSettingsTab === 'header' && (
              <div role="tabpanel" className="space-y-3">
                <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2">
                  <span className="text-xs font-black text-primary block">طراز الترويسة (Header Style):</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: 'official', label: 'رسمي مزدوج (الجمهورية)' },
                      { id: 'compact', label: 'مختصر أفقي' },
                      { id: 'modern', label: 'عصري بفاصل' },
                      { id: 'minimal', label: 'بسيط نظيف' },
                    ].map(hs => (
                      <button
                        key={hs.id}
                        type="button"
                        onClick={() => setHeaderStyle(hs.id as PrintHeaderStyleOption)}
                        className={`py-1.5 px-2 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${
                          headerStyle === hs.id
                            ? 'bg-primary text-white border-primary shadow-xs'
                            : 'bg-surface-container-low border-outline/15 text-on-surface/70'
                        }`}
                      >
                        {hs.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2">
                  <span className="text-[11px] font-black text-primary block">عناصر الترويسة الظاهرة:</span>
                  {formatCaps.supportsCardOptions && (
                    <label className="flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80">
                      <span>شريط الترويسة العلوي للبطاقة</span>
                      <input
                        type="checkbox"
                        checked={includeOfficialHeader}
                        onChange={(e) => setIncludeOfficialHeader(e.target.checked)}
                        className="rounded text-primary focus:ring-primary h-4 w-4"
                      />
                    </label>
                  )}
                  <label className="flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2">
                    <span>شعار الجمهورية الجزائرية</span>
                    <input
                      type="checkbox"
                      checked={showRepublicHeader}
                      onChange={(e) => setShowRepublicHeader(e.target.checked)}
                      className="rounded text-primary focus:ring-primary h-4 w-4"
                    />
                  </label>
                  <label className="flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2">
                    <span>اسم الوزارة الوصية</span>
                    <input
                      type="checkbox"
                      checked={showMinistry}
                      onChange={(e) => setShowMinistry(e.target.checked)}
                      className="rounded text-primary focus:ring-primary h-4 w-4"
                    />
                  </label>
                  <label className="flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2">
                    <span>تفاصيل المديرية والمؤسسة والمخبر</span>
                    <input
                      type="checkbox"
                      checked={showInstitutionDetails}
                      onChange={(e) => setShowInstitutionDetails(e.target.checked)}
                      className="rounded text-primary focus:ring-primary h-4 w-4"
                    />
                  </label>
                  <label className="flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2">
                    <span>شعار الوزارة / المؤسسة (Logo)</span>
                    <input
                      type="checkbox"
                      checked={showLogo}
                      onChange={(e) => setShowLogo(e.target.checked)}
                      className="rounded text-primary focus:ring-primary h-4 w-4"
                    />
                  </label>
                  <label className="flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2">
                    <span>السنة الدراسية والتاريخ في الترويسة</span>
                    <input
                      type="checkbox"
                      checked={showDate}
                      onChange={(e) => setShowDate(e.target.checked)}
                      className="rounded text-primary focus:ring-primary h-4 w-4"
                    />
                  </label>
                </div>

                <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2">
                  <span className="text-[11px] font-black text-on-surface/80 block">تحرير نصوص الترويسة والشعار:</span>
                  <input
                    type="text"
                    placeholder="الدولة (الجمهورية...)"
                    value={countryOverride}
                    onChange={(e) => setCountryOverride(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                  />
                  <input
                    type="text"
                    placeholder="الوزارة الوصية"
                    value={ministryOverride}
                    onChange={(e) => setMinistryOverride(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                  />
                  <input
                    type="text"
                    placeholder="مديرية التربية"
                    value={directorateOverride}
                    onChange={(e) => setDirectorateOverride(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                  />
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      placeholder="اسم المؤسسة"
                      value={schoolNameOverride}
                      onChange={(e) => setSchoolNameOverride(e.target.value)}
                      className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                    />
                    <input
                      type="text"
                      placeholder="البلدية"
                      value={communeOverride}
                      onChange={(e) => setCommuneOverride(e.target.value)}
                      className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      placeholder="اسم المخبر"
                      value={laboratoryOverride}
                      onChange={(e) => setLaboratoryOverride(e.target.value)}
                      className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                    />
                    <input
                      type="text"
                      placeholder="السنة الدراسية"
                      value={academicYearOverride}
                      onChange={(e) => setAcademicYearOverride(e.target.value)}
                      className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="رابط شعار مخصص (اختياري — الافتراضي شعار الوزارة)"
                    value={customLogoUrl}
                    onChange={(e) => setCustomLogoUrl(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                    dir="ltr"
                  />
                </div>

                {formatCaps.supportsCardOptions && (
                  <div className="p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2">
                    <label className="flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80 pb-2 border-b border-outline/10">
                      <span>إظهار نص ختم المؤسسة داخل العمود (Cachet)</span>
                      <input
                        type="checkbox"
                        checked={includeStampBox}
                        onChange={(e) => setIncludeStampBox(e.target.checked)}
                        className="rounded text-primary focus:ring-primary h-4 w-4"
                      />
                    </label>

                    <label className="flex items-center justify-between cursor-pointer text-xs font-bold text-on-surface/80">
                      <span className="flex items-center gap-1.5">
                        <QrCode size={14} className="text-primary" />
                        <span>رمز QR (يسار الترويسة العلوية)</span>
                        <span className="text-[9.5px] font-mono text-primary bg-primary/10 px-1.5 py-0.5 rounded">
                          {formatCaps.qrSizePx}px
                        </span>
                      </span>
                      <input
                        type="checkbox"
                        checked={includeQrCode}
                        onChange={(e) => setIncludeQrCode(e.target.checked)}
                        className="rounded text-primary focus:ring-primary h-4 w-4"
                      />
                    </label>

                    {includeQrCode && (
                      <div className="pt-2 border-t border-outline/10 space-y-1.5">
                        <span className="text-[11px] font-black text-on-surface/75 block">محتوى بيانات رمز QR:</span>
                        <div className="grid grid-cols-2 gap-1">
                          <button
                            type="button"
                            onClick={() => setQrPayloadMode('short')}
                            className={`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${
                              qrPayloadMode === 'short' ? 'bg-primary text-white border-primary' : 'bg-surface-container-low border-outline/15 text-on-surface/70'
                            }`}
                          >
                            مختصر (الرقم + الاسم)
                          </button>
                          <button
                            type="button"
                            onClick={() => setQrPayloadMode('full')}
                            className={`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${
                              qrPayloadMode === 'full' ? 'bg-primary text-white border-primary' : 'bg-surface-container-low border-outline/15 text-on-surface/70'
                            }`}
                          >
                            شامل (الموقع + السعر)
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2">
                  <label className="flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80">
                    <span>ترقيم الصفحات وتاريخ الطباعة أسفل الورقة</span>
                    <input
                      type="checkbox"
                      checked={includePageFooter}
                      onChange={(e) => setIncludePageFooter(e.target.checked)}
                      className="rounded text-primary focus:ring-primary h-4 w-4"
                    />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2">
                    <span>إظهار وقت الطباعة الدقيق مع التاريخ</span>
                    <input
                      type="checkbox"
                      checked={showPrintDateTime}
                      onChange={(e) => setShowPrintDateTime(e.target.checked)}
                      className="rounded text-primary focus:ring-primary h-4 w-4"
                    />
                  </label>
                  <div className="pt-2 border-t border-outline/10 space-y-1">
                    <span className="text-[10.5px] font-black text-on-surface/75 block">ملاحظة أو تنبيه إداري أسفل الورقة:</span>
                    <input
                      type="text"
                      placeholder="مثال: وثيقة أصلية معتمدة لجرد المخبر"
                      value={customDisclaimer}
                      onChange={(e) => setCustomDisclaimer(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: التوقيعات والتأشيرات */}
            {activeSettingsTab === 'signatures' && (
              <div role="tabpanel" className="space-y-3">
                <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2.5">
                  <label className="flex items-center justify-between cursor-pointer text-xs font-black text-primary">
                    <span>تفعيل شريط التأشيرات والتوقيعات</span>
                    <input
                      type="checkbox"
                      checked={showSignatures}
                      onChange={(e) => setShowSignatures(e.target.checked)}
                      className="rounded text-primary focus:ring-primary h-4 w-4"
                    />
                  </label>

                  {formatCaps.supportsCardOptions && (
                    <label className="flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2">
                      <span>إظهار شريط التوقيعات أسفل البطاقة الفردية أيضاً</span>
                      <input
                        type="checkbox"
                        checked={includeCardSignatures}
                        onChange={(e) => setIncludeCardSignatures(e.target.checked)}
                        disabled={!showSignatures}
                        className="rounded text-primary focus:ring-primary h-4 w-4 disabled:opacity-40"
                      />
                    </label>
                  )}

                  <label className="flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2">
                    <span>حجز مساحة دائرية للختم الرسمي (Stamp Space)</span>
                    <input
                      type="checkbox"
                      checked={reserveStampSpace}
                      onChange={(e) => setReserveStampSpace(e.target.checked)}
                      disabled={!showSignatures}
                      className="rounded text-primary focus:ring-primary h-4 w-4 disabled:opacity-40"
                    />
                  </label>
                </div>

                {showSignatures && (
                  <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2.5">
                    <span className="text-[11px] font-black text-on-surface/80 block">الموقعون وتخصيص صفاتهم:</span>

                    {[
                      { checked: showEconomist, setChecked: setShowEconomist, title: economistTitle, setTitle: setEconomistTitle, label: 'المقتصد' },
                      { checked: showLabManager, setChecked: setShowLabManager, title: labManagerTitle, setTitle: setLabManagerTitle, label: defaultLabRankLabel },
                      { checked: includeSupervisorStamp, setChecked: setIncludeSupervisorStamp, title: nazirTitle, setTitle: setNazirTitle, label: 'الناظر' },
                      { checked: showTeacher, setChecked: setShowTeacher, title: teacherTitle, setTitle: setTeacherTitle, label: 'الأستاذ المؤطر' },
                      { checked: showInspector, setChecked: setShowInspector, title: inspectorTitle, setTitle: setInspectorTitle, label: 'مفتش المادة' },
                      { checked: showPrincipal, setChecked: setShowPrincipal, title: principalTitle, setTitle: setPrincipalTitle, label: 'مدير المؤسسة' },
                    ].map((signer, idx) => (
                      <div key={signer.label} className={`space-y-1.5 ${idx > 0 ? 'pt-2 border-t border-outline/10' : ''}`}>
                        <label className="flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/85">
                          <span>{signer.label}</span>
                          <input
                            type="checkbox"
                            checked={signer.checked}
                            onChange={(e) => signer.setChecked(e.target.checked)}
                            className="rounded text-primary focus:ring-primary h-4 w-4"
                          />
                        </label>
                        {signer.checked && (
                          <input
                            type="text"
                            value={signer.title}
                            onChange={(e) => signer.setTitle(e.target.value)}
                            className="w-full px-2.5 py-1 rounded-lg border border-outline/15 bg-surface-container-low text-[10.5px] font-bold outline-none focus:border-primary"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowPrintTips(prev => !prev)}
                    className="w-full text-right text-[11px] font-bold text-primary hover:underline flex items-center justify-between cursor-pointer"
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
                      <p>• <b>الطباعة على وجهين:</b> اختر (الوجهان معاً) واضبط الطابعة على Flip on short edge.</p>
                      <p>• <b>A4 مزدوج:</b> بطاقتان A5 في ورقة واحدة مع ترقيم موحد أسفل الورقة وخط قص اختياري.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 6: تخصيص الحقول */}
            {activeSettingsTab === 'fields' && (
              <div role="tabpanel" className="space-y-3">
                {printScope === 'table' ? (
                  <div className="p-3 rounded-2xl bg-surface border border-outline/15 text-xs text-on-surface/70 leading-relaxed">
                    حقول التخصيص (الفهرس، الفرع، الخصائص، اللواحق) خاصة بنماذج البطاقات الفردية والمزدوجة (A5 / A4 / A4 مزدوج).
                  </div>
                ) : (
                  <div className="p-3 bg-surface rounded-2xl border border-primary/15 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-primary">
                        تخصيص حقول البطاقة (اختياري)
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const resolvedClass = resolveInventoryCardClassification(currentItem);
                            const resolvedNames = resolveInventoryCardDesignations(currentItem);
                            setDidacticOverrides(prev => ({
                              ...prev,
                              registryName: prev.registryName || (!resolvedNames.isBlank ? resolvedNames.registryName : ''),
                              designationAr: prev.designationAr || (!resolvedNames.isBlank ? resolvedNames.approvedAr : ''),
                              designationFr: prev.designationFr || (!resolvedNames.isBlank ? resolvedNames.fr : ''),
                              fichier: prev.fichier || resolvedClass.fichier,
                              section: prev.section || resolvedClass.section,
                              affectation: prev.affectation || currentItem.location || 'مخبر الوسائل التعليمية',
                            }));
                          }}
                          className="text-[10px] font-black text-primary hover:underline cursor-pointer whitespace-nowrap"
                        >
                          اقتراح تلقائي
                        </button>
                        <button
                          type="button"
                          onClick={() => setDidacticOverrides({
                            registryName: '',
                            designationAr: '',
                            designationFr: '',
                            fichier: '',
                            section: '',
                            characteristics: '',
                            accessories: '',
                            entryDate: '',
                            affectation: '',
                          })}
                          className="text-[10px] font-bold text-on-surface/55 hover:text-error cursor-pointer whitespace-nowrap"
                        >
                          مسح
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5 p-2 rounded-xl bg-surface-container-low/60 border border-outline/10">
                      <span className="text-[10.5px] font-black text-on-surface/80 block">
                        التعيين / DÉSIGNATION (أحرف طباعية كبيرة)
                      </span>
                      <label className="block space-y-0.5">
                        <span className="text-[10px] font-bold text-on-surface/65">
                          التسمية حسب سجل الجرد العام (تعيين الشيء)
                        </span>
                        <input
                          type="text"
                          dir="auto"
                          placeholder="كما وردت في سجل الجرد العام"
                          value={didacticOverrides.registryName || ''}
                          onChange={(e) => setDidacticOverrides(prev => ({ ...prev, registryName: e.target.value }))}
                          className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface text-[11px] font-bold outline-none focus:border-primary"
                        />
                      </label>
                      <label className="block space-y-0.5">
                        <span className="text-[10px] font-bold text-on-surface/65">
                          التسمية المعتمدة (عربي)
                        </span>
                        <input
                          type="text"
                          dir="rtl"
                          placeholder="التسمية المعتمدة باللغة العربية"
                          value={didacticOverrides.designationAr || ''}
                          onChange={(e) => setDidacticOverrides(prev => ({ ...prev, designationAr: e.target.value }))}
                          className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface text-[11px] font-bold outline-none focus:border-primary"
                        />
                      </label>
                      <label className="block space-y-0.5">
                        <span className="text-[10px] font-bold text-on-surface/65">
                          التسمية بالفرنسية (Lettres Capitales)
                        </span>
                        <input
                          type="text"
                          dir="ltr"
                          placeholder="DÉSIGNATION EN LETTRES CAPITALES"
                          value={didacticOverrides.designationFr || ''}
                          onChange={(e) => setDidacticOverrides(prev => ({ ...prev, designationFr: e.target.value }))}
                          className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface text-[11px] font-bold uppercase text-left outline-none focus:border-primary"
                        />
                      </label>
                    </div>

                    <div className="space-y-1.5 p-2 rounded-xl bg-surface-container-low/60 border border-outline/10">
                      <span className="text-[10.5px] font-black text-on-surface/80 block">
                        الفهرس والفرع (منشور 13 ديسمبر 1963 — TE SD 10 N 2145)
                      </span>
                      {(() => {
                        const liveClass = resolveInventoryCardClassification(currentItem, {
                          fichier: didacticOverrides.fichier,
                          section: didacticOverrides.section,
                        });
                        return (
                          <div className="p-2 rounded-lg bg-primary/5 border border-primary/15 text-[10px] leading-snug space-y-0.5">
                            <div className="flex items-center justify-between gap-2 font-black text-primary">
                              <span>{liveClass.fichierAr}</span>
                              <span dir="ltr" className="font-mono text-[9.5px]">{liveClass.sectionCode}</span>
                            </div>
                            <div className="text-on-surface/75 font-bold">
                              {liveClass.sectionsScopeAr} · {liveClass.copiesNoteAr} ({liveClass.cardColorAr})
                            </div>
                            <div className="text-on-surface/55 font-medium" dir="ltr">
                              Format 13,5 × 21 cm · {liveClass.copiesNoteFr} ({liveClass.cardColorFr})
                            </div>
                          </div>
                        );
                      })()}
                      <label className="block space-y-0.5">
                        <span className="text-[10px] font-bold text-on-surface/65">الفهرس / Fichier (A · B · C · D)</span>
                        <select
                          aria-label="الفهرس / Fichier"
                          value={
                            !didacticOverrides.fichier
                              ? ''
                              : Object.values(INVENTORY_CATEGORIES_1963).some((c) => c.displayBilingual === didacticOverrides.fichier)
                                ? didacticOverrides.fichier
                                : '__custom__'
                          }
                          onChange={(e) => {
                            const v = e.target.value;
                            if (v === '__custom__') return;
                            setDidacticOverrides(prev => {
                              const next = { ...prev, fichier: v };
                              if (v === INVENTORY_CATEGORIES_1963.B.displayBilingual) {
                                next.section = SPECIAL_CATEGORY_SECTIONS_1963[0].displayBilingual;
                              } else if (v === INVENTORY_CATEGORIES_1963.D.displayBilingual && !prev.section) {
                                next.section = SPECIAL_CATEGORY_SECTIONS_1963[1].displayBilingual;
                              }
                              return next;
                            });
                          }}
                          className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface text-[10.5px] font-bold outline-none focus:border-primary cursor-pointer"
                        >
                          <option value="">تلقائي (الفئة جـ — الوسائل التعليمية C1 إلى C11+)</option>
                          {(['C', 'A', 'B', 'D'] as const).map((code) => {
                            const cat = INVENTORY_CATEGORIES_1963[code];
                            return (
                              <option key={cat.code} value={cat.displayBilingual}>
                                {cat.dropdownLabel}
                              </option>
                            );
                          })}
                          {Boolean(didacticOverrides.fichier) &&
                            !Object.values(INVENTORY_CATEGORIES_1963).some((c) => c.displayBilingual === didacticOverrides.fichier) && (
                              <option value="__custom__">مخصص: {didacticOverrides.fichier}</option>
                            )}
                        </select>
                      </label>

                      <label className="block space-y-0.5">
                        <span className="text-[10px] font-bold text-on-surface/65">الفرع / Section (A1–A14 · B · C1–C11+ · D)</span>
                        <select
                          aria-label="الفرع / Section"
                          value={
                            !didacticOverrides.section
                              ? ''
                              : [
                                  ...CATEGORY_C_SECTIONS_1963,
                                  ...CATEGORY_A_SECTIONS_1963,
                                  ...SPECIAL_CATEGORY_SECTIONS_1963,
                                ].some((s) => s.displayBilingual === didacticOverrides.section)
                                ? didacticOverrides.section
                                : '__custom__'
                          }
                          onChange={(e) => {
                            const v = e.target.value;
                            if (v === '__custom__') return;
                            setDidacticOverrides(prev => ({ ...prev, section: v }));
                          }}
                          className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface text-[10.5px] font-bold outline-none focus:border-primary cursor-pointer"
                        >
                          <option value="">استنتاج تلقائي (C1–C11+ / A1–A14 حسب التجهيز)</option>
                          <optgroup label="الفئة (جـ) — الوسائل التعليمية (الأقسام C1 إلى C11+)">
                            {CATEGORY_C_SECTIONS_1963.map((sec) => (
                              <option key={sec.code} value={sec.displayBilingual}>
                                {sec.dropdownLabel}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="الفئة (أ) — الأثاث المعتاد (الأقسام A1 إلى A14)">
                            {CATEGORY_A_SECTIONS_1963.map((sec) => (
                              <option key={sec.code} value={sec.displayBilingual}>
                                {sec.dropdownLabel}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="الفئة (ب) والفئة (د) — المكتبة والورشات">
                            {SPECIAL_CATEGORY_SECTIONS_1963.map((sec) => (
                              <option key={sec.code} value={sec.displayBilingual}>
                                {sec.dropdownLabel}
                              </option>
                            ))}
                          </optgroup>
                          {Boolean(didacticOverrides.section) &&
                            ![
                              ...CATEGORY_C_SECTIONS_1963,
                              ...CATEGORY_A_SECTIONS_1963,
                              ...SPECIAL_CATEGORY_SECTIONS_1963,
                            ].some((s) => s.displayBilingual === didacticOverrides.section) && (
                              <option value="__custom__">مخصص: {didacticOverrides.section}</option>
                            )}
                        </select>
                      </label>

                      <input
                        type="text"
                        placeholder="أو أدخل فرعاً إضافياً / مخصصاً (مثال: C12 — الإعلام الآلي / D14 — ورشة الميكانيك)"
                        value={didacticOverrides.section}
                        onChange={(e) => setDidacticOverrides(prev => ({ ...prev, section: e.target.value }))}
                        className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface text-[10.5px] font-bold outline-none focus:border-primary"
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
              </div>
            )}
          </div>

          {/* Sticky Drawer Footer: Save Defaults & Reset */}
          <div className="p-3 border-t border-outline/10 bg-surface space-y-2 shrink-0">
            {saveFeedback && (
              <div className="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-800 dark:text-emerald-300 text-[11px] font-black text-center">
                {saveFeedback}
              </div>
            )}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={handleSaveAsDefaults}
                disabled={isSaving}
                className="py-2 px-2.5 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary border border-primary/25 font-black text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <Save size={13} />
                <span>{isSaving ? 'جاري الحفظ...' : 'حفظ كافتراضي'}</span>
              </button>
              <button
                type="button"
                onClick={handleResetOptions}
                className="py-2 px-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface/75 border border-outline/15 font-black text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw size={13} />
                <span>استعادة الافتراضي</span>
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
