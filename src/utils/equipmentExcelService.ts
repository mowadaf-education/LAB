import * as XLSX from 'xlsx';
import {
  Equipment,
  EQUIPMENT_STATUS_OPTIONS,
  EQUIPMENT_TYPE_OPTIONS,
  getEquipmentStatusLabel,
  getEquipmentTypeLabel,
} from '../types/equipment';
import { classifyEquipmentType, resolveEffectiveEquipmentType } from './equipmentCategory';
import { getPriceNumeric, sortEquipmentItems } from './equipmentSort';
import { resolveEquipmentFrenchDesignation } from '../services/equipmentRegistryPrintService';

export interface EquipmentExcelSchoolInfo {
  schoolName?: string;
  directorate?: string;
  commune?: string;
  academicYear?: string;
}

export type ExcelFieldKey =
  | 'serialNumber'
  | 'registrationDate'
  | 'foundationalInventory'
  | 'decennialReview'
  | 'name'
  | 'smartNameAr'
  | 'designationFr'
  | 'type'
  | 'status'
  | 'totalQuantity'
  | 'availableQuantity'
  | 'brokenQuantity'
  | 'source'
  | 'price'
  | 'location'
  | 'lastCalibration'
  | 'nextCalibration'
  | 'exitDate'
  | 'smartDescriptionAr'
  | 'notes'
  | 'id'
  | 'ignore';

export interface ComprehensiveExcelColumnDef {
  key: ExcelFieldKey;
  header: string;
  width: number;
  required?: boolean;
  description: string;
  example: string;
}

export const COMPREHENSIVE_EQUIPMENT_EXCEL_COLUMNS: ComprehensiveExcelColumnDef[] = [
  {
    key: 'serialNumber',
    header: 'رقم التسجيل',
    width: 15,
    required: true,
    description: 'الرقم التسلسلي أو رقم القيد في سجل الجرد العام للمؤسسة',
    example: 'INV-2026-001',
  },
  {
    key: 'registrationDate',
    header: 'تاريخ التكفل بالتسجيل',
    width: 20,
    description: 'تاريخ دخول الوسيلة أو الجهاز إلى المخبر بصيغة DD/MM/YYYY',
    example: '15/09/2023',
  },
  {
    key: 'foundationalInventory',
    header: 'الجرد التأسيسي',
    width: 18,
    description: 'مرجع أو سنة الجرد التأسيسي الأولي',
    example: '2023',
  },
  {
    key: 'decennialReview',
    header: 'المراجعة العشرية',
    width: 18,
    description: 'سنة أو مرجع المراجعة العشرية للجرد العام',
    example: '2026',
  },
  {
    key: 'name',
    header: 'تعيين الشيء',
    width: 38,
    required: true,
    description: 'التسمية الرسمية الكاملة للجهاز أو الوسيلة التعليمية',
    example: 'مجهر ضوئي ثنائي العينية',
  },
  {
    key: 'smartNameAr',
    header: 'التسمية المعتمدة (عربي)',
    width: 34,
    description: 'التسمية العلمية المنقحة باللغة العربية (اختياري)',
    example: 'مجهر ضوئي ثنائي العينية تعليمي',
  },
  {
    key: 'designationFr',
    header: 'التسمية بالفرنسية',
    width: 38,
    description: 'التسمية الرسمية بالفرنسية بحروف كبيرة (تُحفظ وتُطبع مباشرة في السجل والبطاقات)',
    example: 'MICROSCOPE OPTIQUE BINOCULAIRE',
  },
  {
    key: 'type',
    header: 'الصنف / التصنيف',
    width: 26,
    required: true,
    description: 'تصنيف الوسيلة من القائمة المعتمدة (انظر ورقة دليل الأعمدة والتصنيفات)',
    example: 'أجهزة ومعدات بصرية',
  },
  {
    key: 'status',
    header: 'الحالة التشغيلية',
    width: 22,
    required: true,
    description: 'الحالة الحالية للعتاد (سليم، صيانة، تالف / مقترح للإسقاط، إسقاط...)',
    example: 'سليم',
  },
  {
    key: 'totalQuantity',
    header: 'الكمية الإجمالية',
    width: 16,
    required: true,
    description: 'العدد الإجمالي للوحدات المسجلة (رقم صحيح)',
    example: '4',
  },
  {
    key: 'availableQuantity',
    header: 'الكمية المتوفرة (الصالحة)',
    width: 22,
    description: 'عدد الوحدات الصالحة والجاهزة للاستعمال',
    example: '4',
  },
  {
    key: 'brokenQuantity',
    header: 'الكمية التالفة',
    width: 16,
    description: 'عدد الوحدات المعطلة أو المكسورة',
    example: '0',
  },
  {
    key: 'source',
    header: 'المصدر / الممون',
    width: 28,
    description: 'الجهة الممولة أو المورد (ميزانية المؤسسة، وزارة التربية، إعانة...)',
    example: 'وزارة التربية الوطنية',
  },
  {
    key: 'price',
    header: 'سعر الوحدة (دج)',
    width: 18,
    description: 'القيمة المالية للوحدة الواحدة بالدينار الجزائري',
    example: '45000.00 دج',
  },
  {
    key: 'ignore',
    header: 'القيمة الإجمالية (دج)',
    width: 20,
    description: 'القيمة الإجمالية المحسوبة تلقائياً (سعر الوحدة × الكمية الإجمالية)',
    example: '180000.00',
  },
  {
    key: 'location',
    header: 'التعيين (الموقع / المخبر)',
    width: 28,
    description: 'مكان الحفظ الفعلي (المخبر، الخزانة، الرف)',
    example: 'مخبر العلوم الطبيعية - خزانة 02',
  },
  {
    key: 'lastCalibration',
    header: 'تاريخ آخر معايرة',
    width: 18,
    description: 'تاريخ آخر عملية فحص أو معايرة تقنية (DD/MM/YYYY)',
    example: '10/01/2026',
  },
  {
    key: 'nextCalibration',
    header: 'تاريخ المعايرة القادمة',
    width: 20,
    description: 'الموعد المبرمج للمعايرة الدورية القادمة (DD/MM/YYYY)',
    example: '10/01/2027',
  },
  {
    key: 'exitDate',
    header: 'خروجه (تاريخ / سند الإسقاط)',
    width: 24,
    description: 'تاريخ الإخراج أو مرجع محضر الإسقاط (اتركه --- إذا كان نشطاً)',
    example: '---',
  },
  {
    key: 'smartDescriptionAr',
    header: 'الوصف التقني والمواصفات',
    width: 40,
    description: 'وصف مختصر للمواصفات التقنية والملحقات والاستعمال المخبري',
    example: 'عدسات 4x و10x و40x و100x مع إضاءة مدمجة',
  },
  {
    key: 'notes',
    header: 'ملاحظات',
    width: 36,
    description: 'أي ملاحظات إدارية أو تقنية أو تقارير حالة إضافية',
    example: 'بحالة ممتازة مع الغطاء الواقي',
  },
  {
    key: 'id',
    header: 'المعرف النظامي (ID)',
    width: 24,
    description: 'المعرف الداخلي لتحديث السجل نفسه عند إعادة الاستيراد دون تكرار (اتركه فارغاً للإضافة الجديدة)',
    example: '',
  },
];

