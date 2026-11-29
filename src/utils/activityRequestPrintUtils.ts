import { formatSchoolWithCommune, getCurrentAcademicYear, resolveActiveLabRank } from '../lib/utils';

export type PaperSize = 'a4' | 'a5' | 'b5' | 'a3' | 'letter' | 'legal';
export type PageOrientation = 'portrait' | 'landscape';
export type PagesPerSheet = 1 | 2 | 4;
export type MarginOption = 'default' | 'minimum' | 'none' | 'wide';
export type FontFamilyOption = 'amiri' | 'cairo' | 'tajawal' | 'system';
export type ColorModeOption = 'color' | 'grayscale' | 'bw';
export type TableDensityOption = 'compact' | 'normal' | 'spacious';
export type BorderStyleOption = 'thin' | 'normal' | 'prominent';
export type FontSizeScaleOption = 'normal' | 'compact' | 'large';
export type TablesLayoutOption = 'auto' | 'side_by_side' | 'stacked';
export type HeaderBannerStyleOption = 'clean' | 'boxed';

export interface ActivityRequestPrintSettings {
  paperSize: PaperSize;
  orientation: PageOrientation;
  pagesPerSheet: PagesPerSheet;
  margins: MarginOption;
  scale: number;
  fontFamily: FontFamilyOption;
  fontSizeScale: FontSizeScaleOption;
  colorMode: ColorModeOption;
  tableDensity: TableDensityOption;
  borderStyle: BorderStyleOption;
  tablesLayout: TablesLayoutOption;
  headerBannerStyle: HeaderBannerStyleOption;
  showHeader: boolean;
  showInstitution: boolean;
  showSummaryCards: boolean;
  showEquipTable: boolean;
  showChemTable: boolean;
  includeStampBox: boolean;
  includeTeacherSig: boolean;
  includeWatermark: boolean;
  showFormulasHighlight: boolean;
  showImportantNote: boolean;
  prepNoticeHours: number;
  showSignDateLine: boolean;
  showCutLine: boolean;
  reserveStampSpace: boolean;
  showPageFooter: boolean;
  stripedRows: boolean;
  backgroundGraphics: boolean;
  isEconomical: boolean;
  copies: number;
  lineStyle: 'dotted' | 'solid';
  blankRowsCount: number;
}

export const DEFAULT_ACTIVITY_PRINT_SETTINGS: ActivityRequestPrintSettings = {
  paperSize: 'a4',
  orientation: 'portrait',
  pagesPerSheet: 1,
  margins: 'default',
  scale: 100,
  fontFamily: 'amiri',
  fontSizeScale: 'normal',
  colorMode: 'color',
  tableDensity: 'normal',
  borderStyle: 'normal',
  tablesLayout: 'auto',
  headerBannerStyle: 'clean',
  showHeader: true,
  showInstitution: true,
  showSummaryCards: true,
  showEquipTable: true,
  showChemTable: true,
  includeStampBox: true,
  includeTeacherSig: true,
  includeWatermark: false,
  showFormulasHighlight: true,
  showImportantNote: true,
  prepNoticeHours: 48,
  showSignDateLine: true,
  showCutLine: true,
  reserveStampSpace: false,
  showPageFooter: false,
  stripedRows: true,
  backgroundGraphics: true,
  isEconomical: false,
  copies: 1,
  lineStyle: 'dotted',
  blankRowsCount: 12,
};

const ACTIVITY_PRINT_PREFS_STORAGE_KEY = 'lab_activity_request_print_prefs_v1';

export function loadActivityPrintSettings(): ActivityRequestPrintSettings {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ...DEFAULT_ACTIVITY_PRINT_SETTINGS };
    }
    const raw = window.localStorage.getItem(ACTIVITY_PRINT_PREFS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_ACTIVITY_PRINT_SETTINGS };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return { ...DEFAULT_ACTIVITY_PRINT_SETTINGS };
    }
    return {
      ...DEFAULT_ACTIVITY_PRINT_SETTINGS,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_ACTIVITY_PRINT_SETTINGS };
  }
}

