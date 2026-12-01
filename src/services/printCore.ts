import {
  formatSchoolWithCommune,
  getCurrentAcademicYear,
  resolveActiveLabRank,
  replaceDefaultAndLegacyLabRanks,
} from '../lib/utils';

export interface MinistryHeaderParams {
  country?: string;
  ministry?: string;
  directorate?: string;
  schoolName?: string;
  commune?: string;
  departmentLabel?: string;
  departmentValue?: string;
  academicYear?: string;
  extraRightLines?: string[];
  extraLeftLines?: string[];
}

export const BASE_RTL_PRINT_CSS = `
  * { box-sizing: border-box; }
  html, body {
    direction: rtl;
    margin: 0;
    padding: 0;
    color: #1a1a1a;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  .tabular-nums { font-variant-numeric: tabular-nums; }
`;

export function escapePrintHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function normalizeRankText(text: string, activeRank?: string): string {
  const rank = resolveActiveLabRank(activeRank);
  return replaceDefaultAndLegacyLabRanks(text, rank);
}

export function buildMinistryHeaderHtml(params: MinistryHeaderParams): string {
  const country = escapePrintHtml(params.country || 'الجمهورية الجزائرية الديمقراطية الشعبية');
  const ministry = escapePrintHtml(params.ministry || 'وزارة التربية الوطنية');
  const directorate = escapePrintHtml(params.directorate || 'مديرية التربية لولاية ...');
  const formattedSchool = escapePrintHtml(
    formatSchoolWithCommune(params.schoolName || 'المؤسسة التربوية', params.commune || '')
  );
  const academicYear = escapePrintHtml(params.academicYear || getCurrentAcademicYear());
  const departmentValue = params.departmentValue ? escapePrintHtml(params.departmentValue) : '';
  const departmentLabel = escapePrintHtml(params.departmentLabel || 'المصلحة / المخبر:');

  return `
    <p class="republic-title" style="text-align: center; font-weight: bold; margin: 0 0 2pt 0;">${country}</p>
    <p class="ministry-title" style="text-align: center; font-weight: bold; margin: 0 0 8pt 0;">${ministry}</p>
    <table class="header-table" dir="rtl" style="width: 100%; border-collapse: collapse; margin-bottom: 8pt;">
      <tr>
        <td style="text-align: right; width: 55%; vertical-align: top; border: none;">
          <div>${directorate}</div>
          <div>${formattedSchool}</div>
          ${departmentValue ? `<div><strong>${departmentLabel}</strong> ${departmentValue}</div>` : ''}
          ${(params.extraRightLines || []).join('')}
        </td>
        <td style="text-align: left; width: 45%; vertical-align: top; border: none;" dir="rtl">
          <div><strong>السنة الدراسية:</strong> ${academicYear}</div>
          ${(params.extraLeftLines || []).join('')}
        </td>
      </tr>
    </table>
  `;
}