export function normalizeExcelHeaderKey(key: string): string {
  return String(key || '')
    .trim()
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/[\u06CC\u0649]/g, '\u064A')
    .replace(/\u06A9/g, '\u0643')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/\u0629/g, '\u0647')
    .replace(/[\u064B-\u065F]/g, '')
    .toLowerCase();
}

export function formatExcelTextCell(val: unknown): string {
  if (val === undefined || val === null) return '';
  if (typeof val === 'number') return String(val).trim();
  if (val instanceof Date) {
    const y = val.getFullYear();
    const m = String(val.getMonth() + 1).padStart(2, '0');
    const d = String(val.getDate()).padStart(2, '0');
    return `${d}/${m}/${y}`;
  }
  return String(val).trim();
}

export function formatExcelDateCell(val: unknown): string {
  if (val === undefined || val === null) return '';
  if (val instanceof Date) {
    const y = val.getFullYear();
    const m = String(val.getMonth() + 1).padStart(2, '0');
    const d = String(val.getDate()).padStart(2, '0');
    return `${d}/${m}/${y}`;
  }
  if (typeof val === 'number' && val > 1000 && val < 90000) {
    const date = new Date(Math.round((val - 25569) * 86400 * 1000));
    if (!isNaN(date.getTime())) {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      return `${d}/${m}/${y}`;
    }
  }
  const str = String(val).trim();
  if (!str || str === '-' || str === '---') return '';
  const ymd = str.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (ymd) {
    return `${ymd[3].padStart(2, '0')}/${ymd[2].padStart(2, '0')}/${ymd[1]}`;
  }
  return str;
}

export function formatExcelPriceCell(val: unknown): string {
  if (val === undefined || val === null) return '';
  if (typeof val === 'number') {
    return val > 0 ? `${val.toFixed(2)} دج` : '0 دج';
  }
  const str = String(val).trim();
  if (!str || str === '-' || str === '---') return '';
  if (/^\d+(\.\d+)?$/.test(str)) {
    return `${parseFloat(str).toFixed(2)} دج`;
  }
  return str;
}

function parseOptionalCountCell(val: unknown): number | null {
  if (val === undefined || val === null || val === '') return null;
  if (typeof val === 'number') {
    return Number.isFinite(val) ? Math.max(0, Math.round(val)) : null;
  }
  const str = String(val).trim();
  if (!str || str === '-' || str === '---') return null;
  const parsed = parseInt(str.replace(/[^\d-]/g, ''), 10);
  return isNaN(parsed) ? null : Math.max(0, parsed);
}

