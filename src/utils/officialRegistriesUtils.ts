import type { Chemical } from '../types/chemicals';
import type { Equipment } from '../types/equipment';
import type { GlasswareItem } from '../lib/api/glassware';
import type { LabUsageLog } from '../lib/api/labUsageLogs';
import type { PrintPreviewData } from '../types/printSettings';
import {
  getOfficialRegisterDef,
  type OfficialRegisterCode,
  type OfficialRegistryEntry,
} from '../types/officialRegistries';

// Validation bounds synchronized verbatim with firebase-blueprint.json & firestore.rules
export const REGISTRY_FIELD_LIMITS = {
  id: 128,
  registrationNumber: 120,
  registrationDate: 64,
  designation: 240,
  source: 240,
  value: 120,
  allocation: 200,
  exitInfo: 240,
  unit: 60,
  date: 64,
  time: 64,
  classGroup: 120,
  labNumber: 64,
  teacherName: 160,
  subject: 120,
  lessonTitle: 240,
  requestedTools: 1000,
  pickupSignature: 120,
  returnSignature: 120,
  notes: 1000,
  sourceRecordId: 160,
  createdBy: 128,
} as const;

export const REGISTRY_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

function truncateBounded(raw: unknown, maxLen: number): string | undefined {
  if (raw === null || raw === undefined) return undefined;
  const trimmed = String(raw).trim();
  if (!trimmed) return undefined;
  return trimmed.length > maxLen ? trimmed.slice(0, maxLen) : trimmed;
}

function clampNonNegativeNumber(raw: unknown): number | undefined {
  if (raw === null || raw === undefined || raw === '') return undefined;
  const num = Number(raw);
  if (!Number.isFinite(num)) return undefined;
  return Math.max(0, Math.min(10_000_000, Number(num.toFixed(2))));
}

export function normalizeArabicSearchText(value: unknown): string {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ی/g, 'ي')
    .replace(/ک/g, 'ك')
    .replace(/ة/g, 'ه');
}

export function sanitizeOfficialRegistryId(rawId: string): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, REGISTRY_FIELD_LIMITS.id);
  return cleaned || `reg_${Date.now()}`;
}

export function sanitizeOfficialRegistryDraft(
  entry: Partial<OfficialRegistryEntry> & { id: string; registerCode: OfficialRegisterCode }
): Omit<OfficialRegistryEntry, 'createdAt' | 'updatedAt'> {
  const safeId = sanitizeOfficialRegistryId(entry.id);
  const out: Omit<OfficialRegistryEntry, 'createdAt' | 'updatedAt'> = {
    id: safeId,
    registerCode: entry.registerCode,
  };

  const assignStr = (
    key: Exclude<keyof typeof REGISTRY_FIELD_LIMITS, 'id'>,
    val: unknown
  ) => {
    const clean = truncateBounded(val, REGISTRY_FIELD_LIMITS[key]);
    if (clean !== undefined) {
      (out as unknown as Record<string, unknown>)[key] = clean;
    }
  };

  assignStr('registrationNumber', entry.registrationNumber);
  assignStr('registrationDate', entry.registrationDate);
  assignStr('designation', entry.designation);
  assignStr('source', entry.source);
  assignStr('value', entry.value);
  assignStr('allocation', entry.allocation);
  assignStr('exitInfo', entry.exitInfo);
  assignStr('unit', entry.unit);
  assignStr('date', entry.date);
  assignStr('time', entry.time);
  assignStr('classGroup', entry.classGroup);
  assignStr('labNumber', entry.labNumber);
  assignStr('teacherName', entry.teacherName);
  assignStr('subject', entry.subject);
  assignStr('lessonTitle', entry.lessonTitle);
  assignStr('requestedTools', entry.requestedTools);
  assignStr('pickupSignature', entry.pickupSignature);
  assignStr('returnSignature', entry.returnSignature);
  assignStr('notes', entry.notes);
  assignStr('sourceRecordId', entry.sourceRecordId);
  assignStr('createdBy', entry.createdBy);

  const qtyIn = clampNonNegativeNumber(entry.quantityIn);
  const qtyOut = clampNonNegativeNumber(entry.quantityOut);
  const bal = clampNonNegativeNumber(entry.balance);
  if (qtyIn !== undefined) out.quantityIn = qtyIn;
  if (qtyOut !== undefined) out.quantityOut = qtyOut;
  if (bal !== undefined) out.balance = bal;

  return out;
}

