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
  buildEquipmentLocalFallbackSuggestion,
  isBlankOrPlaceholderValue,
} from './equipmentSmartUpdateUtils';
import type { EquipmentImageSuggestionCandidate } from './equipmentImageSuggestionUtils';

export type SmartEditFieldKey =
  | 'imageUrl'
  | 'name'
  | 'smartNameAr'
  | 'imageKeyword'
  | 'type'
  | 'location'
  | 'smartDescriptionAr'
  | 'notes';

export interface SmartEditSuggestionField {
  key: SmartEditFieldKey;
  label: string;
  currentValue: string;
  currentDisplay: string;
  suggestedValue: string;
  suggestedDisplay: string;
  changeType: 'add' | 'improve';
  selected: boolean;
  imageCandidate?: EquipmentImageSuggestionCandidate;
  imageCandidates?: EquipmentImageSuggestionCandidate[];
}

export interface SmartEditSuggestionBundle {
  source: 'ai' | 'catalog';
  summaryAr: string;
  usedPhotoAnalysis: boolean;
  fields: SmartEditSuggestionField[];
}

export interface RawSmartEditPayload {
  name?: string;
  smartNameAr?: string;
  imageKeyword?: string;
  suggestedType?: string;
  suggestedLocation?: string;
  smartDescriptionAr?: string;
  notes?: string;
  summaryAr?: string;
  suggestedImageUrl?: string;
  imageCandidates?: EquipmentImageSuggestionCandidate[];
}

const GENERIC_NAME_SET = [
  'صنف بدون اسم',
  'وسيلة جديدة',
  'جهاز جديد',
  'بدون اسم',
];

const GENERIC_LOCATION_SET = [
  'مخبر',
  'المخبر',
  'مخبر العلوم',
  'غير محدد',
  'المخزن',
];

export function buildLocalEquipmentFormSuggestion(
  draft: Partial<Equipment>,
  imageCandidates?: EquipmentImageSuggestionCandidate[]
): RawSmartEditPayload {
  const local = buildEquipmentLocalFallbackSuggestion({
    ...draft,
    id: draft.id || 'draft',
  });

  const cleanName = (draft.name || '').trim();
  const effectiveName = cleanName || local.smartNameAr;

  return {
    name: effectiveName,
    smartNameAr: local.smartNameAr,
    imageKeyword: local.imageKeyword,
    suggestedType: local.suggestedType,
    suggestedLocation: local.suggestedLocation,
    smartDescriptionAr: local.smartDescriptionAr,
    notes: (draft.notes || '').trim() || local.smartDescriptionAr,
    suggestedImageUrl: imageCandidates?.[0]?.fullUrl,
    imageCandidates,
    summaryAr:
      'تم توليد اقتراحات فورية اعتماداً على التصنيف المخبري وكتالوج الوسائل التعليمية المحلي.',
  };
}

function buildSuggestionField(params: {
  key: SmartEditFieldKey;
  label: string;
  currentRaw: string;
  suggestedRaw: string;
  placeholders?: readonly string[];
  formatDisplay?: (val: string) => string;
}): SmartEditSuggestionField | null {
  const currentValue = params.currentRaw.trim();
  const suggestedValue = params.suggestedRaw.trim();

  if (!suggestedValue || currentValue === suggestedValue) {
    return null;
  }

  const isMissing = isBlankOrPlaceholderValue(currentValue, params.placeholders || []);
  const currentDisplay = params.formatDisplay
    ? params.formatDisplay(currentValue)
    : isBlankOrPlaceholderValue(currentValue)
    ? 'غير معبأ'
    : currentValue;

  const suggestedDisplay = params.formatDisplay
    ? params.formatDisplay(suggestedValue)
    : suggestedValue;

  return {
    key: params.key,
    label: params.label,
    currentValue,
    currentDisplay,
    suggestedValue,
    suggestedDisplay,
    changeType: isMissing ? 'add' : 'improve',
    selected: true,
  };
}