export function matchEquipmentExcelHeader(headerText: string): ExcelFieldKey | null {
  const norm = normalizeExcelHeaderKey(headerText);
  if (!norm) return null;

  // Official French designation (must precede generic designation / name check)
  if (
    norm.includes('فرنس') ||
    norm.includes('(fr)') ||
    norm.includes('designation fr') ||
    norm.includes('designationfr')
  ) {
    return 'designationFr';
  }
  if (
    (norm.includes('قيم') || norm.includes('valeur') || norm.includes('total')) &&
    (norm.includes('اجمال') || norm.includes('كلي') || norm.includes('total'))
  ) {
    return 'ignore';
  }

  // Internal document ID for lossless update-in-place re-import
  if (norm === 'id' || norm.includes('(id)') || norm.includes('معرف')) {
    return 'id';
  }

  // Calibration dates (must precede generic registration date)
  if (norm.includes('معاير') || norm.includes('calibration')) {
    if (norm.includes('قادم') || norm.includes('مقبل') || norm.includes('next')) {
      return 'nextCalibration';
    }
    return 'lastCalibration';
  }

  // Category / Type (must precede name because "الصنف" contains "صنف")
  if (
    norm.includes('تصنيف') ||
    norm.includes('نوع') ||
    norm === 'الصنف' ||
    norm.startsWith('الصنف /') ||
    norm.includes('type') ||
    norm.includes('categorie')
  ) {
    return 'type';
  }

  // Smart Arabic name vs primary designation
  if (
    norm.includes('معتمد') ||
    norm.includes('ذكي') ||
    norm.includes('smartname') ||
    norm.includes('smart name')
  ) {
    return 'smartNameAr';
  }

  if (
    norm.includes('شيء') ||
    norm.includes('جهاز') ||
    norm.includes('عتاد') ||
    norm.includes('تسمي') ||
    norm.includes('اسم') ||
    norm.includes('designation') ||
    norm.includes('libelle') ||
    norm === 'صنف'
  ) {
    return 'name';
  }

  // Technical description (must precede notes)
  if (norm.includes('وصف') || norm.includes('مواصف') || norm.includes('description')) {
    return 'smartDescriptionAr';
  }

  // Foundational & decennial inventory references (must precede generic serial/inventory number)
  if (norm.includes('تاسيس') || norm.includes('foundational')) {
    return 'foundationalInventory';
  }
  if (norm.includes('عشري') || norm.includes('decennial')) {
    return 'decennialReview';
  }

  // Dates
  if (
    norm.includes('تكفل') ||
    (norm.includes('تسجيل') && norm.includes('تاريخ')) ||
    norm.includes('اقتناء') ||
    norm.includes('دخول') ||
    norm.includes('حيازه')
  ) {
    return 'registrationDate';
  }

  if (
    norm.includes('خروج') ||
    norm.includes('اسقاط') ||
    norm.includes('شطب') ||
    norm.includes('sortie') ||
    norm.includes('reforme') ||
    norm.includes('exit')
  ) {
    return 'exitDate';
  }

  // Quantities (available / broken / total)
  if (
    norm.includes('كمي') ||
    norm.includes('عدد') ||
    norm.includes('quantite') ||
    norm.includes('qty')
  ) {
    if (
      norm.includes('متوفر') ||
      norm.includes('صالح') ||
      norm.includes('متاح') ||
      norm.includes('available')
    ) {
      return 'availableQuantity';
    }
    if (
      norm.includes('تالف') ||
      norm.includes('معطل') ||
      norm.includes('مكسور') ||
      norm.includes('broken')
    ) {
      return 'brokenQuantity';
    }
    return 'totalQuantity';
  }

  // Unit price
  if (
    norm.includes('قيم') ||
    norm.includes('قیم') ||
    norm.includes('سعر') ||
    norm.includes('مبلغ') ||
    norm.includes('ثمن') ||
    norm.includes('تكلف') ||
    norm.includes('prix') ||
    norm.includes('valeur') ||
    norm.includes('montant') ||
    norm.includes('price') ||
    norm.includes('cost')
  ) {
    return 'price';
  }

  // Source / Supplier
  if (
    norm.includes('مصدر') ||
    norm.includes('مورد') ||
    norm.includes('ممون') ||
    norm.includes('ممول') ||
    norm.includes('توريد') ||
    norm.includes('source') ||
    norm.includes('fournisseur') ||
    norm.includes('supplier') ||
    norm.includes('provenance')
  ) {
    return 'source';
  }

  // Status
  if (norm.includes('حال') || norm.includes('etat') || norm.includes('status')) {
    return 'status';
  }

  // Location / Destination
  if (
    norm.includes('مكان') ||
    norm.includes('موقع') ||
    norm.includes('قاع') ||
    norm.includes('مخبر') ||
    norm.includes('مصلح') ||
    norm.includes('حفظ') ||
    norm.includes('تعيين') ||
    norm.includes('affectation') ||
    norm.includes('emplacement') ||
    norm.includes('destination') ||
    norm.includes('location')
  ) {
    return 'location';
  }

  // Notes
  if (
    norm.includes('ملاحظ') ||
    norm.includes('remarque') ||
    norm.includes('observation') ||
    norm.includes('note') ||
    norm.includes('تعليق')
  ) {
    return 'notes';
  }

  // Serial / Registration number
  if (
    norm.includes('تسجيل') ||
    norm.includes('جرد') ||
    norm.includes('رقم') ||
    norm.includes('قيد') ||
    norm.includes('تسلسل') ||
    norm.startsWith('n') ||
    norm.includes('serial') ||
    norm.includes('code')
  ) {
    return 'serialNumber';
  }

  return null;
}

export function parseStatusFromExcelCell(rawStatus: string, hasExited: boolean): Equipment['status'] {
  const s = normalizeExcelHeaderKey(rawStatus);
  if (s) {
    if ((s.includes('تالف') || s.includes('معطل') || s.includes('مقترح') || s.includes('broken')) && !s.includes('غير تالف')) {
      return 'broken';
    }
    if (s.includes('اسقاط') || s.includes('مسقط') || s.includes('شطب') || s.includes('written_off') || s.includes('written off')) {
      return 'written_off';
    }
    if (s.includes('مفقود') || s.includes('ضائع') || s.includes('missing')) {
      return 'missing';
    }
    if (s.includes('فحص') || s.includes('معاين') || s.includes('needs_inspection') || s.includes('inspection')) {
      return 'needs_inspection';
    }
    if (s.includes('محجوز') || s.includes('قيد الاستخدام') || s.includes('مستعار') || s.includes('reserved')) {
      return 'reserved';
    }
    if (s.includes('مخزن') || s.includes('احتياط') || s.includes('in_storage') || s.includes('storage')) {
      return 'in_storage';
    }
    if (s.includes('صيان') || s.includes('اصلاح') || s.includes('maintenance')) {
      return 'maintenance';
    }
    if (s.includes('سليم') || s.includes('نشط') || s.includes('جاهز') || s.includes('صالح') || s.includes('functional')) {
      return 'functional';
    }
  }
  return hasExited ? 'written_off' : 'functional';
}

