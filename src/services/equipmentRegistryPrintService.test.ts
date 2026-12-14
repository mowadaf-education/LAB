import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildEquipmentRegistryCustomHtml,
  buildEquipmentRegistryKpiCards,
  formatEquipmentQuantitySplitText,
  resolveEquipmentArabicDesignation,
  resolveEquipmentFrenchDesignation,
  type EquipmentWithOptionalFr,
} from './equipmentRegistryPrintService';
import { DEFAULT_PRINT_SETTINGS } from '../types/printSettings';
import { EQUIPMENT_STATUS_OPTIONS } from '../types/equipment';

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
  assert.match(html, /DÉSIGNATION \(AR\)/);
  assert.match(html, /DÉSIGNATION \(FR\)/);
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
  // Broken list KPI strip must be tailored to damaged/scrapping items — never showing functional availability or readiness %
  assert.match(html, /بنود مقترحة للإسقاط/);
  assert.match(html, /الوحدات التالفة/);
  assert.match(html, /القيمة المقدرة للإسقاط/);
  assert.doesNotMatch(html, /المتوفرة والصالحة/);
  assert.doesNotMatch(html, /نسبة الجاهزية/);
});

test('buildEquipmentRegistryCustomHtml tailors eq-reg-kpi-strip uniquely for every equipment status list', () => {
  for (const option of EQUIPMENT_STATUS_OPTIONS) {
    const html = buildEquipmentRegistryCustomHtml({
      items: [
        {
          id: `eq-${option.value}`,
          name: 'جهاز مخبري',
          type: 'tech',
          serialNumber: 'INV-100',
          status: option.value,
          totalQuantity: 3,
          availableQuantity: option.value === 'functional' ? 3 : 0,
          brokenQuantity: option.value === 'broken' ? 3 : 0,
          location: 'خزانة 1',
          price: '1000',
          exitDate: option.value === 'written_off' ? '2026-01-10' : '',
          lastCalibration: '2026-01-05',
        },
      ],
      settings: DEFAULT_PRINT_SETTINGS,
      targetStatus: option.value,
    });

    const cards = buildEquipmentRegistryKpiCards([], option.value);
    assert.equal(cards.length, 5);
    assert.match(html, /grid-template-columns:\s*repeat\(5,\s*minmax\(0,\s*1fr\)\)/);

    if (option.value !== 'functional') {
      assert.doesNotMatch(html, /نسبة الجاهزية/);
      assert.doesNotMatch(html, /المتوفرة والصالحة/);
    }
  }
});

test('buildEquipmentRegistryCustomHtml classifies legacy other items by device type instead of وسائل أخرى', () => {
  const html = buildEquipmentRegistryCustomHtml({
    items: [
      {
        id: 'eq-legacy-opt',
        name: 'مجهر ضوئي ثنائي العينية',
        type: 'other',
        serialNumber: 'INV-501',
        status: 'functional',
        totalQuantity: 2,
        availableQuantity: 2,
        brokenQuantity: 0,
      },
      {
        id: 'eq-legacy-meas',
        name: 'ميزان إلكتروني حساس 0.01 غ',
        type: 'other',
        serialNumber: 'INV-502',
        status: 'functional',
        totalQuantity: 1,
        availableQuantity: 1,
        brokenQuantity: 0,
      },
    ],
    settings: DEFAULT_PRINT_SETTINGS,
  });

  assert.match(html, /أجهزة ومعدات بصرية/);
  assert.match(html, /أجهزة القياس والموازين/);
});

test('resolveEquipmentArabicDesignation outputs Arabic-only designations for mixed, unit-bearing, and French-only items', () => {
  assert.equal(
    resolveEquipmentArabicDesignation({ name: 'حوجلة مخروطية 500 ml', type: 'glassware' }),
    'حوجلة مخروطية 500 مل'
  );
  assert.equal(
    resolveEquipmentArabicDesignation({ name: 'مولد التوترات المنخفضة GBF', type: 'tech' }),
    'مولد التوترات المنخفضة'
  );
  assert.equal(
    resolveEquipmentArabicDesignation({ name: 'Microscope optique binoculaire', type: 'optics' }),
    'مجهر ضوئي ثنائي العينية'
  );
  assert.equal(
    resolveEquipmentArabicDesignation({ name: 'Bécher gradué 250 ml', type: 'glassware' }),
    'بيشر مدرج بيريكس (250 مل)'
  );
  assert.equal(
    resolveEquipmentArabicDesignation({ name: 'بيشر مدرج (Bécher gradué) 100 ml Pyrex', type: 'glassware' }),
    'بيشر مدرج 100 مل بيريكس'
  );
  assert.equal(
    resolveEquipmentArabicDesignation({ name: 'مطفأة حريق CO2', type: 'safety' }),
    'مطفأة حريق ثنائي أكسيد الكربون'
  );
});

