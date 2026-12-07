import type { GlasswareCatalogTemplate } from '../data/glasswareCatalogData';
import type { GlasswareItem } from '../lib/api/glassware';

export type GlasswareSortField =
  | 'default'
  | 'nameAr'
  | 'designationFr'
  | 'type'
  | 'quantity'
  | 'status'
  | 'location';

export type GlasswareSortDirection = 'asc' | 'desc';

export type GlasswareCatalogSortOption =
  | 'default'
  | 'nameAr_asc'
  | 'nameAr_desc'
  | 'category_asc'
  | 'stock_desc';

const STATUS_RANK: Record<string, number> = {
  جيدة: 0,
  'تحتاج إصلاح': 1,
  مكسورة: 2,
  مفقودة: 3,
};

export function normalizeArabicSortText(value?: string): string {
  return String(value || '')
    .trim()
    .replace(/[\u064B-\u065F]/g, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/\u0629/g, '\u0647')
    .replace(/\u0649/g, '\u064A')
    .toLowerCase();
}

export function compareGlasswareStatus(a?: string, b?: string): number {
  const rankA = a && a in STATUS_RANK ? STATUS_RANK[a] : 99;
  const rankB = b && b in STATUS_RANK ? STATUS_RANK[b] : 99;
  if (rankA !== rankB) return rankA - rankB;
  return normalizeArabicSortText(a).localeCompare(normalizeArabicSortText(b), 'ar');
}

export function sortGlasswareItems<T extends Partial<GlasswareItem>>(
  items: readonly T[],
  sortField: GlasswareSortField,
  sortDirection: GlasswareSortDirection = 'asc'
): T[] {
  if (sortField === 'default') return [...items];

  const dir = sortDirection === 'asc' ? 1 : -1;

  return [...items].sort((a, b) => {
    let cmp: number;

    if (sortField === 'quantity') {
      cmp = (Number(a.quantity) || 0) - (Number(b.quantity) || 0);
    } else if (sortField === 'status') {
      cmp = compareGlasswareStatus(a.status, b.status);
    } else if (sortField === 'designationFr') {
      const frA = String(a.designationFr || '').trim();
      const frB = String(b.designationFr || '').trim();
      if (!frA && !frB) cmp = 0;
      else if (!frA) return 1;
      else if (!frB) return -1;
      else cmp = frA.localeCompare(frB, 'fr', { numeric: true, sensitivity: 'base' });
    } else {
      const valA = normalizeArabicSortText(a[sortField]);
      const valB = normalizeArabicSortText(b[sortField]);
      if (!valA && !valB) cmp = 0;
      else if (!valA) return 1;
      else if (!valB) return -1;
      else cmp = valA.localeCompare(valB, 'ar', { numeric: true });
    }

    if (cmp !== 0) return cmp * dir;

    const tieA = normalizeArabicSortText(a.nameAr);
    const tieB = normalizeArabicSortText(b.nameAr);
    return tieA.localeCompare(tieB, 'ar', { numeric: true });
  });
}

export function sortGlasswareCatalog<T extends GlasswareCatalogTemplate>(
  catalog: readonly T[],
  option: GlasswareCatalogSortOption,
  getStockCount?: (tpl: T) => number
): T[] {
  if (option === 'default') return [...catalog];

  return [...catalog].sort((a, b) => {
    if (option === 'nameAr_asc') {
      return normalizeArabicSortText(a.nameAr).localeCompare(
        normalizeArabicSortText(b.nameAr),
        'ar',
        { numeric: true }
      );
    }
    if (option === 'nameAr_desc') {
      return normalizeArabicSortText(b.nameAr).localeCompare(
        normalizeArabicSortText(a.nameAr),
        'ar',
        { numeric: true }
      );
    }
    if (option === 'category_asc') {
      const catCmp = normalizeArabicSortText(a.categoryAr).localeCompare(
        normalizeArabicSortText(b.categoryAr),
        'ar'
      );
      if (catCmp !== 0) return catCmp;
      return normalizeArabicSortText(a.nameAr).localeCompare(
        normalizeArabicSortText(b.nameAr),
        'ar',
        { numeric: true }
      );
    }
    if (option === 'stock_desc') {
      const countA = getStockCount ? getStockCount(a) : 0;
      const countB = getStockCount ? getStockCount(b) : 0;
      if (countA !== countB) return countB - countA;
      return normalizeArabicSortText(a.nameAr).localeCompare(
        normalizeArabicSortText(b.nameAr),
        'ar',
        { numeric: true }
      );
    }
    return 0;
  });
}
