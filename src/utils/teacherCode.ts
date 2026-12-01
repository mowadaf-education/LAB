export function normalizeTeacherCode(rawCode?: string | null): string {
  return String(rawCode || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9._\-]/g, '');
}
