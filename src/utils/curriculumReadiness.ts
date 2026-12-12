import { CURRICULUM_DB, type CurriculumDatabase } from '../data/curriculumData';
import { LAB_EXPERIMENT_PRESETS, type ExperimentPreset } from '../data/labExperimentPresets';

export type CurriculumItemCategory = 'chemical' | 'glassware' | 'equipment';

export interface CurriculumRequirementRule {
  key: string;
  labelAr: string;
  category: CurriculumItemCategory;
  unit: string;
  defaultQty: number;
  aliases: string[];
}

export interface ChemicalInventoryInput {
  id: string;
  name?: string;
  nameAr?: string;
  nameEn?: string;
  formula?: string;
  quantity?: number;
  unit?: string;
  expiryDate?: string;
}

export interface EquipmentInventoryInput {
  id: string;
  name?: string;
  status?: string;
  quantity?: number;
  availableQuantity?: number;
  totalQuantity?: number;
}

export interface GlasswareInventoryInput {
  id: string;
  nameAr?: string;
  designationFr?: string;
  type?: string;
  quantity?: number;
  status?: string;
  unit?: string;
}

export interface LessonReadinessResult {
  level: string;
  branch: string;
  subject: string;
  domain: string;
  unit: string;
  lesson: string;
  requiredItems: CurriculumRequirementRule[];
  missingItems: Array<{ rule: CurriculumRequirementRule; reason: string }>;
  readinessPercent: number;
}

export interface LevelReadinessSummary {
  level: string;
  lessonCount: number;
  evaluatedRequirements: number;
  satisfiedRequirements: number;
  readinessPercent: number;
  missingCount: number;
}

export interface PresetReadinessSummary {
  preset: ExperimentPreset;
  requiredItems: CurriculumRequirementRule[];
  missingItems: Array<{ rule: CurriculumRequirementRule; reason: string }>;
  readinessPercent: number;
}

export interface MissingCurriculumSupply {
  id: string;
  key: string;
  name: string;
  category: CurriculumItemCategory;
  unit: string;
  suggestedQty: number;
  reason: string;
  impactedLessons: string[];
  impactedLevels: string[];
}

export interface CurriculumReadinessForecast {
  overallReadinessPercent: number;
  curriculumReadinessPercent: number;
  presetsReadinessPercent: number;
  totalLessons: number;
  readyLessons: number;
  totalPresets: number;
  readyPresets: number;
  byLevel: LevelReadinessSummary[];
  lessonResults: LessonReadinessResult[];
  presetResults: PresetReadinessSummary[];
  missingSupplies: MissingCurriculumSupply[];
}

