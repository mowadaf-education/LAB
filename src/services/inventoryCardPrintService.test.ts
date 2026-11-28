import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePrintMetrics,
  generateInventoryCardsHtml,
  getItemCategoryBilingual,
  InventoryItemForPrint,
} from './inventoryCardPrintService';

const SAMPLE_ITEM: InventoryItemForPrint = {
  id: 'eq-1',
  serialNumber: '2025/042',
  name: 'مجهر ضوئي ثنائي العينية — Microscope Optique Binoculaire',
  foundationalInventory: '2020/2021',
  decennialReview: '2025/2026',
  totalQuantity: 4,
  supplier: 'الديوان الوطني للمطبوعات المدرسية',
  price: '45000',
  location: 'مخبر العلوم الطبيعية - خزانة 02',
  status: 'جيدة',
  notes: 'تكبير 40x إلى 1000x مع إضاءة LED',
  fichier: 'أجهزة بصرية / Optique',
  section: 'مخبر العلوم / Labo Sciences',
  accessories: 'غلاف واقٍ + كابل تغذية + 4 عدسات عينية',
  entryDate: '2021-09-14',
  affectation: 'قاعة الأعمال التطبيقية 01',
};

const SCHOOL_INFO = {
  directorate: 'مديرية التربية لولاية أم البواقي',
  schoolName: 'متوسطة قطاف الطاهر',
  commune: 'عين كرشة',
  academicYear: '2025/2026',
};

test('generateInventoryCardsHtml renders bilingual_didactic Recto and Verso with all required Arabic/French sections', () => {
  const html = generateInventoryCardsHtml({
    items: [SAMPLE_ITEM],
    paperFormat: 'A5',
    printSides: 'both',
    printScope: 'single',
    cardTemplate: 'bilingual_didactic',
    ...SCHOOL_INFO,
  });

  // Recto header & identification strip (without Recto/Verso suffixes)
  assert.ok(html.includes('بطاقة جرد الوسائل التعليمية'));
  assert.ok(html.includes("FICHE D'INVENTAIRE"));
  assert.equal(html.includes('— الوجه الأمامي'), false);
  assert.equal(html.includes('— RECTO'), false);
  assert.equal(html.includes('— الظهر الخلفي'), false);
  assert.equal(html.includes('— VERSO'), false);
  assert.ok(html.includes('الجرد التأسيسي لسنة / Inventaire Constitutif de :'));
  assert.ok(html.includes('المراجعة العشرية لسنة / Réception Décennale :'));
  assert.ok(html.includes('2020/2021'));
  assert.ok(html.includes('2025/2026'));

  assert.ok(html.includes('الفهرس<span class="fr">Fichier</span>'));
  assert.ok(html.includes('الفرع<span class="fr">Section</span>'));
  assert.ok(html.includes('رقم الجرد<span class="fr">N° d\'inventaire</span>'));
  assert.ok(html.includes('ختم المؤسسة<span class="fr">Cachet de l\'établissement</span>'));

  // Recto blocks: Designation, Characteristics, Accessories & Entry Date
  assert.ok(html.includes('التعيين / DÉSIGNATION'));
  assert.ok(html.includes("Lettres Capitales d'Imprimerie"));
  assert.ok(html.includes('الخصائص / CARACTÉRISTIQUES'));
  assert.ok(html.includes('تاريخ الدخول<span class="fr">Date d\'entrée</span>'));
  assert.ok(html.includes('اللواحق<span class="fr">Accessoires Éventuels</span>'));
  assert.ok(html.includes('غلاف واقٍ + كابل تغذية + 4 عدسات عينية'));

  // Recto financial table (compact fixed 5-row layout: 1 data + 4 empty)
  assert.ok(html.includes('bd-finance-wrap'));
  assert.ok(html.includes('bd-tbl bd-tbl-fill'));
  assert.ok(html.includes('height: 24px;'));
  assert.ok(html.includes('الكمية<span class="fr">Qté</span>'));
  assert.ok(html.includes('سعر الوحدة<span class="fr">Prix Unitaire (P.U.)</span>'));
  assert.ok(html.includes('المبلغ<span class="fr">Montant</span>'));
  assert.ok(html.includes('الممون<span class="fr">Fournisseur</span>'));
  assert.ok(html.includes('التخصيص<span class="fr">Affectation</span>'));
  assert.ok(html.includes('180 000 دج'));
  const filledFinanceTbody = html.match(/class="bd-finance-wrap"[\s\S]*?<tbody>([\s\S]*?)<\/tbody>/)?.[1] || '';
  assert.equal((filledFinanceTbody.match(/<tr\b/g) || []).length, 5);
  assert.equal((filledFinanceTbody.match(/<tr><td>&nbsp;<\/td><td>&nbsp;<\/td><td>&nbsp;<\/td><td>&nbsp;<\/td><td>&nbsp;<\/td><td>&nbsp;<\/td><\/tr>/g) || []).length, 4);

  // Verso 3 sections (flex-fill stack)
  assert.ok(html.includes('bd-verso-stack'));
  assert.ok(html.includes('Prise en charge continue'));
  assert.ok(html.includes("Nom de l'agent responsable"));
  assert.ok(html.includes("Changement d'affectation"));
  assert.ok(html.includes('Réforme / Mise au rebut'));
  assert.ok(html.includes('المقتصد<span class="fr">Économe</span>'));
  assert.ok(html.includes('العون المسؤول<span class="fr">Agent responsable</span>'));
  assert.ok(html.includes('التعيين الجديد<span class="fr">Nouvelle affectation</span>'));
  assert.ok(html.includes('ملاحظة (التعيين)<span class="fr">Observation (Affectation)</span>'));
});

