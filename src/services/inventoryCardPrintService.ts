import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { QRCodeSVG } from 'qrcode.react';
import { formatSchoolWithCommune, resolveActiveLabRank } from '../lib/utils';
import { EquipmentType } from '../types/equipment';
import {
  EquipmentWithOptionalFr,
  resolveEquipmentArabicDesignation,
  resolveEquipmentFrenchDesignation,
} from './equipmentRegistryPrintService';
import {
  CATEGORY_A_SECTIONS_1963,
  CATEGORY_C_SECTIONS_1963,
  INVENTORY_CATEGORIES_1963,
  SPECIAL_CATEGORY_SECTIONS_1963,
  resolveInventoryCardClassification,
} from '../utils/inventoryCardClassification';

export {
  CATEGORY_A_SECTIONS_1963,
  CATEGORY_C_SECTIONS_1963,
  INVENTORY_CATEGORIES_1963,
  SPECIAL_CATEGORY_SECTIONS_1963,
  resolveInventoryCardClassification,
};

export interface InventoryItemForPrint {
  id: string;
  serialNumber: string;
  name: string;
  registryName?: string;
  designationAr?: string;
  designationFr?: string;
  type?: EquipmentType | string;
  smartNameAr?: string;
  smartDescriptionAr?: string;
  imageKeyword?: string;
  foundationalInventory: string;
  decennialReview: string;
  totalQuantity: number;
  supplier: string;
  price?: string;
  location?: string;
  exitDate?: string;
  status: string;
  notes: string;
  fichier?: string;
  section?: string;
  characteristics?: string;
  accessories?: string;
  entryDate?: string;
  affectation?: string;
}

export type PaperFormat = 'A4' | 'A5' | 'A4_DUAL';
export type PrintSides = 'both' | 'front' | 'back';
export type PrintScope = 'single' | 'all' | 'table';
export type InventoryCardTemplate = 'bilingual_didactic';

export type PrintColorMode = 'color' | 'grayscale' | 'bw';
export type FinancialTableHeight = 'compact' | 'standard' | 'expanded';
export type DuplexOrder = 'interleaved' | 'front_then_back';
export type QrPayloadMode = 'short' | 'full';
export type PrintFontScale = 'compact' | 'normal' | 'large';
export type PaperMargins = 'narrow' | 'standard' | 'wide';
export type CardBorderStyle = 'classic' | 'double' | 'minimal' | 'high_contrast';
export type VersoRowDensity = 'compact' | 'standard' | 'spacious';
export type PrintOrientationOption = 'auto' | 'portrait' | 'landscape';
export type PrintFontFamilyOption = 'Cairo' | 'Amiri' | 'ManaraDocs' | 'system';
export type PrintLineHeightOption = 'compact' | 'normal' | 'relaxed';
export type PrintWatermarkOption = 'none' | 'official' | 'draft' | 'confidential' | 'certified' | 'lab_copy' | 'custom';
export type PrintHeaderStyleOption = 'official' | 'compact' | 'modern' | 'minimal';

export interface PaperFormatCapabilities {
  paperLabel: string;
  dimensionsMm: string;
  orientation: 'portrait' | 'landscape';
  supportsCutLine: boolean;
  supportsDuplexOrdering: boolean;
  supportsCardOptions: boolean;
  marginMm: Record<PaperMargins, string>;
  qrSizePx: number;
  baseFontPt: number;
  financeRowHeightPx: Record<FinancialTableHeight, number>;
  versoRows: Record<VersoRowDensity, { priseEnCharge: number; affectation: number; reforme: number }>;
}

export function getPaperFormatCapabilities(
  paperFormat: PaperFormat,
  printScope: PrintScope
): PaperFormatCapabilities {
  if (printScope === 'table') {
    return {
      paperLabel: 'جدول A4 أفقي',
      dimensionsMm: '297×210 mm',
      orientation: 'landscape',
      supportsCutLine: false,
      supportsDuplexOrdering: false,
      supportsCardOptions: false,
      marginMm: { narrow: '5mm', standard: '8mm', wide: '12mm' },
      qrSizePx: 28,
      baseFontPt: 7.5,
      financeRowHeightPx: { compact: 22, standard: 26, expanded: 32 },
      versoRows: {
        compact: { priseEnCharge: 7, affectation: 6, reforme: 6 },
        standard: { priseEnCharge: 7, affectation: 6, reforme: 6 },
        spacious: { priseEnCharge: 7, affectation: 6, reforme: 6 },
      },
    };
  }

  if (paperFormat === 'A4_DUAL') {
    return {
      paperLabel: 'A4 مزدوج (بطاقتان/ورقة)',
      dimensionsMm: '210×297 mm',
      orientation: 'portrait',
      supportsCutLine: true,
      supportsDuplexOrdering: true,
      supportsCardOptions: true,
      marginMm: { narrow: '4mm', standard: '6mm', wide: '8mm' },
      qrSizePx: 26,
      baseFontPt: 6.8,
      financeRowHeightPx: { compact: 17, standard: 21, expanded: 25 },
      versoRows: {
        compact: { priseEnCharge: 5, affectation: 4, reforme: 4 },
        standard: { priseEnCharge: 4, affectation: 3, reforme: 3 },
        spacious: { priseEnCharge: 3, affectation: 2, reforme: 2 },
      },
    };
  }

  if (paperFormat === 'A5') {
    return {
      paperLabel: 'A5 قياسي (بطاقة مفردة)',
      dimensionsMm: '148×210 mm',
      orientation: 'portrait',
      supportsCutLine: false,
      supportsDuplexOrdering: true,
      supportsCardOptions: true,
      marginMm: { narrow: '3mm', standard: '4mm', wide: '6mm' },
      qrSizePx: 34,
      baseFontPt: 7,
      financeRowHeightPx: { compact: 24, standard: 31, expanded: 40 },
      versoRows: {
        compact: { priseEnCharge: 8, affectation: 7, reforme: 7 },
        standard: { priseEnCharge: 7, affectation: 6, reforme: 6 },
        spacious: { priseEnCharge: 5, affectation: 4, reforme: 4 },
      },
    };
  }

  // A4 full card
  return {
    paperLabel: 'A4 كامل (بطاقة موسعة)',
    dimensionsMm: '210×297 mm',
    orientation: 'portrait',
    supportsCutLine: false,
    supportsDuplexOrdering: true,
    supportsCardOptions: true,
    marginMm: { narrow: '4mm', standard: '6mm', wide: '10mm' },
    qrSizePx: 44,
    baseFontPt: 8,
    financeRowHeightPx: { compact: 31, standard: 42, expanded: 54 },
    versoRows: {
      compact: { priseEnCharge: 12, affectation: 9, reforme: 9 },
      standard: { priseEnCharge: 10, affectation: 8, reforme: 8 },
      spacious: { priseEnCharge: 7, affectation: 6, reforme: 6 },
    },
  };
}

export interface InventoryCardPrintOptions {
  items: InventoryItemForPrint[];
  paperFormat: PaperFormat;
  printSides: PrintSides;
  printScope: PrintScope;
  cardTemplate?: InventoryCardTemplate;
  directorate: string;
  schoolName: string;
  commune: string;
  academicYear?: string;
  includeOfficialHeader?: boolean;
  includeQrCode?: boolean;
  includeStampBox?: boolean;
  includeSupervisorStamp?: boolean;
  colorMode?: PrintColorMode;
  isEconomical?: boolean;
  copies?: number;
  lineStyle?: 'dotted' | 'solid';
  financialTableHeight?: FinancialTableHeight;
  duplexOrder?: DuplexOrder;
  qrPayloadMode?: QrPayloadMode;
  includePageFooter?: boolean;
  printFontScale?: PrintFontScale;
  paperMargins?: PaperMargins;
  showDualCutLine?: boolean;
  cardBorderStyle?: CardBorderStyle;
  versoRowDensity?: VersoRowDensity;
  standaloneToolbar?: boolean;

  // Extended global Print Options Panel settings
  orientation?: PrintOrientationOption;
  gutterMm?: number;
  fontFamily?: PrintFontFamilyOption;
  customScalePercent?: number;
  lineHeight?: PrintLineHeightOption;
  tableStriped?: boolean;
  compactRows?: boolean;
  highContrastBorders?: boolean;
  printBackgrounds?: boolean;
  watermark?: PrintWatermarkOption;
  customWatermarkText?: string;
  headerStyle?: PrintHeaderStyleOption;
  country?: string;
  ministry?: string;
  laboratory?: string;
  logoUrl?: string;
  showRepublicHeader?: boolean;
  showMinistry?: boolean;
  showInstitutionDetails?: boolean;
  showLogo?: boolean;
  showDate?: boolean;
  showPrintDateTime?: boolean;
  customDisclaimer?: string;
  showSignatures?: boolean;
  showEconomist?: boolean;
  economistTitle?: string;
  showLabManager?: boolean;
  labManagerTitle?: string;
  nazirTitle?: string;
  showTeacher?: boolean;
  teacherTitle?: string;
  showInspector?: boolean;
  inspectorTitle?: string;
  showPrincipal?: boolean;
  principalTitle?: string;
  reserveStampSpace?: boolean;
  includeCardSignatures?: boolean;
}

export interface PrintMetricsSummary {
  itemCount: number;
  totalCards: number;
  pagesCount: number;
  sheetsNeeded: number;
}

