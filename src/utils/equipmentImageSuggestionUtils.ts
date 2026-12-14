import {
  GLASSWARE_CATALOG_DATA,
  GlasswareImageKey,
  scoreGlasswareCatalogMatch,
} from '../data/glasswareCatalogData';
import { Equipment } from '../types/equipment';
import { WebImageSearchResult } from './webImageSearchUtils';

export const STUDIO_ISOLATED_LABEL = 'صورة مخصصة (معزولة استوديو)';

export interface EquipmentImageSuggestionCandidate {
  id: string;
  title: string;
  thumbUrl: string;
  fullUrl: string;
  sourceName: 'الكتالوج المحلي' | 'Wikipedia' | 'Wikimedia Commons' | 'Openverse' | 'Web';
  studioStyleLabel?: string;
  isStudioIsolated?: boolean;
  isBundledStudio?: boolean;
  studioImageKey?: GlasswareImageKey;
  sourcePageUrl?: string;
  license?: string;
}

export function markCandidateAsStudioIsolated(
  candidate: EquipmentImageSuggestionCandidate,
  studioDataUrl: string
): EquipmentImageSuggestionCandidate {
  return {
    ...candidate,
    thumbUrl: studioDataUrl,
    fullUrl: studioDataUrl,
    isStudioIsolated: true,
    studioStyleLabel: STUDIO_ISOLATED_LABEL,
  };
}

export interface StudioCatalogImageMatch {
  id: string;
  imageKey: GlasswareImageKey;
  titleAr: string;
  titleFr: string;
  score: number;
}

const MIN_STUDIO_MATCH_SCORE = 20;

/**
 * Finds genuine local studio catalog matches for a laboratory equipment item without
 * pulling static image binaries (pure metadata/scoring logic, Node-test safe).
 */
export function findMatchedStudioCatalogEntries(
  draft: Partial<Pick<Equipment, 'name' | 'smartNameAr' | 'imageKeyword' | 'smartDescriptionAr'>>,
  maxResults = 3
): StudioCatalogImageMatch[] {
  const haystack = [
    draft.name || '',
    draft.smartNameAr || '',
    draft.imageKeyword || '',
    draft.smartDescriptionAr || '',
  ]
    .join(' ')
    .trim();

  if (!haystack) return [];

  const scored: StudioCatalogImageMatch[] = [];
  for (const tpl of GLASSWARE_CATALOG_DATA) {
    const score = scoreGlasswareCatalogMatch(tpl, haystack);
    if (score >= MIN_STUDIO_MATCH_SCORE) {
      scored.push({
        id: tpl.id,
        imageKey: tpl.imageKey,
        titleAr: tpl.nameAr,
        titleFr: tpl.designationFr,
        score,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  const seenKeys = new Set<GlasswareImageKey>();
  const unique: StudioCatalogImageMatch[] = [];
  for (const match of scored) {
    if (seenKeys.has(match.imageKey)) continue;
    seenKeys.add(match.imageKey);
    unique.push(match);
    if (unique.length >= maxResults) break;
  }

  return unique;
}

/**
 * Merges bundled studio catalog matches with external web results into deduplicated
 * visual candidates ready for preview and selection.
 */
export function mergeEquipmentImageSuggestions(
  studioCandidates: readonly EquipmentImageSuggestionCandidate[],
  webResults: readonly WebImageSearchResult[],
  maxTotal = 8
): EquipmentImageSuggestionCandidate[] {
  const merged: EquipmentImageSuggestionCandidate[] = [];
  const seenUrls = new Set<string>();

  for (const item of studioCandidates) {
    const key = (item.fullUrl || item.thumbUrl || '').trim().toLowerCase();
    if (!key || seenUrls.has(key)) continue;
    seenUrls.add(key);
    merged.push(item);
    if (merged.length >= maxTotal) return merged;
  }

  for (const web of webResults) {
    const fullUrl = (web.fullUrl || web.thumbUrl || '').trim();
    const thumbUrl = (web.thumbUrl || web.fullUrl || '').trim();
    const dedupeKey = fullUrl.split('?')[0].toLowerCase();
    if (!fullUrl || !thumbUrl || seenUrls.has(dedupeKey)) continue;
    seenUrls.add(dedupeKey);
    merged.push({
      id: web.id,
      title: web.title || 'صورة جهاز مخبري',
      thumbUrl,
      fullUrl,
      sourceName: web.sourceName,
      isBundledStudio: false,
      sourcePageUrl: web.sourcePageUrl,
      license: web.license,
    });
    if (merged.length >= maxTotal) break;
  }

  return merged;
}
