import * as XLSX from 'xlsx';
import { resolveActiveLabRank } from '../lib/utils';
import { classifyEquipmentType } from './equipmentCategory';
import { getEquipmentTypeLabel } from '../types/equipment';

export type BackupCategory = 'inventory' | 'pedagogy' | 'finance' | 'system';

export interface BackupCollectionMeta {
  id: string;
  label: string;
  sheetName: string; // Strictly <= 31 chars, no \ / ? * [ ] :
  category: BackupCategory;
  description: string;
  coreModule?: boolean;
  annualResetTarget?: boolean;
  scope?: 'school' | 'user_top' | 'singleton' | 'local';
}

export const BACKUP_COLLECTIONS: BackupCollectionMeta[] = [
  {
    id: 'equipment',
    label: 'سجل الوسائل التعليمية',
    sheetName: 'العتاد_والتجهيزات',
    category: 'inventory',
    description: 'سجل الوسائل التعليمية والأجهزة والزجاجيات والكميات والمواقع',
    coreModule: true,
    annualResetTarget: false,
    scope: 'school',
  },
  {
    id: 'glassware_inventory',
    label: 'مخزن الزجاجيات',
    sheetName: 'مخزن_الزجاجيات',
    category: 'inventory',
    description: 'بطاقات الزجاجيات المخبرية والمقاسات والحالة والمواقع',
    coreModule: true,
    annualResetTarget: false,
    scope: 'school',
  },
  {
    id: 'glassware_models',
    label: 'نماذج الزجاجيات المخصصة',
    sheetName: 'نماذج_الزجاجيات',
    category: 'inventory',
    description: 'دليل نماذج الزجاجيات المضافة يدوياً وبالذكاء الاصطناعي',
    coreModule: false,
    annualResetTarget: false,
    scope: 'school',
  },
  {
    id: 'chemicals',
    label: 'المواد والمحاليل الكيميائية',
    sheetName: 'المواد_الكيميائية',
    category: 'inventory',
    description: 'بطاقات المواد الكيميائية والتراكيز والصلاحية والأخطار',
    coreModule: true,
    annualResetTarget: false,
    scope: 'school',
  },
  {
    id: 'teachers',
    label: 'الأساتذة والمؤطرون',
    sheetName: 'الأساتذة',
    category: 'pedagogy',
    description: 'قائمة أساتذة المادة والأقسام المسندة والرتب',
    coreModule: true,
    annualResetTarget: false,
    scope: 'school',
  },
  {
    id: 'maintenance',
    label: 'سجل الصيانة والإصلاح',
    sheetName: 'سجل_الصيانة',
    category: 'inventory',
    description: 'سجلات الأعطاب وعمليات صيانة الأجهزة والمعدات',
    coreModule: false,
    annualResetTarget: true,
    scope: 'school',
  },
  {
    id: 'daily_reports',
    label: 'التقارير اليومية للمخبر',
    sheetName: 'التقارير_اليومية',
    category: 'pedagogy',
    description: 'دفاتر التقارير اليومية وتأشيرات الناظر والمدير',
    coreModule: true,
    annualResetTarget: true,
    scope: 'school',
  },
  {
    id: 'experiment_logs',
    label: 'سجل التجارب المخبرية',
    sheetName: 'سجل_التجارب',
    category: 'pedagogy',
    description: 'التجارب المنجزة والمواد والأدوات المستهلكة فيها',
    coreModule: true,
    annualResetTarget: true,
    scope: 'school',
  },
  {
    id: 'lab_sessions',
    label: 'حصص الأعمال التطبيقية',
    sheetName: 'حصص_المخبر',
    category: 'pedagogy',
    description: 'بطاقات متابعة الحصص المخبرية والتجارب المجدولة',
    coreModule: false,
    annualResetTarget: true,
    scope: 'school',
  },
  {
    id: 'lab_usage_logs',
    label: 'دفتر الاستهلاك المخبري',
    sheetName: 'سجل_الاستهلاك',
    category: 'pedagogy',
    description: 'دفتر الاستهلاك الوزاري للمواد والأدوات خلال الحصص',
    coreModule: false,
    annualResetTarget: true,
    scope: 'school',
  },
  {
    id: 'activity_requests',
    label: 'طلبات تحضير الأعمال التطبيقية',
    sheetName: 'طلبات_الأنشطة',
    category: 'pedagogy',
    description: 'طلبات الأساتذة لتحضير الحصص والتجارب التطبيقية',
    coreModule: true,
    annualResetTarget: true,
    scope: 'school',
  },
  {
    id: 'loan_requests',
    label: 'طلبات إعارة العتاد',
    sheetName: 'طلبات_الإعارة',
    category: 'pedagogy',
    description: 'متابعة استعارة وإرجاع الأجهزة المخبرية',
    coreModule: false,
    annualResetTarget: true,
    scope: 'school',
  },
  {
    id: 'safety_equipment',
    label: 'معدات الأمن والسلامة',
    sheetName: 'معدات_السلامة',
    category: 'inventory',
    description: 'طفايات الحريق، علب الإسعافات، دوش الطوارئ وتجهيزات الحماية',
    coreModule: true,
    annualResetTarget: false,
    scope: 'school',
  },
  {
    id: 'safety_incidents',
    label: 'حوادث الأمان وتقارير الإتلاف',
    sheetName: 'حوادث_الأمان_والإتلاف',
    category: 'inventory',
    description: 'سجل الكسر والإتلاف وحوادث السلامة المخبرية',
    coreModule: true,
    annualResetTarget: true,
    scope: 'school',
  },
  {
    id: 'incident_logs',
    label: 'سجلات الأعطاب التكميلية',
    sheetName: 'سجلات_الأعطاب',
    category: 'inventory',
    description: 'سجلات الحوادث والأعطاب المسجلة تاريخياً',
    coreModule: false,
    annualResetTarget: true,
    scope: 'school',
  },
  {
    id: 'reports',
    label: 'التقارير الدورية والأرشيف',
    sheetName: 'التقارير_الدورية',
    category: 'pedagogy',
    description: 'التقارير الدورية الفصلية والسنوية المحفوظة',
    coreModule: false,
    annualResetTarget: true,
    scope: 'school',
  },
  {
    id: 'purchase_orders',
    label: 'سندات الطلب والمقتنيات',
    sheetName: 'سندات_الطلب',
    category: 'finance',
    description: 'طلبيات الشراء والفواتير المرتبطة بالمخبر',
    coreModule: false,
    annualResetTarget: false,
    scope: 'school',
  },
  {
    id: 'budget_purchases',
    label: 'نفقات الميزانية المخبرية',
    sheetName: 'مشتريات_الميزانية',
    category: 'finance',
    description: 'اعتمادات الميزانية والمقتنيات المصادق عليها',
    coreModule: false,
    annualResetTarget: false,
    scope: 'school',
  },
  {
    id: 'budget_config',
    label: 'إعدادات الميزانية',
    sheetName: 'إعدادات_الميزانية',
    category: 'finance',
    description: 'توزيع الاعتمادات المالية للمخبر',
    coreModule: false,
    annualResetTarget: false,
    scope: 'school',
  },
  {
    id: 'suppliers',
    label: 'دليل الموردين',
    sheetName: 'الموردون',
    category: 'finance',
    description: 'بيانات الموردين والشركات المعتمدة للتوريد',
    coreModule: false,
    annualResetTarget: false,
    scope: 'school',
  },
  {
    id: 'equipment_scrapping',
    label: 'محاضر إسقاط التجهيزات',
    sheetName: 'إسقاط_التجهيزات',
    category: 'finance',
    description: 'قوائم العتاد المقترح للإسقاط من الجرد',
    coreModule: false,
    annualResetTarget: false,
    scope: 'school',
  },
  {
    id: 'student_classes',
    label: 'الأقسام والمستويات',
    sheetName: 'الأقسام_والمستويات',
    category: 'pedagogy',
    description: 'الأقسام التربوية المسندة وتعداد التلاميذ',
    coreModule: false,
    annualResetTarget: true,
    scope: 'school',
  },
  {
    id: 'student_groups',
    label: 'الأفواج التربوية',
    sheetName: 'الأفواج_التربوية',
    category: 'pedagogy',
    description: 'الأفواج المخبرية المسجلة',
    coreModule: false,
    annualResetTarget: true,
    scope: 'school',
  },
  {
    id: 'lab_schedule',
    label: 'جدولة القاعات المخبرية',
    sheetName: 'جدول_القاعات',
    category: 'pedagogy',
    description: 'برمجة القاعات والتجارب الأسبوعية',
    coreModule: false,
    annualResetTarget: true,
    scope: 'school',
  },
  {
    id: 'timetable',
    label: 'استعمال الزمن المخبري',
    sheetName: 'استعمال_الزمن',
    category: 'pedagogy',
    description: 'توزيع الحصص الأسبوعية للمخبر',
    coreModule: false,
    annualResetTarget: true,
    scope: 'school',
  },
  {
    id: 'legislation',
    label: 'التشريع والوثائق التنظيمية',
    sheetName: 'التشريع_المدرسي',
    category: 'system',
    description: 'المناشير والقرارات الوزارية الخاصة بالمؤسسة',
    coreModule: false,
    annualResetTarget: false,
    scope: 'school',
  },
  {
    id: 'user_documents',
    label: 'مكتبة الوثائق والملفات',
    sheetName: 'مكتبة_الوثائق',
    category: 'system',
    description: 'الوثائق المرفوعة والملفات الإدارية للمخبر',
    coreModule: false,
    annualResetTarget: false,
    scope: 'school',
  },
  {
    id: 'chemical_waste',
    label: 'سجل النفايات الكيميائية',
    sheetName: 'النفايات_الكيميائية',
    category: 'inventory',
    description: 'سجل المواد المنتهية الصلاحية وبروتوكولات التحييد والإتلاف',
    coreModule: false,
    annualResetTarget: true,
    scope: 'school',
  },
  {
    id: 'consumables',
    label: 'جرد المستهلكات و SDS',
    sheetName: 'المستهلكات_SDS',
    category: 'inventory',
    description: 'رصيد المستهلكات المخبرية وروابط بطاقات بيانات السلامة',
    coreModule: false,
    annualResetTarget: false,
    scope: 'school',
  },
  {
    id: 'pedagogical_tracking',
    label: 'المتابعة البيداغوجية للمنهاج',
    sheetName: 'المتابعة_البيداغوجية',
    category: 'pedagogy',
    description: 'متابعة التدرج السنوي وحالة تقدم الدروس حسب الأساتذة',
    coreModule: false,
    annualResetTarget: true,
    scope: 'school',
  },
  {
    id: 'logs',
    label: 'سجل النشاط التقني',
    sheetName: 'سجل_النشاط',
    category: 'system',
    description: 'سجلات العمليات والتعديلات في قاعدة المؤسسة',
    coreModule: false,
    annualResetTarget: true,
    scope: 'school',
  },
];