export function calculatePrintMetrics(params: {
  itemCount: number;
  paperFormat: PaperFormat;
  printSides: PrintSides;
  printScope: PrintScope;
  copies?: number;
  isBlank?: boolean;
}): PrintMetricsSummary {
  const { itemCount, paperFormat, printSides, printScope, copies = 1, isBlank = false } = params;
  const safeCopies = Math.max(1, Math.min(99, Number(copies) || 1));

  if (printScope === 'table') {
    const pagesCount = Math.max(1, Math.ceil(Math.max(1, itemCount) / 22));
    return {
      itemCount,
      totalCards: itemCount,
      pagesCount,
      sheetsNeeded: pagesCount,
    };
  }

  const effectiveItems = isBlank ? 1 : printScope === 'single' ? Math.min(1, Math.max(1, itemCount)) : Math.max(0, itemCount);
  const totalCards = effectiveItems * safeCopies;
  const sidesMultiplier = printSides === 'both' ? 2 : 1;

  if (paperFormat === 'A4_DUAL') {
    const sheetsPerSide = Math.ceil(totalCards / 2);
    const pagesCount = sheetsPerSide * sidesMultiplier;
    return {
      itemCount: effectiveItems,
      totalCards,
      pagesCount,
      sheetsNeeded: sheetsPerSide,
    };
  }

  const pagesCount = totalCards * sidesMultiplier;
  return {
    itemCount: effectiveItems,
    totalCards,
    pagesCount,
    sheetsNeeded: totalCards,
  };
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface BilingualInventoryDesignation {
  registryName: string;
  approvedAr: string;
  ar: string;
  fr: string;
  isBlank: boolean;
}

export function resolveInventoryCardDesignations(
  item: Partial<InventoryItemForPrint>
): BilingualInventoryDesignation {
  const isBlank =
    !item.name?.trim() &&
    !item.registryName?.trim() &&
    !item.smartNameAr?.trim() &&
    !item.serialNumber?.trim() &&
    !item.designationAr?.trim() &&
    !item.designationFr?.trim();
  if (isBlank) {
    return { registryName: '', approvedAr: '', ar: '', fr: '', isBlank: true };
  }

  const explicitRegistry = item.registryName?.trim();
  const explicitAr = item.designationAr?.trim();
  const explicitFr = item.designationFr?.trim();
  const rawName = String(item.name || item.smartNameAr || '').trim();
  const registryName = explicitRegistry || item.name?.trim() || item.smartNameAr?.trim() || '';

  let approvedAr = explicitAr || '';
  if (!approvedAr) {
    const arSourceName = item.smartNameAr?.trim() || rawName;
    const resolvedAr = resolveEquipmentArabicDesignation({
      ...(item as Partial<EquipmentWithOptionalFr>),
      name: arSourceName,
    });
    approvedAr = /<\/?[A-Za-z][^>]*>/.test(arSourceName)
      ? resolvedAr.replace(/>\s+([\u0600-\u06FF])/g, '>$1')
      : resolvedAr;
  }

  const fr = explicitFr
    ? explicitFr.toLocaleUpperCase('fr-FR')
    : resolveEquipmentFrenchDesignation(item as Partial<EquipmentWithOptionalFr>);

  const finalApprovedAr = approvedAr || 'وسيلة تعليمية';
  return {
    registryName: registryName || finalApprovedAr,
    approvedAr: finalApprovedAr,
    ar: finalApprovedAr,
    fr: (fr || 'MATÉRIEL DIDACTIQUE ET SCIENTIFIQUE DE LABORATOIRE').toLocaleUpperCase('fr-FR'),
    isBlank: false,
  };
}

export function getItemCategoryBilingual(name: string): string {
  if (!name.trim()) return '';
  if (name.includes('مجهر')) return 'أجهزة بصرية / Optique';
  if (name.includes('أنبوب') || name.includes('بيشر') || name.includes('حوجلة') || name.includes('مخبار')) return 'زجاجيات / Verrerie';
  if (name.includes('مولد') || name.includes('ميزان') || name.includes('فولطمتر') || name.includes('أمبيرمتر')) return 'قياس وكهرباء / Électricité & Mesure';
  if (name.includes('مجسم') || name.includes('هيكل') || name.includes('لوحة')) return 'وسائل إيضاح / Matériel didactique';
  return 'وسائل تعليمية / Matériel didactique';
}

function buildQrPayload(item: InventoryItemForPrint, options: InventoryCardPrintOptions, prefix: string): string {
  if (options.qrPayloadMode === 'full') {
    return [
      `${prefix}:${item.serialNumber}`,
      `NOM:${item.name}`,
      `ETAB:${options.schoolName}`,
      `QTE:${item.totalQuantity}`,
      item.location ? `LOC:${item.location}` : '',
      item.price ? `PU:${item.price}` : '',
      item.foundationalInventory ? `INV:${item.foundationalInventory}` : '',
    ].filter(Boolean).join(' | ');
  }
  return `${prefix}:${item.serialNumber}:${item.name}`;
}

function renderQrCodeSvg(value: string, size = 26): string {
  try {
    return renderToStaticMarkup(
      React.createElement(QRCodeSVG, {
        value,
        size,
        level: 'M',
        includeMargin: false,
      })
    );
  } catch {
    return `<div style="font-size: 6pt; font-weight: bold; border: 1px solid #000; padding: 2px;">QR</div>`;
  }
}

function resolveWatermarkText(
  watermark?: PrintWatermarkOption,
  customWatermarkText?: string
): string {
  switch (watermark) {
    case 'official':
      return 'رسمي — OFFICIAL';
    case 'draft':
      return 'مسودة عمل — DRAFT';
    case 'confidential':
      return 'سري للغاية — CONFIDENTIAL';
    case 'certified':
      return 'نسخة للمصادقة — CERTIFIED';
    case 'lab_copy':
      return 'خاص بالمخبر — LAB COPY';
    case 'custom':
      return (customWatermarkText || '').trim();
    default:
      return '';
  }
}

function resolveFontFamilyCss(fontFamily?: PrintFontFamilyOption): string {
  switch (fontFamily) {
    case 'Amiri':
      return "'Amiri', 'Cairo', 'Times New Roman', serif";
    case 'ManaraDocs':
      return "'ManaraDocs', 'ManaraDocsAmatti', 'Cairo', 'Amiri', sans-serif";
    case 'system':
      return "system-ui, -apple-system, 'Segoe UI', Tahoma, Arial, sans-serif";
    case 'Cairo':
    default:
      return "'Cairo', 'Amiri', 'Segoe UI', Tahoma, Arial, sans-serif";
  }
}

function getAssetOriginPrefix(): string {
  if (typeof window !== 'undefined' && window.location?.origin && window.location.origin !== 'null') {
    return window.location.origin;
  }
  return '';
}

/**
 * Generates standalone, pristine HTML for official Algerian Inventory Cards.
 * Completely free of scrollbars, responsive overflow glitches, and parent constraints.
 */
export function generateInventoryCardsHtml(options: InventoryCardPrintOptions): string {
  const {
    items,
    paperFormat,
    printScope,
    schoolName,
    colorMode = 'color',
    isEconomical = false,
    financialTableHeight = 'compact',
    printFontScale = 'normal',
    paperMargins = 'standard',
    cardBorderStyle = 'classic',
    standaloneToolbar = false,
    orientation = 'auto',
    gutterMm = 0,
    fontFamily = 'Cairo',
    customScalePercent = 100,
    lineHeight = 'normal',
    tableStriped = false,
    compactRows = false,
    highContrastBorders = false,
    printBackgrounds = true,
  } = options;

  const isTableScope = printScope === 'table';
  const isA5 = paperFormat === 'A5' && !isTableScope;
  const isDual = paperFormat === 'A4_DUAL' && !isTableScope;
  const isBw = colorMode === 'bw';
  const isGrayscale = colorMode === 'grayscale' || (!isBw && isEconomical);
  const isHighContrast = highContrastBorders || cardBorderStyle === 'high_contrast';
  const isSolidLines = options.lineStyle === 'solid';
  const caps = getPaperFormatCapabilities(paperFormat, printScope);
  const safeCustomScale = Math.max(60, Math.min(140, Number(customScalePercent) || 100));
  const fontScaleFactor =
    (printFontScale === 'compact' ? 0.93 : printFontScale === 'large' ? 1.08 : 1) *
    (safeCustomScale / 100);
  const baseFontPt = caps.baseFontPt * fontScaleFactor;
  const rawFinanceHeight = caps.financeRowHeightPx[financialTableHeight];
  const financeRowHeightPx = compactRows ? Math.max(14, Math.round(rawFinanceHeight * 0.8)) : rawFinanceHeight;
  const lineHeightNumeric = lineHeight === 'compact' ? 1.15 : lineHeight === 'relaxed' ? 1.45 : 1.25;
  const safeGutterMm = Math.max(0, Math.min(25, Number(gutterMm) || 0));
  const fontCss = resolveFontFamilyCss(fontFamily);
  const assetOrigin = getAssetOriginPrefix();

  const pageOrientation = orientation === 'auto' ? caps.orientation : orientation;
  const pagePaper = isA5 ? 'A5' : 'A4';
  const pageMargin = caps.marginMm[paperMargins];
  const pageMarginNum = parseFloat(pageMargin) || 4;
  const paperW = pageOrientation === 'landscape' ? (isA5 ? 210 : 297) : (isA5 ? 148 : 210);
  const paperH = pageOrientation === 'landscape' ? (isA5 ? 148 : 210) : (isA5 ? 210 : 297);
  const printableH = Math.max(110, paperH - pageMarginNum * 2 - 2);
  const cardBorderCss =
    cardBorderStyle === 'double'
      ? '3px double #000000'
      : cardBorderStyle === 'minimal'
        ? '1px solid #000000'
        : isHighContrast
          ? '2.5px solid #000000'
          : `${isA5 || isDual ? '1.5px' : '2px'} solid #000000`;
  const innerBorderWidth = isHighContrast ? '1.5px' : '1px';
  const hdrBgColor = !printBackgrounds ? '#ffffff' : isBw ? '#f3f4f6' : '#eef1ec';
  const titleRowBgColor = !printBackgrounds ? '#ffffff' : isBw ? '#ffffff' : '#f4f6f2';
  const versoHdrBgColor = !printBackgrounds ? '#ffffff' : isBw ? '#f3f4f6' : '#2b3d22';
  const versoHdrTextColor = !printBackgrounds || isBw ? '#000000' : '#ffffff';

  return `<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <title>بطاقات الجرد الرسمية — ${escapeHtml(schoolName)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800;900&family=Amiri:wght@400;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" />
  <style>
    @font-face {
      font-family: 'ManaraDocs';
      src: url('${assetOrigin}/ManaraDocs_Amatti.ttf') format('truetype');
      font-weight: 400 900;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: 'ManaraDocsAmatti';
      src: url('${assetOrigin}/ManaraDocs_Amatti.ttf') format('truetype');
      font-weight: 400 900;
      font-style: normal;
      font-display: swap;
    }

    @page {
      size: ${pagePaper} ${pageOrientation};
      margin: ${pageMargin};
    }
    ${isTableScope && safeGutterMm > 0 ? `
    /* In RTL (<html dir="rtl">), odd/front sheets (وجه الصفحة) match @page :left and even/back sheets (الصفحة الخلفية) match @page :right */
    @page :left {
      margin-right: calc(${pageMargin} + ${safeGutterMm}mm);
      margin-left: ${pageMargin};
    }
    @page :right {
      margin-left: calc(${pageMargin} + ${safeGutterMm}mm);
      margin-right: ${pageMargin};
    }
    ` : ''}

    *, *::before, *::after {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      overflow: visible !important;
    }

    html, body {
      margin: 0 !important;
      padding: 0 !important;
      background: #ffffff !important;
      color: #000000 !important;
      direction: rtl !important;
      font-family: ${fontCss};
      font-size: ${baseFontPt.toFixed(2)}pt;
      line-height: ${lineHeightNumeric};
      overflow: visible !important;
      scrollbar-width: none !important;
      -ms-overflow-style: none !important;
      ${isGrayscale ? 'filter: grayscale(100%);' : ''}
    }

    ::-webkit-scrollbar {
      display: none !important;
      width: 0 !important;
      height: 0 !important;
    }

    .standalone-print-toolbar {
      position: sticky;
      top: 0;
      z-index: 1000;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: nowrap;
      background: #1e2819;
      color: #ffffff;
      padding: 10px 18px;
      margin: 0 auto 16px auto;
      max-width: ${isTableScope ? '297mm' : isA5 ? '168mm' : '210mm'};
      border-radius: 0 0 10px 10px;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.16);
      font-family: 'Cairo', 'Segoe UI', Tahoma, sans-serif;
    }

    @media screen {
      body.has-standalone-toolbar {
        background: #e4e4e7 !important;
        padding: 0 16px 28px 16px !important;
      }
      body.has-standalone-toolbar .card-page,
      body.has-standalone-toolbar .card-page-front {
        width: ${paperW}mm;
        max-width: ${paperW}mm;
        min-height: ${paperH}mm;
        height: ${paperH}mm;
        max-height: ${paperH}mm;
        padding: ${pageMargin} ${safeGutterMm > 0 ? `calc(${pageMargin} + ${safeGutterMm}mm)` : pageMargin} ${pageMargin} ${pageMargin};
        border: none;
        box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.3);
        margin: 0 auto 20px auto;
        background: #ffffff;
      }
      body.has-standalone-toolbar .card-page.card-page-back {
        padding: ${pageMargin} ${pageMargin} ${pageMargin} ${safeGutterMm > 0 ? `calc(${pageMargin} + ${safeGutterMm}mm)` : pageMargin};
      }
      body.has-standalone-toolbar .card-page > .bd-card {
        border: ${cardBorderCss};
        padding: ${isA5 ? '3.5mm 4.5mm' : '4.5mm 5.5mm'};
      }
      body.has-standalone-toolbar .dual-page-wrapper,
      body.has-standalone-toolbar .dual-page-front {
        width: ${paperW}mm;
        max-width: ${paperW}mm;
        min-height: ${paperH}mm;
        height: ${paperH}mm;
        max-height: ${paperH}mm;
        padding: ${pageMargin} ${safeGutterMm > 0 ? `calc(${pageMargin} + ${safeGutterMm}mm)` : pageMargin} ${pageMargin} ${pageMargin};
        box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.3);
        margin: 0 auto 20px auto;
        background: #ffffff;
      }
      body.has-standalone-toolbar .dual-page-wrapper.dual-page-back {
        padding: ${pageMargin} ${pageMargin} ${pageMargin} ${safeGutterMm > 0 ? `calc(${pageMargin} + ${safeGutterMm}mm)` : pageMargin};
      }
      body.has-standalone-toolbar .registry-sheet {
        width: ${paperW}mm;
        max-width: ${paperW}mm;
        min-height: ${paperH}mm;
        padding: ${pageMargin} ${safeGutterMm > 0 ? `calc(${pageMargin} + ${safeGutterMm}mm)` : pageMargin} ${pageMargin} ${pageMargin};
        box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.3);
        margin: 0 auto 20px auto;
        background: #ffffff;
      }
    }

    @media print {
      .no-print,
      .no-print *,
      .standalone-print-toolbar {
        display: none !important;
      }
      body.has-standalone-toolbar {
        background: #ffffff !important;
        padding: 0 !important;
      }
      body.has-standalone-toolbar .card-page,
      body.has-standalone-toolbar .dual-page-wrapper,
      body.has-standalone-toolbar .registry-sheet {
        width: 100% !important;
        max-width: none !important;
        box-shadow: none !important;
        margin: 0 auto !important;
      }
      body.has-standalone-toolbar .card-page,
      body.has-standalone-toolbar .card-page-front {
        height: ${printableH}mm !important;
        min-height: ${printableH}mm !important;
        max-height: ${printableH}mm !important;
        padding: 0 ${safeGutterMm > 0 ? `${safeGutterMm}mm` : '0'} 0 0 !important;
      }
      body.has-standalone-toolbar .card-page.card-page-back {
        padding: 0 0 0 ${safeGutterMm > 0 ? `${safeGutterMm}mm` : '0'} !important;
      }
      body.has-standalone-toolbar .card-page > .bd-card {
        border: ${cardBorderCss};
        padding: ${isA5 ? '3.5mm 4.5mm' : '4.5mm 5.5mm'};
      }
      body.has-standalone-toolbar .dual-page-wrapper,
      body.has-standalone-toolbar .dual-page-front {
        height: ${printableH}mm !important;
        min-height: ${printableH}mm !important;
        max-height: ${printableH}mm !important;
        padding: 0 ${safeGutterMm > 0 ? `${safeGutterMm}mm` : '0'} 0 0 !important;
      }
      body.has-standalone-toolbar .dual-page-wrapper.dual-page-back {
        padding: 0 0 0 ${safeGutterMm > 0 ? `${safeGutterMm}mm` : '0'} !important;
      }
      body.has-standalone-toolbar .registry-sheet,
      .registry-sheet {
        min-height: auto !important;
        padding: 0 !important;
      }
    }

    /* Card Page Container */
    .card-page,
    .card-page-front {
      position: relative;
      width: 100%;
      background: #ffffff;
      padding: 0 ${safeGutterMm > 0 ? `${safeGutterMm}mm` : '0'} 0 0;
      box-sizing: border-box;
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      height: ${printableH}mm;
      min-height: ${printableH}mm;
      max-height: ${printableH}mm;
      margin: 0 auto;
    }
    .card-page.card-page-back {
      padding: 0 0 0 ${safeGutterMm > 0 ? `${safeGutterMm}mm` : '0'};
    }
    .card-page > .bd-card {
      border: ${cardBorderCss};
      padding: ${isA5 ? '3.5mm 4.5mm' : '4.5mm 5.5mm'};
    }

    /* Dual Cards Wrapper (2 cards per A4 page) */
    .dual-page-wrapper,
    .dual-page-front {
      position: relative;
      width: 100%;
      height: ${printableH}mm;
      max-height: ${printableH}mm;
      padding: 0 ${safeGutterMm > 0 ? `${safeGutterMm}mm` : '0'} 0 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 2px;
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
      box-sizing: border-box;
      margin: 0 auto;
    }
    .dual-page-wrapper.dual-page-back {
      padding: 0 0 0 ${safeGutterMm > 0 ? `${safeGutterMm}mm` : '0'};
    }

    .dual-card {
      position: relative;
      width: 100%;
      background: #ffffff;
      border: ${cardBorderCss};
      padding: 2.5mm 3.5mm;
      box-sizing: border-box;
      flex: 1 1 0;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      font-size: ${(6.8 * fontScaleFactor).toFixed(2)}pt;
      line-height: ${lineHeightNumeric};
    }

    .card-watermark {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      user-select: none;
      z-index: 5;
      overflow: hidden;
    }
    .card-watermark-inner {
      transform: rotate(-35deg);
      color: rgba(15, 23, 42, 0.08);
      padding: 6px 22px;
      font-size: ${isTableScope || !isA5 ? '32pt' : '24pt'};
      font-weight: 900;
      letter-spacing: 2px;
      text-transform: uppercase;
      white-space: nowrap;
    }

    .dual-cut-line {
      text-align: center;
      font-size: 6.8pt;
      color: #555555;
      border-top: 1px dashed #6b7280;
      margin: 1mm 0;
      padding-top: 0.5mm;
      font-weight: bold;
      flex-shrink: 0;
    }

    .card-page:last-child,
    .dual-page-wrapper:last-child,
    .registry-sheet:last-child {
      page-break-after: avoid !important;
      break-after: avoid !important;
    }

    /* Registry Header & Stamp Components */
    .official-header {
      border-bottom: 1.5px solid ${isBw ? '#000000' : '#2b3d22'};
      padding-bottom: ${isDual ? '2px' : '4px'};
      margin-bottom: 0;
      flex-shrink: 0;
    }

    .header-columns {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
      align-items: center;
      gap: 6px;
      font-size: ${isDual ? '5.8pt' : isA5 ? '6.4pt' : '7.4pt'};
      font-weight: 700;
      line-height: 1.25;
    }

    .header-right {
      text-align: right;
      color: #1f2937;
    }

    .header-center {
      text-align: center;
    }

    .header-left {
      text-align: left;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 1px;
    }

    .rep-title {
      font-family: 'Amiri', 'Cairo', serif;
      font-size: ${isDual ? '7.4pt' : isA5 ? '8.4pt' : '9.6pt'};
      font-weight: 700;
      color: #000000;
    }

    .min-title {
      font-family: 'Amiri', 'Cairo', serif;
      font-size: ${isDual ? '6.6pt' : isA5 ? '7.4pt' : '8.4pt'};
      font-weight: 700;
      color: ${isBw ? '#000000' : '#2b3d22'};
    }

    .year-title {
      font-size: ${isDual ? '5.4pt' : isA5 ? '6pt' : '6.8pt'};
      color: #4b5563;
      font-weight: 700;
      margin-top: 1px;
    }

    .stamp-box {
      border-left: 1px solid #000000;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .stamp-box:last-child {
      border-left: none;
    }

    /* Full Registry Table Sheet (A4 Landscape) */
    .registry-sheet {
      position: relative;
      width: 100%;
      background: #ffffff;
      padding: 0 ${safeGutterMm > 0 ? `${safeGutterMm}mm` : '0'} 0 0;
      box-sizing: border-box;
      font-size: ${(7.5 * fontScaleFactor).toFixed(2)}pt;
    }

    .registry-table {
      width: 100%;
      border-collapse: collapse;
      border: ${isHighContrast ? '2px' : '1px'} solid #000000;
      text-align: center;
      font-size: ${(8.5 * fontScaleFactor).toFixed(2)}pt;
      margin-top: 6px;
    }

    .registry-table th {
      background: ${!printBackgrounds ? '#ffffff' : '#f3f4f6'} !important;
      border: ${innerBorderWidth} solid #000000;
      font-weight: 900;
      padding: ${compactRows ? '2px' : '4px'} 3px;
      color: #000000;
    }

    .registry-table td {
      border: ${innerBorderWidth} solid #000000;
      padding: ${compactRows ? '2px' : '4px'} 3px;
    }

    .registry-table.compact-rows th,
    .registry-table.compact-rows td {
      padding: 1.5px 2px;
    }

    ${tableStriped && printBackgrounds ? `
    .registry-table.table-striped tbody tr:nth-child(even) td {
      background: #f8fafc !important;
    }
    ` : ''}

    .registry-stamps {
      display: flex;
      align-items: flex-start;
      justify-content: space-around;
      gap: 12px;
      margin-top: 18px;
      padding-top: 8px;
      text-align: center;
      font-size: ${(8.5 * fontScaleFactor).toFixed(2)}pt;
      font-weight: 900;
    }

    .stamp-reserve-oval {
      width: 64px;
      height: 42px;
      border-radius: 50%;
      border: 1px dashed #9ca3af;
      margin: 6px auto 0 auto;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 6pt;
      color: #9ca3af;
      font-weight: 700;
    }

    .card-stamp-circle {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 36px;
      height: 18px;
      border: 1px dashed #9ca3af;
      border-radius: 999px;
      padding: 1px 6px;
      font-size: 4.5pt;
      color: #6b7280;
    }

    /* =====================================================================
       BILINGUAL DIDACTIC INVENTORY CARD (عربي / فرنسي - Arabe / Français)
       ===================================================================== */
    .bd-card {
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      gap: ${isDual ? '3px' : '5px'};
      flex: 1;
      height: 100%;
      min-height: 0;
      color: #111827;
      font-family: ${fontCss};
    }
    .bd-front-top {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .bd-inst-bar {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
      align-items: center;
      gap: 6px;
      border-bottom: 2px solid ${isBw ? '#000000' : '#2b3d22'};
      padding-bottom: ${isDual ? '2px' : '3px'};
      margin-bottom: ${isDual ? '3px' : '4px'};
      font-size: ${((isDual ? 5.5 : 6.5) * fontScaleFactor).toFixed(2)}pt;
      font-weight: 700;
      color: ${isBw ? '#000000' : '#1f2937'};
      flex-shrink: 0;
    }
    .bd-inst-side-right {
      text-align: right;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .bd-inst-side-left {
      text-align: left;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .bd-inst-center {
      text-align: center;
      font-weight: 900;
      white-space: nowrap;
      color: ${isBw ? '#000000' : '#2b3d22'};
    }
    .bd-doc-title-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border: ${isHighContrast ? '2px' : '1.5px'} solid #000000;
      background: ${titleRowBgColor};
      padding: ${isDual ? '2px 6px' : isA5 ? '3px 8px' : '5px 10px'};
      margin-bottom: ${isDual ? '2px' : '4px'};
      flex-shrink: 0;
    }
    .bd-doc-title-ar {
      font-size: ${((isDual ? 8 : isA5 ? 9.5 : 11) * fontScaleFactor).toFixed(2)}pt;
      font-weight: 900;
      color: #000000;
    }
    .bd-doc-title-fr {
      font-size: ${((isDual ? 6.5 : isA5 ? 7.5 : 8.5) * fontScaleFactor).toFixed(2)}pt;
      font-weight: 800;
      letter-spacing: 0.4px;
      color: #1f2937;
      direction: ltr;
    }
    .bd-top-lines {
      border: ${isHighContrast ? '2px' : '1.5px'} solid #000000;
      padding: ${isDual ? '4px 6px' : isA5 ? '6px 8px' : '9px 10px'};
      margin-bottom: ${isDual ? '3px' : '5px'};
      background: #ffffff;
      font-size: ${((isDual ? 6.2 : isA5 ? 7.2 : 8.2) * fontScaleFactor).toFixed(2)}pt;
      font-weight: 700;
      display: flex;
      flex-direction: column;
      gap: ${isDual ? '3px' : isA5 ? '6px' : '8px'};
    }
    .bd-top-line {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 6px;
    }
    .bd-top-label {
      white-space: nowrap;
      font-weight: 800;
    }
    .bd-top-fill {
      flex: 1;
      border-bottom: 1.2px ${isSolidLines ? 'solid' : 'dotted'} #374151;
      min-height: ${isDual ? '12px' : isA5 ? '16px' : '20px'};
      padding: 0 6px;
      font-weight: 900;
      font-family: 'JetBrains Mono', monospace;
      text-align: center;
    }
    .bd-id-hdr {
      background: ${hdrBgColor};
      border-bottom: ${innerBorderWidth} solid #000000;
      padding: ${isDual ? '2px 3px' : '3px 4px'};
      font-size: ${((isDual ? 5.8 : isA5 ? 6.4 : 7.4) * fontScaleFactor).toFixed(2)}pt;
      font-weight: 800;
      line-height: 1.2;
    }
    .bd-id-hdr .fr {
      display: block;
      font-size: ${((isDual ? 5.2 : isA5 ? 5.8 : 6.6) * fontScaleFactor).toFixed(2)}pt;
      font-weight: 700;
      color: #374151;
      direction: ltr;
    }
    .bd-block {
      border: ${isHighContrast ? '2px' : '1.5px'} solid #000000;
      margin-bottom: ${isDual ? '3px' : '5px'};
      background: #ffffff;
    }
    .bd-block-hdr {
      background: ${hdrBgColor};
      border-bottom: ${innerBorderWidth} solid #000000;
      padding: ${isDual ? '2px 6px' : '3px 8px'};
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: ${((isDual ? 6 : isA5 ? 6.8 : 7.8) * fontScaleFactor).toFixed(2)}pt;
      font-weight: 900;
    }
    .bd-block-hdr .fr-hint {
      font-size: ${((isDual ? 5.2 : isA5 ? 6 : 6.8) * fontScaleFactor).toFixed(2)}pt;
      font-weight: 700;
      color: #374151;
    }
    .bd-block-body {
      padding: ${isDual ? '4px 6px' : isA5 ? '6px 8px' : '8px 10px'};
      min-height: ${isDual ? '28px' : isA5 ? '50px' : '80px'};
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: ${isDual ? '3px' : isA5 ? '5px' : '7px'};
    }
    .bd-block-body.bd-char-body {
      min-height: ${isDual ? '34px' : isA5 ? '62px' : '102px'};
    }
    .bd-block-body.bd-split-body {
      min-height: ${isDual ? '28px' : isA5 ? '50px' : '78px'};
    }
    .bd-designation-val {
      display: flex;
      flex-direction: column;
      gap: ${isDual ? '1.5px' : '3px'};
      width: 100%;
    }
    .bd-desig-row {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      align-items: baseline;
      gap: ${isDual ? '4px' : '6px'};
      width: 100%;
    }
    .bd-desig-row + .bd-desig-row {
      border-top: 1px dotted #cbd5e1;
      padding-top: ${isDual ? '1.5px' : '2.5px'};
    }
    .bd-desig-label {
      font-size: ${((isDual ? 5.1 : isA5 ? 5.9 : 6.8) * fontScaleFactor).toFixed(2)}pt;
      font-weight: 800;
      color: #475569;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .bd-designation-registry {
      font-size: ${((isDual ? 6.4 : isA5 ? 7.6 : 8.8) * fontScaleFactor).toFixed(2)}pt;
      font-weight: 800;
      color: #1e293b;
      line-height: 1.2;
      text-align: right;
    }
    .bd-designation-ar {
      font-size: ${((isDual ? 6.8 : isA5 ? 8.4 : 9.8) * fontScaleFactor).toFixed(2)}pt;
      font-weight: 900;
      color: #000000;
      line-height: 1.22;
      text-align: right;
      direction: rtl;
    }
    .bd-designation-fr {
      font-size: ${((isDual ? 6.1 : isA5 ? 7.4 : 8.8) * fontScaleFactor).toFixed(2)}pt;
      font-weight: 800;
      color: #1f2937;
      text-transform: uppercase;
      letter-spacing: 0.35px;
      line-height: 1.22;
      text-align: left;
      direction: ltr;
    }
    .bd-desig-blank-row {
      display: flex;
      align-items: baseline;
      gap: ${isDual ? '4px' : '6px'};
      width: 100%;
    }
    .bd-desig-blank-row .bd-dotted-line {
      flex: 1;
      height: ${isDual ? '8px' : isA5 ? '11px' : '14px'};
    }
    .bd-cell-bilingual {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: ${isDual ? '1px' : '2px'};
      line-height: 1.18;
    }
    .bd-cell-ar {
      font-size: ${((isDual ? 5.6 : isA5 ? 6.4 : 7.4) * fontScaleFactor).toFixed(2)}pt;
      font-weight: 900;
      color: #000000;
    }
    .bd-cell-scope {
      font-size: ${((isDual ? 4.8 : isA5 ? 5.4 : 6.2) * fontScaleFactor).toFixed(2)}pt;
      font-weight: 800;
      color: #334155;
    }
    .bd-cell-fr {
      font-size: ${((isDual ? 4.9 : isA5 ? 5.6 : 6.4) * fontScaleFactor).toFixed(2)}pt;
      font-weight: 700;
      color: #374151;
      direction: ltr;
    }
    .bd-char-val {
      font-size: ${((isDual ? 6.5 : isA5 ? 7.4 : 8.4) * fontScaleFactor).toFixed(2)}pt;
      font-weight: 600;
      line-height: 1.4;
    }
    .bd-dotted-line {
      border-bottom: 1px ${isSolidLines ? 'solid' : 'dotted'} #4b5563;
      height: ${isDual ? '10px' : isA5 ? '13px' : '16px'};
      width: 100%;
    }
    .bd-block-desig {
      flex: 0.9;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .bd-block-char {
      flex: 1.3;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .bd-block-desig > .bd-block-body,
    .bd-block-char > .bd-block-body {
      flex: 1;
    }
    .bd-split-row {
      display: grid;
      grid-template-columns: 32% 68%;
      border: ${isHighContrast ? '2px' : '1.5px'} solid #000000;
      margin-bottom: 0;
      flex: 0.95;
      min-height: 0;
    }
    .bd-split-cell {
      display: flex;
      flex-direction: column;
      min-height: 0;
    }
    .bd-split-cell > .bd-block-body {
      flex: 1;
    }
    .bd-split-cell:first-child {
      border-left: ${innerBorderWidth} solid #000000;
    }
    .bd-finance-wrap {
      flex: 0 0 auto;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .bd-verso-stack {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      gap: ${isDual ? '3px' : '5px'};
    }
    .bd-tbl {
      width: 100%;
      border-collapse: collapse;
      border: ${isHighContrast ? '2px' : '1.5px'} solid #000000;
      text-align: center;
      table-layout: fixed;
      font-size: ${((isDual ? 5.8 : isA5 ? 6.4 : 7.4) * fontScaleFactor).toFixed(2)}pt;
    }
    .bd-tbl-fill {
      flex: 1;
      height: 100%;
    }
    .bd-finance-wrap .bd-tbl-fill {
      flex: 0 0 auto;
      height: auto;
    }
    .bd-tbl th {
      background: ${hdrBgColor} !important;
      border: ${innerBorderWidth} solid #000000;
      padding: ${compactRows ? '1px 2px' : isDual ? '2px 2px' : '3px 3px'};
      font-weight: 800;
      color: #000000;
      line-height: 1.2;
      vertical-align: middle;
    }
    .bd-tbl-fill thead tr {
      height: ${isDual ? '16px' : isA5 ? '22px' : '26px'};
    }
    .bd-tbl th .fr {
      display: block;
      font-size: ${((isDual ? 5 : isA5 ? 5.6 : 6.4) * fontScaleFactor).toFixed(2)}pt;
      font-weight: 700;
      color: #374151;
      direction: ltr;
    }
    .bd-tbl td {
      border: ${innerBorderWidth} solid #000000;
      padding: ${compactRows ? '1px 2px' : isDual ? '1.5px 2px' : '2px 3px'};
      height: ${compactRows ? (isDual ? '12px' : isA5 ? '16px' : '20px') : (isDual ? '14px' : isA5 ? '19px' : '24px')};
      font-variant-numeric: tabular-nums;
      word-break: break-word;
    }
    ${tableStriped && printBackgrounds ? `
    .bd-tbl tbody tr:nth-child(even) td {
      background: #f8faf8 !important;
    }
    ` : ''}
    .bd-tbl-fill tbody td {
      height: auto;
      vertical-align: middle;
    }
    .bd-finance-wrap .bd-tbl-fill tbody tr {
      height: ${financeRowHeightPx}px;
    }
    .bd-finance-wrap .bd-tbl-fill tbody td {
      height: ${financeRowHeightPx}px;
      line-height: 1.2;
      padding: ${compactRows ? '0.5px 2px' : isDual ? '1px 2px' : '1.5px 3px'};
    }
    .card-print-footer {
      font-size: ${isDual ? '5pt' : '6pt'};
      color: #4b5563;
      border-top: 1px dotted #9ca3af;
      margin-top: 3px;
      padding-top: 2px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
      font-variant-numeric: tabular-nums;
    }
    .bd-verso-sec {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      margin-bottom: 0;
    }
    .bd-verso-sec.bd-verso-sec-primary {
      flex: 1.15;
    }
    .bd-verso-hdr {
      background: ${versoHdrBgColor};
      color: ${versoHdrTextColor};
      border: ${isHighContrast ? '2px' : '1.5px'} solid #000000;
      border-bottom: none;
      padding: ${isDual ? '2px 6px' : '3px 8px'};
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: ${((isDual ? 6.2 : isA5 ? 7 : 8) * fontScaleFactor).toFixed(2)}pt;
      font-weight: 900;
      flex-shrink: 0;
    }
    .bd-verso-hdr .fr {
      font-size: ${((isDual ? 5.6 : isA5 ? 6.4 : 7.4) * fontScaleFactor).toFixed(2)}pt;
      font-weight: 700;
      direction: ltr;
    }
  </style>
</head>
<body class="${isA5 ? 'format-a5' : isDual ? 'format-dual' : 'format-a4'}${standaloneToolbar ? ' has-standalone-toolbar' : ''}">
  ${standaloneToolbar ? `
  <div class="standalone-print-toolbar no-print">
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0;">
      <span style="background: #3b5030; color: #fff; padding: 3px 8px; border-radius: 5px; font-size: 11px; font-weight: 800; white-space: nowrap; flex-shrink: 0;">نموذج رسمي</span>
      <span style="font-weight: 800; font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${isTableScope ? 'بطاقات الجرد العام (A4 أفقي)' : 'بطاقة جرد الوسائل التعليمية (عربي/فرنسي)'} · ${escapeHtml(paperFormat)}</span>
    </div>
    <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
      <button type="button" onclick="window.print()" style="background: #3c542e; color: #fff; border: 1px solid #5a7d47; padding: 6px 14px; border-radius: 6px; font-weight: 800; font-size: 12px; cursor: pointer; white-space: nowrap;">
        طباعة الآن (Ctrl+P)
      </button>
      <button type="button" onclick="window.close()" style="background: #334155; color: #fff; border: none; padding: 6px 12px; border-radius: 6px; font-weight: 700; font-size: 12px; cursor: pointer; white-space: nowrap;">
        إغلاق التبويب
      </button>
    </div>
  </div>
  ` : ''}
  ${isTableScope ? renderRegistrySummaryTable(items, options) : renderCardsCollection(items, options)}
</body>
</html>`;
}

function renderWatermarkOverlay(options: InventoryCardPrintOptions): string {
  const wm = resolveWatermarkText(options.watermark, options.customWatermarkText);
  if (!wm) return '';
  return `<div class="card-watermark"><div class="card-watermark-inner">${escapeHtml(wm)}</div></div>`;
}

function buildSignersList(options: InventoryCardPrintOptions): Array<{ title: string }> {
  const signers: Array<{ title: string }> = [];
  if (options.showEconomist !== false) {
    signers.push({ title: options.economistTitle?.trim() || 'المقتصد / مسير المصالح الاقتصادية:' });
  }
  if (options.showLabManager !== false) {
    signers.push({ title: `${resolveActiveLabRank(options.labManagerTitle)}:` });
  }
  if (options.includeSupervisorStamp !== false) {
    signers.push({ title: options.nazirTitle?.trim() || 'الناظر (الختم والإمضاء):' });
  }
  if (options.showTeacher === true) {
    signers.push({ title: options.teacherTitle?.trim() || 'الأستاذ المؤطر:' });
  }
  if (options.showInspector === true) {
    signers.push({ title: options.inspectorTitle?.trim() || 'مفتش المادة:' });
  }
  if (options.showPrincipal !== false) {
    signers.push({ title: options.principalTitle?.trim() || 'مدير المؤسسة:' });
  }
  return signers;
}

function renderRegistrySummaryTable(items: InventoryItemForPrint[], options: InventoryCardPrintOptions): string {
  const {
    directorate,
    schoolName,
    commune,
    includeOfficialHeader = true,
    headerStyle = 'official',
    country = 'الجمهورية الجزائرية الديمقراطية الشعبية',
    ministry = 'وزارة التربية الوطنية',
    laboratory = 'مخبر العلوم الفيزيائية و العلوم الطبيعية',
    showRepublicHeader = true,
    showMinistry = true,
    showInstitutionDetails = true,
    showLogo = false,
    showDate = true,
    showPrintDateTime = false,
    customDisclaimer = '',
    showSignatures = true,
    reserveStampSpace = false,
    tableStriped = false,
    compactRows = false,
  } = options;
  const academicYear = options.academicYear || (typeof window !== 'undefined' ? localStorage.getItem('algeria_lab_academic_year') : null) || '2026/2027';
  const currentDate = showPrintDateTime
    ? new Date().toLocaleString('ar-DZ', { dateStyle: 'short', timeStyle: 'short' })
    : new Date().toLocaleDateString('ar-DZ');
  const assetOrigin = getAssetOriginPrefix();
  const logoSrc = options.logoUrl?.trim() || `${assetOrigin}/ministry-logo.png`;
  const signers = showSignatures ? buildSignersList(options) : [];
  const formattedSchool = formatSchoolWithCommune(schoolName, commune);
  const tableClasses = [
    'registry-table',
    tableStriped ? 'table-striped' : '',
    compactRows ? 'compact-rows' : '',
  ].filter(Boolean).join(' ');

  return `
    <div class="registry-sheet">
      ${renderWatermarkOverlay(options)}
      ${includeOfficialHeader ? `
      <div class="official-header" style="${
        headerStyle === 'minimal'
          ? 'border-bottom: 1px solid #9ca3af; padding-bottom: 6px; margin-bottom: 8px;'
          : headerStyle === 'modern'
            ? 'border-bottom: 4px double #065f46; padding-bottom: 8px; margin-bottom: 10px;'
            : 'border-bottom: 2px solid #000000; padding-bottom: 8px; margin-bottom: 10px;'
      }">
        <div class="header-columns" style="${
          headerStyle === 'compact'
            ? 'display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;'
            : ''
        }">
          <div class="header-right">
            ${showInstitutionDetails ? `
              <div>${escapeHtml(directorate)}</div>
              <div>${escapeHtml(formattedSchool)}</div>
              <div style="font-size: 0.9em; color: #374151;">${escapeHtml(laboratory)}</div>
            ` : ''}
          </div>
          <div class="header-center" style="display:flex;flex-direction:column;align-items:center;justify-content:center;">
            ${showLogo ? `<img src="${escapeHtml(logoSrc)}" alt="شعار الوزارة" style="height:36px;width:auto;object-fit:contain;margin-bottom:3px;" />` : ''}
            ${showRepublicHeader ? `<div class="rep-title">${escapeHtml(country)}</div>` : ''}
            ${showMinistry ? `<div class="min-title">${escapeHtml(ministry)}</div>` : ''}
            <h2 style="font-size: 11.5pt; font-weight: 900; margin: 4px 0 0 0; text-decoration: underline;">بطاقات الجرد العام للوسائل والتجهيزات</h2>
          </div>
          <div class="header-left">
            ${showDate ? `<div>السنة الدراسية: ${escapeHtml(academicYear)}</div>` : ''}
            <div>العدد الإجمالي: ${items.length}</div>
          </div>
        </div>
      </div>
      ` : ''}

      <table class="${tableClasses}">
        <thead>
          <tr>
            <th style="width: 4%;">#</th>
            <th style="width: 11%;">رقم الجرد</th>
            <th style="width: 22%; text-align: right; padding-right: 6px;">تعيين الشيء ومواصفاته</th>
            <th style="width: 11%;">الجرد التأسيسي</th>
            <th style="width: 11%;">المراجعة العشرية</th>
            <th style="width: 7%;">الكمية</th>
            <th style="width: 14%;">الممون / المصدر</th>
            <th style="width: 8%;">الحالة</th>
            <th style="width: 12%;">ملاحظات</th>
          </tr>
        </thead>
        <tbody>
          ${items.map((it, idx) => `
            <tr>
              <td style="font-weight: bold;">${idx + 1}</td>
              <td style="font-weight: 800; font-family: 'JetBrains Mono', monospace;">${escapeHtml(it.serialNumber)}</td>
              <td style="font-weight: 700; text-align: right; padding-right: 6px;">${escapeHtml(it.name)}</td>
              <td>${escapeHtml(it.foundationalInventory || '---')}</td>
              <td>${escapeHtml(it.decennialReview || '---')}</td>
              <td style="font-weight: bold;">${escapeHtml(it.totalQuantity)}</td>
              <td>${escapeHtml(it.supplier || '---')}</td>
              <td>${escapeHtml(it.status || 'جيدة')}</td>
              <td style="color: #374151;">${escapeHtml(it.notes || '---')}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      ${signers.length > 0 ? `
      <div class="registry-stamps">
        ${signers.map((s) => `
          <div style="min-width: 85px; display: flex; flex-direction: column; align-items: center;">
            <div style="text-decoration: underline; margin-bottom: 6px;">${escapeHtml(s.title.replace(/:$/, ''))}</div>
            ${reserveStampSpace ? `<div class="stamp-reserve-oval">ختم رسمي</div>` : `<div style="height: 36px;"></div>`}
          </div>
        `).join('')}
      </div>
      ` : ''}
      ${(options.includePageFooter || customDisclaimer.trim()) ? `
        <div class="card-print-footer" style="margin-top: 10px;">
          <span>${escapeHtml(formattedSchool)} · ${escapeHtml(academicYear)}</span>
          ${customDisclaimer.trim() ? `<span style="font-weight: 700; color: #1f2937;">${escapeHtml(customDisclaimer.trim())}</span>` : ''}
          ${options.includePageFooter ? `<span>بطاقات الجرد العام · ${escapeHtml(currentDate)}</span>` : ''}
        </div>
      ` : ''}
    </div>
  `;
}

function renderCardsCollection(items: InventoryItemForPrint[], options: InventoryCardPrintOptions): string {
  const {
    paperFormat,
    printSides,
    copies = 1,
    duplexOrder = 'interleaved',
    includePageFooter = false,
    showPrintDateTime = false,
    customDisclaimer = '',
    academicYear = '2026/2027',
  } = options;
  const safeCopies = Math.max(1, Math.min(99, Number(copies) || 1));
  const expandedItems: InventoryItemForPrint[] = [];
  items.forEach((item) => {
    for (let c = 0; c < safeCopies; c++) {
      expandedItems.push(item);
    }
  });
  const printDateStr = showPrintDateTime
    ? new Date().toLocaleString('ar-DZ', { dateStyle: 'short', timeStyle: 'short' })
    : new Date().toLocaleDateString('ar-DZ');
  const trimmedDisclaimer = customDisclaimer.trim();
  const formattedSchool = formatSchoolWithCommune(options.schoolName, options.commune);

  const renderPageFooter = (pageIdx: number, totalPages: number, sideLabel: string) =>
    includePageFooter || trimmedDisclaimer
      ? `<div class="card-print-footer"><span>${escapeHtml(formattedSchool)} · ${escapeHtml(academicYear)}</span>${trimmedDisclaimer ? `<span style="font-weight: 700; color: #1f2937;">${escapeHtml(trimmedDisclaimer)}</span>` : ''}${includePageFooter ? `<span>${sideLabel} · صفحة ${pageIdx} من ${totalPages} · ${escapeHtml(printDateStr)}</span>` : ''}</div>`
      : '';

  const renderFront = (item: InventoryItemForPrint, isDual = false) =>
    renderBilingualDidacticCardFront(item, options, isDual);

  const renderBack = (item: InventoryItemForPrint, isDual = false) =>
    renderBilingualDidacticCardBack(item, options, isDual);

  const showCutLine = options.showDualCutLine !== false;
  const wmHtml = renderWatermarkOverlay(options);

  if (paperFormat === 'A4_DUAL') {
    const pairs: InventoryItemForPrint[][] = [];
    for (let i = 0; i < expandedItems.length; i += 2) {
      pairs.push(expandedItems.slice(i, i + 2));
    }
    const renderDualFrontSheet = (pair: InventoryItemForPrint[], pageNum: number, totalPages: number) => `
      <div class="dual-page-wrapper dual-page-front">
        <div class="dual-card">
          ${wmHtml}
          ${renderFront(pair[0], true)}
        </div>
        ${showCutLine ? '<div class="dual-cut-line">✂ خط القطع والفصل المعتمد للبطاقات (A5) ✂</div>' : '<div style="height: 2mm;"></div>'}
        ${pair[1] ? `
          <div class="dual-card">
            ${wmHtml}
            ${renderFront(pair[1], true)}
          </div>
        ` : `
          <div class="dual-card" style="border: 1px dashed #999; display: flex; align-items: center; justify-content: center; color: #888;">
            بطاقة فارغة (نهاية القائمة)
          </div>
        `}
        ${renderPageFooter(pageNum, totalPages, 'الوجه الأمامي')}
      </div>
    `;
    const renderDualBackSheet = (pair: InventoryItemForPrint[], pageNum: number, totalPages: number) => `
      <div class="dual-page-wrapper dual-page-back">
        <div class="dual-card">
          ${wmHtml}
          ${renderBack(pair[0], true)}
        </div>
        ${showCutLine ? '<div class="dual-cut-line">✂ خط القطع والفصل المعتمد للبطاقات (A5) ✂</div>' : '<div style="height: 2mm;"></div>'}
        ${pair[1] ? `
          <div class="dual-card">
            ${wmHtml}
            ${renderBack(pair[1], true)}
          </div>
        ` : `
          <div class="dual-card" style="border: 1px dashed #999; display: flex; align-items: center; justify-content: center; color: #888;">
            بطاقة فارغة (نهاية القائمة)
          </div>
        `}
        ${renderPageFooter(pageNum, totalPages, 'الوجه الخلفي')}
      </div>
    `;

    const totalDualPages = pairs.length * (printSides === 'both' ? 2 : 1);
    if (printSides === 'back') {
      return pairs.map((pair, idx) => renderDualBackSheet(pair, idx + 1, totalDualPages)).join('');
    }
    if (printSides === 'front') {
      return pairs.map((pair, idx) => renderDualFrontSheet(pair, idx + 1, totalDualPages)).join('');
    }
    if (duplexOrder === 'front_then_back') {
      const fronts = pairs.map((pair, idx) => renderDualFrontSheet(pair, idx + 1, totalDualPages)).join('');
      const backs = pairs.map((pair, idx) => renderDualBackSheet(pair, pairs.length + idx + 1, totalDualPages)).join('');
      return fronts + backs;
    }
    return pairs.map((pair, idx) =>
      renderDualFrontSheet(pair, idx * 2 + 1, totalDualPages) +
      renderDualBackSheet(pair, idx * 2 + 2, totalDualPages)
    ).join('');
  }

  // Standard A4 or A5 pages
  const totalPages = expandedItems.length * (printSides === 'both' ? 2 : 1);
  if (printSides === 'both' && duplexOrder === 'front_then_back') {
    const fronts = expandedItems.map((item, idx) => `
      <div class="card-page card-page-front">
        ${wmHtml}
        ${renderFront(item, false)}
        ${renderPageFooter(idx + 1, totalPages, 'الوجه الأمامي')}
      </div>
    `).join('');
    const backs = expandedItems.map((item, idx) => `
      <div class="card-page card-page-back">
        ${wmHtml}
        ${renderBack(item, false)}
        ${renderPageFooter(expandedItems.length + idx + 1, totalPages, 'الوجه الخلفي')}
      </div>
    `).join('');
    return fronts + backs;
  }

  return expandedItems.map((item, idx) => {
    const frontPageNum = printSides === 'both' ? idx * 2 + 1 : idx + 1;
    const backPageNum = printSides === 'both' ? idx * 2 + 2 : idx + 1;
    return `
      ${(printSides === 'both' || printSides === 'front') ? `
        <div class="card-page card-page-front">
          ${wmHtml}
          ${renderFront(item, false)}
          ${renderPageFooter(frontPageNum, totalPages, 'الوجه الأمامي')}
        </div>
      ` : ''}
      ${(printSides === 'both' || printSides === 'back') ? `
        <div class="card-page card-page-back">
          ${wmHtml}
          ${renderBack(item, false)}
          ${renderPageFooter(backPageNum, totalPages, 'الوجه الخلفي')}
        </div>
      ` : ''}
    `;
  }).join('');
}

function renderBilingualDidacticCardFront(
  item: InventoryItemForPrint,
  options: InventoryCardPrintOptions,
  isDual = false
): string {
  const {
    directorate,
    schoolName,
    commune,
    academicYear = '2026/2027',
    includeOfficialHeader = true,
    includeQrCode = true,
    includeStampBox = true,
    paperFormat,
    headerStyle = 'official',
    country = 'الجمهورية الجزائرية الديمقراطية الشعبية',
    ministry = 'وزارة التربية الوطنية',
    laboratory = 'مخبر العلوم الفيزيائية و العلوم الطبيعية',
    showRepublicHeader = false,
    showMinistry = false,
    showInstitutionDetails = true,
    showLogo = false,
    showDate = false,
    printBackgrounds = true,
    highContrastBorders = false,
    cardBorderStyle = 'classic',
  } = options;

  const isA5 = paperFormat === 'A5';
  const isBlank = !item.name?.trim() && !item.registryName?.trim() && !item.smartNameAr?.trim() && !item.serialNumber?.trim();
  const caps = getPaperFormatCapabilities(paperFormat, 'single');
  const safeCustomScale = Math.max(60, Math.min(140, Number(options.customScalePercent) || 100));
  const scaleFactor =
    (options.printFontScale === 'compact' ? 0.93 : options.printFontScale === 'large' ? 1.08 : 1) *
    (safeCustomScale / 100);
  const sc = (pt: number) => `${(pt * scaleFactor).toFixed(2)}pt`;
  const qrSvg = includeQrCode && !isBlank
    ? renderQrCodeSvg(buildQrPayload(item, options, 'DZ-EDU-DIDACTIC'), isDual ? 26 : caps.qrSizePx)
    : '';
  const assetOrigin = getAssetOriginPrefix();
  const logoSrc = options.logoUrl?.trim() || `${assetOrigin}/ministry-logo.png`;
  const cellBg = !printBackgrounds ? '#ffffff' : options.colorMode === 'bw' ? '#f3f4f6' : '#eef1ec';
  const cellBorderW = highContrastBorders || cardBorderStyle === 'high_contrast' ? '1.5px' : '1px';
  const formattedSchool = formatSchoolWithCommune(schoolName, commune);
  const instBarBorderColor = options.colorMode === 'bw' ? '#000000' : '#2b3d22';

  const classification = !isBlank ? resolveInventoryCardClassification(item) : null;
  const serialValue = item.serialNumber?.trim() || '';
  const designations = !isBlank
    ? resolveInventoryCardDesignations(item)
    : { registryName: '', approvedAr: '', ar: '', fr: '', isBlank: true };
  const characteristicsValue = item.characteristics?.trim() || item.notes?.trim() || '';
  const entryDateValue = item.entryDate?.trim() || item.foundationalInventory?.trim() || '';
  const accessoriesValue = item.accessories?.trim() || '';
  const affectationValue = item.affectation?.trim() || item.location?.trim() || '';

  const rawPriceStr = String(item.price || '').trim();
  const cleanedPrice = rawPriceStr ? (rawPriceStr.includes('دج') ? rawPriceStr.replace(/دج/g, '').trim() : rawPriceStr) : '';
  const priceDisplay = !isBlank && cleanedPrice ? `${escapeHtml(cleanedPrice)} دج` : '';
  const unitPriceNum = cleanedPrice ? Number(cleanedPrice.replace(/[^\d.]/g, '')) : NaN;
  const amountDisplay =
    !isBlank && !Number.isNaN(unitPriceNum) && unitPriceNum > 0 && item.totalQuantity > 0
      ? `${Math.round(unitPriceNum * item.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} دج`
      : '';

  const financeEmptyRows = isBlank ? 5 : 4;
  const characteristicsDottedLines = isDual ? 2 : isA5 ? 3 : 4;
  const accessoriesDottedLines = isDual ? 2 : 3;
  const lineStyleCss = options.lineStyle === 'solid' ? 'solid' : 'dotted';

  return `
    <div class="bd-card">
      <div class="bd-front-top">
        ${(showRepublicHeader || showMinistry || showLogo || showDate) ? `
          <div style="border-bottom: 1px solid #000000; padding-bottom: 2px; margin-bottom: 3px; display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: ${sc(isDual ? 5.2 : 6)}; font-weight: 700; flex-shrink: 0;">
            <div style="display: flex; align-items: center; gap: 6px; min-width: 0;">
              ${showLogo ? `<img src="${escapeHtml(logoSrc)}" alt="شعار" style="height: ${isDual ? '16px' : '20px'}; width: auto; object-fit: contain; flex-shrink: 0;" />` : ''}
              <div style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                ${showRepublicHeader && country ? `<span style="font-weight: 900; margin-inline-end: 6px;">${escapeHtml(country)}</span>` : ''}
                ${showMinistry && ministry ? `<span style="color: #374151;">· ${escapeHtml(ministry)}</span>` : ''}
              </div>
            </div>
            ${showDate ? `<span style="font-family: 'JetBrains Mono', monospace; flex-shrink: 0;">${escapeHtml(academicYear)}</span>` : ''}
          </div>
        ` : ''}

        ${includeOfficialHeader ? `
          <div class="bd-inst-bar" style="${
            headerStyle === 'minimal'
              ? 'border-bottom: 1px solid #9ca3af;'
              : headerStyle === 'modern'
                ? `border-bottom: 4px double ${instBarBorderColor};`
                : `border-bottom: 2px solid ${instBarBorderColor};`
          }${headerStyle === 'compact' ? ' display: flex; align-items: center; justify-content: space-between;' : ''}">
            <div class="bd-inst-side-right">${escapeHtml(showInstitutionDetails ? formattedSchool : directorate)}</div>
            <div class="bd-inst-center">${escapeHtml(laboratory)}</div>
            <div class="bd-inst-side-left">2.6.2</div>
          </div>
        ` : ''}

        <div class="bd-doc-title-row">
          <div class="bd-doc-title-ar">بطاقة جرد الوسائل التعليمية</div>
          <div class="bd-doc-title-fr">FICHE D'INVENTAIRE</div>
        </div>

        <!-- أ. الترويسة العلوية — En-tête supérieur (QR Code on left side in RTL) -->
        <div style="border: ${cellBorderW} solid #000000; padding: ${isDual ? '3px 6px' : isA5 ? '5px 8px' : '7px 10px'}; margin-bottom: ${isDual ? '2px' : '4px'}; background: #ffffff; display: flex; align-items: center; justify-content: space-between; gap: 8px;">
          <div style="flex: 1; display: flex; flex-direction: column; gap: ${isDual ? '2px' : isA5 ? '4px' : '6px'};">
            <div style="display: flex; align-items: baseline; justify-content: space-between; gap: 6px;">
              <span style="font-size: ${sc(isDual ? 5.8 : isA5 ? 6.8 : 7.8)}; font-weight: 800; white-space: nowrap;">الجرد التأسيسي لسنة / Inventaire Constitutif de :</span>
              <span style="flex: 1; border-bottom: 1.2px ${lineStyleCss} #374151; min-height: 16px; padding: 0 4px; font-weight: 900; font-family: 'JetBrains Mono', monospace; font-size: ${sc(isDual ? 5.8 : isA5 ? 6.8 : 7.8)}; text-align: center;">${escapeHtml(item.foundationalInventory || '')}</span>
            </div>
            <div style="display: flex; align-items: baseline; justify-content: space-between; gap: 6px;">
              <span style="font-size: ${sc(isDual ? 5.8 : isA5 ? 6.8 : 7.8)}; font-weight: 800; white-space: nowrap;">المراجعة العشرية لسنة / Réception Décennale :</span>
              <span style="flex: 1; border-bottom: 1.2px ${lineStyleCss} #374151; min-height: 16px; padding: 0 4px; font-weight: 900; font-family: 'JetBrains Mono', monospace; font-size: ${sc(isDual ? 5.8 : isA5 ? 6.8 : 7.8)}; text-align: center;">${escapeHtml(item.decennialReview || '')}</span>
            </div>
          </div>
          ${qrSvg ? `
            <div style="padding-right: 8px; border-right: 1.5px solid #000000; display: flex; flex-direction: column; align-items: center; justify-content: center; flex-shrink: 0; text-align: center;">
              ${qrSvg}
              <div style="font-size: ${sc(4.8)}; font-weight: 800; margin-top: 1px; font-family: 'JetBrains Mono', monospace;">QR</div>
            </div>
          ` : ''}
        </div>

        <!-- ب. شريط الترقيم والختم — Identification et Cachet -->
        <table class="bd-tbl" style="width: 100%; border-collapse: collapse; border: ${cellBorderW} solid #000000; margin-bottom: ${isDual ? '2px' : '4px'}; text-align: center; table-layout: fixed;">
          <thead>
            <tr>
              <th style="border: ${cellBorderW} solid #000000; background: ${cellBg}; padding: ${isDual ? '2px 2px' : '3px 4px'}; font-size: ${sc(isDual ? 5.6 : isA5 ? 6.2 : 7.2)}; font-weight: 800; width: ${includeStampBox ? '26%' : '33%'};">الفهرس<span class="fr">Fichier</span></th>
              <th style="border: ${cellBorderW} solid #000000; background: ${cellBg}; padding: ${isDual ? '2px 2px' : '3px 4px'}; font-size: ${sc(isDual ? 5.6 : isA5 ? 6.2 : 7.2)}; font-weight: 800; width: ${includeStampBox ? '28%' : '37%'};">الفرع<span class="fr">Section</span></th>
              <th style="border: ${cellBorderW} solid #000000; background: ${cellBg}; padding: ${isDual ? '2px 2px' : '3px 4px'}; font-size: ${sc(isDual ? 5.6 : isA5 ? 6.2 : 7.2)}; font-weight: 800; width: ${includeStampBox ? '21%' : '30%'};">رقم الجرد<span class="fr">N° d'inventaire</span></th>
              ${includeStampBox ? `<th style="border: ${cellBorderW} solid #000000; background: ${cellBg}; padding: ${isDual ? '2px 2px' : '3px 4px'}; font-size: ${sc(isDual ? 5.6 : isA5 ? 6.2 : 7.2)}; font-weight: 800; width: 25%;">ختم المؤسسة<span class="fr">Cachet de l'établissement</span></th>` : ''}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="border: ${cellBorderW} solid #000000; padding: 3px; font-weight: 900; font-size: ${sc(isDual ? 6 : isA5 ? 7 : 8)}; height: ${isDual ? '26px' : isA5 ? '38px' : '52px'}; vertical-align: middle;">
                ${classification
                  ? `<div class="bd-cell-bilingual"><div class="bd-cell-ar">${escapeHtml(classification.fichierAr)}</div>${classification.sectionsScopeAr ? `<div class="bd-cell-scope">${escapeHtml(classification.sectionsScopeAr)}</div>` : ''}${classification.fichierFr ? `<div class="bd-cell-fr" dir="ltr">${escapeHtml(classification.fichierFr)}</div>` : ''}</div>`
                  : '<span style="color:#9ca3af;">............</span>'}
              </td>
              <td style="border: ${cellBorderW} solid #000000; padding: 3px; font-weight: 900; font-size: ${sc(isDual ? 6 : isA5 ? 7 : 8)}; height: ${isDual ? '26px' : isA5 ? '38px' : '52px'}; vertical-align: middle;">
                ${classification
                  ? `<div class="bd-cell-bilingual"><div class="bd-cell-ar">${escapeHtml(classification.sectionAr)}</div>${classification.sectionFr ? `<div class="bd-cell-fr" dir="ltr">${escapeHtml(classification.sectionFr)}</div>` : ''}</div>`
                  : '<span style="color:#9ca3af;">............</span>'}
              </td>
              <td style="border: ${cellBorderW} solid #000000; padding: 3px; font-weight: 900; font-family: 'JetBrains Mono', monospace; font-size: ${sc(isDual ? 7 : isA5 ? 8 : 9.5)}; height: ${isDual ? '26px' : isA5 ? '38px' : '52px'}; vertical-align: middle;">${escapeHtml(serialValue) || '<span style="color:#9ca3af;">............</span>'}</td>
              ${includeStampBox ? `
              <td style="border: ${cellBorderW} solid #000000; padding: 2px; height: ${isDual ? '26px' : isA5 ? '38px' : '52px'}; vertical-align: middle;"></td>` : ''}
            </tr>
          </tbody>
        </table>

        <!-- ج. التعيين — DÉSIGNATION -->
        <div class="bd-block bd-block-desig">
          <div class="bd-block-hdr">
            <span>التعيين / DÉSIGNATION</span>
            <span class="fr-hint">(أحرف طباعية كبيرة / Lettres Capitales d'Imprimerie)</span>
          </div>
          <div class="bd-block-body">
            ${!isBlank
              ? `<div class="bd-designation-val">
                  <div class="bd-desig-row">
                    <span class="bd-desig-label">التسمية حسب سجل الجرد العام (تعيين الشيء):</span>
                    <div class="bd-designation-registry" dir="auto">${escapeHtml(designations.registryName)}</div>
                  </div>
                  <div class="bd-desig-row">
                    <span class="bd-desig-label">التسمية المعتمدة (عربي):</span>
                    <div class="bd-designation-ar" dir="rtl">${escapeHtml(designations.approvedAr)}</div>
                  </div>
                  <div class="bd-desig-row">
                    <span class="bd-desig-label">التسمية بالفرنسية:</span>
                    <div class="bd-designation-fr" dir="ltr">${escapeHtml(designations.fr)}</div>
                  </div>
                </div>`
              : `<div class="bd-designation-val">
                  <div class="bd-desig-blank-row">
                    <span class="bd-desig-label">التسمية حسب سجل الجرد العام (تعيين الشيء):</span>
                    <div class="bd-dotted-line"></div>
                  </div>
                  <div class="bd-desig-blank-row">
                    <span class="bd-desig-label">التسمية المعتمدة (عربي):</span>
                    <div class="bd-dotted-line"></div>
                  </div>
                  <div class="bd-desig-blank-row">
                    <span class="bd-desig-label">التسمية بالفرنسية:</span>
                    <div class="bd-dotted-line"></div>
                  </div>
                </div>`}
          </div>
        </div>

        <!-- د. الخصائص — CARACTÉRISTIQUES -->
        <div class="bd-block bd-block-char">
          <div class="bd-block-hdr">
            <span>الخصائص / CARACTÉRISTIQUES</span>
            <span class="fr-hint">Spécifications techniques</span>
          </div>
          <div class="bd-block-body bd-char-body">
            ${characteristicsValue
              ? `<div class="bd-char-val">${escapeHtml(characteristicsValue)}</div>`
              : Array.from({ length: characteristicsDottedLines }).map(() => '<div class="bd-dotted-line"></div>').join('')}
          </div>
        </div>

        <!-- هـ. اللواحق وتاريخ الدخول — Accessoires Éventuels & Date d'entrée -->
        <div class="bd-split-row">
          <div class="bd-split-cell">
            <div class="bd-id-hdr">تاريخ الدخول<span class="fr">Date d'entrée</span></div>
            <div class="bd-block-body bd-split-body" style="align-items:center;font-weight:800;font-family:'JetBrains Mono',monospace;">
              ${entryDateValue ? escapeHtml(entryDateValue) : '<div class="bd-dotted-line"></div>'}
            </div>
          </div>
          <div class="bd-split-cell">
            <div class="bd-id-hdr">اللواحق<span class="fr">Accessoires Éventuels</span></div>
            <div class="bd-block-body bd-split-body">
              ${accessoriesValue
                ? `<div class="bd-char-val">${escapeHtml(accessoriesValue)}</div>`
                : Array.from({ length: accessoriesDottedLines }).map(() => '<div class="bd-dotted-line"></div>').join('')}
            </div>
          </div>
        </div>
      </div>

      <!-- و. جدول القيد المالي والتخصيص — Suivi Financier et Affectation -->
      <div class="bd-finance-wrap">
        <table class="bd-tbl bd-tbl-fill">
          <thead>
            <tr>
              <th style="width:15%;">تاريخ الدخول<span class="fr">Date d'entrée</span></th>
              <th style="width:9%;">الكمية<span class="fr">Qté</span></th>
              <th style="width:15%;">سعر الوحدة<span class="fr">Prix Unitaire (P.U.)</span></th>
              <th style="width:16%;">المبلغ<span class="fr">Montant</span></th>
              <th style="width:23%;">الممون<span class="fr">Fournisseur</span></th>
              <th style="width:22%;">التخصيص<span class="fr">Affectation</span></th>
            </tr>
          </thead>
          <tbody>
            ${!isBlank ? `
              <tr style="font-weight:700;">
                <td>${escapeHtml(entryDateValue || '—')}</td>
                <td style="font-weight:900;">${escapeHtml(item.totalQuantity)}</td>
                <td><span dir="ltr">${priceDisplay || '—'}</span></td>
                <td style="font-weight:900;"><span dir="ltr">${amountDisplay || '—'}</span></td>
                <td>${escapeHtml(item.supplier || '—')}</td>
                <td>${escapeHtml(affectationValue || 'مخبر الوسائل التعليمية')}</td>
              </tr>
            ` : ''}
            ${Array.from({ length: financeEmptyRows }).map(() => `
              <tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderBilingualDidacticCardBack(
  item: InventoryItemForPrint,
  options: InventoryCardPrintOptions,
  isDual = false
): string {
  const { paperFormat, versoRowDensity = 'standard', includeCardSignatures = false, showSignatures = true, reserveStampSpace = false } = options;
  const isBlank = !item.name?.trim() && !item.serialNumber?.trim();
  const caps = getPaperFormatCapabilities(paperFormat, 'single');
  const safeCustomScale = Math.max(60, Math.min(140, Number(options.customScalePercent) || 100));
  const scaleFactor =
    (options.printFontScale === 'compact' ? 0.93 : options.printFontScale === 'large' ? 1.08 : 1) *
    (safeCustomScale / 100);
  const sc = (pt: number) => `${(pt * scaleFactor).toFixed(2)}pt`;
  const densityCounts = caps.versoRows[versoRowDensity];
  const priseEnChargeRows = densityCounts.priseEnCharge;
  const affectationRows = densityCounts.affectation;
  const reformeRows = densityCounts.reforme;
  const cardSigners = includeCardSignatures && showSignatures ? buildSignersList(options) : [];

  return `
    <div class="bd-card">
      <div class="bd-doc-title-row">
        <div class="bd-doc-title-ar">
          بطاقة جرد الوسائل التعليمية
          ${!isBlank ? `<span style="font-family:'JetBrains Mono',monospace;margin-inline-start:6px;">(${escapeHtml(item.serialNumber)})</span>` : ''}
        </div>
        <div class="bd-doc-title-fr">FICHE D'INVENTAIRE</div>
      </div>

      <div class="bd-verso-stack">
        <!-- أ. التكفل المستمر — Prise en charge continue -->
        <div class="bd-verso-sec bd-verso-sec-primary">
          <div class="bd-verso-hdr">
            <span>أ. التكفل المستمر</span>
            <span class="fr">Prise en charge continue</span>
          </div>
          <table class="bd-tbl bd-tbl-fill">
            <thead>
              <tr>
                <th style="width:22%;">التاريخ<span class="fr">Date</span></th>
                <th style="width:50%;">اسم الموظف المسؤول<span class="fr">Nom de l'agent responsable</span></th>
                <th style="width:28%;">الإمضاء<span class="fr">Signature</span></th>
              </tr>
            </thead>
            <tbody>
              ${Array.from({ length: priseEnChargeRows }).map(() => `
                <tr><td></td><td></td><td></td></tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- ب. تغيير التعيين — Changement d'affectation -->
        <div class="bd-verso-sec">
          <div class="bd-verso-hdr">
            <span>ب. تغيير التعيين</span>
            <span class="fr">Changement d'affectation</span>
          </div>
          <table class="bd-tbl bd-tbl-fill">
            <thead>
              <tr>
                <th rowspan="2" style="width:15%;">تاريخ القرار<span class="fr">Date de décision</span></th>
                <th rowspan="2" style="width:8%;">الكمية<span class="fr">Qté</span></th>
                <th colspan="2" style="width:32%;">الإمضاء<span class="fr">Signature</span></th>
                <th rowspan="2" style="width:18%;">رقم الجرد<span class="fr">N° d'inventaire</span></th>
                <th rowspan="2" style="width:27%;">التعيين الجديد<span class="fr">Nouvelle affectation</span></th>
              </tr>
              <tr>
                <th style="width:16%;">المقتصد<span class="fr">Économe</span></th>
                <th style="width:16%;">العون المسؤول<span class="fr">Agent responsable</span></th>
              </tr>
            </thead>
            <tbody>
              ${Array.from({ length: affectationRows }).map(() => `
                <tr><td></td><td></td><td></td><td></td><td></td><td></td></tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- ج. الإتلاف — Réforme / Mise au rebut -->
        <div class="bd-verso-sec">
          <div class="bd-verso-hdr">
            <span>ج. الإتلاف</span>
            <span class="fr">Réforme / Mise au rebut</span>
          </div>
          <table class="bd-tbl bd-tbl-fill">
            <thead>
              <tr>
                <th rowspan="2" style="width:15%;">تاريخ القرار<span class="fr">Date de décision</span></th>
                <th rowspan="2" style="width:8%;">الكمية<span class="fr">Qté</span></th>
                <th colspan="2" style="width:32%;">الإمضاء<span class="fr">Signature</span></th>
                <th rowspan="2" style="width:18%;">رقم الجرد<span class="fr">N° d'inventaire</span></th>
                <th rowspan="2" style="width:27%;">ملاحظة (التعيين)<span class="fr">Observation (Affectation)</span></th>
              </tr>
              <tr>
                <th style="width:16%;">المقتصد<span class="fr">Économe</span></th>
                <th style="width:16%;">العون المسؤول<span class="fr">Agent responsable</span></th>
              </tr>
            </thead>
            <tbody>
              ${Array.from({ length: reformeRows }).map(() => `
                <tr><td></td><td></td><td></td><td></td><td></td><td></td></tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        ${cardSigners.length > 0 ? `
          <div style="display: grid; grid-template-columns: repeat(${Math.max(1, cardSigners.length)}, 1fr); gap: 6px; border: 1px solid #000000; padding: ${isDual ? '2px 4px' : '4px 6px'}; font-size: ${sc(isDual ? 5 : 6)}; font-weight: 800; text-align: center; flex-shrink: 0;">
            ${cardSigners.map((s) => `
              <div>
                <div style="text-decoration: underline;">${escapeHtml(s.title.replace(/:$/, ''))}</div>
                <div style="height: ${isDual ? '16px' : '22px'}; display:flex; align-items:center; justify-content:center;">
                  ${reserveStampSpace ? '<span class="card-stamp-circle">الختم</span>' : ''}
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

/**
 * Triggers clean, robust printing using PrintService's offscreen isolated iframe.
 * Absolutely eliminates browser scrollbars, modal interference, and clipped pages.
 */
export async function printInventoryCards(options: InventoryCardPrintOptions): Promise<void> {
  const html = generateInventoryCardsHtml(options);
  const title = options.printScope === 'table'
    ? 'بطاقات الجرد العام'
    : options.items.length === 1
      ? `بطاقة جرد رقم ${options.items[0].serialNumber} - ${options.items[0].name}`
      : `بطاقات الجرد (${options.items.length} تجهيز)`;

  const { PrintService } = await import('./printService');
  await PrintService.printHtml(html, { title });
}

/**
 * Opens and prints bilingual didactic inventory cards in a dedicated standalone browser tab,
 * with graceful fallback to iframe print if popups are blocked.
 */
export async function openInventoryCardsInNewTab(
  options: InventoryCardPrintOptions & { autoPrint?: boolean }
): Promise<void> {
  // Open target tab synchronously while user gesture is still active
  let preOpenedTab: Window | null = null;
  if (typeof window !== 'undefined') {
    try {
      preOpenedTab = window.open('', '_blank');
    } catch {
      preOpenedTab = null;
    }
  }

  const html = generateInventoryCardsHtml({
    ...options,
    standaloneToolbar: options.standaloneToolbar ?? true,
  });
  const title = options.printScope === 'table'
    ? 'بطاقات الجرد العام — تبويب مستقل'
    : options.items.length === 1 && options.items[0]?.name
      ? `بطاقة الوسائل التعليمية — ${options.items[0].serialNumber || ''} ${options.items[0].name}`.trim()
      : `بطاقات الوسائل التعليمية (${options.items.length}) — تبويب مستقل`;

  const { PrintService } = await import('./printService');
  await PrintService.printInNewTab(html, {
    title,
    existingWindow: preOpenedTab,
    autoPrint: options.autoPrint ?? true,
  });
}

/**
 * Downloads a standalone printable HTML document for the selected inventory cards.
 */
export function downloadInventoryCardsHtml(options: InventoryCardPrintOptions, filename?: string): void {
  const html = generateInventoryCardsHtml(options);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const safeName =
    filename || `بطاقة_جرد_الوسائل_التعليمية_${options.paperFormat}.html`;
  anchor.href = url;
  anchor.download = safeName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
