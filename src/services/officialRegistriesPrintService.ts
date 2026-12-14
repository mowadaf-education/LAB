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
import {
  DEFAULT_OFFICIAL_REGISTER_PRINT_OPTIONS,
  DEFAULT_PRINT_SETTINGS,
  type OfficialRegisterPrintMode,
  type OfficialRegisterPrintOptions,
  type OfficialRegisterPrintScope,
  type PrintPreviewData,
  type PrintSettings,
} from '../types/printSettings';
import { escapePrintHtml } from './printCore';

export type {
  OfficialRegisterPrintMode,
  OfficialRegisterPrintScope,
  OfficialRegisterPrintOptions,
};
export { DEFAULT_OFFICIAL_REGISTER_PRINT_OPTIONS };

export interface OfficialRegisterPrintSchoolMeta {
  country?: string;
  ministry?: string;
  directorate?: string;
  schoolName?: string;
  commune?: string;
  laboratory?: string;
  academicYear?: string;
  labManagerTitle?: string;
  logoUrl?: string;
}

interface InternalOfficialRegisterRenderFlags extends OfficialRegisterPrintOptions {
  useSettingsSigners?: boolean;
}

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

export function getOfficialFrenchSubtitle(code: OfficialRegisterCode): string {
  switch (code) {
    case '24-2':
      return "REGISTRE D'INVENTAIRE GÉNÉRAL — 24-2";
    case '25-2':
      return "CARNET D'INVENTAIRE PERMANENT — 25-2";
    case '34-3':
      return "REGISTRE D'INVENTAIRE GÉNÉRAL DES LABORATOIRES — 34-3";
    case '36-3':
      return "REGISTRE D'UTILISATION DU MATÉRIEL DE LABORATOIRE — 36-3";
  }
}

function resolveOfficialRegisterSigners(
  code: OfficialRegisterCode,
  options: InternalOfficialRegisterRenderFlags,
  printSettings: PrintSettings,
  activeRank: string
): Array<{ title: string; subtitle: string; className: string }> {
  if (options.customSigners && options.customSigners.length > 0) {
    return options.customSigners.map((roleLabel, idx) => ({
      title: roleLabel,
      subtitle: '(الختم والإمضاء)',
      className: `eq-reg-sig-custom-${idx}`,
    }));
  }

  const sig = printSettings.signatures || DEFAULT_PRINT_SETTINGS.signatures;

  if (!options.useSettingsSigners) {
    return getDefaultSignatoriesForRegister(code, activeRank).map((roleLabel, idx) => ({
      title: roleLabel,
      subtitle: '(الختم والإمضاء)',
      className: `eq-reg-sig-default-${idx}`,
    }));
  }

  const signers: Array<{ title: string; subtitle: string; className: string }> = [];
  const economistTitle =
    (sig.economistTitle || 'المقتصد / المسير المالي').trim() || 'المقتصد / المسير المالي';
  const nazirTitle = (sig.nazirTitle || 'الناظر').replace(/ناظر\s*الدروس/g, 'الناظر');
  const principalTitle = sig.principalTitle || 'مدير(ة) المؤسسة';

  if ((code === '24-2' || code === '34-3') && sig.showEconomist) {
    signers.push({
      title: economistTitle,
      subtitle: '(الختم والإمضاء)',
      className: 'eq-reg-sig-economist',
    });
  }

  if (sig.showLabManager !== false) {
    signers.push({
      title: activeRank,
      subtitle: '(الختم والإمضاء)',
      className: 'eq-reg-sig-lab',
    });
  }

  if (code === '25-2' && sig.showEconomist && sig.signersCount !== 1) {
    signers.push({
      title: economistTitle,
      subtitle: '(الختم والإمضاء)',
      className: 'eq-reg-sig-economist',
    });
  }

  if (sig.signersCount !== 1 && sig.showNazir) {
    signers.push({
      title: nazirTitle,
      subtitle: '(الختم والإمضاء)',
      className: 'eq-reg-sig-nazir',
    });
  }

  if (code === '36-3' && sig.showEconomist && sig.signersCount !== 1) {
    signers.push({
      title: economistTitle,
      subtitle: '(الختم والإمضاء)',
      className: 'eq-reg-sig-economist',
    });
  }

  if (sig.showTeacher) {
    signers.push({
      title: sig.teacherTitle || 'أستاذ المادة',
      subtitle: '(التوقيع)',
      className: 'eq-reg-sig-teacher',
    });
  }

  if (sig.showInspector) {
    signers.push({
      title: sig.inspectorTitle || 'مفتش المادة',
      subtitle: '(تأشيرة وختم المفتش)',
      className: 'eq-reg-sig-inspector',
    });
  }

  if (sig.signersCount !== 1 && sig.showPrincipal !== false) {
    signers.push({
      title: principalTitle,
      subtitle: '(الختم والإمضاء)',
      className: 'eq-reg-sig-principal',
    });
  }

  return signers;
}