export const CURRICULUM_REQUIREMENT_RULES: CurriculumRequirementRule[] = [
  {
    key: 'chem_hcl',
    labelAr: 'حمض كلور الماء (HCl)',
    category: 'chemical',
    unit: 'لتر',
    defaultQty: 2,
    aliases: ['hcl', 'حمض كلور', 'كلور الماء', 'الكلور الماء', 'acide chlorhydrique', 'hydrochloric'],
  },
  {
    key: 'chem_naoh',
    labelAr: 'هيدروكسيد الصوديوم (NaOH / الصود)',
    category: 'chemical',
    unit: 'لتر',
    defaultQty: 2,
    aliases: ['naoh', 'هيدروكسيد الصوديوم', 'الصود', 'soude', 'sodium hydroxide'],
  },
  {
    key: 'chem_zncl2',
    labelAr: 'محلول كلور الزنك (ZnCl2)',
    category: 'chemical',
    unit: 'لتر',
    defaultQty: 1,
    aliases: ['zncl2', 'كلور الزنك', 'chlorure de zinc', 'zinc chloride'],
  },
  {
    key: 'chem_kmno4',
    labelAr: 'برمنغنات البوتاسيوم (KMnO4)',
    category: 'chemical',
    unit: 'غ',
    defaultQty: 250,
    aliases: ['kmno4', 'برمنغنات البوتاسيوم', 'permanganate'],
  },
  {
    key: 'chem_na2c2o4',
    labelAr: 'أوكسالات الصوديوم (Na2C2O4)',
    category: 'chemical',
    unit: 'غ',
    defaultQty: 250,
    aliases: ['na2c2o4', 'اوكسالات الصوديوم', 'oxalate'],
  },
  {
    key: 'chem_koh',
    labelAr: 'هيدروكسيد البوتاسيوم (KOH)',
    category: 'chemical',
    unit: 'غ',
    defaultQty: 500,
    aliases: ['koh', 'هيدروكسيد البوتاسيوم', 'potassium hydroxide', 'البوتاس'],
  },
  {
    key: 'chem_bbt',
    labelAr: 'أزرق البروموتيمول (BBT / كاشف ملون)',
    category: 'chemical',
    unit: 'مل',
    defaultQty: 250,
    aliases: ['bbt', 'البروموتيمول', 'بروموتيمول', 'كاشف ملون', 'كواشف ملونة', 'bromothymol'],
  },
  {
    key: 'chem_iodine',
    labelAr: 'ماء اليود (Lugol)',
    category: 'chemical',
    unit: 'مل',
    defaultQty: 250,
    aliases: ['ماء اليود', 'اليود', 'lugol', 'iode', 'iodine'],
  },
  {
    key: 'chem_fehling',
    labelAr: 'محلول فهلينغ (A + B)',
    category: 'chemical',
    unit: 'مل',
    defaultQty: 500,
    aliases: ['فهلينغ', 'fehling'],
  },
  {
    key: 'chem_hno3',
    labelAr: 'حمض الآزوت (HNO3)',
    category: 'chemical',
    unit: 'لتر',
    defaultQty: 1,
    aliases: ['hno3', 'حمض الازوت', 'حمض النيتريك', 'acide nitrique'],
  },
  {
    key: 'chem_methylene_blue',
    labelAr: 'أزرق الميثيلين (ملون مجهري)',
    category: 'chemical',
    unit: 'مل',
    defaultQty: 250,
    aliases: ['ازرق الميثيلين', 'ميثيلين', 'bleu de methylene', 'methylene blue'],
  },
  {
    key: 'chem_nahco3',
    labelAr: 'بيكربونات الصوديوم (NaHCO3)',
    category: 'chemical',
    unit: 'غ',
    defaultQty: 500,
    aliases: ['nahco3', 'بيكربونات الصوديوم', 'bicarbonate'],
  },
  {
    key: 'chem_limewater',
    labelAr: 'ماء الجير (هيدروكسيد الكالسيوم)',
    category: 'chemical',
    unit: 'لتر',
    defaultQty: 1,
    aliases: ['ماء الجير', 'ca(oh)2', 'eau de chaux'],
  },
  {
    key: 'chem_iron',
    labelAr: 'برادة الحديد (Fe)',
    category: 'chemical',
    unit: 'غ',
    defaultQty: 500,
    aliases: ['برادة حديد', 'برادة الحديد', 'معدن الحديد', 'limaille de fer'],
  },
  {
    key: 'glass_beaker',
    labelAr: 'بيشر زجاجي (Bécher)',
    category: 'glassware',
    unit: 'قطعة',
    defaultQty: 10,
    aliases: ['بيشر', 'becher', 'bécher', 'beaker'],
  },
  {
    key: 'glass_burette',
    labelAr: 'سحاحة مدرجة (Burette)',
    category: 'glassware',
    unit: 'قطعة',
    defaultQty: 6,
    aliases: ['سحاحة', 'معايرة', 'burette'],
  },
  {
    key: 'glass_pipette',
    labelAr: 'ماصة عيارية ومدرجة (Pipette)',
    category: 'glassware',
    unit: 'قطعة',
    defaultQty: 10,
    aliases: ['ماصة', 'pipette'],
  },
  {
    key: 'glass_cylinder',
    labelAr: 'مخبار مدرج (Éprouvette)',
    category: 'glassware',
    unit: 'قطعة',
    defaultQty: 8,
    aliases: ['مخبار', 'eprouvette', 'éprouvette'],
  },
  {
    key: 'glass_test_tube',
    labelAr: 'أنابيب اختبار وحامل (Tubes à essai)',
    category: 'glassware',
    unit: 'علبة',
    defaultQty: 2,
    aliases: ['انبوب اختبار', 'انبوبا اختبار', 'انابيب اختبار', 'tube a essai'],
  },
  {
    key: 'glass_erlenmeyer',
    labelAr: 'دورق إرلنماير (Erlenmeyer)',
    category: 'glassware',
    unit: 'قطعة',
    defaultQty: 6,
    aliases: ['ارلنماير', 'دورق', 'erlenmeyer'],
  },
  {
    key: 'glass_funnel',
    labelAr: 'قمع زجاجي (Entonnoir)',
    category: 'glassware',
    unit: 'قطعة',
    defaultQty: 6,
    aliases: ['قمع', 'entonnoir'],
  },
  {
    key: 'glass_slides',
    labelAr: 'شرائح وسواتر مجهرية (Lames et lamelles)',
    category: 'glassware',
    unit: 'علبة',
    defaultQty: 5,
    aliases: ['شرائح', 'شريحة', 'سواتر', 'مجهرية', 'lame'],
  },
  {
    key: 'equip_microscope',
    labelAr: 'مجهر ضوئي',
    category: 'equipment',
    unit: 'جهاز',
    defaultQty: 4,
    aliases: ['مجهر', 'مجهرية', 'microscope'],
  },
  {
    key: 'equip_voltmeter',
    labelAr: 'فولطمتر رقمي / متعدد القياسات',
    category: 'equipment',
    unit: 'جهاز',
    defaultQty: 4,
    aliases: ['فولطمتر', 'القياسات', 'قانون اوم', 'التيار', 'الدارة', 'voltmetre', 'multimetre'],
  },
  {
    key: 'equip_ammeter',
    labelAr: 'أمبيرمتر رقمي',
    category: 'equipment',
    unit: 'جهاز',
    defaultQty: 4,
    aliases: ['امبيرمتر', 'قانون اوم', 'شدة التيار', 'amperemetre'],
  },
  {
    key: 'equip_generator',
    labelAr: 'مولد تيار كهربائي مستمر 6V-12V',
    category: 'equipment',
    unit: 'جهاز',
    defaultQty: 4,
    aliases: ['مولد', 'التغذية', 'تقويم', 'التحليل الكهربائي', 'قانون اوم', 'generateur', 'alimentation'],
  },
  {
    key: 'equip_resistor',
    labelAr: 'ناقل أومي / علبة مقاومات',
    category: 'equipment',
    unit: 'قطعة',
    defaultQty: 6,
    aliases: ['ناقل اومي', 'مقاومة', 'قانون اوم', 'resistor'],
  },
  {
    key: 'equip_oscilloscope',
    labelAr: 'راسم الاهتزاز المهبطي',
    category: 'equipment',
    unit: 'جهاز',
    defaultQty: 2,
    aliases: ['راسم الاهتزاز', 'oscilloscope'],
  },
  {
    key: 'equip_lens',
    labelAr: 'عدسات مقربة ومبعدة ومنبع ضوئي',
    category: 'equipment',
    unit: 'طقم',
    defaultQty: 4,
    aliases: ['عدسة', 'عدسات', 'موشور', 'انكسار الضوء', 'الضوء', 'منبع ضوئي', 'lentille', 'prisme'],
  },
  {
    key: 'equip_dynamometer',
    labelAr: 'ربيعة (دينامومتر)',
    category: 'equipment',
    unit: 'قطعة',
    defaultQty: 6,
    aliases: ['ربيعة', 'دينامومتر', 'دافعة ارخميدس', 'dynamometre'],
  },
  {
    key: 'equip_balance',
    labelAr: 'ميزان إلكتروني حساس',
    category: 'equipment',
    unit: 'جهاز',
    defaultQty: 2,
    aliases: ['ميزان', 'كتلة لتر', 'balance'],
  },
  {
    key: 'equip_exao',
    labelAr: 'واجهة ولواقط التجريب المدعم بالحاسوب (ExAO)',
    category: 'equipment',
    unit: 'طقم',
    defaultQty: 1,
    aliases: ['exao', 'التجريب المدعم بالحاسوب', 'لاقط', 'مفاعل حيوي', 'قياس الناقلية'],
  },
  {
    key: 'equip_calorimeter',
    labelAr: 'مسعر حراري',
    category: 'equipment',
    unit: 'جهاز',
    defaultQty: 2,
    aliases: ['مسعر', 'كمية الحرارة', 'الحرارة المولية', 'calorimetre'],
  },
  {
    key: 'equip_syringe',
    labelAr: 'محقنة مدرجة لدراسة الانضغاط',
    category: 'equipment',
    unit: 'قطعة',
    defaultQty: 8,
    aliases: ['محقنة', 'انضغاط', 'seringue'],
  },
  {
    key: 'equip_voltameter',
    labelAr: 'وعاء فولطا ومساري غرافيت',
    category: 'equipment',
    unit: 'طقم',
    defaultQty: 3,
    aliases: ['وعاء فولطا', 'مسريان', 'الغرافيت', 'voltametre'],
  },
  {
    key: 'equip_electroscope',
    labelAr: 'كشاف كهربائي وقضبان التكهرب',
    category: 'equipment',
    unit: 'طقم',
    defaultQty: 4,
    aliases: ['كشاف كهربائي', 'ايبونيت', 'التكهرب', 'electroscope'],
  },
  {
    key: 'equip_burner',
    labelAr: 'موقد بنزن / مسخن مخبري',
    category: 'equipment',
    unit: 'جهاز',
    defaultQty: 4,
    aliases: ['موقد بنزن', 'بالتسخين', 'موقد', 'bunsen'],
  },
  {
    key: 'equip_agitator',
    labelAr: 'مخلاط مغناطيسي',
    category: 'equipment',
    unit: 'جهاز',
    defaultQty: 3,
    aliases: ['مخلاط', 'agitateur'],
  },
  {
    key: 'equip_dissection',
    labelAr: 'حوض وطقم أدوات التشريح',
    category: 'equipment',
    unit: 'طقم',
    defaultQty: 4,
    aliases: ['تشريح', 'مقص تشريح', 'مشرط', 'مسبار', 'dissection'],
  },
  {
    key: 'equip_pc_cad',
    labelAr: 'حاسوب المخبر وبرمجيات المحاكاة / CAD',
    category: 'equipment',
    unit: 'جهاز',
    defaultQty: 2,
    aliases: ['حاسوب', 'برمجيات', 'dao', 'cao', 'phet', 'داتاشو', 'المحاكاة'],
  },
];