function buildRowObjectFromEquipment(e: Equipment, index: number): Record<string, string | number> {
  const effectiveType = resolveEffectiveEquipmentType(e);
  const qtyTotal = Math.max(0, Number(e.totalQuantity) || 0);
  const qtyBroken = Math.max(0, Number(e.brokenQuantity) || 0);
  const qtyAvail =
    e.availableQuantity !== undefined && e.availableQuantity !== null
      ? Math.max(0, Number(e.availableQuantity) || 0)
      : Math.max(0, qtyTotal - qtyBroken);
  const unitPriceNum = getPriceNumeric(e.price);
  const lineTotal = unitPriceNum >= 0 ? Number((unitPriceNum * Math.max(qtyTotal, 1)).toFixed(2)) : 0;

  return {
    'رقم التسجيل': e.serialNumber || String(index + 1).padStart(2, '0'),
    'تاريخ التكفل بالتسجيل': e.registrationDate || e.foundationalInventory || '---',
    'الجرد التأسيسي': e.foundationalInventory || e.registrationDate || '---',
    'المراجعة العشرية': e.decennialReview || '---',
    'تعيين الشيء': e.name || '---',
    'التسمية المعتمدة (عربي)': e.smartNameAr || '---',
    'التسمية بالفرنسية': resolveEquipmentFrenchDesignation(e),
    'الصنف / التصنيف': getEquipmentTypeLabel(effectiveType),
    'الحالة التشغيلية': getEquipmentStatusLabel(e.status),
    'الكمية الإجمالية': qtyTotal,
    'الكمية المتوفرة (الصالحة)': qtyAvail,
    'الكمية التالفة': qtyBroken,
    'المصدر / الممون': e.source || e.supplier || '---',
    'سعر الوحدة (دج)': e.price || '---',
    'القيمة الإجمالية (دج)': unitPriceNum >= 0 ? lineTotal : '---',
    'التعيين (الموقع / المخبر)': e.location || '---',
    'تاريخ آخر معايرة': e.lastCalibration || '---',
    'تاريخ المعايرة القادمة': e.nextCalibration || '---',
    'خروجه (تاريخ / سند الإسقاط)':
      e.exitDate ||
      (e.status === 'written_off' || e.status === 'missing' ? getEquipmentStatusLabel(e.status) : '---'),
    'الوصف التقني والمواصفات': e.smartDescriptionAr || '---',
    'ملاحظات': e.notes || '---',
    'المعرف النظامي (ID)': e.id && !e.id.startsWith('sample-') ? e.id : '',
  };
}

function buildInstitutionalBannerRows(
  title: string,
  subtitle: string,
  colCount: number,
  schoolInfo?: EquipmentExcelSchoolInfo
): { rows: any[][]; merges: XLSX.Range[] } {
  const dir = schoolInfo?.directorate || 'مديرية التربية';
  const school = schoolInfo?.schoolName || 'المؤسسة التعليمية';
  const communePart = schoolInfo?.commune ? ` (${schoolInfo.commune})` : '';
  const year = schoolInfo?.academicYear || '';
  const lastCol = Math.max(0, colCount - 1);

  const row0 = ['الجمهورية الجزائرية الديمقراطية الشعبية — وزارة التربية الوطنية'];
  const row1 = [
    `${dir} | ${school}${communePart}${year ? ` — السنة الدراسية: ${year}` : ''}`,
  ];
  const row2 = [`${title} — ${subtitle}`];
  const row3: any[] = [];

  return {
    rows: [row0, row1, row2, row3],
    merges: [
      { s: { r: 0, c: 0 }, e: { r: 0, c: lastCol } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: lastCol } },
      { s: { r: 2, c: 0 }, e: { r: 2, c: lastCol } },
    ],
  };
}

function buildGuideAndTaxonomySheet(): XLSX.WorkSheet {
  const rows: any[][] = [
    ['دليل استخدام نموذج سجل الجرد العام الشامل للوسائل التعليمية'],
    ['اتبع الإرشادات التالية لضمان استيراد سليم ودقيق لكافة البيانات بدون أخطاء:'],
    [],
    ['1. شرح أعمدة السجل', 'الإلزامية', 'الوصف التفصيلي', 'مثال تطبيقي'],
  ];

  for (const col of COMPREHENSIVE_EQUIPMENT_EXCEL_COLUMNS) {
    rows.push([
      col.header,
      col.required ? 'إلزامي' : 'اختياري',
      col.description,
      col.example,
    ]);
  }

  rows.push([]);
  rows.push(['2. قائمة الأصناف / التصنيفات المعتمدة', 'الرمز النظامي', 'ملاحظات التصنيف']);
  for (const opt of EQUIPMENT_TYPE_OPTIONS) {
    rows.push([opt.label, opt.value, 'يمكن كتابة التسمية العربية أو ترك التصنيف ليتم آلياً']);
  }

  rows.push([]);
  rows.push(['3. قائمة الحالات التشغيلية المعتمدة', 'الرمز النظامي', 'ملاحظات الحالة']);
  for (const st of EQUIPMENT_STATUS_OPTIONS) {
    rows.push([st.label, st.value, 'تُستخدم لفرز قوائم الصيانة والإسقاط والجرد']);
  }

  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!views'] = [{ rightToLeft: true }];
  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 3 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 3 } },
  ];
  ws['!cols'] = [{ wch: 30 }, { wch: 18 }, { wch: 52 }, { wch: 34 }];
  return ws;
}

