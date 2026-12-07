import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAdministrativeDocumentHtml,
  normalizeAdminSearch,
  sanitizeAdminTerm,
} from './documentHtmlBuilder.ts';
import { getAdministrativeTemplates } from './templates.ts';

test('normalizeAdminSearch normalizes Arabic alef, teh marbuta, alef maksura, and diacritics', () => {
  assert.equal(normalizeAdminSearch('  إمضَـاءُ أَختَامٍ مُسْتَطِيلَةً  '), 'امضـاء اختام مستطيله');
  assert.equal(normalizeAdminSearch('مُذَكِّرَة مَصْلَحَة على'), 'مذكره مصلحه علي');
});

test('sanitizeAdminTerm cleans legacy nazir wording', () => {
  const cleaned = sanitizeAdminTerm('تحت إشراف ناظر الدروس', 'ملحق رئيسي بالمخبر');
  assert.equal(cleaned, 'تحت إشراف الناظر');
});

test('buildAdministrativeDocumentHtml renders correspondence, tables, approval box, and bottom release date', () => {
  const templates = getAdministrativeTemplates('ملحق رئيسي بالمخبر');
  const stampTpl = templates.find((t) => t.id === 'req-signature-griffe-and-service-stamp')!;

  const html = buildAdministrativeDocumentHtml({
    selectedTemplate: stampTpl,
    activeLabRank: 'ملحق رئيسي بالمخبر',
    country: 'الجمهورية الجزائرية الديمقراطية الشعبية',
    ministry: 'وزارة التربية الوطنية',
    directorate: 'مديرية التربية لولاية الجزائر',
    formattedSchool: 'ثانوية نموذجية - الجزائر الوسطى',
    docFormatType: 'correspondence',
    docDate: '2026-10-05',
    docRef: 'مخ/2026/101',
    docSender: 'ملحق رئيسي بالمخبر',
    docRecipient: 'السيد: مدير المؤسسة',
    docDepartment: 'مخبر العلوم',
    docAcademicYear: '2026 / 2027',
    docLocation: 'الجزائر الوسطى',
    docSubject: 'طلب أختام رسمية',
    docContent: 'محتوى المراسلة الرسمية',
    docNotes: 'ملاحظة اختبارية',
    docRows: stampTpl.defaultRows || [],
    docTableHeaders: stampTpl.tableHeaders || [],
    docSigners: stampTpl.signers,
    showCorrespondenceMeta: true,
    showSubject: true,
    showReference: true,
    showApprovalBox: true,
    showStampSpace: true,
    paperOrientation: 'portrait',
    paperMargins: 'standard',
    paperSize: 'A4',
    showBottomReleaseDate: true,
    showTopHeaderDate: false,
    fontFamily: 'amiri',
    fontSizeScale: 'standard',
    lineSpacing: '1.6',
    borderStyle: 'official_double',
    accentColor: 'emerald',
    closingFormula: 'تفضلوا بقبول أسمى عبارات التقدير والاحترام',
    stampGriffeName: 'أحمد بن علي',
    stampGriffeGrade: 'ملحق رئيسي بالمخبر',
    stampServiceSchool: 'ثانوية نموذجية - الجزائر الوسطى',
    stampServiceDept: 'مخبر العلوم',
    includeStampVisualDiagram: true,
  });

  assert.match(html, /<!DOCTYPE html>/);
  assert.match(html, /طلب أختام رسمية/);
  assert.match(html, /stamp-spec-diagram/);
  assert.match(html, /قرار وتأشيرة إدارة المؤسسة/);
  assert.match(html, /حرر بـ : الجزائر الوسطى في : 2026-10-05/);
  assert.doesNotMatch(html, /ناظر\s*الدروس/);

  const emptyLocHtml = buildAdministrativeDocumentHtml({
    selectedTemplate: stampTpl,
    activeLabRank: 'ملحق رئيسي بالمخبر',
    country: 'الجمهورية الجزائرية الديمقراطية الشعبية',
    ministry: 'وزارة التربية الوطنية',
    directorate: '',
    formattedSchool: '',
    docFormatType: 'correspondence',
    docDate: '2026-10-05',
    docRef: '',
    docSender: 'ملحق رئيسي بالمخبر',
    docRecipient: 'السيد: مدير المؤسسة',
    docDepartment: 'مخبر العلوم',
    docAcademicYear: '2026 / 2027',
    docLocation: '',
    docSubject: 'طلب رسمي',
    docContent: 'محتوى',
    docNotes: '',
    docRows: [],
    docTableHeaders: [],
    docSigners: stampTpl.signers,
    showCorrespondenceMeta: true,
    showSubject: true,
    showReference: false,
    showApprovalBox: false,
    showStampSpace: true,
    paperOrientation: 'portrait',
    paperMargins: 'standard',
    paperSize: 'A4',
    showBottomReleaseDate: true,
    showTopHeaderDate: false,
    fontFamily: 'amiri',
    fontSizeScale: 'standard',
    lineSpacing: '1.6',
    borderStyle: 'subtle',
    accentColor: 'emerald',
    closingFormula: '',
    stampGriffeName: '',
    stampGriffeGrade: '',
    stampServiceSchool: '',
    stampServiceDept: '',
    includeStampVisualDiagram: false,
  });
  assert.match(emptyLocHtml, /حرر في : 2026-10-05/);
  assert.doesNotMatch(emptyLocHtml, /حرر بـ :/);
});
