import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { QRCodeSVG } from 'qrcode.react';
import { Chemical, getGhsIcon, getGhsLabel, normalizeGhsCode } from '../types/chemicals';
import {
  DEFAULT_PRINT_SETTINGS,
  DEFAULT_STOCK_CARD_PRINT_OPTIONS,
  PrintOrientation,
  PrintPaperSize,
  PrintSettings,
  StockCardPrintOptions
} from '../types/printSettings';
import { calculateMolarMass } from '../utils/chemistryCalc';
import {
  formatOfficialRankTitle,
  formatSchoolWithCommune,
  getCurrentAcademicYear,
  getCurrentFiscalYear,
  isGenericLabRolePlaceholder,
  resolveActiveFiscalYear,
  resolveActiveLabRank,
} from '../lib/utils';

export interface ChemicalStockCardSchoolInfo {
  schoolName: string;
  directorate: string;
  commune?: string;
  academicYear?: string;
  fiscalYear?: string;
  officerRank?: string;
  officerRankCandidates?: Array<string | null | undefined>;
  educationLevel?: string;
  schoolLogo?: string;
}

export function renderStockCardQrSvg(value: string, sizePx = 36): string {
  try {
    return renderToStaticMarkup(
      React.createElement(QRCodeSVG, {
        value: value || 'LAB-STOCK-CARD',
        size: sizePx,
        level: 'M',
        includeMargin: false,
      })
    );
  } catch {
    return '<div style="font-size:6pt;font-weight:bold;border:1px solid #0f172a;padding:2px;">QR</div>';
  }
}

export interface BuildChemicalStockCardsOptions {
  settings?: PrintSettings;
  cardOptions?: Partial<StockCardPrintOptions>;
}

export function isGenericRolePlaceholder(value?: string | null): boolean {
  const clean = (value || '').trim();
  if (!clean) return true;
  if (
    clean === 'مدير المؤسسة' ||
    clean === 'الناظر' ||
    clean === 'أستاذ المادة التعليمية' ||
    clean === 'المقتصد / المسير المالي والمادي'
  ) {
    return true;
  }
  return isGenericLabRolePlaceholder(clean);
}

export function resolveOfficerRankTitle(rawRank?: string, candidates?: Array<string | null | undefined>): string {
  const pool = [rawRank, ...(candidates || [])];
  const selected = pool.find((candidate) => !isGenericRolePlaceholder(candidate));
  const clean = (selected || '').trim();
  if (!clean) return resolveActiveLabRank();
  if (clean.includes('ملحق') || clean.includes('عون') || clean.includes('معاون')) {
    return formatOfficialRankTitle(clean);
  }
  return clean;
}

export function resolveDirectorTitle(educationLevel?: string, schoolName?: string): string {
  const level = (educationLevel || '').trim();
  const school = (schoolName || '').trim();
  if (level === 'CEM' || level.includes('متوسط')) return 'مدير المتوسطة';
  if (level === 'Lycée' || level.includes('ثانوي')) return 'مدير الثانوية';
  if (level.includes('ابتدائي')) return 'مدير المدرسة';
  if (school.includes('متوسط')) return 'مدير المتوسطة';
  if (school.includes('ثانوي')) return 'مدير الثانوية';
  if (school.includes('ابتدائي') || school.includes('مدرسة')) return 'مدير المدرسة';
  return 'مدير المؤسسة';
}

export function resolveStockCardDimensionsMm(
  paperSize: PrintPaperSize = 'a5',
  orientation: PrintOrientation = 'portrait'
): { widthMm: number; heightMm: number } {
  const isLandscape = orientation === 'landscape';
  switch (paperSize) {
    case 'a3':
      return isLandscape ? { widthMm: 420, heightMm: 297 } : { widthMm: 297, heightMm: 420 };
    case 'a4':
      return isLandscape ? { widthMm: 297, heightMm: 210 } : { widthMm: 210, heightMm: 297 };
    case 'letter':
      return isLandscape ? { widthMm: 279.4, heightMm: 215.9 } : { widthMm: 215.9, heightMm: 279.4 };
    case 'a5':
    default:
      return isLandscape ? { widthMm: 210, heightMm: 148 } : { widthMm: 148, heightMm: 210 };
  }
}

export function computeStockCardRowCounts(params: {
  paperSize: PrintPaperSize;
  orientation: PrintOrientation;
  ghsCount: number;
  showHeader: boolean;
  showSafetyStrip: boolean;
  showGhs: boolean;
  showSafetyRules: boolean;
  showFiscalClose: boolean;
  showSignatures: boolean;
  margins?: 'compact' | 'standard' | 'spacious';
  hasFooter?: boolean;
  fontScale?: number;
}): { frontBlankRows: number; backBlankRows: number } {
  const { heightMm } = resolveStockCardDimensionsMm(params.paperSize, params.orientation);
  const marginAdjust = params.margins === 'compact' ? 1 : params.margins === 'spacious' ? -1 : 0;
  const footerAdjust = params.hasFooter ? -1 : 0;
  const fontAdjust = (params.fontScale ?? 1) > 1.06 ? -2 : (params.fontScale ?? 1) < 0.92 ? 1 : 0;

  // Base row capacity matched to uniform ~5.9mm tbody row height across front and back pages
  let baseFrontRows = 17;
  let baseBackRows = params.showGhs && params.ghsCount > 4 ? 15 : params.showGhs && params.ghsCount > 0 ? 16 : 18;

  if (heightMm < 170) {
    // Landscape A5 (148mm height)
    baseFrontRows = 8;
    baseBackRows = params.showGhs && params.ghsCount > 0 ? 6 : 8;
  } else if (heightMm >= 380) {
    // A3 portrait (420mm height)
    baseFrontRows = 45;
    baseBackRows = 43;
  } else if (heightMm >= 270) {
    // A4 / Letter portrait (~280-297mm height)
    baseFrontRows = 28;
    baseBackRows = params.showGhs && params.ghsCount > 0 ? 27 : 29;
  }

  let frontBlankRows = baseFrontRows + marginAdjust + footerAdjust + fontAdjust;
  if (!params.showHeader) frontBlankRows += 3;
  if (!params.showSafetyStrip) frontBlankRows += 1;

  let backBlankRows = baseBackRows + marginAdjust + footerAdjust + fontAdjust;
  if (!params.showSafetyRules) backBlankRows += 3;
  if (!params.showFiscalClose) backBlankRows += 2;
  if (!params.showSignatures) backBlankRows += 3;

  return {
    frontBlankRows: Math.max(3, frontBlankRows),
    backBlankRows: Math.max(2, backBlankRows),
  };
}

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatCardDate(dateStr?: string): string {
  if (!dateStr || !dateStr.trim()) return 'غير محدد';
  if (!dateStr.includes('-')) return dateStr;
  const [y, m, d] = dateStr.split('-');
  if (!y || !m || !d) return dateStr;
  return `${d}/${m}/${y}`;
}

