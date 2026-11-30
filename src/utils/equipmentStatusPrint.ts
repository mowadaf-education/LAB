import { Equipment, EquipmentStatus, getEquipmentStatusLabel } from '../types/equipment';

export interface EquipmentStatusPrintMeta {
  status: EquipmentStatus;
  statusLabel: string;
  menuLabel: string;
  titleAr: string;
  titleFr: string;
  headerDocLabel: string;
  filterSummary: string;
  dotClass: string;
}

export const EQUIPMENT_STATUS_PRINT_META: readonly EquipmentStatusPrintMeta[] = [
  {
    status: 'functional',
    statusLabel: getEquipmentStatusLabel('functional'),
    menuLabel: 'قائمة الوسائل السليمة والجاهزة',
    titleAr: 'قائمة خاصة بالوسائل التعليمية السليمة والجاهزة',
    titleFr: 'LISTE SPÉCIALE DU MATÉRIEL DIDACTIQUE EN BON ÉTAT',
    headerDocLabel: 'قائمة خاصة — العتاد السليم',
    filterSummary: 'قائمة خاصة حسب الحالة: سليم وجاهز للاستعمال',
    dotClass: 'bg-emerald-500',
  },
  {
    status: 'maintenance',
    statusLabel: getEquipmentStatusLabel('maintenance'),
    menuLabel: 'قائمة الوسائل قيد الصيانة',
    titleAr: 'قائمة خاصة بالوسائل التعليمية قيد الصيانة والإصلاح',
    titleFr: 'LISTE SPÉCIALE DU MATÉRIEL EN COURS DE MAINTENANCE',
    headerDocLabel: 'قائمة خاصة — العتاد قيد الصيانة',
    filterSummary: 'قائمة خاصة حسب الحالة: قيد الصيانة',
    dotClass: 'bg-amber-500',
  },
  {
    status: 'needs_inspection',
    statusLabel: getEquipmentStatusLabel('needs_inspection'),
    menuLabel: 'قائمة الوسائل المحتاجة للفحص',
    titleAr: 'قائمة خاصة بالوسائل المحتاجة للفحص والمعاينة التقنية',
    titleFr: 'LISTE SPÉCIALE DU MATÉRIEL NÉCESSITANT UNE VÉRIFICATION TECHNIQUE',
    headerDocLabel: 'قائمة خاصة — يحتاج فحصاً تقنياً',
    filterSummary: 'قائمة خاصة حسب الحالة: يحتاج فحصاً ومعاينة',
    dotClass: 'bg-sky-500',
  },
  {
    status: 'reserved',
    statusLabel: getEquipmentStatusLabel('reserved'),
    menuLabel: 'قائمة الوسائل المحجوزة / قيد الاستخدام',
    titleAr: 'قائمة خاصة بالوسائل المحجوزة وقيد الاستخدام البيداغوجي',
    titleFr: 'LISTE SPÉCIALE DU MATÉRIEL RÉSERVÉ / EN COURS D’UTILISATION',
    headerDocLabel: 'قائمة خاصة — محجوز / قيد الاستخدام',
    filterSummary: 'قائمة خاصة حسب الحالة: محجوز / قيد الاستخدام',
    dotClass: 'bg-indigo-500',
  },
  {
    status: 'in_storage',
    statusLabel: getEquipmentStatusLabel('in_storage'),
    menuLabel: 'قائمة الوسائل المحفوظة في المخزن',
    titleAr: 'قائمة خاصة بالوسائل المحفوظة في المخزن والاحتياط',
    titleFr: 'LISTE SPÉCIALE DU MATÉRIEL EN STOCK DE RÉSERVE',
    headerDocLabel: 'قائمة خاصة — محفوظ في المخزن',
    filterSummary: 'قائمة خاصة حسب الحالة: محفوظ في المخزن',
    dotClass: 'bg-slate-500',
  },
  {
    status: 'broken',
    statusLabel: getEquipmentStatusLabel('broken'),
    menuLabel: 'قائمة العتاد التالف / المقترح للإسقاط',
    titleAr: 'قائمة خاصة بالوسائل التالفة والمقترحة للإسقاط',
    titleFr: 'LISTE SPÉCIALE DU MATÉRIEL ENDOMMAGÉ / PROPOSÉ À LA RÉFORME',
    headerDocLabel: 'قائمة خاصة — تالف / مقترح للإسقاط',
    filterSummary: 'قائمة خاصة حسب الحالة: تالف / مقترح للإسقاط',
    dotClass: 'bg-rose-500',
  },
  {
    status: 'missing',
    statusLabel: getEquipmentStatusLabel('missing'),
    menuLabel: 'قائمة الوسائل المفقودة',
    titleAr: 'قائمة خاصة بالوسائل التعليمية المفقودة',
    titleFr: 'LISTE SPÉCIALE DU MATÉRIEL MANQUANT / PORTÉ DISPARU',
    headerDocLabel: 'قائمة خاصة — مفقود من الجرد',
    filterSummary: 'قائمة خاصة حسب الحالة: مفقود',
    dotClass: 'bg-orange-500',
  },
  {
    status: 'written_off',
    statusLabel: getEquipmentStatusLabel('written_off'),
    menuLabel: 'قائمة العتاد المسقط / المخرج',
    titleAr: 'قائمة خاصة بالوسائل المسقطة والمخرجة من الجرد',
    titleFr: 'LISTE SPÉCIALE DU MATÉRIEL RÉFORMÉ ET SORTI D’INVENTAIRE',
    headerDocLabel: 'قائمة خاصة — مسقط / مخرج',
    filterSummary: 'قائمة خاصة حسب الحالة: إسقاط وخروج رسمي',
    dotClass: 'bg-zinc-600',
  },
];

const STATUS_META_MAP = new Map<EquipmentStatus, EquipmentStatusPrintMeta>(
  EQUIPMENT_STATUS_PRINT_META.map((entry) => [entry.status, entry])
);

export function getEquipmentStatusPrintMeta(status: EquipmentStatus): EquipmentStatusPrintMeta {
  return (
    STATUS_META_MAP.get(status) || {
      status,
      statusLabel: getEquipmentStatusLabel(status),
      menuLabel: `قائمة: ${getEquipmentStatusLabel(status)}`,
      titleAr: `قائمة خاصة بالوسائل التعليمية — ${getEquipmentStatusLabel(status)}`,
      titleFr: 'LISTE SPÉCIALE DU MATÉRIEL DIDACTIQUE PAR ÉTAT',
      headerDocLabel: `قائمة خاصة — ${getEquipmentStatusLabel(status)}`,
      filterSummary: `قائمة خاصة حسب الحالة: ${getEquipmentStatusLabel(status)}`,
      dotClass: 'bg-primary',
    }
  );
}

export function filterEquipmentByStatus(
  items: readonly Equipment[],
  status: EquipmentStatus
): Equipment[] {
  return items.filter((item) => item.status === status);
}

export function countEquipmentByStatus(
  items: readonly Equipment[]
): Record<EquipmentStatus, number> {
  const counts: Record<EquipmentStatus, number> = {
    functional: 0,
    maintenance: 0,
    needs_inspection: 0,
    reserved: 0,
    in_storage: 0,
    broken: 0,
    missing: 0,
    written_off: 0,
  };
  for (const item of items) {
    if (item.status && item.status in counts) {
      counts[item.status] += 1;
    }
  }
  return counts;
}