/**
 * Additional top-level Firestore & local settings sections so comprehensive export/import
 * covers every single data layer of the application without exception.
 */
export const EXTRA_PROJECT_SECTIONS: BackupCollectionMeta[] = [
  {
    id: 'user_admin_documents',
    label: 'الوثائق والمراسلات الإدارية',
    sheetName: 'الوثائق_الإدارية',
    category: 'system',
    description: 'المراسلات والتقارير الإدارية المحفوظة في محرر الوثائق',
    scope: 'user_top',
  },
  {
    id: 'support_tickets',
    label: 'تذاكر الدعم الفني',
    sheetName: 'تذاكر_الدعم',
    category: 'system',
    description: 'طلبات الدعم والمساعدة التقنية المسجلة للحساب',
    scope: 'user_top',
  },
  {
    id: 'purchase_requests',
    label: 'طلبات الشراء الإدارية',
    sheetName: 'طلبات_الشراء',
    category: 'finance',
    description: 'طلبات تزويد المخبر المرسلة عبر منصة الدعم',
    scope: 'user_top',
  },
  {
    id: 'stored_blobs',
    label: 'فهرس المرفقات السحابية',
    sheetName: 'المرفقات_السحابية',
    category: 'system',
    description: 'بيانات الملفات المرفوعة بصيغة PDF ومرفقاتها السحابية',
    scope: 'user_top',
  },
  {
    id: 'settings_records',
    label: 'إعدادات المؤسسة والحساب',
    sheetName: 'إعدادات_النظام',
    category: 'system',
    description: 'ملفات الإعدادات السحابية والخريطة التربوية وأوقات الحصص',
    scope: 'singleton',
  },
  {
    id: 'local_preferences',
    label: 'تفضيلات الطباعة والتخزين المحلي',
    sheetName: 'تفضيلات_التخزين_المحلي',
    category: 'system',
    description: 'تفضيلات الطباعة والإعدادات المحلية المحفوظة في المتصفح',
    scope: 'local',
  },
];

