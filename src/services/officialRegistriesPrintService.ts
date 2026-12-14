import { formatSchoolWithCommune, getCurrentAcademicYear, resolveActiveLabRank } from '../lib/utils';
import {
  getOfficialRegisterDef,
  type OfficialRegisterCode,
  type OfficialRegistryEntry,
} from '../types/officialRegistries';
import {
  computeOfficialRegisterSummary,
  formatEntryCellValue,
} from '../utils/officialRegistriesUtils';
import type { PrintPreviewData, PrintSettings } from '../types/printSettings';
import { escapePrintHtml } from './printCore';

export type OfficialRegisterPrintMode = 'filled' | 'blank';
export type OfficialRegisterPrintScope = 'filtered' | 'selected' | 'blank_form';

export interface OfficialRegisterPrintOptions {
  mode: OfficialRegisterPrintMode;
  scope: OfficialRegisterPrintScope;
  blankRowsCount: number;
  startPageNumber: number;
  registerFolioNumber: string;
  includeHeader: boolean;
  includeSummary: boolean;
  includeSignatures: boolean;
  includeOpeningClause: boolean;
  customSigners?: string[];
  filterLabel?: string;
}

export interface OfficialRegisterPrintSchoolMeta {
  country?: string;
  ministry?: string;
  directorate?: string;
  schoolName?: string;
  commune?: string;
  laboratory?: string;
  academicYear?: string;
  labManagerTitle?: string;
}

export const DEFAULT_OFFICIAL_REGISTER_PRINT_OPTIONS: OfficialRegisterPrintOptions = {
  mode: 'filled',
  scope: 'filtered',
  blankRowsCount: 6,
  startPageNumber: 1,
  registerFolioNumber: '',
  includeHeader: true,
  includeSummary: true,
  includeSignatures: true,
  includeOpeningClause: true,
};

export function getDefaultSignatoriesForRegister(
  code: OfficialRegisterCode,
  labManagerRank?: string
): string[] {
  const activeRank = resolveActiveLabRank(labManagerRank);
  if (code === '36-3') {
    return [activeRank, 'الناظر / المستشار البيداغوجي', 'مدير المؤسسة'];
  }
  if (code === '25-2') {
    return [activeRank, 'المقتصد / المسير المالي', 'مدير المؤسسة'];
  }
  return ['المقتصد / المسير المالي', activeRank, 'مدير المؤسسة'];
}

export function getOfficialCircularReference(code: OfficialRegisterCode): string {
  switch (code) {
    case '24-2':
      return 'نموذج رسمي معتمد للجرد العام للممتلكات المنقولة — 24-2';
    case '25-2':
      return 'نموذج رسمي لمتابعة حركة المخزون والأرصدة الدائمة — 25-2';
    case '34-3':
      return 'نموذج رسمي للجرد العام لعتاد المخابر العلمية — 34-3';
    case '36-3':
      return 'نموذج رسمي لتقييد حصص الأشغال التطبيقية واستعارة الوسائل — 36-3';
  }
}

