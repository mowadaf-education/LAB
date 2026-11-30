import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildEquipmentRegistryCustomHtml,
  resolveEquipmentFrenchDesignation,
  type EquipmentWithOptionalFr,
} from './equipmentRegistryPrintService';
import { DEFAULT_PRINT_SETTINGS } from '../types/printSettings';

test('resolveEquipmentFrenchDesignation resolves catalog glassware strictly in uppercase', () => {
  const beaker = resolveEquipmentFrenchDesignation({
    name: 'بيشر 250 ml',
    type: 'glassware',
  });
  assert.equal(beaker, beaker.toLocaleUpperCase('fr-FR'));
  assert.match(beaker, /BÉCHER/);
  assert.match(beaker, /250 ML/);
});

test('resolveEquipmentFrenchDesignation resolves physics, biology, and generic equipment without false Bécher fallback', () => {
  const microscope = resolveEquipmentFrenchDesignation({
    name: 'مجهر ضوئي ثنائي العين',
    type: 'tech',
  });
  assert.equal(microscope, 'MICROSCOPE OPTIQUE BINOCULAIRE DE LABORATOIRE');

  const gbf = resolveEquipmentFrenchDesignation({
    name: 'مولد التوترات المنخفضة GBF',
    type: 'tech',
  });
  assert.equal(gbf, 'GÉNÉRATEUR DE BASSES FRÉQUENCES (GBF)');

  const unknownTech = resolveEquipmentFrenchDesignation({
    name: 'تجهيز خاص تجريبي جديد',
    type: 'tech',
  });
  assert.equal(unknownTech, 'APPAREIL SCIENTIFIQUE ET TECHNIQUE DE LABORATOIRE');
  assert.doesNotMatch(unknownTech, /BÉCHER/);

  const explicitFr = resolveEquipmentFrenchDesignation({
    name: 'جهاز قياس خاص',
    designationFr: 'spectromètre de masse didactique',
    type: 'tech',
  });
  assert.equal(explicitFr, 'SPECTROMÈTRE DE MASSE DIDACTIQUE');
});