export const ALL_PROJECT_SECTIONS: BackupCollectionMeta[] = [
  ...BACKUP_COLLECTIONS,
  ...EXTRA_PROJECT_SECTIONS,
];

export const SUMMARY_SHEET_NAME = 'ملخص_النسخة';
const EXCEL_CELL_CHUNK_LIMIT = 31500;
const CHUNK_COL_REGEX = /^__chunk__(.+)__(\d+)$/;

export function sanitizeSheetName(raw: string): string {
  const cleaned = raw.replace(/[\\/?*[\]:]/g, '_').trim();
  return cleaned.slice(0, 31) || 'Sheet';
}

export function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    if (value instanceof Date || typeof (value as any).toDate === 'function') {
      return value;
    }
    const result: Record<string, any> = {};
    for (const [k, v] of Object.entries(value as Record<string, any>)) {
      if (v !== undefined) {
        result[k] = stripUndefined(v);
      }
    }
    return result as T;
  }
  return value;
}

export function normalizeFirestoreValue(value: any): any {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'object') {
    if (typeof value.toDate === 'function') {
      try {
        return value.toDate().toISOString();
      } catch {
        return '';
      }
    }
    if (typeof value.seconds === 'number' && typeof value.nanoseconds === 'number') {
      try {
        return new Date(value.seconds * 1000).toISOString();
      } catch {
        return '';
      }
    }
    if (Array.isArray(value)) {
      return value.map((v) => normalizeFirestoreValue(v));
    }
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) {
        out[k] = normalizeFirestoreValue(v);
      }
    }
    return out;
  }
  return value;
}

function serializeToCellSegments(value: any): (string | number | boolean)[] {
  const norm = normalizeFirestoreValue(value);
  if (norm === null || norm === undefined) return [''];
  if (typeof norm === 'number' || typeof norm === 'boolean') return [norm];

  let strValue: string;
  if (typeof norm === 'string') {
    strValue = norm;
  } else {
    try {
      strValue = JSON.stringify(norm);
    } catch {
      strValue = String(norm);
    }
  }

  if (strValue.length <= EXCEL_CELL_CHUNK_LIMIT) {
    return [strValue];
  }

  const segments: string[] = [];
  for (let i = 0; i < strValue.length; i += EXCEL_CELL_CHUNK_LIMIT) {
    segments.push(strValue.slice(i, i + EXCEL_CELL_CHUNK_LIMIT));
  }
  return segments;
}

function flattenRowForExcel(item: Record<string, any>): Record<string, any> {
  const { id, ...rest } = item;
  const flat: Record<string, any> = {
    _doc_id: id || '',
  };
  for (const [key, val] of Object.entries(rest)) {
    const segments = serializeToCellSegments(val);
    flat[key] = segments[0] ?? '';
    for (let idx = 1; idx < segments.length; idx++) {
      flat[`__chunk__${key}__${idx}`] = segments[idx];
    }
  }
  return flat;
}