export function saveActivityPrintSettings(settings: ActivityRequestPrintSettings): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(ACTIVITY_PRINT_PREFS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export interface ActivityPaperDimensions {
  wMm: number;
  hMm: number;
  wCss: string;
  hCss: string;
  pageCssSize: string;
  label: string;
  dimensionsText: string;
  isCompactPaper: boolean;
  isNarrowPaper: boolean;
}

const PAPER_SPECS: Record<PaperSize, { w: number; h: number; label: string; cssToken: string }> = {
  a4: { w: 210, h: 297, label: 'A4', cssToken: 'A4' },
  a5: { w: 148, h: 210, label: 'A5', cssToken: 'A5' },
  b5: { w: 176, h: 250, label: 'B5', cssToken: '176mm 250mm' },
  a3: { w: 297, h: 420, label: 'A3', cssToken: 'A3' },
  letter: { w: 216, h: 279, label: 'Letter', cssToken: 'letter' },
  legal: { w: 216, h: 356, label: 'Legal', cssToken: 'legal' },
};

export function getActivityPaperDimensions(
  paperSize: PaperSize = 'a4',
  orientation: PageOrientation = 'portrait'
): ActivityPaperDimensions {
  const spec = PAPER_SPECS[paperSize] || PAPER_SPECS.a4;
  const isLand = orientation === 'landscape';
  const wMm = isLand ? spec.h : spec.w;
  const hMm = isLand ? spec.w : spec.h;
  const pageCssSize = paperSize === 'b5'
    ? `${wMm}mm ${hMm}mm`
    : `${spec.cssToken} ${orientation}`;

  return {
    wMm,
    hMm,
    wCss: `${wMm}mm`,
    hCss: `${hMm}mm`,
    pageCssSize,
    label: spec.label,
    dimensionsText: `${wMm}×${hMm} mm`,
    isCompactPaper: paperSize === 'a5' || paperSize === 'b5',
    isNarrowPaper: wMm <= 180,
  };
}

export function getActivityMarginMm(margins: MarginOption = 'default', paperSize: PaperSize = 'a4'): number {
  switch (margins) {
    case 'none':
      return 0;
    case 'minimum':
      return paperSize === 'a5' ? 4 : 5;
    case 'wide':
      return paperSize === 'a5' ? 11 : 16;
    case 'default':
    default:
      return paperSize === 'a5' ? 6 : 9;
  }
}

export function resolveEffectiveTablesLayout(
  tablesLayout: TablesLayoutOption = 'auto',
  paperSize: PaperSize = 'a4',
  orientation: PageOrientation = 'portrait',
  pagesPerSheet: PagesPerSheet = 1,
  showEquipTable = true,
  showChemTable = true
): 'side_by_side' | 'stacked' | 'single' {
  if (!showEquipTable || !showChemTable) return 'single';
  if (tablesLayout === 'stacked') return 'stacked';
  if (tablesLayout === 'side_by_side') return 'side_by_side';
  // Auto layout: stack on narrow A5 portrait sheets or 4-up portrait so tables remain crisp and legible
  if (paperSize === 'a5' && orientation === 'portrait') return 'stacked';
  if (pagesPerSheet === 4 && orientation === 'portrait') return 'stacked';
  return 'side_by_side';
}

export function resolveSummaryCardColumns(
  paperSize: PaperSize = 'a4',
  orientation: PageOrientation = 'portrait',
  pagesPerSheet: PagesPerSheet = 1
): 2 | 4 {
  if (paperSize === 'a5' && orientation === 'portrait' && pagesPerSheet === 1) return 2;
  if (pagesPerSheet === 4 && orientation === 'portrait') return 2;
  return 4;
}

export function escapeActivityHtml(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface ActivityRequestHtmlOptions extends Partial<ActivityRequestPrintSettings> {
  orderNum?: string;
  teacherName?: string;
  requestDate?: string;
  requestTime?: string;
  executionDate?: string;
  timing?: string;
  className?: string;
  activityType?: string;
  lab?: string;
  activityTitle?: string;
  jobTitle?: string;
  labManagerTitle?: string;
  equipItems?: Array<{ id?: string; name: string; quantity: number | string; notes?: string }>;
  chemItems?: Array<{ id?: string; name: string; quantity: string; formula?: string; notes?: string }>;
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
  isBlank?: boolean;
  standaloneToolbar?: boolean;
}

export function buildActivityRequestPrintHtml(options: ActivityRequestHtmlOptions): string {
  const s: ActivityRequestPrintSettings = {
    ...DEFAULT_ACTIVITY_PRINT_SETTINGS,
    paperSize: (options.paperSize as PaperSize) || 'a4',
    orientation: options.orientation === 'landscape' ? 'landscape' : 'portrait',
    pagesPerSheet: ([1, 2, 4].includes(Number(options.pagesPerSheet)) ? Number(options.pagesPerSheet) : 1) as PagesPerSheet,
    margins: (options.margins as MarginOption) || 'default',
    scale: typeof options.scale === 'number' ? options.scale : 100,
    fontFamily: (options.fontFamily as FontFamilyOption) || 'amiri',
    fontSizeScale: (options.fontSizeScale as FontSizeScaleOption) || 'normal',
    colorMode: (options.colorMode as ColorModeOption) || 'color',
    tableDensity: (options.tableDensity as TableDensityOption) || 'normal',
    borderStyle: (options.borderStyle as BorderStyleOption) || 'normal',
    tablesLayout: (options.tablesLayout as TablesLayoutOption) || 'auto',
    headerBannerStyle: (options.headerBannerStyle as HeaderBannerStyleOption) || 'clean',
    showHeader: options.showHeader !== false,
    showInstitution: options.showInstitution !== false,
    showSummaryCards: options.showSummaryCards !== false,
    showEquipTable: options.showEquipTable !== false,
    showChemTable: options.showChemTable !== false,
    includeStampBox: options.includeStampBox !== false,
    includeTeacherSig: options.includeTeacherSig !== false,
    includeWatermark: Boolean(options.includeWatermark),
    showFormulasHighlight: options.showFormulasHighlight !== false,
    showImportantNote: options.showImportantNote !== false,
    prepNoticeHours: typeof options.prepNoticeHours === 'number' && options.prepNoticeHours > 0 ? options.prepNoticeHours : 48,
    showSignDateLine: options.showSignDateLine !== false,
    showCutLine: options.showCutLine !== false,
    reserveStampSpace: Boolean(options.reserveStampSpace),
    showPageFooter: Boolean(options.showPageFooter),
    stripedRows: options.stripedRows !== false,
    backgroundGraphics: options.backgroundGraphics !== false,
    isEconomical: Boolean(options.isEconomical),
    copies: Math.max(1, Math.min(10, Number(options.copies) || 1)),
    lineStyle: options.lineStyle === 'solid' ? 'solid' : 'dotted',
    blankRowsCount: Math.max(4, Math.min(24, Number(options.blankRowsCount) || 12)),
  };

  const isBlank = Boolean(options.isBlank);
  const standaloneToolbar = Boolean(options.standaloneToolbar);

  const school = options.schoolInfo || {};
  const country = escapeActivityHtml(school.country || 'الجمهورية الجزائرية الديمقراطية الشعبية');
  const ministry = escapeActivityHtml(school.ministry || 'وزارة التربية الوطنية');
  const directorate = escapeActivityHtml(school.directorate || 'مديرية التربية لولاية أم البواقي');
  const schoolName = school.school || 'متوسطة قطاف الطاهر - عين كرشة';
  const commune = school.commune || 'عين كرشة';
  const formattedSchool = escapeActivityHtml(formatSchoolWithCommune(schoolName, commune) || 'المؤسسة التعليمية');
  const laboratory = escapeActivityHtml(options.lab || school.laboratory || 'مخبر العلوم الفيزيائية و العلوم الطبيعية');
  const academicYear = escapeActivityHtml(school.academicYear || getCurrentAcademicYear(new Date(), true));
  const requestDateVal = options.requestDate || new Date().toISOString().split('T')[0];
  const labOfficerTitle = escapeActivityHtml(resolveActiveLabRank(options.jobTitle, options.labManagerTitle));

  const paperDim = getActivityPaperDimensions(s.paperSize, s.orientation);
  const marginMm = getActivityMarginMm(s.margins, s.paperSize);
  const marginCss = `${marginMm}mm`;

  const isBwMode = s.colorMode === 'bw' || s.isEconomical;
  const isGrayMode = s.colorMode === 'grayscale';
  const effectiveBackgroundGraphics = s.backgroundGraphics && !isBwMode;

  const fontFamilyCss = s.fontFamily === 'cairo'
    ? "'Cairo', 'Segoe UI', Tahoma, sans-serif"
    : s.fontFamily === 'tajawal'
    ? "'Tajawal', 'Cairo', sans-serif"
    : s.fontFamily === 'system'
    ? "system-ui, -apple-system, sans-serif"
    : "'Amiri', 'Traditional Arabic', serif";

  const borderColorHex = isBwMode ? '#000000' : isGrayMode ? '#71717a' : effectiveBackgroundGraphics ? '#c8d2c3' : '#a1a1aa';
  const rowBorderHex = isBwMode ? '#000000' : isGrayMode ? '#d4d4d8' : '#e1e6d7';
  const borderWidthCss = s.borderStyle === 'prominent' ? '2px' : s.borderStyle === 'thin' ? '1px' : '1.5px';
  const tblHeaderBg = isBwMode ? '#ffffff' : isGrayMode ? '#27272a' : effectiveBackgroundGraphics ? '#2b3d22' : '#27272a';
  const tblHeaderText = isBwMode ? '#000000' : '#ffffff';
  const subHeaderBg = isBwMode ? '#f4f4f5' : isGrayMode ? '#e4e4e7' : effectiveBackgroundGraphics ? '#f5f8f2' : '#f4f4f5';
  const subHeaderText = isBwMode ? '#000000' : isGrayMode ? '#18181b' : '#2b3d22';
  const summaryBg = isBwMode ? '#ffffff' : isGrayMode ? '#f4f4f5' : effectiveBackgroundGraphics ? '#f4f7f0' : '#ffffff';
  const primaryTextHex = isBwMode ? '#000000' : isGrayMode ? '#18181b' : '#1b2614';
  const accentTextHex = isBwMode ? '#000000' : isGrayMode ? '#27272a' : '#2b3d22';

  // Responsive typography factor matching A5 / 2-up / 4-up / fontSizeScale
  const baseScaleFactor =
    (s.fontSizeScale === 'compact' ? 0.94 : s.fontSizeScale === 'large' ? 1.05 : 1) *
    (s.pagesPerSheet === 4 ? 0.72 : s.pagesPerSheet === 2 ? 0.84 : paperDim.isCompactPaper ? 0.86 : 1);

  const fs = (px: number) => `${(px * baseScaleFactor).toFixed(2)}px`;
  const cellPadCss = s.tableDensity === 'compact'
    ? (paperDim.isCompactPaper || s.pagesPerSheet > 1 ? '1.5px 3px' : '2px 4px')
    : s.tableDensity === 'spacious'
    ? (paperDim.isCompactPaper || s.pagesPerSheet > 1 ? '4px 6px' : '7px 8px')
    : (paperDim.isCompactPaper || s.pagesPerSheet > 1 ? '2.5px 4px' : '4px 6px');

  const tablesLayout = resolveEffectiveTablesLayout(
    s.tablesLayout,
    s.paperSize,
    s.orientation,
    s.pagesPerSheet,
    s.showEquipTable,
    s.showChemTable
  );
  const summaryCols = resolveSummaryCardColumns(s.paperSize, s.orientation, s.pagesPerSheet);

  const validEquip = (options.equipItems || []).filter((e) => e && String(e.name || '').trim());
  const validChem = (options.chemItems || []).filter((c) => c && String(c.name || '').trim());

  const docTitle = 'طلب تحضير نشاط تجريبي / تطبيقي';
  const docSubtitle = isBlank
    ? 'المخبر المخصص: .................................... — عنوان النشاط التطبيقي: ....................................................................'
    : `المخبر المخصص: ${laboratory} — عنوان النشاط التطبيقي: ${escapeActivityHtml(options.activityTitle || 'نشاط مخبري')}`;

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
        { label: 'الرقم', value: escapeActivityHtml(options.orderNum || '---') },
        { label: 'الأستاذ/ة المادة', value: escapeActivityHtml(options.teacherName || '---') },
        { label: 'القسم', value: escapeActivityHtml(options.className || '---') },
        { label: 'توقيت الحصة', value: escapeActivityHtml(options.timing || '---') },
        { label: 'تاريخ الطلب', value: escapeActivityHtml(options.requestDate || '---') },
        { label: 'ساعة الطلب', value: escapeActivityHtml(options.requestTime || '---') },
        { label: 'تاريخ الإجراء', value: escapeActivityHtml(options.executionDate || options.requestDate || '---') },
        { label: 'نوع النشاط', value: escapeActivityHtml(options.activityType || 'عملي') },
      ];

  const renderEquipBody = () => {
    if (isBlank) {
      return Array.from({ length: s.blankRowsCount }, (_, idx) => `
        <tr class="blank-row">
          <td class="col-idx">${idx + 1}</td>
          <td class="col-name ${s.lineStyle === 'dotted' ? 'dots' : ''}">${s.lineStyle === 'solid' ? '' : '....................................'}</td>
          <td class="col-qty ${s.lineStyle === 'dotted' ? 'dots' : ''}">${s.lineStyle === 'solid' ? '' : '.......'}</td>
          <td class="col-note ${s.lineStyle === 'dotted' ? 'dots' : ''}">${s.lineStyle === 'solid' ? '' : '................'}</td>
        </tr>
      `).join('');
    }
    if (validEquip.length > 0) {
      return validEquip.map((item, idx) => `
        <tr class="${s.stripedRows && idx % 2 === 1 && effectiveBackgroundGraphics ? 'alt-row' : ''}">
          <td class="col-idx">${idx + 1}</td>
          <td class="col-name">${escapeActivityHtml(item.name)}</td>
          <td class="col-qty" dir="auto">${escapeActivityHtml(item.quantity || 1)}</td>
          <td class="col-note">${escapeActivityHtml(item.notes || 'جاهزة')}</td>
        </tr>
      `).join('');
    }
    return `
      <tr>
        <td class="col-idx">1</td>
        <td class="col-name">وسائل وتجهيزات التجربة المقررة</td>
        <td class="col-qty">1</td>
        <td class="col-note">جاهزة بالمخبر</td>
      </tr>
    `;
  };

  const renderChemBody = () => {
    if (isBlank) {
      return Array.from({ length: s.blankRowsCount }, (_, idx) => `
        <tr class="blank-row">
          <td class="col-idx chem-idx">${idx + 1}</td>
          <td class="col-name ${s.lineStyle === 'dotted' ? 'dots' : ''}">${s.lineStyle === 'solid' ? '' : '....................................'}</td>
          <td class="col-formula ${s.lineStyle === 'dotted' ? 'dots' : ''}">${s.lineStyle === 'solid' ? '' : '.......'}</td>
          <td class="col-qty ${s.lineStyle === 'dotted' ? 'dots' : ''}">${s.lineStyle === 'solid' ? '' : '.......'}</td>
        </tr>
      `).join('');
    }
    if (validChem.length > 0) {
      return validChem.map((item, idx) => `
        <tr class="${s.stripedRows && idx % 2 === 1 && effectiveBackgroundGraphics ? 'alt-row' : ''}">
          <td class="col-idx chem-idx">${idx + 1}</td>
          <td class="col-name">${escapeActivityHtml(item.name)}</td>
          <td class="col-formula"><span class="formula-pill">${escapeActivityHtml(item.formula || '---')}</span></td>
          <td class="col-qty" dir="auto">${escapeActivityHtml(item.quantity || 'حسب التجربة')}</td>
        </tr>
      `).join('');
    }
    return `
      <tr>
        <td class="col-idx chem-idx">1</td>
        <td class="col-name">لا تتطلب محاليل كيميائية خاصة</td>
        <td class="col-formula">---</td>
        <td class="col-qty">---</td>
      </tr>
    `;
  };

  const renderCardInner = (miniBadge?: string, sheetIndex = 1, totalSheets = 1) => `
    <div class="doc-card">
      <div class="doc-upper">
        ${miniBadge ? `
          <div class="mini-badge-row">
            <span class="mini-badge">${escapeActivityHtml(miniBadge)}</span>
            <span>استمارة نشاط تجريبي</span>
          </div>
        ` : ''}

        ${s.showHeader ? `
          <div class="rep-header">
            <div class="rep-country">${country}</div>
            <div class="rep-ministry">${ministry}</div>
          </div>
        ` : ''}

        ${s.showInstitution ? `
          <div class="inst-bar">
            <div class="inst-right">
              <div>${directorate}</div>
              <div>${formattedSchool}</div>
            </div>
            <div class="inst-left">
              <div>السنة الدراسية: ${academicYear}</div>
              <div>المخبر: ${laboratory}</div>
            </div>
          </div>
        ` : ''}

        <div class="title-banner ${s.headerBannerStyle === 'boxed' ? 'title-banner-boxed' : ''}">
          <h2>${docTitle}</h2>
          <p>${docSubtitle}</p>
        </div>

        ${s.showSummaryCards ? `
          <div class="summary-grid" style="grid-template-columns: repeat(${summaryCols}, minmax(0, 1fr));">
            ${summaryCards.map((c) => `
              <div class="summary-card">
                <span class="summary-label">${c.label}</span>
                <span class="summary-val">${c.value}</span>
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${(s.showEquipTable || s.showChemTable) ? `
          <div class="tables-grid tables-${tablesLayout}">
            ${s.showEquipTable ? `
              <div class="tbl-box">
                <div class="tbl-hdr">الوسائل والتجهيزات</div>
                <table class="req-table">
                  <thead>
                    <tr>
                      <th style="width: 24px; text-align: center;">#</th>
                      <th>الوسيلة / التجهيز المطلوب</th>
                      <th style="width: 44px; text-align: center;">الكمية</th>
                      <th style="width: 58px;">الملاحظات</th>
                    </tr>
                  </thead>
                  <tbody>${renderEquipBody()}</tbody>
                </table>
              </div>
            ` : ''}

            ${s.showChemTable ? `
              <div class="tbl-box">
                <div class="tbl-hdr">المواد الكيميائية</div>
                <table class="req-table">
                  <thead>
                    <tr>
                      <th style="width: 24px; text-align: center;">#</th>
                      <th>المادة الكيميائية المطلوبة</th>
                      <th style="width: 50px; text-align: center;">الصيغة</th>
                      <th style="width: 46px; text-align: center;">الكمية</th>
                    </tr>
                  </thead>
                  <tbody>${renderChemBody()}</tbody>
                </table>
              </div>
            ` : ''}
          </div>
        ` : ''}
      </div>

      <div class="doc-bottom">
        ${s.showImportantNote ? `
          <div class="important-note">
            <strong>ملاحظة هامة:</strong> تقدم هذه الاستمارة لدى ${labOfficerTitle} قبل ${s.prepNoticeHours} ساعة على الأقل من موعد إنجاز الحصة لضمان التحضير الأمثل للعتاد والمحاليل.
          </div>
        ` : ''}

        ${s.showSignDateLine ? `
          <div class="sign-date-line">
            حرر بـ : ${escapeActivityHtml(commune)} في : ${isBlank
              ? '<span class="blank-date-line">&nbsp;</span>'
              : `<span dir="ltr">${escapeActivityHtml(options.signDate || requestDateVal)}</span>`}
          </div>
        ` : ''}

        ${(s.includeTeacherSig || s.includeStampBox) ? `
          <div class="sig-grid" style="grid-template-columns: ${s.includeTeacherSig && s.includeStampBox ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)'};">
            ${s.includeTeacherSig ? `
              <div class="sig-card ${s.reserveStampSpace ? 'sig-card-tall' : ''}">
                <div class="sig-title">أستاذ(ة) المادة</div>
                <div class="sig-sub">(الاسم والتوقيع)</div>
              </div>
            ` : ''}
            ${s.includeStampBox ? `
              <div class="sig-card ${s.reserveStampSpace ? 'sig-card-tall' : ''}">
                <div class="sig-title">${labOfficerTitle}</div>
                <div class="sig-sub">(التأشيرة والختم الرسمي)</div>
              </div>
            ` : ''}
          </div>
        ` : ''}

        ${s.includeWatermark ? `
          <div class="watermark-bar">
            الأرضية الرقمية لتسيير المخابر المدرسية — وثيقة بيداغوجية رسمية مطابقة لمناشير وزارة التربية الوطنية
          </div>
        ` : ''}

        ${s.showPageFooter ? `
          <div class="page-footer-bar">
            <span>${formattedSchool} · ${academicYear}</span>
            <span>ورقة ${paperDim.label} (${paperDim.dimensionsText}) · صفحة ${sheetIndex} من ${totalSheets}</span>
          </div>
        ` : ''}
      </div>
    </div>
  `;

  // Build sheets based on pagesPerSheet & copies
  const totalSheets = s.pagesPerSheet === 1 ? s.copies : 1;
  const sheetsHtml = Array.from({ length: totalSheets }, (_, sheetIdx) => {
    const sheetNum = sheetIdx + 1;
    let bodyInner = '';
    if (s.pagesPerSheet === 1) {
      const badge = s.copies > 1 ? `النسخة ${sheetNum} من ${s.copies}` : undefined;
      bodyInner = renderCardInner(badge, sheetNum, totalSheets);
    } else if (s.pagesPerSheet === 2) {
      const twoUpClass = s.orientation === 'landscape' ? 'two-up-cols' : 'two-up-rows';
      const cutDivider = s.showCutLine
        ? `<div class="${s.orientation === 'landscape' ? 'cut-line-v' : 'cut-line-h'}"><span>✂ خط القص</span></div>`
        : '';
      bodyInner = `
        <div class="two-up-grid ${twoUpClass}">
          <div class="nup-slot">${renderCardInner('النسخة 1: الأصلية (المخبر)', 1, 1)}</div>
          ${cutDivider}
          <div class="nup-slot">${renderCardInner('النسخة 2: نسخة أستاذ(ة) المادة', 1, 1)}</div>
        </div>
      `;
    } else {
      bodyInner = `
        <div class="four-up-grid ${s.showCutLine ? 'four-up-cut' : ''}">
          ${[1, 2, 3, 4].map((idx) => `<div class="nup-slot">${renderCardInner(`نسخة مصغرة ${idx}`, 1, 1)}</div>`).join('')}
        </div>
      `;
    }
    return `<div class="sheet ${sheetNum < totalSheets ? 'page-break' : ''}">${bodyInner}</div>`;
  }).join('');

  return `<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <title>طلب تحضير نشاط مخبري — ${escapeActivityHtml(options.orderNum || '')}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&family=Amiri:wght@400;700&family=Tajawal:wght@400;500;700;800&family=JetBrains+Mono:wght@500;700&display=swap" />
  <style>
    @page {
      size: ${paperDim.pageCssSize};
      margin: ${marginCss};
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      direction: rtl;
      font-family: ${fontFamilyCss};
      color: #282d23;
      background: ${standaloneToolbar ? '#eef2ef' : '#ffffff'};
    }
    .standalone-shell {
      padding: ${standaloneToolbar ? '18px 14px 36px 14px' : '0'};
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: ${standaloneToolbar ? '16px' : '0'};
    }
    ${standaloneToolbar ? `
    .tab-preview-toolbar {
      position: sticky;
      top: 10px;
      z-index: 1000;
      width: 100%;
      max-width: max(${paperDim.wCss}, 680px);
      min-width: 320px;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      background: #1e2819;
      color: #ffffff;
      padding: 10px 16px;
      border-radius: 12px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16);
      font-family: 'Cairo', 'Segoe UI', Tahoma, sans-serif;
    }
    .tab-toolbar-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .tab-badge {
      background: #3b5030;
      color: #ffffff;
      padding: 3px 8px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 800;
    }
    .tab-title {
      font-weight: 800;
      font-size: 12.5px;
    }
    .tab-specs {
      font-size: 11px;
      color: #cbd5e1;
      font-weight: 700;
    }
    .tab-actions {
      display: flex;
      gap: 8px;
      align-items: center;
    }
    .tab-btn-print {
      background: #3c542e;
      color: #ffffff;
      border: 1px solid #658a51;
      padding: 6px 14px;
      border-radius: 8px;
      font-weight: 800;
      font-size: 12px;
      cursor: pointer;
      font-family: inherit;
    }
    .tab-btn-close {
      background: #334155;
      color: #ffffff;
      border: none;
      padding: 6px 12px;
      border-radius: 8px;
      font-weight: 700;
      font-size: 12px;
      cursor: pointer;
      font-family: inherit;
    }
    ` : ''}
    .sheets-stack {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: ${standaloneToolbar ? '18px' : '0'};
      transform: scale(${s.scale / 100});
      transform-origin: top center;
    }
    .sheet {
      width: ${standaloneToolbar ? paperDim.wCss : '100%'};
      max-width: ${paperDim.wCss};
      min-height: ${standaloneToolbar ? paperDim.hCss : `calc(${paperDim.hCss} - ${marginMm * 2}mm)`};
      padding: ${standaloneToolbar ? marginCss : '0'};
      background: #ffffff;
      ${standaloneToolbar ? `border: 1px solid ${effectiveBackgroundGraphics ? '#d2d7cd' : '#a1a1aa'}; border-radius: 2px; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);` : ''}
      display: flex;
      flex-direction: column;
    }
    .page-break {
      page-break-after: always;
      break-after: page;
    }
    .doc-card {
      width: 100%;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      text-align: right;
      font-family: ${fontFamilyCss};
    }
    .mini-badge-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 4px;
      font-size: ${fs(9)};
      color: #71717a;
      font-family: 'Cairo', sans-serif;
    }
    .mini-badge {
      background: #f4f4f5;
      border: 1px solid #d4d4d8;
      padding: 1px 6px;
      border-radius: 4px;
      font-weight: 800;
    }
    .rep-header {
      text-align: center;
      margin-bottom: 4px;
    }
    .rep-country {
      font-size: ${fs(13.5)};
      font-weight: 900;
      letter-spacing: 0.01em;
      color: ${isBwMode ? '#000000' : isGrayMode ? '#18181b' : '#1e2819'};
      line-height: 1.3;
    }
    .rep-ministry {
      font-size: ${fs(11.5)};
      font-weight: 700;
      color: ${isBwMode ? '#27272a' : isGrayMode ? '#3f3f46' : '#3c4632'};
      line-height: 1.3;
    }
    .inst-bar {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
      font-size: ${fs(10.5)};
      font-weight: 700;
      border-bottom: 1px solid ${borderColorHex};
      padding-bottom: 4px;
      margin-bottom: 8px;
      color: ${isBwMode ? '#000000' : isGrayMode ? '#27272a' : effectiveBackgroundGraphics ? '#32382c' : '#27272a'};
      line-height: 1.5;
    }
    .inst-right { text-align: right; }
    .inst-left { text-align: left; }
    .title-banner {
      text-align: center;
      margin-bottom: 8px;
    }
    .title-banner-boxed {
      border: ${borderWidthCss} solid ${accentTextHex};
      background: ${isBwMode ? '#ffffff' : isGrayMode ? '#f4f4f5' : effectiveBackgroundGraphics ? '#f4f7f0' : '#f4f4f5'};
      border-radius: 6px;
      padding: 5px 8px;
    }
    .title-banner h2 {
      font-size: ${fs(15.5)};
      font-weight: 900;
      margin: 0;
      color: ${primaryTextHex};
      line-height: 1.35;
    }
    .title-banner p {
      font-size: ${fs(9.5)};
      font-weight: 700;
      color: #52525b;
      margin: 2px 0 0 0;
      line-height: 1.4;
    }
    .summary-grid {
      display: grid;
      gap: 5px;
      margin-bottom: 8px;
    }
    .summary-card {
      border: 1px solid ${borderColorHex};
      border-radius: 4px;
      padding: ${paperDim.isCompactPaper || s.pagesPerSheet > 1 ? '3px 5px' : '4px 6px'};
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 4px;
      background: ${summaryBg};
      font-size: ${fs(9.5)};
    }
    .summary-label {
      font-weight: 700;
      color: ${isBwMode ? '#000000' : isGrayMode ? '#3f3f46' : effectiveBackgroundGraphics ? '#424f3c' : '#27272a'};
    }
    .summary-val {
      font-weight: 900;
      font-size: ${fs(9)};
      color: ${primaryTextHex};
    }
    .tables-grid {
      display: grid;
      gap: 8px;
      margin-bottom: 8px;
      align-items: start;
    }
    .tables-side_by_side {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .tables-stacked, .tables-single {
      grid-template-columns: minmax(0, 1fr);
    }
    .tbl-box {
      border: ${borderWidthCss} solid ${borderColorHex};
      border-radius: 4px;
      overflow: hidden;
      background: #ffffff;
    }
    .tbl-hdr {
      font-weight: 700;
      font-size: ${fs(10.5)};
      padding: 4px 10px;
      text-align: center;
      background: ${tblHeaderBg};
      color: ${tblHeaderText};
      border-bottom: 1px solid ${isBwMode ? '#000000' : tblHeaderBg};
    }
    table.req-table {
      width: 100%;
      border-collapse: collapse;
      text-align: right;
      font-size: ${fs(10)};
    }
    table.req-table thead tr {
      font-size: ${fs(9)};
      background: ${subHeaderBg};
      color: ${subHeaderText};
    }
    table.req-table th {
      padding: ${cellPadCss};
      border-bottom: 1px solid ${borderColorHex};
      border-left: 1px solid ${borderColorHex};
      font-weight: 800;
    }
    table.req-table th:last-child {
      border-left: none;
    }
    table.req-table td {
      padding: ${cellPadCss};
      border-bottom: 1px solid ${rowBorderHex};
      border-left: 1px solid ${rowBorderHex};
      font-size: ${fs(9.5)};
      vertical-align: middle;
    }
    table.req-table td:last-child {
      border-left: none;
    }
    table.req-table tbody tr:last-child td {
      border-bottom: none;
    }
    table.req-table tbody tr.alt-row {
      background: #fcfaf6;
    }
    table.req-table tbody tr.blank-row {
      height: ${s.tableDensity === 'compact' ? '20px' : s.tableDensity === 'spacious' ? '28px' : '24px'};
    }
    .col-idx {
      text-align: center;
      font-weight: 700;
      color: ${isBwMode ? '#000000' : effectiveBackgroundGraphics ? '#2b3d22' : '#18181b'};
      background: ${isBwMode ? '#ffffff' : effectiveBackgroundGraphics ? '#fafbf9' : '#ffffff'};
      width: 24px;
    }
    .chem-idx {
      color: ${isBwMode ? '#000000' : effectiveBackgroundGraphics ? '#1e3a8a' : '#18181b'};
    }
    .col-name {
      font-weight: 700;
      color: #0f172a;
    }
    .col-qty {
      text-align: center;
      font-weight: 700;
      color: ${isBwMode ? '#000000' : '#2b3d22'};
    }
    .col-note {
      color: #475569;
      font-size: ${fs(9)};
    }
    .col-formula {
      text-align: center;
      direction: ltr;
    }
    .formula-pill {
      font-family: 'JetBrains Mono', monospace;
      font-weight: 700;
      font-size: ${fs(9)};
      ${s.showFormulasHighlight && !isBwMode
        ? 'color: #1d4ed8; background: rgba(239, 246, 255, 0.85); padding: 1px 5px; border-radius: 3px; display: inline-block;'
        : 'color: #27272a;'}
    }
    .dots {
      color: #94a3b8;
      font-size: ${fs(8.5)};
      letter-spacing: 0.08em;
      user-select: none;
    }
    .doc-bottom {
      margin-top: auto;
      padding-top: 4px;
    }
    .important-note {
      margin-bottom: 6px;
      padding: 5px 8px;
      border: 1px dashed ${borderColorHex};
      border-radius: 4px;
      font-size: ${fs(9)};
      line-height: 1.5;
      background: ${isBwMode ? '#ffffff' : isGrayMode ? '#f4f4f5' : effectiveBackgroundGraphics ? '#fafbf9' : '#ffffff'};
      color: ${isBwMode ? '#000000' : isGrayMode ? '#27272a' : effectiveBackgroundGraphics ? '#475569' : '#3f3f46'};
    }
    .sign-date-line {
      text-align: left;
      font-weight: 700;
      font-size: ${fs(10.5)};
      margin-bottom: 6px;
      color: ${accentTextHex};
    }
    .blank-date-line {
      display: inline-block;
      border-bottom: 2px dashed #55694d;
      min-width: 120px;
      margin-right: 4px;
    }
    .sig-grid {
      display: grid;
      gap: 14px;
      text-align: center;
    }
    .sig-card {
      border: 1px solid ${borderColorHex};
      border-radius: 8px;
      padding: 7px 8px;
      background: #ffffff;
      height: ${paperDim.isCompactPaper || s.pagesPerSheet > 1 ? '60px' : '76px'};
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .sig-card-tall {
      height: ${paperDim.isCompactPaper || s.pagesPerSheet > 1 ? '76px' : '96px'};
    }
    .sig-title {
      font-weight: 700;
      font-size: ${fs(11)};
      color: ${accentTextHex};
    }
    .sig-sub {
      color: #828c7d;
      font-size: ${fs(9)};
    }
    .watermark-bar {
      margin-top: 6px;
      text-align: center;
      font-size: ${fs(8.5)};
      color: #71717a;
      border-top: 1px dashed #d4d4d8;
      padding-top: 4px;
      font-family: 'Cairo', sans-serif;
    }
    .page-footer-bar {
      margin-top: 5px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: ${fs(8)};
      color: #64748b;
      border-top: 1px dotted #cbd5e1;
      padding-top: 3px;
      font-family: 'Cairo', sans-serif;
    }
    .two-up-grid {
      display: flex;
      flex: 1;
      gap: 10px;
      height: 100%;
    }
    .two-up-cols {
      flex-direction: row;
    }
    .two-up-rows {
      flex-direction: column;
    }
    .nup-slot {
      flex: 1;
      min-width: 0;
      min-height: 0;
      border: 1px dashed #cbd5e1;
      border-radius: 6px;
      padding: 8px;
      display: flex;
      flex-direction: column;
    }
    .cut-line-h {
      border-top: 1.5px dashed #94a3b8;
      text-align: center;
      line-height: 0;
      margin: 2px 0;
    }
    .cut-line-h span {
      background: #ffffff;
      padding: 0 8px;
      font-size: 9px;
      color: #64748b;
      font-family: 'Cairo', sans-serif;
    }
    .cut-line-v {
      border-right: 1.5px dashed #94a3b8;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 2px;
    }
    .cut-line-v span {
      writing-mode: vertical-rl;
      background: #ffffff;
      padding: 6px 0;
      font-size: 9px;
      color: #64748b;
      font-family: 'Cairo', sans-serif;
    }
    .four-up-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      grid-template-rows: repeat(2, minmax(0, 1fr));
      gap: 10px;
      flex: 1;
    }
    .four-up-cut .nup-slot {
      border-color: #94a3b8;
    }
    @media print {
      html, body {
        background: #ffffff !important;
      }
      .standalone-shell {
        padding: 0 !important;
        gap: 0 !important;
      }
      ${standaloneToolbar ? '.tab-preview-toolbar { display: none !important; }' : ''}
      .sheets-stack {
        gap: 0 !important;
        transform: none !important;
        width: 100% !important;
      }
      .sheet {
        width: 100% !important;
        max-width: none !important;
        min-height: calc(${paperDim.hCss} - ${marginMm * 2}mm) !important;
        padding: 0 !important;
        border: none !important;
        box-shadow: none !important;
        border-radius: 0 !important;
        transform: scale(${s.scale / 100});
        transform-origin: top center;
      }
    }
  </style>
</head>
<body>
  <div class="standalone-shell">
    ${standaloneToolbar ? `
      <div class="tab-preview-toolbar">
        <div class="tab-toolbar-meta">
          <span class="tab-badge">نموذج رسمي</span>
          <span class="tab-title">استمارة طلب تحضير نشاط مخبري</span>
          <span class="tab-specs">• ${paperDim.label} (${s.orientation === 'portrait' ? 'عمودي' : 'أفقي'}) · <span dir="ltr">${paperDim.dimensionsText}</span>${s.pagesPerSheet > 1 ? ` · ${s.pagesPerSheet} صفحات/ورقة` : ''}${s.copies > 1 ? ` · ${s.copies} نسخ` : ''}</span>
        </div>
        <div class="tab-actions">
          <button type="button" class="tab-btn-print" onclick="window.print()">طباعة الآن (Ctrl+P)</button>
          <button type="button" class="tab-btn-close" onclick="window.close()">إغلاق التبويب</button>
        </div>
      </div>
    ` : ''}
    <div class="sheets-stack">
      ${sheetsHtml}
    </div>
  </div>
</body>
</html>`;
}