test('buildEquipmentRegistryCustomHtml renders all fields, bilingual header, financial total, uppercase French column, and escapes XSS', () => {
  const items: EquipmentWithOptionalFr[] = [
    {
      id: 'eq-1',
      name: 'مجهر ضوئي <script>alert(1)</script>',
      type: 'tech',
      serialNumber: 'INV-2026-001',
      status: 'functional',
      totalQuantity: 4,
      availableQuantity: 3,
      brokenQuantity: 1,
      registrationDate: '12/09/2025',
      decennialReview: '2026',
      source: 'وزارة التربية الوطنية',
      price: '25000',
      location: 'خزانة العلوم 1',
      lastCalibration: '01/02/2026',
      nextCalibration: '01/02/2027',
      notes: 'عدسات <img src=x onerror=alert(2)> نظيفة',
    },
    {
      id: 'eq-2',
      name: 'حوجلة مخروطية 500 ml',
      type: 'glassware',
      serialNumber: 'INV-2026-002',
      status: 'written_off',
      totalQuantity: 10,
      availableQuantity: 0,
      brokenQuantity: 10,
      foundationalInventory: '2020',
      supplier: 'ديوان المطبوعات',
      price: '800 دج',
      location: 'الرف B2',
      exitDate: '15/01/2026',
      notes: 'محضر إتلاف رقم 04',
    },
  ];

  const html = buildEquipmentRegistryCustomHtml({
    items,
    settings: DEFAULT_PRINT_SETTINGS,
    schoolInfo: {
      directorate: 'مديرية التربية لولاية تيزي وزو',
      schoolName: 'ثانوية العقيد عميروش',
      commune: 'تيزي وزو',
      academicYear: '2026/2027',
      jobTitle: 'ملحق رئيسي بالمخابر',
    },
    generatedDate: new Date('2026-03-15T10:00:00Z'),
  });

  // Bilingual column header & uppercase rule
  assert.match(html, /تعيين الشيء بالفرنسية/);
  assert.match(html, /LETTRES CAPITALES D'IMPRIMERIE/);
  assert.match(html, /text-transform:\s*uppercase/);
  assert.match(html, /MICROSCOPE OPTIQUE BINOCULAIRE DE LABORATOIRE/);
  assert.match(html, /FIOLE D’ERLENMEYER GRADUÉE COL ÉTROIT \(500 ML\)/);

  // All data fields represented
  assert.match(html, /INV-2026-001/);
  assert.match(html, /12\/09\/2025/);
  assert.match(html, /عشرية: 2026/);
  assert.match(html, /صالح: 3 \| تالف: 1/);
  assert.match(html, /وزارة التربية الوطنية/);
  assert.match(html, /100,000\.00<\/span>\s*<span>د\.ج/); // 4 * 25000
  assert.match(html, /خزانة العلوم 1/);
  assert.match(html, /آخر معايرة: 01\/02\/2026/);
  assert.match(html, /خروج: 15\/01\/2026/);
  assert.match(html, /محضر إتلاف رقم 04/);
  assert.match(html, /108,000\.00/); // Total estimated value (4*25000 + 10*800)

  // XSS escaped
  assert.doesNotMatch(html, /<script>/i);
  assert.doesNotMatch(html, /<img\s+src=x/i);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(html, /&lt;img src=x onerror=alert\(2\)&gt;/);
});

test('buildEquipmentRegistryCustomHtml responds to PrintSettings flags (B&W, ManaraDocs, no signatures, compact, duplex gutter)', () => {
  const customSettings = {
    ...DEFAULT_PRINT_SETTINGS,
    layout: {
      ...DEFAULT_PRINT_SETTINGS.layout,
      fontFamily: 'ManaraDocs' as const,
      gutterMm: 12,
    },
    appearance: {
      ...DEFAULT_PRINT_SETTINGS.appearance,
      colorMode: 'blackAndWhite' as const,
      compactRows: true,
      tableStriped: false,
    },
    signatures: {
      ...DEFAULT_PRINT_SETTINGS.signatures,
      showSignatures: false,
    },
  };

  const html = buildEquipmentRegistryCustomHtml({
    items: [
      {
        id: 'eq-3',
        name: 'أوسيلوسكوب',
        type: 'tech',
        serialNumber: '105',
        status: 'functional',
        totalQuantity: 2,
        availableQuantity: 2,
        brokenQuantity: 0,
      },
    ],
    settings: customSettings,
  });

  assert.match(html, /'ManaraDocs'/);
  assert.match(html, /OSCILLOSCOPE BI-COURBE DE LABORATOIRE/);
  assert.doesNotMatch(html, /<section class="eq-reg-signatures/);
  assert.match(html, /@page :left[\s\S]*margin-right:\s*22mm/);
  assert.match(html, /@page :right[\s\S]*margin-left:\s*22mm/);
});

test('buildEquipmentRegistryCustomHtml supports dedicated Economist (المقتصد) signer without truncating Principal', () => {
  const defaultHtml = buildEquipmentRegistryCustomHtml({
    items: [
      {
        id: 'eq-4',
        name: 'مجهر ضوئي',
        type: 'tech',
        serialNumber: '201',
        status: 'functional',
        totalQuantity: 1,
        availableQuantity: 1,
        brokenQuantity: 0,
      },
    ],
    settings: DEFAULT_PRINT_SETTINGS,
  });

  // By default showEconomist is false and Nazir is standalone
  assert.match(defaultHtml, /eq-reg-sig-nazir/);
  assert.doesNotMatch(defaultHtml, /eq-reg-sig-economist/);
  assert.match(defaultHtml, /eq-reg-sig-principal/);

  // Enabling showEconomist adds dedicated Economist box and preserves Principal even with signersCount: 3 or 2
  const withEconomistSettings = {
    ...DEFAULT_PRINT_SETTINGS,
    signatures: {
      ...DEFAULT_PRINT_SETTINGS.signatures,
      showNazir: true,
      showEconomist: true,
      economistTitle: 'المقتصد الرئيسي للمؤسسة',
      signersCount: 3,
    },
  };

  const withEconomistHtml = buildEquipmentRegistryCustomHtml({
    items: [
      {
        id: 'eq-5',
        name: 'مولد كهربائي',
        type: 'tech',
        serialNumber: '202',
        status: 'functional',
        totalQuantity: 1,
        availableQuantity: 1,
        brokenQuantity: 0,
      },
    ],
    settings: withEconomistSettings,
  });

  assert.match(withEconomistHtml, /eq-reg-sig-lab/);
  assert.match(withEconomistHtml, /eq-reg-sig-nazir/);
  assert.match(withEconomistHtml, /eq-reg-sig-economist/);
  assert.match(withEconomistHtml, /المقتصد الرئيسي للمؤسسة/);
  assert.match(withEconomistHtml, /eq-reg-sig-principal/);

  // Signers count 1 without optional signers hides Nazir & Principal
  const singleSignerHtml = buildEquipmentRegistryCustomHtml({
    items: [],
    settings: {
      ...DEFAULT_PRINT_SETTINGS,
      signatures: {
        ...DEFAULT_PRINT_SETTINGS.signatures,
        signersCount: 1,
        showEconomist: false,
      },
    },
  });

  assert.match(singleSignerHtml, /eq-reg-sig-lab/);
  assert.doesNotMatch(singleSignerHtml, /eq-reg-sig-nazir/);
  assert.doesNotMatch(singleSignerHtml, /eq-reg-sig-principal/);
});

test('buildEquipmentRegistryCustomHtml renders status-specific custom document title and header label', () => {
  const html = buildEquipmentRegistryCustomHtml({
    items: [
      {
        id: 'eq-broken',
        name: 'أوسيلوسكوب قديم',
        type: 'tech',
        serialNumber: '305',
        status: 'broken',
        totalQuantity: 1,
        availableQuantity: 0,
        brokenQuantity: 1,
      },
    ],
    settings: DEFAULT_PRINT_SETTINGS,
    documentTitleAr: 'قائمة خاصة بالوسائل التالفة والمقترحة للإسقاط',
    documentTitleFr: 'LISTE SPÉCIALE DU MATÉRIEL ENDOMMAGÉ / PROPOSÉ À LA RÉFORME',
    documentHeaderLabel: 'قائمة خاصة — تالف / مقترح للإسقاط',
    filterSummary: 'قائمة خاصة حسب الحالة: تالف / مقترح للإسقاط',
  });

  assert.match(html, /قائمة خاصة بالوسائل التالفة والمقترحة للإسقاط/);
  assert.match(html, /LISTE SPÉCIALE DU MATÉRIEL ENDOMMAGÉ \/ PROPOSÉ À LA RÉFORME/);
  assert.match(html, /قائمة خاصة — تالف \/ مقترح للإسقاط/);
  assert.match(html, /قائمة خاصة حسب الحالة: تالف \/ مقترح للإسقاط/);
});


