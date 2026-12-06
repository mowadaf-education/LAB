import {
  Equipment,
  EquipmentType,
  getEquipmentTypeLabel,
} from '../types/equipment';
import {
  classifyEquipmentType,
  resolveEffectiveEquipmentType,
} from './equipmentCategory';
import {
  GLASSWARE_CATALOG_DATA,
  matchGlasswareCatalogFromList,
} from '../data/glasswareCatalogData';

export type EquipmentSmartScope = 'selected' | 'missing' | 'all';

export interface EquipmentSmartUpdateOptions {
  scope: EquipmentSmartScope;
  overwriteExisting: boolean;
}

export interface EquipmentSmartSuggestion {
  id: string;
  smartNameAr: string;
  suggestedType: EquipmentType;
  suggestedLocation: string;
  smartDescriptionAr: string;
  imageKeyword: string;
}

export interface EquipmentSmartPatch {
  name: string;
  smartNameAr: string;
  type: EquipmentType;
  typeManuallySet: boolean;
  location: string;
  notes: string;
  smartDescriptionAr: string;
  imageKeyword: string;
}

export type EquipmentDiffFieldKey =
  | 'name'
  | 'type'
  | 'location'
  | 'notes'
  | 'smartNameAr';

export type EquipmentDiffStatus = 'added' | 'replaced' | 'unchanged';

export interface EquipmentFieldDiff {
  field: EquipmentDiffFieldKey;
  label: string;
  beforeRaw: string;
  afterRaw: string;
  beforeDisplay: string;
  afterDisplay: string;
  status: EquipmentDiffStatus;
  wasPreFilled: boolean;
}

export interface EquipmentDiffPreviewItem {
  item: Equipment;
  suggestion: EquipmentSmartSuggestion;
  draftPatch: EquipmentSmartPatch;
  approved: boolean;
  diffs: EquipmentFieldDiff[];
  addedCount: number;
  replacedCount: number;
  hasAnyChange: boolean;
}

export interface EquipmentDiffSummary {
  totalAnalyzed: number;
  withChanges: number;
  approvedWithChanges: number;
  addedFieldsCount: number;
  replacedFieldsCount: number;
  itemsWithReplacementsCount: number;
}

const GENERIC_NAME_PLACEHOLDERS = [
  'صنف بدون اسم',
  'وسيلة جديدة',
  'جهاز جديد',
  'بدون اسم',
];

const GENERIC_LOCATION_PLACEHOLDERS = [
  'مخبر',
  'المخبر',
  'مخبر العلوم',
  'غير محدد',
  'المخزن',
];

export function isBlankOrPlaceholderValue(
  value: string | undefined | null,
  placeholders: readonly string[] = []
): boolean {
  const clean = String(value ?? '').trim();
  if (!clean) return true;
  if (clean === '---' || clean === '-' || clean === '—' || clean === 'N/A') {
    return true;
  }
  return placeholders.some((p) => p.trim() === clean);
}

export function isEquipmentMissingInfo(item: Partial<Equipment>): boolean {
  const effectiveType = resolveEffectiveEquipmentType(item);
  return (
    isBlankOrPlaceholderValue(item.name, GENERIC_NAME_PLACEHOLDERS) ||
    isBlankOrPlaceholderValue(item.smartNameAr) ||
    effectiveType === 'other' ||
    isBlankOrPlaceholderValue(item.location, GENERIC_LOCATION_PLACEHOLDERS) ||
    isBlankOrPlaceholderValue(item.notes) ||
    isBlankOrPlaceholderValue(item.imageKeyword)
  );
}

export function selectEquipmentSmartUpdateTargets<T extends Partial<Equipment> & { id: string }>(
  items: readonly T[],
  selectedIds: readonly string[],
  scope: EquipmentSmartScope
): T[] {
  let candidates: T[];
  if (scope === 'selected' && selectedIds.length > 0) {
    const selectedSet = new Set(selectedIds);
    candidates = items.filter((item) => selectedSet.has(item.id));
  } else if (scope === 'missing') {
    candidates = items.filter((item) => isEquipmentMissingInfo(item));
  } else {
    candidates = [...items];
  }

  return candidates.filter((item) =>
    Boolean((item.name || '').trim() || (item.smartNameAr || '').trim())
  );
}

function getDefaultLocationForType(type: EquipmentType): string {
  switch (type) {
    case 'glassware':
      return 'خزانة الزجاجيات';
    case 'optics':
      return 'خزانة الأجهزة البصرية';
    case 'measurement':
      return 'خزانة أجهزة القياس والموازين';
    case 'it_exao':
      return 'خزانة العتاد المعلوماتي وExAO';
    case 'biology':
      return 'خزانة علوم الطبيعة والتشريح';
    case 'safety':
      return 'ركن الأمن والسلامة المخبرية';
    case 'furniture':
      return 'قاعة المخبر والتحضير';
    case 'tools':
      return 'خزانة الأدوات والمستلزمات';
    case 'tech':
      return 'خزانة الأجهزة التقنية والكهربائية';
    default:
      return 'مخبر العلوم — الخزانة العامة';
  }
}