const PRIORITY_COLUMNS = [
  '_doc_id',
  'name',
  'nameAr',
  'nameEn',
  'designationFr',
  'title',
  'formula',
  'casNumber',
  'serialNumber',
  'type',
  'category',
  'subject',
  'status',
  'quantity',
  'totalQuantity',
  'availableQuantity',
  'brokenQuantity',
  'unit',
  'purity',
  'location',
  'shelf',
  'storageLocation',
  'expiryDate',
  'date',
  'teacherName',
  'email',
  'phone',
  'updatedAt',
  'createdAt',
];

function computeOrderedKeys(rows: Record<string, any>[]): string[] {
  const keySet = new Set<string>();
  rows.forEach((row) => {
    Object.keys(row).forEach((k) => keySet.add(k));
  });
  const keys = Array.from(keySet);
  return keys.sort((a, b) => {
    const ia = PRIORITY_COLUMNS.indexOf(a);
    const ib = PRIORITY_COLUMNS.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });
}

function applyColumnWidths(ws: XLSX.WorkSheet, rows: Record<string, any>[], headers: string[]) {
  ws['!cols'] = headers.map((header) => {
    let maxLen = header.length + 4;
    for (let i = 0; i < Math.min(rows.length, 200); i++) {
      const val = rows[i]?.[header];
      const strLen = val === undefined || val === null ? 0 : String(val).length;
      if (strLen > maxLen) maxLen = strLen;
    }
    return { wch: Math.min(Math.max(maxLen + 2, 12), 48) };
  });
  ws['!views'] = [{ rightToLeft: true }];
}

export interface BackupSchoolMetadata {
  schoolId: string;
  schoolName: string;
  directorate: string;
  academicYear: string;
  exportedBy?: string;
}

export interface BuildWorkbookOptions {
  includeEmptySheets?: boolean;
}

export function buildExcelWorkbook(
  dataByCollection: Record<string, Record<string, any>[]>,
  meta: BackupSchoolMetadata,
  collectionsMeta: BackupCollectionMeta[] = ALL_PROJECT_SECTIONS,
  options: BuildWorkbookOptions = {}
): { workbook: XLSX.WorkBook; exportedSheetsCount: number; totalRows: number } {
  const wb = XLSX.utils.book_new();
  const exportedAt = new Date().toISOString();

  let totalRows = 0;
  let exportedSheetsCount = 0;
  const usedSheetNames = new Set<string>([SUMMARY_SHEET_NAME]);
  const summaryRows: Record<string, any>[] = [];

  // Preserve deterministic order from collectionsMeta, plus any dynamic collections present in dataByCollection
  const knownIds = new Set(collectionsMeta.map((c) => c.id));
  const dynamicMetas: BackupCollectionMeta[] = Object.keys(dataByCollection)
    .filter((id) => !knownIds.has(id) && Array.isArray(dataByCollection[id]))
    .map((id) => ({
      id,
      label: id,
      sheetName: sanitizeSheetName(id),
      category: 'system',
      description: `قسم بيانات إضافي (${id})`,
      scope: 'school',
    }));

  const effectiveMetas = [...collectionsMeta, ...dynamicMetas];

  for (const colMeta of effectiveMetas) {
    const items = dataByCollection[colMeta.id] ?? (options.includeEmptySheets ? [] : undefined);
    if (!items) continue;

    totalRows += items.length;
    let sheetName = sanitizeSheetName(colMeta.sheetName);
    let suffix = 2;
    while (usedSheetNames.has(sheetName)) {
      sheetName = sanitizeSheetName(`${colMeta.sheetName.slice(0, 27)}_${suffix++}`);
    }

    const shouldCreateSheet = items.length > 0 || Boolean(options.includeEmptySheets);

    summaryRows.push({
      'القسم': colMeta.label,
      'المعرف التقني': colMeta.id,
      'اسم ورقة العمل': shouldCreateSheet ? sheetName : 'لا توجد سجلات',
      'عدد السجلات': items.length,
      'الفئة':
        colMeta.category === 'inventory'
          ? 'المخزون والعتاد'
          : colMeta.category === 'pedagogy'
          ? 'البيداغوجيا والتجارب'
          : colMeta.category === 'finance'
          ? 'المالية والإدارة'
          : 'النظام والوثائق',
      'الحالة': items.length > 0 ? 'مُصدّر' : shouldCreateSheet ? 'فارغ (قالب)' : 'فارغ',
    });

    if (!shouldCreateSheet) continue;

    usedSheetNames.add(sheetName);
    exportedSheetsCount++;

    const flatRows =
      items.length > 0 ? items.map(flattenRowForExcel) : [{ _doc_id: '' }];

    const headers = computeOrderedKeys(flatRows);
    const ws = XLSX.utils.json_to_sheet(flatRows, { header: headers });
    applyColumnWidths(ws, flatRows, headers);
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
  }

  const metaHeaderRows: any[][] = [
    ['الجمهورية الجزائرية الديمقراطية الشعبية — نظام مخبري للنسخ الاحتياطي الشامل'],
    ['المؤسسة التعليمية', meta.schoolName || 'غير محددة', 'معرف المؤسسة', meta.schoolId],
    ['مديرية التربية', meta.directorate || 'غير محددة', 'السنة الدراسية', meta.academicYear || '2026/2027'],
    ['تاريخ التصدير', exportedAt, 'بواسطة', meta.exportedBy || resolveActiveLabRank()],
    ['إجمالي السجلات', totalRows, 'أوراق البيانات', exportedSheetsCount],
    [],
  ];

  const summarySheet = XLSX.utils.aoa_to_sheet(metaHeaderRows);
  XLSX.utils.sheet_add_json(summarySheet, summaryRows, { origin: 'A7' });
  summarySheet['!cols'] = [
    { wch: 30 },
    { wch: 24 },
    { wch: 26 },
    { wch: 16 },
    { wch: 22 },
    { wch: 16 },
  ];
  summarySheet['!views'] = [{ rightToLeft: true }];

  wb.SheetNames.unshift(SUMMARY_SHEET_NAME);
  wb.Sheets[SUMMARY_SHEET_NAME] = summarySheet;

  return { workbook: wb, exportedSheetsCount, totalRows };
}