test('generateInventoryCardsHtml renders blank bilingual_didactic template with dotted/solid writing lines and escapes XSS', () => {
  const blankHtml = generateInventoryCardsHtml({
    items: [
      {
        id: 'blank',
        serialNumber: '',
        name: '',
        foundationalInventory: '',
        decennialReview: '',
        totalQuantity: 0,
        supplier: '',
        price: '',
        location: '',
        status: '',
        notes: '',
      },
    ],
    paperFormat: 'A4',
    printSides: 'both',
    printScope: 'single',
    cardTemplate: 'bilingual_didactic',
    lineStyle: 'solid',
    ...SCHOOL_INFO,
  });

  assert.ok(blankHtml.includes('class="bd-dotted-line"'));
  assert.ok(blankHtml.includes('border-bottom: 1px solid #4b5563'));
  assert.ok(blankHtml.includes('الختم الرسمي / Cachet'));
  const blankFinanceTbody = blankHtml.match(/class="bd-finance-wrap"[\s\S]*?<tbody>([\s\S]*?)<\/tbody>/)?.[1] || '';
  assert.equal((blankFinanceTbody.match(/<tr><td>&nbsp;<\/td><td>&nbsp;<\/td><td>&nbsp;<\/td><td>&nbsp;<\/td><td>&nbsp;<\/td><td>&nbsp;<\/td><\/tr>/g) || []).length, 5);

  const xssHtml = generateInventoryCardsHtml({
    items: [
      {
        ...SAMPLE_ITEM,
        name: '<script>alert(1)</script>جهاز',
        accessories: '<img src=x onerror=alert(2)>',
      },
    ],
    paperFormat: 'A4_DUAL',
    printSides: 'both',
    printScope: 'single',
    cardTemplate: 'bilingual_didactic',
    copies: 2,
    ...SCHOOL_INFO,
  });

  assert.equal(xssHtml.includes('<script>alert(1)</script>'), false);
  assert.equal(xssHtml.includes('<img src=x onerror=alert(2)>'), false);
  assert.ok(xssHtml.includes('&lt;script&gt;alert(1)&lt;/script&gt;جهاز'));
  assert.ok(xssHtml.includes('dual-page-wrapper'));
  assert.equal(xssHtml.includes('— الظهر الخلفي'), false);
});

