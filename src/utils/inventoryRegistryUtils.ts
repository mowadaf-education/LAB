import { Equipment } from '../types/equipment';
import { Chemical } from '../types/chemicals';
import { GlasswareItem } from '../lib/api/glassware';
import { MaintenanceLog } from '../lib/api/maintenance';
import { getPriceNumeric } from './equipmentSort';
import { ROUTES } from '../config/routes';

export interface InventoryCardRecord {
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
}

export type InventoryStatusCategory = 'functional' | 'maintenance' | 'broken';

export function normalizeInventoryStatusCategory(status?: string): InventoryStatusCategory {
  const s = (status || '').trim();
  if (
    s === 'تحتاج صيانة' ||
    s === 'في الإصلاح' ||
    s === 'maintenance' ||
    s === 'needs_inspection' ||
    s === 'صيانة' ||
    s === 'يحتاج فحص'
  ) {
    return 'maintenance';
  }
  if (
    s === 'عاطلة' ||
    s === 'مفقودة' ||
    s === 'broken' ||
    s === 'missing' ||
    s === 'written_off' ||
    s === 'إسقاط' ||
    s === 'تالف / مقترح للإسقاط'
  ) {
    return 'broken';
  }
  return 'functional';
}

export function isInventoryCardIncomplete(item: Pick<InventoryCardRecord, 'foundationalInventory' | 'decennialReview' | 'supplier' | 'location'>): boolean {
  return (
    !item.foundationalInventory?.trim() ||
    !item.decennialReview?.trim() ||
    !item.supplier?.trim() ||
    !item.location?.trim()
  );
}

export function computeInventoryCardStats(items: InventoryCardRecord[]) {
  let good = 0;
  let maintenance = 0;
  let broken = 0;
  let incomplete = 0;
  let totalUnits = 0;
  let totalValue = 0;

  for (const item of items) {
    const cat = normalizeInventoryStatusCategory(item.status);
    if (cat === 'functional') good += 1;
    else if (cat === 'maintenance') maintenance += 1;
    else broken += 1;

    if (isInventoryCardIncomplete(item)) incomplete += 1;
    const qty = Number(item.totalQuantity) || 0;
    totalUnits += qty;
    const p = getPriceNumeric(item.price);
    if (p > 0) totalValue += p * qty;
  }

  const total = items.length;
  const completeCount = Math.max(0, total - incomplete);
  const completionRate = total > 0 ? Math.round((completeCount / total) * 100) : 100;

  return {
    total,
    good,
    maintenance,
    broken,
    incomplete,
    completeCount,
    completionRate,
    totalUnits,
    totalValue,
  };
}

export function extractUniqueFieldOptions(
  items: InventoryCardRecord[],
  field: 'supplier' | 'location'
): string[] {
  const seen = new Set<string>();
  for (const item of items) {
    const val = (item[field] || '').trim();
    if (val) seen.add(val);
  }
  return Array.from(seen).sort((a, b) => a.localeCompare(b, 'ar', { sensitivity: 'base' }));
}

export function escapeCsvCell(value: unknown): string {
  const raw = String(value ?? '').replace(/\r\n/g, ' ').replace(/\n/g, ' ');
  if (raw.includes('"') || raw.includes(',') || raw.includes(';')) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

export function buildInventoryCardsCsv(items: InventoryCardRecord[]): string {
  const headers = [
    'الرقم',
    'رقم الجرد العام',
    'تعيين الشيء',
    'الجرد التأسيسي',
    'المراجعة العشرية',
    'الكمية',
    'سعر الوحدة',
    'المصدر / الممون',
    'الموقع / المقر',
    'الحالة الوظيفية',
    'ملاحظات',
  ];

  const rows = items.map((item, idx) => [
    idx + 1,
    item.serialNumber || '',
    item.name || '',
    item.foundationalInventory || '',
    item.decennialReview || '',
    item.totalQuantity ?? 0,
    item.price || '',
    item.supplier || '',
    item.location || '',
    item.status || '',
    item.notes || '',
  ]);

  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ];

  return `\uFEFF${lines.join('\n')}`;
}

