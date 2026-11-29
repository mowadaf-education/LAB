import type { StorageAnalysisResult } from '../services/geminiService';

import { resolveActiveLabRank } from '../lib/utils';

export type ChemicalFamily =
  | 'acid'
  | 'base'
  | 'oxidizer'
  | 'flammable'
  | 'water_reactive'
  | 'toxic'
  | 'neutral_salt'
  | 'indicator';

export interface ClassifiedChemical {
  id: string;
  name: string;
  formula: string;
  shelf: string;
  family: ChemicalFamily;
  familyLabelAr: string;
  recommendedZoneColor: 'white' | 'blue' | 'yellow' | 'red' | 'green' | 'orange';
  recommendedShelf: string;
}

export interface ShelfMoveRecommendation {
  chemicalId: string;
  chemicalName: string;
  currentShelf: string;
  recommendedShelf: string;
  zoneColor: string;
  reason: string;
  severity: 'high' | 'medium' | 'low';
}

export interface OfflineStorageAudit extends StorageAnalysisResult {
  score: number;
  classified: ClassifiedChemical[];
  moves: ShelfMoveRecommendation[];
}

const FAMILY_META: Record<
  ChemicalFamily,
  { labelAr: string; colorCode: 'white' | 'blue' | 'yellow' | 'red' | 'green' | 'orange'; defaultShelf: string; description: string }
> = {
  acid: {
    labelAr: 'الأحماض المعدنية والعضوية',
    colorCode: 'white',
    defaultShelf: 'خزانة الأحماض (الرف الأبيض A1)',
    description: 'تُحفظ الأحماض في خزانة مهواة ومقاومة للتآكل بمعزل تام عن القواعد والمؤكسدات والسيانيدات.',
  },
  base: {
    labelAr: 'القواعد والقلويات',
    colorCode: 'blue',
    defaultShelf: 'خزانة القواعد (الرف الأزرق B1)',
    description: 'تُخزن القواعد القوية ومحاليلها القلوية في رف مخصص بعيداً عن الأحماض والمذيبات القابلة للاشتعال.',
  },
  oxidizer: {
    labelAr: 'المواد المؤكسدة',
    colorCode: 'yellow',
    defaultShelf: 'خزانة المؤكسدات (الرف الأصفر O1)',
    description: 'تُعزل المؤكسدات (النترات، البرمنغنات، فوق الأكسيد) تماماً عن المواد العضوية والقابلة للاشتعال.',
  },
  flammable: {
    labelAr: 'المواد القابلة للاشتعال والمذيبات العضوية',
    colorCode: 'red',
    defaultShelf: 'خزانة المشتعلات المعدنية (الرف الأحمر F1)',
    description: 'تُخزن المذيبات العضوية والكحولات والهيدروكربونات في خزانة مقاومة للحريق بعيداً عن مصادر الحرارة والمؤكسدات.',
  },
  water_reactive: {
    labelAr: 'مواد شديدة التفاعل مع الماء',
    colorCode: 'orange',
    defaultShelf: 'خزانة التخزين الجاف/الزيت (الرف البرتقالي W1)',
    description: 'تحفظ المعادن القلوية والمواد الشرهة للماء في وسط جاف أو تحت زيت البارافين بعيداً عن الرطوبة والأحماض.',
  },
  toxic: {
    labelAr: 'المواد السامة والمقيدة',
    colorCode: 'blue',
    defaultShelf: 'الخزانة المقفلة للسموم (الرف المقفل T1)',
    description: `تُحفظ أملاح المعادن الثقيلة والمواد السامة في خزانة مغلقة بمفتاح وتحت رقابة ${resolveActiveLabRank()}.`,
  },
  indicator: {
    labelAr: 'الكواشف الملونة والمشعرات',
    colorCode: 'green',
    defaultShelf: 'رف الكواشف والملونات (الرف الأخضر I1)',
    description: 'تُرتب المشعرات الحمضية-القاعدية والملونات في قوارير داكنة بعيداً عن الضوء المباشر.',
  },
  neutral_salt: {
    labelAr: 'الأملاح المتعادلة والمواد العامة',
    colorCode: 'green',
    defaultShelf: 'رف المواد العامة والأملاح (الرف الأخضر G1)',
    description: 'مواد منخفضة الخطورة تُخزن حسب الترتيب الأبجدي مع الالتزام بشروط الجفاف والتهوية.',
  },
};

