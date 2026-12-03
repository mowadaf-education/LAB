import {
  Equipment,
  EQUIPMENT_TYPE_LABELS,
  EQUIPMENT_TYPE_OPTIONS,
  EquipmentType,
} from '../types/equipment';

export interface ClassifyEquipmentInput {
  name?: string;
  smartNameAr?: string;
  smartDescriptionAr?: string;
  imageKeyword?: string;
  rawType?: string;
  forceReclassify?: boolean;
}

const VALID_TYPE_SET = new Set<string>(EQUIPMENT_TYPE_OPTIONS.map((o) => o.value));

interface CategoryRule {
  type: EquipmentType;
  patterns: RegExp[];
}

// Ordered from most specific domain patterns to broader instrument/tool categories
const CATEGORY_RULES: CategoryRule[] = [
  {
    type: 'safety',
    patterns: [
      /مطفأ|طفاية|إطفاء|extincteur/i,
      /خزانة\s*(?:الأمان|حفظ\s*المواد|سلامة)|armoire\s*de\s*s[ée]curit[ée]/i,
      /نظارات\s*(?:واقية|حماية)|lunettes\s*de\s*protection/i,
      /مئزر|معطف\s*مخبري|blouse/i,
      /دوش\s*(?:الطوارئ|الأمان|أمان)|غاسل\s*العيون|douche\s*de\s*s[ée]curit[ée]|rince[\s-]*[œo]il/i,
      /قفازات\s*(?:واقية|مخبرية|مطاطية)|gants/i,
      /صندوق\s*(?:الإسعافات|اسعافات)|علبة\s*الإسعاف|trousse\s*de\s*secours/i,
      /كمامة|قناع\s*واق|كاشف\s*(?:الغاز|الدخان)|حوض\s*احتواء|أمن\s*وسلامة|وقاية/i,
    ],
  },
  {
    type: 'it_exao',
    patterns: [
      /\bexao\b|إكزاو|واجهة\s*(?:قياسات|تجريب|رقمية)|(?:^|[\s،,/()])(?:ال)?لاقط\s+(?:ال)?(?:ضغط|حرارة|تيار|توتر|ph|ناقلية|ضوء|حركة|تركيز|أكسجين|صوت|قوة|رقمي|إلكتروني)|لواقط\s*(?:exao|قياسات|رقمية|إلكترونية)?|ملتقط|capteur|interface\s*exao/i,
      /حاسوب|كمبيوتر|لابتوب|أورديناتور|micro[\s-]*ordinateur|\bordinateur\b|\blaptop\b|\bpc\b/i,
      /مسلاط|داتا\s*شو|جهاز\s*(?:العرض|الإسقاط)|vid[ée]oprojecteur|projecteur\s*multim[ée]dia|datashow/i,
      /طابعة|ماسح\s*ضوئي|imprimante|scanner/i,
      /أردوينو|arduino|لوحة\s*تطوير|راسبيري|raspberry|كاميرا\s*(?:مجهرية|رقمية)/i,
    ],
  },
  {
    type: 'optics',
    patterns: [
      /مجهر|ميكروسكوب|microscope/i,
      /مكبرة|عدسة\s*مكبرة|loupe/i,
      /موشور|منشور\s*زجاجي|prisme/i,
      /عدسة|عدسات|lentille/i,
      /مرآة\s*(?:مقعرة|محدبة|مستوية|عكس)|miroir\s*optique/i,
      /منبع\s*ليزر|ليزر|laser|حوض\s*ضوئي|منضدة\s*بصرية|طاولة\s*بصرية|banc\s*optique/i,
      /مطياف|سبكترومتر|تلسكوب|منظار|فلك|spectrom[èe]tre|spectroscope|t[ée]lescope/i,
      /جهاز\s*بصري|أجهزة\s*بصرية|بصريات/i,
    ],
  },
  {
    type: 'biology',
    patterns: [
      /هيكل\s*عظمي|عظام|جمجمة|squelette/i,
      /مجسم|نموذج\s*(?:تشريحي|جزيئي|ذري|بلوري|القلب|الدماغ|العين|الأذن|الجذع|الخلية|الكلية|الزهرة|الكرة\s*الأرضية)|mod[èe]le\s*(?:anatomique|mol[ée]culaire)|torse\s*humain/i,
      /لوحة\s*(?:تشريحية|جيولوجية|بيولوجية|تعليمية|نباتية)|خريطة\s*جيولوجية/i,
      /عدة\s*(?:التشريح|تشريح)|حافظة\s*التشريح|حوض\s*التشريح|صينية\s*تشريح|مقص\s*تشريح|مشرط|trousse\s*de\s*dissection|cuvette\s*[àa]\s*dissection/i,
      /شرائح\s*(?:مجهرية|جاهزة)|لصاقات|lames\s*pr[ée]par[ée]es/i,
      /صخور|معادن|مستحاثات|أحافير|تربة|نبات|تشريح|أحياء|جيولوجيا|roches|min[ée]raux|fossiles/i,
    ],
  },
  {
    type: 'measurement',
    patterns: [
      /ميزان\s*(?:إلكتروني|حساس|رقمي|روبربال|مخبري|دقيق)?|balance\s*(?:de\s*pr[ée]cision|[ée]lectronique|roberval)/i,
      /محرار|ترمومتر|ثرمومتر|thermom[èe]tre/i,
      /دينامومتر|ربيعة|dynamom[èe]tre/i,
      /بارومتر|مانومتر|مقياس\s*(?:الضغط|الجوي)|barom[èe]tre|manom[èe]tre/i,
      /ميقاتية|كرونومتر|ساعة\s*إيقاف|chronom[èe]tre/i,
      /مقياس\s*(?:الأس\s*الهيدروجيني|الحموضة|الناقلية|الكثافة|العكارة|الحرارة|التدفق|الرطوبة)|ph[\s-]*m[èe]tre|conductim[èe]tre|densim[èe]tre|hydrom[èe]tre/i,
      /قدم\s*قنوية|ميكرومتر|بالمير|pied\s*[àa]\s*coulisse|microm[èe]tre/i,
      /مسطرة\s*مدرجة|شريط\s*قياس|منقلة/i,
    ],
  },
  {
    type: 'glassware',
    patterns: [
      /بيشر|b[ée]cher/i,
      /حوجلة|إيرلن|erlenmeyer|fiole/i,
      /مخبار\s*(?:مدرج)?|éprouvette/i,
      /سحاحة|burette/i,
      /ماصة|pipette/i,
      /دورق|قارورة\s*(?:زجاجية|عيارية|تقطير)?|قنينة\s*زجاجية|ballon\s*(?:à\s*fond|jaug[ée])?|flacon/i,
      /أنبوب\s*(?:اختبار|انطلاق|توصيل|زجاجي|عينة|شعري)|tube\s*[àa]\s*essai/i,
      /مبرد\s*(?:ليبيغ|زجاجي|ارتدادي)?|r[ée]frig[ée]rant/i,
      /قمع\s*(?:فصل|زجاجي|ترشيح|بوخنر)?|entonnoir|ampoule\s*[àa]\s*d[ée]canter/i,
      /بلورة\s*ساعة|زجاجة\s*ساعة|verre\s*de\s*montre/i,
      /طبق\s*بتري|عينة\s*بتري|bo[îi]te\s*de\s*p[ée]tri/i,
      /ساق\s*(?:تحريك|زجاجية)|محرك\s*زجاجي|agitateur\s*en\s*verre/i,
      /زجاجيات|زجاجية|مكثف\s*زجاجي|كأس\s*زجاجي|verrerie/i,
    ],
  },
  {
    type: 'tech',
    patterns: [
      /راسم\s*(?:الاهتزاز|الذبذبات|المهبطي)|أوسيلوسكوب|oscilloscope/i,
      /مولد\s*(?:التوترات|الترددات|الإشارات|كهربائي|تيار)?|منبع\s*(?:تغذية|تيار|توتر)|gbf|g[ée]n[ée]rateur|alimentation\s*stabilis[ée]e/i,
      /متعدد\s*القياسات|ملتيمتر|أمبير\s*متر|امبيرمتر|فولط\s*متر|فولتمتر|أوم\s*متر|واطمتر|غلفانومتر|جلفانومتر|multim[èe]tre|amp[èe]rem[èe]tre|voltm[èe]tre|ohmm[èe]tre|galvanom[èe]tre|wattm[èe]tre/i,
      /محول\s*كهربائي|معدلة|ريوستات|مقاومة\s*(?:متغيرة|كهربائية)|وشيعة|مكثفة|صمام|ثنائي|ترانزستور|مغناطيس|ملف\s*كهربائي|rh[ée]ostat|transformateur/i,
      /جهاز\s*(?:طرد\s*مركزي|التحليل\s*الكهربائي|تقطير|تخثير)|نابذة|centrifugeuse|distillateur/i,
      /مسخن\s*(?:كهربائي|دورق)|حمام\s*(?:مائي|مريم)|خلاط\s*مغناطيسي|محرك\s*(?:مغناطيسي|كهربائي)|فرن\s*(?:تجفيف|مخبري)|معقمة|أوتوكلاف|مضخة\s*(?:تفريغ|هواء|مائية)|agitateur\s*magn[ée]tique|chauffe[\s-]*ballon|bain[\s-]*marie|autoclave|[ée]tuve|pompe/i,
      /جهاز\s*(?:تقني|إلكتروني|كهربائي|رقمي)|دارة\s*كهربائية|مصباح\s*كهربائي|قاطعة/i,
    ],
  },
  {
    type: 'furniture',
    patterns: [
      /طاولة\s*(?:مخبرية|عمل|تحضير|تقطيع)?|منضدة\s*مخبرية|paillasse|table/i,
      /خزانة\s*(?:حفظ|معدنية|خشبية|أدوات|ملفات)?|دولاب|armoire/i,
      /كرسي|مقعد|تابوري|tabouret|chaise/i,
      /سبورة|لوح\s*كتابة|tableau|حوض\s*غسيل|مغسلة|رف\s*معدني|مكتب|étagère/i,
    ],
  },
  {
    type: 'tools',
    patterns: [
      /موقد\s*(?:بنسن|كحولي|غازي)|bec\s*bunsen|lampe\s*[àa]\s*alcool/i,
      /حامل\s*(?:مخبري|معدني|ثلاثي|أنابيب|قمع|سحاحات)|ساق\s*و?ملقط|ملقط|ماسك|لاقط\s*خشبي|support\s*universel|tr[ée]pied|porte[\s-]*tubes|pince/i,
      /بوتقة|هاون|مدقة|ملعقة\s*(?:احتراق|مخبرية|أخذ)|سباتول|creuset|mortier|pilon|spatule/i,
      /شبكة\s*(?:تسخين|حريرية)|مثلث\s*خزفي|فرشاة\s*تنظيف|صينية|حوض\s*(?:مائي|موجات|عادي)|سدادة|أنبوب\s*(?:مطاطي|بلاستيكي)|قارورة\s*غسل|قنينة\s*بلاستيكية|pisette|pissette/i,
      /مطرقة|مفك|برغي|أدوات\s*(?:مخبرية|يدوية|صيانة)/i,
    ],
  },
];