export function generateOfficialRegisterPrintHtml(
  code: OfficialRegisterCode,
  entries: OfficialRegistryEntry[],
  meta: OfficialRegisterPrintSchoolMeta,
  options: OfficialRegisterPrintOptions = DEFAULT_OFFICIAL_REGISTER_PRINT_OPTIONS
): string {
  const def = getOfficialRegisterDef(code);
  const country = escapePrintHtml(meta.country || 'الجمهورية الجزائرية الديمقراطية الشعبية');
  const ministry = escapePrintHtml(meta.ministry || 'وزارة التربية الوطنية');
  const directorate = escapePrintHtml(meta.directorate || 'مديرية التربية لولاية ...');
  const schoolFormatted = escapePrintHtml(
    formatSchoolWithCommune(meta.schoolName || 'المؤسسة التربوية', meta.commune || '')
  );
  const laboratory = escapePrintHtml(meta.laboratory || 'مخبر العلوم الفيزيائية وعلوم الطبيعة والحياة');
  const academicYear = escapePrintHtml(meta.academicYear || getCurrentAcademicYear());
  const circularRef = escapePrintHtml(getOfficialCircularReference(code));

  const isBlankMode = options.mode === 'blank' || options.scope === 'blank_form';
  const rowsToRender = isBlankMode ? [] : entries;
  const blankRowTarget = isBlankMode
    ? Math.max(8, Math.min(35, options.blankRowsCount || 18))
    : Math.max(0, Math.min(20, options.blankRowsCount || 0));

  const summary = computeOfficialRegisterSummary(rowsToRender, code);
  const signatories =
    options.customSigners && options.customSigners.length > 0
      ? options.customSigners
      : getDefaultSignatoriesForRegister(code, meta.labManagerTitle);

  const folioText = options.registerFolioNumber.trim()
    ? `رقم السجل / الدفتر: ${escapePrintHtml(options.registerFolioNumber.trim())}`
    : `رقم الصفحة: ${Math.max(1, options.startPageNumber || 1)}`;

  const printDateStr = new Date().toLocaleDateString('ar-DZ', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const colWidthsByCode: Record<OfficialRegisterCode, Record<string, string>> = {
    '24-2': {
      registrationNumber: '8%',
      registrationDate: '10%',
      designation: '22%',
      source: '14%',
      value: '10%',
      allocation: '14%',
      exitInfo: '11%',
      notes: '11%',
    },
    '34-3': {
      registrationNumber: '8%',
      registrationDate: '10%',
      designation: '22%',
      source: '14%',
      value: '10%',
      allocation: '14%',
      exitInfo: '11%',
      notes: '11%',
    },
    '25-2': {
      registrationNumber: '7%',
      registrationDate: '9%',
      designation: '21%',
      source: '13%',
      unit: '7%',
      quantityIn: '7%',
      quantityOut: '7%',
      balance: '8%',
      value: '9%',
      notes: '12%',
    },
    '36-3': {
      date: '8%',
      time: '8%',
      classGroup: '9%',
      labNumber: '6%',
      teacherName: '12%',
      subject: '8%',
      lessonTitle: '14%',
      requestedTools: '15%',
      pickupSignature: '7%',
      returnSignature: '7%',
      notes: '6%',
    },
  };

  const widths = colWidthsByCode[code];

  const headerHtml = options.includeHeader
    ? `
      <div class="official-header official-registry-header">
        <div class="republic-header">${country}</div>
        <div class="ministry-header">${ministry}</div>
        <div class="institution-bar">
          <div style="text-align: right; line-height: 1.65;">
            <div>${directorate}</div>
            <div><strong>المؤسسة:</strong> ${schoolFormatted}</div>
            <div><strong>المصلحة / المخبر:</strong> ${laboratory}</div>
          </div>
          <div style="text-align: center; align-self: center;">
            <div class="classification-badge">${escapePrintHtml(def.classificationLabel)}</div>
          </div>
          <div style="text-align: left; line-height: 1.65;" dir="rtl">
            <div><strong>السنة الدراسية / المالية:</strong> ${academicYear}</div>
            <div><strong>${folioText}</strong></div>
            <div><strong>تاريخ التحرير:</strong> ${escapePrintHtml(printDateStr)}</div>
          </div>
        </div>
      </div>
    `
    : '';

  const openingClauseHtml = options.includeOpeningClause
    ? `
      <div class="opening-clause">
        <span><strong>المرجع التنظيمي:</strong> ${circularRef}</span>
        ${
          options.filterLabel
            ? `<span style="margin-right: 14px;"><strong>النطاق المطبوع:</strong> ${escapePrintHtml(options.filterLabel)}</span>`
            : ''
        }
      </div>
    `
    : '';

  const summaryBandHtml =
    options.includeSummary && !isBlankMode
      ? code === '24-2' || code === '34-3'
        ? `
          <div class="summary-cards">
            <div class="summary-card">
              <div class="label">إجمالي القيود المطبوعة</div>
              <div class="value">${summary.totalEntries}</div>
            </div>
            <div class="summary-card">
              <div class="label">قيد الخدمة</div>
              <div class="value">${summary.activeCount}</div>
            </div>
            <div class="summary-card">
              <div class="label">مسجلة الخروج / الإسقاط</div>
              <div class="value">${summary.exitedCount}</div>
            </div>
            <div class="summary-card">
              <div class="label">القيمة الإجمالية المقدرة</div>
              <div class="value">${summary.totalValueNumeric.toLocaleString('fr-DZ')} دج</div>
            </div>
          </div>
        `
        : code === '25-2'
        ? `
          <div class="summary-cards">
            <div class="summary-card">
              <div class="label">عدد المواد</div>
              <div class="value">${summary.totalEntries}</div>
            </div>
            <div class="summary-card">
              <div class="label">مجموع المداخل</div>
              <div class="value">${summary.totalIn}</div>
            </div>
            <div class="summary-card">
              <div class="label">مجموع المخارج</div>
              <div class="value">${summary.totalOut}</div>
            </div>
            <div class="summary-card">
              <div class="label">إجمالي الأرصدة الباقية</div>
              <div class="value">${summary.totalBalance}</div>
            </div>
          </div>
        `
        : `
          <div class="summary-cards">
            <div class="summary-card">
              <div class="label">عدد الحصص</div>
              <div class="value">${summary.totalEntries}</div>
            </div>
            <div class="summary-card">
              <div class="label">مؤشرة الاستلام</div>
              <div class="value">${summary.signedPickupCount}</div>
            </div>
            <div class="summary-card">
              <div class="label">مؤشرة الإرجاع</div>
              <div class="value">${summary.signedReturnCount}</div>
            </div>
            <div class="summary-card">
              <div class="label">بانتظار الإرجاع</div>
              <div class="value">${summary.pendingReturnCount}</div>
            </div>
          </div>
        `
      : '';

  const filledRowsHtml = rowsToRender
    .map((entry, idx) => {
      const cells = def.columns
        .map((col) => {
          const val = formatEntryCellValue(entry, col.key);
          const display = val === '—' ? '' : escapePrintHtml(val);
          const isNumeric = Boolean(col.numeric);
          return `<td class="${isNumeric ? 'num-cell' : 'txt-cell'}">${display}</td>`;
        })
        .join('');
      return `
        <tr>
          <td class="seq-cell">${idx + 1}</td>
          ${cells}
        </tr>
      `;
    })
    .join('');

  const blankRowsHtml = Array.from({ length: blankRowTarget })
    .map((_, idx) => {
      const rowNum = isBlankMode ? idx + 1 : rowsToRender.length + idx + 1;
      const cells = def.columns.map(() => `<td class="blank-cell">&nbsp;</td>`).join('');
      return `
        <tr class="blank-row">
          <td class="seq-cell">${isBlankMode ? '' : rowNum}</td>
          ${cells}
        </tr>
      `;
    })
    .join('');

  const totalFooterRowHtml =
    !isBlankMode && options.includeSummary && rowsToRender.length > 0
      ? code === '25-2'
        ? `
          <tfoot>
            <tr class="totals-row">
              <td colspan="6" style="text-align: center; font-weight: 800;">المجموع العام للصفحة (${rowsToRender.length} قيد)</td>
              <td class="num-cell">${summary.totalIn}</td>
              <td class="num-cell">${summary.totalOut}</td>
              <td class="num-cell">${summary.totalBalance}</td>
              <td class="num-cell">${summary.totalValueNumeric > 0 ? `${summary.totalValueNumeric.toLocaleString('fr-DZ')} دج` : '—'}</td>
              <td></td>
            </tr>
          </tfoot>
        `
        : code === '24-2' || code === '34-3'
        ? `
          <tfoot>
            <tr class="totals-row">
              <td colspan="5" style="text-align: center; font-weight: 800;">الحصيلة الإجمالية للسجل (${rowsToRender.length} قيد · قيد الخدمة: ${summary.activeCount})</td>
              <td class="num-cell">${summary.totalValueNumeric > 0 ? `${summary.totalValueNumeric.toLocaleString('fr-DZ')} دج` : '—'}</td>
              <td colspan="3"></td>
            </tr>
          </tfoot>
        `
        : ''
      : '';

  const signaturesHtml = options.includeSignatures
    ? `
      <div class="signatures-section official-reg-signatures-grid">
        ${signatories
          .map(
            (roleLabel) => `
          <div class="official-reg-sig-box">
            <div class="sig-title">${escapePrintHtml(roleLabel)}</div>
            <div class="sig-content">
              <span class="sig-placeholder">التأشيرة والختم الرسمي</span>
            </div>
            <div class="sig-date">حرر في: .........................</div>
          </div>
        `
          )
          .join('')}
      </div>
    `
    : '';

  return `
    <style>
      .official-reg-sheet {
        font-family: 'Cairo', 'Amiri', sans-serif;
        color: #111827;
        direction: rtl;
      }
      .classification-badge {
        border: 2px solid #1e293b;
        padding: 4px 12px;
        font-weight: 900;
        font-size: 10pt;
        border-radius: 4px;
        background: #f8fafc;
        color: #0f172a;
        display: inline-block;
      }
      .title-banner-official {
        border: 2px solid #1e293b;
        background: #f1f5f9;
        color: #0f172a;
        padding: 7px 14px;
        text-align: center;
        margin: 6px 0 6px;
        border-radius: 4px;
      }
      .title-banner-official h1 {
        margin: 0;
        font-size: 14.5pt;
        font-weight: 900;
        color: #0f172a;
      }
      .title-banner-official .subtitle {
        margin: 2px 0 0;
        font-size: 9.5pt;
        font-weight: 700;
        color: #334155;
      }
      .opening-clause {
        font-size: 8.5pt;
        color: #334155;
        background: #f8fafc;
        border: 1px solid #cbd5e1;
        padding: 4px 10px;
        border-radius: 4px;
        margin-bottom: 6px;
      }
      table.official-table {
        width: 100%;
        border-collapse: collapse;
        table-layout: fixed;
        margin: 6px 0 10px;
        font-size: 8.75pt;
      }
      table.official-table th {
        background: #e2e8f0;
        color: #0f172a;
        border: 1.4px solid #1e293b;
        padding: 6px 4px;
        font-weight: 800;
        text-align: center;
        vertical-align: middle;
        word-wrap: break-word;
      }
      table.official-table td {
        border: 1px solid #334155;
        padding: 5px 5px;
        vertical-align: middle;
        word-wrap: break-word;
        overflow-wrap: break-word;
        line-height: 1.35;
      }
      table.official-table td.seq-cell {
        text-align: center;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        background: #f8fafc;
        color: #334155;
      }
      table.official-table td.num-cell {
        text-align: center;
        font-variant-numeric: tabular-nums;
        font-weight: 700;
      }
      table.official-table td.txt-cell {
        text-align: right;
      }
      table.official-table tr.blank-row td {
        height: 24px;
      }
      table.official-table tr.totals-row td {
        background: #f1f5f9;
        border-top: 2px solid #1e293b;
        border-bottom: 2px solid #1e293b;
        font-weight: 800;
        padding: 6px 5px;
      }
      .official-reg-signatures-grid {
        margin-top: 10px;
        display: flex;
        justify-content: space-between;
        gap: 12px;
        page-break-inside: avoid;
        break-inside: avoid;
      }
      .official-reg-sig-box {
        flex: 1;
        border: 1px solid #334155;
        border-radius: 4px;
        padding: 8px;
        min-height: 78px;
        background: #ffffff;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        text-align: center;
      }
      .sig-date {
        font-size: 8pt;
        color: #475569;
      }
      .closing-note {
        margin-top: 6px;
        font-size: 8.5pt;
        color: #334155;
        display: flex;
        justify-content: space-between;
      }
    </style>

    <div class="official-reg-sheet">
      ${headerHtml}

      <div class="title-banner-official">
        <h1>${escapePrintHtml(def.title)}${isBlankMode ? ' — نموذج رسمي فارغ للترقيم والكتابة اليدوية' : ''}</h1>
        <div class="subtitle">${escapePrintHtml(def.classificationLabel)} · ${escapePrintHtml(def.categoryLabel)}</div>
      </div>

      ${openingClauseHtml}
      ${summaryBandHtml}

      <table class="official-table" dir="rtl">
        <thead>
          <tr>
            <th style="width: 4.5%; white-space: nowrap;">الرقم</th>
            ${def.columns
              .map(
                (col) =>
                  `<th style="width: ${widths[col.key] || 'auto'};">${escapePrintHtml(col.label)}</th>`
              )
              .join('')}
          </tr>
        </thead>
        <tbody>
          ${filledRowsHtml}
          ${blankRowsHtml}
        </tbody>
        ${totalFooterRowHtml}
      </table>

      <div class="closing-note">
        <span>ختم ومصادقة السجل وفق التنظيم المعمول به</span>
        <span>${folioText}</span>
      </div>

      ${signaturesHtml}
    </div>
  `;
}

export function buildOfficialRegisterPrintPreviewData(
  code: OfficialRegisterCode,
  entries: OfficialRegistryEntry[],
  meta: OfficialRegisterPrintSchoolMeta,
  options: OfficialRegisterPrintOptions = DEFAULT_OFFICIAL_REGISTER_PRINT_OPTIONS
): PrintPreviewData {
  const def = getOfficialRegisterDef(code);
  const isBlank = options.mode === 'blank' || options.scope === 'blank_form';
  const schoolFormatted = formatSchoolWithCommune(meta.schoolName || '', meta.commune || '');
  const subtitle = [
    def.classificationLabel,
    meta.directorate,
    schoolFormatted,
    meta.academicYear ? `السنة الدراسية: ${meta.academicYear}` : undefined,
  ]
    .filter(Boolean)
    .join(' · ');

  const effectiveEntries = isBlank ? [] : entries;

  return {
    title: `${def.title} (${def.classificationLabel})${isBlank ? ' — نموذج فارغ' : ''}`,
    subtitle,
    type: 'table',
    headers: def.columns.map((c) => c.label),
    rows: effectiveEntries.map((entry) =>
      def.columns.map((c) => formatEntryCellValue(entry, c.key))
    ),
    suggestedOrientation: 'landscape',
    suggestedPaperSize: 'a4',
    customHtml: generateOfficialRegisterPrintHtml(code, effectiveEntries, meta, options),
    renderCustomHtml: (settings: PrintSettings) => {
      const mergedOptions: OfficialRegisterPrintOptions = {
        ...options,
        includeHeader: settings.institution.headerStyle !== 'minimal' && options.includeHeader,
        includeSignatures: settings.signatures.showSignatures && options.includeSignatures,
      };
      const mergedMeta: OfficialRegisterPrintSchoolMeta = {
        ...meta,
        country: settings.institution.country || meta.country,
        ministry: settings.institution.ministry || meta.ministry,
        directorate: settings.institution.directorate || meta.directorate,
        schoolName: settings.institution.school || meta.schoolName,
        commune: settings.institution.commune || meta.commune,
        laboratory: settings.institution.laboratory || meta.laboratory,
        academicYear: settings.institution.academicYear || meta.academicYear,
        labManagerTitle: settings.signatures.labManagerTitle || meta.labManagerTitle,
      };
      return generateOfficialRegisterPrintHtml(code, effectiveEntries, mergedMeta, mergedOptions);
    },
  };
}