export function classifyChemicalFamily(chem: {
  nameAr?: string;
  nameEn?: string;
  name?: string;
  formula?: string;
  casNumber?: string;
  hazardClass?: string;
  ghs?: string[];
}): ChemicalFamily {
  const formula = String(chem.formula || '').replace(/\s+/g, '').toLowerCase();
  const text = `${chem.nameAr || ''} ${chem.nameEn || ''} ${chem.name || ''} ${chem.casNumber || ''}`.toLowerCase();
  const ghs = Array.isArray(chem.ghs) ? chem.ghs.map(g => String(g).toUpperCase()) : [];

  // Water-reactive alkali metals / hydrides
  if (
    /^(na|k|li|ca|nah|lih|cac2)$/.test(formula) ||
    /(sodium metal|potassium metal|lithium|صوديوم فلزي|بوتاسيوم فلزي|كربيد الكالسيوم)/.test(text)
  ) {
    return 'water_reactive';
  }

  // Strong / weak acids
  if (
    /^(hcl|h2so4|hno3|h3po4|ch3cooh|h2co3|hf|hbr|hi|hclo4)$/.test(formula) ||
    /(acid|acide|حمض|كلور الماء|كبريت|آزوت|خليك)/.test(text)
  ) {
    return 'acid';
  }

  // Oxidizers (check before bases so e.g. potassium permanganate doesn't get misclassified)
  if (
    ghs.includes('GHS03') ||
    /(kmno4|k2cr2o7|h2o2|kno3|nano3|kclo3|agno3|cro3|i2)/.test(formula) ||
    /(permanganate|dichromate|peroxide|nitrate|chlorate|برمنغنات|ثنائي كرومات|ماء أكسجيني|نترات|كلورات|مؤكسد)/.test(text)
  ) {
    return 'oxidizer';
  }

  // Bases / alkalis
  if (
    /^(naoh|koh|nh3|nh4oh|ca\(oh\)2|ba\(oh\)2|mg\(oh\)2)$/.test(formula) ||
    /(hydroxide|hydroxyde|ammonia|هيدروكسيد|نشادر|صودا|أمونياك|قاعدة|(^|\s)بوتاس(\s|$))/.test(text)
  ) {
    return 'base';
  }

  // Flammables / organic solvents
  if (
    ghs.includes('GHS02') ||
    /^(c2h5oh|ch3oh|c3h6o|c6h6|c6h14|c4h10o|ch3cho)$/.test(formula) ||
    /(ethanol|methanol|acetone|hexane|benzene|ether|toluene|كحول|إيثانول|ميثانول|أسيتون|إيثر|بنزين|قابل للاشتعال|مشتعل)/.test(text)
  ) {
    return 'flammable';
  }

  // Indicators
  if (/(phenolphthalein|methyl orange|bromothymol|litmus|فينول|أزرق البروموتيمول|الهيليانتين|كاشف ملون|عباد الشمس)/.test(text)) {
    return 'indicator';
  }

  // Toxic heavy metals / hazard
  if (
    ghs.includes('GHS06') ||
    chem.hazardClass === 'danger' ||
    /(hg|pb|cd|as|cn|ba|cu)/.test(formula) && /(cl2|so4|o|no3)/.test(formula) ||
    /(mercury|lead|arsenic|cyanide|زئبق|رصاص|سيانيد|زرنيخ|سام)/.test(text)
  ) {
    return 'toxic';
  }

  return 'neutral_salt';
}

const INCOMPATIBLE_PAIRS: Array<{
  a: ChemicalFamily;
  b: ChemicalFamily;
  severity: 'high' | 'medium';
  reason: string;
}> = [
  {
    a: 'acid',
    b: 'base',
    severity: 'high',
    reason: 'تفاعل تعادل طارد للحرارة الشديدة مع احتمال تطاير رذاذ كاوٍ أو انفجار العبوات.',
  },
  {
    a: 'oxidizer',
    b: 'flammable',
    severity: 'high',
    reason: 'خطر اشتعال تلقائي أو انفجار عند تسرب أو تلامس المؤكسدات مع المذيبات العضوية.',
  },
  {
    a: 'acid',
    b: 'oxidizer',
    severity: 'medium',
    reason: 'احتمال تحرر غازات سامة أو مؤكسدة نشطة (مثل الكلور أو أكاسيد الآزوت) عند الاختلاط.',
  },
  {
    a: 'acid',
    b: 'water_reactive',
    severity: 'high',
    reason: 'تفاعل عنيف فوري يحرر غاز الهيدروجين القابل للاشتعال والانفجار.',
  },
  {
    a: 'acid',
    b: 'toxic',
    severity: 'medium',
    reason: 'خطر انبعاث أبخرة سامة عند تفاعل الأحماض مع بعض الأملاح المقيدة.',
  },
  {
    a: 'water_reactive',
    b: 'flammable',
    severity: 'high',
    reason: 'تماس المواد الشرهة للماء مع الرطوبة قد يشعل الأبخرة القابلة للالتهاب المجاورة.',
  },
];

