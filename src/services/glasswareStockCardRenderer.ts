import { GlasswareItem } from '../lib/api/glassware';
import {
  DEFAULT_PRINT_SETTINGS,
  DEFAULT_STOCK_CARD_PRINT_OPTIONS,
  PrintOrientation,
  PrintPaperSize,
  PrintSettings,
  StockCardPrintOptions,
} from '../types/printSettings';
import { formatSchoolWithCommune, getCurrentAcademicYear, getCurrentFiscalYear, resolveActiveFiscalYear } from '../lib/utils';
import {
  computeStockCardRowCounts,
  escapeHtml,
  renderStockCardQrSvg,
  resolveDirectorTitle,
  resolveOfficerRankTitle,
  resolveStockCardDimensionsMm,
  resolveWatermarkText,
} from './chemicalStockCardPrintService';

export interface GlasswareStockCardSchoolInfo {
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

export interface GlasswareTemplateMeta {
  nameAr: string;
  designationFr: string;
  type: string;
  image?: string;
  material: string;
  defaultUnit: string;
  defaultLocation: string;
  suggestedQuantity?: number;
  precisionClass: string;
  careAndSafety: string;
  thermalResistance: string;
  primaryUses: string;
}

export interface ResolvedGlasswareCardEntry {
  item: Partial<GlasswareItem>;
  matched: GlasswareTemplateMeta;
}

export interface RenderGlasswareStockCardsOptions {
  includeCatalogImage?: boolean;
  settings?: PrintSettings;
  cardOptions?: Partial<StockCardPrintOptions>;
}

export function renderGlasswareStockCardsHtml(
  entries: ResolvedGlasswareCardEntry[],
  schoolInfo: GlasswareStockCardSchoolInfo,
  options?: RenderGlasswareStockCardsOptions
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
    accentTheme: 'ministry_green',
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
    cardOpts.accentTheme === 'chemical_blue'
      ? {
          primary: '#0f4c6e',
          primaryDark: '#09354d',
          primarySoft: '#eef5f9',
          pillBorder: '#93c5fd',
          fieldBg: '#f0f7fb',
          gridBorder: '#94a3b8',
          initialRowBg: '#f0fdf4',
          carryRowBg: '#f8fafc',
        }
      : cardOpts.accentTheme === 'slate_dark'
      ? {
          primary: '#334155',
          primaryDark: '#0f172a',
          primarySoft: '#f1f5f9',
          pillBorder: '#cbd5e1',
          fieldBg: '#f8fafc',
          gridBorder: '#94a3b8',
          initialRowBg: '#f1f5f9',
          carryRowBg: '#f8fafc',
        }
      : {
          primary: '#2b3d22',
          primaryDark: '#1d2b16',
          primarySoft: '#eef3ea',
          pillBorder: '#b7c9aa',
          fieldBg: '#f5f8f2',
          gridBorder: '#94a3b8',
          initialRowBg: '#f5f8f2',
          carryRowBg: '#fafbf9',
        };

  const palette = isBw
    ? {
        primary: '#000000',
        primaryDark: '#000000',
        primarySoft: '#ffffff',
        pillBorder: '#000000',
        fieldBg: '#ffffff',
        secondary: '#111111',
        borderColor: '#000000',
        stripBg: '#ffffff',
        stripText: '#000000',
        thBg: '#f2f2f2',
        zebraBg: '#ffffff',
        initialRowBg: '#f5f5f5',
        carryRowBg: '#f5f5f5',
        goodBg: '#ffffff',
        goodText: '#000000',
        goodBorder: '#000000',
        warnBg: '#ffffff',
        warnText: '#000000',
        warnBorder: '#000000',
        dangerBg: '#ffffff',
        dangerText: '#000000',
        dangerBorder: '#000000',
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
        stripBg: '#374151',
        stripText: '#ffffff',
        thBg: '#ebebeb',
        zebraBg: '#f7f7f7',
        initialRowBg: '#efefef',
        carryRowBg: '#f5f5f5',
        goodBg: '#f4f4f5',
        goodText: '#171717',
        goodBorder: '#a3a3a3',
        warnBg: '#f4f4f5',
        warnText: '#171717',
        warnBorder: '#737373',
        dangerBg: '#e5e5e5',
        dangerText: '#111111',
        dangerBorder: '#525252',
      }
    : {
        primary: themePalette.primary,
        primaryDark: themePalette.primaryDark,
        primarySoft: themePalette.primarySoft,
        pillBorder: themePalette.pillBorder,
        fieldBg: themePalette.fieldBg,
        secondary: '#5c6146',
        borderColor: '#d2d8ce',
        stripBg: themePalette.primary,
        stripText: '#ffffff',
        thBg: themePalette.primarySoft,
        zebraBg: '#f8fafc',
        initialRowBg: themePalette.initialRowBg,
        carryRowBg: themePalette.carryRowBg,
        goodBg: '#ecfdf5',
        goodText: '#065f46',
        goodBorder: '#a7f3d0',
        warnBg: '#fffbeb',
        warnText: '#92400e',
        warnBorder: '#fde68a',
        dangerBg: '#fef2f2',
        dangerText: '#991b1b',
        dangerBorder: '#fecaca',
      };

  const borderStyleVal = settings.appearance.borderStyle || 'standard';
  const highContrast = Boolean(
    settings.appearance.highContrastBorders || borderStyleVal === 'high_contrast' || isBw
  );
  const cardBorderCss =
    borderStyleVal === 'double_official'
      ? `3.5px double ${palette.primaryDark}`
      : highContrast
      ? '2px solid #000000'
      : borderStyleVal === 'minimal'
      ? `1px solid ${palette.borderColor}`
      : `1.5px solid ${palette.primary}`;
  const tableGridBorder = highContrast
    ? '0.9pt solid #000000'
    : `0.6pt solid ${isGrayscale ? '#888888' : '#94a38f'}`;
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
  const effectiveShowCatalogImage =
    options?.includeCatalogImage !== false && cardOpts.showCatalogImage !== false;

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
  const directorate = escapeHtml(
    schoolInfo.directorate || settings.institution.directorate || 'مديرية التربية'
  );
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

  const expandedEntries: Array<{ entry: ResolvedGlasswareCardEntry; sourceIndex: number; copyIndex: number }> = [];
  entries.forEach((entry, sourceIndex) => {
    for (let c = 0; c < copies; c++) {
      expandedEntries.push({ entry, sourceIndex, copyIndex: c });
    }
  });

  const totalPagesPerSet = (includeFront ? 1 : 0) + (includeBack ? 1 : 0);
  const totalPages = Math.max(1, expandedEntries.length * totalPagesPerSet);
  let runningPageNumber = 0;

  const rowCounts = computeStockCardRowCounts({
    paperSize,
    orientation,
    ghsCount: 0,
    showHeader: effectiveShowHeader,
    showSafetyStrip: cardOpts.showSafetyStrip,
    showGhs: false,
    showSafetyRules: cardOpts.showSafetyRules,
    showFiscalClose: cardOpts.showFiscalClose,
    showSignatures: effectiveShowSignatures,
    margins: marginsMode,
    hasFooter: showPrintDateTime || showPageNumbers,
    fontScale: totalScale,
  });

  const cardsHtml = expandedEntries
    .map(({ entry: { item, matched }, sourceIndex, copyIndex }) => {
      const cardRef = `5.10.2-${String(sourceIndex + 1).padStart(3, '0')}${
        copies > 1 ? `-${copyIndex + 1}` : ''
      }`;
      const statusLabel = item.status || 'جيدة';
      const statusBadgeClass =
        statusLabel === 'جيدة'
          ? 'status-good'
          : statusLabel === 'تحتاج إصلاح'
          ? 'status-warn'
          : 'status-danger';

      const qty = Number(item.quantity ?? matched.suggestedQuantity ?? 0);
      const unit = item.unit || matched.defaultUnit || 'قطعة';
      const location = item.location || matched.defaultLocation || 'خزانة الزجاجيات';
      const safetyNote =
        item.notes && item.notes.trim().length > 0
          ? item.notes.trim()
          : `${matched.careAndSafety} (${matched.thermalResistance})`;

      const displayNameAr = item.nameAr || matched.nameAr;
      const displayNameFr = item.designationFr || matched.designationFr;
      const displayType = item.type || matched.type;
      const displayMaterial = matched.material.includes('Pyrex') ? 'Pyrex 3.3' : matched.material;
      const qrPayload = `GLASS|${cardRef}|${displayNameAr}|${displayNameFr}|${qty}${unit}|${location}`;
      const qrSvgHtml = effectiveShowQrCode ? renderStockCardQrSvg(qrPayload, 54) : '';

      const frontInitialRowHtml = cardOpts.showInitialStockRow
        ? `
          <tr class="initial-stock">
            <td class="mono">${today}</td>
            <td>—</td>
            <td>—</td>
            <td>رصيد أول المدة</td>
            <td>—</td>
            <td>—</td>
            <td class="mono">${escapeHtml(qty)}</td>
            <td class="bold mono">${escapeHtml(qty)}</td>
            <td>رصيد مخزني ابتدائي</td>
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
            <h1 class="pcard-title">بطاقة مخزون زجاجيات مخبرية  (Fiche de Stock)</h1>
            <div class="ph-qr" title="QR">${qrSvgHtml}</div>
          </div>
          `
              : `<h1 class="pcard-title">بطاقة مخزون زجاجيات مخبرية  (Fiche de Stock)</h1>`
          }

          <div class="ic-top-row">
            <div class="ic-meta-expressive">
              <div class="ic-field main">
                <span class="l">التسمية بالعربية</span>
                <span class="v">${escapeHtml(displayNameAr)}</span>
              </div>
              <div class="ic-field sub">
                <span class="l">DÉSIGNATION</span>
                <span class="v fr">${escapeHtml(displayNameFr)}</span>
              </div>
            </div>
            ${
              effectiveShowCatalogImage && matched.image
                ? `<div class="ic-thumb"><img src="${escapeHtml(matched.image)}" alt="${escapeHtml(displayNameAr)}" /></div>`
                : ''
            }
          </div>

          <div class="ic-grid-info">
            <div class="ic-info-box">
              <span class="l">الصنف / الفئة</span>
              <span class="v">${escapeHtml(displayType)}</span>
            </div>
            <div class="ic-info-box">
              <span class="l">مادة الصنع</span>
              <span class="v">${escapeHtml(displayMaterial)}</span>
            </div>
            <div class="ic-info-box">
              <span class="l">مكان الحفظ</span>
              <span class="v">${escapeHtml(location)}</span>
            </div>
            <div class="ic-info-box ${statusBadgeClass}">
              <span class="l">الحالة الحالية</span>
              <span class="v">${escapeHtml(statusLabel)}</span>
            </div>
          </div>

          ${
            cardOpts.showSafetyStrip
              ? `
          <div class="ic-safety-strip">
            <span><b>وحدة القياس:</b> ${escapeHtml(unit)}</span>
            <span class="sep">|</span>
            <span><b>المواصفات:</b> ${escapeHtml(matched.precisionClass)}</span>
            <span class="sep">|</span>
            <span><b>الرصيد الحالي:</b> ${
              cardOpts.showInitialStockRow ? `${escapeHtml(qty)} ${escapeHtml(unit)}` : `......... ${escapeHtml(unit)}`
            }</span>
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
                  <th rowspan="2" width="19%">المصدر / التعيين</th>
                  <th rowspan="2" width="9%">الثمن</th>
                  <th colspan="3" width="22%">الكمية (${escapeHtml(unit)})</th>
                  <th rowspan="2">ملاحظات / الكسور</th>
                </tr>
                <tr>
                  <th>خروج</th>
                  <th>دخول</th>
                  <th>خروج</th>
                  <th>دخول</th>
                  <th>المخزون</th>
                </tr>
              </thead>
              <tbody>
                ${frontInitialRowHtml}
                ${Array(rowCounts.frontBlankRows)
                  .fill('<tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>')
                  .join('')}
                <tr class="carry-over">
                  <td colspan="5">الرصيد المنقول لظهر البطاقة</td>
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
        cardOpts.showSafetyRules || cardOpts.showFiscalClose || effectiveShowSignatures;

      const backHtml = includeBack
        ? `
        <div class="pcard back">
          ${renderWatermark()}
          <div class="back-header">
            <span>تتمة حركة مخزون الزجاجيات — ${escapeHtml(displayNameAr)}</span>
            <span class="ref">${cardRef} · ${escapeHtml(displayType)}</span>
          </div>

          <div class="ic-table-container">
            <table class="ic-tbl">
              <thead>
                <tr>
                  <th rowspan="2" width="13%">التاريخ</th>
                  <th colspan="2" width="15%">سند الطلب</th>
                  <th rowspan="2" width="19%">المصدر / الاستعمال</th>
                  <th rowspan="2" width="9%">الثمن</th>
                  <th colspan="3" width="22%">الكمية (${escapeHtml(unit)})</th>
                  <th rowspan="2">ملاحظات / محضر كسر</th>
                </tr>
                <tr>
                  <th>خروج</th>
                  <th>دخول</th>
                  <th>خروج</th>
                  <th>دخول</th>
                  <th>المخزون</th>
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
            ${cardOpts.showSafetyRules ? `<h3>إرشادات العناية والحفظ والوقاية من الكسر</h3>` : ''}
            ${
              cardOpts.showSafetyRules
                ? `
            <div class="rules-box">
              <div><b>الاستعمال البيداغوجي:</b> ${escapeHtml(matched.primaryUses)}</div>
              <div style="margin-top: 3px;">
                <b>شروط الحفظ والسلامة:</b> ${escapeHtml(safetyNote)}
                <span style="margin: 0 8px; opacity: 0.5;">|</span>
                <b>مكان الحفظ:</b> ${escapeHtml(location)}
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
                    <th width="37%">الرصيد عند الغلق (${escapeHtml(unit)})</th>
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
        <title>بطاقات مخزون الزجاجيات المخبرية</title>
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
            --good-bg: ${palette.goodBg};
            --good-text: ${palette.goodText};
            --warn-bg: ${palette.warnBg};
            --warn-text: ${palette.warnText};
            --danger-bg: ${palette.dangerBg};
            --danger-text: ${palette.dangerText};
          }

          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            font-family: ${fontFamilyCss};
            direction: rtl;
            background: transparent;
            color: #1e2819;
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
            box-shadow: 0 6px 18px rgba(43, 61, 34, 0.12);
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
            color: #3c4632;
          }
          .ph-r { text-align: right; line-height: 1.35; font-weight: 700; }
          .ph-c { text-align: center; font-weight: 800; line-height: 1.35; color: #1e2819; display: flex; flex-direction: column; align-items: center; justify-content: center; justify-self: center; }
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
            border: 1px dashed ${highContrast ? '#000000' : '#828c7d'};
            border-radius: 4px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: ${pt(5.8)};
            color: ${highContrast ? '#111111' : palette.secondary};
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
            gap: 8px;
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
            background: ${isBw ? '#ffffff' : '#fafbf9'};
            border-right: 3px solid ${isBw ? '#000000' : palette.secondary};
            border-top: 1px solid ${highContrast ? '#000000' : '#e1e6d7'};
            border-bottom: 1px solid ${highContrast ? '#000000' : '#e1e6d7'};
            border-left: 1px solid ${highContrast ? '#000000' : '#e1e6d7'};
          }
          .ic-field .l { font-weight: 700; color: ${isBw ? '#000000' : palette.secondary}; font-size: ${pt(7)}; white-space: nowrap; }
          .ic-field .v { font-weight: 800; font-size: ${pt(9.2)}; text-align: left; color: #1e2819; }
          .ic-field .v.fr { font-family: sans-serif; font-size: ${pt(8)}; direction: ltr; color: #3c4632; }

          .ic-thumb {
            width: 22mm;
            height: 17.5mm;
            border-radius: 6px;
            overflow: hidden;
            border: ${highContrast ? '1.5px solid #000000' : '1px solid var(--border-color)'};
            background: ${palette.fieldBg};
            flex-shrink: 0;
          }
          .ic-thumb img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
            ${isBw ? 'filter: grayscale(100%) contrast(125%);' : isGrayscale ? 'filter: grayscale(100%);' : ''}
          }

          .ic-grid-info {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 5px;
            margin-bottom: 1.6mm;
          }
          .ic-info-box {
            background: #ffffff;
            border: ${highContrast ? '1.2px solid #000000' : '1px solid var(--border-color)'};
            border-radius: 5px;
            padding: 3.5px 5px;
            text-align: center;
          }
          .ic-info-box .l {
            display: block;
            font-size: ${pt(6)};
            font-weight: 700;
            color: ${isBw ? '#111111' : palette.secondary};
            margin-bottom: 1px;
          }
          .ic-info-box .v {
            font-weight: 800;
            font-size: ${pt(7.2)};
            display: block;
            line-height: 1.25;
            color: #1e2819;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .ic-info-box.status-good { background: var(--good-bg); color: var(--good-text); border-color: ${palette.goodBorder}; }
          .ic-info-box.status-good .v { color: var(--good-text); }
          .ic-info-box.status-warn { background: var(--warn-bg); color: var(--warn-text); border-color: ${palette.warnBorder}; }
          .ic-info-box.status-warn .v { color: var(--warn-text); }
          .ic-info-box.status-danger { background: var(--danger-bg); color: var(--danger-text); border-color: ${palette.dangerBorder}; }
          .ic-info-box.status-danger .v { color: var(--danger-text); }

          .ic-safety-strip {
            background: ${palette.stripBg};
            color: ${palette.stripText};
            border: ${isBw ? '1.5px solid #000000' : 'none'};
            border-radius: 5px;
            padding: 4px 8px;
            font-size: ${pt(6.9)};
            margin-bottom: 1.6mm;
            line-height: 1.35;
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 4px;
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
          .ic-tbl tbody td { height: ${rowHeightMm}mm; background: #ffffff; color: #1e2819; }
          ${
            tableStriped
              ? `.ic-tbl tbody tr:not(.initial-stock):not(.carry-over):nth-child(even) td { background: ${palette.zebraBg}; }`
              : ''
          }
          .ic-tbl td.mono { font-family: monospace; font-size: ${pt(6.8)}; }
          tr.initial-stock td { background: ${palette.initialRowBg} !important; font-weight: 700; }
          tr.carry-over td { background: ${palette.carryRowBg} !important; font-weight: 700; }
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
          .back-header .ref { font-size: ${pt(7.5)}; font-family: monospace; color: ${isBw ? '#111111' : palette.secondary}; direction: ltr; }

          .ic-safety-rules h3 {
            font-size: ${pt(8)};
            font-weight: 900;
            color: var(--primary-dark);
            margin-bottom: 4px;
          }
          .rules-box {
            background: ${isBw ? '#ffffff' : palette.fieldBg};
            border: 1px solid ${highContrast ? '#000000' : 'var(--border-color)'};
            padding: 6px 9px;
            border-radius: 6px;
            font-size: ${pt(7)};
            color: ${isBw ? '#000000' : 'var(--primary-dark)'};
            line-height: ${lineHeightVal};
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
            background: ${isBw ? '#ffffff' : '#fafcf9'};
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
            .ic-safety-strip, .ic-field, .ic-info-box, .rules-box, .card-ref-pill, .sig-box, .fiscal-close-box, .fiscal-close-header, .fiscal-close-tbl th { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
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

export function buildGlasswareSummaryTable(entries: ResolvedGlasswareCardEntry[]) {
  const headers = ['#', 'التسمية بالعربية', 'DÉSIGNATION', 'الصنف', 'الكمية', 'الوحدة', 'الحالة', 'مكان الحفظ'];
  const rows = entries.map(({ item, matched }, idx) => [
    idx + 1,
    item.nameAr || matched.nameAr || '—',
    item.designationFr || matched.designationFr || '—',
    item.type || matched.type || '—',
    Number(item.quantity ?? matched.suggestedQuantity ?? 0),
    item.unit || matched.defaultUnit || 'قطعة',
    item.status || 'جيدة',
    item.location || matched.defaultLocation || 'خزانة الزجاجيات',
  ]);
  return { headers, rows };
}