export function exportSingleCollectionExcel(
  collectionMeta: BackupCollectionMeta,
  items: Record<string, any>[],
  schoolName: string
) {
  const wb = XLSX.utils.book_new();
  const flatRows = items.map(flattenRowForExcel);

  const headers = computeOrderedKeys(flatRows);
  const ws = XLSX.utils.json_to_sheet(flatRows, { header: headers });
  applyColumnWidths(ws, flatRows, headers);
  const sheetName = sanitizeSheetName(collectionMeta.sheetName);
  XLSX.utils.book_append_sheet(wb, ws, sheetName);

  const safeSchool = (schoolName || 'school').replace(/[\\/?*[\]:\s]+/g, '_').slice(0, 24);
  const dateStr = new Date().toISOString().split('T')[0];
  XLSX.writeFile(wb, `Mekhbari_${collectionMeta.id}_${safeSchool}_${dateStr}.xlsx`);
}

function tryRestoreJsonCell(value: any): any {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (
    (trimmed.startsWith('[') && trimmed.endsWith(']')) ||
    (trimmed.startsWith('{') && trimmed.endsWith('}'))
  ) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return value;
    }
  }
  return value;
}

function formatLegacyDateValue(val: any): string {
  if (!val) return '';
  if (val instanceof Date && !isNaN(val.getTime())) {
    return val.toISOString().split('T')[0];
  }
  const str = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10);
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) return parsed.toISOString().split('T')[0];
  return str;
}

/**
 * Supports legacy 3-sheet Dashboard Excel templates (`Chemicals`, `Equipment`, `Teachers` with Arabic labels)
 * so both historical templates and new comprehensive multi-sheet exports import seamlessly.
 */
function detectAndConvertLegacyRow(
  sheetName: string,
  row: Record<string, any>
): { collectionId: string; doc: Record<string, any> } | null {
  const lowerSheet = sheetName.toLowerCase();

  const looksLikeLegacyTeacher =
    ('الاسم' in row && 'المادة' in row) ||
    ('الرتبة' in row && 'الرمز الوظيفي' in row) ||
    (lowerSheet.includes('teach') && ('الاسم' in row || 'المادة' in row));

  if (looksLikeLegacyTeacher) {
    const rawLevels = row['الأطوار'];
    const levels = Array.isArray(rawLevels)
      ? rawLevels
      : rawLevels
      ? String(rawLevels)
          .split(';')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    return {
      collectionId: 'teachers',
      doc: stripUndefined({
        name: String(row['الاسم'] || 'أستاذ غير مسمى').trim(),
        subject: String(row['المادة'] || 'مادة غير محددة').trim(),
        rank: row['الرتبة'] ? String(row['الرتبة']) : '',
        functionalCode: row['الرمز الوظيفي'] ? String(row['الرمز الوظيفي']) : '',
        birthDate: formatLegacyDateValue(row['تاريخ الازدياد']),
        grade: row['الدرجة'] ? String(row['الدرجة']) : '',
        effectiveDate: formatLegacyDateValue(row['تاريخ السريان']),
        email: row['البريد'] ? String(row['البريد']) : '',
        levels,
      }),
    };
  }

  const looksLikeLegacyEquipment =
    'تعيين الجهاز' in row ||
    'رقم الجرد' in row ||
    'الكمية الإجمالية' in row ||
    (lowerSheet.includes('equip') && 'الرقم التسلسلي' in row);

  if (looksLikeLegacyEquipment) {
    const nameStr = String(row['تعيين الجهاز'] || row['name'] || 'جهاز غير مسمى').trim();
    const typeRaw = String(row['النوع'] || '').toLowerCase();
    const statusRaw = String(row['الحالة'] || '').toLowerCase();
    const quantity = Number(row['الكمية الإجمالية'] ?? row['quantity'] ?? 0);
    const safeQty = Number.isNaN(quantity) ? 0 : quantity;
    return {
      collectionId: 'equipment',
      doc: stripUndefined({
        name: nameStr,
        type: classifyEquipmentType({
          name: nameStr,
          rawType: typeRaw,
        }),
        serialNumber: String(row['رقم الجرد'] || row['الرقم التسلسلي'] || ''),
        status: statusRaw.includes('سليم')
          ? 'functional'
          : statusRaw.includes('صيانة')
          ? 'maintenance'
          : 'broken',
        totalQuantity: safeQty,
        availableQuantity: safeQty,
        brokenQuantity: 0,
        supplier: String(row['الممون'] || ''),
        location: String(row['الموقع'] || ''),
        notes: String(row['ملاحظات'] || ''),
        foundationalInventory: String(row['الجرد التأسيسي'] || ''),
        decennialReview: String(row['المراجعة العشرية'] || ''),
      }),
    };
  }

  const looksLikeLegacyChemical =
    ('الاسم' in row && ('الصيغة' in row || 'CAS' in row || 'الكمية' in row || 'الوحدة' in row)) ||
    (lowerSheet.includes('chem') && 'الاسم' in row);

  if (looksLikeLegacyChemical) {
    const quantity = Number(row['الكمية'] ?? 0);
    return {
      collectionId: 'chemicals',
      doc: stripUndefined({
        nameAr: String(row['الاسم'] || 'مادة غير مسمى').trim(),
        nameEn: String(row['Name'] || row['الاسم'] || 'Unnamed Chemical').trim(),
        formula: String(row['الصيغة'] || ''),
        casNumber: String(row['CAS'] || ''),
        storageTemp: String(row['درجة التخزين'] || ''),
        expiryDate: formatLegacyDateValue(row['تاريخ الانتهاء']),
        quantity: Number.isNaN(quantity) ? 0 : quantity,
        unit: String(row['الوحدة'] || 'ml'),
        state: String(row['الحالة'] || 'solid'),
        hazardClass: String(row['الخطورة'] || '').toLowerCase() === 'danger' ? 'danger' : 'safe',
        shelf: String(row['الموقع'] || ''),
        ghs: [],
        notes: String(row['ملاحظات'] || ''),
      }),
    };
  }

  return null;
}