export function normalizeArabicSearchText(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '') // strip harakat & tatweel
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractRulesForText(text: string): CurriculumRequirementRule[] {
  const normalized = normalizeArabicSearchText(text);
  if (!normalized) return [];

  const matched: CurriculumRequirementRule[] = [];
  for (const rule of CURRICULUM_REQUIREMENT_RULES) {
    if (rule.aliases.some((alias) => normalized.includes(normalizeArabicSearchText(alias)))) {
      matched.push(rule);
    }
  }
  return matched;
}

function checkRuleAvailability(
  rule: CurriculumRequirementRule,
  chemicals: ChemicalInventoryInput[],
  equipment: EquipmentInventoryInput[],
  glassware: GlasswareInventoryInput[],
  todayIso: string
): { satisfied: boolean; reason: string } {
  const aliasMatches = (candidateText: string) => {
    const norm = normalizeArabicSearchText(candidateText);
    if (!norm) return false;
    return rule.aliases.some((alias) => norm.includes(normalizeArabicSearchText(alias)));
  };

  if (rule.category === 'chemical') {
    const matches = chemicals.filter((c) =>
      aliasMatches([c.nameAr, c.nameEn, c.name, c.formula].filter(Boolean).join(' '))
    );
    if (matches.length === 0) {
      return { satisfied: false, reason: 'غير متوفر في مخزن الكواشف' };
    }
    const usable = matches.find(
      (c) =>
        Number(c.quantity ?? 0) > 0 &&
        !(c.expiryDate && c.expiryDate < todayIso)
    );
    if (usable) return { satisfied: true, reason: 'متوفر' };

    const allExpired = matches.every((c) => Boolean(c.expiryDate && c.expiryDate < todayIso));
    return {
      satisfied: false,
      reason: allExpired ? 'الرصيد منتهي الصلاحية' : 'نفاد الكمية من المخزون (0)',
    };
  }

  if (rule.category === 'glassware') {
    const matches = glassware.filter((g) =>
      aliasMatches([g.nameAr, g.designationFr, g.type].filter(Boolean).join(' '))
    );
    if (matches.length === 0) {
      // Fallback: sometimes glassware appears under equipment
      const equipFallback = equipment.find(
        (e) =>
          aliasMatches(e.name || '') &&
          !['broken', 'missing', 'maintenance'].includes(e.status || '') &&
          Number(e.availableQuantity ?? e.totalQuantity ?? e.quantity ?? 1) > 0
      );
      if (equipFallback) return { satisfied: true, reason: 'متوفر في الجرد' };
      return { satisfied: false, reason: 'غير مسجل في مخزن الزجاجيات' };
    }
    const usable = matches.find(
      (g) => (!g.status || g.status === 'جيدة') && Number(g.quantity ?? 0) > 0
    );
    if (usable) return { satisfied: true, reason: 'متوفر بحالة جيدة' };
    return { satisfied: false, reason: 'زجاجيات مكسورة أو برصيد منعدم' };
  }

  // equipment
  const matches = equipment.filter((e) => aliasMatches(e.name || ''));
  if (matches.length === 0) {
    // Check glassware in case a small tool was filed there
    const glassFallback = glassware.find(
      (g) =>
        aliasMatches([g.nameAr, g.designationFr].filter(Boolean).join(' ')) &&
        (!g.status || g.status === 'جيدة') &&
        Number(g.quantity ?? 0) > 0
    );
    if (glassFallback) return { satisfied: true, reason: 'متوفر' };
    return { satisfied: false, reason: 'الجهاز غير مسجل في سجل العتاد' };
  }

  const usable = matches.find(
    (e) =>
      !['broken', 'missing', 'maintenance'].includes(e.status || '') &&
      Number(e.availableQuantity ?? e.totalQuantity ?? e.quantity ?? 1) > 0
  );
  if (usable) return { satisfied: true, reason: 'جاهز للاستعمال' };
  return { satisfied: false, reason: 'معطل، مفقود، أو قيد الصيانة' };
}