function getDefaultDescriptionForType(name: string, type: EquipmentType): string {
  const cleanName = name.trim() || 'وسيلة تعليمية';
  switch (type) {
    case 'optics':
      return `${cleanName} — أداة بصرية مخبرية تُحفظ بعيداً عن الغبار والرطوبة وتُنظف عدساتها بورق بصري خاص بعد كل حصة.`;
    case 'measurement':
      return `${cleanName} — جهاز قياس مخبري دقيق يُراعى في حفظه المعايرة الدورية وتجنب الصدمات والحرارة المرتفعة.`;
    case 'it_exao':
      return `${cleanName} — تجهيز تجريبي رقمي (ExAO/إعلام آلي) يُفحص توصيله الكهربائي ولواقطه قبل الاستخدام ويُحفظ في مكان جاف.`;
    case 'biology':
      return `${cleanName} — وسيلة تعليمية لعلوم الطبيعة والحياة تُستعمل للتوضيح التجريبي وتُنظف وتُحفظ بعناية بعد الاستعمال.`;
    case 'safety':
      return `${cleanName} — تجهيز للوقاية والأمن المخبري يجب إبقاؤه في متناول اليد وفحص صلاحيته وجاهزيته دورياً.`;
    case 'furniture':
      return `${cleanName} — تجهيز وأثاث مخبري مخصص لتهيئة فضاء العمل التجريبي وتنظيم الوسائل بأمان.`;
    case 'tools':
      return `${cleanName} — أداة مساعدة للأعمال المخبرية تُنظف وتُجفف وتُعاد إلى موضعها المخصص بعد نهاية الحصة.`;
    case 'tech':
      return `${cleanName} — جهاز تقني وكهربائي مخبري يُتحقق من التوتر الكهربائي المناسب وتوصيلاته قبل التشغيل.`;
    default:
      return `${cleanName} — وسيلة مخبرية تعليمية تُستخدم في الأعمال التطبيقية وتُحفظ في مكان آمن ومناسب بعد الاستعمال.`;
  }
}

function getDefaultImageKeywordForType(type: EquipmentType): string {
  switch (type) {
    case 'glassware':
      return 'laboratory glassware flask beaker';
    case 'optics':
      return 'optical microscope prism laboratory';
    case 'measurement':
      return 'laboratory digital balance measuring instrument';
    case 'it_exao':
      return 'science data logger sensor interface';
    case 'biology':
      return 'biology anatomical model laboratory';
    case 'safety':
      return 'laboratory safety equipment goggles extinguisher';
    case 'furniture':
      return 'science laboratory workbench cabinet';
    case 'tools':
      return 'bunsen burner laboratory clamp tools';
    case 'tech':
      return 'oscilloscope power supply electronics lab';
    default:
      return 'science laboratory equipment apparatus';
  }
}

export function buildEquipmentLocalFallbackSuggestion(
  item: Partial<Equipment> & { id: string }
): EquipmentSmartSuggestion {
  const baseName = (item.name || item.smartNameAr || 'وسيلة تعليمية').trim();
  const inferredType = classifyEquipmentType({
    name: baseName,
    smartNameAr: item.smartNameAr,
    smartDescriptionAr: item.smartDescriptionAr || item.notes,
    imageKeyword: item.imageKeyword,
    rawType: item.type,
  });

  if (inferredType === 'glassware') {
    const glassMatch = matchGlasswareCatalogFromList(
      GLASSWARE_CATALOG_DATA,
      baseName,
      item.smartNameAr
    );
    return {
      id: item.id,
      smartNameAr: glassMatch.nameAr || baseName,
      suggestedType: 'glassware',
      suggestedLocation: glassMatch.defaultLocation || 'خزانة الزجاجيات',
      smartDescriptionAr: [glassMatch.material, glassMatch.careAndSafety]
        .filter(Boolean)
        .join(' · ')
        .slice(0, 240) || getDefaultDescriptionForType(baseName, 'glassware'),
      imageKeyword: glassMatch.designationFr || 'laboratory glassware',
    };
  }

  return {
    id: item.id,
    smartNameAr: (item.smartNameAr || baseName).trim(),
    suggestedType: inferredType,
    suggestedLocation: getDefaultLocationForType(inferredType),
    smartDescriptionAr: getDefaultDescriptionForType(baseName, inferredType),
    imageKeyword: getDefaultImageKeywordForType(inferredType),
  };
}