export interface ParsedBackupPayload {
  format: 'json' | 'excel';
  fileName: string;
  fileSizeBytes: number;
  collections: Record<string, Record<string, any>[]>;
  extraSections: Record<string, Record<string, any>[]>;
  blobChunks?: Record<string, Record<string, any>[]>;
  localFiles?: Array<{
    id: string;
    name: string;
    type: string;
    size: number;
    updatedAt?: number;
    dataUrl: string;
  }>;
  unknownSheets: string[];
  totalRecords: number;
  exportedAt?: string;
  schoolName?: string;
}

const EXTRA_SECTION_ID_SET = new Set(EXTRA_PROJECT_SECTIONS.map((s) => s.id));
const SCHOOL_SECTION_ID_SET = new Set(BACKUP_COLLECTIONS.map((s) => s.id));

function classifyParsedSection(
  sectionId: string,
  rows: Record<string, any>[],
  collections: Record<string, Record<string, any>[]>,
  extraSections: Record<string, Record<string, any>[]>
) {
  if (EXTRA_SECTION_ID_SET.has(sectionId)) {
    extraSections[sectionId] = rows;
  } else {
    collections[sectionId] = rows;
  }
}

export function parseBackupArrayBuffer(
  buffer: ArrayBuffer,
  fileMeta: { fileName: string; fileSizeBytes: number }
): ParsedBackupPayload {
  const wb = XLSX.read(buffer, { type: 'array', cellDates: true });

  const sheetToCollectionMap = new Map<string, string>();
  let exportedAt: string | undefined;
  let schoolName: string | undefined;

  if (wb.Sheets[SUMMARY_SHEET_NAME]) {
    const summaryAoA = XLSX.utils.sheet_to_json<any[]>(wb.Sheets[SUMMARY_SHEET_NAME], { header: 1 });
    for (const row of summaryAoA) {
      if (!Array.isArray(row)) continue;
      if (row[0] === 'المؤسسة التعليمية' && row[1]) schoolName = String(row[1]);
      if (row[0] === 'تاريخ التصدير' && row[1]) exportedAt = String(row[1]);
    }
    const summaryTable = XLSX.utils.sheet_to_json<Record<string, any>>(wb.Sheets[SUMMARY_SHEET_NAME], {
      range: 6,
    });
    for (const row of summaryTable) {
      const colId = row['المعرف التقني'];
      const sheetName = row['اسم ورقة العمل'];
      if (colId && sheetName && typeof colId === 'string' && typeof sheetName === 'string') {
        sheetToCollectionMap.set(sheetName.trim(), colId.trim());
      }
    }
  }

  const metaLookup = new Map<string, string>();
  for (const c of ALL_PROJECT_SECTIONS) {
    metaLookup.set(c.id.toLowerCase(), c.id);
    metaLookup.set(c.sheetName, c.id);
    metaLookup.set(sanitizeSheetName(c.sheetName), c.id);
    metaLookup.set(c.label, c.id);
  }
  // Legacy sheet name aliases
  metaLookup.set('chemicals', 'chemicals');
  metaLookup.set('equipment', 'equipment');
  metaLookup.set('teachers', 'teachers');

  const collections: Record<string, Record<string, any>[]> = {};
  const extraSections: Record<string, Record<string, any>[]> = {};
  const unknownSheets: string[] = [];
  let totalRecords = 0;

  for (const sheetName of wb.SheetNames) {
    if (sheetName === SUMMARY_SHEET_NAME) continue;

    const ws = wb.Sheets[sheetName];
    const rawRows = XLSX.utils.sheet_to_json<Record<string, any>>(ws, { defval: '' });
    if (rawRows.length === 0) continue;

    const mappedTargetId =
      sheetToCollectionMap.get(sheetName.trim()) ||
      metaLookup.get(sheetName.trim()) ||
      metaLookup.get(sheetName.trim().toLowerCase());

    const groupedRows: Record<string, Record<string, any>[]> = {};

    for (const row of rawRows) {
      // Reassemble any __chunk__<key>__<n> overflow segments first
      const chunkMap = new Map<string, { idx: number; val: string }[]>();
      const baseRow: Record<string, any> = {};

      for (const [colKey, cellVal] of Object.entries(row)) {
        const chunkMatch = CHUNK_COL_REGEX.exec(colKey);
        if (chunkMatch) {
          const origKey = chunkMatch[1];
          const chunkIdx = Number(chunkMatch[2]);
          if (cellVal !== '' && cellVal !== undefined && cellVal !== null) {
            const list = chunkMap.get(origKey) || [];
            list.push({ idx: chunkIdx, val: String(cellVal) });
            chunkMap.set(origKey, list);
          }
          continue;
        }
        baseRow[colKey] = cellVal;
      }

      for (const [origKey, chunks] of chunkMap.entries()) {
        chunks.sort((a, b) => a.idx - b.idx);
        const head = baseRow[origKey] !== undefined && baseRow[origKey] !== null ? String(baseRow[origKey]) : '';
        baseRow[origKey] = head + chunks.map((c) => c.val).join('');
      }

      // Check for legacy Arabic column format first when applicable
      const legacy = detectAndConvertLegacyRow(sheetName, baseRow);
      if (legacy) {
        const targetCol = legacy.collectionId;
        const docId = baseRow['_doc_id'] || baseRow['id'] || '';
        const payload = docId ? { ...legacy.doc, id: String(docId).trim() } : legacy.doc;
        groupedRows[targetCol] = groupedRows[targetCol] || [];
        groupedRows[targetCol].push(payload);
        continue;
      }

      if (!mappedTargetId) continue;

      const docObj: Record<string, any> = {};
      const docId = baseRow['_doc_id'] || baseRow['id'] || '';

      for (const [colKey, cellVal] of Object.entries(baseRow)) {
        if (colKey === '_doc_id') continue;
        if (cellVal === '') continue;
        if (cellVal instanceof Date && !isNaN(cellVal.getTime())) {
          docObj[colKey] = cellVal.toISOString();
        } else {
          docObj[colKey] = tryRestoreJsonCell(cellVal);
        }
      }

      if (docId) {
        docObj.id = String(docId).trim();
      }
      if (Object.keys(docObj).length > 0) {
        groupedRows[mappedTargetId] = groupedRows[mappedTargetId] || [];
        groupedRows[mappedTargetId].push(stripUndefined(docObj));
      }
    }

    const groupedEntries = Object.entries(groupedRows);
    if (groupedEntries.length === 0 && !mappedTargetId) {
      unknownSheets.push(sheetName);
      continue;
    }

    for (const [secId, rows] of groupedEntries) {
      if (rows.length === 0) continue;
      classifyParsedSection(secId, rows, collections, extraSections);
      totalRecords += rows.length;
    }
  }

  return {
    format: 'excel',
    fileName: fileMeta.fileName,
    fileSizeBytes: fileMeta.fileSizeBytes,
    collections,
    extraSections,
    unknownSheets,
    totalRecords,
    exportedAt,
    schoolName,
  };
}

