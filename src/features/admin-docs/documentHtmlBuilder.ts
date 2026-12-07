import { normalizeLabSignersList, replaceDefaultAndLegacyLabRanks } from '../../lib/utils';
import {
  AccentColorOption,
  AdminTableRow,
  AdminTemplateItem,
  BorderStyleOption,
  DocFormatType,
  FontFamilyOption,
  FontSizeScaleOption,
  LineSpacingOption,
  PaperMarginOption,
  PaperOrientationOption,
  PaperSizeOption,
} from './types';

export function normalizeAdminSearch(str: string): string {
  return (str || '')
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[\u064B-\u065F]/g, '')
    .trim();
}

export function sanitizeAdminTerm(val: string | undefined, activeLabRank: string): string {
  const nazirCleaned = val ? String(val).replace(/ناظر\s*الدروس/g, 'الناظر') : '';
  return replaceDefaultAndLegacyLabRanks(nazirCleaned, activeLabRank);
}

export interface BuildAdminDocHtmlParams {
  selectedTemplate: AdminTemplateItem;
  activeLabRank: string;
  country: string;
  ministry: string;
  directorate: string;
  formattedSchool: string;
  docFormatType: DocFormatType;
  docDate: string;
  docRef: string;
  docSender: string;
  docRecipient: string;
  docDepartment: string;
  docAcademicYear: string;
  docLocation: string;
  docSubject: string;
  docContent: string;
  docNotes: string;
  docRows: AdminTableRow[];
  docTableHeaders: string[];
  docSigners: string[];
  showCorrespondenceMeta: boolean;
  showSubject: boolean;
  showReference: boolean;
  showApprovalBox: boolean;
  showStampSpace: boolean;
  paperOrientation: PaperOrientationOption;
  paperMargins: PaperMarginOption;
  paperSize: PaperSizeOption;
  showBottomReleaseDate: boolean;
  showTopHeaderDate: boolean;
  fontFamily: FontFamilyOption;
  fontSizeScale: FontSizeScaleOption;
  lineSpacing: LineSpacingOption;
  borderStyle: BorderStyleOption;
  accentColor: AccentColorOption;
  closingFormula: string;
  stampGriffeName: string;
  stampGriffeGrade: string;
  stampServiceSchool: string;
  stampServiceDept: string;
  includeStampVisualDiagram: boolean;
}

