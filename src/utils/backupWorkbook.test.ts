import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as XLSX from 'xlsx';
import {
  ALL_PROJECT_SECTIONS,
  BACKUP_COLLECTIONS,
  EXTRA_PROJECT_SECTIONS,
  SUMMARY_SHEET_NAME,
  buildExcelWorkbook,
  parseBackupArrayBuffer,
  parseBackupJsonText,
  sanitizeSheetName,
} from './backupWorkbook';

function workbookToArrayBuffer(wb: XLSX.WorkBook): ArrayBuffer {
  const bytes = new Uint8Array(XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as number[]);
  return bytes.buffer;
}

describe('comprehensive backupWorkbook coverage & lossless roundtrip', () => {
  it('covers all 31 school collections plus all 6 extra project sections with valid unique <=31 char sheet names', () => {
    assert.equal(BACKUP_COLLECTIONS.length, 31);
    assert.equal(EXTRA_PROJECT_SECTIONS.length, 6);
    assert.equal(ALL_PROJECT_SECTIONS.length, 37);

    const ids = new Set(ALL_PROJECT_SECTIONS.map((c) => c.id));
    assert.equal(ids.size, 37);

    for (const requiredCol of [
      'equipment',
      'glassware_inventory',
      'glassware_models',
      'chemicals',
      'chemical_waste',
      'consumables',
      'teachers',
      'pedagogical_tracking',
      'safety_equipment',
      'safety_incidents',
      'daily_reports',
      'experiment_logs',
      'reports',
      'timetable',
      'student_groups',
      'budget_config',
      'budget_purchases',
      'purchase_orders',
      'user_admin_documents',
      'settings_records',
      'local_preferences',
      'stored_blobs',
    ]) {
      assert.ok(ids.has(requiredCol), `Expected section ${requiredCol} to be covered`);
    }

    for (const col of ALL_PROJECT_SECTIONS) {
      const sanitized = sanitizeSheetName(col.sheetName);
      assert.ok(sanitized.length > 0 && sanitized.length <= 31, `Invalid sheet length for ${col.id}`);
      assert.ok(!/[\\/?*[\]:]/.test(sanitized), `Illegal character in sheet name for ${col.id}`);
    }
  });

  it('roundtrips all school collections, extra sections, nested fields, and >70k char strings losslessly in Excel', () => {
    const hugeLogoPayload = `data:image/png;base64,${'A'.repeat(70000)}`;
    const sampleData: Record<string, Record<string, any>[]> = {
      chemicals: [
        {
          id: 'chem-1',
          nameAr: 'حمض الكلور',
          quantity: 500,
          ghs: ['GHS05', 'GHS07'],
        },
      ],
      glassware_models: [
        {
          id: 'gm-1',
          nameAr: 'بيشر زجاجي',
          capacities: ['100ml', '250ml'],
        },
      ],
      safety_equipment: [
        {
          id: 'se-1',
          name: 'طفاية حريق CO2',
          quantity: 3,
          status: 'صالح',
        },
      ],
      settings_records: [
        {
          id: 'settings__school_abc',
          _targetCollection: 'settings',
          _targetDocId: 'school_abc',
          _recordType: 'school_settings',
          schoolName: 'ثانوية التجارب',
          logoData: hugeLogoPayload,
        },
      ],
      local_preferences: [
        {
          id: 'algeria_lab_school_name',
          key: 'algeria_lab_school_name',
          value: 'ثانوية التجارب',
        },
      ],
      user_admin_documents: [
        {
          id: 'doc-99',
          title: 'تقرير فصلي',
          sections: [{ heading: 'المقدمة', body: 'نص تجريبي' }],
        },
      ],
    };

    const { workbook, exportedSheetsCount, totalRows } = buildExcelWorkbook(
      sampleData,
      {
        schoolId: 'school_abc',
        schoolName: 'ثانوية التجارب',
        directorate: 'مديرية التربية',
        academicYear: '2026/2027',
        exportedBy: 'admin@school.dz',
      },
      ALL_PROJECT_SECTIONS,
      { includeEmptySheets: true }
    );

    assert.equal(workbook.SheetNames[0], SUMMARY_SHEET_NAME);
    assert.equal(exportedSheetsCount, ALL_PROJECT_SECTIONS.length);
    assert.equal(totalRows, 6);

    const parsed = parseBackupArrayBuffer(workbookToArrayBuffer(workbook), {
      fileName: 'Mekhbari_Full_Project.xlsx',
      fileSizeBytes: 1024,
    });

    assert.equal(parsed.collections.chemicals.length, 1);
    assert.deepEqual(parsed.collections.chemicals[0].ghs, ['GHS05', 'GHS07']);
    assert.equal(parsed.collections.chemicals[0].id, 'chem-1');

    assert.equal(parsed.collections.glassware_models.length, 1);
    assert.deepEqual(parsed.collections.glassware_models[0].capacities, ['100ml', '250ml']);

    assert.equal(parsed.collections.safety_equipment.length, 1);
    assert.equal(parsed.collections.safety_equipment[0].name, 'طفاية حريق CO2');

    assert.equal(parsed.extraSections.settings_records.length, 1);
    assert.equal(parsed.extraSections.settings_records[0].logoData, hugeLogoPayload);

    assert.equal(parsed.extraSections.local_preferences.length, 1);
    assert.equal(parsed.extraSections.local_preferences[0].value, 'ثانوية التجارب');

    assert.equal(parsed.extraSections.user_admin_documents.length, 1);
    assert.deepEqual(parsed.extraSections.user_admin_documents[0].sections, [
      { heading: 'المقدمة', body: 'نص تجريبي' },
    ]);
  });

  it('maintains full backward compatibility with legacy 3-sheet Dashboard Excel templates', () => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet([
        {
          الاسم: 'هيدروكسيد الصوديوم',
          الصيغة: 'NaOH',
          CAS: '1310-73-2',
          الكمية: 250,
          الوحدة: 'g',
          الخطورة: 'danger',
        },
      ]),
      'Chemicals'
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet([
        {
          'تعيين الجهاز': 'مجهر رقمي',
          النوع: 'أجهزة',
          'رقم الجرد': 'EQ-10',
          الحالة: 'سليم',
          'الكمية الإجمالية': 4,
        },
      ]),
      'Equipment'
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet([
        {
          الاسم: 'أحمد بن علي',
          المادة: 'العلوم الفيزيائية',
          الأطوار: 'ثانوي;متوسط',
        },
      ]),
      'Teachers'
    );

    const parsed = parseBackupArrayBuffer(workbookToArrayBuffer(wb), {
      fileName: 'Lab_Full_Data_Template.xlsx',
      fileSizeBytes: 512,
    });

    assert.equal(parsed.collections.chemicals[0].nameAr, 'هيدروكسيد الصوديوم');
    assert.equal(parsed.collections.chemicals[0].hazardClass, 'danger');
    assert.equal(parsed.collections.equipment[0].name, 'مجهر رقمي');
    assert.equal(parsed.collections.equipment[0].status, 'functional');
    assert.equal(parsed.collections.equipment[0].totalQuantity, 4);
    assert.equal(parsed.collections.teachers[0].name, 'أحمد بن علي');
    assert.deepEqual(parsed.collections.teachers[0].levels, ['ثانوي', 'متوسط']);
  });

  it('parses v3 comprehensive JSON archives with collections, extraSections, blobChunks, and localFiles', () => {
    const snapshotJson = JSON.stringify({
      _meta: {
        version: '3.0-comprehensive',
        schoolId: 'sch_1',
        schoolName: 'ثانوية النجاح',
        exportedAt: '2026-12-04T00:00:00.000Z',
      },
      collections: {
        chemicals: [{ id: 'c1', nameAr: 'ماء مقطر' }],
        glassware_models: [{ id: 'gm1', nameAr: 'سحاحة' }],
        safety_equipment: [{ id: 'se1', name: 'نظارات واقية' }],
      },
      extraSections: {
        user_admin_documents: [{ id: 'adm1', title: 'محضر' }],
        stored_blobs: [{ id: 'blob1', name: 'guide.pdf' }],
      },
      blobChunks: {
        blob1: [{ id: 'c_0', index: 0, data: 'data:application/pdf;base64,JVBERi0=' }],
      },
      localPreferences: {
        theme: 'light',
      },
      _localFiles: [
        {
          id: 'lf_1',
          name: 'offline.pdf',
          type: 'application/pdf',
          size: 12,
          dataUrl: 'data:application/pdf;base64,JVBERi0=',
        },
      ],
    });

    const parsed = parseBackupJsonText(snapshotJson, {
      fileName: 'Mekhbari_Full_Backup.json',
      fileSizeBytes: snapshotJson.length,
    });

    assert.equal(parsed.collections.chemicals.length, 1);
    assert.equal(parsed.collections.glassware_models.length, 1);
    assert.equal(parsed.collections.safety_equipment.length, 1);
    assert.equal(parsed.extraSections.user_admin_documents.length, 1);
    assert.equal(parsed.extraSections.local_preferences.length, 1);
    assert.equal(parsed.blobChunks?.blob1?.length, 1);
    assert.equal(parsed.localFiles?.length, 1);
  });
});
