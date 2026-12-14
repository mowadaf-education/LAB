import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function cleanSchoolName(name?: string): string {
  if (!name) return '';
  return name
    .replace(
      /^(الطور\s+(المتوسط|الثانوي|الابتدائي)|الطور|التعليم\s+(المتوسط|الثانوي|الابتدائي)|متوسط|ثانوي|ابتدائي)(?![ـ\u0600-\u06FF])\s*[-:]?\s*/i,
      ''
    )
    .trim();
}

/**
 * Formats institution name with its municipality (commune).
 * E.g.: "متوسطة نموذجية - البلدية"
 * Removes any leading "المؤسسة:" prefix and attaches commune cleanly.
 */
export function formatSchoolWithCommune(school?: string, commune?: string): string {
  if (!school && !commune) return '';
  
  // Clean off any leading labels like "المؤسسة:", "المؤسسة التعليمية:", "المؤسسة التربوية:"
  const cleaned = (school || '')
    .replace(/^(المؤسسة\s*التعليمية|المؤسسة\s*التربوية|المؤسسة)\s*[:：-]?\s*/i, '')
    .trim();

  const trimmedCommune = (commune || '').trim();
  if (!trimmedCommune) {
    return cleaned;
  }

  if (!cleaned) {
    return trimmedCommune;
  }

  // If already contains the commune, don't duplicate
  if (cleaned.includes(trimmedCommune)) {
    return cleaned;
  }

  return `${cleaned} - ${trimmedCommune}`;
}

export const DEFAULT_FALLBACK_LAB_RANK = 'الملحق الرئيسي بالمخابر';

const GENERIC_LAB_ROLE_PATTERNS: RegExp[] = [
  /المسؤول\s*\/\s*ملحق(?:\s+المخبر)?/g,
  /مسؤول\s*\/\s*ملحق(?:\s+المخبر)?/g,
  /المسؤول\s+عن\s+المخبر/g,
  /مسؤول\s+المخبر(?:\s*\([^)]*\))?/g,
  /مسير\s+المخبر/g,
];

const NON_LAB_SYSTEM_TITLES = [
  'مدير المؤسسة',
  'مدير متوسطة',
  'مدير ثانوية',
  'مدير مدرسة',
  'الناظر',
  'ناظر',
  'أستاذ',
  'معلم المدرسة',
  'المقتصد',
  'مقتصد',
  'نائب مقتصد',
  'مساعد المصالح',
  'المساعد الرئيسي للمصالح',
  'مستشار',
  'مساعد التربية',
  'مشرف التربية',
  'مشرف رئيسي للتربية',
  'مشرف رئيس للتربية',
  'مشرف عام للتربية',
  'مربي متخصص',
  'مفتش',
];

const DEFAULT_FALLBACK_RANK_VARIANTS = new Set([
  'الملحق الرئيسي بالمخابر',
  'الملحق الرئيس بالمخابر',
  'ملحق رئيس بالمخابر',
  'ملحق رئيسي بالمخابر',
  'الملحق رئيسي بالمخابر',
  'الملحق رئيس بالمخابر',
  'ملحق مخبري رئيسي',
  'المخبري الرئيسي',
]);

const DEFAULT_FALLBACK_RANK_PATTERNS: RegExp[] = [
  /الملحق\s+الرئيس(?:ي)?\s+بالمخابر/g,
  /الملحق\s+رئيس(?:ي)?\s+بالمخابر/g,
  /ملحق\s+رئيس(?:ي)?\s+بالمخابر/g,
  /ملحق\s+مخبري\s+رئيسي/g,
  /المخبري\s+الرئيسي/g,
];

function stripExtinctionSuffix(rank: string): string {
  return rank.replace(/\s*\(في طريق الزوال\)\s*/g, '').replace(/\s*\[.*?\]\s*/g, '').trim();
}

export function isDefaultFallbackLabRank(value?: string | null): boolean {
  if (!value) return false;
  const clean = stripExtinctionSuffix(String(value));
  return DEFAULT_FALLBACK_RANK_VARIANTS.has(clean);
}

export function isGenericLabRolePlaceholder(value?: string | null): boolean {
  if (!value) return true;
  const clean = stripExtinctionSuffix(String(value));
  if (!clean) return true;
  if (clean.includes('مدير المؤسسة')) return true;
  return GENERIC_LAB_ROLE_PATTERNS.some((re) => {
    re.lastIndex = 0;
    return re.test(clean);
  });
}

function isNonLabStatutoryTitle(value: string): boolean {
  const clean = stripExtinctionSuffix(value);
  return NON_LAB_SYSTEM_TITLES.some((prefix) => clean === prefix || clean.startsWith(prefix));
}