function truncateBoundedOrEmpty(raw: unknown, maxLen: number): string {
  if (raw === null || raw === undefined) return '';
  const trimmed = String(raw).trim();
  return trimmed.length > maxLen ? trimmed.slice(0, maxLen) : trimmed;
}

const MUTABLE_TEXT_FIELDS = [
  'registrationNumber',
  'registrationDate',
  'designation',
  'source',
  'value',
  'allocation',
  'exitInfo',
  'unit',
  'date',
  'time',
  'classGroup',
  'labNumber',
  'teacherName',
  'subject',
  'lessonTitle',
  'requestedTools',
  'pickupSignature',
  'returnSignature',
  'notes',
] as const;

/**
 * Sanitizes an update patch for Firestore `updateDoc`, preserving empty strings `""`
 * when a previously filled editable text field is cleared and omitting immutable fields
 * (`id`, `registerCode`, `sourceRecordId`, `createdBy`, `createdAt`).
 */
export function sanitizeOfficialRegistryUpdatePatch(
  patch: Partial<OfficialRegistryEntry>
): Record<string, string | number> {
  const out: Record<string, string | number> = {};

  for (const key of MUTABLE_TEXT_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(patch, key)) {
      const val = (patch as Record<string, unknown>)[key];
      if (val !== undefined) {
        out[key] = truncateBoundedOrEmpty(val, REGISTRY_FIELD_LIMITS[key]);
      }
    }
  }

  for (const numKey of ['quantityIn', 'quantityOut', 'balance'] as const) {
    if (Object.prototype.hasOwnProperty.call(patch, numKey)) {
      const val = (patch as Record<string, unknown>)[numKey];
      if (val !== undefined) {
        out[numKey] = clampNonNegativeNumber(val) ?? 0;
      }
    }
  }

  return out;
}

export function createEmptyRegistryEntry(
  code: OfficialRegisterCode,
  nextRegistrationNumber: string = '001'
): Partial<OfficialRegistryEntry> {
  const today = new Date().toISOString().split('T')[0];
  if (code === '36-3') {
    return {
      registerCode: '36-3',
      date: today,
      time: '08:00 - 09:00',
      classGroup: '',
      labNumber: '01',
      teacherName: '',
      subject: 'العلوم الفيزيائية',
      lessonTitle: '',
      requestedTools: '',
      pickupSignature: '',
      returnSignature: '',
      notes: '',
    };
  }
  if (code === '25-2') {
    return {
      registerCode: '25-2',
      registrationNumber: nextRegistrationNumber,
      registrationDate: today,
      designation: '',
      source: '',
      unit: 'وحدة',
      quantityIn: 0,
      quantityOut: 0,
      balance: 0,
      value: '',
      notes: '',
    };
  }
  return {
    registerCode: code,
    registrationNumber: nextRegistrationNumber,
    registrationDate: today,
    designation: '',
    source: '',
    value: '',
    allocation: code === '34-3' ? 'مخبر العلوم الفيزيائية' : 'المؤسسة',
    exitInfo: '',
    notes: '',
  };
}

export function computeNextRegistrationNumber(
  entries: OfficialRegistryEntry[],
  code: OfficialRegisterCode
): string {
  const nums = entries
    .filter((e) => e.registerCode === code)
    .map((e) => parseInt(String(e.registrationNumber || '').replace(/[^\d]/g, ''), 10))
    .filter((n) => Number.isFinite(n) && n > 0 && n < 10_000_000);
  const next = nums.length > 0 ? Math.max(...nums) + 1 : entries.filter((e) => e.registerCode === code).length + 1;
  return String(next).padStart(3, '0');
}