export function resolveWatermarkText(settings: PrintSettings): string {
  const wm = settings.appearance?.watermark || 'none';
  if (wm === 'official') return 'رسمي';
  if (wm === 'draft') return 'مسودة';
  if (wm === 'confidential') return 'سري للغاية';
  if (wm === 'certified') return 'نسخة مصادق عليها';
  if (wm === 'lab_copy') return 'خاص بالمخبر';
  if (wm === 'custom') return (settings.appearance?.customWatermarkText || '').trim() || 'معاينة';
  return '';
}

export function buildChemicalStockCardsHtml(
  items: Chemical[],
  schoolInfo: ChemicalStockCardSchoolInfo,
  options?: BuildChemicalStockCardsOptions
): string {
  const settings: PrintSettings = options?.settings
    ? {
        ...DEFAULT_PRINT_SETTINGS,
        ...options.settings,
        institution: { ...DEFAULT_PRINT_SETTINGS.institution, ...options.settings.institution },
        layout: { ...DEFAULT_PRINT_SETTINGS.layout, ...options.settings.layout },
        appearance: { ...DEFAULT_PRINT_SETTINGS.appearance, ...options.settings.appearance },
        signatures: { ...DEFAULT_PRINT_SETTINGS.signatures, ...options.settings.signatures },
      }
    : DEFAULT_PRINT_SETTINGS;

  const cardOpts: StockCardPrintOptions = {
    ...DEFAULT_STOCK_CARD_PRINT_OPTIONS,
    ...(options?.cardOptions || {}),
  };

  const paperSize: PrintPaperSize = settings.layout.paperSize || 'a5';
  const orientation: PrintOrientation =
    settings.layout.orientation && settings.layout.orientation !== 'auto'
      ? settings.layout.orientation
      : 'portrait';

  const { widthMm, heightMm } = resolveStockCardDimensionsMm(paperSize, orientation);
  const marginsMode = settings.layout.margins || 'standard';
  const cardPadMm = marginsMode === 'compact' ? 4 : marginsMode === 'spacious' ? 8.5 : 6;
  const gutterMm = Math.max(0, Math.min(20, settings.layout.gutterMm || 0));
  const copies = Math.max(1, Math.min(5, settings.layout.copies || 1));

  const scaleFromPreset =
    settings.layout.fontSizeScale === 'small'
      ? 0.88
      : settings.layout.fontSizeScale === 'large'
      ? 1.12
      : 1;
  const customPct = (settings.layout.customScalePercent || 100) / 100;
  const totalScale = Number((scaleFromPreset * customPct).toFixed(3));
  const rowHeightMm = Number((5.9 * Math.max(0.95, Math.min(1.15, totalScale))).toFixed(2));

  const pt = (basePt: number) => `${(basePt * totalScale).toFixed(2)}pt`;

  const lineHeightVal =
    settings.layout.lineHeight === 'compact'
      ? '1.25'
      : settings.layout.lineHeight === 'relaxed'
      ? '1.65'
      : '1.42';

  const fontFamilyKey = settings.layout.fontFamily || 'Cairo';
  const fontFamilyCss =
    fontFamilyKey === 'ManaraDocs'
      ? "'ManaraDocs', 'ManaraDocsAmatti', 'Cairo', 'Amiri', sans-serif"
      : fontFamilyKey === 'Amiri'
      ? "'Amiri', 'Cairo', serif"
      : fontFamilyKey === 'system'
      ? "system-ui, -apple-system, 'Segoe UI', Tahoma, sans-serif"
      : "'Cairo', 'Amiri', sans-serif";

  const colorMode = settings.appearance.colorMode || 'color';
  const isBw = colorMode === 'blackAndWhite';
  const isGrayscale = colorMode === 'grayscale';

  const themePalette =
    cardOpts.accentTheme === 'ministry_green'
      ? { primary: '#2b3d22', primaryDark: '#1d2b16', primarySoft: '#eef3ea', pillBorder: '#b7c9aa', fieldBg: '#f4f8f1' }
      : cardOpts.accentTheme === 'slate_dark'
      ? { primary: '#334155', primaryDark: '#0f172a', primarySoft: '#f1f5f9', pillBorder: '#cbd5e1', fieldBg: '#f8fafc' }
      : { primary: '#0f4c6e', primaryDark: '#09354d', primarySoft: '#eef5f9', pillBorder: '#93c5fd', fieldBg: '#f0f7fb' };

  const palette = isBw
    ? {
        primary: '#000000',
        primaryDark: '#000000',
        primarySoft: '#ffffff',
        pillBorder: '#000000',
        fieldBg: '#ffffff',
        secondary: '#111111',
        borderColor: '#000000',
        danger: '#000000',
        dangerBg: '#ffffff',
        dangerBorder: '#000000',
        stripDangerBg: '#ffffff',
        stripDangerText: '#000000',
        stripSafeBg: '#ffffff',
        stripSafeText: '#000000',
        thBg: '#f2f2f2',
        zebraBg: '#ffffff',
        initialRowBg: '#f5f5f5',
      }
    : isGrayscale
    ? {
        primary: '#262626',
        primaryDark: '#111111',
        primarySoft: '#efefef',
        pillBorder: '#a3a3a3',
        fieldBg: '#f5f5f5',
        secondary: '#404040',
        borderColor: '#9ca3af',
        danger: '#171717',
        dangerBg: '#f4f4f5',
        dangerBorder: '#737373',
        stripDangerBg: '#262626',
        stripDangerText: '#ffffff',
        stripSafeBg: '#404040',
        stripSafeText: '#ffffff',
        thBg: '#ebebeb',
        zebraBg: '#f7f7f7',
        initialRowBg: '#efefef',
      }
    : {
        primary: themePalette.primary,
        primaryDark: themePalette.primaryDark,
        primarySoft: themePalette.primarySoft,
        pillBorder: themePalette.pillBorder,
        fieldBg: themePalette.fieldBg,
        secondary: '#475569',
        borderColor: '#cbd5e1',
        danger: '#b91c1c',
        dangerBg: '#fef2f2',
        dangerBorder: '#fecaca',
        stripDangerBg: '#7f1d1d',
        stripDangerText: '#ffffff',
        stripSafeBg: themePalette.primary,
        stripSafeText: '#ffffff',
        thBg: themePalette.primarySoft,
        zebraBg: '#f8fafc',
        initialRowBg: '#f0fdf4',
      };

  const borderStyleVal = settings.appearance.borderStyle || 'standard';
  const highContrast = Boolean(settings.appearance.highContrastBorders || borderStyleVal === 'high_contrast' || isBw);
  const cardBorderCss =
    borderStyleVal === 'double_official'
      ? `3.5px double ${palette.primaryDark}`
      : highContrast
      ? `2px solid #000000`
      : borderStyleVal === 'minimal'
      ? `1px solid ${palette.borderColor}`
      : `1.5px solid ${palette.primary}`;
  const tableGridBorder = highContrast
    ? '0.9pt solid #000000'
    : `0.6pt solid ${isGrayscale ? '#888888' : '#94a3b8'}`;
  const tableStriped = Boolean(settings.appearance.tableStriped);

  const effectiveShowHeader =
    cardOpts.showHeader && settings.institution.headerStyle !== 'minimal';
  const headerStyle = settings.institution.headerStyle || 'official';
  const effectiveShowLogo = cardOpts.showLogo !== false && settings.institution.showLogo !== false;
  const effectiveShowQrCode = cardOpts.showQrCode !== false;
  const logoSrc = (schoolInfo.schoolLogo || settings.institution.customLogoUrl || './ministry-logo.png').trim();
  const effectiveShowStampBox =
    cardOpts.showStampBox && settings.signatures.reserveStampSpace;
  const effectiveShowSignatures =
    settings.signatures.showSignatures && cardOpts.signersMode !== 'none';

  const showPrintDateTime = Boolean(settings.appearance.showPrintDateTime);
  const showPageNumbers = Boolean(settings.appearance.showPageNumbers);
  const watermarkText = escapeHtml(resolveWatermarkText(settings));

  const today = new Date().toLocaleDateString('en-GB');
  const printDateTimeLabel = escapeHtml(
    `${new Date().toLocaleDateString('ar-DZ')} · ${new Date().toLocaleTimeString('ar-DZ', {
      hour: '2-digit',
      minute: '2-digit',
    })}`
  );

  const schoolLine = escapeHtml(
    formatSchoolWithCommune(
      schoolInfo.schoolName || settings.institution.school || 'المؤسسة التربوية',
      schoolInfo.commune ?? settings.institution.commune ?? ''
    )
  );
  const directorate = escapeHtml(schoolInfo.directorate || settings.institution.directorate || 'مديرية التربية');
  const academicYear = escapeHtml(
    schoolInfo.academicYear || settings.institution.academicYear || getCurrentAcademicYear(new Date(), true)
  );
  const fiscalYear = escapeHtml(
    schoolInfo.fiscalYear || settings.institution.fiscalYear || resolveActiveFiscalYear() || getCurrentFiscalYear()
  );
  const officerRankTitle = escapeHtml(
    (cardOpts.officerTitleOverride || '').trim() ||
      resolveOfficerRankTitle(schoolInfo.officerRank, schoolInfo.officerRankCandidates)
  );
  const directorTitle = escapeHtml(
    (cardOpts.directorTitleOverride || '').trim() ||
      resolveDirectorTitle(schoolInfo.educationLevel, schoolInfo.schoolName)
  );

  const includeFront = cardOpts.sides !== 'back';
  const includeBack = cardOpts.sides !== 'front';

  const expandedItems: Array<{ item: Chemical; sourceIndex: number; copyIndex: number }> = [];
  items.forEach((item, sourceIndex) => {
    for (let c = 0; c < copies; c++) {
      expandedItems.push({ item, sourceIndex, copyIndex: c });
    }
  });

  const totalPagesPerSet = (includeFront ? 1 : 0) + (includeBack ? 1 : 0);
  const totalPages = Math.max(1, expandedItems.length * totalPagesPerSet);
  let runningPageNumber = 0;

  const cardsHtml = expandedItems
    .map(({ item: c, sourceIndex, copyIndex }) => {
      const cardRef = `5.10.2-${String(sourceIndex + 1).padStart(3, '0')}${copies > 1 ? `-${copyIndex + 1}` : ''}`;
      const qrPayload = `CHEM|${cardRef}|${(c.nameAr || c.nameEn || '').trim()}|${(c.formula || '-').trim()}|CAS:${(c.casNumber || '-').trim()}|${c.quantity}${c.unit || 'g'}|${(c.shelf || '-').trim()}`;
      const qrSvgHtml = effectiveShowQrCode ? renderStockCardQrSvg(qrPayload, 54) : '';
      const stateAr = c.state === 'solid' ? 'صلب' : c.state === 'liquid' ? 'سائل' : 'غاز';
      const isDanger = c.hazardClass === 'danger' || (Array.isArray(c.ghs) && c.ghs.length > 0);
      const ghsCodes = Array.isArray(c.ghs) ? c.ghs.filter(Boolean) : [];

      const rowCounts = computeStockCardRowCounts({
        paperSize,
        orientation,
        ghsCount: ghsCodes.length,
        showHeader: effectiveShowHeader,
        showSafetyStrip: cardOpts.showSafetyStrip,
        showGhs: cardOpts.showGhs,
        showSafetyRules: cardOpts.showSafetyRules,
        showFiscalClose: cardOpts.showFiscalClose,
        showSignatures: effectiveShowSignatures,
        margins: marginsMode,
        hasFooter: showPrintDateTime || showPageNumbers,
        fontScale: totalScale,
      });

      const molarMass = calculateMolarMass(c.formula);
      const formulaDisplay = c.formula?.trim()
        ? `${escapeHtml(c.formula.trim())}${molarMass ? ` <span class="molar-tag">(${molarMass} g/mol)</span>` : ''}`
        : '—';

      const expiryFormatted = formatCardDate(c.expiryDate);
      const isExpired = Boolean(
        c.expiryDate && !Number.isNaN(new Date(c.expiryDate).getTime()) && new Date(c.expiryDate) < new Date()
      );

      const ghsSummaryLabels = ghsCodes.map((code) => getGhsLabel(code)).filter(Boolean);
      const hazardSummary = isDanger
        ? `مادة خطرة${ghsSummaryLabels.length > 0 ? ` — ${ghsSummaryLabels.join(' · ')}` : ''}`
        : 'مادة آمنة (الاستعمال المخبري القياسي)';

      const ghsPanelHtml =
        ghsCodes.length > 0
          ? ghsCodes
              .slice(0, 4)
              .map((code) => {
                const icon = getGhsIcon(code);
                const label = escapeHtml(getGhsLabel(code));
                const normCode = escapeHtml(normalizeGhsCode(code));
                return icon
                  ? `<div class="ghs-mini" title="${label}"><img src="${icon}" alt="${normCode}" /><span>${normCode}</span></div>`
                  : `<div class="ghs-mini"><span>${normCode}</span></div>`;
              })
              .join('')
          : `<div class="ghs-safe-box"><span>آمن</span><small>بدون مخاطر GHS</small></div>`;

      const ghsDetailedListHtml =
        ghsCodes.length > 0
          ? ghsCodes
              .map((code) => {
                const icon = getGhsIcon(code);
                const label = escapeHtml(getGhsLabel(code));
                const normCode = escapeHtml(normalizeGhsCode(code));
                return `
                  <div class="ghs-detail-item">
                    ${icon ? `<img src="${icon}" alt="${normCode}" />` : ''}
                    <div>
                      <strong>${normCode}</strong>
                      <span>${label}</span>
                    </div>
                  </div>
                `;
              })
              .join('')
          : '';

      const defaultSafetyText = isDanger
        ? 'يجب ارتداء القفازات المقاومة للمواد الكيميائية والنظارات الواقية والمعطف المخبري، والعمل تحت ساحب الهواء عند اللزوم. يُحفظ في عبوة محكمة الإغلاق بعيداً عن المواد المتعارضة ومصادر الحرارة.'
        : 'يُحفظ في مكان جاف وجيد التهوية ضمن الرف المخصص مع الالتزام بقواعد السلامة المخبرية المدرسية.';

      const safetyNoteText = escapeHtml(c.notes?.trim() ? c.notes.trim() : defaultSafetyText);

      const frontInitialRowHtml = cardOpts.showInitialStockRow
        ? `
          <tr class="initial-stock">
            <td class="mono">${today}</td>
            <td>—</td>
            <td>—</td>
            <td>رصيد افتتاحي مسجل</td>
            <td>—</td>
            <td>—</td>
            <td class="mono">${escapeHtml(c.quantity)}</td>
            <td class="bold mono">${escapeHtml(c.quantity)}</td>
            <td>${isExpired ? 'منتهية الصلاحية' : 'رصيد أول المدة'}</td>
          </tr>
        `
        : '<tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>';

      const backFirstRowHtml = cardOpts.showInitialStockRow
        ? `
          <tr class="initial-stock">
            <td colspan="5">المجموع المنقول من وجه البطاقة</td>
            <td></td>
            <td></td>
            <td class="bold">..........</td>
            <td>نقل ←</td>
          </tr>
        `
        : '<tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>';

      const renderFooter = (sideLabel: string) => {
        if (!showPrintDateTime && !showPageNumbers) return '';
        runningPageNumber += 1;
        return `
          <div class="pcard-footer">
            <span>${showPrintDateTime ? `طُبع بتاريخ: ${printDateTimeLabel}` : schoolLine}</span>
            <span>${showPageNumbers ? `بطاقة ${runningPageNumber} من ${totalPages} (${sideLabel})` : sideLabel}</span>
          </div>
        `;
      };

      const renderWatermark = () =>
        watermarkText ? `<div class="pcard-watermark"><span>${watermarkText}</span></div>` : '';

      const renderSignersHtml = () => {
        if (!effectiveShowSignatures) return '';
        const showOfficer = cardOpts.signersMode === 'both' || cardOpts.signersMode === 'officer_only';
        const showDirector = cardOpts.signersMode === 'both' || cardOpts.signersMode === 'director_only';
        const isSingle = (showOfficer ? 1 : 0) + (showDirector ? 1 : 0) === 1;
        return `
          <div class="signatures-strip ${isSingle ? 'single-signer' : ''}">
            ${
              showOfficer
                ? `
              <div class="sig-box">
                <div class="sig-title">${officerRankTitle}</div>
                <div class="sig-sub">${effectiveShowStampBox ? '(الختم والإمضاء)' : '(الإمضاء)'}</div>
              </div>
            `
                : ''
            }
            ${
              showDirector
                ? `
              <div class="sig-box">
                <div class="sig-title">${directorTitle}</div>
                <div class="sig-sub">${effectiveShowStampBox ? '(الختم والإمضاء)' : '(الإمضاء)'}</div>
              </div>
            `
                : ''
            }
          </div>
        `;
      };

      const frontHtml = includeFront
        ? `
        <div class="pcard">
          ${renderWatermark()}
          ${
            effectiveShowHeader
              ? `
          <div class="ph-container header-${headerStyle}">
            <div class="ph">
              <div class="ph-r">
                <div>${directorate}</div>
                <div>${schoolLine}</div>
                <div>مخبر العلوم الفيزيائية و العلوم الطبيعية</div>
              </div>
              <div class="ph-c">
                ${
                  headerStyle !== 'compact'
                    ? `
                  <div>الجمهورية الجزائرية الديمقراطية الشعبية</div>
                  <div>وزارة التربية الوطنية</div>
                `
                    : ''
                }
                ${
                  effectiveShowLogo
                    ? `<div class="ph-logo-wrap"><img src="${escapeHtml(logoSrc)}" alt="شعار المؤسسة" class="ph-logo" /></div>`
                    : ''
                }
              </div>
              <div class="ph-l">
                <div class="ph-l-row">
                  ${effectiveShowQrCode ? `<div class="ph-qr ${effectiveShowStampBox ? 'match-stack' : 'compact'}" title="QR">${qrSvgHtml}</div>` : ''}
                  <div class="ph-l-stack">
                    <div class="card-ref-pill">بطاقة رقم: <span dir="ltr" class="card-ref-code">${cardRef}</span></div>
                    ${effectiveShowStampBox ? `<div class="header-stamp">ختم المؤسسة</div>` : ''}
                  </div>
                </div>
              </div>
            </div>
          </div>
          `
              : ''
          }

          ${
            !effectiveShowHeader && effectiveShowQrCode
              ? `
          <div class="pcard-title-row">
            <h1 class="pcard-title">بطاقة مخزون مادة كيميائية (Fiche de Stock)</h1>
            <div class="ph-qr" title="QR">${qrSvgHtml}</div>
          </div>
          `
              : `<h1 class="pcard-title">بطاقة مخزون مادة كيميائية (Fiche de Stock)</h1>`
          }

          <div class="ic-top-row">
            <div class="ic-meta-expressive">
              <div class="ic-field main">
                <span class="l">التسمية بالعربية</span>
                <span class="v">${escapeHtml(c.nameAr || c.nameEn || '—')}</span>
              </div>
              <div class="ic-field sub">
                <span class="l">NOM DU PRODUIT</span>
                <span class="v en">${escapeHtml(c.nameEn || c.nameAr || '—')}</span>
              </div>
            </div>
            ${
              cardOpts.showGhs
                ? `
              <div class="ic-ghs-panel ${ghsCodes.length > 2 ? 'grid-2x2' : 'row-flex'}">
                ${ghsPanelHtml}
              </div>
            `
                : ''
            }
          </div>

          <div class="ic-grid-info">
            <div class="ic-info-box">
              <span class="l">الصيغة والكتلة المولية</span>
              <span class="v mono">${formulaDisplay}</span>
            </div>
            <div class="ic-info-box">
              <span class="l">رقم CAS</span>
              <span class="v mono">${escapeHtml(c.casNumber?.trim() || '—')}</span>
            </div>
            <div class="ic-info-box">
              <span class="l">الحالة / الوحدة</span>
              <span class="v">${stateAr} (${escapeHtml(c.unit || 'g')})</span>
            </div>
            <div class="ic-info-box">
              <span class="l">الرف / الخزانة</span>
              <span class="v">${escapeHtml(c.shelf?.trim() || 'غير محدد')}</span>
            </div>
            <div class="ic-info-box ${isExpired ? 'status-danger' : ''}">
              <span class="l">انتهاء الصلاحية</span>
              <span class="v mono">${escapeHtml(expiryFormatted)}</span>
            </div>
          </div>

          ${
            cardOpts.showSafetyStrip
              ? `
          <div class="ic-safety-strip ${isDanger ? 'is-danger' : 'is-safe'}">
            <span><b>طبيعة الخطورة:</b> ${escapeHtml(hazardSummary)}</span>
            <span class="sep">|</span>
            <span><b>التخزين:</b> ${escapeHtml(c.storageTemp?.trim() || 'حرارة الغرفة')}</span>
            <span class="sep">|</span>
            <span><b>الرصيد الحالي:</b> ${cardOpts.showInitialStockRow ? `${escapeHtml(c.quantity)} ${escapeHtml(c.unit || 'g')}` : `......... ${escapeHtml(c.unit || 'g')}`}</span>
          </div>
          `
              : ''
          }

          <div class="ic-table-container">
            <table class="ic-tbl">
              <thead>
                <tr>
                  <th rowspan="2" width="13%">التاريخ</th>
                  <th colspan="2" width="15%">سند الطلب</th>
                  <th rowspan="2" width="21%">المصدر / المخبر / الأستاذ</th>
                  <th rowspan="2" width="9%">الثمن</th>
                  <th colspan="3" width="22%">الكمية (${escapeHtml(c.unit || 'g')})</th>
                  <th rowspan="2">ملاحظات</th>
                </tr>
                <tr>
                  <th>خروج</th>
                  <th>دخول</th>
                  <th>خروج</th>
                  <th>دخول</th>
                  <th>الباقي</th>
                </tr>
              </thead>
              <tbody>
                ${frontInitialRowHtml}
                ${Array(rowCounts.frontBlankRows)
                  .fill('<tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>')
                  .join('')}
                <tr class="carry-over">
                  <td colspan="5">الرصيد المنقول إلى ظهر البطاقة</td>
                  <td></td>
                  <td></td>
                  <td class="bold">..........</td>
                  <td>ينقل ←</td>
                </tr>
              </tbody>
            </table>
          </div>
          ${renderFooter('الوجه')}
        </div>
      `
        : '';

      const showBackSafetySection =
        (cardOpts.showGhs && Boolean(ghsDetailedListHtml)) ||
        cardOpts.showSafetyRules ||
        cardOpts.showFiscalClose ||
        effectiveShowSignatures;

      const backHtml = includeBack
        ? `
        <div class="pcard back">
          ${renderWatermark()}
          <div class="back-header">
            <span>تتمة حركة المخزون الكيميائي — ${escapeHtml(c.nameAr || c.nameEn)}</span>
            <span class="ref">${cardRef} · ${escapeHtml(c.formula || '')}</span>
          </div>

          <div class="ic-table-container">
            <table class="ic-tbl">
              <thead>
                <tr>
                  <th rowspan="2" width="13%">التاريخ</th>
                  <th colspan="2" width="15%">سند الطلب</th>
                  <th rowspan="2" width="21%">المصدر / الاستعمال</th>
                  <th rowspan="2" width="9%">الثمن</th>
                  <th colspan="3" width="22%">الكمية (${escapeHtml(c.unit || 'g')})</th>
                  <th rowspan="2">ملاحظات / إتلاف</th>
                </tr>
                <tr>
                  <th>خروج</th>
                  <th>دخول</th>
                  <th>خروج</th>
                  <th>دخول</th>
                  <th>الباقي</th>
                </tr>
              </thead>
              <tbody>
                ${backFirstRowHtml}
                ${Array(rowCounts.backBlankRows)
                  .fill('<tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>')
                  .join('')}
              </tbody>
            </table>
          </div>

          ${
            showBackSafetySection
              ? `
          <div class="ic-safety-rules">
            ${
              cardOpts.showSafetyRules || (cardOpts.showGhs && ghsDetailedListHtml)
                ? `<h3>إرشادات السلامة الكيميائية وشروط التخزين (FDS)</h3>`
                : ''
            }
            ${
              cardOpts.showGhs && ghsDetailedListHtml
                ? `<div class="ghs-details-grid">${ghsDetailedListHtml}</div>`
                : ''
            }
            ${
              cardOpts.showSafetyRules
                ? `
            <div class="rules-box ${isDanger ? 'danger-box' : ''}">
              <div><b>تعليمات الحفظ والتعامل:</b> ${safetyNoteText}</div>
              <div style="margin-top: 3px;">
                <b>درجة التخزين الموصى بها:</b> ${escapeHtml(c.storageTemp?.trim() || 'درجة حرارة الغرفة المعتدلة')}
                <span style="margin: 0 8px; opacity: 0.5;">|</span>
                <b>مكان الحفظ:</b> ${escapeHtml(c.shelf?.trim() || 'غير محدد')}
              </div>
            </div>
            `
                : ''
            }
            ${
              cardOpts.showFiscalClose
                ? `
            <div class="fiscal-close-box">
              <div class="fiscal-close-header">
                <span>إطار غلق البطاقة عند نهاية كل سنة مالية</span>
                <span class="fiscal-close-actor">خاص بـ ${directorTitle}</span>
              </div>
              <table class="fiscal-close-tbl">
                <thead>
                  <tr>
                    <th width="28%">السنة المالية</th>
                    <th width="37%">الرصيد عند الغلق (${escapeHtml(c.unit || 'g')})</th>
                    <th width="35%">تاريخ الغلق</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>${fiscalYear}</td><td></td><td>.... / .... / ....</td></tr>
                </tbody>
              </table>
            </div>
            `
                : ''
            }
            ${renderSignersHtml()}
          </div>
          `
              : ''
          }
          ${renderFooter('الظهر')}
        </div>
      `
        : '';

      return `${frontHtml}${backHtml}`;
    })
    .join('');

  return `
    <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8" />
        <title>بطاقات مخزون المواد الكيميائية</title>
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&family=Amiri:wght@400;700&display=swap" rel="stylesheet" />
        <style>
          @font-face {
            font-family: 'ManaraDocs';
            src: url('/ManaraDocs_Amatti.ttf') format('truetype');
            font-weight: normal;
            font-style: normal;
          }
          @font-face {
            font-family: 'ManaraDocsAmatti';
            src: url('/ManaraDocs_Amatti.ttf') format('truetype');
            font-weight: normal;
            font-style: normal;
          }

          :root {
            --primary: ${palette.primary};
            --primary-dark: ${palette.primaryDark};
            --primary-soft: ${palette.primarySoft};
            --secondary: ${palette.secondary};
            --border-color: ${palette.borderColor};
            --danger: ${palette.danger};
            --danger-bg: ${palette.dangerBg};
            --danger-border: ${palette.dangerBorder};
          }

          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            font-family: ${fontFamilyCss};
            direction: rtl;
            background: transparent;
            color: #0f172a;
            line-height: ${lineHeightVal};
            padding: 0;
          }

          .pcard {
            background: #ffffff;
            width: ${widthMm}mm;
            height: ${heightMm}mm;
            margin: 0 auto 14px auto;
            padding: ${cardPadMm}mm;
            padding-right: ${cardPadMm + gutterMm}mm;
            border-radius: 6px;
            box-shadow: 0 6px 18px rgba(15, 76, 110, 0.12);
            display: flex;
            flex-direction: column;
            border: ${cardBorderCss};
            position: relative;
            overflow: hidden;
            font-family: ${fontFamilyCss};
            line-height: ${lineHeightVal};
          }

          .pcard.back {
            border-style: ${borderStyleVal === 'double_official' ? 'double' : 'dashed'};
            margin-bottom: 18px;
            padding-right: ${cardPadMm}mm;
            padding-left: ${cardPadMm + gutterMm}mm;
          }

          .pcard-watermark {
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
          .pcard-watermark span {
            transform: rotate(-35deg);
            font-size: ${pt(36)};
            font-weight: 900;
            color: rgba(100, 116, 139, 0.12);
            border: 3px dashed rgba(100, 116, 139, 0.18);
            padding: 4px 20px;
            border-radius: 10px;
            white-space: nowrap;
            letter-spacing: 2px;
          }

          .ph-container {
            background: var(--primary-soft);
            margin: -${cardPadMm}mm -${cardPadMm + gutterMm}mm 1.5mm -${cardPadMm}mm;
            padding: ${Math.max(1.8, cardPadMm * 0.45)}mm ${cardPadMm}mm ${Math.max(1.5, cardPadMm * 0.38)}mm ${cardPadMm}mm;
            padding-right: ${cardPadMm + gutterMm}mm;
            border-bottom: 2px solid var(--primary);
          }
          .pcard.back .ph-container {
            margin: -${cardPadMm}mm -${cardPadMm}mm 1.5mm -${cardPadMm + gutterMm}mm;
            padding: ${Math.max(1.8, cardPadMm * 0.45)}mm ${cardPadMm}mm ${Math.max(1.5, cardPadMm * 0.38)}mm ${cardPadMm + gutterMm}mm;
          }
          .ph-container.header-modern {
            background: #ffffff;
            border-bottom: 2.5px solid var(--primary);
          }
          .ph-container.header-compact {
            padding-top: 2mm;
            padding-bottom: 1.5mm;
          }
          .ph {
            display: grid;
            grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
            font-size: ${pt(6.2)};
            gap: 4px;
            align-items: center;
            color: #334155;
          }
          .ph-r { text-align: right; line-height: 1.35; font-weight: 700; }
          .ph-c { text-align: center; font-weight: 800; line-height: 1.35; color: #0f172a; display: flex; flex-direction: column; align-items: center; justify-content: center; justify-self: center; }
          .ph-c > div { white-space: nowrap; text-align: center; }
          .ph-logo-wrap {
            margin-top: 2px;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 100%;
          }
          .ph-logo {
            max-height: ${headerStyle === 'compact' ? '6.8mm' : '8mm'};
            max-width: 13.5mm;
            width: auto;
            height: auto;
            object-fit: contain;
            border-radius: 3px;
          }
          .ph-l { text-align: left; line-height: 1.3; font-weight: 700; display: flex; flex-direction: column; align-items: flex-end; justify-content: center; gap: 2px; }
          .ph-l-row { display: flex; flex-direction: row; align-items: stretch; justify-content: flex-end; gap: 4px; }
          .ph-l-stack { display: flex; flex-direction: column; align-items: stretch; justify-content: space-between; gap: 2px; min-width: 0; }
          .ph-qr {
            width: 14mm;
            height: 14mm;
            background: #ffffff;
            border: 1px solid ${palette.pillBorder};
            border-radius: 4px;
            padding: 0.8mm;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
          }
          .ph-qr.compact {
            width: 10.5mm;
            height: 10.5mm;
            padding: 0.7mm;
            align-self: center;
          }
          .ph-qr svg {
            width: 100%;
            height: 100%;
            display: block;
          }
          .pcard-title-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            margin: 0.5mm 0 1.6mm 0;
          }
          .pcard-title-row .pcard-title {
            margin: 0;
            flex: 1;
          }

          .card-ref-pill {
            background: #ffffff;
            color: var(--primary);
            border: 1px solid ${palette.pillBorder};
            padding: 1px 6px;
            border-radius: 4px;
            font-size: ${pt(6.2)};
            font-weight: 900;
            font-family: monospace;
            white-space: nowrap;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 3px;
          }
          .card-ref-code {
            direction: ltr;
            unicode-bidi: isolate;
            display: inline-block;
          }

          .header-stamp {
            flex: 1;
            min-width: 24mm;
            min-height: 9.5mm;
            border: 1px dashed ${highContrast ? '#000000' : '#94a3b8'};
            border-radius: 4px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: ${pt(5.8)};
            color: ${highContrast ? '#111111' : '#64748b'};
            background: rgba(255, 255, 255, 0.85);
          }

          .pcard-title {
            text-align: center;
            font-size: ${pt(11.8)};
            font-weight: 900;
            color: var(--primary-dark);
            margin: 0.4mm 0 1.6mm 0;
          }

          .ic-top-row {
            display: flex;
            gap: 6px;
            align-items: stretch;
            margin-bottom: 1.6mm;
          }
          .ic-meta-expressive {
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: 4px;
          }
          .ic-field {
            border-radius: 6px;
            padding: 4px 9px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
          }
          .ic-field.main {
            background: ${palette.fieldBg};
            border-right: 3px solid var(--primary);
            border-top: 1px solid ${palette.pillBorder};
            border-bottom: 1px solid ${palette.pillBorder};
            border-left: 1px solid ${palette.pillBorder};
          }
          .ic-field.sub {
            background: ${isBw ? '#ffffff' : '#f8fafc'};
            border-right: 3px solid ${isBw ? '#000000' : '#64748b'};
            border-top: 1px solid ${highContrast ? '#000000' : '#e2e8f0'};
            border-bottom: 1px solid ${highContrast ? '#000000' : '#e2e8f0'};
            border-left: 1px solid ${highContrast ? '#000000' : '#e2e8f0'};
          }
          .ic-field .l { font-weight: 700; color: ${isBw ? '#000000' : '#475569'}; font-size: ${pt(7)}; white-space: nowrap; }
          .ic-field .v { font-weight: 800; font-size: ${pt(9.2)}; text-align: left; color: #0f172a; }
          .ic-field .v.en { font-family: sans-serif; font-size: ${pt(8)}; direction: ltr; color: #1e293b; text-transform: uppercase; }

          .ic-ghs-panel {
            min-width: 24mm;
            max-width: 30mm;
            background: #ffffff;
            border: ${highContrast ? '1.5px solid #000000' : '1px solid var(--border-color)'};
            border-radius: 6px;
            padding: 3px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 3px;
            flex-shrink: 0;
          }
          .ic-ghs-panel.grid-2x2 {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 2px;
          }
          .ghs-mini {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 1px;
          }
          .ghs-mini img {
            width: 8.5mm;
            height: 8.5mm;
            object-fit: contain;
            display: block;
          }
          .ghs-mini span {
            font-size: ${pt(5)};
            font-weight: 800;
            font-family: monospace;
            color: #334155;
            line-height: 1;
          }
          .ghs-safe-box {
            text-align: center;
            color: ${isBw ? '#000000' : isGrayscale ? '#262626' : '#047857'};
            padding: 2px 4px;
          }
          .ghs-safe-box span {
            display: block;
            font-size: ${pt(8.5)};
            font-weight: 900;
          }
          .ghs-safe-box small {
            display: block;
            font-size: ${pt(5.5)};
            font-weight: 700;
          }

          .ic-grid-info {
            display: grid;
            grid-template-columns: 1.3fr 1fr 0.9fr 0.9fr 0.9fr;
            gap: 4px;
            margin-bottom: 1.6mm;
          }
          .ic-info-box {
            background: #ffffff;
            border: ${highContrast ? '1.2px solid #000000' : '1px solid var(--border-color)'};
            border-radius: 5px;
            padding: 3.5px 4px;
            text-align: center;
          }
          .ic-info-box .l {
            display: block;
            font-size: ${pt(5.8)};
            font-weight: 700;
            color: ${isBw ? '#111111' : '#64748b'};
            margin-bottom: 1px;
            white-space: nowrap;
          }
          .ic-info-box .v {
            font-weight: 800;
            font-size: ${pt(7.4)};
            display: block;
            line-height: 1.25;
            color: #0f172a;
          }
          .ic-info-box .v.mono {
            font-family: monospace;
            direction: ltr;
            font-size: ${pt(7.5)};
          }
          .molar-tag {
            font-size: ${pt(6)};
            color: #475569;
            font-weight: 700;
          }
          .ic-info-box.status-danger {
            background: var(--danger-bg);
            border-color: var(--danger-border);
          }
          .ic-info-box.status-danger .v {
            color: var(--danger);
          }

          .ic-safety-strip {
            border-radius: 5px;
            padding: 4px 8px;
            font-size: ${pt(6.8)};
            margin-bottom: 1.6mm;
            line-height: 1.35;
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 4px;
            border: ${isBw ? '1.5px solid #000000' : 'none'};
          }
          .ic-safety-strip.is-danger {
            background: ${palette.stripDangerBg};
            color: ${palette.stripDangerText};
          }
          .ic-safety-strip.is-safe {
            background: ${palette.stripSafeBg};
            color: ${palette.stripSafeText};
          }
          .ic-safety-strip .sep { margin: 0 3px; opacity: 0.55; }

          .ic-table-container {
            flex: 1;
            min-height: 0;
            display: flex;
            flex-direction: column;
            margin-bottom: 0;
          }
          .pcard.back .ic-table-container {
            margin-bottom: 2.5mm;
          }
          .ic-tbl {
            width: 100%;
            height: auto;
            border-collapse: collapse;
            font-size: ${pt(7)};
            table-layout: fixed;
          }
          .ic-tbl th, .ic-tbl td { border: ${tableGridBorder}; padding: 1.5px 2.5px; text-align: center; line-height: 1.25; }
          .ic-tbl thead th { height: 4.8mm; }
          .ic-tbl th { background: ${palette.thBg} !important; color: var(--primary-dark) !important; font-weight: 800; font-size: ${pt(6.4)}; }
          .ic-tbl tbody tr { height: ${rowHeightMm}mm; }
          .ic-tbl tbody td { height: ${rowHeightMm}mm; background: #ffffff; color: #0f172a; }
          ${
            tableStriped
              ? `.ic-tbl tbody tr:not(.initial-stock):not(.carry-over):nth-child(even) td { background: ${palette.zebraBg}; }`
              : ''
          }
          .ic-tbl td.mono { font-family: monospace; font-size: ${pt(6.8)}; }
          tr.initial-stock td { background: ${palette.initialRowBg} !important; font-weight: 700; }
          tr.carry-over td { background: ${isBw ? '#f5f5f5' : '#f8fafc'} !important; font-weight: 700; }
          .bold { font-weight: 900; }

          .back-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 2px solid var(--primary);
            padding-bottom: 4px;
            margin-bottom: 3mm;
            font-weight: 900;
            font-size: ${pt(9.5)};
            color: var(--primary-dark);
          }
          .back-header .ref { font-size: ${pt(7.5)}; font-family: monospace; color: #475569; direction: ltr; }

          .ic-safety-rules h3 {
            font-size: ${pt(8)};
            font-weight: 900;
            color: var(--primary-dark);
            margin-bottom: 4px;
          }
          .ghs-details-grid {
            display: flex;
            flex-wrap: wrap;
            gap: 5px;
            margin-bottom: 5px;
          }
          .ghs-detail-item {
            display: flex;
            align-items: center;
            gap: 4px;
            background: ${isBw ? '#ffffff' : '#f8fafc'};
            border: 1px solid ${highContrast ? '#000000' : '#e2e8f0'};
            border-radius: 4px;
            padding: 2px 6px;
            font-size: ${pt(6.5)};
          }
          .ghs-detail-item img {
            width: 5.5mm;
            height: 5.5mm;
            object-fit: contain;
          }
          .ghs-detail-item strong {
            font-family: monospace;
            color: var(--danger);
            margin-left: 3px;
          }
          .ghs-detail-item span {
            font-weight: 700;
            color: #1e293b;
          }
          .rules-box {
            background: ${isBw ? '#ffffff' : '#f8fafc'};
            border: 1px solid ${highContrast ? '#000000' : '#cbd5e1'};
            padding: 6px 9px;
            border-radius: 6px;
            font-size: ${pt(7)};
            color: #1e293b;
            line-height: ${lineHeightVal};
          }
          .rules-box.danger-box {
            background: ${isBw ? '#ffffff' : '#fff8f8'};
            border-color: ${isBw ? '#000000' : '#fecaca'};
            color: ${isBw ? '#000000' : '#450a0a'};
          }
          .fiscal-close-box {
            margin-top: 6px;
            border: ${highContrast ? '1.5px solid #000000' : borderStyleVal === 'double_official' ? '3px double var(--primary)' : '1px solid var(--primary)'};
            border-radius: 6px;
            overflow: hidden;
            background: #ffffff;
          }
          .fiscal-close-header {
            background: var(--primary-soft);
            color: var(--primary-dark);
            border-bottom: 1px solid ${highContrast ? '#000000' : '#cbd5e1'};
            padding: 3px 8px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-size: ${pt(7)};
            font-weight: 900;
          }
          .fiscal-close-actor {
            font-size: ${pt(6.4)};
            font-weight: 800;
            color: var(--primary);
          }
          .fiscal-close-tbl {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
            font-size: ${pt(6.5)};
          }
          .fiscal-close-tbl th,
          .fiscal-close-tbl td {
            border-top: ${tableGridBorder};
            border-left: ${tableGridBorder};
            text-align: center;
            padding: 2px 4px;
          }
          .fiscal-close-tbl th:last-child,
          .fiscal-close-tbl td:last-child {
            border-left: none;
          }
          .fiscal-close-tbl th {
            background: ${isBw ? '#f2f2f2' : '#f8fafc'};
            color: #334155;
            font-weight: 800;
            font-size: ${pt(6.1)};
            height: 4.4mm;
          }
          .fiscal-close-tbl td {
            height: 4.8mm;
            color: #64748b;
            font-weight: 700;
            background: #ffffff;
          }
          .signatures-strip {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
            margin-top: 6px;
          }
          .signatures-strip.single-signer {
            grid-template-columns: 1fr;
          }
          .sig-box {
            border: 1px dashed ${highContrast ? '#000000' : '#94a3b8'};
            border-radius: 6px;
            background: ${isBw ? '#ffffff' : '#fafcff'};
            padding: 5px 10px 6px 10px;
            min-height: ${effectiveShowStampBox ? '21mm' : '15mm'};
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            text-align: center;
          }
          .sig-title {
            font-size: ${pt(7.6)};
            font-weight: 900;
            color: var(--primary-dark);
            border-bottom: 1px solid ${highContrast ? '#000000' : '#e2e8f0'};
            padding-bottom: 3px;
          }
          .sig-sub {
            font-size: ${pt(6.3)};
            font-weight: 700;
            color: ${isBw ? '#111111' : '#64748b'};
            margin-top: auto;
          }

          .pcard-footer {
            margin-top: 2mm;
            padding-top: 1.5mm;
            border-top: 0.6pt solid ${highContrast ? '#000000' : '#cbd5e1'};
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: ${pt(5.8)};
            font-weight: 700;
            color: ${isBw ? '#111111' : '#64748b'};
          }

          @media print {
            body { background: white !important; padding: 0 !important; }
            @page { size: ${paperSize} ${orientation}; margin: 3mm; }
            .pcard {
              width: 100% !important;
              height: calc(${heightMm}mm - 6mm) !important;
              margin: 0 !important;
              border: ${cardBorderCss} !important;
              border-radius: 6px !important;
              box-shadow: none !important;
              page-break-after: always !important;
              padding: ${cardPadMm}mm !important;
              padding-right: ${cardPadMm + gutterMm}mm !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .pcard.back {
              border-style: ${borderStyleVal === 'double_official' ? 'double' : 'dashed'} !important;
              padding-right: ${cardPadMm}mm !important;
              padding-left: ${cardPadMm + gutterMm}mm !important;
            }
            .pcard:last-child { page-break-after: avoid !important; }
            .ph-container {
              margin: -${cardPadMm}mm -${cardPadMm + gutterMm}mm 2.5mm -${cardPadMm}mm;
              padding: ${Math.max(2.5, cardPadMm * 0.65)}mm ${cardPadMm}mm ${Math.max(2, cardPadMm * 0.5)}mm ${cardPadMm}mm;
              padding-right: ${cardPadMm + gutterMm}mm;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .pcard.back .ph-container {
              margin: -${cardPadMm}mm -${cardPadMm}mm 2.5mm -${cardPadMm + gutterMm}mm;
              padding: ${Math.max(2.5, cardPadMm * 0.65)}mm ${cardPadMm}mm ${Math.max(2, cardPadMm * 0.5)}mm ${cardPadMm + gutterMm}mm;
            }
            .ic-tbl th { background: ${palette.thBg} !important; color: var(--primary-dark) !important; border: ${tableGridBorder} !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .ic-tbl td { border: ${tableGridBorder} !important; }
            .ic-safety-strip, .ic-field, .ic-info-box, .rules-box, .card-ref-pill, .ghs-detail-item, .sig-box, .fiscal-close-box, .fiscal-close-header, .fiscal-close-tbl th { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          }
        </style>
      </head>
      <body>
        <div id="body">
          ${cardsHtml}
        </div>
      </body>
    </html>
  `;
}

