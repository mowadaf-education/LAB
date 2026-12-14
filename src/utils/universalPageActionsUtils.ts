import type { PrintPreviewData } from '../types/printSettings';

export interface ExtractedSummaryCard {
  label: string;
  value: string | number;
}

export interface ExtractedPageExportData {
  title: string;
  subtitle?: string;
  headers: string[];
  rows: string[][];
  summaryCards: ExtractedSummaryCard[];
}

export interface UniversalJsonExportPayload {
  title: string;
  routePath: string;
  exportedAt: string;
  totalRecords: number;
  summaryCards: ExtractedSummaryCard[];
  headers: string[];
  records: Array<Record<string, string>>;
}

const EXCLUDED_COLUMN_PATTERNS = [
  /^$/,
  /^#$/,
  /^تحديد$/,
  /^اختيار$/,
  /^إجراء(?:ات)?$/,
  /^الإجراء(?:ات)?$/,
  /^خيارات$/,
  /^أدوات$/,
  /^العمليات$/,
  /^actions?$/i,
  /^select$/i,
];

export function shouldExcludeColumnLabel(label: string): boolean {
  const clean = (label || '').replace(/\s+/g, ' ').trim();
  return EXCLUDED_COLUMN_PATTERNS.some((pattern) => pattern.test(clean));
}

