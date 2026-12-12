/**
 * Pure Browser & Node OOXML (.docx) ZIP Generator tailored for RTL Arabic Ministry documents.
 * Converts structured HTML print/Word markup directly into genuine PK-ZIP OOXML (.docx)
 * files without Node built-in polyfills or network dependencies.
 */

export interface DocxBuildOptions {
  orientation?: 'portrait' | 'landscape';
  title?: string;
  fontFamily?: string;
}

interface ZipEntryInput {
  name: string;
  data: Uint8Array;
}

const DOCX_MIME_TYPE =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const textEncoder = new TextEncoder();

// Precompute IEEE 802.3 CRC-32 lookup table
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function computeCrc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * Packages files into a standards-compliant PK-ZIP archive (STORE method + UTF-8 flag).
 */
export function buildZipArchive(entries: ZipEntryInput[]): Uint8Array {
  const localChunks: Uint8Array[] = [];
  const centralChunks: Uint8Array[] = [];
  let offset = 0;

  const now = new Date();
  const dosTime =
    ((now.getHours() & 0x1f) << 11) |
    ((now.getMinutes() & 0x3f) << 5) |
    ((now.getSeconds() >> 1) & 0x1f);
  const dosDate =
    (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) |
    (((now.getMonth() + 1) & 0x0f) << 5) |
    (now.getDate() & 0x1f);

  for (const entry of entries) {
    const nameBytes = textEncoder.encode(entry.name);
    const data = entry.data;
    const crc = computeCrc32(data);

    // Local file header (30 bytes + name)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true); // Local file header signature
    lv.setUint16(4, 20, true); // Version needed to extract (2.0)
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // Compression: STORE
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true); // Compressed size
    lv.setUint32(22, data.length, true); // Uncompressed size
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true); // Extra length
    localHeader.set(nameBytes, 30);

    localChunks.push(localHeader, data);

    // Central directory header (46 bytes + name)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true); // Central directory signature
    cv.setUint16(4, 20, true); // Version made by
    cv.setUint16(6, 20, true); // Version needed
    cv.setUint16(8, 0x0800, true); // UTF-8 flag
    cv.setUint16(10, 0, true); // Compression: STORE
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true); // Extra length
    cv.setUint16(32, 0, true); // Comment length
    cv.setUint16(34, 0, true); // Disk number start
    cv.setUint16(36, 0, true); // Internal attrs
    cv.setUint32(38, 0, true); // External attrs
    cv.setUint32(42, offset, true); // Relative offset of local header
    centralHeader.set(nameBytes, 46);

    centralChunks.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  const centralSize = centralChunks.reduce((acc, c) => acc + c.length, 0);

  // End of Central Directory record (22 bytes)
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true); // Disk number
  ev.setUint16(6, 0, true); // Start disk
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true); // Comment length

  const totalSize = offset + centralSize + eocd.length;
  const result = new Uint8Array(totalSize);
  let cursor = 0;

  for (const chunk of localChunks) {
    result.set(chunk, cursor);
    cursor += chunk.length;
  }
  for (const chunk of centralChunks) {
    result.set(chunk, cursor);
    cursor += chunk.length;
  }
  result.set(eocd, cursor);

  return result;
}

function escapeXml(raw: string): string {
  // Remove invalid XML 1.0 control chars before escaping
  let cleaned = '';
  for (let i = 0; i < raw.length; i++) {
    const code = raw.charCodeAt(i);
    if (
      code === 0x09 ||
      code === 0x0a ||
      code === 0x0d ||
      (code >= 0x20 && code !== 0xfffe && code !== 0xffff)
    ) {
      cleaned += raw[i];
    }
  }
  return cleaned
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&hellip;/gi, '…')
    .replace(/&laquo;/gi, '«')
    .replace(/&raquo;/gi, '»')
    .replace(/&middot;|·/g, '·')
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    });
}

