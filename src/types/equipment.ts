export type EquipmentStatus =
  | 'functional'
  | 'maintenance'
  | 'broken'
  | 'needs_inspection'
  | 'reserved'
  | 'in_storage'
  | 'missing'
  | 'written_off';

export type EquipmentType =
  | 'glassware'
  | 'tech'
  | 'optics'
  | 'measurement'
  | 'biology'
  | 'tools'
  | 'it_exao'
  | 'safety'
  | 'furniture'
  | 'other';

export const EQUIPMENT_STATUS_LABELS: Record<EquipmentStatus, string> = {
  functional: 'سليم',
  maintenance: 'صيانة',
  needs_inspection: 'يحتاج فحص',
  reserved: 'محجوز / قيد الاستخدام',
  in_storage: 'في المخزن',
  broken: 'تالف / مقترح للإسقاط',
  missing: 'مفقود',
  written_off: 'إسقاط',
};

export const EQUIPMENT_STATUS_OPTIONS: Array<{ value: EquipmentStatus; label: string }> = [
  { value: 'functional', label: 'سليم' },
  { value: 'maintenance', label: 'صيانة' },
  { value: 'needs_inspection', label: 'يحتاج فحص' },
  { value: 'reserved', label: 'محجوز / قيد الاستخدام' },
  { value: 'in_storage', label: 'في المخزن' },
  { value: 'broken', label: 'تالف / مقترح للإسقاط' },
  { value: 'missing', label: 'مفقود' },
  { value: 'written_off', label: 'إسقاط' },
];

export const EQUIPMENT_TYPE_LABELS: Record<EquipmentType, string> = {
  glassware: 'زجاجيات مخبرية',
  tech: 'أجهزة تقنية وكهربائية',
  optics: 'أجهزة ومعدات بصرية',
  measurement: 'أجهزة القياس والموازين',
  biology: 'عتاد علوم الطبيعة والتشريح',
  tools: 'أدوات ومستلزمات مخبرية',
  it_exao: 'عتاد ExAO والإعلام الآلي',
  safety: 'تجهيزات الأمن والسلامة',
  furniture: 'أثاث وتجهيزات القاعة',
  other: 'أدوات ووسائل أخرى',
};

export const EQUIPMENT_TYPE_OPTIONS: Array<{ value: EquipmentType; label: string }> = [
  { value: 'glassware', label: EQUIPMENT_TYPE_LABELS.glassware },
  { value: 'tech', label: EQUIPMENT_TYPE_LABELS.tech },
  { value: 'optics', label: EQUIPMENT_TYPE_LABELS.optics },
  { value: 'measurement', label: EQUIPMENT_TYPE_LABELS.measurement },
  { value: 'biology', label: EQUIPMENT_TYPE_LABELS.biology },
  { value: 'tools', label: EQUIPMENT_TYPE_LABELS.tools },
  { value: 'it_exao', label: EQUIPMENT_TYPE_LABELS.it_exao },
  { value: 'safety', label: EQUIPMENT_TYPE_LABELS.safety },
  { value: 'furniture', label: EQUIPMENT_TYPE_LABELS.furniture },
  { value: 'other', label: EQUIPMENT_TYPE_LABELS.other },
];

export const TECHNICAL_EQUIPMENT_TYPES: readonly EquipmentType[] = [
  'tech',
  'optics',
  'measurement',
  'it_exao',
];

export function isTechnicalEquipmentType(type?: string): boolean {
  if (!type) return false;
  return (TECHNICAL_EQUIPMENT_TYPES as readonly string[]).includes(type);
}

export function getEquipmentStatusLabel(status?: string): string {
  if (!status) return EQUIPMENT_STATUS_LABELS.functional;
  return EQUIPMENT_STATUS_LABELS[status as EquipmentStatus] || status;
}

export function getEquipmentTypeLabel(type?: string): string {
  if (!type) return EQUIPMENT_TYPE_LABELS.other;
  return EQUIPMENT_TYPE_LABELS[type as EquipmentType] || type;
}

export interface Equipment {
  id: string;
  name: string;
  type: EquipmentType;
  typeManuallySet?: boolean;
  serialNumber: string;
  status: EquipmentStatus;
  totalQuantity: number;
  availableQuantity: number;
  brokenQuantity: number;
  lastCalibration?: string;
  nextCalibration?: string;
  supplier?: string;
  location?: string;
  notes?: string;
  source?: string;
  price?: string;
  registrationDate?: string;
  exitDate?: string;
  foundationalInventory?: string;
  decennialReview?: string;
  smartNameAr?: string;
  smartDescriptionAr?: string;
  designationFr?: string;
  fichier?: string;
  section?: string;
  imageKeyword?: string;
  imageUrl?: string;
  lastSmartUpdate?: any;
}

export function createEmptyEquipmentDraft(): Partial<Equipment> {
  return {
    name: '',
    smartNameAr: '',
    designationFr: '',
    imageKeyword: '',
    type: 'glassware',
    typeManuallySet: false,
    serialNumber: '',
    status: 'functional',
    totalQuantity: 0,
    availableQuantity: 0,
    brokenQuantity: 0,
    lastCalibration: '',
    nextCalibration: '',
    supplier: '',
    location: '',
    notes: '',
    smartDescriptionAr: '',
    source: '',
    price: '',
    registrationDate: '',
    exitDate: '',
    foundationalInventory: '',
    decennialReview: '',
    imageUrl: '',
  };
}

export function buildEquipmentFormDraft(item: Equipment): Partial<Equipment> {
  const totalQty = Number(item.totalQuantity) || 0;
  const brokenQty = Number(item.brokenQuantity) || 0;
  const availableQty =
    item.availableQuantity !== undefined && item.availableQuantity !== null
      ? Number(item.availableQuantity) || 0
      : Math.max(0, totalQty - brokenQty);

  return {
    name: item.name || '',
    smartNameAr: item.smartNameAr || '',
    designationFr: item.designationFr || '',
    imageKeyword: item.imageKeyword || '',
    type: item.type || 'other',
    typeManuallySet: Boolean(item.typeManuallySet),
    serialNumber: item.serialNumber || '',
    status: item.status || 'functional',
    totalQuantity: totalQty,
    availableQuantity: availableQty,
    brokenQuantity: brokenQty,
    lastCalibration: item.lastCalibration || '',
    nextCalibration: item.nextCalibration || '',
    supplier: item.supplier || '',
    location: item.location || '',
    notes: item.notes || '',
    smartDescriptionAr: item.smartDescriptionAr || '',
    source: item.source || '',
    price: item.price || '',
    registrationDate: item.registrationDate || '',
    exitDate: item.exitDate || '',
    foundationalInventory: item.foundationalInventory || '',
    decennialReview: item.decennialReview || '',
    imageUrl: item.imageUrl || '',
  };
}

export interface MaintenanceLog {
  id: string;
  equipmentId: string;
  previousStatus: string;
  newStatus: string;
  date: any;
  note: string;
}