export function mapEquipmentToOfficialInventoryEntries(
  equipment: Equipment[],
  registerCode: '24-2' | '34-3',
  existingSourceIds: Set<string>
): Array<Omit<OfficialRegistryEntry, 'createdAt' | 'updatedAt'>> {
  const results: Array<Omit<OfficialRegistryEntry, 'createdAt' | 'updatedAt'>> = [];
  for (const item of equipment) {
    if (registerCode === '34-3' && item.type === 'furniture') {
      const loc = normalizeArabicSearchText(item.location);
      if (!loc.includes('مخبر')) continue;
    }
    const sourceKey = `eq:${registerCode}:${item.id}`;
    if (existingSourceIds.has(sourceKey)) continue;

    const exitDetails =
      item.exitDate?.trim() ||
      (item.status === 'written_off' ? 'مسقط / مكهن' : item.status === 'broken' ? 'معطل' : '');

    results.push(
      sanitizeOfficialRegistryDraft({
        id: `imp_${registerCode.replace('-', '_')}_${item.id}`.slice(0, 120),
        registerCode,
        registrationNumber: item.serialNumber || '',
        registrationDate: item.registrationDate || item.foundationalInventory || '',
        designation: item.smartNameAr || item.name || '',
        source: item.source || item.supplier || '',
        value: item.price || '',
        allocation: item.location || (registerCode === '34-3' ? 'المخبر' : 'المؤسسة'),
        exitInfo: exitDetails,
        notes: item.notes || (item.totalQuantity ? `الكمية: ${item.totalQuantity}` : ''),
        sourceRecordId: sourceKey,
      })
    );
  }
  return results;
}

export function mapInventoryToPerpetual25_2Entries(
  chemicals: Chemical[],
  glassware: GlasswareItem[],
  existingSourceIds: Set<string>
): Array<Omit<OfficialRegistryEntry, 'createdAt' | 'updatedAt'>> {
  const results: Array<Omit<OfficialRegistryEntry, 'createdAt' | 'updatedAt'>> = [];
  const today = new Date().toISOString().split('T')[0];

  chemicals.forEach((chem, idx) => {
    const sourceKey = `chem:25-2:${chem.id}`;
    if (existingSourceIds.has(sourceKey)) return;
    const qty = Math.max(0, Number(chem.quantity) || 0);
    results.push(
      sanitizeOfficialRegistryDraft({
        id: `imp_25_2_c_${chem.id}`.slice(0, 120),
        registerCode: '25-2',
        registrationNumber: String(idx + 1).padStart(3, '0'),
        registrationDate: today,
        designation: chem.nameAr || chem.formula || 'مادة كيميائية',
        source: chem.shelf ? `خزانة / رف: ${chem.shelf}` : 'مخزن الكواشف',
        unit: chem.unit || 'g',
        quantityIn: qty,
        quantityOut: 0,
        balance: qty,
        value: '',
        notes: chem.expiryDate ? `الصلاحية: ${chem.expiryDate}` : '',
        sourceRecordId: sourceKey,
      })
    );
  });

  glassware.forEach((glass, idx) => {
    const sourceKey = `glass:25-2:${glass.id}`;
    if (existingSourceIds.has(sourceKey)) return;
    const qty = Math.max(0, Number(glass.quantity) || 0);
    results.push(
      sanitizeOfficialRegistryDraft({
        id: `imp_25_2_g_${glass.id}`.slice(0, 120),
        registerCode: '25-2',
        registrationNumber: String(chemicals.length + idx + 1).padStart(3, '0'),
        registrationDate: today,
        designation: glass.nameAr || glass.designationFr || 'أداة زجاجية',
        source: glass.location || 'مخزن الزجاجيات',
        unit: glass.unit || 'قطعة',
        quantityIn: qty,
        quantityOut: 0,
        balance: qty,
        value: '',
        notes: glass.status ? `الحالة: ${glass.status}` : '',
        sourceRecordId: sourceKey,
      })
    );
  });

  return results;
}