function buildExecutiveSummarySheet(items: Equipment[]): XLSX.WorkSheet {
  const rows: any[][] = [
    ['الملخص الإحصائي والمالي لسجل الوسائل التعليمية'],
    [`تاريخ الإصدار: ${new Date().toLocaleDateString('ar-DZ')} · إجمالي البنود المسجلة: ${items.length}`],
    [],
    ['أولاً: التوزيع حسب الصنف / التصنيف', 'عدد البنود', 'إجمالي الوحدات', 'الوحدات الصالحة', 'الوحدات التالفة', 'القيمة المقدرة (دج)'],
  ];

  let grandTotalQty = 0;
  let grandAvailQty = 0;
  let grandBrokenQty = 0;
  let grandValue = 0;

  for (const item of items) {
    const qty = Math.max(0, Number(item.totalQuantity) || 0);
    const broken = Math.max(0, Number(item.brokenQuantity) || 0);
    const avail =
      item.availableQuantity !== undefined && item.availableQuantity !== null
        ? Math.max(0, Number(item.availableQuantity) || 0)
        : Math.max(0, qty - broken);
    const unitPrice = getPriceNumeric(item.price);
    const val = unitPrice >= 0 ? unitPrice * Math.max(qty, 1) : 0;
    grandTotalQty += qty;
    grandAvailQty += avail;
    grandBrokenQty += broken;
    grandValue += val;
  }

  for (const opt of EQUIPMENT_TYPE_OPTIONS) {
    const group = items.filter((it) => resolveEffectiveEquipmentType(it) === opt.value);
    if (group.length === 0) continue;
    const qty = group.reduce((s, it) => s + Math.max(0, Number(it.totalQuantity) || 0), 0);
    const broken = group.reduce((s, it) => s + Math.max(0, Number(it.brokenQuantity) || 0), 0);
    const avail = group.reduce((s, it) => {
      const q = Math.max(0, Number(it.totalQuantity) || 0);
      const b = Math.max(0, Number(it.brokenQuantity) || 0);
      return (
        s +
        (it.availableQuantity !== undefined && it.availableQuantity !== null
          ? Math.max(0, Number(it.availableQuantity) || 0)
          : Math.max(0, q - b))
      );
    }, 0);
    const val = group.reduce((s, it) => {
      const p = getPriceNumeric(it.price);
      const q = Math.max(0, Number(it.totalQuantity) || 0);
      return s + (p >= 0 ? p * Math.max(q, 1) : 0);
    }, 0);

    rows.push([opt.label, group.length, qty, avail, broken, Number(val.toFixed(2))]);
  }

  rows.push([
    'المجموع العام',
    items.length,
    grandTotalQty,
    grandAvailQty,
    grandBrokenQty,
    Number(grandValue.toFixed(2)),
  ]);

  rows.push([]);
  rows.push(['ثانياً: التوزيع حسب الحالة التشغيلية', 'عدد البنود', 'إجمالي الوحدات', 'الوحدات الصالحة', 'الوحدات التالفة', 'القيمة المقدرة (دج)']);

  for (const st of EQUIPMENT_STATUS_OPTIONS) {
    const group = items.filter((it) => it.status === st.value);
    if (group.length === 0) continue;
    const qty = group.reduce((s, it) => s + Math.max(0, Number(it.totalQuantity) || 0), 0);
    const broken = group.reduce((s, it) => s + Math.max(0, Number(it.brokenQuantity) || 0), 0);
    const avail = group.reduce((s, it) => {
      const q = Math.max(0, Number(it.totalQuantity) || 0);
      const b = Math.max(0, Number(it.brokenQuantity) || 0);
      return (
        s +
        (it.availableQuantity !== undefined && it.availableQuantity !== null
          ? Math.max(0, Number(it.availableQuantity) || 0)
          : Math.max(0, q - b))
      );
    }, 0);
    const val = group.reduce((s, it) => {
      const p = getPriceNumeric(it.price);
      const q = Math.max(0, Number(it.totalQuantity) || 0);
      return s + (p >= 0 ? p * Math.max(q, 1) : 0);
    }, 0);
    rows.push([st.label, group.length, qty, avail, broken, Number(val.toFixed(2))]);
  }

  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!views'] = [{ rightToLeft: true }];
  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 5 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 5 } },
  ];
  ws['!cols'] = [{ wch: 32 }, { wch: 14 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 22 }];
  return ws;
}

