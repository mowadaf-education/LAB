import { GlasswareCatalogTemplate, GlasswareImageKey } from '../data/glasswareCatalogData';
import {
  extractCapacitiesFromText,
  findStrongCatalogMatch,
} from './glasswareModelsUtils';

export type GlasswareSmartScope = 'missing' | 'all' | 'selected';

export interface GlasswareSmartUpdateOptions {
  scope: GlasswareSmartScope;
  overwriteExisting: boolean;
  updateImages?: boolean;
}

export interface GlasswareUpdateableFields {
  id: string;
  nameAr?: string;
  designationFr?: string;
  type?: string;
  unit?: string;
  location?: string;
  notes?: string;
  imageKey?: GlasswareImageKey;
  imageUrl?: string;
  quantity?: number;
  status?: string;
}

export interface GlasswareSmartSuggestion {
  id: string;
  nameAr: string;
  designationFr: string;
  type: string;
  unit: string;
  location: string;
  notes: string;
  imageKey?: GlasswareImageKey;
}

export interface GlasswareSmartPatch {
  nameAr: string;
  designationFr: string;
  type: string;
  unit: string;
  location: string;
  notes: string;
  imageKey?: GlasswareImageKey;
  imageUrl?: string;
}

function isBlankOrPlaceholder(value: string | undefined, placeholders: string[] = []): boolean {
  const clean = (value || '').trim();
  if (!clean) return true;
  if (clean === '—' || clean === '-') return true;
  return placeholders.some((p) => p.trim() === clean);
}

export function isGlasswareMissingInfo(item: GlasswareUpdateableFields): boolean {
  return (
    isBlankOrPlaceholder(item.nameAr) ||
    isBlankOrPlaceholder(item.designationFr) ||
    isBlankOrPlaceholder(item.type, ['أخرى']) ||
    isBlankOrPlaceholder(item.unit) ||
    isBlankOrPlaceholder(item.location, ['خزانة الزجاجيات']) ||
    isBlankOrPlaceholder(item.notes)
  );
}

export function selectGlasswareSmartUpdateTargets<T extends GlasswareUpdateableFields>(
  items: T[],
  selectedIds: string[],
  scope: GlasswareSmartScope
): T[] {
  let candidates: T[];
  if (scope === 'selected' && selectedIds.length > 0) {
    const selectedSet = new Set(selectedIds);
    candidates = items.filter((item) => selectedSet.has(item.id));
  } else if (scope === 'missing') {
    candidates = items.filter((item) => isGlasswareMissingInfo(item));
  } else {
    candidates = [...items];
  }

  return candidates.filter(
    (item) => Boolean((item.nameAr || '').trim() || (item.designationFr || '').trim())
  );
}

export function buildGlasswareCatalogFallbackSuggestion(
  item: GlasswareUpdateableFields,
  catalog: GlasswareCatalogTemplate[]
): GlasswareSmartSuggestion | null {
  const matched = findStrongCatalogMatch(
    catalog,
    item.nameAr || '',
    item.designationFr || '',
    item.type
  );
  if (!matched) return null;
  const match = matched.template;

  const caps = extractCapacitiesFromText(`${item.nameAr || ''} ${item.designationFr || ''}`);
  const capSuffix = caps.length > 0 ? caps[0] : '';

  const nameAr =
    capSuffix && !match.nameAr.includes(capSuffix)
      ? `${match.nameAr} ${capSuffix}`
      : match.nameAr;

  const designationFr =
    capSuffix && !match.designationFr.includes(capSuffix)
      ? `${match.designationFr} (${capSuffix})`
      : match.designationFr;

  const notes = [match.material, match.thermalResistance, match.careAndSafety]
    .filter(Boolean)
    .join(' · ')
    .slice(0, 260);

  return {
    id: item.id,
    nameAr,
    designationFr,
    type: match.type,
    unit: match.defaultUnit || 'قطعة',
    location: match.defaultLocation || 'خزانة الزجاجيات',
    notes,
    imageKey: match.imageKey,
  };
}

function pickUpdatedField(
  existingValue: string | undefined,
  suggestedValue: string | undefined,
  overwriteExisting: boolean,
  placeholders: string[] = []
): string {
  const cleanSuggested = (suggestedValue || '').trim();
  const cleanExisting = (existingValue || '').trim();

  if (overwriteExisting) {
    return cleanSuggested || cleanExisting;
  }

  if (isBlankOrPlaceholder(cleanExisting, placeholders)) {
    return cleanSuggested || cleanExisting;
  }

  return cleanExisting;
}

export function buildGlasswareSmartUpdatePatch(
  existing: GlasswareUpdateableFields,
  suggestion: Partial<GlasswareSmartSuggestion>,
  overwriteExisting: boolean,
  options?: { updateImages?: boolean }
): GlasswareSmartPatch {
  const patch: GlasswareSmartPatch = {
    nameAr: pickUpdatedField(existing.nameAr, suggestion.nameAr, overwriteExisting),
    designationFr: pickUpdatedField(
      existing.designationFr,
      suggestion.designationFr,
      overwriteExisting
    ),
    type: pickUpdatedField(existing.type, suggestion.type, overwriteExisting, ['أخرى']),
    unit: pickUpdatedField(existing.unit, suggestion.unit, overwriteExisting),
    location: pickUpdatedField(
      existing.location,
      suggestion.location,
      overwriteExisting,
      ['خزانة الزجاجيات']
    ),
    notes: pickUpdatedField(existing.notes, suggestion.notes, overwriteExisting),
  };

  if (suggestion.imageKey) {
    if (overwriteExisting || options?.updateImages || !existing.imageKey) {
      patch.imageKey = suggestion.imageKey;
    } else {
      patch.imageKey = existing.imageKey;
    }
  } else if (existing.imageKey) {
    patch.imageKey = existing.imageKey;
  }

  return patch;
}

export function hasGlasswarePatchChanges(
  existing: GlasswareUpdateableFields,
  patch: GlasswareSmartPatch
): boolean {
  return (
    (existing.nameAr || '').trim() !== patch.nameAr.trim() ||
    (existing.designationFr || '').trim() !== patch.designationFr.trim() ||
    (existing.type || '').trim() !== patch.type.trim() ||
    (existing.unit || '').trim() !== patch.unit.trim() ||
    (existing.location || '').trim() !== patch.location.trim() ||
    (existing.notes || '').trim() !== patch.notes.trim() ||
    (Boolean(patch.imageKey) && patch.imageKey !== existing.imageKey)
  );
}