function parseExplicitRawType(rawType?: string): EquipmentType | null {
  const raw = String(rawType || '').trim().toLowerCase();
  if (!raw) return null;

  if (VALID_TYPE_SET.has(raw)) {
    return raw as EquipmentType;
  }

  if (raw.includes('زجاج') || raw.includes('glass') || raw.includes('verr')) return 'glassware';
  if (raw.includes('بصر') || raw.includes('opti') || raw.includes('مجهر')) return 'optics';
  if (raw.includes('قياس') || raw.includes('موازين') || raw.includes('ميزان') || raw.includes('measur')) return 'measurement';
  if (raw.includes('طبيع') || raw.includes('تشريح') || raw.includes('بيولوج') || raw.includes('bio') || raw.includes('جيولوج')) return 'biology';
  if (raw.includes('exao') || raw.includes('إكزاو') || raw.includes('إعلام') || raw.includes('حاسوب') || raw.includes('رقمي')) return 'it_exao';
  if (raw.includes('أمن') || raw.includes('سلام') || raw.includes('وقاي') || raw.includes('safety')) return 'safety';
  if (raw.includes('أثاث') || raw.includes('طاول') || raw.includes('خزائن') || raw.includes('furnit')) return 'furniture';
  if (raw.includes('أدوات') || raw.includes('مستلزم') || raw.includes('tool')) return 'tools';
  if (raw.includes('تقن') || raw.includes('كهرب') || raw.includes('إلكترون') || raw.includes('tech') || raw.includes('أجهز')) return 'tech';
  if (raw.includes('أخرى') || raw.includes('other')) return 'other';

  return null;
}