function isLabCorpsGrade(value?: string | null): boolean {
  if (!value) return false;
  const clean = stripExtinctionSuffix(String(value));
  if (!clean || isGenericLabRolePlaceholder(clean) || isNonLabStatutoryTitle(clean)) return false;
  return (
    clean.includes('ملحق') ||
    clean.includes('مخبر') ||
    clean.includes('المخابر') ||
    clean.includes('عون تقني') ||
    clean.includes('معاون تقني')
  );
}

function resolveLocalStorage(): Storage | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage || null;
  } catch {
    return null;
  }
}

function getStoredSettingsLabRank(): string | null {
  const storage = resolveLocalStorage();
  if (!storage) {
    return null;
  }

  try {
    const savedProfileRaw = storage.getItem('current_user_profile');
    if (savedProfileRaw) {
      const savedProfile = JSON.parse(savedProfileRaw);
      const profileGrade = typeof savedProfile?.grade === 'string' ? stripExtinctionSuffix(savedProfile.grade) : '';
      if (isLabCorpsGrade(profileGrade)) {
        return formatOfficialRankTitle(profileGrade);
      }
    }
  } catch {
    // Ignore JSON/storage errors
  }

  try {
    const gradeName = stripExtinctionSuffix(storage.getItem('algeria_lab_grade_name') || '');
    if (isLabCorpsGrade(gradeName)) {
      return formatOfficialRankTitle(gradeName);
    }
  } catch {
    // Ignore storage errors
  }

  const primaryKeys = ['algeria_lab_job_title', 'algeria_lab_statutory_grade'];
  for (const key of primaryKeys) {
    try {
      const stored = stripExtinctionSuffix(storage.getItem(key) || '');
      if (stored && !isGenericLabRolePlaceholder(stored) && !isNonLabStatutoryTitle(stored)) {
        return formatOfficialRankTitle(stored);
      }
    } catch {
      // Ignore storage errors
    }
  }

  return null;
}

/**
 * Formats official Algerian laboratory corps rank title to include the definite article "ال",
 * e.g., "ملحق رئيس بالمخابر" -> "الملحق الرئيس بالمخابر",
 * as mandated in official administrative correspondence and signature blocks.
 */
export function formatOfficialRankTitle(rank?: string): string {
  if (!rank) return DEFAULT_FALLBACK_LAB_RANK;
  const clean = stripExtinctionSuffix(rank);
  if (!clean) return DEFAULT_FALLBACK_LAB_RANK;

  // Normalize specific ranks in Algerian education lab corps
  if (
    clean === 'ملحق رئيس بالمخابر' || 
    clean === 'ملحق رئيسي بالمخابر' || 
    clean === 'الملحق رئيسي بالمخابر' ||
    clean === 'الملحق رئيس بالمخابر'
  ) {
    return 'الملحق الرئيس بالمخابر';
  }
  if (clean === 'ملحق بالمخابر' || clean === 'الملحق بالمخابر') {
    return 'الملحق بالمخابر';
  }
  if (
    clean === 'ملحق مشرف بالمخابر' || 
    clean === 'الملحق مشرف بالمخابر' || 
    clean === 'الملحق المشرف بالمخابر'
  ) {
    return 'الملحق المشرف بالمخابر';
  }
  if (clean === 'عون تقني للمخابر' || clean === 'العون التقني للمخابر') {
    return 'العون التقني للمخابر';
  }
  if (clean === 'عون تقني بالمخابر' || clean === 'العون التقني بالمخابر') {
    return 'العون التقني للمخابر';
  }
  if (clean === 'معاون تقني للمخابر' || clean === 'المعاون التقني للمخابر') {
    return 'المعاون التقني للمخابر';
  }
  if (clean === 'معاون تقني بالمخابر' || clean === 'المعاون التقني بالمخابر') {
    return 'المعاون التقني للمخابر';
  }

  // Handle compound prefixes
  if (clean.startsWith('ملحق رئيس')) {
    return clean.replace(/^ملحق رئيس(ي)?/, 'الملحق الرئيس');
  }
  if (clean.startsWith('الملحق رئيس')) {
    return clean.replace(/^الملحق رئيس(ي)?/, 'الملحق الرئيس');
  }
  if (clean.startsWith('ملحق مشرف')) {
    return clean.replace(/^ملحق مشرف/, 'الملحق المشرف');
  }
  if (clean.startsWith('ملحق')) {
    return clean.replace(/^ملحق/, 'الملحق');
  }
  if (clean.startsWith('عون تقني')) {
    return clean.replace(/^عون تقني/, 'العون التقني');
  }
  if (clean.startsWith('معاون تقني')) {
    return clean.replace(/^معاون تقني/, 'المعاون التقني');
  }
  if (clean.startsWith('عون')) {
    return clean.replace(/^عون/, 'العون');
  }
  if (clean.startsWith('معاون')) {
    return clean.replace(/^معاون/, 'المعاون');
  }

  if (clean.startsWith('ال')) {
    return clean;
  }

  return 'ال' + clean;
}

