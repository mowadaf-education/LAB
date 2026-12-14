import React from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import {
  InventoryItemForPrint,
  PaperFormat,
  PrintScope,
  PrintColorMode,
  FinancialTableHeight,
  QrPayloadMode,
  PaperMargins,
  CardBorderStyle,
  VersoRowDensity,
  PrintHeaderStyleOption,
  getPaperFormatCapabilities,
  calculatePrintMetrics,
  resolveInventoryCardClassification,
  resolveInventoryCardDesignations,
} from '../../services/inventoryCardPrintService';
import { DidacticOverridesState } from './InventoryPrintSettingsDrawer';

export interface InventoryPrintPreviewPaneProps {
  printScope: PrintScope;
  activeSide: 'front' | 'back';
  setActiveSide: (s: 'front' | 'back') => void;
  gutterMm: number;
  tablePreviewSide: 'front' | 'back';
  setTablePreviewSide: (s: 'front' | 'back') => void;
  printMetrics: ReturnType<typeof calculatePrintMetrics>;
  items: InventoryItemForPrint[];
  selectedIndex: number;
  isBlank: boolean;
  copies: number;
  currentItem: InventoryItemForPrint;
  zoom: number;
  setZoom: React.Dispatch<React.SetStateAction<number>>;
  previewScrollRef: React.RefObject<HTMLDivElement | null>;
  effectivePreviewSide: 'front' | 'back';
  simDim: { w: string; h: string; isLandscape: boolean };
  formatCaps: ReturnType<typeof getPaperFormatCapabilities>;
  paperMargins: PaperMargins;
  highContrastBorders: boolean;
  colorMode: PrintColorMode;
  previewFontFamilyCss: string;
  previewLineHeightValue: number;
  sp: (pt: number) => string;
  resolvedWatermarkLabel: string;
  includeOfficialHeader: boolean;
  headerStyle: PrintHeaderStyleOption;
  showInstitutionDetails: boolean;
  activeDirectorate: string;
  formattedSchool: string;
  laboratoryOverride: string;
  showLogo: boolean;
  logoSrc: string;
  showRepublicHeader: boolean;
  countryOverride: string;
  showMinistry: boolean;
  ministryOverride: string;
  showDate: boolean;
  activeAcademicYear: string;
  printBackgrounds: boolean;
  compactRows: boolean;
  tableStriped: boolean;
  previewSigners: Array<{ title: string }>;
  reserveStampSpace: boolean;
  includePageFooter: boolean;
  customDisclaimer: string;
  currentPrintStamp: string;
  paperFormat: PaperFormat;
  cardBorderStyle: CardBorderStyle;
  financialTableHeight: FinancialTableHeight;
  versoRowDensity: VersoRowDensity;
  qrPayloadMode: QrPayloadMode;
  activeSchoolName: string;
  lineStyle: 'dotted' | 'solid';
  includeQrCode: boolean;
  includeStampBox: boolean;
  didacticOverrides: DidacticOverridesState;
  includeCardSignatures: boolean;
  showDualCutLine: boolean;
}

