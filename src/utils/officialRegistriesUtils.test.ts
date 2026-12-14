import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  OFFICIAL_REGISTERS,
  getOfficialRegisterDef,
  type OfficialRegistryEntry,
} from '../types/officialRegistries';
import {
  REGISTRY_FIELD_LIMITS,
  REGISTRY_ID_PATTERN,
  buildDuplicateRegistryEntry,
  buildOfficialRegisterCsv,
  buildOfficialRegisterPrintData,
  buildOfficialRegisterTemplateRows,
  computeNextRegistrationNumber,
  computeOfficialRegisterSummary,
  createEmptyRegistryEntry,
  filterOfficialRegistryEntries,
  mapEquipmentToOfficialInventoryEntries,
  mapInventoryToPerpetual25_2Entries,
  mapUsageLogsToRegister36_3Entries,
  paginateRegistryEntries,
  parseNumericMonetaryValue,
  parseSpreadsheetRowsToRegistryEntries,
  sanitizeOfficialRegistryDraft,
  sanitizeOfficialRegistryId,
  sanitizeOfficialRegistryUpdatePatch,
  sortOfficialRegistryEntries,
} from './officialRegistriesUtils';

describe('officialRegistriesUtils', () => {
  it('defines all four ministerial registers with exact requested codes and columns', () => {
    assert.deepEqual(
      OFFICIAL_REGISTERS.map((r) => r.code),
      ['24-2', '25-2', '34-3', '36-3']
    );

    const r24 = getOfficialRegisterDef('24-2');
    assert.equal(r24.title, 'سجل الجرد العام');
    assert.equal(r24.classificationLabel, '24-2');
    assert.deepEqual(
      r24.columns.map((c) => c.label),
      ['رقم التسجيل', 'تاريخ التكفل بالتسجيل', 'تعيين الشيء', 'مصدره', 'قيمته', 'التعيين', 'خروجه', 'ملاحظات']
    );

    const r25 = getOfficialRegisterDef('25-2');
    assert.equal(r25.title, 'دفتر الجرد الدائم');
    assert.equal(r25.classificationLabel, '25-2');

    const r34 = getOfficialRegisterDef('34-3');
    assert.equal(r34.title, 'سجل الجرد العام للمخابر');
    assert.equal(r34.classificationLabel, '34-3');

    const r36 = getOfficialRegisterDef('36-3');
    assert.equal(r36.title, 'سجل استعمال الوسائل المخبرية');
    assert.equal(r36.classificationLabel, '36-3');
    assert.deepEqual(
      r36.columns.map((c) => c.label),
      [
        'التاريخ',
        'الساعة',
        'القسم أو الفوج',
        'رقم المخبر',
        'إسم ولقب الأستاذ',
        'المادة',
        'عنوان الدرس',
        'الوسائل المطلوبة',
        'توقيع الإستلام',
        'توقيع الإرجاع',
        'ملاحظات',
      ]
    );
  });

  it('sanitizes draft IDs, truncates oversized text to Firestore rule limits, and clamps numbers', () => {
    const safeId = sanitizeOfficialRegistryId('bad id/with spaces?and#symbols');
    assert.match(safeId, REGISTRY_ID_PATTERN);

    const draft = sanitizeOfficialRegistryDraft({
      id: 'reg/123',
      registerCode: '25-2',
      designation: 'أ'.repeat(400),
      quantityIn: -5,
      quantityOut: 12.3456,
      balance: 99_999_999,
      notes: '  ملاحظة   ',
    });

    assert.match(draft.id, REGISTRY_ID_PATTERN);
    assert.equal(draft.designation?.length, REGISTRY_FIELD_LIMITS.designation);
    assert.equal(draft.quantityIn, 0);
    assert.equal(draft.quantityOut, 12.35);
    assert.equal(draft.balance, 10_000_000);
    assert.equal(draft.notes, 'ملاحظة');
  });

  it('builds update patches preserving cleared empty strings and stripping immutable fields', () => {
    const patch = sanitizeOfficialRegistryUpdatePatch({
      id: 'should_not_appear',
      registerCode: '24-2',
      sourceRecordId: 'eq:24-2:1',
      createdBy: 'uid_x',
      designation: '  راسم الاهتزاز المهبطي  ',
      exitInfo: '',
      notes: '   ',
      quantityIn: 10,
      balance: undefined,
    });

    assert.equal('id' in patch, false);
    assert.equal('registerCode' in patch, false);
    assert.equal('sourceRecordId' in patch, false);
    assert.equal('createdBy' in patch, false);
    assert.equal('balance' in patch, false);
    assert.equal(patch.designation, 'راسم الاهتزاز المهبطي');
    assert.equal(patch.exitInfo, '');
    assert.equal(patch.notes, '');
    assert.equal(patch.quantityIn, 10);
  });

  it('computes sequential registration numbers and creates default drafts per code', () => {
    const entries: OfficialRegistryEntry[] = [
      { id: '1', registerCode: '24-2', registrationNumber: '009' },
      { id: '2', registerCode: '24-2', registrationNumber: '12 / 2025' },
      { id: '3', registerCode: '34-3', registrationNumber: '004' },
    ];
    assert.equal(computeNextRegistrationNumber(entries, '24-2'), '122026');
    assert.equal(computeNextRegistrationNumber(entries, '34-3'), '005');
    assert.equal(createEmptyRegistryEntry('36-3').registerCode, '36-3');
    assert.equal(createEmptyRegistryEntry('25-2', '007').registrationNumber, '007');
  });

  it('maps equipment, chemicals/glassware, and lab usage logs without duplicates', () => {
    const existing = new Set<string>(['eq:34-3:eq1']);
    const mapped34 = mapEquipmentToOfficialInventoryEntries(
      [
        {
          id: 'eq1',
          name: 'مجهر',
          type: 'optics',
          serialNumber: '001',
          totalQuantity: 2,
          availableQuantity: 2,
          brokenQuantity: 0,
          status: 'functional',
        },
        {
          id: 'eq2',
          name: 'طاولة مكتب',
          type: 'furniture',
          serialNumber: '002',
          location: 'الإدارة',
          totalQuantity: 1,
          availableQuantity: 1,
          brokenQuantity: 0,
          status: 'functional',
        },
        {
          id: 'eq3',
          name: 'راسم اهتزاز',
          type: 'tech',
          serialNumber: '003',
          location: 'مخبر 1',
          totalQuantity: 3,
          availableQuantity: 3,
          brokenQuantity: 0,
          status: 'functional',
          price: '55000',
        },
      ],
      '34-3',
      existing
    );

    assert.equal(mapped34.length, 1);
    assert.equal(mapped34[0].designation, 'راسم اهتزاز');
    assert.equal(mapped34[0].sourceRecordId, 'eq:34-3:eq3');

    const mapped25 = mapInventoryToPerpetual25_2Entries(
      [
        {
          id: 'c1',
          nameEn: 'Hydrochloric Acid',
          nameAr: 'حمض كلور الماء',
          formula: 'HCl',
          quantity: 4,
          unit: 'L',
          state: 'سائل',
          hazardClass: 'أكال',
          ghs: ['GHS05'],
          shelf: 'A1',
          expiryDate: '2028-01-01',
          notes: '',
        },
      ],
      [
        {
          id: 'g1',
          nameAr: 'بيشر',
          designationFr: 'Bécher 250ml',
          type: 'أواني',
          quantity: 12,
          unit: 'قطعة',
          status: 'جيدة',
          location: 'خزانة B1',
          notes: '',
        },
      ],
      new Set()
    );
    assert.equal(mapped25.length, 2);
    assert.equal(mapped25[0].balance, 4);
    assert.equal(mapped25[1].designation, 'بيشر');

    const mapped36 = mapUsageLogsToRegister36_3Entries(
      [
        {
          id: 'u1',
          date: '2026-04-10',
          time: '08:00 - 09:00',
          teacherName: 'أحمد بن علي',
          subject: 'العلوم الفيزيائية',
          className: '2 ع ت 1',
          labNumber: '01',
          experimentTitle: 'المعايرة اللونية',
          consumedItems: [{ name: 'سحاحة', quantity: 2, unit: 'قطعة', type: 'glassware' }],
          status: 'returned',
          signed: 'نعم',
        },
      ],
      new Set()
    );
    assert.equal(mapped36.length, 1);
    assert.equal(mapped36[0].pickupSignature, 'تم التوقيع');
    assert.equal(mapped36[0].returnSignature, 'تم الإرجاع');
    assert.match(mapped36[0].requestedTools || '', /سحاحة/);
  });

  it('filters entries with Arabic normalization + date range and builds print + CSV outputs', () => {
    const sample: OfficialRegistryEntry[] = [
      {
        id: 'a1',
        registerCode: '36-3',
        date: '2026-04-10',
        teacherName: 'أحمد إِبراهيم',
        lessonTitle: 'الدارة الكهربائية',
        pickupSignature: 'تم التوقيع',
        returnSignature: '',
      },
      {
        id: 'a2',
        registerCode: '36-3',
        date: '2026-04-11',
        teacherName: 'سارة محمد',
        lessonTitle: 'الإنزيمات',
        pickupSignature: 'تم التوقيع',
        returnSignature: 'تم الإرجاع',
      },
    ];

    const filtered = filterOfficialRegistryEntries(sample, '36-3', 'ابراهيم', 'pending_return');
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0].id, 'a1');

    const dateFiltered = filterOfficialRegistryEntries(sample, '36-3', '', 'all', '2026-04-11', '2026-04-12');
    assert.equal(dateFiltered.length, 1);
    assert.equal(dateFiltered[0].id, 'a2');

    const printData = buildOfficialRegisterPrintData('36-3', sample, {
      directorate: 'مديرية التربية لولاية الجزائر وسط',
      schoolDisplay: 'ثانوية الإدريسي',
      academicYear: '2025/2026',
    });
    assert.equal(printData.suggestedOrientation, 'landscape');
    assert.equal(printData.headers?.length, 11);
    assert.equal(printData.rows?.length, 2);

    const csv = buildOfficialRegisterCsv('36-3', sample);
    assert.ok(csv.startsWith('\ufeff'));
    assert.match(csv, /إسم ولقب الأستاذ/);
    assert.match(csv, /الدارة الكهربائية/);
  });

  it('sorts columns numerically and alphabetically, paginates cleanly, and computes financial/stock summaries', () => {
    const items: OfficialRegistryEntry[] = [
      {
        id: 'e1',
        registerCode: '24-2',
        registrationNumber: '10',
        designation: 'طاولة',
        value: '12 500 دج',
      },
      {
        id: 'e2',
        registerCode: '24-2',
        registrationNumber: '2',
        designation: 'جهاز قياس',
        value: '45000 دج',
        exitInfo: 'مكهن 2026',
      },
      {
        id: 'e3',
        registerCode: '24-2',
        registrationNumber: '',
        designation: 'سبورة',
        value: '٨٠٠٠ دج',
      },
    ];

    assert.equal(parseNumericMonetaryValue('12 500 دج'), 12500);
    assert.equal(parseNumericMonetaryValue('٨٠٠٠ دج'), 8000);

    const byNumAsc = sortOfficialRegistryEntries(items, { key: 'registrationNumber', direction: 'asc' });
    assert.deepEqual(
      byNumAsc.map((i) => i.id),
      ['e2', 'e1', 'e3'] // empty values always pushed to bottom
    );

    const byValDesc = sortOfficialRegistryEntries(items, { key: 'value', direction: 'desc' });
    assert.deepEqual(
      byValDesc.map((i) => i.id),
      ['e2', 'e1', 'e3']
    );

    const page2 = paginateRegistryEntries(items, 2, 2);
    assert.equal(page2.totalPages, 2);
    assert.equal(page2.currentPage, 2);
    assert.equal(page2.startIndex, 3);
    assert.equal(page2.endIndex, 3);
    assert.equal(page2.items.length, 1);

    const summary = computeOfficialRegisterSummary(items, '24-2');
    assert.equal(summary.totalEntries, 3);
    assert.equal(summary.activeCount, 2);
    assert.equal(summary.exitedCount, 1);
    assert.equal(summary.totalValueNumeric, 65500);
  });

  it('duplicates entries safely and parses starter Excel/CSV spreadsheet rows per register', () => {
    const source36: OfficialRegistryEntry = {
      id: 'orig_36',
      registerCode: '36-3',
      date: '2026-02-01',
      time: '09:00 - 10:00',
      classGroup: '2 ع ت 1',
      teacherName: 'الأستاذ كريم',
      lessonTitle: 'الأكسدة والإرجاع',
      pickupSignature: 'تم التوقيع',
      returnSignature: 'تم الإرجاع',
      sourceRecordId: 'usage:36-3:old',
    };
    const dup36 = buildDuplicateRegistryEntry(source36);
    assert.equal(dup36.id, undefined);
    assert.equal(dup36.sourceRecordId, undefined);
    assert.equal(dup36.pickupSignature, '');
    assert.equal(dup36.returnSignature, '');
    assert.equal(dup36.lessonTitle, 'الأكسدة والإرجاع');

    const tpl25 = buildOfficialRegisterTemplateRows('25-2');
    assert.equal(tpl25.length, 1);
    const parsed25 = parseSpreadsheetRowsToRegistryEntries('25-2', tpl25, 1700000000);
    assert.equal(parsed25.length, 1);
    assert.equal(parsed25[0].registerCode, '25-2');
    assert.equal(parsed25[0].quantityIn, 5);
    assert.equal(parsed25[0].quantityOut, 1.5);
    assert.equal(parsed25[0].balance, 3.5);

    const parsed24 = parseSpreadsheetRowsToRegistryEntries(
      '24-2',
      [
        {
          'رقم التسجيل': '015',
          'تاريخ التكفل بالتسجيل': '2026-03-01',
          'تعيين الشيء': 'حاسوب مكتبي',
          'مصدره': 'هبة',
          'قیمته': '72000 دج', // Persian yeh variant
          'التعيين': 'مخبر 02',
          'خروجه': '',
          'ملاحظات': '',
        },
        {
          'رقم التسجيل': '',
          'تعيين الشيء': '',
        },
      ],
      1700000001
    );
    assert.equal(parsed24.length, 1);
    assert.equal(parsed24[0].value, '72000 دج');
    assert.equal(parsed24[0].allocation, 'مخبر 02');
  });
});