export function normalizeEquipmentSuggestion(
  item: Partial<Equipment> & { id: string },
  raw?:
    | (Omit<Partial<EquipmentSmartSuggestion>, 'suggestedType'> & {
        suggestedType?: string;
      })
    | null
): EquipmentSmartSuggestion {
  const fallback = buildEquipmentLocalFallbackSuggestion(item);
  if (!raw) return fallback;

  const cleanSmartName = (raw.smartNameAr || '').trim() || fallback.smartNameAr;
  const cleanDescription =
    (raw.smartDescriptionAr || '').trim() || fallback.smartDescriptionAr;
  const cleanLocation =
    (raw.suggestedLocation || '').trim() || fallback.suggestedLocation;
  const cleanKeyword = (raw.imageKeyword || '').trim() || fallback.imageKeyword;

  const resolvedType = classifyEquipmentType({
    name: item.name,
    smartNameAr: cleanSmartName,
    smartDescriptionAr: cleanDescription,
    imageKeyword: cleanKeyword,
    rawType: raw.suggestedType || item.type,
    forceReclassify: true,
  });

  return {
    id: item.id,
    smartNameAr: cleanSmartName,
    suggestedType: resolvedType !== 'other' ? resolvedType : fallback.suggestedType,
    suggestedLocation: cleanLocation,
    smartDescriptionAr: cleanDescription,
    imageKeyword: cleanKeyword,
  };
}

function pickStringField(
  existingValue: string | undefined,
  suggestedValue: string | undefined,
  overwriteExisting: boolean,
  placeholders: readonly string[] = []
): string {
  const cleanExisting = String(existingValue ?? '').trim();
  const cleanSuggested = String(suggestedValue ?? '').trim();

  if (overwriteExisting) {
    return cleanSuggested || cleanExisting;
  }

  if (isBlankOrPlaceholderValue(cleanExisting, placeholders)) {
    return cleanSuggested || cleanExisting;
  }

  return cleanExisting;
}

export function buildEquipmentSmartUpdatePatch(
  existing: Partial<Equipment>,
  suggestion: EquipmentSmartSuggestion,
  overwriteExisting: boolean
): EquipmentSmartPatch {
  const currentType = resolveEffectiveEquipmentType(existing);
  const existingNoteText = (existing.notes || existing.smartDescriptionAr || '').trim();

  const nextName = pickStringField(
    existing.name,
    suggestion.smartNameAr,
    overwriteExisting,
    GENERIC_NAME_PLACEHOLDERS
  );

  const nextSmartNameAr = pickStringField(
    existing.smartNameAr,
    suggestion.smartNameAr,
    overwriteExisting
  );

  let nextType: EquipmentType = currentType;
  let nextTypeManuallySet = Boolean(existing.typeManuallySet);

  if (overwriteExisting) {
    if (suggestion.suggestedType && suggestion.suggestedType !== 'other') {
      nextType = suggestion.suggestedType;
      nextTypeManuallySet = false;
    }
  } else if (
    (!existing.typeManuallySet || currentType === 'other') &&
    currentType === 'other' &&
    suggestion.suggestedType &&
    suggestion.suggestedType !== 'other'
  ) {
    nextType = suggestion.suggestedType;
    nextTypeManuallySet = false;
  }

  const nextLocation = pickStringField(
    existing.location,
    suggestion.suggestedLocation,
    overwriteExisting,
    GENERIC_LOCATION_PLACEHOLDERS
  );

  const nextNotes = pickStringField(
    existingNoteText,
    suggestion.smartDescriptionAr,
    overwriteExisting
  );

  const nextSmartDescription = pickStringField(
    existing.smartDescriptionAr || existing.notes,
    suggestion.smartDescriptionAr,
    overwriteExisting
  );

  const nextImageKeyword = pickStringField(
    existing.imageKeyword,
    suggestion.imageKeyword,
    overwriteExisting
  );

  return {
    name: nextName,
    smartNameAr: nextSmartNameAr,
    type: nextType,
    typeManuallySet: nextTypeManuallySet,
    location: nextLocation,
    notes: nextNotes,
    smartDescriptionAr: nextSmartDescription || nextNotes,
    imageKeyword: nextImageKeyword,
  };
}

function buildSingleDiff(
  field: EquipmentDiffFieldKey,
  label: string,
  beforeRaw: string,
  afterRaw: string,
  placeholders: readonly string[] = [],
  formatter?: (val: string) => string
): EquipmentFieldDiff {
  const cleanBefore = beforeRaw.trim();
  const cleanAfter = afterRaw.trim();
  const isMissingBefore = isBlankOrPlaceholderValue(cleanBefore, placeholders);

  const beforeDisplay = formatter
    ? formatter(cleanBefore)
    : isBlankOrPlaceholderValue(cleanBefore)
    ? 'غير معبأة'
    : cleanBefore;
  const afterDisplay = formatter
    ? formatter(cleanAfter)
    : cleanAfter || 'غير معبأة';

  let status: EquipmentDiffStatus = 'unchanged';
  if (cleanBefore !== cleanAfter && cleanAfter) {
    status = isMissingBefore ? 'added' : 'replaced';
  }

  return {
    field,
    label,
    beforeRaw: cleanBefore,
    afterRaw: cleanAfter,
    beforeDisplay,
    afterDisplay,
    status,
    wasPreFilled: status === 'replaced',
  };
}