export function classifyEquipmentType(input: ClassifyEquipmentInput): EquipmentType {
  const explicit = parseExplicitRawType(input.rawType);
  if (!input.forceReclassify && explicit && explicit !== 'other') {
    return explicit;
  }

  const haystack = [
    input.name || '',
    input.smartNameAr || '',
    input.smartDescriptionAr || '',
    input.imageKeyword || '',
  ]
    .join(' ')
    .trim();

  if (haystack) {
    for (const rule of CATEGORY_RULES) {
      if (rule.patterns.some((rx) => rx.test(haystack))) {
        return rule.type;
      }
    }

    // Fallback keyword when item starts with or mentions generic device/apparatus
    if (/(?:جهاز|آلة|تجهيز|معدة|appareil|équipement)/i.test(haystack)) {
      return 'tech';
    }
  }

  if (explicit && explicit !== 'other') {
    return explicit;
  }

  return 'other';
}

export function resolveEffectiveEquipmentType(
  item: Partial<Equipment>,
  forceReclassify = false
): EquipmentType {
  if (!forceReclassify && item.typeManuallySet && item.type && VALID_TYPE_SET.has(item.type)) {
    return item.type;
  }
  return classifyEquipmentType({
    name: item.name,
    smartNameAr: item.smartNameAr,
    smartDescriptionAr: item.smartDescriptionAr,
    imageKeyword: item.imageKeyword,
    rawType: item.type,
    forceReclassify,
  });
}

