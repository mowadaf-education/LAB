import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { QRCodeSVG } from 'qrcode.react';
import { formatSchoolWithCommune } from '../lib/utils';

export interface InventoryItemForPrint {
  id: string;
  serialNumber: string;
  name: string;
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

/**
 * Generates standalone, pristine HTML for official Algerian Inventory Cards.
 * Completely free of scrollbars, responsive overflow glitches, and parent constraints.
 */
export function generateInventoryCardsHtml(options: InventoryCardPrintOptions): string {
  const {
    items,
    paperFormat,
    printSides,
    printScope,
    directorate,
    schoolName,
    commune,
    includeOfficialHeader = true,
    includeQrCode = true,
    includeSupervisorStamp = true,
    colorMode = 'color',
    isEconomical = false,
    financialTableHeight = 'compact',
    printFontScale = 'normal',
  } = options;

  const isTableScope = printScope === 'table';
  const isA5 = paperFormat === 'A5' && !isTableScope;
  const isDual = paperFormat === 'A4_DUAL' && !isTableScope;
  const isGrayscale = colorMode === 'grayscale' || isEconomical;
  const isBw = colorMode === 'bw';
  const isSolidLines = options.lineStyle === 'solid';
  const fontScaleFactor = printFontScale === 'compact' ? 0.93 : printFontScale === 'large' ? 1.08 : 1;
  const baseFontPt = (isA5 ? 7 : 8) * fontScaleFactor;
  const financeRowHeightPx =
    financialTableHeight === 'expanded'
      ? (isDual ? 25 : isA5 ? 40 : 54)
      : financialTableHeight === 'standard'
        ? (isDual ? 21 : isA5 ? 31 : 42)
        : (isDual ? 17 : isA5 ? 24 : 31);

  const pageOrientation = isTableScope ? 'landscape' : 'portrait';
  const pagePaper = isA5 ? 'A5' : 'A4';
  const pageMargin = isA5 ? '4mm' : isTableScope ? '8mm' : '6mm';

  return `<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <title>بطاقات الجرد الرسمية — ${schoolName}</title>
  <style>
    @page {
      size: ${pagePaper} ${pageOrientation};
      margin: ${pageMargin};
    }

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
      font-family: 'Cairo', 'Amiri', 'Segoe UI', Tahoma, Arial, sans-serif;
      font-size: ${baseFontPt.toFixed(2)}pt;
      line-height: 1.25;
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

    /* Card Page Container */
    .card-page {
      width: 100%;
      background: #ffffff;
      border: ${isA5 ? '1.5px' : '2px'} solid #000000;
      padding: ${isA5 ? '3.5mm 4.5mm' : '5.5mm 6.5mm'};
      box-sizing: border-box;
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      height: ${isA5 ? '200mm' : '281mm'};
      min-height: ${isA5 ? '200mm' : '281mm'};
      max-height: ${isA5 ? '201mm' : '282mm'};
      margin: 0 auto;
    }

    /* Dual Cards Wrapper (2 cards per A4 page) */
    .dual-page-wrapper {
      width: 100%;
      height: 280mm;
      max-height: 282mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
      box-sizing: border-box;
      margin: 0 auto;
    }

    .dual-card {
      width: 100%;
      background: #ffffff;
      border: 1.5px solid #000000;
      padding: 3mm 4mm;
      box-sizing: border-box;
      height: 135mm;
      max-height: 136mm;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      font-size: 6.8pt;
      line-height: 1.2;
    }

    .dual-cut-line {
      text-align: center;
      font-size: 7.5pt;
      color: #555555;
      border-top: 1px dashed #666666;
      margin: 2mm 0;
      padding-top: 1mm;
      font-weight: bold;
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
      width: 100%;
      background: #ffffff;
      padding: 0;
      box-sizing: border-box;
      font-size: 7.5pt;
    }

    .registry-table {
      width: 100%;
      border-collapse: collapse;
      border: 2px solid #000000;
      text-align: center;
      font-size: 7.5pt;
      margin-top: 6px;
    }

    .registry-table th {
      background: #f3f4f6 !important;
      border: 1px solid #000000;
      font-weight: 900;
      padding: 4px 2px;
      color: #000000;
    }

    .registry-table td {
      border: 1px solid #000000;
      padding: 3.5px 2px;
    }

    .registry-stamps {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      margin-top: 20px;
      text-align: center;
      font-size: 8pt;
      font-weight: bold;
    }

    /* =====================================================================
       BILINGUAL DIDACTIC INVENTORY CARD (عربي / فرنسي - Arabe / Français)
       ===================================================================== */
    .bd-card {
      display: flex;
      flex-direction: column;
      gap: ${isDual ? '3px' : '5px'};
      flex: 1;
      height: 100%;
      min-height: 0;
      color: #111827;
      font-family: 'Cairo', 'Amiri', 'Segoe UI', Tahoma, Arial, sans-serif;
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
      border-bottom: 1.5px solid ${isBw ? '#000000' : '#2b3d22'};
      padding-bottom: ${isDual ? '2px' : '3px'};
      margin-bottom: ${isDual ? '2px' : '4px'};
      font-size: ${isDual ? '5.6pt' : isA5 ? '6.2pt' : '7.2pt'};
      font-weight: 700;
      color: ${isBw ? '#000000' : '#1f2937'};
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
      border: 1.5px solid #000000;
      background: ${isBw ? '#ffffff' : '#f4f6f2'};
      padding: ${isDual ? '2px 6px' : isA5 ? '3px 8px' : '5px 10px'};
      margin-bottom: ${isDual ? '2px' : '4px'};
      flex-shrink: 0;
    }
    .bd-doc-title-ar {
      font-size: ${isDual ? '8pt' : isA5 ? '9.5pt' : '11pt'};
      font-weight: 900;
      color: #000000;
    }
    .bd-doc-title-fr {
      font-size: ${isDual ? '6.5pt' : isA5 ? '7.5pt' : '8.5pt'};
      font-weight: 800;
      letter-spacing: 0.4px;
      color: #1f2937;
      direction: ltr;
    }
    .bd-top-lines {
      border: 1.5px solid #000000;
      padding: ${isDual ? '4px 6px' : isA5 ? '6px 8px' : '9px 10px'};
      margin-bottom: ${isDual ? '3px' : '5px'};
      background: #ffffff;
      font-size: ${isDual ? '6.2pt' : isA5 ? '7.2pt' : '8.2pt'};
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
    .bd-id-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr 1.05fr;
      border: 1.5px solid #000000;
      margin-bottom: ${isDual ? '3px' : '5px'};
      text-align: center;
    }
    .bd-id-cell {
      border-left: 1px solid #000000;
      display: flex;
      flex-direction: column;
    }
    .bd-id-cell:last-child {
      border-left: none;
    }
    .bd-id-hdr {
      background: ${isBw ? '#f3f4f6' : '#eef1ec'};
      border-bottom: 1px solid #000000;
      padding: ${isDual ? '2px 3px' : '3px 4px'};
      font-size: ${isDual ? '5.8pt' : isA5 ? '6.4pt' : '7.4pt'};
      font-weight: 800;
      line-height: 1.2;
    }
    .bd-id-hdr .fr {
      display: block;
      font-size: ${isDual ? '5.2pt' : isA5 ? '5.8pt' : '6.6pt'};
      font-weight: 700;
      color: #374151;
      direction: ltr;
    }
    .bd-id-val {
      min-height: ${isDual ? '26px' : isA5 ? '46px' : '68px'};
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 3px 4px;
      font-weight: 900;
      font-size: ${isDual ? '6.5pt' : isA5 ? '7.5pt' : '8.5pt'};
    }
    .bd-id-val.sn {
      font-family: 'JetBrains Mono', monospace;
      font-size: ${isDual ? '7.5pt' : isA5 ? '9pt' : '10.5pt'};
      letter-spacing: 0.5px;
    }
    .bd-block {
      border: 1.5px solid #000000;
      margin-bottom: ${isDual ? '3px' : '5px'};
      background: #ffffff;
    }
    .bd-block-hdr {
      background: ${isBw ? '#f3f4f6' : '#eef1ec'};
      border-bottom: 1px solid #000000;
      padding: ${isDual ? '2px 6px' : '3px 8px'};
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: ${isDual ? '6pt' : isA5 ? '6.8pt' : '7.8pt'};
      font-weight: 900;
    }
    .bd-block-hdr .fr-hint {
      font-size: ${isDual ? '5.2pt' : isA5 ? '6pt' : '6.8pt'};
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
      font-size: ${isDual ? '8pt' : isA5 ? '9.5pt' : '11pt'};
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      line-height: 1.35;
    }
    .bd-char-val {
      font-size: ${isDual ? '6.5pt' : isA5 ? '7.4pt' : '8.4pt'};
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
      border: 1.5px solid #000000;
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
      border-left: 1px solid #000000;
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
      border: 1.5px solid #000000;
      text-align: center;
      table-layout: fixed;
      font-size: ${isDual ? '5.8pt' : isA5 ? '6.4pt' : '7.4pt'};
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
      background: ${isBw ? '#f3f4f6' : '#eef1ec'} !important;
      border: 1px solid #000000;
      padding: ${isDual ? '2px 2px' : '3px 3px'};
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
      font-size: ${isDual ? '5pt' : isA5 ? '5.6pt' : '6.4pt'};
      font-weight: 700;
      color: #374151;
      direction: ltr;
    }
    .bd-tbl td {
      border: 1px solid #000000;
      padding: ${isDual ? '1.5px 2px' : '2px 3px'};
      height: ${isDual ? '14px' : isA5 ? '19px' : '24px'};
      font-variant-numeric: tabular-nums;
      word-break: break-word;
    }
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
      padding: ${isDual ? '1px 2px' : '1.5px 3px'};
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
      background: ${isBw ? '#f3f4f6' : '#2b3d22'};
      color: ${isBw ? '#000000' : '#ffffff'};
      border: 1.5px solid #000000;
      border-bottom: none;
      padding: ${isDual ? '2px 6px' : '3px 8px'};
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: ${isDual ? '6.2pt' : isA5 ? '7pt' : '8pt'};
      font-weight: 900;
      flex-shrink: 0;
    }
    .bd-verso-hdr .fr {
      font-size: ${isDual ? '5.6pt' : isA5 ? '6.4pt' : '7.4pt'};
      font-weight: 700;
      direction: ltr;
    }
    .bd-footer-note {
      font-size: ${isDual ? '5.4pt' : '6.3pt'};
      color: #374151;
      text-align: center;
      border-top: 1px solid #000000;
      padding-top: 2px;
      margin-top: 0;
      flex-shrink: 0;
    }
  </style>
</head>
<body class="${isA5 ? 'format-a5' : isDual ? 'format-dual' : 'format-a4'}">
  ${isTableScope ? renderRegistrySummaryTable(items, options) : renderCardsCollection(items, options)}
</body>
</html>`;
}

function renderRegistrySummaryTable(items: InventoryItemForPrint[], options: InventoryCardPrintOptions): string {
  const { directorate, schoolName, commune } = options;
  const academicYear = options.academicYear || (typeof window !== 'undefined' ? localStorage.getItem('algeria_lab_academic_year') : null) || '2025 / 2026';
  const currentDate = new Date().toLocaleDateString('ar-DZ');

  return `
    <div class="registry-sheet">
      <div class="official-header">
        <div class="header-columns">
          <div class="header-right">
            ${escapeHtml(directorate)}<br>
            ${escapeHtml(formatSchoolWithCommune(schoolName, commune))}<br>
            مخبر العلوم الفيزيائية والعلوم الطبيعية
          </div>
          <div class="header-center">
            <div class="rep-title">الجمهورية الجزائرية الديمقراطية الشعبية</div>
            <div class="min-title">وزارة التربية الوطنية</div>
            <div class="year-title">السنة الدراسية: ${academicYear}</div>
          </div>
          <div class="header-left">
            سجل بطاقات الجرد العام<br>
            تاريخ الطباعة: ${currentDate}<br>
            مجموع التجهيزات: ${items.length}
          </div>
        </div>
      </div>

      <div class="title-banner" style="margin: 8px 0 10px 0;">
        <div class="title-pill">
          <h1>ســجــل بـطــاقـــات الجـــرد الـعــام للـوســائـل والـتـجـهـيـزات الـتـعـلـيـمـيـة</h1>
        </div>
      </div>

      <table class="registry-table">
        <thead>
          <tr>
            <th style="width: 4%;">الرقم</th>
            <th style="width: 12%;">رقم التسجيل</th>
            <th style="width: 12%;">تاريخ التكفل بالتسجيل</th>
            <th style="width: 20%;">تعيين الشيء (العتاد)</th>
            <th style="width: 13%;">مصدره (الممون)</th>
            <th style="width: 10%;">قيمته (دج)</th>
            <th style="width: 12%;">التعيين / الموقع</th>
            <th style="width: 8%;">خروجه</th>
            <th style="width: 9%;">ملاحظات</th>
          </tr>
        </thead>
        <tbody>
          ${items.map((it, idx) => `
            <tr>
              <td style="font-weight: bold; text-align: center;">${idx + 1}</td>
              <td style="font-weight: 800; text-align: center; font-family: monospace;">${it.serialNumber}</td>
              <td style="text-align: center;">${it.foundationalInventory || '—'}</td>
              <td style="font-weight: 700; text-align: right; padding-right: 6px;">${it.name}</td>
              <td>${it.supplier || '—'}</td>
              <td style="text-align: center; font-weight: 700;">${it.price ? `${it.price} دج` : '—'}</td>
              <td>${it.location || 'مخبر الوسائل'}</td>
              <td style="text-align: center;">${it.exitDate || '—'}</td>
              <td style="font-size: 6.8pt; color: #374151;">${it.notes || '—'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div class="registry-stamps" style="grid-template-columns: repeat(${options.includeSupervisorStamp !== false ? '4' : '3'}, 1fr);">
        <div class="stamp-box">
          <div>المقتصد / مسير المصالح الاقتصادية:</div>
          <div style="height: 48px;"></div>
        </div>
        <div class="stamp-box">
          <div>مسؤول المخبر الرئيسي:</div>
          <div style="height: 48px;"></div>
        </div>
        ${options.includeSupervisorStamp !== false ? `
        <div class="stamp-box">
          <div>الناظر (التوقيع والختم):</div>
          <div style="height: 48px;"></div>
        </div>
        ` : ''}
        <div class="stamp-box">
          <div>مدير المؤسسة :</div>
          <div style="height: 48px;"></div>
        </div>
      </div>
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
    academicYear = '2026/2027',
  } = options;
  const safeCopies = Math.max(1, Math.min(99, Number(copies) || 1));
  const expandedItems: InventoryItemForPrint[] = [];
  items.forEach((item) => {
    for (let c = 0; c < safeCopies; c++) {
      expandedItems.push(item);
    }
  });
  const printDateStr = new Date().toLocaleDateString('ar-DZ');

  const renderPageFooter = (pageIdx: number, totalPages: number, sideLabel: string) =>
    includePageFooter
      ? `<div class="card-print-footer"><span>${escapeHtml(options.schoolName)} · ${escapeHtml(academicYear)}</span><span>${sideLabel} · صفحة ${pageIdx} من ${totalPages} · ${printDateStr}</span></div>`
      : '';

  const renderFront = (item: InventoryItemForPrint, isDual = false) =>
    renderBilingualDidacticCardFront(item, options, isDual);

  const renderBack = (item: InventoryItemForPrint, isDual = false) =>
    renderBilingualDidacticCardBack(item, options, isDual);

  if (paperFormat === 'A4_DUAL') {
    const pairs: InventoryItemForPrint[][] = [];
    for (let i = 0; i < expandedItems.length; i += 2) {
      pairs.push(expandedItems.slice(i, i + 2));
    }
    const renderDualFrontSheet = (pair: InventoryItemForPrint[], pageNum: number, totalPages: number) => `
      <div class="dual-page-wrapper">
        <div class="dual-card">
          ${renderFront(pair[0], true)}
          ${renderPageFooter(pageNum, totalPages, 'الوجه الأمامي')}
        </div>
        <div class="dual-cut-line">✂ خط القطع والفصل المعتمد للبطاقات (A5) ✂</div>
        ${pair[1] ? `
          <div class="dual-card">
            ${renderFront(pair[1], true)}
            ${renderPageFooter(pageNum, totalPages, 'الوجه الأمامي')}
          </div>
        ` : `
          <div class="dual-card" style="border: 1px dashed #999; display: flex; align-items: center; justify-content: center; color: #888;">
            بطاقة فارغة (نهاية القائمة)
          </div>
        `}
      </div>
    `;
    const renderDualBackSheet = (pair: InventoryItemForPrint[], pageNum: number, totalPages: number) => `
      <div class="dual-page-wrapper">
        <div class="dual-card">
          ${renderBack(pair[0], true)}
          ${renderPageFooter(pageNum, totalPages, 'الوجه الخلفي')}
        </div>
        <div class="dual-cut-line">✂ خط القطع والفصل المعتمد للبطاقات (A5) ✂</div>
        ${pair[1] ? `
          <div class="dual-card">
            ${renderBack(pair[1], true)}
            ${renderPageFooter(pageNum, totalPages, 'الوجه الخلفي')}
          </div>
        ` : `
          <div class="dual-card" style="border: 1px dashed #999; display: flex; align-items: center; justify-content: center; color: #888;">
            بطاقة فارغة (نهاية القائمة)
          </div>
        `}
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
      <div class="card-page">
        ${renderFront(item, false)}
        ${renderPageFooter(idx + 1, totalPages, 'الوجه الأمامي')}
      </div>
    `).join('');
    const backs = expandedItems.map((item, idx) => `
      <div class="card-page">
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
        <div class="card-page">
          ${renderFront(item, false)}
          ${renderPageFooter(frontPageNum, totalPages, 'الوجه الأمامي')}
        </div>
      ` : ''}
      ${(printSides === 'both' || printSides === 'back') ? `
        <div class="card-page">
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
    includeOfficialHeader = true,
    includeQrCode = true,
    paperFormat,
  } = options;

  const isA5 = paperFormat === 'A5';
  const isBlank = !item.name?.trim() && !item.serialNumber?.trim();
  const qrSvg = includeQrCode && !isBlank
    ? renderQrCodeSvg(buildQrPayload(item, options, 'DZ-EDU-DIDACTIC'), isDual ? 22 : isA5 ? 32 : 42)
    : '';

  const fichierValue = item.fichier?.trim() || (isBlank ? '' : getItemCategoryBilingual(item.name));
  const sectionValue = item.section?.trim() || (isBlank ? '' : 'مخبر العلوم / Labo Sciences');
  const serialValue = item.serialNumber?.trim() || '';
  const designationValue = item.name?.trim() || '';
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
  const designationDottedLines = isDual ? 2 : 3;
  const characteristicsDottedLines = isDual ? 2 : isA5 ? 3 : 4;
  const accessoriesDottedLines = isDual ? 2 : 3;

  return `
    <div class="bd-card">
      <div class="bd-front-top">
        ${includeOfficialHeader ? `
          <div class="bd-inst-bar">
            <div class="bd-inst-side-right">${escapeHtml(formatSchoolWithCommune(schoolName, commune))}</div>
            <div class="bd-inst-side-left">مخبر العلوم الفيزيائية والعلوم الطبيعية</div>
          </div>
        ` : ''}

        <div class="bd-doc-title-row">
          <div class="bd-doc-title-ar">بطاقة جرد الوسائل التعليمية</div>
          <div class="bd-doc-title-fr">FICHE D'INVENTAIRE</div>
        </div>

        <!-- أ. الترويسة العلوية — En-tête supérieur -->
        <div class="bd-top-lines">
          <div class="bd-top-line">
            <span class="bd-top-label">الجرد التأسيسي لسنة / Inventaire Constitutif de :</span>
            <span class="bd-top-fill">${escapeHtml(item.foundationalInventory || '')}</span>
          </div>
          <div class="bd-top-line">
            <span class="bd-top-label">المراجعة العشرية لسنة / Réception Décennale :</span>
            <span class="bd-top-fill">${escapeHtml(item.decennialReview || '')}</span>
          </div>
        </div>

        <!-- ب. شريط الترقيم والختم — Identification et Cachet -->
        <div class="bd-id-grid">
          <div class="bd-id-cell">
            <div class="bd-id-hdr">الفهرس<span class="fr">Fichier</span></div>
            <div class="bd-id-val">${escapeHtml(fichierValue) || '<span style="color:#9ca3af;">............</span>'}</div>
          </div>
          <div class="bd-id-cell">
            <div class="bd-id-hdr">الفرع<span class="fr">Section</span></div>
            <div class="bd-id-val">${escapeHtml(sectionValue) || '<span style="color:#9ca3af;">............</span>'}</div>
          </div>
          <div class="bd-id-cell">
            <div class="bd-id-hdr">رقم الجرد<span class="fr">N° d'inventaire</span></div>
            <div class="bd-id-val sn">${escapeHtml(serialValue) || '<span style="color:#9ca3af;">............</span>'}</div>
          </div>
          <div class="bd-id-cell">
            <div class="bd-id-hdr">ختم المؤسسة<span class="fr">Cachet de l'établissement</span></div>
            <div class="bd-id-val">
              ${qrSvg || '<span style="font-size:6pt;color:#9ca3af;">الختم الرسمي / Cachet</span>'}
            </div>
          </div>
        </div>

        <!-- ج. التعيين — DÉSIGNATION -->
        <div class="bd-block bd-block-desig">
          <div class="bd-block-hdr">
            <span>التعيين / DÉSIGNATION</span>
            <span class="fr-hint">(أحرف طباعية كبيرة / Lettres Capitales d'Imprimerie)</span>
          </div>
          <div class="bd-block-body">
            ${designationValue
              ? `<div class="bd-designation-val">${escapeHtml(designationValue)}</div>`
              : Array.from({ length: designationDottedLines }).map(() => '<div class="bd-dotted-line"></div>').join('')}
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
  const { paperFormat } = options;
  const isA5 = paperFormat === 'A5';
  const isBlank = !item.name?.trim() && !item.serialNumber?.trim();

  const priseEnChargeRows = isDual ? 4 : isA5 ? 7 : 10;
  const affectationRows = isDual ? 3 : isA5 ? 6 : 8;
  const reformeRows = isDual ? 3 : isA5 ? 6 : 8;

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
      </div>

      <div class="bd-footer-note">
        بطاقة جرد فردية مزدوجة اللغة (عربي / فرنسي) — Fiche d'inventaire bilingue du matériel didactique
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
    ? 'سجل بطاقات الجرد العام'
    : options.items.length === 1
      ? `بطاقة جرد رقم ${options.items[0].serialNumber} - ${options.items[0].name}`
      : `بطاقات الجرد (${options.items.length} تجهيز)`;

  const { PrintService } = await import('./printService');
  await PrintService.printHtml(html, { title });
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