/**
 * Resolves the active official laboratory officer grade/rank configured in Settings,
 * ignoring legacy generic placeholders and non-lab system roles, prioritizing explicit
 * Settings ranks over the default fallback label ('الملحق الرئيس بالمخابر').
 */
export function resolveActiveLabRank(...candidates: Array<string | null | undefined>): string {
  for (const candidate of candidates) {
    if (!candidate) continue;
    const clean = stripExtinctionSuffix(String(candidate));
    if (!clean || isGenericLabRolePlaceholder(clean) || isNonLabStatutoryTitle(clean)) continue;
    if (isDefaultFallbackLabRank(clean)) continue;
    if (
      clean.includes('ملحق') ||
      clean.includes('عون') ||
      clean.includes('معاون') ||
      clean.includes('مخبر') ||
      clean.includes('المخابر')
    ) {
      return formatOfficialRankTitle(clean);
    }
    return clean;
  }

  const storedRank = getStoredSettingsLabRank();
  if (storedRank) {
    return storedRank;
  }

  return DEFAULT_FALLBACK_LAB_RANK;
}

/**
 * Resolves the laboratory officer rank from an explicit personal profile rank first,
 * honoring any valid laboratory corps rank (including 'ملحق رئيس بالمخابر' and
 * 'ملحق رئيسي بالمخابر') before falling back to resolveActiveLabRank(...fallbacks).
 */
export function resolveProfileLabRank(
  profileRank?: string | null | Array<string | null | undefined>,
  ...fallbacks: Array<string | null | undefined>
): string {
  const candidates = Array.isArray(profileRank) ? profileRank : [profileRank];
  for (const candidate of candidates) {
    if (!candidate) continue;
    const clean = stripExtinctionSuffix(String(candidate));
    if (!clean || isGenericLabRolePlaceholder(clean) || isNonLabStatutoryTitle(clean)) continue;
    if (
      clean.includes('ملحق') ||
      clean.includes('عون') ||
      clean.includes('معاون') ||
      clean.includes('مخبر') ||
      clean.includes('المخابر')
    ) {
      return formatOfficialRankTitle(clean);
    }
    return clean;
  }

  return resolveActiveLabRank(...fallbacks);
}

/**
 * Replaces legacy generic lab officer placeholders inside stored templates/documents
 * with the active Settings rank (or safe fallback).
 */
export function replaceLegacyLabRolePlaceholders(text: string, rank?: string | null): string {
  if (!text) return text;
  const resolvedRank = resolveActiveLabRank(rank);
  let result = text;
  for (const pattern of GENERIC_LAB_ROLE_PATTERNS) {
    result = result.replace(pattern, resolvedRank);
  }
  return result;
}

/**
 * Replaces both legacy generic placeholders AND hardcoded default fallback rank strings
 * ('الملحق الرئيس بالمخابر' / 'ملحق رئيس بالمخابر' / etc.) inside saved templates,
 * signers, and documents with the active rank selected in Settings.
 */
export function replaceDefaultAndLegacyLabRanks(text: string, rank?: string | null): string {
  if (!text) return text;
  const resolvedRank = resolveActiveLabRank(rank);
  let result = replaceLegacyLabRolePlaceholders(text, resolvedRank);
  for (const pattern of DEFAULT_FALLBACK_RANK_PATTERNS) {
    result = result.replace(pattern, resolvedRank);
  }
  return result;
}

/**
 * Normalizes an array of signature block labels so any lab-officer default/placeholder
 * automatically reflects the active Settings rank while preserving other administrative roles.
 */
export function normalizeLabSignersList(signers?: string[] | null, rank?: string | null): string[] {
  if (!Array.isArray(signers)) return [];
  const resolvedRank = resolveActiveLabRank(rank);
  return signers.map((signer) => replaceDefaultAndLegacyLabRanks(String(signer || ''), resolvedRank));
}

/**
 * Computes the next official working day for Algerian educational institutions
 * (working days are Sunday through Thursday, weekend is Friday and Saturday).
 * - Sunday through Wednesday reports -> released on next calendar day (+1 day)
 * - Thursday reports -> released on Sunday (+3 days, skipping Fri & Sat)
 * - Friday/Saturday fallback -> released on Sunday
 * Output format: YYYY-MM-DD
 */