export function parseBackupJsonText(
  text: string,
  fileMeta: { fileName: string; fileSizeBytes: number }
): ParsedBackupPayload {
  const raw = JSON.parse(text);
  const collections: Record<string, Record<string, any>[]> = {};
  const extraSections: Record<string, Record<string, any>[]> = {};
  const unknownSheets: string[] = [];
  let totalRecords = 0;

  const sourceCollections =
    raw?.collections && typeof raw.collections === 'object'
      ? raw.collections
      : raw?.data && typeof raw.data === 'object'
      ? raw.data
      : raw;

  for (const [key, value] of Object.entries(sourceCollections || {})) {
    if (key.startsWith('_')) continue;
    if (!Array.isArray(value)) continue;
    const cleanRows = value.map((item) => stripUndefined(item));
    if (EXTRA_SECTION_ID_SET.has(key)) {
      extraSections[key] = cleanRows;
    } else if (SCHOOL_SECTION_ID_SET.has(key) || /^[a-z0-9_]+$/i.test(key)) {
      collections[key] = cleanRows;
    } else {
      unknownSheets.push(key);
      continue;
    }
    totalRecords += cleanRows.length;
  }

  // Also check explicit top-level extraSections / settings / localPreferences in v3+ comprehensive JSON
  if (raw?.extraSections && typeof raw.extraSections === 'object') {
    for (const [key, value] of Object.entries(raw.extraSections)) {
      if (!Array.isArray(value)) continue;
      const cleanRows = value.map((item) => stripUndefined(item));
      extraSections[key] = cleanRows;
      totalRecords += cleanRows.length;
    }
  }

  if (raw?.settings && typeof raw.settings === 'object' && !extraSections.settings_records) {
    const settingsRows: Record<string, any>[] = [];
    for (const [targetKey, docData] of Object.entries(raw.settings)) {
      if (docData && typeof docData === 'object') {
        settingsRows.push(stripUndefined({ id: targetKey, ...(docData as Record<string, any>) }));
      }
    }
    if (settingsRows.length > 0) {
      extraSections.settings_records = settingsRows;
      totalRecords += settingsRows.length;
    }
  }

  if (raw?.localPreferences && typeof raw.localPreferences === 'object' && !extraSections.local_preferences) {
    const prefRows = Object.entries(raw.localPreferences)
      .filter(([, val]) => val !== undefined && val !== null)
      .map(([key, value]) => ({ id: key, key, value }));
    if (prefRows.length > 0) {
      extraSections.local_preferences = prefRows;
      totalRecords += prefRows.length;
    }
  }

  const blobChunks =
    raw?.blobChunks && typeof raw.blobChunks === 'object'
      ? (raw.blobChunks as Record<string, Record<string, any>[]>)
      : undefined;

  const localFiles = Array.isArray(raw?._localFiles) ? raw._localFiles : undefined;

  return {
    format: 'json',
    fileName: fileMeta.fileName,
    fileSizeBytes: fileMeta.fileSizeBytes,
    collections,
    extraSections,
    blobChunks,
    localFiles,
    unknownSheets,
    totalRecords,
    exportedAt: raw?._meta?.exportedAt,
    schoolName: raw?._meta?.schoolName,
  };
}

