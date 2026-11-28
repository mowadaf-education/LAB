import type { LabReservation } from '../lib/api/labSchedule';

export interface ParsedTimeRange {
  startMinutes: number;
  endMinutes: number;
}

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

export function normalizeDigits(input: string): string {
  return String(input || '').replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)));
}

export function parseTimeRange(timeStr: string): ParsedTimeRange | null {
  const normalized = normalizeDigits(timeStr).trim();
  const matches = normalized.match(/(\d{1,2})\s*[:hH.]\s*(\d{2})/g);
  if (!matches || matches.length < 2) return null;

  const toMinutes = (token: string): number | null => {
    const m = token.match(/(\d{1,2})\s*[:hH.]\s*(\d{2})/);
    if (!m) return null;
    const h = parseInt(m[1], 10);
    const min = parseInt(m[2], 10);
    if (h < 0 || h > 23 || min < 0 || min > 59) return null;
    return h * 60 + min;
  };

  const startMinutes = toMinutes(matches[0]);
  const endMinutes = toMinutes(matches[1]);
  if (startMinutes === null || endMinutes === null || endMinutes <= startMinutes) return null;
  return { startMinutes, endMinutes };
}

export function doTimeRangesOverlap(a: string, b: string): boolean {
  const rangeA = parseTimeRange(a);
  const rangeB = parseTimeRange(b);
  if (rangeA && rangeB) {
    return rangeA.startMinutes < rangeB.endMinutes && rangeB.startMinutes < rangeA.endMinutes;
  }
  return a.trim() === b.trim();
}

export interface ScheduleConflict {
  kind: 'lab' | 'teacher';
  existing: LabReservation;
  message: string;
}

export function detectScheduleConflict(
  candidate: { day: string; time: string; labName: string; teacher?: string },
  reservations: LabReservation[],
  ignoreId?: string
): ScheduleConflict | null {
  const candidateTeacher = (candidate.teacher || '').trim().toLowerCase();

  for (const existing of reservations) {
    if (ignoreId && existing.id === ignoreId) continue;
    if (existing.status === 'cancelled') continue;
    if (existing.day !== candidate.day) continue;
    if (!doTimeRangesOverlap(existing.time, candidate.time)) continue;

    if (existing.labName === candidate.labName) {
      return {
        kind: 'lab',
        existing,
        message: `تعارض في القاعة: ${candidate.labName} محجوز بالفعل في هذا التوقيت (${existing.time}) للأستاذ ${existing.teacher}.`,
      };
    }

    if (candidateTeacher && existing.teacher.trim().toLowerCase() === candidateTeacher) {
      return {
        kind: 'teacher',
        existing,
        message: `تعارض في جدول الأستاذ: ${existing.teacher} لديه حصة متزامنة في ${existing.labName} (${existing.time}).`,
      };
    }
  }

  return null;
}

export interface MeasuredQuantity {
  value: number;
  baseValue: number;
  family: 'mass' | 'volume' | 'count' | 'unknown';
  unitLabel: string;
}

export function normalizeUnitFamily(rawUnit?: string): { family: MeasuredQuantity['family']; factorToBase: number; label: string } {
  const u = String(rawUnit || '').trim().toLowerCase();
  if (/^(kg|كغ|كيلوغرام)$/.test(u)) return { family: 'mass', factorToBase: 1000, label: 'g' };
  if (/^(g|غ|غم|غرام)$/.test(u)) return { family: 'mass', factorToBase: 1, label: 'g' };
  if (/^(mg|مغ|ملغ)$/.test(u)) return { family: 'mass', factorToBase: 0.001, label: 'g' };

  if (/^(l|ل|لتر|litre)$/.test(u)) return { family: 'volume', factorToBase: 1000, label: 'ml' };
  if (/^(ml|مل|مليلتر|cc|سم3)$/.test(u)) return { family: 'volume', factorToBase: 1, label: 'ml' };
  if (/^(cl|سل)$/.test(u)) return { family: 'volume', factorToBase: 10, label: 'ml' };

  if (/^(قطعة|علبة|قارورة|pcs|unit|bottle)$/.test(u)) return { family: 'count', factorToBase: 1, label: u };
  return { family: 'unknown', factorToBase: 1, label: u };
}

export function parseMeasuredQuantity(raw: string | number | undefined, fallbackUnit?: string): MeasuredQuantity | null {
  if (typeof raw === 'number') {
    if (Number.isNaN(raw) || raw <= 0) return null;
    const unitInfo = normalizeUnitFamily(fallbackUnit);
    return { value: raw, baseValue: raw * unitInfo.factorToBase, family: unitInfo.family, unitLabel: unitInfo.label };
  }

  const normalized = normalizeDigits(String(raw || '')).replace(/,/g, '.').trim();
  const numMatch = normalized.match(/(\d+(?:\.\d+)?)/);
  if (!numMatch) return null;

  const value = parseFloat(numMatch[1]);
  if (Number.isNaN(value) || value <= 0) return null;

  const afterNum = normalized.slice((numMatch.index || 0) + numMatch[0].length).trim().split(/\s+/)[0] || fallbackUnit || '';
  const unitInfo = normalizeUnitFamily(afterNum);
  return {
    value,
    baseValue: value * unitInfo.factorToBase,
    family: unitInfo.family,
    unitLabel: unitInfo.label || afterNum,
  };
}