export function buildUnifiedInventoryCsv(params: {
  equipment: Equipment[];
  chemicals: Chemical[];
  glassware: GlasswareItem[];
}): string {
  const headers = ['السجل', 'الرقم / الصيغة', 'التعيين / الاسم', 'الكمية', 'الحالة / الصلاحية', 'الموقع / الرف'];
  const rows: Array<Array<unknown>> = [];

  for (const eq of params.equipment.filter((e) => e.type !== 'glassware')) {
    rows.push([
      'بطاقات الجرد والعتاد',
      eq.serialNumber || '—',
      eq.name || eq.smartNameAr || '—',
      eq.totalQuantity ?? 0,
      eq.status === 'functional' ? 'جيدة' : eq.status === 'maintenance' ? 'تحتاج صيانة' : eq.status === 'broken' ? 'عاطلة' : eq.status,
      eq.location || 'مخبر الوسائل',
    ]);
  }

  for (const ch of params.chemicals) {
    rows.push([
      'المخزن الكيميائي',
      ch.formula || ch.casNumber || '—',
      ch.nameAr || ch.nameEn || '—',
      `${ch.quantity ?? 0} ${ch.unit || ''}`.trim(),
      ch.expiryDate ? `صلاحية: ${ch.expiryDate}` : 'متوفر',
      ch.shelf || 'خزانة الكواشف',
    ]);
  }

  for (const gl of params.glassware) {
    rows.push([
      'مخزن الزجاجيات',
      gl.designationFr || gl.type || '—',
      gl.nameAr || '—',
      `${gl.quantity ?? 0} ${gl.unit || ''}`.trim(),
      gl.status || 'جيدة',
      gl.location || 'خزانة الزجاجيات',
    ]);
  }

  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ];
  return `\uFEFF${lines.join('\n')}`;
}

export interface InventoryDashboardAlert {
  id: string;
  severity: 'error' | 'warning' | 'info';
  title: string;
  detail: string;
  path: string;
  actionLabel: string;
}

export interface InventoryDashboardSummary {
  equipmentCount: number;
  equipmentUnits: number;
  techEquipmentCount: number;
  equipmentAttentionCount: number;
  incompleteCardsCount: number;
  chemicalsCount: number;
  chemicalsLowCount: number;
  chemicalsExpiringCount: number;
  glasswareCount: number;
  glasswareUnits: number;
  glasswareIssuesCount: number;
  activeMaintenanceCount: number;
  moduleMetaByPath: Record<string, string>;
  alerts: InventoryDashboardAlert[];
}

