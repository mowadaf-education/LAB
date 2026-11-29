import type { Equipment } from '../types/equipment';

export const getPriceNumeric = (val: any): number => {
  if (val === undefined || val === null) return -1;
  if (typeof val === 'number') return Number.isNaN(val) ? -1 : val;
  const str = String(val)
    .replace(/,(?=\d{3}(?:\D|$))/g, '')
    .replace(/,/g, '.');
  const cleaned = str.replace(/[^\d.]/g, '');
  if (!cleaned) return -1;
  const parsed = parseFloat(cleaned);
  return Number.isNaN(parsed) ? -1 : parsed;
};

export const getDateNumeric = (val: any): number => {
  if (!val) return -1;
  if (val instanceof Date) {
    const t = val.getTime();
    return Number.isNaN(t) ? -1 : t;
  }
  const str = String(val).trim();
  if (!str || str === '---' || str === '-' || str === 'لا شيء' || str === 'لا يوجد') return -1;

  const dmyMatch = str.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/);
  if (dmyMatch) {
    const day = parseInt(dmyMatch[1], 10);
    const month = parseInt(dmyMatch[2], 10) - 1;
    let year = parseInt(dmyMatch[3], 10);
    if (year < 100) year += 2000;
    const d = new Date(year, month, day);
    return Number.isNaN(d.getTime()) ? -1 : d.getTime();
  }

  const ymdMatch = str.match(/^(\d{4})[\/.-](\d{1,2})[\/.-](\d{1,2})$/);
  if (ymdMatch) {
    const d = new Date(parseInt(ymdMatch[1], 10), parseInt(ymdMatch[2], 10) - 1, parseInt(ymdMatch[3], 10));
    return Number.isNaN(d.getTime()) ? -1 : d.getTime();
  }

  const parsed = Date.parse(str);
  return Number.isNaN(parsed) ? -1 : parsed;
};

export const getSerialNumeric = (val: any): number => {
  if (val === undefined || val === null) return 99999999;
  if (typeof val === 'number') return val;
  const str = String(val).trim();
  const digits = str.replace(/\D/g, '');
  if (!digits) return 99999999;
  const num = parseInt(digits, 10);
  return Number.isNaN(num) ? 99999999 : num;
};

export const normalizeArabicForSort = (str: any): string => {
  return String(str || '')
    .trim()
    .replace(/[\u064B-\u065F]/g, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/\u0629/g, '\u0647')
    .replace(/\u0649/g, '\u064A')
    .toLowerCase();
};

export function sortEquipmentItems<T extends Partial<Equipment>>(
  items: T[],
  sortField: keyof Equipment | 'none',
  sortDirection: 'asc' | 'desc'
): T[] {
  if (sortField === 'none') return [...items];

  const dir = sortDirection === 'asc' ? 1 : -1;
  return [...items].sort((a, b) => {
    if (sortField === 'serialNumber') {
      const nA = getSerialNumeric(a.serialNumber);
      const nB = getSerialNumeric(b.serialNumber);
      if (nA !== nB) return (nA - nB) * dir;
      return String(a.serialNumber || '').localeCompare(String(b.serialNumber || ''), 'ar') * dir;
    }

    if (sortField === 'price') {
      const pA = getPriceNumeric(a.price);
      const pB = getPriceNumeric(b.price);
      if (pA < 0 && pB < 0) return 0;
      if (pA < 0) return 1;
      if (pB < 0) return -1;
      return (pA - pB) * dir;
    }

    if (sortField === 'registrationDate' || sortField === 'exitDate') {
      const dA = getDateNumeric(a[sortField]);
      const dB = getDateNumeric(b[sortField]);
      if (dA < 0 && dB < 0) return 0;
      if (dA < 0) return 1;
      if (dB < 0) return -1;
      return (dA - dB) * dir;
    }

    if (sortField === 'totalQuantity' || sortField === 'availableQuantity' || sortField === 'brokenQuantity') {
      return ((Number(a[sortField]) || 0) - (Number(b[sortField]) || 0)) * dir;
    }

    const sA = normalizeArabicForSort(a[sortField]);
    const sB = normalizeArabicForSort(b[sortField]);
    return sA.localeCompare(sB, 'ar') * dir;
  });
}

export function formatEquipmentPriceDzd(val: unknown): string {
  const raw = String(val ?? '').trim();
  if (!raw || raw === '-' || raw === '---') return '-';
  if (/(?:دج|د\.ج|da|dzd)/i.test(raw)) return raw;
  return `${raw} د.ج`;
}

export function escapeEquipmentHtml(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatMaintenanceTimestamp(val: unknown): string {
  if (!val) return 'غير محدد';
  if (val instanceof Date) {
    return Number.isNaN(val.getTime()) ? 'غير محدد' : val.toLocaleString('ar-DZ');
  }
  if (typeof val === 'object') {
    const obj = val as { toDate?: () => Date; seconds?: number };
    if (typeof obj.toDate === 'function') {
      const d = obj.toDate();
      return d instanceof Date && !Number.isNaN(d.getTime()) ? d.toLocaleString('ar-DZ') : 'غير محدد';
    }
    if (typeof obj.seconds === 'number') {
      return new Date(obj.seconds * 1000).toLocaleString('ar-DZ');
    }
  }
  if (typeof val === 'string' || typeof val === 'number') {
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? String(val) : d.toLocaleString('ar-DZ');
  }
  return 'غير محدد';
}