export interface ActivityReadinessItemCheck {
  kind: 'equipment' | 'chemical';
  name: string;
  matchedCatalogId?: string;
  status: 'ok' | 'warning' | 'missing' | 'shortage' | 'expired';
  requestedLabel: string;
  availableLabel: string;
  shortageAmount?: number;
  shortageUnit?: string;
  deductQtyInStockUnit?: number;
  message: string;
}

export interface ActivityReadinessReport {
  status: 'ready' | 'warning' | 'blocked';
  readinessPercent: number;
  checks: ActivityReadinessItemCheck[];
  shortages: Array<{ name: string; quantity: number; unit: string; reason: string }>;
  stockDeductions: Array<{ chemicalId: string; name: string; currentQty: number; nextQty: number; unit: string }>;
}

export function evaluateActivityReadiness(
  equipItems: Array<{ name: string; quantity: number }>,
  chemItems: Array<{ name: string; quantity: string; formula?: string }>,
  equipmentCatalog: Array<{ id: string; name: string; availableQuantity?: number; totalQuantity?: number; status?: string }>,
  chemicalsCatalog: Array<{
    id: string;
    name?: string;
    nameAr?: string;
    nameEn?: string;
    formula?: string;
    quantity?: number;
    unit?: string;
    expiryDate?: string;
    hazardClass?: string;
  }>,
  todayIso: string = new Date().toISOString().split('T')[0]
): ActivityReadinessReport {
  const checks: ActivityReadinessItemCheck[] = [];
  const shortages: ActivityReadinessReport['shortages'] = [];
  const stockDeductions: ActivityReadinessReport['stockDeductions'] = [];

  for (const item of equipItems) {
    const cleanName = (item.name || '').trim();
    if (!cleanName) continue;
    const reqQty = Math.max(1, Number(item.quantity) || 1);
    const match = equipmentCatalog.find((e) => (e.name || '').trim().toLowerCase() === cleanName.toLowerCase());

    if (!match) {
      checks.push({
        kind: 'equipment',
        name: cleanName,
        status: 'missing',
        requestedLabel: `${reqQty}`,
        availableLabel: 'غير مسجل',
        message: 'الوسيلة غير مسجلة في سجل العتاد.',
      });
      shortages.push({ name: cleanName, quantity: reqQty, unit: 'قطعة', reason: 'غير متوفرة في الجرد' });
      continue;
    }

    const avail = match.availableQuantity !== undefined ? Number(match.availableQuantity) : Number(match.totalQuantity || 0);
    if (match.status === 'broken' || match.status === 'maintenance') {
      checks.push({
        kind: 'equipment',
        name: cleanName,
        matchedCatalogId: match.id,
        status: 'warning',
        requestedLabel: `${reqQty}`,
        availableLabel: `${avail}`,
        message: match.status === 'broken' ? 'مسجل كجهاز معطل.' : 'الجهاز قيد الصيانة حالياً.',
      });
    } else if (avail < reqQty) {
      const diff = reqQty - avail;
      checks.push({
        kind: 'equipment',
        name: cleanName,
        matchedCatalogId: match.id,
        status: 'shortage',
        requestedLabel: `${reqQty}`,
        availableLabel: `${avail}`,
        shortageAmount: diff,
        shortageUnit: 'قطعة',
        message: `المتوفر (${avail}) أقل من الكمية المطلوبة (${reqQty}).`,
      });
      shortages.push({ name: cleanName, quantity: diff, unit: 'قطعة', reason: 'عجز في العتاد المخبري' });
    } else {
      checks.push({
        kind: 'equipment',
        name: cleanName,
        matchedCatalogId: match.id,
        status: 'ok',
        requestedLabel: `${reqQty}`,
        availableLabel: `${avail}`,
        message: 'متوفر وجاهز للاستعمال.',
      });
    }
  }

  for (const item of chemItems) {
    const cleanName = (item.name || '').trim();
    if (!cleanName) continue;

    const match = chemicalsCatalog.find(
      (c) =>
        (c.nameAr && c.nameAr.trim().toLowerCase() === cleanName.toLowerCase()) ||
        (c.nameEn && c.nameEn.trim().toLowerCase() === cleanName.toLowerCase()) ||
        (c.name && c.name.trim().toLowerCase() === cleanName.toLowerCase())
    );

    if (!match) {
      checks.push({
        kind: 'chemical',
        name: cleanName,
        status: 'missing',
        requestedLabel: item.quantity || 'غير محدد',
        availableLabel: 'غير مسجل',
        message: 'الكاشف غير مسجل في مخزن الكيماويات.',
      });
      shortages.push({ name: cleanName, quantity: 1, unit: 'وحدة', reason: 'كاشف مفقود من الجرد' });
      continue;
    }

    const stockQty = Number(match.quantity || 0);
    const stockUnit = match.unit || 'g';
    const isExpired = Boolean(match.expiryDate && match.expiryDate < todayIso);

    if (isExpired) {
      checks.push({
        kind: 'chemical',
        name: cleanName,
        matchedCatalogId: match.id,
        status: 'expired',
        requestedLabel: item.quantity || 'غير محدد',
        availableLabel: `${stockQty} ${stockUnit}`,
        message: `انتهت صلاحية الكاشف بتاريخ ${match.expiryDate}.`,
      });
      shortages.push({ name: cleanName, quantity: 1, unit: stockUnit, reason: `منتهي الصلاحية (${match.expiryDate})` });
      continue;
    }

    const parsedReq = parseMeasuredQuantity(item.quantity, stockUnit);
    const stockUnitInfo = normalizeUnitFamily(stockUnit);

    if (!parsedReq) {
      checks.push({
        kind: 'chemical',
        name: cleanName,
        matchedCatalogId: match.id,
        status: stockQty > 0 ? 'warning' : 'shortage',
        requestedLabel: item.quantity || 'غير محددة',
        availableLabel: `${stockQty} ${stockUnit}`,
        message: stockQty > 0 ? 'حدد كمية رقمية لتفعيل الصرف التلقائي من المخزون.' : 'الرصيد المخزني منعدم (0).',
      });
      if (stockQty <= 0) {
        shortages.push({ name: cleanName, quantity: 1, unit: stockUnit, reason: 'نفاد الكمية من المخزن' });
      }
      continue;
    }

    // Compare using compatible unit families or raw numeric when same/unknown
    const compatibleFamily =
      parsedReq.family === stockUnitInfo.family || parsedReq.family === 'unknown' || stockUnitInfo.family === 'unknown';

    if (!compatibleFamily) {
      checks.push({
        kind: 'chemical',
        name: cleanName,
        matchedCatalogId: match.id,
        status: 'warning',
        requestedLabel: item.quantity,
        availableLabel: `${stockQty} ${stockUnit}`,
        message: `اختلاف وحدة القياس بين الطلب (${parsedReq.unitLabel}) والمخزون (${stockUnit}).`,
      });
      continue;
    }

    const stockBase = stockQty * stockUnitInfo.factorToBase;
    const reqInStockUnit = parsedReq.baseValue / stockUnitInfo.factorToBase;

    if (stockBase < parsedReq.baseValue) {
      const shortageInStockUnit = Math.max(0.01, Number((reqInStockUnit - stockQty).toFixed(2)));
      checks.push({
        kind: 'chemical',
        name: cleanName,
        matchedCatalogId: match.id,
        status: 'shortage',
        requestedLabel: item.quantity,
        availableLabel: `${stockQty} ${stockUnit}`,
        shortageAmount: shortageInStockUnit,
        shortageUnit: stockUnit,
        message: `نقص في المخزون: المطلوب يعادل ${Number(reqInStockUnit.toFixed(2))} ${stockUnit} والمتوفر ${stockQty} ${stockUnit}.`,
      });
      shortages.push({ name: cleanName, quantity: shortageInStockUnit, unit: stockUnit, reason: 'نقص في الكمية المتوفرة' });
    } else {
      const nextQty = Math.max(0, Number((stockQty - reqInStockUnit).toFixed(3)));
      checks.push({
        kind: 'chemical',
        name: cleanName,
        matchedCatalogId: match.id,
        status: match.hazardClass === 'danger' ? 'warning' : 'ok',
        requestedLabel: item.quantity,
        availableLabel: `${stockQty} ${stockUnit}`,
        deductQtyInStockUnit: reqInStockUnit,
        message: match.hazardClass === 'danger' ? 'متوفر (مادة مصنفة خطرة — يرجى ارتداء معدات الوقاية).' : 'متوفر وجاهز للصرف.',
      });
      stockDeductions.push({
        chemicalId: match.id,
        name: cleanName,
        currentQty: stockQty,
        nextQty,
        unit: stockUnit,
      });
    }
  }

  const total = checks.length;
  const readyCount = checks.filter((c) => c.status === 'ok' || c.status === 'warning').length;
  const hasBlocked = checks.some((c) => c.status === 'shortage' || c.status === 'expired' || c.status === 'missing');
  const hasWarning = checks.some((c) => c.status === 'warning');

  return {
    status: hasBlocked ? 'blocked' : hasWarning ? 'warning' : 'ready',
    readinessPercent: total === 0 ? 100 : Math.round((readyCount / total) * 100),
    checks,
    shortages,
    stockDeductions,
  };
}