export function countEquipmentByType(
  items: readonly Partial<Equipment>[]
): Record<EquipmentType, number> {
  const counts: Record<EquipmentType, number> = {
    glassware: 0,
    tech: 0,
    optics: 0,
    measurement: 0,
    biology: 0,
    tools: 0,
    it_exao: 0,
    safety: 0,
    furniture: 0,
    other: 0,
  };
  for (const item of items) {
    const resolved = resolveEffectiveEquipmentType(item);
    counts[resolved] += 1;
  }
  return counts;
}

export function getEquipmentCategoryFrenchFallback(type?: string, capacitySuffix = ''): string {
  const suffix = capacitySuffix ? ` (${capacitySuffix})` : '';
  switch (type) {
    case 'glassware':
      return `VERRERIE ET USTENSILES DE LABORATOIRE${suffix}`;
    case 'tech':
      return `APPAREIL SCIENTIFIQUE ET TECHNIQUE DE LABORATOIRE${suffix}`;
    case 'optics':
      return `APPAREIL ET MATÉRIEL D’OPTIQUE${suffix}`;
    case 'measurement':
      return `INSTRUMENT DE MESURE ET PESAGE DE LABORATOIRE${suffix}`;
    case 'biology':
      return `MATÉRIEL DIDACTIQUE DE SCIENCES NATURELLES${suffix}`;
    case 'tools':
      return `OUTILLAGE ET ACCESSOIRES DE LABORATOIRE${suffix}`;
    case 'it_exao':
      return `ÉQUIPEMENT INFORMATIQUE ET EXAO${suffix}`;
    case 'safety':
      return `ÉQUIPEMENT DE SÉCURITÉ ET PROTECTION${suffix}`;
    case 'furniture':
      return `MOBILIER TECHNIQUE DE LABORATOIRE${suffix}`;
    default:
      return `MATÉRIEL DIDACTIQUE ET ÉQUIPEMENT DE LABORATOIRE${suffix}`;
  }
}

export function getEquipmentCategoryBadgeStyle(type?: string): string {
  switch (type) {
    case 'glassware':
      return 'bg-sky-500/10 text-sky-700 border-sky-500/20 dark:text-sky-300';
    case 'tech':
      return 'bg-indigo-500/10 text-indigo-700 border-indigo-500/20 dark:text-indigo-300';
    case 'optics':
      return 'bg-violet-500/10 text-violet-700 border-violet-500/20 dark:text-violet-300';
    case 'measurement':
      return 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-300';
    case 'biology':
      return 'bg-lime-600/10 text-lime-800 border-lime-600/20 dark:text-lime-300';
    case 'tools':
      return 'bg-amber-500/10 text-amber-800 border-amber-500/20 dark:text-amber-300';
    case 'it_exao':
      return 'bg-cyan-500/10 text-cyan-700 border-cyan-500/20 dark:text-cyan-300';
    case 'safety':
      return 'bg-rose-500/10 text-rose-700 border-rose-500/20 dark:text-rose-300';
    case 'furniture':
      return 'bg-stone-500/10 text-stone-700 border-stone-500/20 dark:text-stone-300';
    default:
      return 'bg-slate-500/10 text-slate-600 border-slate-500/20 dark:text-slate-300';
  }
}

export function getEquipmentCategoryLabel(type?: string): string {
  if (!type) return EQUIPMENT_TYPE_LABELS.other;
  return EQUIPMENT_TYPE_LABELS[type as EquipmentType] || EQUIPMENT_TYPE_LABELS.other;
}