export function sanitizeExportFilename(title: string, ext: string, dateStr?: string): string {
  const cleanExt = (ext || 'xlsx').replace(/^\./, '').toLowerCase();
  const base = (title || 'تقرير_المخبر')
    .replace(/[\\/:*?"<>|]+/g, ' ')
    .replace(/\s+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 72) || 'تقرير_المخبر';
  const datePart = dateStr || new Date().toISOString().split('T')[0];
  return `${base}_${datePart}.${cleanExt}`;
}

export function normalizeTableMatrix(
  rawHeaders: string[],
  rawRows: Array<Array<string | number | null | undefined>>
): { headers: string[]; rows: string[][] } {
  const cleanedHeaders = rawHeaders.map((h) => String(h ?? '').replace(/\s+/g, ' ').trim());
  const keptIndices: number[] = [];

  cleanedHeaders.forEach((h, idx) => {
    if (!shouldExcludeColumnLabel(h)) {
      keptIndices.push(idx);
    }
  });

  if (keptIndices.length === 0) {
    cleanedHeaders.forEach((_, idx) => keptIndices.push(idx));
  }

  const headers = keptIndices.map((idx, pos) => cleanedHeaders[idx] || `العمود ${pos + 1}`);
  const rows: string[][] = [];

  for (const row of rawRows) {
    const normalizedRow = keptIndices.map((idx) => {
      const val = row[idx];
      if (val === null || val === undefined) return '—';
      const str = String(val).replace(/\s+/g, ' ').trim();
      return str.length > 0 ? str : '—';
    });

    const hasRealContent = normalizedRow.some((cell) => cell !== '—' && cell !== '');
    if (hasRealContent) {
      rows.push(normalizedRow);
    }
  }

  return { headers, rows };
}

export function buildRecordsForJson(
  title: string,
  routePath: string,
  headers: string[],
  rows: string[][],
  summaryCards: ExtractedSummaryCard[] = [],
  exportedAt: string = new Date().toISOString()
): UniversalJsonExportPayload {
  const safeHeaders = headers.length > 0 ? headers : ['البيان'];
  const records = rows.map((row) => {
    const record: Record<string, string> = {};
    safeHeaders.forEach((header, idx) => {
      const key = header || `field_${idx + 1}`;
      record[key] = row[idx] !== undefined ? String(row[idx]) : '—';
    });
    return record;
  });

  return {
    title: title || 'تقرير مخبري',
    routePath: routePath || '/',
    exportedAt,
    totalRecords: records.length,
    summaryCards,
    headers: safeHeaders,
    records,
  };
}

const IGNORED_INPUT_TYPES = new Set([
  'checkbox',
  'radio',
  'hidden',
  'file',
  'button',
  'submit',
  'reset',
  'image',
]);

const INLINE_TEXT_TAGS = new Set([
  'SPAN',
  'STRONG',
  'B',
  'EM',
  'I',
  'SMALL',
  'SUB',
  'SUP',
  'CODE',
  'MARK',
  'A',
  'LABEL',
  'ABBR',
  'TIME',
]);

function extractNodeText(node: { nodeType?: number; nodeValue?: string | null } | null | undefined): string {
  if (!node) return '';
  if (node.nodeType === 3) {
    return node.nodeValue || '';
  }
  if (node.nodeType !== 1) return '';

  const el = node as Element;
  const tag = (el.tagName || '').toUpperCase();
  if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'SVG' || tag === 'NOSCRIPT') {
    return '';
  }
  if (el.getAttribute('aria-hidden') === 'true' || el.getAttribute('data-no-export') === 'true') {
    return '';
  }
  if (el.classList && el.classList.contains('no-print')) {
    return '';
  }

  if (tag === 'INPUT') {
    const input = el as HTMLInputElement;
    const type = (input.getAttribute('type') || input.type || 'text').toLowerCase();
    if (IGNORED_INPUT_TYPES.has(type)) {
      return '';
    }
    const val = input.value !== undefined && input.value !== ''
      ? input.value
      : input.getAttribute('value') || '';
    return val ? ` ${val} ` : '';
  }

  if (tag === 'TEXTAREA') {
    const textarea = el as HTMLTextAreaElement;
    const val = textarea.value !== undefined && textarea.value !== ''
      ? textarea.value
      : textarea.textContent || '';
    return val ? ` ${val} ` : '';
  }

  if (tag === 'SELECT') {
    const select = el as HTMLSelectElement;
    const options = Array.from(select.options || []);
    const selectedOptions =
      select.selectedOptions && select.selectedOptions.length > 0
        ? Array.from(select.selectedOptions)
        : typeof select.selectedIndex === 'number' && select.selectedIndex >= 0 && options[select.selectedIndex]
        ? [options[select.selectedIndex]]
        : options.filter((opt) => opt.selected || opt.hasAttribute('selected'));

    const label = selectedOptions
      .map((opt) => (opt.text || opt.textContent || opt.value || '').trim())
      .filter(Boolean)
      .join(' ');
    const resolved = label || (select.value || '').trim();
    return resolved ? ` ${resolved} ` : '';
  }

  if (tag === 'BR' || tag === 'HR') {
    return ' ';
  }

  const children = Array.from(el.childNodes || []);
  const combined = children
    .map((child) => extractNodeText(child as { nodeType?: number; nodeValue?: string | null }))
    .join('');

  if (!combined) return '';
  return INLINE_TEXT_TAGS.has(tag) ? combined : ` ${combined} `;
}

export function getCleanText(el: Element | null | undefined): string {
  if (!el) return '';
  return extractNodeText(el).replace(/\s+/g, ' ').trim();
}

function isElementVisiblyRendered(el: Element): boolean {
  if (typeof window === 'undefined' || !(el instanceof HTMLElement)) return true;
  if (el.closest('.no-print,[data-no-export="true"]')) return false;
  return el.offsetParent !== null || el.getClientRects().length > 0;
}

export function extractUniversalPageData(
  mainEl: HTMLElement | null,
  fallbackTitle: string = 'تقرير صفحة النظام'
): ExtractedPageExportData {
  if (!mainEl) {
    return {
      title: fallbackTitle,
      headers: ['البيان', 'الحالة'],
      rows: [[fallbackTitle, 'لا توجد بيانات جدولية معروضة حالياً']],
      summaryCards: [],
    };
  }

  // 1. Resolve title & subtitle from the active page content
  const headingEl = mainEl.querySelector('h1') || mainEl.querySelector('h2');
  const title = getCleanText(headingEl) || fallbackTitle;
  const headerContainer = headingEl?.closest('header') || headingEl?.parentElement;
  const subtitleCandidate = headerContainer?.querySelector('p');
  const subtitle = getCleanText(subtitleCandidate) || undefined;

  // 2. Collect visible tables inside mainEl (pick the richest data table)
  const tables = Array.from(mainEl.querySelectorAll('table')).filter(isElementVisiblyRendered);
  let bestHeaders: string[] = [];
  let bestRows: string[][] = [];
  let bestScore = -1;

  for (const table of tables) {
    const headerRow = table.querySelector('thead tr') || table.querySelector('tr');
    const rawHeaders = headerRow
      ? Array.from(headerRow.querySelectorAll('th,td')).map((c) => getCleanText(c))
      : [];

    const bodyRows = Array.from(table.querySelectorAll('tbody tr'));
    const fallbackRows =
      bodyRows.length > 0 ? bodyRows : Array.from(table.querySelectorAll('tr')).slice(headerRow ? 1 : 0);

    const rawRows = fallbackRows
      .filter((tr) => !tr.closest('[aria-hidden="true"]'))
      .map((tr) => Array.from(tr.querySelectorAll('td,th')).map((cell) => getCleanText(cell)));

    const { headers, rows } = normalizeTableMatrix(rawHeaders, rawRows);
    const score = rows.length * Math.max(1, headers.length);
    if (headers.length > 0 && score > bestScore) {
      bestScore = score;
      bestHeaders = headers;
      bestRows = rows;
    }
  }

  // 3. Extract KPI / stat cards if present (first few compact cards with label + numeric/short value)
  const summaryCards: ExtractedSummaryCard[] = [];
  const seenLabels = new Set<string>();
  const cardContainers = Array.from(
    mainEl.querySelectorAll('section > div, section > button')
  ).slice(0, 12);

  for (const card of cardContainers) {
    if (!isElementVisiblyRendered(card)) continue;
    const paragraphs = Array.from(card.querySelectorAll('p,h3,span,div'))
      .map((node) => getCleanText(node))
      .filter((t) => t.length > 0 && t.length <= 48);

    if (paragraphs.length >= 2) {
      const label = paragraphs[0];
      const valueCandidate = paragraphs.find((p, i) => i > 0 && /\d/.test(p) && p.length <= 24);
      if (label && valueCandidate && !seenLabels.has(label) && label !== valueCandidate) {
        seenLabels.add(label);
        summaryCards.push({ label, value: valueCandidate });
        if (summaryCards.length >= 4) break;
      }
    }
  }

  // 4. Card/Section fallback if no table with data rows was found
  if (bestRows.length === 0) {
    const fallbackItems: string[][] = [];
    const cardsOrHeadings = Array.from(
      mainEl.querySelectorAll('article, section h2, section h3, section button h3, [data-export-item]')
    ).filter(isElementVisiblyRendered);

    const seenLines = new Set<string>();
    for (const node of cardsOrHeadings) {
      if (node.tagName === 'ARTICLE') {
        const h = getCleanText(node.querySelector('h2,h3,h4'));
        const body = getCleanText(node.querySelector('p'));
        if (h && !seenLines.has(h)) {
          seenLines.add(h);
          fallbackItems.push([h, body || '—']);
        }
      } else {
        const text = getCleanText(node);
        const parentP = getCleanText(node.parentElement?.querySelector('p'));
        if (text && !seenLines.has(text) && text !== title) {
          seenLines.add(text);
          fallbackItems.push([text, parentP || 'عنصر معروض في الصفحة']);
        }
      }
      if (fallbackItems.length >= 60) break;
    }

    if (fallbackItems.length > 0) {
      bestHeaders = ['العنصر / القسم', 'التفاصيل والملخص'];
      bestRows = fallbackItems;
    } else if (summaryCards.length > 0) {
      bestHeaders = ['المؤشر', 'القيمة'];
      bestRows = summaryCards.map((c) => [c.label, String(c.value)]);
    } else {
      bestHeaders = ['العنوان', 'الملاحظة'];
      bestRows = [[title, subtitle || 'صفحة نشطة في النظام المخبري']];
    }
  }

  return {
    title,
    subtitle,
    headers: bestHeaders,
    rows: bestRows,
    summaryCards,
  };
}

export function buildUniversalPrintPreviewData(
  extracted: ExtractedPageExportData
): PrintPreviewData {
  return {
    title: extracted.title,
    subtitle: extracted.subtitle,
    type: 'table',
    suggestedOrientation: extracted.headers.length >= 6 ? 'landscape' : 'portrait',
    summaryCards: extracted.summaryCards.length > 0 ? extracted.summaryCards : undefined,
    headers: extracted.headers,
    rows: extracted.rows,
    notes: `تم توليد هذا المستند تلقائياً من محتوى الصفحة النشطة (${extracted.rows.length} سجل).`,
  };
}

export type PageActionAppearance = 'default' | 'soft-2xl' | 'pill';

export function resolveUnifiedActionButtonClasses(options: {
  appearance?: PageActionAppearance;
  isOpen?: boolean;
  buttonClassName?: string;
  activeButtonClassName?: string;
}): string {
  const {
    appearance = 'default',
    isOpen = false,
    buttonClassName,
    activeButtonClassName,
  } = options;

  const baseTransition =
    'inline-flex items-center gap-1.5 sm:gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-60';

  if (buttonClassName && buttonClassName.trim().length > 0) {
    const activeStyle =
      activeButtonClassName && activeButtonClassName.trim().length > 0
        ? activeButtonClassName
        : 'ring-2 ring-primary/35 border-primary/50 bg-primary/10 text-primary';
    return isOpen
      ? `${baseTransition} ${buttonClassName} ${activeStyle}`
      : `${baseTransition} ${buttonClassName}`;
  }

  switch (appearance) {
    case 'pill':
      return isOpen
        ? `${baseTransition} px-5 py-3 rounded-full border-2 border-primary bg-primary/10 text-primary text-xs sm:text-sm font-black shadow-md`
        : `${baseTransition} px-5 py-3 rounded-full border-2 border-primary/15 bg-surface text-primary hover:bg-primary/5 text-xs sm:text-sm font-black shadow-md active:scale-95`;
    case 'soft-2xl':
      return isOpen
        ? `${baseTransition} px-5 py-3 rounded-2xl border border-primary/45 bg-primary/10 text-primary text-xs sm:text-sm font-black shadow-sm`
        : `${baseTransition} px-5 py-3 rounded-2xl border border-outline/15 bg-surface text-primary hover:bg-surface-container-low text-xs sm:text-sm font-black shadow-sm active:scale-95`;
    case 'default':
    default:
      return isOpen
        ? `${baseTransition} px-3.5 py-2.5 min-h-[40px] rounded-xl border border-primary/40 bg-primary/10 text-primary text-xs font-bold shadow-xs`
        : `${baseTransition} px-3.5 py-2.5 min-h-[40px] rounded-xl border border-outline/15 bg-surface-container-low text-primary hover:bg-surface hover:border-primary/30 text-xs font-bold`;
  }
}

export function resolveDropdownHorizontalAnchor(options: {
  triggerLeft: number;
  triggerRight: number;
  viewportWidth: number;
  menuWidth?: number;
  isRtl?: boolean;
  edgePadding?: number;
}): 'left-0' | 'right-0' {
  const {
    triggerLeft,
    triggerRight,
    viewportWidth,
    menuWidth = 288,
    isRtl = true,
    edgePadding = 12,
  } = options;

  // Anchoring `left-0` puts menu across [triggerLeft, triggerLeft + menuWidth]
  const fitsAlignLeft = triggerLeft + menuWidth <= viewportWidth - edgePadding;
  // Anchoring `right-0` puts menu across [triggerRight - menuWidth, triggerRight]
  const fitsAlignRight = triggerRight - menuWidth >= edgePadding;

  if (isRtl) {
    if (fitsAlignLeft) return 'left-0';
    if (fitsAlignRight) return 'right-0';
    return triggerLeft <= viewportWidth - triggerRight ? 'left-0' : 'right-0';
  }

  if (fitsAlignRight) return 'right-0';
  if (fitsAlignLeft) return 'left-0';
  return viewportWidth - triggerRight >= triggerLeft ? 'left-0' : 'right-0';
}

