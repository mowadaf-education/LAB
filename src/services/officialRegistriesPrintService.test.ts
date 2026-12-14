import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_OFFICIAL_REGISTER_PRINT_OPTIONS,
  buildOfficialRegisterPrintPreviewData,
  generateOfficialRegisterPrintHtml,
  getDefaultSignatoriesForRegister,
} from './officialRegistriesPrintService';
import type { OfficialRegistryEntry } from '../types/officialRegistries';

describe('officialRegistriesPrintService', () => {
  const sampleMeta = {
    directorate: 'مديرية التربية لولاية تلمسان',
    schoolName: 'ثانوية ابن خلدون',
    commune: 'تلمسان',
    academicYear: '2025/2026',
    labManagerTitle: 'ملحق رئيسي بالمخبر',
  };

  it('builds authentic Algerian ministerial HTML with classification badges and register-specific signatories', () => {
    const entries24: OfficialRegistryEntry[] = [
      {
        id: 'r1',
        registerCode: '24-2',
        registrationNumber: '001',
        registrationDate: '2026-01-10',
        designation: 'مجهر ضوئي ثلاثي العينيات',
        source: 'مديرية التربية',
        value: '85000 دج',
        allocation: 'مخبر العلوم 01',
      },
    ];

    const html24 = generateOfficialRegisterPrintHtml('24-2', entries24, sampleMeta, {
      ...DEFAULT_OFFICIAL_REGISTER_PRINT_OPTIONS,
      blankRowsCount: 3,
      registerFolioNumber: 'سجل رقم 02 / 2026',
    });

    assert.match(html24, /الجمهورية الجزائرية الديمقراطية الشعبية/);
    assert.match(html24, /وزارة التربية الوطنية/);
    assert.match(html24, /24-2/);
    assert.doesNotMatch(html24, /يصنف تحت رقم/);
    assert.match(html24, /سجل الجرد العام/);
    assert.match(html24, /سجل رقم 02 \/ 2026/);
    assert.match(html24, /المقتصد \/ المسير المالي/);
    assert.match(html24, /الملحق الرئيس بالمخبر/);
    assert.match(html24, /مدير المؤسسة/);
    assert.match(html24, /85[\s\u00A0,.]?000/);

    const signers36 = getDefaultSignatoriesForRegister('36-3', 'ملحق بالمخبر');
    assert.deepEqual(signers36, ['الملحق بالمخبر', 'الناظر / المستشار البيداغوجي', 'مدير المؤسسة']);
  });

  it('supports blank official register form mode without filled entries and renders empty lined rows', () => {
    const htmlBlank36 = generateOfficialRegisterPrintHtml(
      '36-3',
      [
        {
          id: 'hidden_in_blank',
          registerCode: '36-3',
          teacherName: 'يجب ألا يظهر في النموذج الفارغ',
        },
      ],
      sampleMeta,
      {
        ...DEFAULT_OFFICIAL_REGISTER_PRINT_OPTIONS,
        mode: 'blank',
        scope: 'blank_form',
        blankRowsCount: 12,
      }
    );

    assert.match(htmlBlank36, /نموذج رسمي فارغ/);
    assert.match(htmlBlank36, /36-3/);
    assert.doesNotMatch(htmlBlank36, /يصنف تحت رقم/);
    assert.doesNotMatch(htmlBlank36, /يجب ألا يظهر في النموذج الفارغ/);
    assert.equal((htmlBlank36.match(/class="blank-row"/g) || []).length, 12);
  });

  it('escapes HTML injection payloads in registry entries and metadata', () => {
    const xssEntry: OfficialRegistryEntry = {
      id: 'xss1',
      registerCode: '34-3',
      designation: '<script>alert("xss")</script>',
      notes: '<img src=x onerror=alert(1)>',
    };

    const html = generateOfficialRegisterPrintHtml('34-3', [xssEntry], {
      ...sampleMeta,
      schoolName: '<b onmouseover="evil()">ثانوية</b>',
    });

    assert.doesNotMatch(html, /<script>/i);
    assert.doesNotMatch(html, /<img src=x/i);
    assert.match(html, /&lt;script&gt;alert/);
    assert.match(html, /&lt;img src=x/);
  });

  it('creates PrintPreviewData configured for A4 landscape with dynamic renderCustomHtml', () => {
    const previewData = buildOfficialRegisterPrintPreviewData(
      '25-2',
      [
        {
          id: 'p1',
          registerCode: '25-2',
          designation: 'نترات الفضة',
          quantityIn: 10,
          quantityOut: 2,
          balance: 8,
        },
      ],
      sampleMeta
    );

    assert.equal(previewData.suggestedOrientation, 'landscape');
    assert.equal(previewData.suggestedPaperSize, 'a4');
    assert.equal(typeof previewData.renderCustomHtml, 'function');
    assert.match(previewData.customHtml || '', /دفتر الجرد الدائم/);
    assert.match(previewData.customHtml || '', /المجموع العام للصفحة/);
  });
});
