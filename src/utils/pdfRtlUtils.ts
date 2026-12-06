export interface RtlAutoTableInput<TStyle = Record<string, unknown>> {
  headers?: Array<string | number | null | undefined>;
  rows: Array<Array<unknown>>;
  columnStyles?: Record<number, TStyle>;
  formatCell?: (cell: unknown) => string;
}

export interface RtlAutoTableOutput<TStyle = Record<string, unknown>> {
  head?: string[][];
  body: string[][];
  columnStyles?: Record<number, TStyle>;
}

const defaultFormatCell = (cell: unknown): string => {
  if (cell === null || cell === undefined) return '—';
  return String(cell).replace(/ناظر\s*الدروس/g, 'الناظر').trim();
};

/**
 * Converts a logical RTL table definition (index 0 = rightmost column)
 * into the physical column order expected by jspdf-autotable (index 0 = leftmost column).
 * Short rows are padded to the full column count before reversing so columns never shift.
 */
export function buildRtlAutoTableData<TStyle = Record<string, unknown>>(
  input: RtlAutoTableInput<TStyle>
): RtlAutoTableOutput<TStyle> {
  const formatCell = input.formatCell ?? defaultFormatCell;
  const hasHeaders = Array.isArray(input.headers) && input.headers.length > 0;

  const maxRowLength = input.rows.reduce(
    (max, row) => (Array.isArray(row) && row.length > max ? row.length : max),
    0
  );
  const columnCount = Math.max(hasHeaders ? input.headers!.length : 0, maxRowLength);

  const head = hasHeaders
    ? [
        Array.from({ length: columnCount }, (_, idx) => {
          const val = input.headers![idx];
          return formatCell(val !== null && val !== undefined ? val : '');
        }).reverse(),
      ]
    : undefined;

  const body = input.rows.map((row) => {
    const safeRow = Array.isArray(row) ? row : [];
    const padded = Array.from({ length: columnCount }, (_, idx) => {
      const val = idx < safeRow.length ? safeRow[idx] : undefined;
      return formatCell(val !== null && val !== undefined ? val : '—');
    });
    return padded.reverse();
  });

  let columnStyles: Record<number, TStyle> | undefined;
  if (input.columnStyles && columnCount > 0) {
    columnStyles = {};
    for (const [key, style] of Object.entries(input.columnStyles)) {
      const logicalIdx = Number(key);
      if (Number.isInteger(logicalIdx) && logicalIdx >= 0 && logicalIdx < columnCount) {
        columnStyles[columnCount - 1 - logicalIdx] = style;
      }
    }
  }

  return {
    ...(head ? { head } : {}),
    body,
    ...(columnStyles ? { columnStyles } : {}),
  };
}

/**
 * Computes the left X coordinate of a box placed from right to left across a page width.
 */
export function getRtlItemLeftX(
  pageWidth: number,
  margin: number,
  index: number,
  itemWidth: number
): number {
  return pageWidth - margin - (index + 1) * itemWidth;
}

/**
 * Computes the center X coordinate of an item placed from right to left across a page width.
 */
export function getRtlItemCenterX(
  pageWidth: number,
  margin: number,
  index: number,
  itemWidth: number
): number {
  return pageWidth - margin - (index + 0.5) * itemWidth;
}