export function computeInventoryDashboardSummary(params: {
  equipment: Equipment[];
  chemicals: Chemical[];
  glassware: GlasswareItem[];
  maintenance: MaintenanceLog[];
  now?: Date;
}): InventoryDashboardSummary {
  const now = params.now || new Date();
  const thirtyDaysLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const nonGlasswareEquipment = params.equipment.filter((e) => e.type !== 'glassware');
  const techEquipmentCount = nonGlasswareEquipment.filter((e) => e.type === 'tech').length;
  const equipmentUnits = nonGlasswareEquipment.reduce((acc, e) => acc + (Number(e.totalQuantity) || 0), 0);

  let equipmentAttentionCount = 0;
  let incompleteCardsCount = 0;

  for (const eq of nonGlasswareEquipment) {
    const cat = normalizeInventoryStatusCategory(eq.status);
    if (cat !== 'functional') equipmentAttentionCount += 1;
    if (
      isInventoryCardIncomplete({
        foundationalInventory: eq.registrationDate || eq.foundationalInventory || '',
        decennialReview: eq.decennialReview || '',
        supplier: eq.source || eq.supplier || '',
        location: eq.location || '',
      })
    ) {
      incompleteCardsCount += 1;
    }
  }

  let chemicalsLowCount = 0;
  let chemicalsExpiringCount = 0;
  for (const ch of params.chemicals) {
    if ((Number(ch.quantity) || 0) <= 0) chemicalsLowCount += 1;
    if (ch.expiryDate) {
      const d = new Date(ch.expiryDate);
      if (!Number.isNaN(d.getTime()) && d <= thirtyDaysLater) {
        chemicalsExpiringCount += 1;
      }
    }
  }

  const glasswareCount = params.glassware.length;
  const glasswareUnits = params.glassware.reduce((acc, g) => acc + (Number(g.quantity) || 0), 0);
  const glasswareIssuesCount = params.glassware.filter(
    (g) => g.status === 'مكسورة' || g.status === 'تحتاج إصلاح' || g.status === 'مفقودة'
  ).length;

  const activeMaintenanceCount = params.maintenance.filter((m) => m.status !== 'completed').length;

  const moduleMetaByPath: Record<string, string> = {
    [ROUTES.CHEMICALS]: `${params.chemicals.length} مادة${chemicalsLowCount + chemicalsExpiringCount > 0 ? ` · ${chemicalsLowCount + chemicalsExpiringCount} تنبيه` : ''}`,
    [ROUTES.GLASSWARE_STORE]: `${glasswareCount} صنف · ${glasswareUnits} قطعة`,
    [ROUTES.EQUIPMENT]: `${nonGlasswareEquipment.length} سجل · ${equipmentUnits} وحدة`,
    [ROUTES.INVENTORY_CARDS]: `${nonGlasswareEquipment.length} بطاقة${incompleteCardsCount > 0 ? ` · ${incompleteCardsCount} ناقصة` : ' · مكتملة'}`,
    [ROUTES.TECH_INVENTORY]: `${techEquipmentCount} جهاز تقني`,
    [ROUTES.CONSUMABLES_SDS]: `${params.chemicals.length} بطاقة أمان`,
    [ROUTES.GLASSWARE_BREAKAGE]: glasswareIssuesCount > 0 ? `${glasswareIssuesCount} صنف مكسور/مفقود` : 'لا توجد كسور مسجلة',
    [ROUTES.MAINTENANCE]: activeMaintenanceCount > 0 ? `${activeMaintenanceCount} تدخل جارٍ` : 'لا توجد أعطال مفتوحة',
    [ROUTES.SCRAPPING]: equipmentAttentionCount > 0 ? `${equipmentAttentionCount} تجهيز للمعاينة` : 'العتاد سليم',
  };

  const alerts: InventoryDashboardAlert[] = [];

  if (incompleteCardsCount > 0) {
    alerts.push({
      id: 'incomplete-cards',
      severity: 'warning',
      title: `${incompleteCardsCount} بطاقة جرد تنقصها بيانات رسمية`,
      detail: 'ينقصها الجرد التأسيسي أو المراجعة العشرية أو الممون أو الموقع.',
      path: ROUTES.INVENTORY_CARDS,
      actionLabel: 'استكمال البطاقات',
    });
  }

  if (equipmentAttentionCount > 0 || activeMaintenanceCount > 0) {
    alerts.push({
      id: 'equipment-maintenance',
      severity: 'error',
      title: `${Math.max(equipmentAttentionCount, activeMaintenanceCount)} تجهيز بحاجة لصيانة أو متابعة`,
      detail: `${equipmentAttentionCount} عتاد غير وظيفي · ${activeMaintenanceCount} طلب صيانة مفتوح.`,
      path: ROUTES.MAINTENANCE,
      actionLabel: 'سجل الصيانة',
    });
  }

  if (chemicalsLowCount + chemicalsExpiringCount > 0) {
    alerts.push({
      id: 'chemicals-watch',
      severity: 'warning',
      title: `${chemicalsLowCount + chemicalsExpiringCount} مادة كيميائية تحتاج مراجعة`,
      detail: `${chemicalsLowCount} نفد مخزونها · ${chemicalsExpiringCount} منتهية أو قريبة الانتهاء.`,
      path: ROUTES.CHEMICALS,
      actionLabel: 'مراجعة الكواشف',
    });
  }

  if (glasswareIssuesCount > 0) {
    alerts.push({
      id: 'glassware-breakage',
      severity: 'info',
      title: `${glasswareIssuesCount} صنف زجاجي مكسور أو مفقود`,
      detail: 'يرجى توثيق المحضر وتحديث رصيد مخزن الزجاجيات.',
      path: ROUTES.GLASSWARE_BREAKAGE,
      actionLabel: 'سجل الكسور',
    });
  }

  return {
    equipmentCount: nonGlasswareEquipment.length,
    equipmentUnits,
    techEquipmentCount,
    equipmentAttentionCount,
    incompleteCardsCount,
    chemicalsCount: params.chemicals.length,
    chemicalsLowCount,
    chemicalsExpiringCount,
    glasswareCount,
    glasswareUnits,
    glasswareIssuesCount,
    activeMaintenanceCount,
    moduleMetaByPath,
    alerts,
  };
}