export default function InventoryPrintPreviewPane({
  printScope,
  activeSide,
  setActiveSide,
  gutterMm,
  tablePreviewSide,
  setTablePreviewSide,
  printMetrics,
  items,
  selectedIndex,
  isBlank,
  copies,
  currentItem,
  zoom,
  setZoom,
  previewScrollRef,
  effectivePreviewSide,
  simDim,
  formatCaps,
  paperMargins,
  highContrastBorders,
  colorMode,
  previewFontFamilyCss,
  previewLineHeightValue,
  sp,
  resolvedWatermarkLabel,
  includeOfficialHeader,
  headerStyle,
  showInstitutionDetails,
  activeDirectorate,
  formattedSchool,
  laboratoryOverride,
  showLogo,
  logoSrc,
  showRepublicHeader,
  countryOverride,
  showMinistry,
  ministryOverride,
  showDate,
  activeAcademicYear,
  printBackgrounds,
  compactRows,
  tableStriped,
  previewSigners,
  reserveStampSpace,
  includePageFooter,
  customDisclaimer,
  currentPrintStamp,
  paperFormat,
  cardBorderStyle,
  financialTableHeight,
  versoRowDensity,
  qrPayloadMode,
  activeSchoolName,
  lineStyle,
  includeQrCode,
  includeStampBox,
  didacticOverrides,
  includeCardSignatures,
  showDualCutLine,
}: InventoryPrintPreviewPaneProps) {
  return (
    <div className="flex-1 min-w-0 bg-zinc-200/70 dark:bg-zinc-950 flex flex-col overflow-hidden relative">
      {/* Fixed Non-Overlapping Top Bar */}
      <div className="shrink-0 w-full flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-surface/95 backdrop-blur-md border-b border-outline/15 shadow-xs z-20">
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

        {printScope === 'table' && gutterMm > 0 && (
          <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline/10 text-xs font-bold">
            <button
              type="button"
              onClick={() => setTablePreviewSide('front')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                tablePreviewSide === 'front'
                  ? 'bg-primary text-white shadow-xs'
                  : 'text-on-surface/70 hover:text-primary'
              }`}
            >
              وجه الصفحة (يمين)
            </button>
            <button
              type="button"
              onClick={() => setTablePreviewSide('back')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                tablePreviewSide === 'back'
                  ? 'bg-primary text-white shadow-xs'
                  : 'text-on-surface/70 hover:text-primary'
              }`}
            >
              الصفحة الخلفية (يسار)
            </button>
          </div>
        )}

        <div className="text-xs font-bold text-on-surface/75 tabular-nums">
          {printScope === 'table'
            ? `معاينة السجل كجدول · ${printMetrics.pagesCount} صفحة`
            : printScope === 'all'
              ? `البطاقة ${selectedIndex + 1} من ${items.length} · ${printMetrics.sheetsNeeded} ورقة`
              : isBlank
                ? `استمارة فارغة · ${copies} نسخة`
                : `بطاقة رقم: ${currentItem.serialNumber}`}
        </div>

        <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline/10">
          <button
            type="button"
            onClick={() => setZoom(prev => Math.max(50, prev - 10))}
            className="p-1 rounded-lg hover:bg-surface text-on-surface/70 hover:text-primary transition-colors cursor-pointer"
            title="تصغير"
          >
            <ZoomOut size={15} />
          </button>
          <span className="text-[11px] font-mono font-bold px-1.5 text-on-surface/80 tabular-nums">
            {zoom}%
          </span>
          <button
            type="button"
            onClick={() => setZoom(prev => Math.min(180, prev + 10))}
            className="p-1 rounded-lg hover:bg-surface text-on-surface/70 hover:text-primary transition-colors cursor-pointer"
            title="تكبير"
          >
            <ZoomIn size={15} />
          </button>
          <button
            type="button"
            onClick={() => setZoom(printScope === 'table' ? 78 : 100)}
            className="p-1 rounded-lg hover:bg-surface text-on-surface/50 hover:text-primary transition-colors cursor-pointer"
            title="إعادة ضبط الملاءمة"
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      {/* Scrollable Canvas Viewport */}
      <div ref={previewScrollRef} className="flex-1 overflow-auto p-4 md:p-6">
        <style>{`
          @font-face {
            font-family: 'ManaraDocs';
            src: url('/ManaraDocs_Amatti.ttf') format('truetype');
            font-weight: 400 900;
            font-style: normal;
            font-display: swap;
          }
          @font-face {
            font-family: 'ManaraDocsAmatti';
            src: url('/ManaraDocs_Amatti.ttf') format('truetype');
            font-weight: 400 900;
            font-style: normal;
            font-display: swap;
          }
        `}</style>
        <div className="min-w-fit w-full flex justify-center pb-4">
          <div
            data-testid="inventory-preview-paper-sheet"
            data-gutter-side={gutterMm > 0 ? (effectivePreviewSide === 'back' ? 'left' : 'right') : 'none'}
            className="relative overflow-hidden transition-all duration-200 shadow-2xl rounded-sm flex flex-col shrink-0"
            style={{
              zoom: zoom / 100,
              width: simDim.w,
              height: printScope === 'table' ? 'auto' : simDim.h,
              minHeight: simDim.h,
              padding: formatCaps.marginMm[paperMargins],
              paddingRight: gutterMm > 0 && effectivePreviewSide === 'front'
                ? `calc(${formatCaps.marginMm[paperMargins]} + ${gutterMm}mm)`
                : formatCaps.marginMm[paperMargins],
              paddingLeft: gutterMm > 0 && effectivePreviewSide === 'back'
                ? `calc(${formatCaps.marginMm[paperMargins]} + ${gutterMm}mm)`
                : formatCaps.marginMm[paperMargins],
              backgroundColor: '#ffffff',
              color: '#000000',
              boxShadow: '0 20px 40px -15px rgba(0,0,0,0.3)',
              border: highContrastBorders ? '2px solid #000000' : '1px solid #d4d4d8',
              filter: colorMode === 'grayscale' ? 'grayscale(100%)' : 'none',
              fontFamily: previewFontFamilyCss,
              lineHeight: previewLineHeightValue,
              fontSize: sp(printScope === 'table' ? 8.5 : formatCaps.baseFontPt),
            }}
          >
            {gutterMm > 0 && (
              <div
                data-testid="binding-gutter-guide"
                className={`absolute inset-y-0 border-dashed border-rose-500/75 bg-rose-500/[0.06] pointer-events-none flex flex-col justify-around items-center z-20 ${
                  effectivePreviewSide === 'back' ? 'left-0 border-r-2' : 'right-0 border-l-2'
                }`}
                style={{ width: `${gutterMm}mm` }}
              >
                {[0, 1, 2].map(h => (
                  <div key={h} className="w-2.5 h-2.5 rounded-full border border-rose-500/70 bg-white/90" />
                ))}
              </div>
            )}

            {resolvedWatermarkLabel && (
              <div
                data-testid="preview-watermark"
                className="pointer-events-none fixed inset-0 flex items-center justify-center z-10 overflow-hidden"
                style={{ position: 'absolute' }}
              >
                <div
                  className="font-black uppercase tracking-widest text-center select-none whitespace-nowrap"
                  style={{
                    transform: 'rotate(-35deg)',
                    fontSize: printScope === 'table' || paperFormat !== 'A5' ? '36pt' : '24pt',
                    color: 'rgba(15, 23, 42, 0.08)',
                  }}
                >
                  {resolvedWatermarkLabel}
                </div>
              </div>
            )}

            {printScope === 'table' ? (
              <div
                className="relative z-[1] flex-1 flex flex-col justify-between text-right text-black"
                dir="rtl"
                style={{ fontFamily: previewFontFamilyCss, lineHeight: previewLineHeightValue }}
              >
                <div>
                  {includeOfficialHeader && (
                    <div
                      className={`${
                        headerStyle === 'minimal'
                          ? 'border-b border-gray-400 pb-2 mb-3'
                          : headerStyle === 'modern'
                            ? 'border-b-4 border-double border-emerald-800 pb-3 mb-4'
                            : 'border-b-2 border-black pb-3 mb-4'
                      } ${headerStyle === 'compact' ? 'flex flex-wrap items-center justify-between gap-3' : 'grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4'}`}
                    >
                      <div className="text-right">
                        {showInstitutionDetails && (
                          <>
                            <div className="font-bold text-xs">{activeDirectorate}</div>
                            <div className="font-bold text-xs">{formattedSchool}</div>
                            <div className="font-bold text-[10px] text-gray-700">{laboratoryOverride}</div>
                          </>
                        )}
                      </div>
                      <div className="text-center flex flex-col items-center">
                        {showLogo && (
                          <img src={logoSrc} alt="شعار" className="h-9 w-auto object-contain mb-1" />
                        )}
                        {showRepublicHeader && (
                          <div className="font-black text-sm whitespace-nowrap">{countryOverride}</div>
                        )}
                        {showMinistry && (
                          <div className="font-bold text-xs">{ministryOverride}</div>
                        )}
                        <h2 className="text-base font-black mt-1 underline">بطاقات الجرد العام للوسائل والتجهيزات</h2>
                      </div>
                      <div className="text-left font-bold text-xs">
                        {showDate && <div>السنة الدراسية: {activeAcademicYear}</div>}
                        <div>العدد الإجمالي: {items.length}</div>
                      </div>
                    </div>
                  )}

                  <table
                    className={`w-full border-collapse ${highContrastBorders ? 'border-2 border-black' : 'border border-black'} text-center`}
                    style={{ fontSize: sp(8.5) }}
                  >
                    <thead>
                      <tr className={`${printBackgrounds ? 'bg-gray-100' : 'bg-white'} font-bold border-b ${highContrastBorders ? 'border-b-2 border-black' : 'border-black'}`}>
                        <th className={`border border-black ${compactRows ? 'p-0.5' : 'p-1.5'} w-8`}>#</th>
                        <th className={`border border-black ${compactRows ? 'p-0.5' : 'p-1.5'} w-24`}>رقم الجرد</th>
                        <th className={`border border-black ${compactRows ? 'p-0.5' : 'p-1.5'} text-right`}>تعيين الشيء ومواصفاته</th>
                        <th className={`border border-black ${compactRows ? 'p-0.5' : 'p-1.5'} w-20`}>الجرد التأسيسي</th>
                        <th className={`border border-black ${compactRows ? 'p-0.5' : 'p-1.5'} w-20`}>المراجعة العشرية</th>
                        <th className={`border border-black ${compactRows ? 'p-0.5' : 'p-1.5'} w-12`}>الكمية</th>
                        <th className={`border border-black ${compactRows ? 'p-0.5' : 'p-1.5'} w-28`}>الممون / المصدر</th>
                        <th className={`border border-black ${compactRows ? 'p-0.5' : 'p-1.5'} w-16`}>الحالة</th>
                        <th className={`border border-black ${compactRows ? 'p-0.5' : 'p-1.5'} w-24`}>ملاحظات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.slice(0, 15).map((it, idx) => (
                        <tr
                          key={it.id || idx}
                          className={`border-b border-black ${compactRows ? 'h-4' : 'h-6'} ${
                            tableStriped && printBackgrounds && idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'
                          }`}
                        >
                          <td className={`border border-black ${compactRows ? 'p-0.5' : 'p-1'} font-bold`}>{idx + 1}</td>
                          <td className={`border border-black ${compactRows ? 'p-0.5' : 'p-1'} font-mono font-bold`}>{it.serialNumber}</td>
                          <td className={`border border-black ${compactRows ? 'p-0.5' : 'p-1'} text-right font-bold`}>{it.name}</td>
                          <td className={`border border-black ${compactRows ? 'p-0.5' : 'p-1'}`}>{it.foundationalInventory || '---'}</td>
                          <td className={`border border-black ${compactRows ? 'p-0.5' : 'p-1'}`}>{it.decennialReview || '---'}</td>
                          <td className={`border border-black ${compactRows ? 'p-0.5' : 'p-1'} font-bold`}>{it.totalQuantity}</td>
                          <td className={`border border-black ${compactRows ? 'p-0.5' : 'p-1'}`}>{it.supplier || '---'}</td>
                          <td className={`border border-black ${compactRows ? 'p-0.5' : 'p-1'}`}>{it.status || 'جيدة'}</td>
                          <td className={`border border-black ${compactRows ? 'p-0.5' : 'p-1'}`}>{it.notes || '---'}</td>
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

                {previewSigners.length > 0 && (
                  <div className="mt-5 pt-2 flex items-start justify-around gap-3 text-center">
                    {previewSigners.map((s, idx) => (
                      <div key={idx} className="min-w-[85px] flex flex-col items-center">
                        <div className="text-[8.5pt] font-black underline mb-2">{s.title}</div>
                        {reserveStampSpace ? (
                          <div className="w-16 h-11 rounded-full border border-dashed border-gray-400 flex items-center justify-center text-[6pt] text-gray-400">
                            ختم رسمي
                          </div>
                        ) : (
                          <div className="h-9" />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {(includePageFooter || customDisclaimer.trim()) && (
                  <div className="border-t border-dotted border-gray-400 pt-1 mt-3 flex flex-wrap items-center justify-between gap-2 text-[7pt] text-gray-600 tabular-nums shrink-0">
                    <span>{formattedSchool} · {activeAcademicYear}</span>
                    {customDisclaimer.trim() && <span className="font-bold text-gray-800">{customDisclaimer}</span>}
                    {includePageFooter && <span>بطاقات الجرد العام · صفحة 1 من {printMetrics.pagesCount} · {currentPrintStamp}</span>}
                  </div>
                )}
              </div>
            ) : (
              (() => {
                const isBwMode = colorMode === 'bw';
                const isDual = paperFormat === 'A4_DUAL';
                const hdrBg = !printBackgrounds ? 'bg-white' : isBwMode ? 'bg-[#f3f4f6]' : 'bg-[#eef1ec]';
                const subHdrBg = !printBackgrounds ? 'bg-white' : isBwMode ? 'bg-white' : 'bg-[#f4f6f2]';
                const versoSecBg = !printBackgrounds
                  ? 'bg-white text-black'
                  : isBwMode
                    ? 'bg-[#f3f4f6] text-black'
                    : 'bg-[#2b3d22] text-white';
                const cardOuterBorderStyle =
                  cardBorderStyle === 'double'
                    ? '3px double #000000'
                    : cardBorderStyle === 'high_contrast' || highContrastBorders
                      ? '2.5px solid #000000'
                      : cardBorderStyle === 'minimal'
                        ? '1px solid #000000'
                        : `${paperFormat === 'A5' || isDual ? '1.5px' : '2px'} solid #000000`;
                const cellBorderClass = highContrastBorders ? 'border-[1.5px] border-black' : 'border border-black';
                const financeRowH = compactRows
                  ? Math.max(14, Math.round(formatCaps.financeRowHeightPx[financialTableHeight] * 0.8))
                  : formatCaps.financeRowHeightPx[financialTableHeight];
                const versoCounts = formatCaps.versoRows[versoRowDensity];

                const buildQrValue = (it: InventoryItemForPrint) =>
                  qrPayloadMode === 'full'
                    ? [
                        `DZ-EDU-DIDACTIC:${it.serialNumber}`,
                        `NOM:${it.name}`,
                        `ETAB:${activeSchoolName}`,
                        `QTE:${it.totalQuantity}`,
                        it.location ? `LOC:${it.location}` : '',
                        it.price ? `PU:${it.price}` : '',
                      ].filter(Boolean).join(' | ')
                    : `DZ-EDU-DIDACTIC:${it.serialNumber}:${it.name}`;

                const renderSingleCardPreview = (cardItem: InventoryItemForPrint, compactDual: boolean) => {
                  const cardBlank =
                    isBlank ||
                    (!cardItem.name?.trim() &&
                      !cardItem.registryName?.trim() &&
                      !cardItem.smartNameAr?.trim() &&
                      !cardItem.serialNumber?.trim() &&
                      !didacticOverrides.registryName?.trim() &&
                      !didacticOverrides.designationAr?.trim() &&
                      !didacticOverrides.designationFr?.trim());
                  const cardClassification = !cardBlank
                    ? resolveInventoryCardClassification(cardItem, {
                        fichier: didacticOverrides.fichier,
                        section: didacticOverrides.section,
                      })
                    : null;
                  const cardDesignations = !cardBlank
                    ? resolveInventoryCardDesignations({
                        ...cardItem,
                        registryName: didacticOverrides.registryName?.trim() || cardItem.registryName,
                        designationAr: didacticOverrides.designationAr?.trim() || cardItem.designationAr,
                        designationFr: didacticOverrides.designationFr?.trim() || cardItem.designationFr,
                      })
                    : { registryName: '', approvedAr: '', ar: '', fr: '', isBlank: true };
                  const padClass = compactDual ? 'p-2' : 'p-3.5 sm:p-4';
                  const idCellHeight = compactDual ? 'min-h-[26px]' : paperFormat === 'A4' ? 'min-h-[54px]' : 'min-h-[40px]';

                  return (
                    <div
                      className={`${padClass} relative z-[1] flex-1 min-h-0 flex flex-col text-black bg-transparent`}
                      dir="rtl"
                      style={{
                        border: cardOuterBorderStyle,
                        fontFamily: previewFontFamilyCss,
                        lineHeight: previewLineHeightValue,
                      }}
                    >
                      {activeSide === 'front' ? (
                        <div className="flex-1 min-h-0 flex flex-col gap-1">
                          <div className="flex-1 min-h-0 flex flex-col">
                            {(showRepublicHeader || showMinistry || showLogo || showDate) && (
                              <div
                                className="border-b border-black pb-0.5 mb-1 flex items-center justify-between gap-2 font-bold shrink-0"
                                style={{ fontSize: sp(compactDual ? 5.2 : 6) }}
                              >
                                <div className="flex items-center gap-1.5 min-w-0">
                                  {showLogo && <img src={logoSrc} alt="شعار" className="h-5 w-auto object-contain shrink-0" />}
                                  <div className="truncate">
                                    {showRepublicHeader && <span className="font-black me-1.5">{countryOverride}</span>}
                                    {showMinistry && <span className="text-gray-700">· {ministryOverride}</span>}
                                  </div>
                                </div>
                                {showDate && <span className="font-mono shrink-0">{activeAcademicYear}</span>}
                              </div>
                            )}

                            {includeOfficialHeader && (
                              <div
                                className={`${
                                  headerStyle === 'minimal'
                                    ? 'border-b border-gray-400'
                                    : headerStyle === 'modern'
                                      ? `border-b-4 border-double ${isBwMode ? 'border-black' : 'border-[#2b3d22]'}`
                                      : `border-b-2 ${isBwMode ? 'border-black' : 'border-[#2b3d22]'}`
                                } pb-0.5 mb-1 ${headerStyle === 'compact' ? 'flex items-center justify-between' : 'grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center'} gap-2 font-bold shrink-0`}
                                style={{ fontSize: sp(compactDual ? 5.5 : 6.5) }}
                              >
                                <div className="text-right truncate">{showInstitutionDetails ? formattedSchool : activeDirectorate}</div>
                                <div className={`text-center font-black ${isBwMode ? 'text-black' : 'text-[#2b3d22]'} whitespace-nowrap`}>
                                  {laboratoryOverride}
                                </div>
                                <div className="text-left truncate">2.6.2</div>
                              </div>
                            )}

                            <div className={`${cellBorderClass} ${subHdrBg} px-2.5 ${compactDual ? 'py-0.5 mb-1' : 'py-1 mb-1.5'} flex items-center justify-between shrink-0`}>
                              <div className="font-black" style={{ fontSize: sp(compactDual ? 8 : paperFormat === 'A4' ? 11 : 9.5) }}>بطاقة جرد الوسائل التعليمية</div>
                              <div className="font-extrabold tracking-wide text-gray-800" style={{ fontSize: sp(compactDual ? 6.5 : paperFormat === 'A4' ? 8.5 : 7.5) }} dir="ltr">FICHE D'INVENTAIRE</div>
                            </div>

                            <div
                              className={`${cellBorderClass} px-2.5 ${compactDual ? 'py-1 mb-1' : paperFormat === 'A4' ? 'py-2 mb-1.5' : 'py-1.5 mb-1.5'} font-bold bg-white shrink-0 flex items-center justify-between gap-2.5`}
                              style={{ fontSize: sp(compactDual ? 5.8 : paperFormat === 'A4' ? 7.8 : 6.8) }}
                            >
                              <div className={`flex-1 flex flex-col ${compactDual ? 'gap-1' : 'gap-1.5'}`}>
                                <div className="flex items-baseline gap-2">
                                  <span className="whitespace-nowrap font-extrabold">الجرد التأسيسي لسنة / Inventaire Constitutif de :</span>
                                  <span className={`flex-1 border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-600 text-center font-mono font-black`}>
                                    {cardBlank ? '' : (cardItem.foundationalInventory || '')}
                                  </span>
                                </div>
                                <div className="flex items-baseline gap-2">
                                  <span className="whitespace-nowrap font-extrabold">المراجعة العشرية لسنة / Réception Décennale :</span>
                                  <span className={`flex-1 border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-600 text-center font-mono font-black`}>
                                    {cardBlank ? '' : (cardItem.decennialReview || '')}
                                  </span>
                                </div>
                              </div>
                              {includeQrCode && !cardBlank && (
                                <div
                                  className="pr-2.5 flex flex-col items-center justify-center shrink-0 text-center"
                                  style={{ borderRight: '1.5px solid #000000' }}
                                >
                                  <QRCodeSVG
                                    value={buildQrValue(cardItem)}
                                    size={formatCaps.qrSizePx}
                                    level="M"
                                  />
                                  <span className="font-mono font-extrabold mt-0.5" style={{ fontSize: sp(4.8) }}>QR</span>
                                </div>
                              )}
                            </div>

                            <table
                              className={`w-full border-collapse ${cellBorderClass} text-center table-fixed mb-1.5 shrink-0`}
                              style={{ fontSize: sp(compactDual ? 5.8 : paperFormat === 'A5' ? 6.4 : 7.4) }}
                            >
                              <thead>
                                <tr>
                                  <th
                                    className={`${hdrBg} ${cellBorderClass} py-1 px-1 font-extrabold leading-tight ${includeStampBox ? 'w-[26%]' : 'w-[33%]'}`}
                                    style={{ fontSize: sp(compactDual ? 5.6 : paperFormat === 'A5' ? 6.2 : 7.2) }}
                                  >
                                    <div>الفهرس</div>
                                    <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Fichier</div>
                                  </th>
                                  <th
                                    className={`${hdrBg} ${cellBorderClass} py-1 px-1 font-extrabold leading-tight ${includeStampBox ? 'w-[28%]' : 'w-[37%]'}`}
                                    style={{ fontSize: sp(compactDual ? 5.6 : paperFormat === 'A5' ? 6.2 : 7.2) }}
                                  >
                                    <div>الفرع</div>
                                    <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Section</div>
                                  </th>
                                  <th
                                    className={`${hdrBg} ${cellBorderClass} py-1 px-1 font-extrabold leading-tight ${includeStampBox ? 'w-[21%]' : 'w-[30%]'}`}
                                    style={{ fontSize: sp(compactDual ? 5.6 : paperFormat === 'A5' ? 6.2 : 7.2) }}
                                  >
                                    <div>رقم الجرد</div>
                                    <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">N° d'inventaire</div>
                                  </th>
                                  {includeStampBox && (
                                    <th
                                      className={`${hdrBg} ${cellBorderClass} py-1 px-1 font-extrabold leading-tight w-[25%]`}
                                      style={{ fontSize: sp(compactDual ? 5.6 : paperFormat === 'A5' ? 6.2 : 7.2) }}
                                    >
                                      <div>ختم المؤسسة</div>
                                      <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Cachet de l'établissement</div>
                                    </th>
                                  )}
                                </tr>
                              </thead>
                              <tbody>
                                <tr>
                                  <td className={`${cellBorderClass} p-1 align-middle`}>
                                    <div
                                      className={`${idCellHeight} flex flex-col items-center justify-center gap-0.5 leading-tight`}
                                      style={{ fontSize: sp(compactDual ? 5.6 : paperFormat === 'A5' ? 6.4 : 7.4) }}
                                    >
                                      {cardBlank || !cardClassification ? (
                                        <span className="text-gray-400">............</span>
                                      ) : (
                                        <>
                                          <span className="font-black text-black">{cardClassification.fichierAr}</span>
                                          <span
                                            className="font-extrabold text-slate-700"
                                            style={{ fontSize: sp(compactDual ? 4.8 : paperFormat === 'A5' ? 5.4 : 6.2) }}
                                          >
                                            {cardClassification.sectionsScopeAr}
                                          </span>
                                          {cardClassification.fichierFr && (
                                            <span
                                              className="font-bold text-gray-700"
                                              style={{ fontSize: sp(compactDual ? 4.9 : paperFormat === 'A5' ? 5.6 : 6.4) }}
                                              dir="ltr"
                                            >
                                              {cardClassification.fichierFr}
                                            </span>
                                          )}
                                        </>
                                      )}
                                    </div>
                                  </td>
                                  <td className={`${cellBorderClass} p-1 align-middle`}>
                                    <div
                                      className={`${idCellHeight} flex flex-col items-center justify-center gap-0.5 leading-tight`}
                                      style={{ fontSize: sp(compactDual ? 5.6 : paperFormat === 'A5' ? 6.4 : 7.4) }}
                                    >
                                      {cardBlank || !cardClassification ? (
                                        <span className="text-gray-400">............</span>
                                      ) : (
                                        <>
                                          <span className="font-black text-black">{cardClassification.sectionAr}</span>
                                          {cardClassification.sectionFr && (
                                            <span
                                              className="font-bold text-gray-700"
                                              style={{ fontSize: sp(compactDual ? 4.9 : paperFormat === 'A5' ? 5.6 : 6.4) }}
                                              dir="ltr"
                                            >
                                              {cardClassification.sectionFr}
                                            </span>
                                          )}
                                        </>
                                      )}
                                    </div>
                                  </td>
                                  <td className={`${cellBorderClass} p-1 align-middle`}>
                                    <div
                                      className={`${idCellHeight} flex items-center justify-center font-black font-mono tabular-nums`}
                                      style={{ fontSize: sp(compactDual ? 7 : paperFormat === 'A5' ? 8 : 9.5) }}
                                    >
                                      {cardBlank ? <span className="text-gray-400">............</span> : cardItem.serialNumber}
                                    </div>
                                  </td>
                                  {includeStampBox && (
                                    <td className={`${cellBorderClass} p-1 align-middle`}>
                                      <div className={idCellHeight} />
                                    </td>
                                  )}
                                </tr>
                              </tbody>
                            </table>

                            <div className={`${cellBorderClass} mb-1 bg-white flex-[0.9] min-h-0 flex flex-col`}>
                              <div
                                className={`${hdrBg} border-b border-black px-2 py-0.5 flex items-center justify-between font-black shrink-0`}
                                style={{ fontSize: sp(compactDual ? 6 : paperFormat === 'A5' ? 6.8 : 7.8) }}
                              >
                                <span>التعيين / DÉSIGNATION</span>
                                <span className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5.2 : paperFormat === 'A5' ? 6 : 6.8) }}>(أحرف طباعية كبيرة / Lettres Capitales d'Imprimerie)</span>
                              </div>
                              <div className={`${compactDual ? 'p-1.5 min-h-[26px]' : paperFormat === 'A4' ? 'p-2.5 min-h-[72px]' : 'p-2 min-h-[46px]'} flex-1 flex flex-col justify-center`}>
                                {!cardBlank ? (
                                  <div className={`w-full flex flex-col ${compactDual ? 'gap-0.5' : 'gap-1'}`}>
                                    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-1.5">
                                      <span
                                        className="font-extrabold text-slate-600 whitespace-nowrap"
                                        style={{ fontSize: sp(compactDual ? 5.1 : paperFormat === 'A5' ? 5.9 : 6.8) }}
                                      >
                                        التسمية حسب سجل الجرد العام (تعيين الشيء):
                                      </span>
                                      <div
                                        dir="auto"
                                        className="font-extrabold text-slate-800 leading-tight text-right"
                                        style={{ fontSize: sp(compactDual ? 6.4 : paperFormat === 'A5' ? 7.6 : 8.8) }}
                                      >
                                        {cardDesignations.registryName}
                                      </div>
                                    </div>
                                    <div className={`grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-1.5 border-t border-dotted border-slate-300 ${compactDual ? 'pt-0.5' : 'pt-1'}`}>
                                      <span
                                        className="font-extrabold text-slate-600 whitespace-nowrap"
                                        style={{ fontSize: sp(compactDual ? 5.1 : paperFormat === 'A5' ? 5.9 : 6.8) }}
                                      >
                                        التسمية المعتمدة (عربي):
                                      </span>
                                      <div
                                        dir="rtl"
                                        className="font-black text-black leading-tight text-right"
                                        style={{ fontSize: sp(compactDual ? 6.8 : paperFormat === 'A5' ? 8.4 : 9.8) }}
                                      >
                                        {cardDesignations.approvedAr}
                                      </div>
                                    </div>
                                    <div className={`grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-1.5 border-t border-dotted border-slate-300 ${compactDual ? 'pt-0.5' : 'pt-1'}`}>
                                      <span
                                        className="font-extrabold text-slate-600 whitespace-nowrap"
                                        style={{ fontSize: sp(compactDual ? 5.1 : paperFormat === 'A5' ? 5.9 : 6.8) }}
                                      >
                                        التسمية بالفرنسية:
                                      </span>
                                      <div
                                        dir="ltr"
                                        className="font-extrabold uppercase tracking-wide text-gray-800 leading-tight text-left"
                                        style={{ fontSize: sp(compactDual ? 6.1 : paperFormat === 'A5' ? 7.4 : 8.8) }}
                                      >
                                        {cardDesignations.fr}
                                      </div>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="space-y-1.5 pt-0.5">
                                    <div className="flex items-baseline gap-1.5">
                                      <span
                                        className="font-extrabold text-slate-600 whitespace-nowrap"
                                        style={{ fontSize: sp(compactDual ? 5.1 : paperFormat === 'A5' ? 5.9 : 6.8) }}
                                      >
                                        التسمية حسب سجل الجرد العام (تعيين الشيء):
                                      </span>
                                      <div className={`flex-1 border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-2.5`} />
                                    </div>
                                    <div className="flex items-baseline gap-1.5">
                                      <span
                                        className="font-extrabold text-slate-600 whitespace-nowrap"
                                        style={{ fontSize: sp(compactDual ? 5.1 : paperFormat === 'A5' ? 5.9 : 6.8) }}
                                      >
                                        التسمية المعتمدة (عربي):
                                      </span>
                                      <div className={`flex-1 border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-2.5`} />
                                    </div>
                                    <div className="flex items-baseline gap-1.5">
                                      <span
                                        className="font-extrabold text-slate-600 whitespace-nowrap"
                                        style={{ fontSize: sp(compactDual ? 5.1 : paperFormat === 'A5' ? 5.9 : 6.8) }}
                                      >
                                        التسمية بالفرنسية:
                                      </span>
                                      <div className={`flex-1 border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-2.5`} />
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className={`${cellBorderClass} mb-1 bg-white flex-[1.2] min-h-0 flex flex-col`}>
                              <div
                                className={`${hdrBg} border-b border-black px-2 py-0.5 flex items-center justify-between font-black shrink-0`}
                                style={{ fontSize: sp(compactDual ? 6 : paperFormat === 'A5' ? 6.8 : 7.8) }}
                              >
                                <span>الخصائص / CARACTÉRISTIQUES</span>
                                <span className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5.2 : paperFormat === 'A5' ? 6 : 6.8) }}>Spécifications techniques</span>
                              </div>
                              <div className={`${compactDual ? 'p-1.5 min-h-[30px]' : paperFormat === 'A4' ? 'p-2.5 min-h-[92px]' : 'p-2 min-h-[56px]'} flex-1 flex flex-col justify-center`}>
                                {!cardBlank && (didacticOverrides.characteristics.trim() || cardItem.characteristics || cardItem.notes) ? (
                                  <div
                                    className="font-semibold leading-snug"
                                    style={{ fontSize: sp(compactDual ? 6.5 : paperFormat === 'A5' ? 7.4 : 8.4) }}
                                  >
                                    {didacticOverrides.characteristics.trim() || cardItem.characteristics || cardItem.notes}
                                  </div>
                                ) : (
                                  <div className="space-y-2 pt-0.5">
                                    <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-2.5`} />
                                    <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-2.5`} />
                                    {!compactDual && <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-2.5`} />}
                                    {paperFormat === 'A4' && <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-2.5`} />}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className={`grid grid-cols-12 ${cellBorderClass} bg-white flex-[0.9] min-h-0`}>
                              <div className="col-span-4 border-l border-black flex flex-col min-h-0">
                                <div
                                  className={`${hdrBg} border-b border-black py-0.5 px-1.5 text-center font-extrabold leading-tight shrink-0`}
                                  style={{ fontSize: sp(compactDual ? 5.8 : paperFormat === 'A5' ? 6.4 : 7.4) }}
                                >
                                  <div>تاريخ الدخول</div>
                                  <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5.2 : paperFormat === 'A5' ? 5.8 : 6.6) }} dir="ltr">Date d'entrée</div>
                                </div>
                                <div
                                  className={`flex-1 flex items-center justify-center p-1.5 font-mono font-bold ${compactDual ? 'min-h-[26px]' : paperFormat === 'A4' ? 'min-h-[68px]' : 'min-h-[46px]'}`}
                                  style={{ fontSize: sp(compactDual ? 6.5 : paperFormat === 'A5' ? 7.4 : 8.4) }}
                                >
                                  {!cardBlank && (didacticOverrides.entryDate.trim() || cardItem.entryDate || cardItem.foundationalInventory)
                                    ? (didacticOverrides.entryDate.trim() || cardItem.entryDate || cardItem.foundationalInventory)
                                    : <div className={`w-full border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-3`} />}
                                </div>
                              </div>
                              <div className="col-span-8 flex flex-col min-h-0">
                                <div
                                  className={`${hdrBg} border-b border-black py-0.5 px-1.5 text-center font-extrabold leading-tight shrink-0`}
                                  style={{ fontSize: sp(compactDual ? 5.8 : paperFormat === 'A5' ? 6.4 : 7.4) }}
                                >
                                  <div>اللواحق</div>
                                  <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5.2 : paperFormat === 'A5' ? 5.8 : 6.6) }} dir="ltr">Accessoires Éventuels</div>
                                </div>
                                <div className={`p-1.5 flex-1 flex flex-col justify-center ${compactDual ? 'min-h-[26px]' : paperFormat === 'A4' ? 'min-h-[68px]' : 'min-h-[46px]'}`}>
                                  {!cardBlank && (didacticOverrides.accessories.trim() || cardItem.accessories) ? (
                                    <div
                                      className="font-semibold leading-snug"
                                      style={{ fontSize: sp(compactDual ? 6.5 : paperFormat === 'A5' ? 7.4 : 8.4) }}
                                    >
                                      {didacticOverrides.accessories.trim() || cardItem.accessories}
                                    </div>
                                  ) : (
                                    <div className="space-y-2 pt-0.5">
                                      <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-2.5`} />
                                      <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-2.5`} />
                                      {!compactDual && <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-2.5`} />}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="shrink-0">
                            <table
                              className={`w-full border-collapse ${cellBorderClass} text-center table-fixed`}
                              style={{ fontSize: sp(compactDual ? 5.8 : paperFormat === 'A5' ? 6.4 : 7.4) }}
                            >
                              <thead>
                                <tr className={`${hdrBg} font-extrabold border-b border-black`}>
                                  <th className={`${cellBorderClass} p-0.5 w-[15%]`}>
                                    <div>تاريخ الدخول</div>
                                    <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Date d'entrée</div>
                                  </th>
                                  <th className={`${cellBorderClass} p-0.5 w-[9%]`}>
                                    <div>الكمية</div>
                                    <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Qté</div>
                                  </th>
                                  <th className={`${cellBorderClass} p-0.5 w-[15%]`}>
                                    <div>سعر الوحدة</div>
                                    <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Prix Unitaire (P.U.)</div>
                                  </th>
                                  <th className={`${cellBorderClass} p-0.5 w-[16%]`}>
                                    <div>المبلغ</div>
                                    <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Montant</div>
                                  </th>
                                  <th className={`${cellBorderClass} p-0.5 w-[23%]`}>
                                    <div>الممون</div>
                                    <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Fournisseur</div>
                                  </th>
                                  <th className={`${cellBorderClass} p-0.5 w-[22%]`}>
                                    <div>التخصيص</div>
                                    <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Affectation</div>
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {!cardBlank && (
                                  <tr style={{ height: `${financeRowH}px` }} className="border-b border-black font-bold tabular-nums leading-tight bg-white">
                                    <td className={`${cellBorderClass} px-1 py-0.5 align-middle`}>{didacticOverrides.entryDate.trim() || cardItem.entryDate || cardItem.foundationalInventory || '—'}</td>
                                    <td className={`${cellBorderClass} px-1 py-0.5 align-middle font-black`}>{cardItem.totalQuantity}</td>
                                    <td className={`${cellBorderClass} px-1 py-0.5 align-middle`} dir="ltr">
                                      {(() => {
                                        const rawP = String(cardItem.price || '').trim();
                                        const cleanP = rawP ? (rawP.includes('دج') ? rawP.replace(/دج/g, '').trim() : rawP) : '';
                                        return cleanP ? `${cleanP} دج` : '—';
                                      })()}
                                    </td>
                                    <td className={`${cellBorderClass} px-1 py-0.5 align-middle font-black`} dir="ltr">
                                      {(() => {
                                        const rawP = String(cardItem.price || '').trim();
                                        const cleanP = rawP ? (rawP.includes('دج') ? rawP.replace(/دج/g, '').trim() : rawP) : '';
                                        const n = cleanP ? Number(cleanP.replace(/[^\d.]/g, '')) : NaN;
                                        return !Number.isNaN(n) && n > 0 && cardItem.totalQuantity > 0
                                          ? `${Math.round(n * cardItem.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} دج`
                                          : '—';
                                      })()}
                                    </td>
                                    <td className={`${cellBorderClass} px-1 py-0.5 align-middle truncate`}>{cardItem.supplier || '—'}</td>
                                    <td className={`${cellBorderClass} px-1 py-0.5 align-middle truncate`}>{didacticOverrides.affectation.trim() || cardItem.affectation || cardItem.location || 'مخبر الوسائل التعليمية'}</td>
                                  </tr>
                                )}
                                {[...Array(cardBlank ? 5 : 4)].map((_, idx) => (
                                  <tr
                                    key={idx}
                                    style={{ height: `${financeRowH}px` }}
                                    className={`border-b border-black ${tableStriped && printBackgrounds && (cardBlank ? idx % 2 === 1 : idx % 2 === 0) ? 'bg-[#f8faf8]' : 'bg-white'}`}
                                  >
                                    <td className={`${cellBorderClass} px-1 py-0.5`}>&nbsp;</td>
                                    <td className={`${cellBorderClass} px-1 py-0.5`}>&nbsp;</td>
                                    <td className={`${cellBorderClass} px-1 py-0.5`}>&nbsp;</td>
                                    <td className={`${cellBorderClass} px-1 py-0.5`}>&nbsp;</td>
                                    <td className={`${cellBorderClass} px-1 py-0.5`}>&nbsp;</td>
                                    <td className={`${cellBorderClass} px-1 py-0.5`}>&nbsp;</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      ) : (
                        <div className="flex-1 min-h-0 flex flex-col gap-1">
                          <div className={`${cellBorderClass} ${subHdrBg} px-2.5 py-0.5 flex items-center justify-between shrink-0`}>
                            <div className="font-black" style={{ fontSize: sp(compactDual ? 8 : paperFormat === 'A4' ? 11 : 9.5) }}>
                              بطاقة جرد الوسائل التعليمية
                              {!cardBlank && <span className="font-mono ms-1.5" style={{ fontSize: sp(compactDual ? 7 : 8) }}>({cardItem.serialNumber})</span>}
                            </div>
                            <div className="font-extrabold tracking-wide text-gray-800" style={{ fontSize: sp(compactDual ? 6.5 : paperFormat === 'A4' ? 8.5 : 7.5) }} dir="ltr">FICHE D'INVENTAIRE</div>
                          </div>

                          <div className="flex-1 min-h-0 flex flex-col gap-1">
                            <div className="flex-[1.15] min-h-0 flex flex-col">
                              <div
                                className={`${versoSecBg} ${cellBorderClass} border-b-0 px-2 py-0.5 flex items-center justify-between font-black shrink-0`}
                                style={{ fontSize: sp(compactDual ? 6.2 : paperFormat === 'A5' ? 7 : 8) }}
                              >
                                <span>أ. التكفل المستمر</span>
                                <span style={{ fontSize: sp(compactDual ? 5.6 : paperFormat === 'A5' ? 6.4 : 7.4) }} dir="ltr">Prise en charge continue</span>
                              </div>
                              <table
                                className={`w-full h-full flex-1 border-collapse ${cellBorderClass} text-center table-fixed`}
                                style={{ fontSize: sp(compactDual ? 5.8 : paperFormat === 'A5' ? 6.4 : 7.4) }}
                              >
                                <thead>
                                  <tr className={`${hdrBg} font-extrabold border-b border-black h-5`}>
                                    <th className={`${cellBorderClass} p-0.5 w-[22%]`}>التاريخ<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Date</span></th>
                                    <th className={`${cellBorderClass} p-0.5 w-[50%]`}>اسم الموظف المسؤول<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Nom de l'agent responsable</span></th>
                                    <th className={`${cellBorderClass} p-0.5 w-[28%]`}>الإمضاء<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Signature</span></th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {[...Array(versoCounts.priseEnCharge)].map((_, idx) => (
                                    <tr key={idx} className={`border-b border-black ${tableStriped && printBackgrounds && idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}`}>
                                      <td className={cellBorderClass} /><td className={cellBorderClass} /><td className={cellBorderClass} />
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>

                            <div className="flex-1 min-h-0 flex flex-col">
                              <div
                                className={`${versoSecBg} ${cellBorderClass} border-b-0 px-2 py-0.5 flex items-center justify-between font-black shrink-0`}
                                style={{ fontSize: sp(compactDual ? 6.2 : paperFormat === 'A5' ? 7 : 8) }}
                              >
                                <span>ب. تغيير التعيين</span>
                                <span style={{ fontSize: sp(compactDual ? 5.6 : paperFormat === 'A5' ? 6.4 : 7.4) }} dir="ltr">Changement d'affectation</span>
                              </div>
                              <table
                                className={`w-full h-full flex-1 border-collapse ${cellBorderClass} text-center table-fixed`}
                                style={{ fontSize: sp(compactDual ? 5.8 : paperFormat === 'A5' ? 6.4 : 7.4) }}
                              >
                                <thead>
                                  <tr className={`${hdrBg} font-extrabold border-b border-black`}>
                                    <th rowSpan={2} className={`${cellBorderClass} p-0.5 w-[15%]`}>تاريخ القرار<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Date de décision</span></th>
                                    <th rowSpan={2} className={`${cellBorderClass} p-0.5 w-[8%]`}>الكمية<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Qté</span></th>
                                    <th colSpan={2} className={`${cellBorderClass} p-0.5 w-[32%]`}>الإمضاء<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Signature</span></th>
                                    <th rowSpan={2} className={`${cellBorderClass} p-0.5 w-[18%]`}>رقم الجرد<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">N° d'inventaire</span></th>
                                    <th rowSpan={2} className={`${cellBorderClass} p-0.5 w-[27%]`}>التعيين الجديد<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Nouvelle affectation</span></th>
                                  </tr>
                                  <tr className={`${hdrBg} font-extrabold border-b border-black`}>
                                    <th className={`${cellBorderClass} p-0.5 w-[16%]`}>المقتصد<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Économe</span></th>
                                    <th className={`${cellBorderClass} p-0.5 w-[16%]`}>العون المسؤول<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Agent responsable</span></th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {[...Array(versoCounts.affectation)].map((_, idx) => (
                                    <tr key={idx} className={`border-b border-black ${tableStriped && printBackgrounds && idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}`}>
                                      <td className={cellBorderClass} /><td className={cellBorderClass} /><td className={cellBorderClass} /><td className={cellBorderClass} /><td className={cellBorderClass} /><td className={cellBorderClass} />
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>

                            <div className="flex-1 min-h-0 flex flex-col">
                              <div
                                className={`${versoSecBg} ${cellBorderClass} border-b-0 px-2 py-0.5 flex items-center justify-between font-black shrink-0`}
                                style={{ fontSize: sp(compactDual ? 6.2 : paperFormat === 'A5' ? 7 : 8) }}
                              >
                                <span>ج. الإتلاف</span>
                                <span style={{ fontSize: sp(compactDual ? 5.6 : paperFormat === 'A5' ? 6.4 : 7.4) }} dir="ltr">Réforme / Mise au rebut</span>
                              </div>
                              <table
                                className={`w-full h-full flex-1 border-collapse ${cellBorderClass} text-center table-fixed`}
                                style={{ fontSize: sp(compactDual ? 5.8 : paperFormat === 'A5' ? 6.4 : 7.4) }}
                              >
                                <thead>
                                  <tr className={`${hdrBg} font-extrabold border-b border-black`}>
                                    <th rowSpan={2} className={`${cellBorderClass} p-0.5 w-[15%]`}>تاريخ القرار<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Date de décision</span></th>
                                    <th rowSpan={2} className={`${cellBorderClass} p-0.5 w-[8%]`}>الكمية<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Qté</span></th>
                                    <th colSpan={2} className={`${cellBorderClass} p-0.5 w-[32%]`}>الإمضاء<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Signature</span></th>
                                    <th rowSpan={2} className={`${cellBorderClass} p-0.5 w-[18%]`}>رقم الجرد<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">N° d'inventaire</span></th>
                                    <th rowSpan={2} className={`${cellBorderClass} p-0.5 w-[27%]`}>ملاحظة (التعيين)<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Observation (Affectation)</span></th>
                                  </tr>
                                  <tr className={`${hdrBg} font-extrabold border-b border-black`}>
                                    <th className={`${cellBorderClass} p-0.5 w-[16%]`}>المقتصد<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Économe</span></th>
                                    <th className={`${cellBorderClass} p-0.5 w-[16%]`}>العون المسؤول<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Agent responsable</span></th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {[...Array(versoCounts.reforme)].map((_, idx) => (
                                    <tr key={idx} className={`border-b border-black ${tableStriped && printBackgrounds && idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}`}>
                                      <td className={cellBorderClass} /><td className={cellBorderClass} /><td className={cellBorderClass} /><td className={cellBorderClass} /><td className={cellBorderClass} /><td className={cellBorderClass} />
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>

                          {includeCardSignatures && previewSigners.length > 0 && (
                            <div
                              className="grid gap-1.5 border border-black px-1.5 py-1 shrink-0 text-center font-extrabold"
                              style={{
                                gridTemplateColumns: `repeat(${Math.max(1, previewSigners.length)}, minmax(0, 1fr))`,
                                fontSize: sp(compactDual ? 5 : 6),
                              }}
                            >
                              {previewSigners.map((s, idx) => (
                                <div key={idx}>
                                  <div className="underline">{s.title}</div>
                                  <div className={`${compactDual ? 'h-4' : 'h-[22px]'} flex items-center justify-center`}>
                                    {reserveStampSpace && (
                                      <span className="inline-flex items-center justify-center min-w-[36px] h-[18px] rounded-full border border-dashed border-gray-400 px-1.5 text-[4.5pt] text-gray-500">
                                        الختم
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                };

                const secondDualItem: InventoryItemForPrint | null = isDual
                  ? isBlank
                    ? (copies > 1 ? currentItem : null)
                    : printScope === 'all'
                      ? (items[selectedIndex + 1] || (copies > 1 ? currentItem : null))
                      : (copies > 1 ? currentItem : null)
                  : null;

                return (
                  <div className="relative z-[1] flex-1 min-h-0 flex flex-col justify-between">
                    {isDual ? (
                      <div className="flex-1 min-h-0 flex flex-col justify-between gap-1">
                        {renderSingleCardPreview(currentItem, true)}
                        {showDualCutLine ? (
                          <div className="border-t border-dashed border-gray-500 text-center text-[6.8pt] font-bold text-gray-600 pt-0.5 shrink-0">
                            ✂ خط القطع والفصل المعتمد للبطاقات (A5) ✂
                          </div>
                        ) : (
                          <div className="h-1.5 shrink-0" />
                        )}
                        {secondDualItem ? (
                          renderSingleCardPreview(secondDualItem, true)
                        ) : (
                          <div className="flex-1 min-h-0 border border-dashed border-gray-400 flex items-center justify-center text-xs font-bold text-gray-400">
                            بطاقة فارغة (نهاية القائمة)
                          </div>
                        )}
                      </div>
                    ) : (
                      renderSingleCardPreview(currentItem, false)
                    )}

                    {(includePageFooter || customDisclaimer.trim()) && (
                      <div
                        className="border-t border-dotted border-gray-400 pt-1 mt-1 flex flex-wrap items-center justify-between gap-2 text-gray-600 tabular-nums shrink-0"
                        style={{ fontSize: sp(isDual ? 5 : 6) }}
                      >
                        <span>{formattedSchool} · {activeAcademicYear}</span>
                        {customDisclaimer.trim() && <span className="font-bold text-gray-800">{customDisclaimer}</span>}
                        {includePageFooter && <span>{activeSide === 'front' ? 'الوجه الأمامي' : 'الوجه الخلفي'} · صفحة {activeSide === 'front' ? 1 : 2} من {printMetrics.pagesCount} · {currentPrintStamp}</span>}
                      </div>
                    )}
                  </div>
                );
              })()
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
