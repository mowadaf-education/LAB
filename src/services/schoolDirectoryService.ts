// Client-side lightweight school directory service with Wilaya caching
import { auth } from '../firebase';
import {
  resolveExpressApiUrl,
  shouldAttemptConfiguredExpressApi,
} from '../utils/aiEndpointUtils';

export interface WilayaSummary {
  id: string;
  name: string;
  wilayaNum: number;
}

export interface SchoolDirectoryEntry {
  code: string;
  name: string;
}

export interface CommuneData {
  name: string;
  cycles: Record<string, SchoolDirectoryEntry[]>;
}

export interface WilayaDetail {
  id: string;
  name: string;
  communes: Record<string, CommuneData>;
}

export interface SchoolSearchSuggestion {
  name: string;
  directorate?: string;
  commune?: string;
  cycle?: string;
}

export interface SchoolSearchMatch {
  dirId: string;
  comId: string;
  cycle: string;
  schoolCode: string;
}

// Memory caches
let cachedWilayasList: WilayaSummary[] | null = null;
const cachedWilayasDetail = new Map<string, WilayaDetail>();

/**
 * Fetches the lightweight directorates (Wilayas) list (~58 items, ~5KB).
 */
export async function getWilayasList(): Promise<WilayaSummary[]> {
  if (cachedWilayasList && cachedWilayasList.length > 0) {
    return cachedWilayasList;
  }

  try {
    const local = localStorage.getItem('school_directory_wilayas');
    if (local) {
      const parsed = JSON.parse(local) as WilayaSummary[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        cachedWilayasList = parsed;
        return parsed;
      }
    }
  } catch {
    // Ignore localStorage parse error
  }

  if (!shouldAttemptConfiguredExpressApi()) {
    return [];
  }

  try {
    const res = await fetch(resolveExpressApiUrl('/api/schools/wilayas'), {
      credentials: 'include',
      headers: {
        'X-Requested-With': 'XMLHttpRequest',
      },
    });
    if (res.ok) {
      const data = (await res.json()) as WilayaSummary[];
      if (Array.isArray(data) && data.length > 0) {
        cachedWilayasList = data;
        try {
          localStorage.setItem('school_directory_wilayas', JSON.stringify(data));
        } catch {
          // Ignore quota error
        }
        return data;
      }
    }
  } catch {
    // Network or server error
  }

  return [];
}

/**
 * Fetches data for a single Wilaya on demand from the server API and caches it locally.
 */
export async function getWilayaDetail(wilayaId: string): Promise<WilayaDetail | null> {
  if (!wilayaId) return null;

  if (cachedWilayasDetail.has(wilayaId)) {
    return cachedWilayasDetail.get(wilayaId)!;
  }

  const cacheKey = `school_wilaya_${wilayaId}`;
  try {
    const local = localStorage.getItem(cacheKey);
    if (local) {
      const parsed = JSON.parse(local) as WilayaDetail;
      cachedWilayasDetail.set(wilayaId, parsed);
      return parsed;
    }
  } catch {
    // Ignore localStorage parse error
  }

  if (!shouldAttemptConfiguredExpressApi()) {
    return null;
  }

  try {
    const res = await fetch(
      resolveExpressApiUrl(`/api/schools/wilaya/${encodeURIComponent(wilayaId)}`),
      {
        credentials: 'include',
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
        },
      }
    );
    if (res.ok) {
      const detail = (await res.json()) as WilayaDetail;
      cachedWilayasDetail.set(wilayaId, detail);
      try {
        localStorage.setItem(cacheKey, JSON.stringify(detail));
      } catch {
        // Ignore quota error
      }
      return detail;
    }
  } catch {
    // Server unavailable
  }

  return null;
}

/**
 * Searches the full school directory on the authenticated server endpoint.
 */
export async function findBestMatchingSchool(
  suggestion: SchoolSearchSuggestion
): Promise<SchoolSearchMatch | null> {
  if (!suggestion?.name?.trim()) return null;

  if (!shouldAttemptConfiguredExpressApi()) return null;

  try {
    const token = await auth.currentUser?.getIdToken().catch(() => '');
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(resolveExpressApiUrl('/api/schools/search'), {
      method: 'POST',
      credentials: 'include',
      headers,
      body: JSON.stringify({ suggestion }),
    });

    if (!response.ok) return null;
    const data = (await response.json()) as { bestMatch?: SchoolSearchMatch | null };
    return data.bestMatch || null;
  } catch {
    return null;
  }
}

/**
 * Searches already-cached Wilaya details in memory/localStorage without bundling the full directory.
 */
export function getCachedSchoolsByCommune(communeName?: string): Array<{
  name: string;
  directorate: string;
  commune: string;
  cycle: string;
}> {
  const results: Array<{ name: string; directorate: string; commune: string; cycle: string }> = [];
  const detailsToScan = new Map<string, WilayaDetail>(cachedWilayasDetail);

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('school_wilaya_')) {
        const wilayaId = key.replace('school_wilaya_', '');
        if (!detailsToScan.has(wilayaId)) {
          const raw = localStorage.getItem(key);
          if (raw) {
            const parsed = JSON.parse(raw) as WilayaDetail;
            if (parsed?.communes) {
              detailsToScan.set(wilayaId, parsed);
            }
          }
        }
      }
    }
  } catch {
    // Ignore storage errors
  }

  for (const dir of detailsToScan.values()) {
    for (const com of Object.values(dir.communes || {})) {
      const matchesCommune =
        !communeName || com.name.includes(communeName) || communeName.includes(com.name);
      if (!matchesCommune) continue;

      for (const [cycle, schools] of Object.entries(com.cycles || {})) {
        for (const sch of schools) {
          results.push({
            name: sch.name,
            directorate: dir.name,
            commune: com.name,
            cycle,
          });
          if (results.length >= 6) return results;
        }
      }
    }
  }

  return results;
}
