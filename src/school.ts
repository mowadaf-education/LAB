export const SCHOOL_ID_KEY = 'algeria_lab_school_id';
export const DEFAULT_SCHOOL_ID = 'school_001';

export function getCurrentSchoolId(): string {
  if (typeof window === 'undefined') {
    return DEFAULT_SCHOOL_ID;
  }
  try {
    return window.localStorage.getItem(SCHOOL_ID_KEY) || DEFAULT_SCHOOL_ID;
  } catch {
    return DEFAULT_SCHOOL_ID;
  }
}

export function setCurrentSchoolId(schoolId: string): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(SCHOOL_ID_KEY, schoolId);
  } catch {
    // Ignore storage errors in restricted environments
  }
}