export function buildAdministrativeDocumentHtml(params: BuildAdminDocHtmlParams): string {
  const {
    selectedTemplate,
    activeLabRank,
    country,
    ministry,
    directorate,
    formattedSchool,
    docFormatType,
    docDate,
    docRef,
    docSender,
    docRecipient,
    docDepartment,
    docAcademicYear,
    docLocation,
    docSubject,
    docContent,
    docNotes,
    docRows,
    docTableHeaders,
    docSigners,
    showCorrespondenceMeta,
    showSubject,
    showReference,
    showApprovalBox,
    showStampSpace,
    paperOrientation,
    paperMargins,
    paperSize,
    showBottomReleaseDate,
    showTopHeaderDate,
    fontFamily,
    fontSizeScale,
    lineSpacing,
    borderStyle,
    accentColor,
    closingFormula,
    stampGriffeName,
    stampGriffeGrade,
    stampServiceSchool,
    stampServiceDept,
    includeStampVisualDiagram,
  } = params;

  const sanitizeTerm = (val?: string) => sanitizeAdminTerm(val, activeLabRank);

  const tableHeaders = (docTableHeaders && docTableHeaders.length > 0)
    ? docTableHeaders
    : (selectedTemplate.tableHeaders || ['الرقم', 'البيان', 'المرجع / الرمز', 'الكمية', 'الملاحظات']);
  const hasCol5 = (tableHeaders.length >= 5) || docRows.some(r => Boolean(r.col5));

  const colors = {
    emerald: { primary: '#0f766e', light: '#f0fdfa', border: '#99f6e4', dark: '#115e59', text: '#0f172a' },
    slate: { primary: '#334155', light: '#f8fafc', border: '#cbd5e1', dark: '#1e293b', text: '#0f172a' },
    navy: { primary: '#1e3a8a', light: '#eff6ff', border: '#bfdbfe', dark: '#172554', text: '#0f172a' },
    monochrome: { primary: '#18181b', light: '#f4f4f5', border: '#d4d4d8', dark: '#09090b', text: '#09090b' }
  }[accentColor] || { primary: '#0f766e', light: '#f0fdfa', border: '#99f6e4', dark: '#115e59', text: '#0f172a' };

  const fontCss = fontFamily === 'cairo'
    ? "'Cairo', 'Segoe UI', Tahoma, sans-serif"
    : fontFamily === 'manara' || fontFamily === 'ManaraDocs'
    ? "'ManaraDocs', 'ManaraDocsAmatti', 'Amiri', serif"
    : fontFamily === 'traditional'
    ? "'Traditional Arabic', 'Amiri', serif"
    : fontFamily === 'system'
    ? "system-ui, -apple-system, sans-serif"
    : "'Amiri', 'Traditional Arabic', serif";

  const baseFontSize = fontSizeScale === 'compact' ? '12.5px' : fontSizeScale === 'large' ? '15.5px' : '14px';
  const marginMm = paperMargins === 'compact' ? '10mm' : paperMargins === 'spacious' ? '20mm' : '15mm';
  const borderCss = borderStyle === 'official_double'
    ? `border: 4px double ${colors.primary}; padding: 16px;`
    : borderStyle === 'subtle'
    ? `border: 1px solid ${colors.border}; padding: 18px;`
    : 'border: none; padding: 0;';

  let formatHeaderHtml: string;
  if (docFormatType === 'correspondence') {
    formatHeaderHtml = `
      <div class="title-box" style="background-color: ${colors.light}; border: 2px solid ${colors.primary}; border-radius: 8px; padding: 10px 16px; text-align: center; margin: 16px 0;">
        <h1 style="margin: 0; font-size: 19px; color: ${colors.primary}; font-weight: 900;">${selectedTemplate.title}</h1>
      </div>
      ${showCorrespondenceMeta ? `
        <div class="correspondence-meta" style="background-color: #fafaf9; border-right: 5px solid ${colors.primary}; border-radius: 4px; padding: 10px 14px; margin: 14px 0; font-size: 13.5px; border: 1px solid #e2e8f0; border-right-width: 5px;">
          <div style="margin-bottom: 4px;"><strong>من:</strong> ${docSender}</div>
          <div style="margin-bottom: 4px;"><strong>إلى:</strong> ${docRecipient}</div>
          ${showSubject ? `<div style="color: ${colors.primary}; font-weight: bold; margin-top: 5px;"><strong>الموضوع:</strong> ${docSubject}</div>` : ''}
        </div>
      ` : (showSubject ? `<div style="font-weight: bold; color: ${colors.primary}; margin: 12px 0 6px; font-size: 14px;"><strong>الموضوع:</strong> ${docSubject}</div>` : '')}
    `;
  } else if (docFormatType === 'voucher_form') {
    formatHeaderHtml = `
      <div style="border: 2px solid ${colors.primary}; border-radius: 8px; background-color: #ffffff; margin: 16px 0; overflow: hidden;">
        <div style="background-color: ${colors.primary}; color: #ffffff; padding: 8px 16px; text-align: center; font-weight: bold; font-size: 16px; letter-spacing: 0.5px;">
          ${selectedTemplate.title}
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 12px 16px; background-color: ${colors.light}; font-size: 12.5px; border-bottom: 1px solid ${colors.border};">
          <div><strong>المصلحة / المخبر:</strong> ${docDepartment || 'مخبر العلوم'}</div>
          <div><strong>المحرر / المسؤول:</strong> ${docSender || 'الملحق بالمخبر'}</div>
          <div><strong>السنة الدراسية:</strong> ${docAcademicYear || '2026 / 2027'}</div>
          ${(!showBottomReleaseDate || showTopHeaderDate) && docDate ? `<div><strong>تاريخ الطلب:</strong> ${docDate}</div>` : ''}
          ${showReference && docRef ? `<div style="grid-column: span 2;"><strong>سند رقم:</strong> ${docRef}</div>` : ''}
          ${showSubject ? `<div style="grid-column: span 2; color: ${colors.primary}; font-weight: bold;"><strong>الغرض / الموضوع:</strong> ${docSubject}</div>` : ''}
        </div>
      </div>
    `;
  } else if (docFormatType === 'minutes_pv') {
    formatHeaderHtml = `
      <div style="text-align: center; margin: 16px 0 12px;">
        <div style="display: inline-block; border-bottom: 3px double ${colors.primary}; padding-bottom: 6px;">
          <h1 style="margin: 0; font-size: 20px; color: ${colors.primary}; font-weight: 900;">${selectedTemplate.title}</h1>
        </div>
        ${showReference && docRef ? `<div style="font-size: 12px; color: #64748b; margin-top: 4px;">رقم القيد: ${docRef}</div>` : ''}
      </div>
      <div style="background-color: ${colors.light}; border: 1px solid ${colors.border}; border-radius: 6px; padding: 8px 12px; margin: 12px 0; font-size: 13px;">
        <strong>تاريخ ومكان الانعقاد:</strong> في يوم ${docDate} بمقر ${formattedSchool} (${docDepartment || 'المخبر'})
        ${showSubject ? `<div style="margin-top: 3px; color: ${colors.primary};"><strong>جدول الأعمال:</strong> ${docSubject}</div>` : ''}
      </div>
    `;
  } else if (docFormatType === 'report') {
    formatHeaderHtml = `
      <div style="border-right: 6px solid ${colors.primary}; background-color: ${colors.light}; padding: 12px 18px; margin: 16px 0; border-radius: 0 8px 8px 0; border: 1px solid #e2e8f0; border-right-width: 6px;">
        <h1 style="margin: 0 0 6px 0; font-size: 18px; color: ${colors.primary}; font-weight: 900;">${selectedTemplate.title}</h1>
        <div style="font-size: 12.5px; color: #475569; display: flex; gap: 16px; flex-wrap: wrap;">
          <div><strong>المُعِدّ:</strong> ${docSender}</div>
          <div><strong>الموجّه إليه:</strong> ${docRecipient}</div>
          ${(!showBottomReleaseDate || showTopHeaderDate) && docDate ? `<div><strong>التاريخ:</strong> ${docDate}</div>` : ''}
        </div>
        ${showSubject ? `<div style="margin-top: 6px; font-weight: bold; color: ${colors.dark};"><strong>موضوع التقرير:</strong> ${docSubject}</div>` : ''}
      </div>
    `;
  } else if (docFormatType === 'certificate') {
    formatHeaderHtml = `
      <div style="text-align: center; margin: 20px 0;">
        <div style="border: 2px solid ${colors.primary}; display: inline-block; padding: 8px 30px; border-radius: 8px; background-color: ${colors.light};">
          <h1 style="margin: 0; font-size: 21px; color: ${colors.primary}; font-weight: 900;">${selectedTemplate.title}</h1>
        </div>
        ${showReference && docRef ? `<div style="font-size: 12px; color: #64748b; margin-top: 6px;">الرقم: ${docRef}</div>` : ''}
      </div>
    `;
  } else {
    formatHeaderHtml = `
      <div style="border: 2px solid ${colors.primary}; border-radius: 8px; margin: 16px 0; padding: 12px 16px; background-color: ${colors.light};">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid ${colors.border}; padding-bottom: 6px; margin-bottom: 8px;">
          <span style="font-weight: 900; font-size: 17px; color: ${colors.primary};">مذكرة مصلحية داخلية</span>
          <span style="font-size: 12px; font-weight: bold;">الرقم: ${docRef || '......'}</span>
        </div>
        <div style="font-size: 13px; line-height: 1.6;">
          <div><strong>موجهة إلى:</strong> ${docRecipient || 'كافة الأساتذة والمستخدمين المعنيين بالمخبر'}</div>
          <div><strong>من:</strong> ${docSender}</div>
          ${showSubject ? `<div style="color: ${colors.primary}; font-weight: bold; margin-top: 4px;"><strong>الموضوع:</strong> ${docSubject}</div>` : ''}
        </div>
      </div>
    `;
  }

  let tableHtml = '';
  if (selectedTemplate.hasTable && docRows.length > 0) {
    tableHtml = `
      <table style="width: 100%; border-collapse: collapse; margin: 18px 0; font-size: 13px; text-align: center;">
        <thead>
          <tr style="background-color: ${colors.primary}; color: #ffffff;">
            <th style="border: 1px solid ${colors.border}; padding: 8px 10px; width: 55px; color: #ffffff;">${tableHeaders[0] || 'الرقم'}</th>
            <th style="border: 1px solid ${colors.border}; padding: 8px 10px; text-align: right; color: #ffffff;">${tableHeaders[1] || 'البيان والتسمية'}</th>
            <th style="border: 1px solid ${colors.border}; padding: 8px 10px; width: ${hasCol5 ? '130px' : '140px'}; color: #ffffff;">${tableHeaders[2] || 'المرجع / الرمز'}</th>
            <th style="border: 1px solid ${colors.border}; padding: 8px 10px; width: ${hasCol5 ? '80px' : '100px'}; color: #ffffff;">${tableHeaders[3] || 'الكمية'}</th>
            ${hasCol5 ? `<th style="border: 1px solid ${colors.border}; padding: 8px 10px; width: 140px; color: #ffffff;">${tableHeaders[4] || 'ملاحظات / مواصفات'}</th>` : ''}
          </tr>
        </thead>
        <tbody>
          ${docRows.map((r, i) => `
            <tr style="background-color: ${i % 2 === 0 ? '#ffffff' : colors.light};">
              <td style="border: 1px solid #cbd5e1; padding: 7px 10px; font-weight: bold;">${r.col1 || (i + 1)}</td>
              <td style="border: 1px solid #cbd5e1; padding: 7px 10px; text-align: right;">${r.col2 || '-'}</td>
              <td style="border: 1px solid #cbd5e1; padding: 7px 10px;">${r.col3 || '-'}</td>
              <td style="border: 1px solid #cbd5e1; padding: 7px 10px;">${r.col4 || '-'}</td>
              ${hasCol5 ? `<td style="border: 1px solid #cbd5e1; padding: 7px 10px;">${r.col5 || '-'}</td>` : ''}
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }

  const approvalBoxHtml = showApprovalBox ? `
    <div style="border: 1.5px solid ${colors.primary}; border-radius: 8px; padding: 12px 16px; margin: 18px 0; background-color: #ffffff;">
      <div style="font-weight: bold; font-size: 13.5px; color: ${colors.primary}; border-bottom: 1px dashed ${colors.border}; padding-bottom: 6px; margin-bottom: 8px; display: flex; justify-content: space-between;">
        <span>قرار وتأشيرة إدارة المؤسسة:</span>
        <span style="font-weight: normal; font-size: 12px; color: #475569;">خاص بالإدارة والمصالح المختصة</span>
      </div>
      <div style="display: flex; gap: 30px; font-size: 13px; font-weight: bold; margin-bottom: 8px;">
        <span>[ &nbsp; ] موافقة تامة</span>
        <span>[ &nbsp; ] موافقة مع تحفظ</span>
        <span>[ &nbsp; ] مرفوض</span>
      </div>
      <div style="font-size: 12.5px; color: #334155; display: flex; justify-content: space-between; align-items: flex-end; margin-top: 10px;">
        <div style="flex: 1;">الملاحظات والتعليمات: ................................................................................................</div>
        <div style="width: 170px; text-align: center; border-right: 1px solid #e2e8f0; padding-right: 12px;">
          <div>التاريخ والتأشيرة والختم:</div>
          <div style="height: 35px; color: #94a3b8; font-size: 10px; padding-top: 8px;">............................</div>
        </div>
      </div>
    </div>
  ` : '';

  const normalizedHtmlSigners = normalizeLabSignersList(docSigners, activeLabRank);
  const signaturesHtml = `
    <div style="display: flex; justify-content: space-between; margin-top: 30px; padding-top: 10px; text-align: center;">
      ${normalizedHtmlSigners.map(sig => `
        <div style="flex: 1; margin: 0 10px; border-top: 1px dashed #94a3b8; padding-top: 8px;">
          <div style="font-weight: bold; font-size: 13px; color: #1e293b;">${sig}</div>
          <div style="height: 25px; margin-top: 4px; color: #64748b; font-size: 11px;">(الختم والإمضاء)</div>
          ${showStampSpace ? `
            <div style="width: 72px; height: 72px; margin: 6px auto 0; border: 1.5px dashed #cbd5e1; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 9.5px; color: #94a3b8; line-height: 1.2;">
              موضع الختم الرسمي
            </div>
          ` : ''}
        </div>
      `).join('')}
    </div>
  `;

  const isStampDoc = Boolean(
    selectedTemplate.id.includes('stamp') ||
    selectedTemplate.id.includes('griffe') ||
    docSubject.includes('ختم') ||
    docSubject.includes('أختام') ||
    selectedTemplate.tag.includes('ختم')
  );

  const stampVisualDiagramHtml = (includeStampVisualDiagram && isStampDoc) ? `
    <div class="stamp-spec-diagram" style="margin: 18px 0; padding: 14px 18px; border: 2px dashed #0284c7; background-color: #f8fafc; border-radius: 8px; page-break-inside: avoid;">
      <div style="font-weight: bold; font-size: 13px; color: #0369a1; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px dashed #cbd5e1; padding-bottom: 6px;">
        <span>📌 نموذج ومخطط النقش المعتمد للأختام الإدارية المطلوبة (Spécimen conforme des cachets à confectionner):</span>
        <span style="font-size: 11px; color: #64748b; font-weight: normal;">خاص بالمطبعة والمصالح الاقتصادية</span>
      </div>
      <div style="display: flex; gap: 24px; justify-content: space-around; align-items: center; flex-wrap: wrap;">
        <div style="text-align: center; margin: 6px 0;">
          <div style="font-size: 11px; font-weight: bold; color: #475569; margin-bottom: 5px;">1. ختم الإمضاء الشخصي (Griffe de signature) — قياس: 38×14 مم</div>
          <div style="display: inline-flex; flex-direction: column; justify-content: center; align-items: center; width: 220px; height: 68px; border: 1.5px solid #1d4ed8; border-radius: 4px; padding: 6px 10px; color: #1e40af; font-family: 'Cairo', 'Segoe UI', sans-serif; text-align: center; box-shadow: 0 1px 3px rgba(37,99,235,0.1); background-color: #eff6ff;">
            <div style="font-size: 12px; font-weight: bold; color: #1d4ed8; line-height: 1.3;">${sanitizeTerm(stampGriffeGrade) || activeLabRank}</div>
            <div style="font-size: 14px; font-weight: 900; line-height: 1.3; margin-top: 3px; color: #1e3a8a;">${stampGriffeName || ''}</div>
          </div>
          <div style="font-size: 10px; color: #64748b; margin-top: 3px;">الرتبة والاسم فقط (38×14 مم — طابع أوتوماتيكي محبر ذاتياً)</div>
        </div>
        <div style="text-align: center; margin: 6px 0;">
          <div style="font-size: 11px; font-weight: bold; color: #475569; margin-bottom: 5px;">2. ختم المصلحة المستطيل (Cachet rectangulaire) — قياس: 47×18 مم</div>
          <div style="display: inline-flex; flex-direction: column; justify-content: center; align-items: center; width: 270px; height: 78px; border: 3px double #1d4ed8; border-radius: 4px; padding: 6px 10px; color: #1e40af; font-family: 'Amiri', 'Cairo', serif; text-align: center; box-shadow: 0 1px 3px rgba(37,99,235,0.1); background-color: #eff6ff;">
            <div style="font-size: 13px; font-weight: 900; line-height: 1.3; color: #1e3a8a;">${stampServiceSchool || formattedSchool || ''}</div>
            <div style="font-size: 12px; font-weight: bold; margin-top: 5px; border-top: 1px solid #1d4ed8; padding-top: 3px; color: #1d4ed8; width: 100%;">${stampServiceDept || docDepartment || 'مخبر العلوم الفيزيائية و العلوم الطبيعية'}</div>
          </div>
          <div style="font-size: 10px; color: #64748b; margin-top: 3px;">إسم المؤسسة والبلدية فقط واسم المصلحة / المخبر (47×18 مم)</div>
        </div>
      </div>
    </div>
  ` : '';

  return `
    <!DOCTYPE html>
    <html dir="rtl" lang="ar">
    <head>
      <meta charset="utf-8">
      <title>${selectedTemplate.title} - ${formattedSchool}</title>
      <style>
        @font-face {
          font-family: 'ManaraDocs';
          src: url('/ManaraDocs_Amatti.ttf') format('truetype');
          font-weight: normal;
          font-style: normal;
        }
        @font-face {
          font-family: 'ManaraDocsAmatti';
          src: url('/ManaraDocs_Amatti.ttf') format('truetype');
          font-weight: normal;
          font-style: normal;
        }
        @page {
          size: ${paperSize} ${paperOrientation} !important;
          margin: ${marginMm};
        }
        @media print {
          @page {
            size: ${paperSize} ${paperOrientation} !important;
            margin: ${marginMm};
          }
          html, body {
            width: 100% !important;
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .paper-wrapper {
            box-shadow: none !important;
            border-radius: 0 !important;
          }
        }
        body {
          font-family: ${fontCss};
          margin: 0;
          padding: 20px;
          color: #0f172a;
          font-size: ${baseFontSize};
          line-height: ${lineSpacing};
          direction: rtl;
          background: #fff;
        }
        .paper-wrapper {
          ${borderCss}
          max-width: 100%;
          margin: 0 auto;
        }
        .header-center {
          text-align: center;
          font-size: 14px;
          font-weight: bold;
          color: #1e293b;
          margin-bottom: 3px;
        }
        .inst-info {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          font-size: 13px;
          font-weight: bold;
          border-bottom: 2px solid ${colors.primary};
          padding-bottom: 10px;
          margin-bottom: 16px;
        }
        .body-content {
          font-size: ${baseFontSize};
          text-align: justify;
          margin: 16px 0;
          white-space: pre-line;
          line-height: ${lineSpacing};
        }
        .notes-box {
          background-color: #fffbeb;
          border: 1px solid #fef3c7;
          padding: 8px 12px;
          font-size: 12px;
          color: #92400e;
          border-radius: 6px;
          margin: 12px 0;
        }
        .closing-formula {
          margin: 18px 0 10px;
          text-align: right;
          font-weight: bold;
          font-size: 13.5px;
          color: #334155;
        }
      </style>
    </head>
    <body>
      <div class="paper-wrapper">
        <div class="header-center">${country || 'الجمهورية الجزائرية الديمقراطية الشعبية'}</div>
        <div class="header-center" style="font-size: 13px; color: #475569;">${ministry || 'وزارة التربية الوطنية'}</div>

        <div class="inst-info">
          <div>
            <div>${directorate || 'مديرية التربية'}</div>
            <div>${formattedSchool}</div>
            <div style="margin-top: 3px; color: ${colors.primary}; font-size: 13px;"><strong>المصلحة:</strong> ${docDepartment || 'مخبر العلوم الفيزيائية و العلوم الطبيعية'}</div>
          </div>
          <div style="text-align: left;" dir="ltr">
            <div style="font-size: 13px;"><strong>السنة الدراسية:</strong> ${docAcademicYear || '2026 / 2027'}</div>
            ${(!showBottomReleaseDate || showTopHeaderDate) && docDate ? `<div>التاريخ: ${docDate}</div>` : ''}
            ${showReference && docRef ? `<div>المرجع: ${docRef}</div>` : ''}
          </div>
        </div>

        ${formatHeaderHtml}

        <div class="body-content">${sanitizeTerm(docContent)}</div>

        ${tableHtml}

        ${stampVisualDiagramHtml}

        ${docNotes ? `<div class="notes-box"><strong>ملاحظة هامة:</strong> ${sanitizeTerm(docNotes)}</div>` : ''}

        ${(closingFormula && closingFormula !== 'بدون عبارة ختامية') ? `<div class="closing-formula">${closingFormula}</div>` : ''}

        ${approvalBoxHtml}

        ${showBottomReleaseDate ? `
          <div style="text-align: left; margin: 20px 0 10px; font-weight: bold; font-size: 13px; color: #1e293b;">
            ${docLocation.trim() ? `حرر بـ : ${docLocation.trim()} في : ${docDate}` : `حرر في : ${docDate}`}
          </div>
        ` : ''}

        ${signaturesHtml}
      </div>
    </body>
    </html>
  `.replace(/ناظر\s*الدروس/g, 'الناظر');
}