export function buildSmartEditSuggestionBundle(
  draft: Partial<Equipment>,
  raw: RawSmartEditPayload,
  meta: {
    source: 'ai' | 'catalog';
    usedPhotoAnalysis?: boolean;
    includeImageSuggestionWhenPresent?: boolean;
  }
): SmartEditSuggestionBundle {
  const currentEffectiveType =
    (draft.type as EquipmentType | undefined) || resolveEffectiveEquipmentType(draft);
  const resolvedType = classifyEquipmentType({
    name: raw.name || draft.name,
    smartNameAr: raw.smartNameAr || draft.smartNameAr,
    smartDescriptionAr: raw.smartDescriptionAr || draft.smartDescriptionAr,
    imageKeyword: raw.imageKeyword || draft.imageKeyword,
    rawType: raw.suggestedType || draft.type,
    forceReclassify: true,
  });

  const targetType: EquipmentType =
    resolvedType !== 'other'
      ? resolvedType
      : (raw.suggestedType as EquipmentType) || currentEffectiveType;

  const currentImageUrl = (draft.imageUrl || '').trim();
  const candidatesList = Array.isArray(raw.imageCandidates)
    ? raw.imageCandidates.filter((c) => Boolean(c && (c.fullUrl || c.thumbUrl)))
    : [];
  const primaryImageCandidate =
    candidatesList[0] ||
    (raw.suggestedImageUrl && raw.suggestedImageUrl.trim()
      ? {
          id: 'suggested_photo',
          title: raw.smartNameAr || raw.name || draft.name || 'صورة مقترحة للجهاز',
          thumbUrl: raw.suggestedImageUrl.trim(),
          fullUrl: raw.suggestedImageUrl.trim(),
          sourceName: 'Web' as const,
        }
      : undefined);

  const shouldIncludeImageField = Boolean(
    primaryImageCandidate &&
      (!currentImageUrl || meta.includeImageSuggestionWhenPresent) &&
      primaryImageCandidate.fullUrl !== currentImageUrl
  );

  const imageField: SmartEditSuggestionField | null =
    shouldIncludeImageField && primaryImageCandidate
      ? {
          key: 'imageUrl',
          label: 'صورة الجهاز أو العتاد المخبري',
          currentValue: currentImageUrl,
          currentDisplay: currentImageUrl ? 'صورة حالية مرفقة' : 'بدون صورة حالياً',
          suggestedValue: primaryImageCandidate.fullUrl,
          suggestedDisplay: primaryImageCandidate.title,
          changeType: currentImageUrl ? 'improve' : 'add',
          selected: true,
          imageCandidate: primaryImageCandidate,
          imageCandidates:
            candidatesList.length > 0 ? candidatesList : [primaryImageCandidate],
        }
      : null;

  const candidates: Array<SmartEditSuggestionField | null> = [
    imageField,
    buildSuggestionField({
      key: 'name',
      label: 'تعيين الشيء / اسم الوسيلة',
      currentRaw: draft.name || '',
      suggestedRaw: raw.name || '',
      placeholders: GENERIC_NAME_SET,
    }),
    buildSuggestionField({
      key: 'type',
      label: 'الصنف / التصنيف',
      currentRaw: currentEffectiveType,
      suggestedRaw: targetType,
      placeholders: ['other'],
      formatDisplay: (v) => getEquipmentTypeLabel(v),
    }),
    buildSuggestionField({
      key: 'smartNameAr',
      label: 'التسمية العلمية الموحّدة (عربي)',
      currentRaw: draft.smartNameAr || '',
      suggestedRaw: raw.smartNameAr || '',
    }),
    buildSuggestionField({
      key: 'imageKeyword',
      label: 'التسمية الأجنبية / الكلمة المفتاحية',
      currentRaw: draft.imageKeyword || '',
      suggestedRaw: raw.imageKeyword || '',
    }),
    buildSuggestionField({
      key: 'location',
      label: 'التعيين / مكان التواجد',
      currentRaw: draft.location || '',
      suggestedRaw: raw.suggestedLocation || '',
      placeholders: GENERIC_LOCATION_SET,
    }),
    buildSuggestionField({
      key: 'smartDescriptionAr',
      label: 'الوصف التقني والمواصفات العلمية',
      currentRaw: draft.smartDescriptionAr || '',
      suggestedRaw: raw.smartDescriptionAr || '',
    }),
    buildSuggestionField({
      key: 'notes',
      label: 'ملاحظات إضافية',
      currentRaw: draft.notes || '',
      suggestedRaw: raw.notes || '',
    }),
  ];

  const fields = candidates.filter(
    (entry): entry is SmartEditSuggestionField => entry !== null
  );

  return {
    source: meta.source,
    summaryAr:
      (raw.summaryAr || '').trim() ||
      (fields.length > 0
        ? `تم اقتراح ${fields.length} تعديلات ذكية لتحسين دقة واكتمال بطاقة الوسيلة.`
        : 'البيانات الحالية مكتملة ومتوافقة ولا تحتاج تعديلات إضافية.'),
    usedPhotoAnalysis: Boolean(meta.usedPhotoAnalysis),
    fields,
  };
}

export function applySmartEditSuggestions(
  prevDraft: Partial<Equipment>,
  fields: readonly SmartEditSuggestionField[]
): Partial<Equipment> {
  const next: Partial<Equipment> = { ...prevDraft };

  for (const field of fields) {
    if (!field.selected) continue;
    const cleanVal = field.suggestedValue.trim();
    if (!cleanVal) continue;

    switch (field.key) {
      case 'imageUrl':
        next.imageUrl = cleanVal;
        break;
      case 'name':
        next.name = cleanVal;
        break;
      case 'smartNameAr':
        next.smartNameAr = cleanVal;
        break;
      case 'imageKeyword':
        next.imageKeyword = cleanVal;
        break;
      case 'type':
        next.type = cleanVal as EquipmentType;
        next.typeManuallySet = false;
        break;
      case 'location':
        next.location = cleanVal;
        break;
      case 'smartDescriptionAr':
        next.smartDescriptionAr = cleanVal;
        break;
      case 'notes':
        next.notes = cleanVal;
        break;
    }
  }

  return next;
}