export function mapUsageLogsToRegister36_3Entries(
  logs: LabUsageLog[],
  existingSourceIds: Set<string>
): Array<Omit<OfficialRegistryEntry, 'createdAt' | 'updatedAt'>> {
  const results: Array<Omit<OfficialRegistryEntry, 'createdAt' | 'updatedAt'>> = [];

  for (const log of logs) {
    const sourceKey = `usage:36-3:${log.id}`;
    if (existingSourceIds.has(sourceKey)) continue;
    const toolsText =
      log.requestedTools?.trim() ||
      (log.consumedItems || [])
        .map((item) => `${item.name} (${item.quantity} ${item.unit})`)
        .join('، ');

    results.push(
      sanitizeOfficialRegistryDraft({
        id: `imp_36_3_${log.id}`.slice(0, 120),
        registerCode: '36-3',
        date: log.date || '',
        time: log.time || '',
        classGroup: log.className || log.groupName || '',
        labNumber: log.labNumber || '',
        teacherName: log.teacherName || '',
        subject: log.subject || '',
        lessonTitle: log.experimentTitle || '',
        requestedTools: toolsText,
        pickupSignature: log.signed === 'نعم' || log.status === 'in-use' || log.status === 'returned' ? 'تم التوقيع' : '',
        returnSignature: log.status === 'returned' ? 'تم الإرجاع' : '',
        notes: log.notes || '',
        sourceRecordId: sourceKey,
      })
    );
  }

  return results;
}

export type RegistryStatusFilter =
  | 'all'
  | 'active'
  | 'exited'
  | 'pending_return'
  | 'returned'
  | 'in_stock'
  | 'depleted';

export type RegistrySortDirection = 'asc' | 'desc';

export interface RegistrySortConfig {
  key: string;
  direction: RegistrySortDirection;
}

export function parseNumericMonetaryValue(raw?: string | number | null): number {
  if (raw === null || raw === undefined || raw === '') return 0;
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : 0;
  // Normalize Arabic-Indic digits to ASCII digits and strip spaces/currency text
  const normalized = String(raw)
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[\u066C,\s]/g, '')
    .replace(/\u066B/g, '.');
  const match = normalized.match(/-?\d+(?:\.\d+)?/);
  if (!match) return 0;
  const num = Number(match[0]);
  return Number.isFinite(num) ? num : 0;
}