export function evaluateCurriculumReadiness(options: {
  chemicals?: ChemicalInventoryInput[];
  equipment?: EquipmentInventoryInput[];
  glassware?: GlasswareInventoryInput[];
  curriculumDb?: CurriculumDatabase;
  presets?: ExperimentPreset[];
  todayIso?: string;
}): CurriculumReadinessForecast {
  const chemicals = options.chemicals || [];
  const equipment = options.equipment || [];
  const glassware = options.glassware || [];
  const db = options.curriculumDb || CURRICULUM_DB;
  const presets = options.presets || LAB_EXPERIMENT_PRESETS;
  const todayIso = options.todayIso || new Date().toISOString().split('T')[0];

  const missingMap = new Map<
    string,
    {
      rule: CurriculumRequirementRule;
      reason: string;
      lessons: Set<string>;
      levels: Set<string>;
    }
  >();

  const recordMissing = (
    rule: CurriculumRequirementRule,
    reason: string,
    lessonLabel: string,
    levelLabel: string
  ) => {
    const existing = missingMap.get(rule.key);
    if (existing) {
      existing.lessons.add(lessonLabel);
      existing.levels.add(levelLabel);
      return;
    }
    missingMap.set(rule.key, {
      rule,
      reason,
      lessons: new Set([lessonLabel]),
      levels: new Set([levelLabel]),
    });
  };

  const lessonResults: LessonReadinessResult[] = [];
  const byLevel: LevelReadinessSummary[] = [];

  for (const [level, branches] of Object.entries(db)) {
    let levelLessonCount = 0;
    let levelEvaluatedReqs = 0;
    let levelSatisfiedReqs = 0;
    const levelMissingKeys = new Set<string>();

    for (const [branch, subjects] of Object.entries(branches)) {
      for (const [subject, subjectData] of Object.entries(subjects)) {
        for (const domain of subjectData.domains) {
          for (const unit of domain.units) {
            for (const lesson of unit.lessons) {
              levelLessonCount += 1;
              const combinedText = `${subject} ${domain.title} ${unit.title} ${lesson}`;
              const requiredItems = extractRulesForText(combinedText);
              const missingItems: LessonReadinessResult['missingItems'] = [];

              if (requiredItems.length > 0) {
                for (const rule of requiredItems) {
                  levelEvaluatedReqs += 1;
                  const check = checkRuleAvailability(rule, chemicals, equipment, glassware, todayIso);
                  if (check.satisfied) {
                    levelSatisfiedReqs += 1;
                  } else {
                    missingItems.push({ rule, reason: check.reason });
                    levelMissingKeys.add(rule.key);
                    recordMissing(rule, check.reason, lesson, level);
                  }
                }
              }

              const readinessPercent =
                requiredItems.length === 0
                  ? 100
                  : Math.round(((requiredItems.length - missingItems.length) / requiredItems.length) * 100);

              lessonResults.push({
                level,
                branch,
                subject,
                domain: domain.title,
                unit: unit.title,
                lesson,
                requiredItems,
                missingItems,
                readinessPercent,
              });
            }
          }
        }
      }
    }

    byLevel.push({
      level,
      lessonCount: levelLessonCount,
      evaluatedRequirements: levelEvaluatedReqs,
      satisfiedRequirements: levelSatisfiedReqs,
      readinessPercent:
        levelEvaluatedReqs === 0 ? 100 : Math.round((levelSatisfiedReqs / levelEvaluatedReqs) * 100),
      missingCount: levelMissingKeys.size,
    });
  }

  let totalPresetReqs = 0;
  let satisfiedPresetReqs = 0;
  const presetResults: PresetReadinessSummary[] = presets.map((preset) => {
    const requiredItems = extractRulesForText(`${preset.title} ${preset.equipment} ${preset.notes}`);
    const missingItems: PresetReadinessSummary['missingItems'] = [];

    for (const rule of requiredItems) {
      totalPresetReqs += 1;
      const check = checkRuleAvailability(rule, chemicals, equipment, glassware, todayIso);
      if (check.satisfied) {
        satisfiedPresetReqs += 1;
      } else {
        missingItems.push({ rule, reason: check.reason });
        recordMissing(rule, check.reason, preset.title, preset.level);
      }
    }

    const readinessPercent =
      requiredItems.length === 0
        ? 100
        : Math.round(((requiredItems.length - missingItems.length) / requiredItems.length) * 100);

    return {
      preset,
      requiredItems,
      missingItems,
      readinessPercent,
    };
  });

  const totalCurriculumReqs = byLevel.reduce((sum, l) => sum + l.evaluatedRequirements, 0);
  const totalCurriculumSatisfied = byLevel.reduce((sum, l) => sum + l.satisfiedRequirements, 0);
  const curriculumReadinessPercent =
    totalCurriculumReqs === 0 ? 100 : Math.round((totalCurriculumSatisfied / totalCurriculumReqs) * 100);
  const presetsReadinessPercent =
    totalPresetReqs === 0 ? 100 : Math.round((satisfiedPresetReqs / totalPresetReqs) * 100);

  const combinedTotal = totalCurriculumReqs + totalPresetReqs;
  const combinedSatisfied = totalCurriculumSatisfied + satisfiedPresetReqs;
  const overallReadinessPercent =
    combinedTotal === 0 ? 100 : Math.round((combinedSatisfied / combinedTotal) * 100);

  const missingSupplies: MissingCurriculumSupply[] = Array.from(missingMap.values())
    .map((entry) => ({
      id: `curr-${entry.rule.key}`,
      key: entry.rule.key,
      name: entry.rule.labelAr,
      category: entry.rule.category,
      unit: entry.rule.unit,
      suggestedQty: entry.rule.defaultQty,
      reason: entry.reason,
      impactedLessons: Array.from(entry.lessons),
      impactedLevels: Array.from(entry.levels),
    }))
    .sort((a, b) => b.impactedLessons.length - a.impactedLessons.length);

  return {
    overallReadinessPercent,
    curriculumReadinessPercent,
    presetsReadinessPercent,
    totalLessons: lessonResults.length,
    readyLessons: lessonResults.filter((l) => l.missingItems.length === 0).length,
    totalPresets: presetResults.length,
    readyPresets: presetResults.filter((p) => p.missingItems.length === 0).length,
    byLevel,
    lessonResults,
    presetResults,
    missingSupplies,
  };
}