export async function parseBackupFile(file: File): Promise<ParsedBackupPayload> {
  const lowerName = file.name.toLowerCase();
  const isExcel = lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls');

  if (!isExcel) {
    const text = await file.text();
    return parseBackupJsonText(text, {
      fileName: file.name,
      fileSizeBytes: file.size,
    });
  }

  const buffer = await file.arrayBuffer();
  return parseBackupArrayBuffer(buffer, {
    fileName: file.name,
    fileSizeBytes: file.size,
  });
}

export interface DataHealthReport {
  duplicateChemicals: string[];
  duplicateEquipment: string[];
  expiredChemicals: { name: string; expiryDate: string }[];
  zeroStockChemicals: string[];
  incompleteEquipment: string[];
  incompleteTeachers: string[];
  totalFindings: number;
}

export function runDataHealthScan(
  dataByCollection: Record<string, Record<string, any>[]>
): DataHealthReport {
  const chemicals = dataByCollection.chemicals || [];
  const equipment = dataByCollection.equipment || [];
  const glassware = dataByCollection.glassware_inventory || [];
  const teachers = dataByCollection.teachers || [];

  const seenChem = new Set<string>();
  const duplicateChemicals: string[] = [];
  const expiredChemicals: { name: string; expiryDate: string }[] = [];
  const zeroStockChemicals: string[] = [];
  const todayStr = new Date().toISOString().split('T')[0];

  for (const c of chemicals) {
    const rawName = String(c.nameAr || c.name || c.nameEn || '').trim();
    const norm = rawName.toLowerCase().replace(/\s+/g, ' ');
    if (norm) {
      if (seenChem.has(norm) && !duplicateChemicals.includes(rawName)) {
        duplicateChemicals.push(rawName);
      }
      seenChem.add(norm);
    }
    const qty = Number(c.quantity);
    if (!Number.isNaN(qty) && qty <= 0) {
      zeroStockChemicals.push(rawName || c.id || 'مادة بدون اسم');
    }
    const exp = String(c.expiryDate || '').trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(exp) && exp.slice(0, 10) < todayStr) {
      expiredChemicals.push({ name: rawName || c.id, expiryDate: exp.slice(0, 10) });
    }
  }

  const seenEquip = new Set<string>();
  const duplicateEquipment: string[] = [];
  const incompleteEquipment: string[] = [];

  for (const e of equipment) {
    const rawName = String(e.name || e.smartNameAr || '').trim();
    const norm = rawName.toLowerCase().replace(/\s+/g, ' ');
    if (norm) {
      if (seenEquip.has(norm) && !duplicateEquipment.includes(rawName)) {
        duplicateEquipment.push(rawName);
      }
      seenEquip.add(norm);
    }
    if (!rawName || e.totalQuantity === undefined || e.totalQuantity === '' || !e.status) {
      incompleteEquipment.push(rawName || e.id || 'تجهيز غير مكتمل');
    }
  }

  for (const g of glassware) {
    const rawName = String(g.nameAr || g.designationFr || '').trim();
    if (!rawName || g.quantity === undefined || !g.status) {
      incompleteEquipment.push(rawName || g.id || 'زجاجية غير مكتملة');
    }
  }

  const incompleteTeachers: string[] = [];
  for (const t of teachers) {
    const tName = String(t.name || `${t.firstName || ''} ${t.lastName || ''}`.trim()).trim();
    if (!tName || (!t.subject && !t.email && !t.phone)) {
      incompleteTeachers.push(tName || t.id || 'أستاذ غير مكتمل');
    }
  }

  const totalFindings =
    duplicateChemicals.length +
    duplicateEquipment.length +
    expiredChemicals.length +
    zeroStockChemicals.length +
    incompleteEquipment.length +
    incompleteTeachers.length;

  return {
    duplicateChemicals,
    duplicateEquipment,
    expiredChemicals,
    zeroStockChemicals,
    incompleteEquipment,
    incompleteTeachers,
    totalFindings,
  };
}

// Re-export legacy helper reference cleanly
export { getEquipmentTypeLabel };