export function generateOfficialRegisterPrintHtml(
  code: OfficialRegisterCode,
  entries: OfficialRegistryEntry[],
  meta: OfficialRegisterPrintSchoolMeta,
  options: OfficialRegisterPrintOptions = DEFAULT_OFFICIAL_REGISTER_PRINT_OPTIONS,
  printSettings: PrintSettings = DEFAULT_PRINT_SETTINGS
): string {
  const def = getOfficialRegisterDef(code);
  const inst = printSettings.institution || DEFAULT_PRINT_SETTINGS.institution;
  const layout = printSettings.layout || DEFAULT_PRINT_SETTINGS.layout;
  const appearance = printSettings.appearance || DEFAULT_PRINT_SETTINGS.appearance;
  const sig = printSettings.signatures || DEFAULT_PRINT_SETTINGS.signatures;

  const isBw = appearance.colorMode === 'blackAndWhite';
  const isGrayscale = appearance.colorMode === 'grayscale';
  const isCompact = Boolean(appearance.compactRows);
  const isStriped = appearance.tableStriped !== false;
  const highContrast =
    Boolean(appearance.highContrastBorders) || appearance.borderStyle === 'high_contrast' || isBw;
  const isDoubleBorder = appearance.borderStyle === 'double_official';
  const isCompactHeader = inst.headerStyle === 'compact';
  const isModernHeader = inst.headerStyle === 'modern';
  const isHeaderHidden = !options.includeHeader || inst.headerStyle === 'minimal';

  const scaleMultiplier =
    (layout.fontSizeScale === 'small' ? 0.88 : layout.fontSizeScale === 'large' ? 1.13 : 1) *
    ((layout.customScalePercent || 100) / 100);

  const lineHeightVal =
    layout.lineHeight === 'compact' ? '1.28' : layout.lineHeight === 'relaxed' ? '1.65' : '1.42';

  const marginMm = layout.margins === 'compact' ? 8 : layout.margins === 'spacious' ? 20 : 12;
  const gutterMm = Math.max(0, Math.min(25, Number(layout.gutterMm) || 0));
  const paperSize = (layout.paperSize || 'a4').toUpperCase();
  const pageOrientation = layout.orientation === 'portrait' ? 'portrait' : 'landscape';

  const fontStack =
    layout.fontFamily === 'ManaraDocs'
      ? "'ManaraDocs', 'ManaraDocsAmatti', 'Cairo', 'Amiri', sans-serif"
      : `'${layout.fontFamily || 'Cairo'}', 'Cairo', 'Amiri', 'Segoe UI', Tahoma, sans-serif`;

  const inkPrimary = isBw ? '#000000' : isGrayscale ? '#18181b' : '#1b2b16';
  const accentDark = isBw ? '#000000' : isGrayscale ? '#27272a' : '#243a1d';
  const accentMuted = isBw ? '#333333' : isGrayscale ? '#52525b' : '#4a5c41';
  const headerBg = isBw ? '#ffffff' : isGrayscale ? '#e4e4e7' : '#2b3d22';
  const headerText = isBw || isGrayscale ? '#000000' : '#ffffff';
  const subHeaderBg = isBw ? '#ffffff' : isGrayscale ? '#f4f4f5' : '#eef3ea';
  const kpiBg = isBw ? '#ffffff' : isGrayscale ? '#f4f4f5' : '#f5f8f2';
  const stripeBg = isBw ? '#ffffff' : isGrayscale ? '#f8f8f8' : '#f9faf7';
  const borderStrong = highContrast ? '#000000' : isGrayscale ? '#71717a' : '#2b3d22';
  const borderLight = highContrast ? '#000000' : isGrayscale ? '#d4d4d8' : '#cfd7ca';
  const thBorderColor = highContrast ? '#000000' : isBw || isGrayscale ? borderStrong : '#344c2b';

  const country = escapePrintHtml(
    meta.country || inst.country || 'الجمهورية الجزائرية الديمقراطية الشعبية'
  );
  const ministry = escapePrintHtml(meta.ministry || inst.ministry || 'وزارة التربية الوطنية');
  const directorate = escapePrintHtml(
    meta.directorate || inst.directorate || 'مديرية التربية لولاية ...'
  );
  const activeSchool = meta.schoolName || inst.school || 'المؤسسة التربوية';
  const activeCommune = meta.commune ?? inst.commune ?? '';
  const schoolFormatted = escapePrintHtml(formatSchoolWithCommune(activeSchool, activeCommune));
  const laboratory = escapePrintHtml(
    meta.laboratory || inst.laboratory || 'مخبر العلوم الفيزيائية وعلوم الطبيعة والحياة'
  );
  const academicYear = escapePrintHtml(
    meta.academicYear || inst.academicYear || getCurrentAcademicYear()
  );
  const circularRef = escapePrintHtml(getOfficialCircularReference(code));
  const frenchSubtitle = escapePrintHtml(getOfficialFrenchSubtitle(code));
  const activeLabRank = resolveActiveLabRank(meta.labManagerTitle, sig.labManagerTitle);
  const logoSrc = meta.logoUrl || inst.customLogoUrl || '/ministry-logo.png';
  const showLogo = options.showLogo !== false && inst.showLogo !== false;

  const isBlankMode = options.mode === 'blank' || options.scope === 'blank_form';
  const rowsToRender = isBlankMode ? [] : entries;
  const blankRowTarget = isBlankMode
    ? Math.max(4, Math.min(35, options.blankRowsCount || 16))
    : Math.max(0, Math.min(25, options.blankRowsCount || 0));

  const summary = computeOfficialRegisterSummary(rowsToRender, code);
  const resolvedSigners = resolveOfficialRegisterSigners(
    code,
    options as InternalOfficialRegisterRenderFlags,
    printSettings,
    activeLabRank
  );

  const startPage = Math.max(1, Number(options.startPageNumber) || 1);
  const folioText = options.registerFolioNumber.trim()
    ? `رقم السجل / الدفتر: ${escapePrintHtml(options.registerFolioNumber.trim())}`
    : `رقم الصفحة: ${startPage}`;

  const now = new Date();
  const printDateStr = now.toLocaleDateString('ar-DZ', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const printDateNumeric = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1)
    .toString()
    .padStart(2, '0')}/${now.getFullYear()}`;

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

  const headerHtml = !isHeaderHidden
    ? `
      <header class="eq-reg-header official-header ${isCompactHeader ? 'is-compact-header' : ''}">
        ${
          inst.showRepublicHeader !== false
            ? `<h2 class="eq-reg-republic republic-title">${country}</h2>`
            : ''
        }
        ${
          inst.showMinistry !== false
            ? `<h3 class="eq-reg-ministry ministry-title">${ministry}</h3>`
            : ''
        }
        <div class="eq-reg-header-grid">
          ${
            inst.showInstitutionDetails !== false
              ? `
                <div class="eq-reg-header-right">
                  <div>${directorate}</div>
                  <div><strong>المؤسسة:</strong> ${schoolFormatted}</div>
                  <div><strong>المصلحة / المخبر:</strong> ${laboratory}</div>
                </div>
              `
              : '<div class="eq-reg-header-right"></div>'
          }

          <div class="eq-reg-header-center">
            ${
              showLogo
                ? `<img src="${escapePrintHtml(logoSrc)}" alt="شعار المؤسسة" class="eq-reg-logo" />`
                : ''
            }
            <div class="eq-reg-code-pill">${escapePrintHtml(def.classificationLabel)}</div>
          </div>

          <div class="eq-reg-header-left ${isModernHeader ? 'is-modern-left' : ''}">
            <div class="eq-reg-header-left-row">
              <strong>السنة الدراسية:</strong>
              <span dir="ltr">${academicYear}</span>
            </div>
            <div class="eq-reg-header-left-row">
              <strong>الترقيم:</strong>
              <span>${folioText}${options.registerFolioNumber.trim() ? ` · ص ${startPage}` : ''}</span>
            </div>
            ${
              inst.showDate !== false
                ? `
                  <div class="eq-reg-header-left-row">
                    <strong>تاريخ التحرير:</strong>
                    <span dir="ltr">${escapePrintHtml(printDateNumeric)}</span>
                  </div>
                `
                : ''
            }
          </div>
        </div>
      </header>
    `
    : '';

  const openingClauseHtml = options.includeOpeningClause
    ? `
      <div class="eq-reg-opening opening-clause">
        <span><strong>المرجع التنظيمي:</strong> ${circularRef}</span>
        ${
          options.filterLabel
            ? `<span class="eq-reg-scope-tag"><strong>النطاق المطبوع:</strong> ${escapePrintHtml(options.filterLabel)}</span>`
            : ''
        }
      </div>
    `
    : '';

  const summaryBandHtml =
    options.includeSummary && !isBlankMode
      ? code === '24-2' || code === '34-3'
        ? `
          <section class="eq-reg-kpi-strip" aria-label="ملخص السجل">
            <div class="eq-reg-kpi">
              <div class="eq-reg-kpi-label">إجمالي القيود المطبوعة</div>
              <div class="eq-reg-kpi-val">${summary.totalEntries}</div>
            </div>
            <div class="eq-reg-kpi">
              <div class="eq-reg-kpi-label">قيد الخدمة</div>
              <div class="eq-reg-kpi-val">${summary.activeCount}</div>
            </div>
            <div class="eq-reg-kpi">
              <div class="eq-reg-kpi-label">مسجلة الخروج / الإسقاط</div>
              <div class="eq-reg-kpi-val">${summary.exitedCount}</div>
            </div>
            <div class="eq-reg-kpi">
              <div class="eq-reg-kpi-label">القيمة الإجمالية المقدرة</div>
              <div class="eq-reg-kpi-val"><span dir="ltr">${summary.totalValueNumeric.toLocaleString('fr-DZ')}</span> دج</div>
            </div>
          </section>
        `
        : code === '25-2'
        ? `
          <section class="eq-reg-kpi-strip" aria-label="ملخص دفتر الجرد الدائم">
            <div class="eq-reg-kpi">
              <div class="eq-reg-kpi-label">عدد المواد</div>
              <div class="eq-reg-kpi-val">${summary.totalEntries}</div>
            </div>
            <div class="eq-reg-kpi">
              <div class="eq-reg-kpi-label">مجموع المداخل</div>
              <div class="eq-reg-kpi-val">${summary.totalIn}</div>
            </div>
            <div class="eq-reg-kpi">
              <div class="eq-reg-kpi-label">مجموع المخارج</div>
              <div class="eq-reg-kpi-val">${summary.totalOut}</div>
            </div>
            <div class="eq-reg-kpi">
              <div class="eq-reg-kpi-label">إجمالي الأرصدة الباقية</div>
              <div class="eq-reg-kpi-val">${summary.totalBalance}</div>
            </div>
          </section>
        `
        : `
          <section class="eq-reg-kpi-strip" aria-label="ملخص سجل استعمال الوسائل">
            <div class="eq-reg-kpi">
              <div class="eq-reg-kpi-label">عدد الحصص</div>
              <div class="eq-reg-kpi-val">${summary.totalEntries}</div>
            </div>
            <div class="eq-reg-kpi">
              <div class="eq-reg-kpi-label">مؤشرة الاستلام</div>
              <div class="eq-reg-kpi-val">${summary.signedPickupCount}</div>
            </div>
            <div class="eq-reg-kpi">
              <div class="eq-reg-kpi-label">مؤشرة الإرجاع</div>
              <div class="eq-reg-kpi-val">${summary.signedReturnCount}</div>
            </div>
            <div class="eq-reg-kpi">
              <div class="eq-reg-kpi-label">بانتظار الإرجاع</div>
              <div class="eq-reg-kpi-val">${summary.pendingReturnCount}</div>
            </div>
          </section>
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
          <td class="seq-cell">${(idx + 1).toString().padStart(2, '0')}</td>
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
          <td class="seq-cell">${isBlankMode ? '' : rowNum.toString().padStart(2, '0')}</td>
          ${cells}
        </tr>
      `;
    })
    .join('');

  const emptyStateRowHtml =
    rowsToRender.length === 0 && blankRowTarget === 0
      ? `
        <tr>
          <td colspan="${def.columns.length + 1}" class="eq-reg-empty">
            لا توجد قيود مسجلة حالياً في هذا السجل
          </td>
        </tr>
      `
      : '';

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
              <td class="num-cell">${summary.totalValueNumeric > 0 ? `<span dir="ltr">${summary.totalValueNumeric.toLocaleString('fr-DZ')}</span> دج` : '—'}</td>
              <td></td>
            </tr>
          </tfoot>
        `
        : code === '24-2' || code === '34-3'
        ? `
          <tfoot>
            <tr class="totals-row">
              <td colspan="5" style="text-align: center; font-weight: 800;">الحصيلة الإجمالية للسجل (${rowsToRender.length} قيد · قيد الخدمة: ${summary.activeCount})</td>
              <td class="num-cell">${summary.totalValueNumeric > 0 ? `<span dir="ltr">${summary.totalValueNumeric.toLocaleString('fr-DZ')}</span> دج` : '—'}</td>
              <td colspan="3"></td>
            </tr>
          </tfoot>
        `
        : ''
      : '';

  const closingClauseHtml =
    options.includeClosingClause !== false
      ? `
        <div class="eq-reg-closing closing-note">
          <div class="eq-reg-closing-note">
            ${
              isBlankMode
                ? `نموذج رسمي مرقّم ومسطّر لـ «${escapePrintHtml(def.title)}» (${escapePrintHtml(def.classificationLabel)}) للتدوين اليدوي والمصادقة الإدارية.`
                : code === '25-2'
                ? `حُصر وأُوقف هذا الدفتر عند البند رقم (${rowsToRender.length}) بمجموع مداخل (${summary.totalIn}) ومخارج (${summary.totalOut}) ورصيد إجمالي (${summary.totalBalance}).`
                : code === '36-3'
                ? `حُصر سجل استعمال الوسائل المخبرية عند الحصة رقم (${rowsToRender.length}) · مؤشرة الاستلام (${summary.signedPickupCount}) · مؤشرة الإرجاع (${summary.signedReturnCount}).`
                : `حُصر وأُوقف هذا السجل الرسمي عند القيد رقم (${rowsToRender.length}) بقيمة مالية إجمالية مقدرة بـ (${summary.totalValueNumeric.toLocaleString('fr-DZ')} دج).`
            }
          </div>
          <div class="eq-reg-closing-date">
            ${folioText} · حرر في: ${escapePrintHtml(printDateStr)}
          </div>
        </div>
      `
      : '';

  const signaturesHtml =
    options.includeSignatures && sig.showSignatures !== false && resolvedSigners.length > 0
      ? `
        <section class="eq-reg-signatures signatures-section official-reg-signatures-grid">
          ${resolvedSigners
            .map(
              (signer) => `
            <div class="eq-reg-sig-card ${signer.className}">
              <div>
                <div class="eq-reg-sig-title">${escapePrintHtml(signer.title)}</div>
                <div class="eq-reg-sig-sub">${escapePrintHtml(signer.subtitle)}</div>
              </div>
              ${
                sig.reserveStampSpace
                  ? `<div class="eq-reg-stamp-zone">الختم والإمضاء</div>`
                  : `<div class="eq-reg-sig-spacer"></div>`
              }
            </div>
          `
            )
            .join('')}
        </section>
      `
      : '';

  return `
    <style>
      @page {
        size: ${paperSize} ${pageOrientation};
        margin: ${marginMm}mm;
      }
      ${
        gutterMm > 0
          ? `
        @page :left {
          margin-right: ${marginMm + gutterMm}mm;
          margin-left: ${marginMm}mm;
        }
        @page :right {
          margin-left: ${marginMm + gutterMm}mm;
          margin-right: ${marginMm}mm;
        }
      `
          : ''
      }
      .official-reg-sheet {
        width: 100%;
        font-family: ${fontStack};
        font-size: ${9 * scaleMultiplier}pt;
        line-height: ${lineHeightVal};
        color: ${inkPrimary};
        background: #ffffff;
        direction: rtl;
      }
      .eq-reg-header {
        border-bottom: 2px solid ${borderStrong};
        padding-bottom: 7px;
        margin-bottom: 8px;
      }
      .eq-reg-header.is-compact-header {
        padding-bottom: 4px;
        margin-bottom: 5px;
      }
      .eq-reg-republic {
        text-align: center;
        font-family: 'Amiri', 'Cairo', serif;
        font-size: ${12.5 * scaleMultiplier}pt;
        font-weight: 800;
        color: ${inkPrimary};
        margin: 0;
        letter-spacing: 0.2px;
      }
      .eq-reg-ministry {
        text-align: center;
        font-family: 'Amiri', 'Cairo', serif;
        font-size: ${10.5 * scaleMultiplier}pt;
        font-weight: 700;
        color: ${accentMuted};
        margin: 1px 0 6px;
      }
      .eq-reg-header.is-compact-header .eq-reg-republic {
        font-size: ${11 * scaleMultiplier}pt;
      }
      .eq-reg-header.is-compact-header .eq-reg-ministry {
        font-size: ${9.5 * scaleMultiplier}pt;
        margin-bottom: 4px;
      }
      .eq-reg-header-grid {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        font-size: ${8.6 * scaleMultiplier}pt;
      }
      .eq-reg-header-right {
        flex: 1.25;
        text-align: right;
        line-height: 1.55;
        font-weight: 700;
      }
      .eq-reg-header-center {
        flex: 0.45;
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
      }
      .eq-reg-logo {
        height: 44px;
        max-width: 58px;
        object-fit: contain;
      }
      .eq-reg-code-pill {
        border: 1.5px solid ${borderStrong};
        background: ${isBw ? '#ffffff' : subHeaderBg};
        color: ${accentDark};
        font-weight: 900;
        font-size: ${9 * scaleMultiplier}pt;
        padding: 1.5px 10px;
        border-radius: 3px;
        font-variant-numeric: tabular-nums;
      }
      .eq-reg-header-left {
        flex: 1.2;
        text-align: left;
        line-height: 1.5;
        border: 1px solid ${borderLight};
        background: ${isBw ? '#ffffff' : subHeaderBg};
        padding: 5px 9px;
        border-radius: 3px;
        font-size: ${8.1 * scaleMultiplier}pt;
      }
      .eq-reg-header-left.is-modern-left {
        background: #ffffff;
        border-right: 3px solid ${borderStrong};
      }
      .eq-reg-header-left-row {
        display: flex;
        justify-content: space-between;
        gap: 10px;
        direction: rtl;
      }
      .eq-reg-banner {
        background: ${headerBg};
        color: ${headerText};
        border: ${isBw || isGrayscale ? `1.5px solid ${borderStrong}` : 'none'};
        ${isDoubleBorder ? `outline: 3px double ${borderStrong}; outline-offset: 2px;` : ''}
        padding: 7px 14px;
        margin: 8px 0;
        text-align: center;
        border-radius: 3px;
      }
      .eq-reg-banner-ar {
        font-size: ${13.5 * scaleMultiplier}pt;
        font-weight: 900;
        margin: 0;
        letter-spacing: 0.2px;
      }
      .eq-reg-banner-fr {
        font-size: ${8.2 * scaleMultiplier}pt;
        font-weight: 700;
        letter-spacing: 0.7px;
        text-transform: uppercase;
        opacity: ${isBw ? '1' : '0.92'};
        margin-top: 2px;
      }
      .eq-reg-banner-meta {
        font-size: ${7.8 * scaleMultiplier}pt;
        margin-top: 2px;
        opacity: 0.9;
      }
      .eq-reg-opening {
        font-size: ${8.1 * scaleMultiplier}pt;
        color: ${inkPrimary};
        background: ${isBw ? '#ffffff' : subHeaderBg};
        border: 1px solid ${borderLight};
        border-right: 3px solid ${borderStrong};
        padding: 4px 10px;
        border-radius: 2px;
        margin-bottom: 8px;
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 8px;
      }
      .eq-reg-scope-tag {
        color: ${accentMuted};
        font-weight: 700;
      }
      .eq-reg-kpi-strip {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 6px;
        margin-bottom: 8px;
      }
      .eq-reg-kpi {
        border: 1px solid ${borderLight};
        border-top: 2.5px solid ${borderStrong};
        background: ${kpiBg};
        padding: 4px 6px;
        text-align: center;
        border-radius: 2px;
      }
      .eq-reg-kpi-label {
        font-size: ${7.3 * scaleMultiplier}pt;
        color: ${accentMuted};
        font-weight: 700;
        margin-bottom: 1px;
      }
      .eq-reg-kpi-val {
        font-size: ${10.5 * scaleMultiplier}pt;
        font-weight: 900;
        color: ${inkPrimary};
        font-variant-numeric: tabular-nums;
      }
      table.official-table {
        width: 100%;
        border-collapse: collapse;
        table-layout: fixed;
        margin: 4px 0 8px;
        font-size: ${isCompact ? 7.6 * scaleMultiplier : 8.3 * scaleMultiplier}pt;
        border: ${isDoubleBorder ? `3px double ${borderStrong}` : `1.5px solid ${borderStrong}`};
      }
      table.official-table thead {
        display: table-header-group;
      }
      table.official-table tr {
        break-inside: avoid;
        page-break-inside: avoid;
      }
      table.official-table th {
        background: ${headerBg};
        color: ${headerText};
        border: 1px solid ${thBorderColor};
        padding: ${isCompact ? '4px 3px' : '6px 4px'};
        font-weight: 800;
        text-align: center;
        vertical-align: middle;
        line-height: 1.25;
        word-wrap: break-word;
      }
      table.official-table td {
        border: 1px solid ${borderLight};
        padding: ${isCompact ? '3px 4px' : '5px 5px'};
        vertical-align: middle;
        background: #ffffff;
        word-wrap: break-word;
        overflow-wrap: break-word;
        line-height: 1.35;
      }
      ${
        isStriped
          ? `
        table.official-table tbody tr:nth-child(even) td {
          background: ${stripeBg};
        }
      `
          : ''
      }
      table.official-table td.seq-cell {
        text-align: center;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        color: ${accentMuted};
      }
      table.official-table td.num-cell {
        text-align: center;
        font-variant-numeric: tabular-nums;
        font-weight: 800;
        color: ${accentDark};
      }
      table.official-table td.txt-cell {
        text-align: right;
      }
      table.official-table tr.blank-row td {
        height: ${isCompact ? '20px' : '24px'};
      }
      table.official-table tr.totals-row td {
        background: ${isBw ? '#ffffff' : subHeaderBg};
        border-top: 2px solid ${borderStrong};
        border-bottom: 2px solid ${borderStrong};
        font-weight: 800;
        color: ${accentDark};
        padding: ${isCompact ? '4px 4px' : '6px 5px'};
      }
      .eq-reg-empty {
        text-align: center;
        padding: 18px;
        font-weight: 700;
        color: ${accentMuted};
      }
      .eq-reg-closing {
        margin-top: 8px;
        border: 1px solid ${borderLight};
        border-right: 3px solid ${borderStrong};
        background: ${isBw ? '#ffffff' : subHeaderBg};
        padding: 7px 12px;
        font-size: ${8.1 * scaleMultiplier}pt;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        break-inside: avoid;
        page-break-inside: avoid;
      }
      .eq-reg-closing-note {
        font-weight: 700;
        color: ${inkPrimary};
      }
      .eq-reg-closing-date {
        font-weight: 800;
        white-space: nowrap;
        color: ${accentDark};
      }
      .eq-reg-signatures {
        margin-top: 10px;
        display: flex;
        justify-content: space-between;
        gap: 10px;
        break-inside: avoid;
        page-break-inside: avoid;
      }
      .eq-reg-sig-card {
        flex: 1;
        border: 1px solid ${borderLight};
        border-radius: 3px;
        padding: 6px 8px;
        text-align: center;
        min-height: ${sig.reserveStampSpace ? '76px' : '54px'};
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        background: #ffffff;
      }
      .eq-reg-sig-title {
        font-weight: 800;
        font-size: ${8.8 * scaleMultiplier}pt;
        color: ${inkPrimary};
      }
      .eq-reg-sig-sub {
        font-size: ${7.2 * scaleMultiplier}pt;
        color: ${accentMuted};
        margin-top: 1px;
      }
      .eq-reg-stamp-zone {
        margin: 6px auto 0;
        width: 48px;
        height: 48px;
        border: 1px dashed ${borderLight};
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 6.5pt;
        color: ${accentMuted};
      }
      .eq-reg-sig-spacer {
        height: 20px;
      }
      @media print {
        .official-reg-sheet {
          padding: 0;
        }
        table.official-table th,
        .eq-reg-banner,
        .eq-reg-kpi,
        .eq-reg-closing {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
      }
    </style>

    <div class="official-reg-sheet">
      ${headerHtml}

      <div class="eq-reg-banner title-banner">
        <h1 class="eq-reg-banner-ar">${escapePrintHtml(def.title)}${isBlankMode ? ' — نموذج رسمي فارغ للترقيم والكتابة اليدوية' : ''}</h1>
        <div class="eq-reg-banner-fr">${frenchSubtitle}</div>
        <div class="eq-reg-banner-meta">${escapePrintHtml(def.categoryLabel)}${options.filterLabel ? ` · ${escapePrintHtml(options.filterLabel)}` : ''}</div>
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
          ${emptyStateRowHtml}
        </tbody>
        ${totalFooterRowHtml}
      </table>

      ${closingClauseHtml}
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
  const normalizedOptions: OfficialRegisterPrintOptions = {
    ...DEFAULT_OFFICIAL_REGISTER_PRINT_OPTIONS,
    ...options,
  };
  const isBlank = normalizedOptions.mode === 'blank' || normalizedOptions.scope === 'blank_form';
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
    officialRegisterKind: code,
    officialRegisterTitle: def.title,
    officialRegisterEntriesCount: entries.length,
    defaultOfficialRegisterOptions: normalizedOptions,
    customHtml: generateOfficialRegisterPrintHtml(code, effectiveEntries, meta, normalizedOptions),
    renderCustomHtml: (
      settings: PrintSettings,
      _stockCardOptions,
      officialRegisterOptions?: OfficialRegisterPrintOptions
    ) => {
      const activeRegOpts: OfficialRegisterPrintOptions = {
        ...normalizedOptions,
        ...(officialRegisterOptions || {}),
      };
      const renderBlank =
        activeRegOpts.mode === 'blank' || activeRegOpts.scope === 'blank_form';
      const renderEntries = renderBlank ? [] : entries;

      const mergedOptions: InternalOfficialRegisterRenderFlags = {
        ...activeRegOpts,
        includeHeader: settings.institution.headerStyle !== 'minimal' && activeRegOpts.includeHeader,
        includeSignatures: settings.signatures.showSignatures && activeRegOpts.includeSignatures,
        useSettingsSigners: true,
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
        logoUrl: settings.institution.customLogoUrl || meta.logoUrl,
      };
      return generateOfficialRegisterPrintHtml(
        code,
        renderEntries,
        mergedMeta,
        mergedOptions,
        settings
      );
    },
  };
}