export function analyzeChemicalCompatibilityOffline(chemicals: any[]): OfflineStorageAudit {
  const classified: ClassifiedChemical[] = chemicals.map((c) => {
    const family = classifyChemicalFamily(c);
    const meta = FAMILY_META[family];
    return {
      id: String(c.id || ''),
      name: String(c.nameAr || c.nameEn || c.name || 'مادة غير مسماة'),
      formula: String(c.formula || ''),
      shelf: String(c.shelf || c.location || '').trim() || 'غير محدد',
      family,
      familyLabelAr: meta.labelAr,
      recommendedZoneColor: meta.colorCode,
      recommendedShelf: meta.defaultShelf,
    };
  });

  // Group by normalized shelf location
  const byShelf = new Map<string, ClassifiedChemical[]>();
  for (const item of classified) {
    const key = item.shelf;
    if (!byShelf.has(key)) byShelf.set(key, []);
    byShelf.get(key)!.push(item);
  }

  const hazards: StorageAnalysisResult['hazards'] = [];
  const moves: ShelfMoveRecommendation[] = [];
  const seenMoves = new Set<string>();

  for (const [shelf, items] of byShelf.entries()) {
    if (shelf === 'غير محدد') {
      if (items.length > 0) {
        hazards.push({
          location: 'مواد بدون موقع تخزين محدد',
          chemicalsInvolved: items.map((i) => i.name),
          severity: 'low',
          reason: 'توجد مواد لم يُحدد لها رف أو خزانة في السجل، مما يصعّب تطبيق الفصل الآمن.',
        });
        for (const item of items) {
          if (!seenMoves.has(item.id)) {
            seenMoves.add(item.id);
            moves.push({
              chemicalId: item.id,
              chemicalName: item.name,
              currentShelf: shelf,
              recommendedShelf: item.recommendedShelf,
              zoneColor: item.recommendedZoneColor,
              reason: `تعيين موقع مخصص لفئة ${item.familyLabelAr}`,
              severity: 'low',
            });
          }
        }
      }
      continue;
    }

    const familiesPresent = new Set(items.map((i) => i.family));
    for (const pair of INCOMPATIBLE_PAIRS) {
      if (familiesPresent.has(pair.a) && familiesPresent.has(pair.b)) {
        const groupA = items.filter((i) => i.family === pair.a);
        const groupB = items.filter((i) => i.family === pair.b);
        const involved = [...groupA, ...groupB].map((i) => `${i.name}${i.formula ? ` (${i.formula})` : ''}`);

        hazards.push({
          location: shelf,
          chemicalsInvolved: involved,
          severity: pair.severity,
          reason: pair.reason,
        });

        // Recommend moving the smaller/more critical family group away from this shelf
        const toMove = groupB.length <= groupA.length ? groupB : groupA;
        for (const item of toMove) {
          if (!seenMoves.has(item.id)) {
            seenMoves.add(item.id);
            moves.push({
              chemicalId: item.id,
              chemicalName: item.name,
              currentShelf: shelf,
              recommendedShelf: item.recommendedShelf,
              zoneColor: item.recommendedZoneColor,
              reason: pair.reason,
              severity: pair.severity,
            });
          }
        }
      }
    }
  }

  // Compute Safety Score (100 minus weighted penalties)
  const highCount = hazards.filter((h) => h.severity === 'high').length;
  const mediumCount = hazards.filter((h) => h.severity === 'medium').length;
  const lowCount = hazards.filter((h) => h.severity === 'low').length;
  const rawScore = 100 - highCount * 22 - mediumCount * 12 - lowCount * 5;
  const score = Math.max(0, Math.min(100, rawScore));

  const overallSafetyGrade: StorageAnalysisResult['overallSafetyGrade'] =
    score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : score >= 40 ? 'D' : 'F';

  // Build zones present in inventory
  const familiesInInventory = Array.from(new Set(classified.map((c) => c.family)));
  const storageZones: StorageAnalysisResult['storageZones'] = familiesInInventory.map((fam) => {
    const meta = FAMILY_META[fam];
    const items = classified.filter((c) => c.family === fam);
    return {
      zoneName: meta.defaultShelf,
      colorCode: meta.colorCode,
      description: meta.description,
      recommendedChemicals: items.map((i) => (i.formula ? `${i.name} [${i.formula}]` : i.name)),
    };
  });

  return {
    score,
    overallSafetyGrade,
    hazards,
    storageZones,
    classified,
    moves,
  };
}