test('buildEquipmentRegistryCustomHtml keeps DÉSIGNATION (AR) cells free of Latin characters including ExAO sublabels', () => {
  const html = buildEquipmentRegistryCustomHtml({
    items: [
      {
        id: 'eq-ar-1',
        name: 'واجهة ExAO مع لاقط الضغط',
        type: 'it_exao',
        serialNumber: '601',
        status: 'functional',
        totalQuantity: 1,
        availableQuantity: 1,
        brokenQuantity: 0,
      },
      {
        id: 'eq-ar-2',
        name: 'Oscilloscope bicourbe',
        type: 'tech',
        serialNumber: '602',
        status: 'functional',
        totalQuantity: 1,
        availableQuantity: 1,
        brokenQuantity: 0,
      },
    ],
    settings: DEFAULT_PRINT_SETTINGS,
  });

  const arCells = [...html.matchAll(/<td class="eq-reg-name-ar">([\s\S]*?)<\/td>/g)].map((m) =>
    m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  );
  assert.equal(arCells.length, 2);
  for (const cellText of arCells) {
    assert.doesNotMatch(cellText, /[A-Za-zÀ-ÿ]/);
  }
  assert.match(arCells[0], /واجهة التجريب المدعم بالحاسوب مع لاقط الضغط/);
  assert.match(arCells[1], /راسم الاهتزاز المهبطي ثنائي المسار/);
});

test('resolveEquipmentArabicDesignation and resolveEquipmentFrenchDesignation prioritize smartNameAr and designationFr from السجل الشامل', () => {
  const item: EquipmentWithOptionalFr = {
    id: 'eq-db-names',
    name: 'مجهر قديم غير منقح',
    smartNameAr: 'مجهر ضوئي ثنائي العينية عالي الدقة',
    designationFr: 'microscope optique binoculaire haute précision',
    type: 'optics',
    serialNumber: '701',
    status: 'functional',
    totalQuantity: 2,
    availableQuantity: 2,
    brokenQuantity: 0,
  };

  assert.equal(resolveEquipmentArabicDesignation(item), 'مجهر ضوئي ثنائي العينية عالي الدقة');
  assert.equal(resolveEquipmentFrenchDesignation(item), 'MICROSCOPE OPTIQUE BINOCULAIRE HAUTE PRÉCISION');

  const html = buildEquipmentRegistryCustomHtml({
    items: [item],
    settings: DEFAULT_PRINT_SETTINGS,
  });
  assert.match(html, /مجهر ضوئي ثنائي العينية عالي الدقة/);
  assert.match(html, /MICROSCOPE OPTIQUE BINOCULAIRE HAUTE PRÉCISION/);
  assert.doesNotMatch(html, /مجهر قديم غير منقح/);

  // Falls back to item.name when smartNameAr is empty or placeholder, and resolves FR from smartNameAr before name
  const fallbackArItem: EquipmentWithOptionalFr = {
    id: 'eq-fallback-name',
    name: 'حوجلة مخروطية 500 ml',
    smartNameAr: '---',
    designationFr: '',
    type: 'glassware',
  };
  assert.equal(resolveEquipmentArabicDesignation(fallbackArItem), 'حوجلة مخروطية 500 مل');

  const frFromSmartAr = resolveEquipmentFrenchDesignation({
    name: 'قنينة زجاجية عامة',
    smartNameAr: 'حوجلة مخروطية 500 ml',
    type: 'glassware',
  });
  assert.equal(frFromSmartAr, 'FIOLE D’ERLENMEYER GRADUÉE COL ÉTROIT (500 ML)');
});