export function buildEquipmentExportWorkbook(
  items: Equipment[],
  schoolInfo?: EquipmentExcelSchoolInfo,
  options?: {
    title?: string;
    subtitle?: string;
  }
): XLSX.WorkBook {
  const sortedItems = sortEquipmentItems(items, 'serialNumber', 'asc');
  const headers = COMPREHENSIVE_EQUIPMENT_EXCEL_COLUMNS.map((c) => c.header);
  const subtitle =
    options?.subtitle ||
    `تصدير شامل لكافة البيانات (${sortedItems.length} بند) · تاريخ: ${new Date().toLocaleDateString('ar-DZ')}`;
  const banner = buildInstitutionalBannerRows(
    options?.title || 'سجل الجرد العام الشامل للوسائل التعليمية والتجهيزات المخبرية',
    subtitle,
    headers.length,
    schoolInfo
  );

  const dataRows = sortedItems.map((item, idx) => {
    const obj = buildRowObjectFromEquipment(item, idx);
    return headers.map((h) => obj[h]);
  });

  // Totals footer row
  const totalQtySum = sortedItems.reduce((s, it) => s + Math.max(0, Number(it.totalQuantity) || 0), 0);
  const availQtySum = sortedItems.reduce((s, it) => {
    const q = Math.max(0, Number(it.totalQuantity) || 0);
    const b = Math.max(0, Number(it.brokenQuantity) || 0);
    return (
      s +
      (it.availableQuantity !== undefined && it.availableQuantity !== null
        ? Math.max(0, Number(it.availableQuantity) || 0)
        : Math.max(0, q - b))
    );
  }, 0);
  const brokenQtySum = sortedItems.reduce((s, it) => s + Math.max(0, Number(it.brokenQuantity) || 0), 0);
  const valueSum = sortedItems.reduce((s, it) => {
    const p = getPriceNumeric(it.price);
    const q = Math.max(0, Number(it.totalQuantity) || 0);
    return s + (p >= 0 ? p * Math.max(q, 1) : 0);
  }, 0);

  const footerRow = headers.map((h) => {
    if (h === 'رقم التسجيل') return 'المجموع العام';
    if (h === 'تعيين الشيء') return `${sortedItems.length} بند مسجل`;
    if (h === 'الكمية الإجمالية') return totalQtySum;
    if (h === 'الكمية المتوفرة (الصالحة)') return availQtySum;
    if (h === 'الكمية التالفة') return brokenQtySum;
    if (h === 'القيمة الإجمالية (دج)') return Number(valueSum.toFixed(2));
    return '';
  });

  const aoa: any[][] = [...banner.rows, headers, ...dataRows, footerRow];
  const headerRowIdx = banner.rows.length;
  const lastDataRowIdx = headerRowIdx + dataRows.length;

  const mainSheet = XLSX.utils.aoa_to_sheet(aoa);
  mainSheet['!views'] = [{ rightToLeft: true }];
  mainSheet['!merges'] = banner.merges;
  mainSheet['!cols'] = COMPREHENSIVE_EQUIPMENT_EXCEL_COLUMNS.map((c) => ({ wch: c.width }));
  mainSheet['!autofilter'] = {
    ref: XLSX.utils.encode_range({
      s: { r: headerRowIdx, c: 0 },
      e: { r: lastDataRowIdx, c: headers.length - 1 },
    }),
  };
  mainSheet['!rows'] = aoa.map((_, rIdx) => {
    if (rIdx <= 2) return { hpt: 22 };
    if (rIdx === headerRowIdx) return { hpt: 28 };
    return { hpt: 20 };
  });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, mainSheet, 'سجل الجرد العام');
  XLSX.utils.book_append_sheet(workbook, buildExecutiveSummarySheet(sortedItems), 'ملخص إحصائي ومالي');
  XLSX.utils.book_append_sheet(workbook, buildGuideAndTaxonomySheet(), 'دليل الأعمدة والتصنيفات');
  return workbook;
}

const STARTER_SAMPLE_ITEMS: Equipment[] = [
  {
    id: 'sample-1',
    serialNumber: 'INV-2026-001',
    registrationDate: '15/09/2023',
    foundationalInventory: '2023',
    decennialReview: '2026',
    name: 'مجهر ضوئي ثنائي العينية تعليمي',
    smartNameAr: 'مجهر ضوئي ثنائي العينية عالي الدقة',
    type: 'optics',
    typeManuallySet: true,
    status: 'functional',
    totalQuantity: 4,
    availableQuantity: 4,
    brokenQuantity: 0,
    source: 'ميزانية المؤسسة (الباب 22)',
    supplier: 'ميزانية المؤسسة (الباب 22)',
    price: '45000.00 دج',
    location: 'مخبر العلوم الطبيعية - خزانة 01',
    lastCalibration: '10/01/2026',
    nextCalibration: '10/01/2027',
    exitDate: '---',
    smartDescriptionAr: 'مزود بعدسات شيئية 4x/10x/40x/100x وإضاءة LED مدمجة',
    notes: 'بحالة ممتازة مع الملحقات والغطاء الواقي',
  },
  {
    id: 'sample-2',
    serialNumber: 'INV-2026-002',
    registrationDate: '02/10/2023',
    foundationalInventory: '2023',
    decennialReview: '2026',
    name: 'حوجلة عيارية زجاجية 500 مل بايركس',
    smartNameAr: 'حوجلة عيارية زجاجية 500 مل',
    type: 'glassware',
    typeManuallySet: true,
    status: 'functional',
    totalQuantity: 12,
    availableQuantity: 11,
    brokenQuantity: 1,
    source: 'وزارة التربية الوطنية (تجهيز أولي)',
    supplier: 'وزارة التربية الوطنية (تجهيز أولي)',
    price: '1200.00 دج',
    location: 'مخبر الكيمياء - الرف B2',
    lastCalibration: '---',
    nextCalibration: '---',
    exitDate: '---',
    smartDescriptionAr: 'زجاج البوروسيليكات المقاوم للحرارة صنف A مع سدادة محكمة',
    notes: '11 وحدة سليمة ووحدة واحدة مكسورة',
  },
  {
    id: 'sample-3',
    serialNumber: 'INV-2026-003',
    registrationDate: '11/01/2021',
    foundationalInventory: '2021',
    decennialReview: '2026',
    name: 'راسم اهتزاز مهبطي رقمي ثنائي المسار',
    smartNameAr: 'راسم اهتزاز مهبطي رقمي ثنائي المسار',
    type: 'tech',
    typeManuallySet: true,
    status: 'written_off',
    totalQuantity: 1,
    availableQuantity: 0,
    brokenQuantity: 1,
    source: 'إعانة ولائية للتجهيز المخبري',
    supplier: 'إعانة ولائية للتجهيز المخبري',
    price: '82000.00 دج',
    location: 'مخبر الفيزياء والتكنولوجيا',
    lastCalibration: '15/03/2023',
    nextCalibration: '---',
    exitDate: '12/04/2024',
    smartDescriptionAr: 'نطاق تردد 20 ميغاهرتز ثنائي المدخل للمعاينة الكهربائية',
    notes: 'تم إسقاطه بمحضر شطب رسمي رقم 02/2024 لتعطل اللوحة الإلكترونية',
  },
];

