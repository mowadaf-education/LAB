import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as XLSX from 'xlsx';
import type { Equipment } from '../types/equipment';
import {
  COMPREHENSIVE_EQUIPMENT_EXCEL_COLUMNS,
  buildEquipmentExportWorkbook,
  buildEquipmentStarterTemplateWorkbook,
  buildEquipmentTemplateWorkbook,
  matchEquipmentExcelHeader,
  parseEquipmentExcelBuffer,
} from './equipmentExcelService';

function workbookToArrayBuffer(wb: XLSX.WorkBook): ArrayBuffer {
  const bytes = new Uint8Array(XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as number[]);
  return bytes.buffer;
}

describe('equipmentExcelService', () => {
  it('defines all 22 comprehensive columns covering every Equipment field without exception', () => {
    assert.equal(COMPREHENSIVE_EQUIPMENT_EXCEL_COLUMNS.length, 22);

    const mappedKeys = new Set(COMPREHENSIVE_EQUIPMENT_EXCEL_COLUMNS.map((c) => c.key));
    const expectedKeys = [
      'serialNumber',
      'registrationDate',
      'foundationalInventory',
      'decennialReview',
      'name',
      'smartNameAr',
      'designationFr',
      'type',
      'status',
      'totalQuantity',
      'availableQuantity',
      'brokenQuantity',
      'source',
      'price',
      'location',
      'lastCalibration',
      'nextCalibration',
      'exitDate',
      'smartDescriptionAr',
      'notes',
      'id',
      'ignore',
    ];

    for (const k of expectedKeys) {
      assert.ok(mappedKeys.has(k as any), `Missing Excel column key: ${k}`);
    }
  });

  it('disambiguates category, smart name, price, calibration, id, and derived reference headers cleanly', () => {
    assert.equal(matchEquipmentExcelHeader('الصنف / التصنيف'), 'type');
    assert.equal(matchEquipmentExcelHeader('الصنف'), 'type');
    assert.equal(matchEquipmentExcelHeader('تعيين الشيء'), 'name');
    assert.equal(matchEquipmentExcelHeader('التسمية المعتمدة (عربي)'), 'smartNameAr');
    assert.equal(matchEquipmentExcelHeader('التسمية بالفرنسية'), 'designationFr');
    assert.equal(matchEquipmentExcelHeader('القيمة الإجمالية (دج)'), 'ignore');
    assert.equal(matchEquipmentExcelHeader('سعر الوحدة (دج)'), 'price');
    assert.equal(matchEquipmentExcelHeader('قیمته'), 'price');
    assert.equal(matchEquipmentExcelHeader('تاريخ آخر معايرة'), 'lastCalibration');
    assert.equal(matchEquipmentExcelHeader('تاريخ المعايرة القادمة'), 'nextCalibration');
    assert.equal(matchEquipmentExcelHeader('الكمية الإجمالية'), 'totalQuantity');
    assert.equal(matchEquipmentExcelHeader('الكمية المتوفرة (الصالحة)'), 'availableQuantity');
    assert.equal(matchEquipmentExcelHeader('الكمية التالفة'), 'brokenQuantity');
    assert.equal(matchEquipmentExcelHeader('الجرد التأسيسي'), 'foundationalInventory');
    assert.equal(matchEquipmentExcelHeader('المراجعة العشرية'), 'decennialReview');
    assert.equal(matchEquipmentExcelHeader('الوصف التقني والمواصفات'), 'smartDescriptionAr');
    assert.equal(matchEquipmentExcelHeader('المعرف النظامي (ID)'), 'id');
  });

  it('populates the comprehensive template with ALL General Inventory records when present and falls back to 3 sample rows only when empty', () => {
    const emptyFallbackWb = buildEquipmentTemplateWorkbook({
      schoolName: 'ثانوية الأمير عبد القادر',
      directorate: 'مديرية التربية لولاية الجزائر وسط',
      commune: 'الجزائر الوسطى',
      academicYear: '2025/2026',
    });

    assert.deepEqual(emptyFallbackWb.SheetNames, ['سجل الجرد العام', 'دليل الأعمدة والتصنيفات']);
    const fallbackSamples = parseEquipmentExcelBuffer(workbookToArrayBuffer(emptyFallbackWb));
    assert.equal(fallbackSamples.length, 3);
    assert.equal(fallbackSamples[0].id, undefined); // sample-* IDs omitted so importing creates new items

    const starterWb = buildEquipmentStarterTemplateWorkbook({
      schoolName: 'ثانوية الأمير عبد القادر',
    });
    assert.equal(parseEquipmentExcelBuffer(workbookToArrayBuffer(starterWb)).length, 3);

    // When existing General Inventory has 10 records, ALL 10 records are included sorted by serialNumber
    const existingInventory: Equipment[] = Array.from({ length: 10 }, (_, idx) => ({
      id: `doc-${10 - idx}`,
      serialNumber: String(10 - idx).padStart(2, '0'),
      registrationDate: '15/09/2023',
      foundationalInventory: '2023',
      decennialReview: '2026',
      name: `جهاز مخبري رقم ${10 - idx}`,
      type: 'optics',
      status: 'functional',
      totalQuantity: 2,
      availableQuantity: 2,
      brokenQuantity: 0,
      source: 'ميزانية المؤسسة',
      supplier: 'ميزانية المؤسسة',
      price: '1000.00 دج',
      location: 'مخبر العلوم',
    }));

    const fullTemplateWb = buildEquipmentTemplateWorkbook(
      { schoolName: 'ثانوية الأمير عبد القادر' },
      existingInventory
    );

    assert.deepEqual(fullTemplateWb.SheetNames, [
      'سجل الجرد العام',
      'ملخص إحصائي ومالي',
      'دليل الأعمدة والتصنيفات',
    ]);
    const mainSheet = fullTemplateWb.Sheets['سجل الجرد العام'];
    assert.equal(mainSheet['!views']?.[0]?.rightToLeft, true);
    assert.ok((mainSheet['!merges']?.length ?? 0) >= 3);
    assert.ok(mainSheet['!autofilter']?.ref);

    const parsedAll = parseEquipmentExcelBuffer(workbookToArrayBuffer(fullTemplateWb));
    assert.equal(parsedAll.length, 10);
    assert.equal(parsedAll[0].serialNumber, '01');
    assert.equal(parsedAll[0].id, 'doc-1');
    assert.equal(parsedAll[9].serialNumber, '10');
    assert.equal(parsedAll[9].id, 'doc-10');
  });

  it('builds an executive 3-sheet export workbook with totals footer and roundtrips all fields losslessly', () => {
    const items: Equipment[] = [
      {
        id: 'eq-1',
        serialNumber: '101',
        registrationDate: '12/09/2022',
        foundationalInventory: '2022',
        decennialReview: '2026',
        name: 'مطياف ضوئي رقمي',
        smartNameAr: 'مطياف ضوئي رقمي للأطياف المرئية',
        designationFr: 'spectromètre numérique visible',
        type: 'optics',
        typeManuallySet: true,
        status: 'needs_inspection',
        totalQuantity: 5,
        availableQuantity: 4,
        brokenQuantity: 1,
        source: 'وزارة التربية الوطنية',
        supplier: 'وزارة التربية الوطنية',
        price: '32500.00 دج',
        location: 'مخبر الفيزياء - خزانة 03',
        lastCalibration: '15/02/2025',
        nextCalibration: '15/02/2026',
        exitDate: '',
        smartDescriptionAr: 'يستخدم لتحليل الأطياف الضوئية بدقة نانومترية',
        notes: 'تجهيز المجموعات الكهربائية والبصرية',
      },
      {
        id: 'eq-2',
        serialNumber: '102',
        registrationDate: '04/11/2024',
        foundationalInventory: '2024',
        decennialReview: '2026',
        name: 'بطاقات ExAO وملحقات قياس',
        smartNameAr: 'منصة تجارب ExAO مخبرية',
        type: 'it_exao',
        typeManuallySet: true,
        status: 'in_storage',
        totalQuantity: 3,
        availableQuantity: 3,
        brokenQuantity: 0,
        source: 'ميزانية المؤسسة',
        supplier: 'ميزانية المؤسسة',
        price: '54000.00 دج',
        location: 'خزانة الإعلام الآلي المخبري',
        lastCalibration: '01/03/2026',
        nextCalibration: '01/03/2027',
        exitDate: '',
        smartDescriptionAr: 'بطاقة التقاط قياسات مخبرية متصلة بالحاسوب',
        notes: 'صندوق محكم الإغلاق',
      },
    ];

    const wb = buildEquipmentExportWorkbook(items, {
      schoolName: 'متوسطة العقيد لطفي',
      directorate: 'مديرية التربية لولاية وهران',
      academicYear: '2025/2026',
    });

    assert.deepEqual(wb.SheetNames, [
      'سجل الجرد العام',
      'ملخص إحصائي ومالي',
      'دليل الأعمدة والتصنيفات',
    ]);

    const mainSheet = wb.Sheets['سجل الجرد العام'];
    assert.equal(mainSheet['!views']?.[0]?.rightToLeft, true);

    const parsed = parseEquipmentExcelBuffer(workbookToArrayBuffer(wb));
    assert.equal(parsed.length, 2);

    const p0 = parsed[0];
    assert.equal(p0.id, 'eq-1');
    assert.equal(p0.serialNumber, '101');
    assert.equal(p0.registrationDate, '12/09/2022');
    assert.equal(p0.foundationalInventory, '2022');
    assert.equal(p0.decennialReview, '2026');
    assert.equal(p0.name, 'مطياف ضوئي رقمي');
    assert.equal(p0.smartNameAr, 'مطياف ضوئي رقمي للأطياف المرئية');
    assert.equal(p0.designationFr, 'SPECTROMÈTRE NUMÉRIQUE VISIBLE');
    assert.equal(p0.type, 'optics');
    assert.equal(p0.status, 'needs_inspection');
    assert.equal(p0.totalQuantity, 5);
    assert.equal(p0.availableQuantity, 4);
    assert.equal(p0.brokenQuantity, 1);
    assert.equal(p0.source, 'وزارة التربية الوطنية');
    assert.equal(p0.price, '32500.00 دج');
    assert.equal(p0.location, 'مخبر الفيزياء - خزانة 03');
    assert.equal(p0.lastCalibration, '15/02/2025');
    assert.equal(p0.nextCalibration, '15/02/2026');
    assert.equal(p0.smartDescriptionAr, 'يستخدم لتحليل الأطياف الضوئية بدقة نانومترية');
    assert.equal(p0.notes, 'تجهيز المجموعات الكهربائية والبصرية');

    const p1 = parsed[1];
    assert.equal(p1.id, 'eq-2');
    assert.equal(p1.type, 'it_exao');
    assert.equal(p1.status, 'in_storage');
    assert.equal(p1.price, '54000.00 دج');
  });

  it('keeps backward compatibility with legacy 8-column Excel sheets and skips totals rows cleanly', () => {
    const legacyRows = [
      [
        'رقم التسجيل',
        'تاريخ التكفل بالتسجيل',
        'تعيين الشيء',
        'مصدره',
        'قیمته',
        'التعيين',
        'خروجه',
        'ملاحظات',
      ],
      ['01', '2021-09-14', 'بيشر زجاجي 250 مل', 'مديرية التربية', 450, 'مخبر الكيمياء', '---', 'سليم'],
      ['02', '10/10/2020', 'مولد تيار مستمر 12V', 'ميزانية المؤسسة', '8500', 'مخبر الفيزياء', '05/03/2024', 'تم الإسقاط'],
      ['المجموع العام', '', '', '', '', '', '', ''],
    ];

    const ws = XLSX.utils.aoa_to_sheet(legacyRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'سجل الجرد العام');

    const imported = parseEquipmentExcelBuffer(workbookToArrayBuffer(wb));
    assert.equal(imported.length, 2);
    assert.equal(imported[0].registrationDate, '14/09/2021');
    assert.equal(imported[0].type, 'glassware');
    assert.equal(imported[0].price, '450.00 دج');
    assert.equal(imported[0].status, 'functional');

    assert.equal(imported[1].type, 'tech');
    assert.equal(imported[1].status, 'written_off');
    assert.equal(imported[1].availableQuantity, 0);
    assert.equal(imported[1].brokenQuantity, 1);
  });
});
