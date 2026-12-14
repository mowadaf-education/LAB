import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePrintMetrics,
  generateInventoryCardsHtml,
  getItemCategoryBilingual,
  getPaperFormatCapabilities,
  resolveInventoryCardDesignations,
  InventoryItemForPrint,
} from './inventoryCardPrintService';

const SAMPLE_ITEM: InventoryItemForPrint = {
  id: 'eq-1',
  serialNumber: '2025/042',
  name: 'مجهر ضوئي ثنائي العينية — Microscope Optique Binoculaire',
  foundationalInventory: '2020/2021',
  decennialReview: '2026/2027',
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
  directorate: 'مديرية التربية لولاية الجزائر',
  schoolName: 'ثانوية نموذجية',
  commune: 'الجزائر الوسطى',
  academicYear: '2026/2027',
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
  assert.ok(html.includes('2026/2027'));

  assert.ok(html.includes('الفهرس<span class="fr">Fichier</span>'));
  assert.ok(html.includes('الفرع<span class="fr">Section</span>'));
  assert.ok(html.includes('رقم الجرد<span class="fr">N° d\'inventaire</span>'));
  assert.ok(html.includes('ختم المؤسسة<span class="fr">Cachet de l\'établissement</span>'));

  // Recto blocks: Designation (both Arabic & uppercase French), Characteristics, Accessories & Entry Date
  assert.ok(html.includes('التعيين / DÉSIGNATION'));
  assert.ok(html.includes("Lettres Capitales d'Imprimerie"));
  assert.ok(html.includes('class="bd-designation-ar" dir="rtl">مجهر ضوئي ثنائي العينية</div>'));
  assert.ok(html.includes('class="bd-designation-fr" dir="ltr">MICROSCOPE OPTIQUE BINOCULAIRE DE LABORATOIRE</div>'));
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
  assert.equal(html.includes('bd-footer-note'), false);
  assert.equal(html.includes('بطاقة جرد فردية مزدوجة اللغة'), false);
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
  assert.ok(blankHtml.includes("Cachet de l'établissement"));
  assert.equal(blankHtml.includes('الختم الرسمي / Cachet'), false);
  assert.equal(blankHtml.includes('border-radius:50%'), false);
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

test('QR code sits on the left of top header, identification table has vertical borders, and A4_DUAL renders a single page footer', () => {
  const html = generateInventoryCardsHtml({
    items: [SAMPLE_ITEM, { ...SAMPLE_ITEM, id: 'eq-2', serialNumber: '2025/099' }],
    paperFormat: 'A4_DUAL',
    printSides: 'front',
    printScope: 'all',
    includeQrCode: true,
    includePageFooter: true,
    showDualCutLine: false,
    paperMargins: 'narrow',
    cardBorderStyle: 'double',
    ...SCHOOL_INFO,
  });

  // QR sits in top header next to Inventaire Constitutif, separated by RTL border-right
  assert.ok(html.includes('border-right: 1.5px solid #000000'));
  assert.ok(html.includes('<svg'));

  // Cachet box stays completely empty for institutional stamp (no QR, dashed circle, or inner label)
  assert.ok(html.includes("Cachet de l'établissement"));
  assert.equal(html.includes('الختم الرسمي / Cachet'), false);
  assert.equal(html.includes('border-radius:50%'), false);

  // Identification strip uses explicit table borders for vertical divider between رقم الجرد and ختم المؤسسة
  assert.equal(html.includes('bd-id-grid'), false);
  assert.ok(html.includes('border: 1px solid #000000; background: #eef1ec;'));

  // A4_DUAL with 2 items -> 1 sheet -> exactly 1 footer at bottom of paper (not duplicated per card)
  assert.equal((html.match(/class="card-print-footer"/g) || []).length, 1);

  // Dual cut line hidden when showDualCutLine=false, margins & double border applied
  assert.equal(html.includes('class="dual-cut-line"'), false);
  assert.ok(html.includes('margin: 4mm;'));
  assert.ok(html.includes('border: 3px double #000000;'));
});

test('getPaperFormatCapabilities returns format-specific dimensions, margins, finance heights, and verso row counts', () => {
  const a5 = getPaperFormatCapabilities('A5', 'single');
  const a4 = getPaperFormatCapabilities('A4', 'single');
  const dual = getPaperFormatCapabilities('A4_DUAL', 'all');
  const table = getPaperFormatCapabilities('A5', 'table');

  assert.equal(a5.dimensionsMm, '148×210 mm');
  assert.equal(a5.supportsCutLine, false);
  assert.equal(a5.financeRowHeightPx.compact, 24);
  assert.equal(a4.financeRowHeightPx.expanded, 54);
  assert.equal(a4.versoRows.spacious.priseEnCharge, 7);

  assert.equal(dual.supportsCutLine, true);
  assert.equal(dual.qrSizePx, 26);
  assert.equal(dual.versoRows.compact.priseEnCharge, 5);

  assert.equal(table.orientation, 'landscape');
  assert.equal(table.supportsCardOptions, false);
  assert.equal(table.supportsDuplexOrdering, false);
});

test('generateInventoryCardsHtml includes standalone toolbar only when standaloneToolbar is enabled and hides it in print', () => {
  const withoutToolbar = generateInventoryCardsHtml({
    items: [SAMPLE_ITEM],
    paperFormat: 'A5',
    printSides: 'both',
    printScope: 'single',
    ...SCHOOL_INFO,
  });
  assert.equal(withoutToolbar.includes('class="standalone-print-toolbar no-print"'), false);

  const withToolbar = generateInventoryCardsHtml({
    items: [SAMPLE_ITEM],
    paperFormat: 'A5',
    printSides: 'both',
    printScope: 'single',
    standaloneToolbar: true,
    ...SCHOOL_INFO,
  });
  assert.ok(withToolbar.includes('class="standalone-print-toolbar no-print"'));
  assert.ok(withToolbar.includes('has-standalone-toolbar'));
  assert.ok(withToolbar.includes('بطاقة جرد الوسائل التعليمية (عربي/فرنسي)'));
  assert.ok(withToolbar.includes('onclick="window.print()"'));
  assert.ok(withToolbar.includes('onclick="window.close()"'));
  assert.ok(withToolbar.includes('.standalone-print-toolbar {\n        display: none !important;'));
});

test('generateInventoryCardsHtml applies extended layout, typography, gutter, watermark, and appearance options', () => {
  const html = generateInventoryCardsHtml({
    items: [SAMPLE_ITEM],
    paperFormat: 'A5',
    printSides: 'both',
    printScope: 'single',
    orientation: 'landscape',
    gutterMm: 12,
    fontFamily: 'ManaraDocs',
    customScalePercent: 120,
    lineHeight: 'relaxed',
    tableStriped: true,
    compactRows: true,
    highContrastBorders: true,
    printBackgrounds: false,
    standaloneToolbar: true,
    watermark: 'custom',
    customWatermarkText: '<script>alert(9)</script>أرشيف رسمي',
    headerStyle: 'modern',
    showRepublicHeader: true,
    showMinistry: true,
    showInstitutionDetails: true,
    showLogo: true,
    showDate: true,
    includeStampBox: false,
    includePageFooter: true,
    showPrintDateTime: true,
    customDisclaimer: 'وثيقة معتمدة للجرد المخبري',
    showSignatures: true,
    includeCardSignatures: true,
    showTeacher: true,
    teacherTitle: 'أستاذ العلوم',
    reserveStampSpace: true,
    ...SCHOOL_INFO,
  });

  // Font @font-face & font family + Google Fonts
  assert.ok(html.includes("font-family: 'ManaraDocs'"));
  assert.ok(html.includes('/ManaraDocs_Amatti.ttf'));
  assert.ok(html.includes('fonts.googleapis.com'));
  // Landscape orientation override on A5 -> A5 landscape
  assert.ok(html.includes('size: A5 landscape;'));
  // Binding gutter: front (Recto) on RIGHT, back (Verso) mirrored on LEFT
  assert.ok(html.includes('card-page-front'));
  assert.ok(html.includes('card-page-back'));
  assert.ok(html.includes('calc(4mm + 12mm)'));
  assert.ok(html.includes('padding: 0 12mm 0 0;'));
  assert.ok(html.includes('padding: 0 0 0 12mm;'));
  assert.ok(html.includes('padding: 0 0 0 12mm !important;'));
  // Scale 120% -> baseFontPt (7) * 1.2 = 8.40pt
  assert.ok(html.includes('font-size: 8.40pt;'));
  // Relaxed line height
  assert.ok(html.includes('line-height: 1.45;'));
  // Watermark & XSS escape
  assert.ok(html.includes('class="card-watermark"'));
  assert.equal(html.includes('<script>alert(9)</script>'), false);
  assert.ok(html.includes('&lt;script&gt;alert(9)&lt;/script&gt;أرشيف رسمي'));
  // Republic, ministry, logo, date banner & 3-column institution bar
  assert.ok(html.includes('الجمهورية الجزائرية الديمقراطية الشعبية'));
  assert.ok(html.includes('وزارة التربية الوطنية'));
  assert.ok(html.includes('/ministry-logo.png'));
  assert.ok(html.includes('مخبر العلوم الفيزيائية و العلوم الطبيعية'));
  assert.ok(html.includes('2.6.2'));
  // Stamp box disabled
  assert.equal(html.includes("Cachet de l'établissement"), false);
  // Footer disclaimer & card signatures
  assert.ok(html.includes('وثيقة معتمدة للجرد المخبري'));
  assert.ok(html.includes('أستاذ العلوم'));
  assert.ok(html.includes('card-stamp-circle'));
});

test('table registry renders dynamic signatures, striped rows, compact rows, and custom header options', () => {
  const tableHtml = generateInventoryCardsHtml({
    items: [SAMPLE_ITEM, { ...SAMPLE_ITEM, id: 'eq-2', serialNumber: '2025/099' }],
    paperFormat: 'A4',
    printSides: 'front',
    printScope: 'table',
    orientation: 'portrait',
    gutterMm: 8,
    tableStriped: true,
    compactRows: true,
    highContrastBorders: true,
    showSignatures: true,
    showTeacher: true,
    teacherTitle: 'الأستاذ المؤطر للفيزياء',
    showInspector: true,
    inspectorTitle: 'مفتش التربية الوطنية',
    reserveStampSpace: true,
    customDisclaimer: 'جدول مصادق عليه',
    ...SCHOOL_INFO,
  });

  assert.ok(tableHtml.includes('size: A4 portrait;'));
  assert.ok(tableHtml.includes('table-striped'));
  assert.ok(tableHtml.includes('compact-rows'));
  assert.ok(tableHtml.includes('تعيين الشيء ومواصفاته'));
  assert.ok(tableHtml.includes('الجرد التأسيسي'));
  assert.ok(tableHtml.includes('المراجعة العشرية'));
  assert.ok(tableHtml.includes('الحالة'));
  assert.ok(tableHtml.includes('ملاحظات'));
  assert.ok(tableHtml.includes('الأستاذ المؤطر للفيزياء'));
  assert.ok(tableHtml.includes('مفتش التربية الوطنية'));
  assert.ok(tableHtml.includes('stamp-reserve-oval'));
  assert.ok(tableHtml.includes('جدول مصادق عليه'));
  // Duplex table @page margins (RTL :left = front page right gutter, :right = back page left gutter)
  assert.ok(tableHtml.includes('@page :left'));
  assert.ok(tableHtml.includes('margin-right: calc(8mm + 8mm);'));
  assert.ok(tableHtml.includes('@page :right'));
  assert.ok(tableHtml.includes('margin-left: calc(8mm + 8mm);'));
});

test('A4_DUAL uses flex sizing for equal half-page cards and mirrors duplex gutter between front and back sheets', () => {
  const dualHtml = generateInventoryCardsHtml({
    items: [SAMPLE_ITEM, { ...SAMPLE_ITEM, id: 'eq-2', serialNumber: '2025/099' }],
    paperFormat: 'A4_DUAL',
    printSides: 'both',
    printScope: 'all',
    gutterMm: 10,
    standaloneToolbar: true,
    ...SCHOOL_INFO,
  });

  assert.ok(dualHtml.includes('flex: 1 1 0;'));
  assert.ok(dualHtml.includes('class="dual-page-wrapper dual-page-front"'));
  assert.ok(dualHtml.includes('class="dual-page-wrapper dual-page-back"'));
  assert.ok(dualHtml.includes('padding: 0 10mm 0 0;'));
  assert.ok(dualHtml.includes('padding: 0 0 0 10mm;'));
  assert.ok(dualHtml.includes('class="has-standalone-toolbar"') || dualHtml.includes('has-standalone-toolbar'));
});

test('resolveInventoryCardDesignations and التعيين / DÉSIGNATION render both Arabic and uppercase French designations across A5/A4/A4_DUAL', () => {
  const arOnly = resolveInventoryCardDesignations({
    id: 'ar-1',
    serialNumber: '2026/011',
    name: 'راسم الاهتزاز المهبطي',
  });
  assert.equal(arOnly.isBlank, false);
  assert.equal(arOnly.ar, 'راسم الاهتزاز المهبطي');
  assert.equal(arOnly.fr, 'OSCILLOSCOPE BI-COURBE DE LABORATOIRE');

  const frOnly = resolveInventoryCardDesignations({
    id: 'fr-1',
    serialNumber: '2026/012',
    name: 'Oscilloscope',
  });
  assert.equal(frOnly.isBlank, false);
  assert.equal(frOnly.ar, 'راسم الاهتزاز المهبطي ثنائي المسار');
  assert.equal(frOnly.fr, 'OSCILLOSCOPE BI-COURBE DE LABORATOIRE');

  const typedFallback = resolveInventoryCardDesignations({
    id: 'opt-1',
    serialNumber: '2026/013',
    name: 'مطياف ضوئي تعليمي',
    type: 'optics',
  });
  assert.equal(typedFallback.ar, 'مطياف ضوئي تعليمي');
  assert.equal(typedFallback.fr, 'APPAREIL ET MATÉRIEL D’OPTIQUE');

  const overridden = resolveInventoryCardDesignations({
    id: 'ovr-1',
    serialNumber: '2026/014',
    name: 'جهاز خاص',
    designationAr: 'مطياف الكتلة التعليمي',
    designationFr: 'spectromètre de masse didactique',
  });
  assert.equal(overridden.ar, 'مطياف الكتلة التعليمي');
  assert.equal(overridden.fr, 'SPECTROMÈTRE DE MASSE DIDACTIQUE');

  const blank = resolveInventoryCardDesignations({
    id: 'blank-1',
    serialNumber: '',
    name: '',
  });
  assert.equal(blank.isBlank, true);

  const arOnlyHtml = generateInventoryCardsHtml({
    items: [
      {
        ...SAMPLE_ITEM,
        name: 'راسم الاهتزاز المهبطي',
      },
    ],
    paperFormat: 'A4_DUAL',
    printSides: 'front',
    printScope: 'single',
    ...SCHOOL_INFO,
  });
  assert.ok(arOnlyHtml.includes('التسمية حسب سجل الجرد العام (تعيين الشيء):'));
  assert.ok(arOnlyHtml.includes('التسمية المعتمدة (عربي):'));
  assert.ok(arOnlyHtml.includes('التسمية بالفرنسية:'));
  assert.ok(arOnlyHtml.includes('<div class="bd-designation-registry" dir="auto">راسم الاهتزاز المهبطي</div>'));
  assert.ok(arOnlyHtml.includes('<div class="bd-designation-ar" dir="rtl">راسم الاهتزاز المهبطي</div>'));
  assert.ok(arOnlyHtml.includes('<div class="bd-designation-fr" dir="ltr">OSCILLOSCOPE BI-COURBE DE LABORATOIRE</div>'));

  // Distinct raw registry name vs smart approved Arabic name & 1963 C/A/B/D Fichier + Section rendering
  const splitNamesHtml = generateInventoryCardsHtml({
    items: [
      {
        ...SAMPLE_ITEM,
        id: 'c1-split',
        serialNumber: 'C1-015',
        name: 'أوسيلوسكوب مخبري قديم',
        registryName: 'أوسيلوسكوب مخبري قديم',
        smartNameAr: 'راسم الاهتزاز المهبطي الرقمي',
        fichier: '',
        section: '',
      },
      {
        ...SAMPLE_ITEM,
        id: 'b-lib',
        serialNumber: 'B-008',
        name: 'قاموس الكيمياء',
        fichier: 'B',
        section: '',
      },
    ],
    paperFormat: 'A5',
    printSides: 'front',
    printScope: 'all',
    ...SCHOOL_INFO,
  });
  assert.ok(splitNamesHtml.includes('<div class="bd-designation-registry" dir="auto">أوسيلوسكوب مخبري قديم</div>'));
  assert.ok(splitNamesHtml.includes('<div class="bd-designation-ar" dir="rtl">راسم الاهتزاز المهبطي الرقمي</div>'));
  assert.ok(splitNamesHtml.includes('الفئة (جـ) — الوسائل التعليمية'));
  assert.ok(splitNamesHtml.includes('الأقسام C1 إلى C11+'));
  assert.ok(splitNamesHtml.includes('C1 — الفيزياء والكهرباء والإلكترونيك'));
  assert.ok(splitNamesHtml.includes('الفئة (ب) — المكتبة'));
  assert.ok(splitNamesHtml.includes('سلسلة وحيدة (بدون فروع)'));

  const blankHtml = generateInventoryCardsHtml({
    items: [
      {
        ...SAMPLE_ITEM,
        serialNumber: '',
        name: '',
      },
    ],
    paperFormat: 'A5',
    printSides: 'front',
    printScope: 'single',
    ...SCHOOL_INFO,
  });
  assert.equal(blankHtml.includes('class="bd-designation-ar"'), false);
  assert.equal(blankHtml.includes('class="bd-designation-fr"'), false);
  assert.ok(blankHtml.includes('class="bd-desig-blank-row"'));
  assert.ok(blankHtml.includes('التسمية حسب سجل الجرد العام (تعيين الشيء):'));
  assert.ok(blankHtml.includes('التسمية المعتمدة (عربي):'));
  assert.ok(blankHtml.includes('التسمية بالفرنسية:'));
});