export function buildEquipmentStarterTemplateWorkbook(
  schoolInfo?: EquipmentExcelSchoolInfo
): XLSX.WorkBook {
  const headers = COMPREHENSIVE_EQUIPMENT_EXCEL_COLUMNS.map((c) => c.header);
  const banner = buildInstitutionalBannerRows(
    'قالب سجل الجرد العام الشامل للوسائل التعليمية والتجهيزات المخبرية',
    'أدخل بيانات التجهيزات الجديدة ابتداءً من السطر السادس أو استبدل الأمثلة الاسترشادية التالية',
    headers.length,
    schoolInfo
  );

  const sampleRows = STARTER_SAMPLE_ITEMS.map((item, idx) => {
    const obj = buildRowObjectFromEquipment(item, idx);
    return headers.map((h) => obj[h]);
  });

  const aoa: any[][] = [...banner.rows, headers, ...sampleRows];
  const headerRowIdx = banner.rows.length;

  const mainSheet = XLSX.utils.aoa_to_sheet(aoa);
  mainSheet['!views'] = [{ rightToLeft: true }];
  mainSheet['!merges'] = banner.merges;
  mainSheet['!cols'] = COMPREHENSIVE_EQUIPMENT_EXCEL_COLUMNS.map((c) => ({ wch: c.width }));
  mainSheet['!autofilter'] = {
    ref: XLSX.utils.encode_range({
      s: { r: headerRowIdx, c: 0 },
      e: { r: headerRowIdx + sampleRows.length, c: headers.length - 1 },
    }),
  };
  mainSheet['!rows'] = aoa.map((_, rIdx) => {
    if (rIdx <= 2) return { hpt: 22 };
    if (rIdx === headerRowIdx) return { hpt: 28 };
    return { hpt: 20 };
  });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, mainSheet, 'سجل الجرد العام');
  XLSX.utils.book_append_sheet(workbook, buildGuideAndTaxonomySheet(), 'دليل الأعمدة والتصنيفات');
  return workbook;
}

export function buildEquipmentTemplateWorkbook(
  schoolInfo?: EquipmentExcelSchoolInfo,
  existingItems: Equipment[] = []
): XLSX.WorkBook {
  if (existingItems.length > 0) {
    return buildEquipmentExportWorkbook(existingItems, schoolInfo, {
      title: 'نموذج سجل الجرد العام الشامل (كافة بيانات المؤسسة)',
      subtitle: `يتضمن جميع بنود الجرد المسجلة (${existingItems.length} بند) — يمكنك تعديلها أو إضافة أسطر جديدة ثم إعادة الاستيراد`,
    });
  }
  return buildEquipmentStarterTemplateWorkbook(schoolInfo);
}