export function computeEquipmentFieldDiffs(
  existing: Partial<Equipment>,
  patch: EquipmentSmartPatch
): EquipmentFieldDiff[] {
  const currentEffectiveType = resolveEffectiveEquipmentType(existing);
  const existingNoteText = (existing.notes || existing.smartDescriptionAr || '').trim();

  const diffs: EquipmentFieldDiff[] = [
    buildSingleDiff(
      'name',
      'تعيين الشيء (التسمية الرسمية)',
      existing.name || '',
      patch.name,
      GENERIC_NAME_PLACEHOLDERS
    ),
    buildSingleDiff(
      'type',
      'الصنف / التصنيف',
      currentEffectiveType,
      patch.type,
      ['other'],
      (val) => getEquipmentTypeLabel(val)
    ),
    buildSingleDiff(
      'location',
      'التعيين (مكان الحفظ)',
      existing.location || '',
      patch.location,
      GENERIC_LOCATION_PLACEHOLDERS
    ),
    buildSingleDiff(
      'notes',
      'الملاحظات والمواصفات العلمية',
      existingNoteText,
      patch.notes
    ),
  ];

  // Include smartNameAr only if it differs from primary name or is newly changed independently
  if (
    patch.smartNameAr.trim() !== patch.name.trim() ||
    (existing.smartNameAr || '').trim() !== patch.smartNameAr.trim()
  ) {
    diffs.push(
      buildSingleDiff(
        'smartNameAr',
        'التسمية العلمية الموحّدة',
        existing.smartNameAr || '',
        patch.smartNameAr
      )
    );
  }

  return diffs;
}

export function hasEquipmentPatchChanges(
  existing: Partial<Equipment>,
  patch: EquipmentSmartPatch
): boolean {
  const currentType = resolveEffectiveEquipmentType(existing);
  const existingNotes = (existing.notes || '').trim();
  const existingSmartDesc = (existing.smartDescriptionAr || '').trim();

  return (
    (existing.name || '').trim() !== patch.name.trim() ||
    (existing.smartNameAr || '').trim() !== patch.smartNameAr.trim() ||
    currentType !== patch.type ||
    (existing.location || '').trim() !== patch.location.trim() ||
    existingNotes !== patch.notes.trim() ||
    existingSmartDesc !== patch.smartDescriptionAr.trim() ||
    (existing.imageKeyword || '').trim() !== patch.imageKeyword.trim()
  );
}

export function createEquipmentDiffPreviewItem(
  item: Equipment,
  suggestion: EquipmentSmartSuggestion,
  overwriteExisting: boolean,
  customPatch?: EquipmentSmartPatch,
  customApproved?: boolean
): EquipmentDiffPreviewItem {
  const draftPatch =
    customPatch || buildEquipmentSmartUpdatePatch(item, suggestion, overwriteExisting);
  const diffs = computeEquipmentFieldDiffs(item, draftPatch);
  const addedCount = diffs.filter((d) => d.status === 'added').length;
  const replacedCount = diffs.filter((d) => d.status === 'replaced').length;
  const hasAnyChange =
    addedCount > 0 || replacedCount > 0 || hasEquipmentPatchChanges(item, draftPatch);

  return {
    item,
    suggestion,
    draftPatch,
    approved: customApproved !== undefined ? customApproved : hasAnyChange,
    diffs,
    addedCount,
    replacedCount,
    hasAnyChange,
  };
}

export function summarizeEquipmentDiffItems(
  items: readonly EquipmentDiffPreviewItem[]
): EquipmentDiffSummary {
  let withChanges = 0;
  let approvedWithChanges = 0;
  let addedFieldsCount = 0;
  let replacedFieldsCount = 0;
  let itemsWithReplacementsCount = 0;

  for (const entry of items) {
    if (entry.hasAnyChange) {
      withChanges += 1;
      if (entry.approved) {
        approvedWithChanges += 1;
      }
    }
    addedFieldsCount += entry.addedCount;
    replacedFieldsCount += entry.replacedCount;
    if (entry.replacedCount > 0) {
      itemsWithReplacementsCount += 1;
    }
  }

  return {
    totalAnalyzed: items.length,
    withChanges,
    approvedWithChanges,
    addedFieldsCount,
    replacedFieldsCount,
    itemsWithReplacementsCount,
  };
}
