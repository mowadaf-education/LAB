import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DIRECTORATE_LEGAL_BASIS,
  DIRECTORATE_ORGANIZATION_MODELS,
  DIRECTORATE_TASKS,
  WILAYA_DIRECTORATES,
  filterDirectorateTasks,
  filterOrganizationModels,
  filterWilayaDirectorates,
  findOrganizationModelByWilaya,
  getDirectoratesSummary,
} from './educationDirectoratesData.ts';
import { EDUCATION_DIRECTORATES_MAP_PATHS } from './educationDirectoratesMapPaths.ts';

test('contains all 58 official Algerian wilaya directorates in exact 01-58 order', () => {
  assert.equal(WILAYA_DIRECTORATES.length, 58);
  const codes = WILAYA_DIRECTORATES.map((w) => w.code);
  const uniqueCodes = new Set(codes);
  assert.equal(uniqueCodes.size, 58);
  assert.equal(codes[0], '01');
  assert.equal(codes[57], '58');
});

test('SVG map paths match every single wilaya 1:1 with all 37 ministry markers preserved', () => {
  assert.equal(EDUCATION_DIRECTORATES_MAP_PATHS.length, 58);
  const mapCodes = new Set(EDUCATION_DIRECTORATES_MAP_PATHS.map((g) => g.code));
  for (const w of WILAYA_DIRECTORATES) {
    assert.ok(mapCodes.has(w.code), `Missing SVG geometry for wilaya ${w.code} (${w.nameAr})`);
  }
  const pinsCount = EDUCATION_DIRECTORATES_MAP_PATHS.filter((g) => g.pin !== null).length;
  assert.equal(pinsCount, 37);
});

test('includes verified Batna contact card from Ministry SVG and does not fabricate unverified contacts', () => {
  const batna = WILAYA_DIRECTORATES.find((w) => w.code === '05');
  assert.ok(batna?.contact);
  assert.equal(batna.contact.phone, '033253696');
  assert.equal(batna.contact.email, 'debatna@education.gov.dz');
  assert.equal(batna.contact.websiteLabel, 'debatna.education.dz');

  const unverifiedWithContact = WILAYA_DIRECTORATES.filter(
    (w) => w.code !== '05' && w.contact !== undefined
  );
  assert.equal(unverifiedWithContact.length, 0);
});

test('includes all 13 verbatim duties from Executive Decree 90-174', () => {
  assert.equal(
    DIRECTORATE_LEGAL_BASIS.tasksPreamble,
    'بناء على المرسوم التنفيذي رقم : 90-174 المؤرخ في : 09 يوليو سنة 1990 الذي يحدد كيفيات تنظيم مصالح التربية على مستوى الولاية و سيرها،'
  );
  assert.equal(
    DIRECTORATE_LEGAL_BASIS.tasksAuthorityHeading,
    'تتولى مديرية التربية الموضوعة تحت سلطة وزير التربية :'
  );

  assert.equal(DIRECTORATE_TASKS.length, 13);
  assert.deepEqual(
    DIRECTORATE_TASKS.map((t) => t.number),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]
  );
  assert.deepEqual(
    DIRECTORATE_TASKS.map((t) => t.description),
    [
      'تنشيط مجموع النشاطات التربوية في مجال التعليم الأساسي و الثانوي تنسيقها و متابعتها.',
      'السهر على السير الحسن للمؤسسات التربوية.',
      'إعداد الخريطة المدرسية لمختلف مراحل التعليم بالاتصال مع المصالح و الهيئات المعنية.',
      'جمع الإحصاءات المدرسية معالجتها، تحليلها و القيام بالتحقيقات في هذا المجال.',
      'السهر على احترام المقاييس التربوية في مجال البناءات و التجهيزات المدرسية و التربوية.',
      'السهر على تنظيم المؤسسات التربوية ومراقبتها إدارياً و تربوياً.',
      'السهر على تطبيق البرامج و المواقيت الرسمية و التنظيم المدرسي.',
      'تسيير شؤون الموظفين التربويين و الإداريين و التقنيين و الأعوان في المؤسسات.',
      'تنظيم عمليات التوجيه و التقييم المدرسي.',
      'القيام بعملية تكوين الموظفين وتحسين مستواهم.',
      'تنظيم نشاط أسلاك التفتيش.',
      'ترقية الأنشطة التربوية، الثقافية و الرياضية في المؤسسات المدرسية.',
      'السهر على احترام مقاييس حفظ الصحة و الأمن في المؤسسات التعليمية.',
    ]
  );

  const summary = getDirectoratesSummary();
  assert.equal(summary.totalWilayas, 58);
  assert.equal(summary.totalTasks, 13);
  assert.equal(summary.totalModels, 5);
});

test('contains all 5 verbatim organizational models with exact wilaya & service counts', () => {
  assert.equal(DIRECTORATE_ORGANIZATION_MODELS.length, 5);
  assert.deepEqual(
    DIRECTORATE_ORGANIZATION_MODELS.map((m) => m.wilayas.length),
    [13, 7, 11, 18, 8]
  );
  assert.deepEqual(
    DIRECTORATE_ORGANIZATION_MODELS.map((m) => m.services.length),
    [4, 4, 5, 6, 7]
  );

  // Verify unique 57 provincial wilayas (excluding 16 Algiers) across all 5 models
  const allModelCodes = DIRECTORATE_ORGANIZATION_MODELS.flatMap((m) => m.wilayas.map((w) => w.code));
  assert.equal(new Set(allModelCodes).size, 57);
  assert.equal(allModelCodes.includes('16'), false);

  // Verify model resolution including spelling variations
  assert.equal(findOrganizationModelByWilaya('53')?.id, 'model-1');
  assert.equal(findOrganizationModelByWilaya('عين صالح')?.id, 'model-1');
  assert.equal(findOrganizationModelByWilaya('تقرت')?.id, 'model-2');
  assert.equal(findOrganizationModelByWilaya('عين تموشنت')?.id, 'model-3');
  assert.equal(findOrganizationModelByWilaya('غليزان')?.id, 'model-4');
  assert.equal(findOrganizationModelByWilaya('05')?.id, 'model-5');
  assert.equal(findOrganizationModelByWilaya('16'), null);

  const filteringModels = filterOrganizationModels(DIRECTORATE_ORGANIZATION_MODELS, 'الوثائق');
  assert.deepEqual(
    filteringModels.map((m) => m.id),
    ['model-4', 'model-5']
  );
});

test('filters wilayas and tasks by Arabic normalized text, code, and region', () => {
  const batnaByShortCode = filterWilayaDirectorates(WILAYA_DIRECTORATES, {
    searchQuery: '5',
  });
  assert.ok(batnaByShortCode.some((w) => w.code === '05'));

  const algiersByNormalizedAlef = filterWilayaDirectorates(WILAYA_DIRECTORATES, {
    searchQuery: 'الجزاير',
  });
  assert.equal(algiersByNormalizedAlef.length, 1);
  assert.equal(algiersByNormalizedAlef[0].code, '16');

  const eastOnly = filterWilayaDirectorates(WILAYA_DIRECTORATES, {
    region: 'الشرق',
  });
  assert.ok(eastOnly.length > 0);
  assert.ok(eastOnly.every((w) => w.region === 'الشرق'));

  const healthTasks = filterDirectorateTasks(DIRECTORATE_TASKS, 'الصحه');
  assert.equal(healthTasks.length, 1);
  assert.equal(healthTasks[0].number, 13);
});