export function getNextWorkingDay(dateInput?: string | Date | null): string {
  if (!dateInput) return '';

  let year: number;
  let month: number; // 0-indexed
  let day: number;

  if (dateInput instanceof Date) {
    if (isNaN(dateInput.getTime())) return '';
    year = dateInput.getFullYear();
    month = dateInput.getMonth();
    day = dateInput.getDate();
  } else {
    const str = String(dateInput).trim();
    const match = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
    if (match) {
      year = parseInt(match[1], 10);
      month = parseInt(match[2], 10) - 1;
      day = parseInt(match[3], 10);
    } else {
      const parsed = new Date(str);
      if (isNaN(parsed.getTime())) return str;
      year = parsed.getFullYear();
      month = parsed.getMonth();
      day = parsed.getDate();
    }
  }

  // Construct local date without timezone interference
  const d = new Date(year, month, day);
  const dayOfWeek = d.getDay(); // 0 = Sun, 1 = Mon, 2 = Tue, 3 = Wed, 4 = Thu, 5 = Fri, 6 = Sat

  let daysToAdd: number;
  if (dayOfWeek === 4) {
    // Thursday -> next working day is Sunday (+3 days)
    daysToAdd = 3;
  } else if (dayOfWeek === 5) {
    // Friday -> next working day is Sunday (+2 days)
    daysToAdd = 2;
  } else if (dayOfWeek === 6) {
    // Saturday -> next working day is Sunday (+1 day)
    daysToAdd = 1;
  } else {
    // Sunday (0), Monday (1), Tuesday (2), Wednesday (3) -> next day (+1)
    daysToAdd = 1;
  }

  d.setDate(d.getDate() + daysToAdd);

  const nextYear = d.getFullYear();
  const nextMonth = String(d.getMonth() + 1).padStart(2, '0');
  const nextDay = String(d.getDate()).padStart(2, '0');

  return `${nextYear}-${nextMonth}-${nextDay}`;
}

/**
 * Computes the Algerian academic year automatically from a calendar date.
 * In Algeria, the academic year starts in September (month index >= 8):
 * e.g., 2026-09-01 -> '2026/2027' (and '2025/2026' on 2026-08-31).
 */
export function getCurrentAcademicYear(date: Date = new Date(), spaced = false): string {
  const validDate = Number.isNaN(date.getTime()) ? new Date() : date;
  const year = validDate.getFullYear();
  const month = validDate.getMonth(); // 0 = Jan, 8 = Sep
  const startYear = month >= 8 ? year : year - 1;
  const endYear = startYear + 1;
  return spaced ? `${startYear} / ${endYear}` : `${startYear}/${endYear}`;
}

/**
 * Computes the Algerian fiscal year automatically from a calendar date.
 * The fiscal year starts on January 1 and ends on December 31 (e.g., '2026').
 */
export function getCurrentFiscalYear(date: Date = new Date()): string {
  const validDate = Number.isNaN(date.getTime()) ? new Date() : date;
  return String(validDate.getFullYear());
}

/**
 * Resolves the active academic year. Uses automatic calculation by default
 * (rolling over every September 1) unless explicitly set to manual mode.
 */
export function resolveActiveAcademicYear(
  candidate?: string | null,
  mode?: string | null,
  date: Date = new Date(),
  spaced = false
): string {
  let resolvedMode = mode;
  if (resolvedMode === undefined && typeof window !== 'undefined') {
    try {
      resolvedMode = window.localStorage?.getItem('algeria_lab_academic_year_mode') ?? null;
    } catch {
      resolvedMode = null;
    }
  }
  if (resolvedMode === 'manual' && candidate && candidate.trim()) {
    return candidate.trim();
  }
  return getCurrentAcademicYear(date, spaced);
}

/**
 * Resolves the active fiscal year. Uses automatic calculation by default
 * (rolling over every January 1) unless explicitly set to manual mode.
 */
export function resolveActiveFiscalYear(
  candidate?: string | null,
  mode?: string | null,
  date: Date = new Date()
): string {
  let resolvedMode = mode;
  if (resolvedMode === undefined && typeof window !== 'undefined') {
    try {
      resolvedMode = window.localStorage?.getItem('algeria_lab_fiscal_year_mode') ?? null;
    } catch {
      resolvedMode = null;
    }
  }
  if (resolvedMode === 'manual' && candidate && candidate.trim()) {
    return candidate.trim();
  }
  return getCurrentFiscalYear(date);
}