function resolveEntryDateIso(entry: OfficialRegistryEntry): string {
  const raw = (entry.registrationDate || entry.date || '').trim();
  const match = raw.match(/^\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : '';
}

export function filterOfficialRegistryEntries(
  entries: OfficialRegistryEntry[],
  code: OfficialRegisterCode,
  searchTerm: string,
  subFilter: RegistryStatusFilter = 'all',
  dateFrom: string = '',
  dateTo: string = ''
): OfficialRegistryEntry[] {
  const q = normalizeArabicSearchText(searchTerm);
  const cleanFrom = dateFrom.trim();
  const cleanTo = dateTo.trim();

  return entries
    .filter((entry) => entry.registerCode === code)
    .filter((entry) => {
      if (code === '24-2' || code === '34-3') {
        const hasExit = Boolean(entry.exitInfo?.trim());
        if (subFilter === 'active' && hasExit) return false;
        if (subFilter === 'exited' && !hasExit) return false;
      } else if (code === '25-2') {
        const bal = Number(entry.balance ?? 0);
        if (subFilter === 'in_stock' && bal <= 0) return false;
        if (subFilter === 'depleted' && bal > 0) return false;
      } else if (code === '36-3') {
        const hasReturn = Boolean(entry.returnSignature?.trim());
        if (subFilter === 'returned' && !hasReturn) return false;
        if (subFilter === 'pending_return' && hasReturn) return false;
      }

      if (cleanFrom || cleanTo) {
        const entryIsoDate = resolveEntryDateIso(entry);
        if (!entryIsoDate) return false;
        if (cleanFrom && entryIsoDate < cleanFrom) return false;
        if (cleanTo && entryIsoDate > cleanTo) return false;
      }

      if (!q) return true;

      const haystack = normalizeArabicSearchText(
        [
          entry.registrationNumber,
          entry.registrationDate,
          entry.designation,
          entry.source,
          entry.value,
          entry.allocation,
          entry.exitInfo,
          entry.unit,
          entry.date,
          entry.time,
          entry.classGroup,
          entry.labNumber,
          entry.teacherName,
          entry.subject,
          entry.lessonTitle,
          entry.requestedTools,
          entry.pickupSignature,
          entry.returnSignature,
          entry.notes,
        ]
          .filter(Boolean)
          .join(' ')
      );

      return haystack.includes(q);
    });
}

export function sortOfficialRegistryEntries(
  entries: OfficialRegistryEntry[],
  sortConfig: RegistrySortConfig | null
): OfficialRegistryEntry[] {
  if (!sortConfig || !sortConfig.key) return [...entries];
  const { key, direction } = sortConfig;
  const factor = direction === 'asc' ? 1 : -1;

  return [...entries].sort((a, b) => {
    const rawA = (a as unknown as Record<string, unknown>)[key];
    const rawB = (b as unknown as Record<string, unknown>)[key];

    const emptyA = rawA === null || rawA === undefined || String(rawA).trim() === '';
    const emptyB = rawB === null || rawB === undefined || String(rawB).trim() === '';
    if (emptyA && emptyB) return 0;
    if (emptyA) return 1;
    if (emptyB) return -1;

    if (key === 'quantityIn' || key === 'quantityOut' || key === 'balance') {
      const nA = Number(rawA) || 0;
      const nB = Number(rawB) || 0;
      if (nA !== nB) return (nA - nB) * factor;
      return 0;
    }

    if (key === 'value') {
      const vA = parseNumericMonetaryValue(rawA as string | number);
      const vB = parseNumericMonetaryValue(rawB as string | number);
      if (vA !== vB) return (vA - vB) * factor;
    }

    const strA = String(rawA).trim();
    const strB = String(rawB).trim();
    return strA.localeCompare(strB, 'ar', { numeric: true, sensitivity: 'base' }) * factor;
  });
}

export interface PaginatedRegistryResult<T> {
  items: T[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  startIndex: number;
  endIndex: number;
}

export function paginateRegistryEntries<T>(
  items: T[],
  page: number,
  pageSize: number
): PaginatedRegistryResult<T> {
  const totalItems = items.length;
  if (totalItems === 0) {
    return {
      items: [],
      totalItems: 0,
      totalPages: 1,
      currentPage: 1,
      startIndex: 0,
      endIndex: 0,
    };
  }

  if (!Number.isFinite(pageSize) || pageSize <= 0) {
    return {
      items: [...items],
      totalItems,
      totalPages: 1,
      currentPage: 1,
      startIndex: 1,
      endIndex: totalItems,
    };
  }

  const safePageSize = Math.max(1, Math.floor(pageSize));
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const currentPage = Math.min(Math.max(1, Math.floor(page)), totalPages);
  const zeroStart = (currentPage - 1) * safePageSize;
  const sliced = items.slice(zeroStart, zeroStart + safePageSize);

  return {
    items: sliced,
    totalItems,
    totalPages,
    currentPage,
    startIndex: zeroStart + 1,
    endIndex: zeroStart + sliced.length,
  };
}

export interface OfficialRegisterSummary {
  totalEntries: number;
  activeCount: number;
  exitedCount: number;
  totalValueNumeric: number;
  totalIn: number;
  totalOut: number;
  totalBalance: number;
  signedPickupCount: number;
  signedReturnCount: number;
  pendingReturnCount: number;
}

export function computeOfficialRegisterSummary(
  entries: OfficialRegistryEntry[],
  code: OfficialRegisterCode
): OfficialRegisterSummary {
  const scoped = entries.filter((e) => e.registerCode === code);
  const totalEntries = scoped.length;
  let exitedCount = 0;
  let totalValueNumeric = 0;
  let totalIn = 0;
  let totalOut = 0;
  let totalBalance = 0;
  let signedPickupCount = 0;
  let signedReturnCount = 0;

  for (const e of scoped) {
    if (e.exitInfo?.trim()) exitedCount += 1;
    totalValueNumeric += parseNumericMonetaryValue(e.value);
    totalIn += Number(e.quantityIn ?? 0) || 0;
    totalOut += Number(e.quantityOut ?? 0) || 0;
    totalBalance += Number(e.balance ?? 0) || 0;
    if (e.pickupSignature?.trim()) signedPickupCount += 1;
    if (e.returnSignature?.trim()) signedReturnCount += 1;
  }

  return {
    totalEntries,
    activeCount: Math.max(0, totalEntries - exitedCount),
    exitedCount,
    totalValueNumeric: Number(totalValueNumeric.toFixed(2)),
    totalIn: Number(totalIn.toFixed(2)),
    totalOut: Number(totalOut.toFixed(2)),
    totalBalance: Number(totalBalance.toFixed(2)),
    signedPickupCount,
    signedReturnCount,
    pendingReturnCount: Math.max(0, totalEntries - signedReturnCount),
  };
}

export function buildDuplicateRegistryEntry(
  source: OfficialRegistryEntry,
  nextRegistrationNumber?: string
): Partial<OfficialRegistryEntry> {
  const { id: _id, sourceRecordId: _src, createdBy: _cb, createdAt: _ca, updatedAt: _ua, ...rest } =
    source;
  if (source.registerCode === '36-3') {
    return {
      ...rest,
      registerCode: '36-3',
      date: new Date().toISOString().split('T')[0],
      pickupSignature: '',
      returnSignature: '',
    };
  }
  return {
    ...rest,
    registerCode: source.registerCode,
    registrationNumber: nextRegistrationNumber || source.registrationNumber || '',
    designation: source.designation ? `${source.designation}` : '',
  };
}

export function buildOfficialRegisterTemplateRows(
  code: OfficialRegisterCode
): Array<Record<string, string | number>> {
  const today = new Date().toISOString().split('T')[0];
  if (code === '24-2') {
    return [
      {
        'رقم التسجيل': '001',
        'تاريخ التكفل بالتسجيل': today,
        'تعيين الشيء': 'طاولة مخبرية مقاومة للأحماض',
        'مصدره': 'ميزانية المؤسسة',
        'قيمته': '28000 دج',
        'التعيين': 'مخبر العلوم الفيزيائية 01',
        'خروجه': '',
        'ملاحظات': 'جديد',
      },
    ];
  }
  if (code === '34-3') {
    return [
      {
        'رقم التسجيل': '001',
        'تاريخ التكفل بالتسجيل': today,
        'تعيين الشيء': 'راسم الاهتزاز المهبطي الرقمي',
        'مصدره': 'مديرية التربية',
        'قيمته': '64000 دج',
        'التعيين': 'مخبر الفيزياء',
        'خروجه': '',
        'ملاحظات': 'صالح للاستعمال',
      },
    ];
  }
  if (code === '25-2') {
    return [
      {
        'رقم التسجيل': '001',
        'التاريخ': today,
        'تعيين المادة أو الشيء': 'حمض كلور الماء (HCl 1M)',
        'المصدر / السند': 'فاتورة رقم 14/2026',
        'الوحدة': 'لتر',
        'المداخل': 5,
        'المخارج': 1.5,
        'الرصيد الباقي': 3.5,
        'القيمة': '4500 دج',
        'ملاحظات': 'محفوظ بخزانة الأحماض',
      },
    ];
  }
  return [
    {
      'التاريخ': today,
      'الساعة': '08:00 - 09:00',
      'القسم أو الفوج': '2 ع ت 1 — الفوج أ',
      'رقم المخبر': '01',
      'إسم ولقب الأستاذ': 'أحمد بن علي',
      'المادة': 'العلوم الفيزيائية',
      'عنوان الدرس': 'المعايرة اللونية لحمض بواسطة أساس',
      'الوسائل المطلوبة': 'سحاحة مدرجة 25مل، بيشر 250مل، محلول NaOH',
      'توقيع الإستلام': 'تم التوقيع',
      'توقيع الإرجاع': '',
      'ملاحظات': '',
    },
  ];
}

const SPREADSHEET_HEADER_ALIASES: Record<string, keyof OfficialRegistryEntry> = {
  [normalizeArabicSearchText('رقم التسجيل')]: 'registrationNumber',
  registrationnumber: 'registrationNumber',
  [normalizeArabicSearchText('تاريخ التكفل بالتسجيل')]: 'registrationDate',
  [normalizeArabicSearchText('التاريخ')]: 'registrationDate',
  registrationdate: 'registrationDate',
  [normalizeArabicSearchText('تعيين الشيء')]: 'designation',
  [normalizeArabicSearchText('تعيين المادة أو الشيء')]: 'designation',
  [normalizeArabicSearchText('تعيين المادة او الشيء')]: 'designation',
  designation: 'designation',
  [normalizeArabicSearchText('مصدره')]: 'source',
  [normalizeArabicSearchText('المصدر')]: 'source',
  [normalizeArabicSearchText('المصدر / السند')]: 'source',
  source: 'source',
  [normalizeArabicSearchText('قيمته')]: 'value',
  [normalizeArabicSearchText('قیمته')]: 'value',
  [normalizeArabicSearchText('القيمة')]: 'value',
  value: 'value',
  [normalizeArabicSearchText('التعيين')]: 'allocation',
  [normalizeArabicSearchText('التعيين (المصلحة / المخبر)')]: 'allocation',
  allocation: 'allocation',
  [normalizeArabicSearchText('خروجه')]: 'exitInfo',
  exitinfo: 'exitInfo',
  [normalizeArabicSearchText('الوحدة')]: 'unit',
  unit: 'unit',
  [normalizeArabicSearchText('المداخل')]: 'quantityIn',
  quantityin: 'quantityIn',
  [normalizeArabicSearchText('المخارج')]: 'quantityOut',
  quantityout: 'quantityOut',
  [normalizeArabicSearchText('الرصيد الباقي')]: 'balance',
  [normalizeArabicSearchText('الرصيد')]: 'balance',
  balance: 'balance',
  [normalizeArabicSearchText('الساعة')]: 'time',
  time: 'time',
  [normalizeArabicSearchText('القسم أو الفوج')]: 'classGroup',
  [normalizeArabicSearchText('القسم او الفوج')]: 'classGroup',
  classgroup: 'classGroup',
  [normalizeArabicSearchText('رقم المخبر')]: 'labNumber',
  labnumber: 'labNumber',
  [normalizeArabicSearchText('إسم ولقب الأستاذ')]: 'teacherName',
  [normalizeArabicSearchText('اسم ولقب الأستاذ')]: 'teacherName',
  [normalizeArabicSearchText('اسم الأستاذ')]: 'teacherName',
  teachername: 'teacherName',
  [normalizeArabicSearchText('المادة')]: 'subject',
  subject: 'subject',
  [normalizeArabicSearchText('عنوان الدرس')]: 'lessonTitle',
  lessontitle: 'lessonTitle',
  [normalizeArabicSearchText('الوسائل المطلوبة')]: 'requestedTools',
  requestedtools: 'requestedTools',
  [normalizeArabicSearchText('توقيع الإستلام')]: 'pickupSignature',
  [normalizeArabicSearchText('توقيع الاستلام')]: 'pickupSignature',
  pickupsignature: 'pickupSignature',
  [normalizeArabicSearchText('توقيع الإرجاع')]: 'returnSignature',
  [normalizeArabicSearchText('توقيع الارجاع')]: 'returnSignature',
  returnsignature: 'returnSignature',
  [normalizeArabicSearchText('ملاحظات')]: 'notes',
  notes: 'notes',
};

export function parseSpreadsheetRowsToRegistryEntries(
  code: OfficialRegisterCode,
  rawRows: Array<Record<string, unknown>>,
  seedTimestamp: number = Date.now()
): Array<Omit<OfficialRegistryEntry, 'createdAt' | 'updatedAt'>> {
  const results: Array<Omit<OfficialRegistryEntry, 'createdAt' | 'updatedAt'>> = [];

  rawRows.forEach((row, index) => {
    const mapped: Partial<OfficialRegistryEntry> = {
      registerCode: code,
    };

    for (const [rawKey, rawVal] of Object.entries(row)) {
      if (rawVal === null || rawVal === undefined) continue;
      const trimmedVal = String(rawVal).trim();
      if (!trimmedVal) continue;

      const normKey = normalizeArabicSearchText(rawKey);
      let field = SPREADSHEET_HEADER_ALIASES[normKey];
      if (!field && normKey === 'date') field = 'date';
      if (code === '36-3' && field === 'registrationDate') {
        field = 'date';
      }
      if (!field) continue;

      if (field === 'quantityIn' || field === 'quantityOut' || field === 'balance') {
        const parsed = parseNumericMonetaryValue(trimmedVal);
        mapped[field] = parsed;
      } else {
        (mapped as Record<string, unknown>)[field] = trimmedVal;
      }
    }

    const hasMeaningfulContent =
      code === '36-3'
        ? Boolean(
            mapped.teacherName ||
              mapped.lessonTitle ||
              mapped.requestedTools ||
              mapped.classGroup ||
              mapped.date
          )
        : Boolean(mapped.designation || mapped.registrationNumber || mapped.notes);

    if (!hasMeaningfulContent) return;

    if (code === '25-2' && mapped.balance === undefined) {
      const qIn = Number(mapped.quantityIn ?? 0);
      const qOut = Number(mapped.quantityOut ?? 0);
      mapped.balance = Math.max(0, Number((qIn - qOut).toFixed(2)));
    }

    results.push(
      sanitizeOfficialRegistryDraft({
        ...mapped,
        id: `imp_xls_${code.replace('-', '_')}_${seedTimestamp}_${index}`,
        registerCode: code,
      })
    );
  });

  return results;
}

export function formatEntryCellValue(
  entry: OfficialRegistryEntry,
  columnKey: string
): string {
  const raw = (entry as unknown as Record<string, unknown>)[columnKey];
  if (raw === null || raw === undefined || raw === '') return '—';
  return String(raw);
}

export function buildOfficialRegisterPrintData(
  code: OfficialRegisterCode,
  entries: OfficialRegistryEntry[],
  meta: {
    directorate?: string;
    schoolDisplay?: string;
    academicYear?: string;
  }
): PrintPreviewData {
  const def = getOfficialRegisterDef(code);
  const subtitleParts = [
    def.classificationLabel,
    meta.directorate,
    meta.schoolDisplay,
    meta.academicYear ? `السنة الدراسية: ${meta.academicYear}` : undefined,
  ].filter(Boolean);

  return {
    title: `${def.title} (${def.classificationLabel})`,
    subtitle: subtitleParts.join(' · '),
    type: 'table',
    headers: def.columns.map((c) => c.label),
    rows: entries.map((entry) =>
      def.columns.map((c) => {
        const val = (entry as unknown as Record<string, unknown>)[c.key];
        return val === null || val === undefined || val === '' ? '—' : String(val);
      })
    ),
    suggestedOrientation: 'landscape',
  };
}

export function buildOfficialRegisterCsv(
  code: OfficialRegisterCode,
  entries: OfficialRegistryEntry[]
): string {
  const def = getOfficialRegisterDef(code);
  const escapeCsv = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const headers = def.columns.map((c) => escapeCsv(c.label)).join(',');
  const lines = entries.map((entry) =>
    def.columns
      .map((c) => {
        const val = (entry as unknown as Record<string, unknown>)[c.key];
        return escapeCsv(val ?? '');
      })
      .join(',')
  );
  return '\ufeff' + [headers, ...lines].join('\n');
}