test('resolveEquipmentFrenchDesignation prevents smartDescriptionAr/imageKeyword contamination and prioritizes lab dictionary for non-glassware', () => {
  const centrifuge = resolveEquipmentFrenchDesignation({
    name: 'جهاز الطرد المركزي',
    type: 'tech',
    smartDescriptionAr: 'يستخدم لفصل الرواسب في أنابيب الاختبار والبيشر 250 مل',
    imageKeyword: 'beaker glass tube',
  });
  assert.equal(centrifuge, 'CENTRIFUGEUSE ÉLECTRIQUE DE LABORATOIRE');
  assert.doesNotMatch(centrifuge, /TUBE|BÉCHER/);

  const rack = resolveEquipmentFrenchDesignation({
    name: 'حامل أنابيب اختبار',
    type: 'tools',
    smartDescriptionAr: 'حامل خشبي أو معدني لأنبوب الاختبار والماصة',
  });
  assert.equal(rack, 'PORTE-TUBES À ESSAIS DE LABORATOIRE');

  const unknownTool = resolveEquipmentFrenchDesignation({
    name: 'أداة مخبرية مخصصة',
    type: 'tools',
    typeManuallySet: true,
    smartDescriptionAr: 'تستعمل مع بيشر 250 ml ومخبار مدرج',
    imageKeyword: 'erlenmeyer flask',
  });
  assert.equal(unknownTool, 'OUTILLAGE ET ACCESSOIRES DE LABORATOIRE');
});

test('buildEquipmentRegistryCustomHtml prints clean item.notes without leaking smartDescriptionAr into eq-reg-notes', () => {
  const html = buildEquipmentRegistryCustomHtml({
    items: [
      {
        id: 'eq-clean-notes',
        name: 'محرار كحولي',
        type: 'measurement',
        serialNumber: 'INV-801',
        status: 'functional',
        totalQuantity: 5,
        availableQuantity: 5,
        brokenQuantity: 0,
        notes: 'مخزن في العلبة رقم 3',
        smartDescriptionAr: 'وصف ذكي طويل يذكر البيشر والمخبار المدرج لا يجب أن يظهر في الملاحظات',
      },
    ],
    settings: DEFAULT_PRINT_SETTINGS,
  });

  const notesMatch = html.match(/<td class="eq-reg-notes">([\s\S]*?)<\/td>/);
  assert.ok(notesMatch);
  assert.equal(notesMatch[1].trim(), 'مخزن في العلبة رقم 3');
  assert.doesNotMatch(notesMatch[1], /وصف ذكي طويل/);
});

test('formatEquipmentQuantitySplitText and QTÉ / DISP. print مفقودة or مسقط per item status instead of صالح | تالف', () => {
  assert.equal(
    formatEquipmentQuantitySplitText({
      status: 'missing',
      totalQuantity: 5,
      availableQuantity: 0,
      brokenQuantity: 0,
    }),
    'مفقودة: 5'
  );
  assert.equal(
    formatEquipmentQuantitySplitText({
      status: 'missing',
      totalQuantity: 5,
      availableQuantity: 2,
      brokenQuantity: 0,
    }),
    'صالح: 2 | مفقودة: 3'
  );
  assert.equal(
    formatEquipmentQuantitySplitText({
      status: 'written_off',
      totalQuantity: 10,
      availableQuantity: 0,
      brokenQuantity: 10,
    }),
    'مسقط: 10'
  );
  assert.equal(
    formatEquipmentQuantitySplitText({
      status: 'written_off',
      totalQuantity: 4,
      availableQuantity: 1,
      brokenQuantity: 3,
    }),
    'صالح: 1 | مسقط: 3'
  );
  assert.equal(
    formatEquipmentQuantitySplitText({
      status: 'broken',
      totalQuantity: 3,
      availableQuantity: 0,
      brokenQuantity: 3,
    }),
    'تالف: 3'
  );

  const missingHtml = buildEquipmentRegistryCustomHtml({
    items: [
      {
        id: 'eq-miss-1',
        name: 'ميزان إلكتروني',
        smartNameAr: 'ميزان إلكتروني حساس 0.01 غ',
        designationFr: 'BALANCE ÉLECTRONIQUE DE PRÉCISION',
        type: 'measurement',
        serialNumber: 'INV-M01',
        status: 'missing',
        totalQuantity: 4,
        availableQuantity: 0,
        brokenQuantity: 0,
      },
      {
        id: 'eq-wo-1',
        name: 'مولد قديم',
        type: 'tech',
        serialNumber: 'INV-W01',
        status: 'written_off',
        totalQuantity: 2,
        availableQuantity: 0,
        brokenQuantity: 2,
      },
    ],
    settings: DEFAULT_PRINT_SETTINGS,
    targetStatus: 'missing',
  });

  const qtySplits = [...missingHtml.matchAll(/<div class="eq-reg-qty-split">([\s\S]*?)<\/div>/g)].map((m) =>
    m[1].trim()
  );
  assert.deepEqual(qtySplits, ['مفقودة: 4', 'مسقط: 2']);
  assert.doesNotMatch(missingHtml, /صالح:\s*0\s*\|\s*تالف:/);
});