export function parseEquipmentExcelBuffer(buffer: ArrayBuffer): Partial<Equipment>[] {
  const wb = XLSX.read(buffer, { type: 'array', cellDates: true });
  if (!wb.SheetNames || wb.SheetNames.length === 0) {
    throw new Error('الملف لا يحتوي على أوراق عمل صالحة.');
  }

  let selectedSheetName = wb.SheetNames[0];
  for (const name of wb.SheetNames) {
    const norm = name.toLowerCase();
    if (
      norm.includes('جرد') ||
      norm.includes('عتاد') ||
      norm.includes('تجهيز') ||
      norm.includes('invent') ||
      norm.includes('materiel')
    ) {
      selectedSheetName = name;
      break;
    }
  }

  const ws = wb.Sheets[selectedSheetName];
  const rawRows = XLSX.utils.sheet_to_json(ws, {
    header: 1,
    defval: '',
    blankrows: false,
  }) as any[][];

  if (!rawRows || rawRows.length === 0) {
    throw new Error('الملف فارغ أو لا يحتوي على صفوف بيانات صالحة.');
  }

  let headerRowIndex = -1;
  let maxMatches = 0;
  let bestColMap: Record<number, ExcelFieldKey> = {};

  for (let r = 0; r < Math.min(25, rawRows.length); r++) {
    const row = rawRows[r];
    if (!Array.isArray(row)) continue;
    const currentMap: Record<number, ExcelFieldKey> = {};
    let matches = 0;

    row.forEach((cell, cIdx) => {
      const str = String(cell || '').trim();
      if (!str) return;
      const matched = matchEquipmentExcelHeader(str);
      if (!matched) return;
      if (matched === 'ignore') {
        currentMap[cIdx] = 'ignore';
        return;
      }
      if (!Object.values(currentMap).includes(matched)) {
        currentMap[cIdx] = matched;
        matches += 1;
      }
    });

    if (matches > maxMatches) {
      maxMatches = matches;
      headerRowIndex = r;
      bestColMap = currentMap;
    }
  }

  // Fallback for headerless legacy 8-column Algerian General Inventory files
  if (maxMatches < 2) {
    headerRowIndex = 0;
    bestColMap = {
      0: 'serialNumber',
      1: 'registrationDate',
      2: 'name',
      3: 'source',
      4: 'price',
      5: 'location',
      6: 'exitDate',
      7: 'notes',
    };
  }

  const dataRows = rawRows.slice(headerRowIndex + 1);
  if (dataRows.length === 0) {
    throw new Error('لم يتم العثور على صفوف بيانات بعد رأس الجدول. يرجى التأكد من محتوى الملف.');
  }

  const itemsToCreate: Partial<Equipment>[] = [];

  for (let idx = 0; idx < dataRows.length; idx++) {
    const rowCells = dataRows[idx];
    if (!Array.isArray(rowCells) || rowCells.length === 0) continue;

    const hasContent = rowCells.some(
      (c) => c !== undefined && c !== null && String(c).trim() !== ''
    );
    if (!hasContent) continue;

    const rowData: Partial<Record<ExcelFieldKey, unknown>> = {};
    for (const [colIdxStr, field] of Object.entries(bestColMap)) {
      if (field === 'ignore') continue;
      const colIdx = Number(colIdxStr);
      if (colIdx < rowCells.length) {
        rowData[field] = rowCells[colIdx];
      }
    }

    const cleanPlaceholder = (s: string) => (s === '---' || s === '-' ? '' : s);

    const itemName = cleanPlaceholder(formatExcelTextCell(rowData.name));
    const smartNameAr = cleanPlaceholder(formatExcelTextCell(rowData.smartNameAr));
    const designationFr = cleanPlaceholder(formatExcelTextCell(rowData.designationFr));
    const regNum =
      cleanPlaceholder(formatExcelTextCell(rowData.serialNumber)) ||
      (idx + 1).toString().padStart(2, '0');
    const regDate = formatExcelDateCell(rowData.registrationDate);
    const foundationalInv = cleanPlaceholder(formatExcelTextCell(rowData.foundationalInventory));
    const decennialRev = cleanPlaceholder(formatExcelTextCell(rowData.decennialReview));
    const itemSource = cleanPlaceholder(formatExcelTextCell(rowData.source));
    const itemPrice = formatExcelPriceCell(rowData.price);
    const itemLocation = cleanPlaceholder(formatExcelTextCell(rowData.location));
    const lastCalibration = formatExcelDateCell(rowData.lastCalibration);
    const nextCalibration = formatExcelDateCell(rowData.nextCalibration);
    const itemExit = formatExcelDateCell(rowData.exitDate);
    const smartDescAr = cleanPlaceholder(formatExcelTextCell(rowData.smartDescriptionAr));
    const itemNotes = cleanPlaceholder(formatExcelTextCell(rowData.notes));

    // Skip summary, total, or signature footer rows without dropping legitimate items like "المجموعات الكهربائية"
    const combinedStr = Object.values(rowData)
      .map((v) => String(v || ''))
      .join(' ')
      .trim();
    const firstNonEmptyCell =
      cleanPlaceholder(formatExcelTextCell(rowData.serialNumber)) ||
      cleanPlaceholder(
        formatExcelTextCell(rowCells.find((c) => String(c || '').trim() !== ''))
      );
    const isSummaryRow =
      /^(المجموع العام|المجموع|الإجمالي|الاجمالي|total|total general|sous-total)$/i.test(
        firstNonEmptyCell
      ) ||
      combinedStr.includes('المجموع العام') ||
      combinedStr.includes('التوقيع') ||
      combinedStr.includes('حرر بـ') ||
      combinedStr.startsWith('Page ');
    if (isSummaryRow) {
      continue;
    }

    if (!itemName && !smartNameAr && !regNum && !itemPrice) {
      continue;
    }

    const hasExited =
      itemExit !== '' &&
      itemExit !== '---' &&
      itemExit !== '-' &&
      itemExit !== 'لا شيء' &&
      itemExit !== 'لا يوجد' &&
      itemExit !== 'سليم';

    const status = parseStatusFromExcelCell(formatExcelTextCell(rowData.status), hasExited);

    const explicitTotal = parseOptionalCountCell(rowData.totalQuantity);
    const explicitAvail = parseOptionalCountCell(rowData.availableQuantity);
    const explicitBroken = parseOptionalCountCell(rowData.brokenQuantity);

    let totalQty = explicitTotal ?? 1;
    let availableQty: number;
    let brokenQty: number;

    if (explicitAvail !== null || explicitBroken !== null) {
      if (explicitTotal === null) {
        totalQty = Math.max(0, (explicitAvail ?? 0) + (explicitBroken ?? 0)) || 1;
      }
      if (explicitAvail !== null && explicitBroken !== null) {
        availableQty = explicitAvail;
        brokenQty = explicitBroken;
      } else if (explicitAvail !== null) {
        availableQty = explicitAvail;
        brokenQty = Math.max(0, totalQty - availableQty);
      } else {
        brokenQty = explicitBroken ?? 0;
        availableQty = Math.max(0, totalQty - brokenQty);
      }
    } else if (hasExited || status === 'written_off' || status === 'broken' || status === 'missing') {
      availableQty = 0;
      brokenQty = status === 'missing' ? 0 : totalQty;
    } else {
      availableQty = totalQty;
      brokenQty = 0;
    }

    const typeRaw = cleanPlaceholder(formatExcelTextCell(rowData.type));
    const equipType = classifyEquipmentType({
      name: itemName || smartNameAr,
      smartNameAr,
      smartDescriptionAr: smartDescAr,
      rawType: typeRaw,
    });

    const itemId = cleanPlaceholder(formatExcelTextCell(rowData.id));
    const fallbackName = `صنف غير مسمى #${itemsToCreate.length + 1}`;
    const resolvedName = itemName || smartNameAr || fallbackName;

    itemsToCreate.push({
      ...(itemId && !itemId.startsWith('sample-') ? { id: itemId } : {}),
      name: resolvedName,
      ...(smartNameAr && smartNameAr !== resolvedName ? { smartNameAr } : {}),
      ...(designationFr ? { designationFr: designationFr.toLocaleUpperCase('fr-FR') } : {}),
      ...(smartDescAr ? { smartDescriptionAr: smartDescAr } : {}),
      serialNumber: regNum,
      registrationDate: regDate || foundationalInv,
      foundationalInventory: foundationalInv || regDate,
      ...(decennialRev ? { decennialReview: decennialRev } : {}),
      source: itemSource,
      supplier: itemSource,
      price: itemPrice,
      location: itemLocation,
      ...(lastCalibration ? { lastCalibration } : {}),
      ...(nextCalibration ? { nextCalibration } : {}),
      exitDate: itemExit,
      notes: itemNotes,
      type: equipType,
      ...(typeRaw && equipType !== 'other' ? { typeManuallySet: true } : {}),
      status,
      totalQuantity: totalQty,
      availableQuantity: availableQty,
      brokenQuantity: brokenQty,
    });
  }

  return itemsToCreate;
}