function normalizeColorHex(rawColor?: string): string | undefined {
  if (!rawColor) return undefined;
  const trimmed = rawColor.trim().toLowerCase();
  const hexMatch = trimmed.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (hexMatch) {
    const h = hexMatch[1];
    if (h.length === 3) {
      return `${h[0]}${h[0]}${h[1]}${h[1]}${h[2]}${h[2]}`.toUpperCase();
    }
    return h.toUpperCase();
  }
  const rgbMatch = trimmed.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/);
  if (rgbMatch) {
    const parts = [rgbMatch[1], rgbMatch[2], rgbMatch[3]].map((n) =>
      Math.max(0, Math.min(255, parseInt(n, 10))).toString(16).padStart(2, '0')
    );
    return parts.join('').toUpperCase();
  }
  if (trimmed === 'white' || trimmed === '#ffffff') return 'FFFFFF';
  if (trimmed === 'black' || trimmed === '#000000') return '000000';
  return undefined;
}

function extractCssProp(style: string | undefined, prop: string): string | undefined {
  if (!style) return undefined;
  const re = new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([^;]+)`, 'i');
  const m = style.match(re);
  return m ? m[1].trim() : undefined;
}

function extractAttr(attrs: string, name: string): string | undefined {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i');
  const m = attrs.match(re);
  return m ? (m[1] ?? m[2] ?? m[3]) : undefined;
}

function mapTextAlign(rawAlign?: string): 'left' | 'center' | 'right' | 'both' | undefined {
  if (!rawAlign) return undefined;
  const v = rawAlign.trim().toLowerCase();
  if (v === 'center') return 'center';
  if (v === 'left') return 'left';
  if (v === 'right' || v === 'start') return 'right';
  if (v === 'justify') return 'both';
  return undefined;
}

interface TextRunSpec {
  text: string;
  bold?: boolean;
  italic?: boolean;
  color?: string;
  sizeHalfPt?: number;
}

function buildRunXml(run: TextRunSpec, fontFamily: string): string {
  const cleanText = run.text;
  if (cleanText === '\n') {
    return `<w:r><w:br/></w:r>`;
  }
  const rPrParts: string[] = [
    `<w:rFonts w:ascii="${escapeXml(fontFamily)}" w:hAnsi="${escapeXml(fontFamily)}" w:cs="${escapeXml(fontFamily)}"/>`,
    '<w:rtl/>',
  ];
  if (run.bold) rPrParts.push('<w:b/><w:bCs/>');
  if (run.italic) rPrParts.push('<w:i/><w:iCs/>');
  if (run.color) rPrParts.push(`<w:color w:val="${run.color}"/>`);
  if (run.sizeHalfPt) {
    rPrParts.push(`<w:sz w:val="${run.sizeHalfPt}"/><w:szCs w:val="${run.sizeHalfPt}"/>`);
  }

  return `<w:r><w:rPr>${rPrParts.join('')}</w:rPr><w:t xml:space="preserve">${escapeXml(cleanText)}</w:t></w:r>`;
}

function parseInlineRuns(
  htmlFragment: string,
  baseOpts: { bold?: boolean; color?: string; sizeHalfPt?: number } = {}
): TextRunSpec[] {
  const runs: TextRunSpec[] = [];
  const cleanHtml = htmlFragment
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<img[^>]*>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n');

  const tagRegex = /<\/?([a-zA-Z0-9]+)([^>]*)>/g;
  let lastIndex = 0;
  const boldStack: boolean[] = [];
  const italicStack: boolean[] = [];
  const colorStack: Array<string | undefined> = [];

  const pushText = (raw: string) => {
    const decoded = decodeHtmlEntities(raw).replace(/[ \t\r]+/g, ' ');
    const lines = decoded.split('\n');
    for (let idx = 0; idx < lines.length; idx++) {
      const segment = lines[idx];
      if (segment.length > 0) {
        runs.push({
          text: segment,
          bold: baseOpts.bold || boldStack.some(Boolean),
          italic: italicStack.some(Boolean),
          color: colorStack[colorStack.length - 1] ?? baseOpts.color,
          sizeHalfPt: baseOpts.sizeHalfPt,
        });
      }
      if (idx < lines.length - 1 && runs.length > 0 && runs[runs.length - 1].text !== '\n') {
        runs.push({ text: '\n' });
      }
    }
  };

  let match: RegExpExecArray | null;
  while ((match = tagRegex.exec(cleanHtml)) !== null) {
    if (match.index > lastIndex) {
      pushText(cleanHtml.slice(lastIndex, match.index));
    }
    const isClosing = match[0].startsWith('</');
    const tagName = match[1].toLowerCase();
    const attrs = match[2] || '';

    if (!isClosing) {
      const style = extractAttr(attrs, 'style');
      const fw = extractCssProp(style, 'font-weight');
      const isBold =
        tagName === 'b' ||
        tagName === 'strong' ||
        tagName === 'th' ||
        tagName === 'h1' ||
        tagName === 'h2' ||
        tagName === 'h3' ||
        fw === 'bold' ||
        fw === '700' ||
        fw === '800' ||
        fw === '900';
      const isItalic = tagName === 'i' || tagName === 'em';
      const color = normalizeColorHex(extractCssProp(style, 'color'));

      if (tagName === 'b' || tagName === 'strong' || isBold) boldStack.push(true);
      if (isItalic) italicStack.push(true);
      if (color) colorStack.push(color);
    } else {
      if (tagName === 'b' || tagName === 'strong') boldStack.pop();
      if (tagName === 'i' || tagName === 'em') italicStack.pop();
      if (tagName === 'span' || tagName === 'font' || tagName === 'div') {
        if (colorStack.length > 0) colorStack.pop();
      }
    }

    lastIndex = tagRegex.lastIndex;
  }

  if (lastIndex < cleanHtml.length) {
    pushText(cleanHtml.slice(lastIndex));
  }

  // Trim trailing line breaks
  while (runs.length > 0 && runs[runs.length - 1].text === '\n') {
    runs.pop();
  }
  while (runs.length > 0 && runs[0].text === '\n') {
    runs.shift();
  }

  return runs;
}

function buildParagraphXml(
  runs: TextRunSpec[],
  fontFamily: string,
  options: {
    align?: 'left' | 'center' | 'right' | 'both';
    spaceBefore?: number;
    spaceAfter?: number;
    bottomBorderHex?: string;
    shadingFill?: string;
  } = {}
): string {
  const pPrParts: string[] = ['<w:bidi/>'];
  if (options.align) {
    pPrParts.push(`<w:jc w:val="${options.align}"/>`);
  } else {
    pPrParts.push('<w:jc w:val="right"/>');
  }
  pPrParts.push(
    `<w:spacing w:before="${options.spaceBefore ?? 40}" w:after="${options.spaceAfter ?? 80}" w:line="276" w:lineRule="auto"/>`
  );
  if (options.bottomBorderHex) {
    pPrParts.push(
      `<w:pBdr><w:bottom w:val="single" w:sz="12" w:space="4" w:color="${options.bottomBorderHex}"/></w:pBdr>`
    );
  }
  if (options.shadingFill) {
    pPrParts.push(`<w:shd w:val="clear" w:color="auto" w:fill="${options.shadingFill}"/>`);
  }

  const runsXml = runs.map((r) => buildRunXml(r, fontFamily)).join('');
  return `<w:p><w:pPr>${pPrParts.join('')}</w:pPr>${runsXml}</w:p>`;
}

/**
 * Finds the matching closing tag index for balanced nested HTML elements (e.g. <table>...</table>).
 */
function findMatchingTagEnd(html: string, openTagStart: number, tagName: string): number {
  const openRe = new RegExp(`<${tagName}\\b[^>]*>`, 'gi');
  const closeRe = new RegExp(`</${tagName}\\s*>`, 'gi');
  const combined = new RegExp(`<(${tagName})\\b[^>]*>|</(${tagName})\\s*>`, 'gi');
  combined.lastIndex = openTagStart;

  let depth = 0;
  let m: RegExpExecArray | null;
  while ((m = combined.exec(html)) !== null) {
    if (m[0].startsWith('</')) {
      depth -= 1;
      if (depth === 0) {
        return combined.lastIndex;
      }
    } else {
      depth += 1;
    }
  }
  void openRe;
  void closeRe;
  return html.length;
}

function buildTableCellContentXml(
  innerHtml: string,
  fontFamily: string,
  cellOpts: {
    align?: 'left' | 'center' | 'right' | 'both';
    bold?: boolean;
    color?: string;
    sizeHalfPt?: number;
  }
): string {
  // Check if cell has block paragraphs or divs with distinct text blocks
  const blockMatches = Array.from(
    innerHtml.matchAll(/<(div|p|h[1-6])([^>]*)>([\s\S]*?)<\/\1>/gi)
  );
  if (blockMatches.length > 0 && !/<table\b/i.test(innerHtml)) {
    const paragraphs: string[] = [];
    for (const bm of blockMatches) {
      const attrs = bm[2] || '';
      const content = bm[3] || '';
      const style = extractAttr(attrs, 'style');
      const align = mapTextAlign(extractCssProp(style, 'text-align')) || cellOpts.align;
      const color = normalizeColorHex(extractCssProp(style, 'color')) || cellOpts.color;
      const runs = parseInlineRuns(content, {
        bold: cellOpts.bold || bm[1].startsWith('h'),
        color,
        sizeHalfPt: bm[1] === 'h1' ? 28 : bm[1] === 'h2' ? 24 : cellOpts.sizeHalfPt,
      });
      if (runs.length > 0) {
        paragraphs.push(
          buildParagraphXml(runs, fontFamily, {
            align,
            spaceBefore: 20,
            spaceAfter: 40,
          })
        );
      }
    }
    if (paragraphs.length > 0) {
      return paragraphs.join('');
    }
  }

  const runs = parseInlineRuns(innerHtml, {
    bold: cellOpts.bold,
    color: cellOpts.color,
    sizeHalfPt: cellOpts.sizeHalfPt,
  });
  return buildParagraphXml(runs, fontFamily, {
    align: cellOpts.align || 'right',
    spaceBefore: 20,
    spaceAfter: 40,
  });
}

function convertHtmlTableToOoxml(tableHtml: string, fontFamily: string): string {
  const tableOpenMatch = tableHtml.match(/^<table([^>]*)>/i);
  const tableAttrs = tableOpenMatch ? tableOpenMatch[1] : '';
  const tableClass = (extractAttr(tableAttrs, 'class') || '').toLowerCase();
  const tableStyle = extractAttr(tableAttrs, 'style') || '';

  const isBorderlessLayout =
    tableClass.includes('header-table') ||
    tableClass.includes('footer-table') ||
    tableClass.includes('ministry-header') ||
    /border\s*:\s*none/i.test(tableStyle);
  const isSignatureTable = tableClass.includes('signatures-table');
  const isAccentBox =
    tableClass.includes('meta-table') ||
    tableClass.includes('total-box-table') ||
    tableClass.includes('approval-table') ||
    tableClass.includes('notes-table');

  // Extract <tr> elements belonging directly to this table (ignore nested inner tables safely)
  const rows: Array<{ isHeaderSection: boolean; cells: Array<{ attrs: string; tag: 'th' | 'td'; inner: string }> }> = [];
  const innerBody = tableHtml.replace(/^<table[^>]*>/i, '').replace(/<\/table>\s*$/i, '');

  // If nested table exists inside a cell, strip outer table wrapper tags cleanly rather than breaking grid
  let cursor = 0;
  while (cursor < innerBody.length) {
    const trStart = innerBody.slice(cursor).search(/<tr\b/i);
    if (trStart === -1) break;
    const absStart = cursor + trStart;
    const trEnd = findMatchingTagEnd(innerBody, absStart, 'tr');
    const trBlock = innerBody.slice(absStart, trEnd);

    const beforeTr = innerBody.slice(0, absStart);
    const lastTheadOpen = beforeTr.lastIndexOf('<thead');
    const lastTheadClose = beforeTr.lastIndexOf('</thead>');
    const inThead = lastTheadOpen > lastTheadClose;

    const cells: Array<{ attrs: string; tag: 'th' | 'td'; inner: string }> = [];
    const trInner = trBlock.replace(/^<tr[^>]*>/i, '').replace(/<\/tr>\s*$/i, '');
    let cCursor = 0;
    while (cCursor < trInner.length) {
      const cellMatch = trInner.slice(cCursor).match(/<(th|td)\b([^>]*)>/i);
      if (!cellMatch || cellMatch.index === undefined) break;
      const cellTag = cellMatch[1].toLowerCase() as 'th' | 'td';
      const cellOpenStart = cCursor + cellMatch.index;
      const cellEnd = findMatchingTagEnd(trInner, cellOpenStart, cellTag);
      const fullCell = trInner.slice(cellOpenStart, cellEnd);
      const cellInner = fullCell
        .replace(new RegExp(`^<${cellTag}[^>]*>`, 'i'), '')
        .replace(new RegExp(`</${cellTag}>\\s*$`, 'i'), '');
      cells.push({
        attrs: cellMatch[2] || '',
        tag: cellTag,
        inner: cellInner,
      });
      cCursor = cellEnd;
    }

    if (cells.length > 0) {
      rows.push({ isHeaderSection: inThead, cells });
    }
    cursor = trEnd;
  }

  if (rows.length === 0) return '';

  // Compute max column count accounting for colspan
  let maxCols = 1;
  for (const row of rows) {
    const spanSum = row.cells.reduce((sum, cell) => {
      const cs = parseInt(extractAttr(cell.attrs, 'colspan') || '1', 10);
      return sum + (Number.isFinite(cs) && cs > 0 ? cs : 1);
    }, 0);
    if (spanSum > maxCols) maxCols = spanSum;
  }

  const totalTwips = 9600;
  const colWidth = Math.max(400, Math.floor(totalTwips / maxCols));
  const tblGridXml = `<w:tblGrid>${Array.from({ length: maxCols })
    .map(() => `<w:gridCol w:w="${colWidth}"/>`)
    .join('')}</w:tblGrid>`;

  const borderStyle = isBorderlessLayout
    ? '<w:tblBorders><w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/></w:tblBorders>'
    : isSignatureTable
    ? '<w:tblBorders><w:top w:val="dashed" w:sz="6" w:space="0" w:color="889980"/><w:left w:val="dashed" w:sz="6" w:space="0" w:color="889980"/><w:bottom w:val="dashed" w:sz="6" w:space="0" w:color="889980"/><w:right w:val="dashed" w:sz="6" w:space="0" w:color="889980"/><w:insideH w:val="dashed" w:sz="6" w:space="0" w:color="889980"/><w:insideV w:val="dashed" w:sz="6" w:space="0" w:color="889980"/></w:tblBorders>'
    : '<w:tblBorders><w:top w:val="single" w:sz="6" w:space="0" w:color="C2C9BC"/><w:left w:val="single" w:sz="6" w:space="0" w:color="C2C9BC"/><w:bottom w:val="single" w:sz="6" w:space="0" w:color="C2C9BC"/><w:right w:val="single" w:sz="6" w:space="0" w:color="C2C9BC"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="D2D8CE"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="D2D8CE"/></w:tblBorders>';

  const rowsXml = rows
    .map((row, rowIndex) => {
      const trPr = row.isHeaderSection ? '<w:trPr><w:tblHeader/></w:trPr>' : '';
      const cellsXml = row.cells
        .map((cell) => {
          const style = extractAttr(cell.attrs, 'style');
          const bgFill = normalizeColorHex(extractCssProp(style, 'background-color') || extractCssProp(style, 'background'));
          const textColor = normalizeColorHex(extractCssProp(style, 'color'));
          const align =
            mapTextAlign(extractCssProp(style, 'text-align')) ||
            (cell.tag === 'th' || isSignatureTable ? 'center' : 'right');
          const colspan = parseInt(extractAttr(cell.attrs, 'colspan') || '1', 10);

          const isHeaderCell = cell.tag === 'th' || row.isHeaderSection;
          const resolvedFill =
            bgFill ||
            (isHeaderCell ? '2B3D22' : isAccentBox ? 'F4F6F2' : rowIndex % 2 === 1 && !isBorderlessLayout && !isSignatureTable ? 'F9FAF7' : undefined);
          const resolvedColor =
            textColor || (resolvedFill === '2B3D22' || isHeaderCell ? 'FFFFFF' : undefined);

          const tcPrParts: string[] = [
            `<w:tcW w:w="${colWidth * (Number.isFinite(colspan) && colspan > 0 ? colspan : 1)}" w:type="dxa"/>`,
          ];
          if (Number.isFinite(colspan) && colspan > 1) {
            tcPrParts.push(`<w:gridSpan w:val="${colspan}"/>`);
          }
          if (resolvedFill) {
            tcPrParts.push(`<w:shd w:val="clear" w:color="auto" w:fill="${resolvedFill}"/>`);
          }
          tcPrParts.push('<w:vAlign w:val="center"/>');

          const contentXml = buildTableCellContentXml(cell.inner, fontFamily, {
            align,
            bold: isHeaderCell,
            color: resolvedColor,
            sizeHalfPt: isHeaderCell ? 20 : 19,
          });

          return `<w:tc><w:tcPr>${tcPrParts.join('')}</w:tcPr>${contentXml}</w:tc>`;
        })
        .join('');

      return `<w:tr>${trPr}${cellsXml}</w:tr>`;
    })
    .join('');

  return `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:bidiVisual/>${borderStyle}<w:tblCellMar><w:top w:w="80" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tblCellMar></w:tblPr>${tblGridXml}${rowsXml}</w:tbl><w:p><w:pPr><w:bidi/><w:spacing w:before="0" w:after="60"/></w:pPr></w:p>`;
}

function convertHtmlBlocksToOoxml(bodyHtml: string, fontFamily: string): string {
  const blocks: string[] = [];
  let cursor = 0;

  while (cursor < bodyHtml.length) {
    const slice = bodyHtml.slice(cursor);
    const nextMatch = slice.match(/<(table|h[1-6]|p|div|hr|ul|ol)\b([^>]*)>/i);

    if (!nextMatch || nextMatch.index === undefined) {
      const trailingRuns = parseInlineRuns(slice, { sizeHalfPt: 21 });
      if (trailingRuns.length > 0) {
        blocks.push(buildParagraphXml(trailingRuns, fontFamily));
      }
      break;
    }

    if (nextMatch.index > 0) {
      const gap = slice.slice(0, nextMatch.index);
      const gapRuns = parseInlineRuns(gap, { sizeHalfPt: 21 });
      if (gapRuns.length > 0) {
        blocks.push(buildParagraphXml(gapRuns, fontFamily));
      }
    }

    const tagName = nextMatch[1].toLowerCase();
    const attrs = nextMatch[2] || '';
    const absStart = cursor + nextMatch.index;

    if (tagName === 'hr') {
      blocks.push(
        buildParagraphXml([{ text: '' }], fontFamily, {
          spaceBefore: 40,
          spaceAfter: 80,
          bottomBorderHex: '2B3D22',
        })
      );
      cursor = absStart + nextMatch[0].length;
      continue;
    }

    const absEnd = findMatchingTagEnd(bodyHtml, absStart, tagName);
    const fullBlock = bodyHtml.slice(absStart, absEnd);

    if (tagName === 'table') {
      const tblXml = convertHtmlTableToOoxml(fullBlock, fontFamily);
      if (tblXml) blocks.push(tblXml);
    } else if (tagName === 'ul' || tagName === 'ol') {
      const liMatches = Array.from(fullBlock.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi));
      liMatches.forEach((li, idx) => {
        const prefix = tagName === 'ol' ? `${idx + 1}. ` : '• ';
        const runs = parseInlineRuns(li[1], { sizeHalfPt: 20 });
        if (runs.length > 0) {
          blocks.push(buildParagraphXml([{ text: prefix, bold: true }, ...runs], fontFamily));
        }
      });
    } else if (tagName === 'div') {
      const inner = fullBlock.replace(/^<div[^>]*>/i, '').replace(/<\/div>\s*$/i, '');
      // Recurse cleanly on layout wrapper divs (Section1, page-break wrappers, content sections)
      if (/<(table|h[1-6]|p|div|hr|ul|ol)\b/i.test(inner)) {
        blocks.push(convertHtmlBlocksToOoxml(inner, fontFamily));
      } else {
        const style = extractAttr(attrs, 'style');
        const align = mapTextAlign(extractCssProp(style, 'text-align'));
        const color = normalizeColorHex(extractCssProp(style, 'color'));
        const runs = parseInlineRuns(inner, { color, sizeHalfPt: 21 });
        if (runs.length > 0) {
          blocks.push(buildParagraphXml(runs, fontFamily, { align }));
        }
      }
    } else {
      // h1..h6, p
      const inner = fullBlock
        .replace(new RegExp(`^<${tagName}[^>]*>`, 'i'), '')
        .replace(new RegExp(`</${tagName}>\\s*$`, 'i'), '');
      const style = extractAttr(attrs, 'style');
      const align = mapTextAlign(extractCssProp(style, 'text-align')) || (tagName.startsWith('h') ? 'center' : undefined);
      const color = normalizeColorHex(extractCssProp(style, 'color'));
      const isHeading = tagName.startsWith('h');
      const sizeHalfPt = tagName === 'h1' ? 30 : tagName === 'h2' ? 26 : tagName === 'h3' ? 24 : 22;
      const runs = parseInlineRuns(inner, { bold: isHeading, color, sizeHalfPt });
      if (runs.length > 0) {
        blocks.push(
          buildParagraphXml(runs, fontFamily, {
            align,
            spaceBefore: isHeading ? 120 : 40,
            spaceAfter: isHeading ? 100 : 80,
          })
        );
      }
    }

    cursor = absEnd;
  }

  return blocks.join('');
}

function extractBodyContent(html: string): string {
  const withoutHead = html
    .replace(/<!\[if[\s\S]*?<!\[endif\]>/gi, '')
    .replace(/<head[\s\S]*?<\/head>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '');

  const bodyMatch = withoutHead.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  return bodyMatch ? bodyMatch[1] : withoutHead;
}

/**
 * Generates raw OOXML `.docx` bytes (`Uint8Array`) from HTML document markup.
 */
export function generateDocxBytesFromHtml(html: string, options: DocxBuildOptions = {}): Uint8Array {
  const fontFamily = options.fontFamily || 'Traditional Arabic';
  const isLandscape =
    options.orientation === 'landscape' ||
    /mso-page-orientation:\s*landscape/i.test(html) ||
    /size:\s*297mm\s+210mm/i.test(html);

  const bodyHtml = extractBodyContent(html);
  const bodyContentXml = convertHtmlBlocksToOoxml(bodyHtml, fontFamily);
  const ensuredBodyXml =
    bodyContentXml.trim().length > 0
      ? bodyContentXml
      : buildParagraphXml([{ text: options.title || 'وثيقة إدارية' }], fontFamily, { align: 'center' });

  const sectPr = isLandscape
    ? '<w:sectPr><w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720" w:header="450" w:footer="450"/><w:bidi/></w:sectPr>'
    : '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720" w:header="450" w:footer="450"/><w:bidi/></w:sectPr>';

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

  const documentRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="${escapeXml(fontFamily)}" w:hAnsi="${escapeXml(fontFamily)}" w:cs="${escapeXml(fontFamily)}"/>
        <w:sz w:val="22"/>
        <w:szCs w:val="22"/>
        <w:rtl/>
      </w:rPr>
    </w:rPrDefault>
    <w:pPrDefault>
      <w:pPr>
        <w:bidi/>
        <w:jc w:val="right"/>
      </w:pPr>
    </w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:pPr><w:bidi/></w:pPr>
    <w:rPr><w:rtl/></w:rPr>
  </w:style>
</w:styles>`;

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>${ensuredBodyXml}${sectPr}</w:body>
</w:document>`;

  return buildZipArchive([
    { name: '[Content_Types].xml', data: textEncoder.encode(contentTypesXml) },
    { name: '_rels/.rels', data: textEncoder.encode(rootRelsXml) },
    { name: 'word/_rels/document.xml.rels', data: textEncoder.encode(documentRelsXml) },
    { name: 'word/styles.xml', data: textEncoder.encode(stylesXml) },
    { name: 'word/document.xml', data: textEncoder.encode(documentXml) },
  ]);
}

export function createDocxBlobFromHtml(html: string, options: DocxBuildOptions = {}): Blob {
  const bytes = generateDocxBytesFromHtml(html, options);
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  return new Blob([buffer], { type: DOCX_MIME_TYPE });
}

export function normalizeDocxFilename(baseName: string, fallback = 'document'): string {
  const trimmed = String(baseName || fallback).trim() || fallback;
  const withoutLegacyExt = trimmed.replace(/\.(docx?|html?)$/i, '');
  const sanitized = withoutLegacyExt.replace(/[/\\?%*:|"<>]/g, '_');
  return `${sanitized || fallback}.docx`;
}

/**
 * Triggers browser download of a genuine OOXML `.docx` document generated from HTML markup.
 */
export function downloadHtmlAsDocx(
  html: string,
  baseFilename: string,
  options: DocxBuildOptions = {}
): void {
  const blob = createDocxBlobFromHtml(html, options);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = normalizeDocxFilename(baseFilename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