test('smart printing options: financialTableHeight, duplexOrder, includePageFooter, printFontScale, and metrics', () => {
  const secondItem: InventoryItemForPrint = {
    ...SAMPLE_ITEM,
    id: 'eq-2',
    serialNumber: '2025/099',
    name: 'مولد تيار مستمر',
  };

  // Duplex front_then_back on A5 places all fronts before all backs
  const frontThenBackA5 = generateInventoryCardsHtml({
    items: [SAMPLE_ITEM, secondItem],
    paperFormat: 'A5',
    printSides: 'both',
    printScope: 'all',
    cardTemplate: 'bilingual_didactic',
    financialTableHeight: 'expanded',
    duplexOrder: 'front_then_back',
    includePageFooter: true,
    printFontScale: 'large',
    qrPayloadMode: 'full',
    ...SCHOOL_INFO,
  });

  assert.ok(frontThenBackA5.includes('height: 40px;'));
  assert.ok(frontThenBackA5.includes('font-size: 7.56pt;'));
  assert.ok(frontThenBackA5.includes('card-print-footer'));
  assert.ok(frontThenBackA5.includes('صفحة 1 من 4'));
  assert.ok(frontThenBackA5.includes('صفحة 4 من 4'));

  const firstFrontIdx = frontThenBackA5.indexOf('2025/042');
  const secondFrontIdx = frontThenBackA5.indexOf('2025/099');
  const firstBackIdx = frontThenBackA5.indexOf('Prise en charge continue');
  assert.ok(firstFrontIdx > -1 && secondFrontIdx > firstFrontIdx && firstBackIdx > secondFrontIdx);

  // Duplex front_then_back on A4_DUAL places all dual front sheets before dual back sheets
  const dualFrontThenBack = generateInventoryCardsHtml({
    items: [SAMPLE_ITEM, secondItem],
    paperFormat: 'A4_DUAL',
    printSides: 'both',
    printScope: 'all',
    cardTemplate: 'bilingual_didactic',
    financialTableHeight: 'compact',
    duplexOrder: 'front_then_back',
    includePageFooter: true,
    ...SCHOOL_INFO,
  });
  assert.ok(dualFrontThenBack.includes('height: 17px;'));
  const dualFrontPos = dualFrontThenBack.indexOf('الوجه الأمامي');
  const dualBackPos = dualFrontThenBack.indexOf('الوجه الخلفي');
  assert.ok(dualFrontPos > -1 && dualBackPos > dualFrontPos);

  // calculatePrintMetrics checks
  assert.deepEqual(
    calculatePrintMetrics({ itemCount: 5, paperFormat: 'A4_DUAL', printSides: 'both', printScope: 'all', copies: 2 }),
    { itemCount: 5, totalCards: 10, pagesCount: 10, sheetsNeeded: 5 }
  );
  assert.deepEqual(
    calculatePrintMetrics({ itemCount: 5, paperFormat: 'A5', printSides: 'front', printScope: 'single', copies: 3 }),
    { itemCount: 1, totalCards: 3, pagesCount: 3, sheetsNeeded: 3 }
  );
  assert.deepEqual(
    calculatePrintMetrics({ itemCount: 25, paperFormat: 'A4', printSides: 'both', printScope: 'table' }),
    { itemCount: 25, totalCards: 25, pagesCount: 2, sheetsNeeded: 2 }
  );

  // Bilingual category suggestion
  assert.equal(getItemCategoryBilingual('مجهر رقمي'), 'أجهزة بصرية / Optique');
  assert.equal(getItemCategoryBilingual('مولد كهربائي'), 'قياس وكهرباء / Électricité & Mesure');
});

test('generateInventoryCardsHtml defaults to bilingual_didactic without classic template artifacts', () => {
  const defaultHtml = generateInventoryCardsHtml({
    items: [SAMPLE_ITEM],
    paperFormat: 'A5',
    printSides: 'both',
    printScope: 'single',
    ...SCHOOL_INFO,
  });

  assert.ok(defaultHtml.includes('بطاقة جرد الوسائل التعليمية'));
  assert.ok(defaultHtml.includes("FICHE D'INVENTAIRE"));
  assert.equal(defaultHtml.includes('cl-inner-frame'), false);
  assert.equal(defaultHtml.includes('بطاقة الجرد العام للوسائل والتجهيزات التعليمية'), false);
});

