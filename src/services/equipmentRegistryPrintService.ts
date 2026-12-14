import { GLASSWARE_CATALOG_DATA, scoreGlasswareCatalogMatch } from '../data/glasswareCatalogData';
import { formatSchoolWithCommune, getCurrentAcademicYear, resolveActiveLabRank } from '../lib/utils';
import {
  Equipment,
  EquipmentStatus,
  getEquipmentStatusLabel,
  getEquipmentTypeLabel,
  isTechnicalEquipmentType,
} from '../types/equipment';
import { DEFAULT_PRINT_SETTINGS, PrintSettings } from '../types/printSettings';
import {
  classifyEquipmentType,
  getEquipmentCategoryFrenchFallback,
  resolveEffectiveEquipmentType,
} from '../utils/equipmentCategory';
import {
  escapeEquipmentHtml,
  formatEquipmentPriceDzd,
  getPriceNumeric,
} from '../utils/equipmentSort';
import { EQUIPMENT_STATUS_PRINT_META } from '../utils/equipmentStatusPrint';

export type EquipmentWithOptionalFr = Equipment & {
  designationFr?: string;
};

export interface EquipmentRegistrySchoolInfo {
  directorate?: string;
  schoolName?: string;
  commune?: string;
  academicYear?: string;
  jobTitle?: string;
  laboratory?: string;
  logoUrl?: string;
}

export interface BuildEquipmentRegistryHtmlParams {
  items: EquipmentWithOptionalFr[];
  settings?: PrintSettings;
  schoolInfo?: EquipmentRegistrySchoolInfo;
  generatedDate?: Date;
  filterSummary?: string;
  documentTitleAr?: string;
  documentTitleFr?: string;
  documentHeaderLabel?: string;
  targetStatus?: EquipmentStatus;
}

export interface EquipmentRegistryKpiCard {
  label: string;
  valueHtml: string;
}

function resolvePrintStatusScope(
  targetStatus?: EquipmentStatus,
  documentTitleAr?: string,
  documentHeaderLabel?: string
): EquipmentStatus | undefined {
  if (targetStatus) return targetStatus;
  if (!documentTitleAr && !documentHeaderLabel) return undefined;
  const matched = EQUIPMENT_STATUS_PRINT_META.find(
    (entry) =>
      (documentTitleAr && entry.titleAr === documentTitleAr.trim()) ||
      (documentHeaderLabel && entry.headerDocLabel === documentHeaderLabel.trim())
  );
  return matched?.status;
}

export function buildEquipmentRegistryKpiCards(
  items: EquipmentWithOptionalFr[],
  targetStatus?: EquipmentStatus
): EquipmentRegistryKpiCard[] {
  let totalUnits = 0;
  let totalAvailable = 0;
  let totalBroken = 0;
  let effectiveBrokenUnits = 0;
  let exitedItemsCount = 0;
  let withExitDateCount = 0;
  let withSerialCount = 0;
  let withCalibrationCount = 0;
  let techCount = 0;
  let glasswareCount = 0;
  let otherCount = 0;
  let totalEstimatedValue = 0;
  let valuedItemsCount = 0;
  const uniqueLocations = new Set<string>();

  for (const item of items) {
    const qty = Math.max(0, Number(item.totalQuantity) || 0);
    const broken = Math.max(0, Number(item.brokenQuantity) || 0);
    const avail =
      item.availableQuantity !== undefined && item.availableQuantity !== null
        ? Math.max(0, Number(item.availableQuantity) || 0)
        : Math.max(0, qty - broken);

    totalUnits += qty;
    totalAvailable += avail;
    totalBroken += broken;
    effectiveBrokenUnits += broken > 0 ? broken : Math.max(0, qty - avail) || qty;

    const exitStr = String(item.exitDate || '').trim();
    const hasExplicitExitDate = Boolean(exitStr && exitStr !== '-' && exitStr !== '---');
    if (hasExplicitExitDate) withExitDateCount += 1;

    const hasExit =
      hasExplicitExitDate || item.status === 'written_off' || item.status === 'missing';
    if (hasExit) exitedItemsCount += 1;

    const serialStr = String(item.serialNumber || '').trim();
    if (serialStr && serialStr !== '-' && serialStr !== '---') {
      withSerialCount += 1;
    }

    if (
      (item.lastCalibration && item.lastCalibration.trim() && item.lastCalibration.trim() !== '-') ||
      (item.nextCalibration && item.nextCalibration.trim() && item.nextCalibration.trim() !== '-')
    ) {
      withCalibrationCount += 1;
    }

    const locStr = String(item.location || '').trim();
    if (locStr && locStr !== '-' && locStr !== '---') {
      uniqueLocations.add(locStr);
    }

    const resolvedType = resolveEffectiveEquipmentType(item);
    if (isTechnicalEquipmentType(resolvedType)) techCount += 1;
    else if (resolvedType === 'glassware') glasswareCount += 1;
    else otherCount += 1;

    const unitPrice = getPriceNumeric(item.price);
    if (unitPrice >= 0) {
      totalEstimatedValue += unitPrice * (qty > 0 ? qty : 1);
      valuedItemsCount += 1;
    }
  }

  const readinessPercent = totalUnits > 0 ? Math.round((totalAvailable / totalUnits) * 100) : 100;
  const typeParts: string[] = [];
  if (techCount > 0) typeParts.push(`${techCount} جهاز`);
  if (glasswareCount > 0) typeParts.push(`${glasswareCount} زجاجيات`);
  if (otherCount > 0) typeParts.push(`${otherCount} أخرى`);
  const typeBreakdownText = typeParts.length > 0 ? typeParts.join(' · ') : '—';

  switch (targetStatus) {
    case 'broken':
      return [
        { label: 'بنود مقترحة للإسقاط', valueHtml: formatNumberTabular(items.length) },
        { label: 'إجمالي الوحدات المعنية', valueHtml: formatNumberTabular(totalUnits) },
        { label: 'الوحدات التالفة', valueHtml: formatNumberTabular(effectiveBrokenUnits) },
        { label: 'تصنيف العتاد التالف', valueHtml: escapeEquipmentHtml(typeBreakdownText) },
        { label: `القيمة المقدرة للإسقاط (${valuedItemsCount} بند)`, valueHtml: formatCurrencyHtmlDzd(totalEstimatedValue) },
      ];

    case 'written_off':
      return [
        { label: 'بنود مسقطة ومخرجة', valueHtml: formatNumberTabular(items.length) },
        { label: 'إجمالي الوحدات المسقطة', valueHtml: formatNumberTabular(totalUnits) },
        { label: 'موثقة بتاريخ الخروج', valueHtml: `${formatNumberTabular(withExitDateCount)} / ${formatNumberTabular(items.length)}` },
        { label: 'تصنيف العتاد المسقط', valueHtml: escapeEquipmentHtml(typeBreakdownText) },
        { label: `القيمة المالية المسقطة (${valuedItemsCount} بند)`, valueHtml: formatCurrencyHtmlDzd(totalEstimatedValue) },
      ];

    case 'missing':
      return [
        { label: 'عدد البنود المفقودة', valueHtml: formatNumberTabular(items.length) },
        { label: 'إجمالي الوحدات المفقودة', valueHtml: formatNumberTabular(totalUnits) },
        { label: 'بنود برقم جرد موثق', valueHtml: `${formatNumberTabular(withSerialCount)} / ${formatNumberTabular(items.length)}` },
        { label: 'مواقع الفقد المسجلة', valueHtml: formatNumberTabular(uniqueLocations.size) },
        { label: `القيمة المقدرة للمفقودات (${valuedItemsCount} بند)`, valueHtml: formatCurrencyHtmlDzd(totalEstimatedValue) },
      ];

    case 'maintenance':
      return [
        { label: 'بنود قيد الصيانة', valueHtml: formatNumberTabular(items.length) },
        { label: 'إجمالي الوحدات', valueHtml: formatNumberTabular(totalUnits) },
        { label: 'وحدات تحت الإصلاح', valueHtml: formatNumberTabular(effectiveBrokenUnits) },
        { label: 'بنود بسجل معايرة', valueHtml: `${formatNumberTabular(withCalibrationCount)} / ${formatNumberTabular(items.length)}` },
        { label: `القيمة المقدرة (${valuedItemsCount} بند)`, valueHtml: formatCurrencyHtmlDzd(totalEstimatedValue) },
      ];

    case 'needs_inspection':
      return [
        { label: 'بنود تستلزم الفحص', valueHtml: formatNumberTabular(items.length) },
        { label: 'إجمالي الوحدات', valueHtml: formatNumberTabular(totalUnits) },
        { label: 'بنود موثقة بالمعايرة', valueHtml: `${formatNumberTabular(withCalibrationCount)} / ${formatNumberTabular(items.length)}` },
        { label: 'مواقع / خزائن الفحص', valueHtml: formatNumberTabular(uniqueLocations.size) },
        { label: `القيمة المقدرة (${valuedItemsCount} بند)`, valueHtml: formatCurrencyHtmlDzd(totalEstimatedValue) },
      ];

    case 'reserved':
      return [
        { label: 'بنود قيد الاستخدام', valueHtml: formatNumberTabular(items.length) },
        { label: 'إجمالي الوحدات المحجوزة', valueHtml: formatNumberTabular(totalUnits) },
        { label: 'وحدات قيد الاستغلال', valueHtml: formatNumberTabular(totalAvailable > 0 ? totalAvailable : totalUnits) },
        { label: 'مواقع الاستغلال', valueHtml: formatNumberTabular(uniqueLocations.size) },
        { label: `القيمة المقدرة (${valuedItemsCount} بند)`, valueHtml: formatCurrencyHtmlDzd(totalEstimatedValue) },
      ];

    case 'in_storage':
      return [
        { label: 'بنود محفوظة بالمخزن', valueHtml: formatNumberTabular(items.length) },
        { label: 'إجمالي الوحدات المخزنة', valueHtml: formatNumberTabular(totalUnits) },
        { label: 'وحدات الاحتياط السليمة', valueHtml: formatNumberTabular(totalAvailable) },
        { label: 'مواقع التخزين', valueHtml: formatNumberTabular(uniqueLocations.size) },
        { label: `قيمة المخزون الاحتياطي (${valuedItemsCount} بند)`, valueHtml: formatCurrencyHtmlDzd(totalEstimatedValue) },
      ];

    case 'functional':
      return [
        { label: 'عدد البنود السليمة', valueHtml: formatNumberTabular(items.length) },
        { label: 'إجمالي الوحدات', valueHtml: formatNumberTabular(totalUnits) },
        { label: 'الوحدات السليمة والصالحة', valueHtml: formatNumberTabular(totalAvailable) },
        { label: 'نسبة الصلاحية التشغيلية', valueHtml: `${readinessPercent}%` },
        { label: `القيمة المقدرة (${valuedItemsCount} بند)`, valueHtml: formatCurrencyHtmlDzd(totalEstimatedValue) },
      ];

    default:
      return [
        { label: 'عدد البنود المسجلة', valueHtml: formatNumberTabular(items.length) },
        { label: 'إجمالي الوحدات', valueHtml: formatNumberTabular(totalUnits) },
        { label: 'المتوفرة والصالحة', valueHtml: formatNumberTabular(totalAvailable) },
        { label: 'التالفة / المسقطة', valueHtml: `${formatNumberTabular(totalBroken)} (${formatNumberTabular(exitedItemsCount)} خروج)` },
        { label: 'نسبة الجاهزية', valueHtml: `${readinessPercent}%` },
        { label: `القيمة المقدرة (${valuedItemsCount} بند)`, valueHtml: formatCurrencyHtmlDzd(totalEstimatedValue) },
      ];
  }
}

interface LabFrenchEntry {
  patterns: RegExp[];
  fr: string;
  ar: string;
}

const LAB_FRENCH_DICTIONARY: LabFrenchEntry[] = [
  // Microscopes & Optique Biologique
  {
    patterns: [/مجهر\s*(رقمي|إلكتروني|كاميرا)/i, /microscope\s*(num[ée]rique|[ée]lectronique)/i],
    fr: 'MICROSCOPE NUMÉRIQUE À CAMÉRA INTÉGRÉE',
    ar: 'مجهر رقمي مزود بكاميرا مدمجة',
  },
  {
    patterns: [/مجهر\s*(ضوئي|ثنائي|أحادي|بيولوجي|مخبري)?/i, /ميكروسكوب/i, /\bmicroscope\b/i],
    fr: 'MICROSCOPE OPTIQUE BINOCULAIRE DE LABORATOIRE',
    ar: 'مجهر ضوئي ثنائي العينية',
  },
  {
    patterns: [/مكبرة\s*(ثنائية|زوجية|العين)?/i, /عدسة\s*مكبرة/i, /\bloupe\b/i],
    fr: 'LOUPE BINOCULAIRE STÉRÉOSCOPIQUE',
    ar: 'مكبرة ثنائية العينية مجسمة',
  },
  {
    patterns: [/شرائح\s*(مجهرية|زجاجية|جاهزة)/i, /لصاقات/i, /lames?\s*(pr[ée]par[ée]es|porte-objet)/i],
    fr: 'COFFRET DE LAMES PRÉPARÉES POUR MICROSCOPIE',
    ar: 'علبة شرائح مجهرية محضرة',
  },

  // Électricité, Électronique & Physique
  {
    patterns: [/راسم\s*(الاهتزاز|الذبذبات|المهبطي)/i, /أوسيلوسكوب/i, /\boscilloscope\b/i],
    fr: 'OSCILLOSCOPE BI-COURBE DE LABORATOIRE',
    ar: 'راسم الاهتزاز المهبطي ثنائي المسار',
  },
  {
    patterns: [/مولد\s*(التوترات|الترددات|الإشارات)?\s*(المنخفضة)?/i, /\bgbf\b/i, /g[ée]n[ée]rateur\s*basses?\s*fr[ée]quences?/i],
    fr: 'GÉNÉRATEUR DE BASSES FRÉQUENCES (GBF)',
    ar: 'مولد التوترات المنخفضة التردد',
  },
  {
    patterns: [/منبع\s*تغذية/i, /مولد\s*(تيار|كهربائي)?\s*(مستمر|متناوب|مقنن|متغير)?/i, /alimentation\s*(stabilis[ée]e|continue)/i],
    fr: 'ALIMENTATION ÉLECTRIQUE STABILISÉE (CC / CA)',
    ar: 'منبع تغذية كهربائية مقنن ومستقر',
  },
  {
    patterns: [/مولد/i, /g[ée]n[ée]rateur/i],
    fr: 'GÉNÉRATEUR ÉLECTRIQUE DIDACTIQUE',
    ar: 'مولد كهربائي تعليمي',
  },
  {
    patterns: [/متعدد\s*القياسات/i, /ملتيمتر/i, /\bmultim[èe]tre\b/i],
    fr: 'MULTIMÈTRE NUMÉRIQUE DE PRÉCISION',
    ar: 'جهاز متعدد القياسات الرقمي',
  },
  {
    patterns: [/أمبير\s*متر/i, /امبيرمتر/i, /\bamp[èe]rem[èe]tre\b/i],
    fr: 'AMPÈREMÈTRE DE LABORATOIRE',
    ar: 'جهاز قياس شدة التيار (أمبيرمتر)',
  },
  {
    patterns: [/فولط\s*متر/i, /فولتمتر/i, /\bvoltm[èe]tre\b/i],
    fr: 'VOLTMÈTRE DE LABORATOIRE',
    ar: 'جهاز قياس التوتر الكهربائي (فولطمتر)',
  },
  {
    patterns: [/أوم\s*متر/i, /\bohmm[èe]tre\b/i],
    fr: 'OHMMÈTRE DE PRÉCISION',
    ar: 'جهاز قياس المقاومة الكهربائية (أوممتر)',
  },
  {
    patterns: [/غلفانومتر/i, /جلفانومتر/i, /\bgalvanom[èe]tre\b/i],
    fr: 'GALVANOMÈTRE SENSIBLE DE DÉMONSTRATION',
    ar: 'مقياس غلفاني حساس للإيضاح',
  },
  {
    patterns: [/واطمتر/i, /\bwattm[èe]tre\b/i],
    fr: 'WATTMÈTRE ÉLECTRODYNAMIQUE',
    ar: 'جهاز قياس الاستطاعة الكهربائية',
  },
  {
    patterns: [/محول\s*(كهربائي|قابل\s*للتفكيك)?/i, /\btransformateur\b/i],
    fr: 'TRANSFORMATEUR ÉLECTRIQUE DÉMONTABLE',
    ar: 'محول كهربائي قابل للتفكيك',
  },
  {
    patterns: [/معدلة/i, /ريوسطا/i, /\brh[ée]ostat\b/i],
    fr: 'RHÉOSTAT À CURSEUR DE LABORATOIRE',
    ar: 'معدلة كهربائية منزلقة',
  },
  {
    patterns: [/علبة\s*(المقاومات|مقاومات)/i, /مقاومة\s*(عيارية|كهربائية)?/i, /bo[îi]te\s*de\s*r[ée]sistances/i],
    fr: 'BOÎTE DE RÉSISTANCES ÉTALONS',
    ar: 'علبة المقاومات العيارية',
  },
  {
    patterns: [/علبة\s*(المكثفات|مكثفات)/i, /مكثف(ة)?/i, /\bcondensateur\b/i],
    fr: 'BOÎTE DE CAPACITÉS / CONDENSATEUR DE LABORATOIRE',
    ar: 'علبة المكثفات الكهربائية',
  },
  {
    patterns: [/وشيعة/i, /وشائع/i, /\bbobine\b/i],
    fr: 'BOBINE D’INDUCTION ÉLECTROMAGNÉTIQUE',
    ar: 'وشيعة تحريض كهرومغناطيسي',
  },
  {
    patterns: [/قاطعة/i, /مبدلة/i, /\binterrupteur\b/i, /\bcommutateur\b/i],
    fr: 'INTERRUPTEUR / COMMUTATEUR SUR SOCLE',
    ar: 'قاطعة أو مبدلة كهربائية على قاعدة',
  },
  {
    patterns: [/أسلاك\s*(التوصيل|توصيل)/i, /fils?\s*de\s*connexion/i],
    fr: 'JEU DE FILS DE CONNEXION À FICHES BANANES',
    ar: 'مجموعة أسلاك التوصيل المخبرية',
  },
  {
    patterns: [/حامل\s*مصباح/i, /مصباح\s*(كهربائي|توهج)?/i, /\blampe\b/i],
    fr: 'LAMPE SUR SUPPORT AVEC DOUILLE DE SÉCURITÉ',
    ar: 'مصباح كهربائي مع حامل وغمد أمان',
  },
  {
    patterns: [/لوحة\s*(التجارب|التركيب|إلكترونية)/i, /breadboard/i, /plaque\s*d'essais/i],
    fr: 'PLAQUE D’ESSAIS POUR MONTAGES ÉLECTRONIQUES',
    ar: 'لوحة تجارب للتركيبات الإلكترونية',
  },
  {
    patterns: [/مغناطيس/i, /\baimant\b/i],
    fr: 'AIMANT DROIT ET EN FER À CHEVAL',
    ar: 'مغناطيس مستقيم وعلى شكل حدوة فرس',
  },
  {
    patterns: [/إبرة\s*ممغنطة/i, /بوصلة/i, /aiguille\s*aimant[ée]e/i, /\bboussole\b/i],
    fr: 'AIGUILLE AIMANTÉE SUR PIVOT / BOUSSOLE',
    ar: 'إبرة ممغنطة على محور وبوصلة',
  },

  // Mesure, Chimie Analytique & Appareils Scientifiques
  {
    patterns: [/ph[\s-]*متر/i, /قياس\s*(الـ\s*)?ph/i, /حموضة/i, /\bph[\s-]*m[èe]tre\b/i],
    fr: 'PH-MÈTRE NUMÉRIQUE AVEC ÉLECTRODE COMBINÉE',
    ar: 'مقياس درجة الحموضة الرقمي',
  },
  {
    patterns: [/الناقلية/i, /كونداكتيمتر/i, /\bconductim[èe]tre\b/i],
    fr: 'CONDUCTIMÈTRE NUMÉRIQUE DE LABORATOIRE',
    ar: 'جهاز قياس الناقلية الكهربائية الرقمي',
  },
  {
    patterns: [/أكسيمتر/i, /الأكسجين\s*المذاب/i, /\boxym[èe]tre\b/i],
    fr: 'OXYMÈTRE NUMÉRIQUE PORTATIF',
    ar: 'جهاز قياس نسبة الأكسجين المذاب',
  },
  {
    patterns: [/مقياس\s*الطيف/i, /سبكترو/i, /\bspectrophotom[èe]tre\b/i],
    fr: 'SPECTROPHOTOMÈTRE UV-VISIBLE DE LABORATOIRE',
    ar: 'مطياف الامتصاص الضوئي المخبري',
  },
  {
    patterns: [/ميزان\s*(إلكتروني|رقمي|حساس|دقيق)/i, /balance\s*([ée]lectronique|de\s*pr[ée]cision|analytique)/i],
    fr: 'BALANCE ÉLECTRONIQUE DE PRÉCISION',
    ar: 'ميزان إلكتروني دقيق',
  },
  {
    patterns: [/ميزان\s*روبرفال/i, /ذو\s*كفتين/i, /balance\s*de\s*roberval/i],
    fr: 'BALANCE DE ROBERVAL À DEUX PLATEAUX',
    ar: 'ميزان ذو كفتين (روبرفال)',
  },
  {
    patterns: [/ميزان/i, /\bbalance\b/i],
    fr: 'BALANCE DE LABORATOIRE',
    ar: 'ميزان مخبري',
  },
  {
    patterns: [/علبة\s*(الأثقال|أثقال|عيارات)/i, /masses?\s*marqu[ée]es?/i],
    fr: 'BOÎTE DE MASSES MARQUÉES ÉTALONS',
    ar: 'علبة الكتل العيارية',
  },
  {
    patterns: [/ربيعة/i, /دينامومتر/i, /\bdynamom[èe]tre\b/i],
    fr: 'DYNAMOMÈTRE TUBULAIRE DE PRÉCISION',
    ar: 'ربيعة قياس القوة (دينامومتر)',
  },
  {
    patterns: [/قدم\s*قنوية/i, /ميكرومتر/i, /pied\s*[àa]\s*coulisse/i, /\bmicrom[èe]tre\b/i],
    fr: 'PIED À COULISSE / MICROMÈTRE DE PRÉCISION',
    ar: 'قدم قنوية للقياس الدقيق',
  },
  {
    patterns: [/ميقاتية/i, /ساعة\s*(توقيت|إيقاف)/i, /كرينومتر/i, /\bchronom[èe]tre\b/i],
    fr: 'CHRONOMÈTRE ÉLECTRONIQUE DE LABORATOIRE',
    ar: 'ميقاتية إلكترونية مخبرية',
  },
  {
    patterns: [/محرار/i, /ميزان\s*حرارة/i, /ترمومتر/i, /\bthermom[èe]tre\b/i],
    fr: 'THERMOMÈTRE DE LABORATOIRE DE PRÉCISION',
    ar: 'محرار مخبري دقيق',
  },
  {
    patterns: [/بارومتر/i, /ضغط\s*جوي/i, /\bbarom[èe]tre\b/i],
    fr: 'BAROMÈTRE ANÉROÏDE DE LABORATOIRE',
    ar: 'مقياس الضغط الجوي (بارومتر)',
  },
  {
    patterns: [/هيغرومتر/i, /مقياس\s*الرطوبة/i, /\bhygrom[èe]tre\b/i],
    fr: 'HYGROMÈTRE DE LABORATOIRE',
    ar: 'جهاز قياس الرطوبة النسبية',
  },
  {
    patterns: [/لوكسمتر/i, /شدة\s*الإضاءة/i, /\bluxm[èe]tre\b/i],
    fr: 'LUXMÈTRE NUMÉRIQUE DE LABORATOIRE',
    ar: 'جهاز قياس شدة الإضاءة الرقمي',
  },
  {
    patterns: [/سونومتر/i, /شدة\s*الصوت/i, /\bsonom[èe]tre\b/i],
    fr: 'SONOMÈTRE NUMÉRIQUE DE PRÉCISION',
    ar: 'جهاز قياس شدة الصوت الرقمي',
  },

  // Chauffage, Agitation, Centrifugation & Traitement
  {
    patterns: [/حمام\s*مائي/i, /bain[\s-]*marie/i],
    fr: 'BAIN-MARIE THERMOSTATÉ DE LABORATOIRE',
    ar: 'حمام مائي حراري منظم',
  },
  {
    patterns: [/فرن\s*(تجفيف|تعقيم|مخبري)?/i, /إيتوف/i, /\b[ée]tuve\b/i, /\bautoclave\b/i],
    fr: 'ÉTUVE DE SÉCHAGE ET DE STÉRILISATION',
    ar: 'فرن التجفيف والتعقيم المخبري',
  },
  {
    patterns: [/(?:ال)?طرد\s*(?:ال)?مركزي/i, /نابذة/i, /\bcentrifugeuse\b/i],
    fr: 'CENTRIFUGEUSE ÉLECTRIQUE DE LABORATOIRE',
    ar: 'جهاز الطرد المركزي الكهربائي',
  },
  {
    patterns: [/محرك\s*مغناطيسي/i, /خلاط\s*مغناطيسي/i, /مخلاط/i, /agitateur\s*magn[ée]tique/i],
    fr: 'AGITATEUR MAGNÉTIQUE CHAUFFANT',
    ar: 'خلاط ومحرّك مغناطيسي مسخّن',
  },
  {
    patterns: [/صفيحة\s*(تسخين|مسخنة)/i, /plaque\s*chauffante/i],
    fr: 'PLAQUE CHAUFFANTE DE LABORATOIRE',
    ar: 'صفيحة تسخين مخبرية',
  },
  {
    patterns: [/موقد\s*(بنزن|غاز)/i, /bec\s*bunsen/i],
    fr: 'BEC BUNSEN À GAZ DE LABORATOIRE',
    ar: 'موقد بنزن غازي للمخبر',
  },
  {
    patterns: [/مسعر/i, /\bcalorim[èe]tre\b/i],
    fr: 'CALORIMÈTRE DIDACTIQUE COMPLET',
    ar: 'مسعر حراري مخبري متكامل',
  },
  {
    patterns: [/مقطر\s*(الماء|ماء)?/i, /جهاز\s*تقطير\s*الماء/i, /\bdistillateur\b/i],
    fr: 'DISTILLATEUR D’EAU DE LABORATOIRE',
    ar: 'جهاز تقطير الماء المخبري',
  },
  {
    patterns: [/مضخة\s*(تفريغ|تخلية|فراغ)/i, /pompe\s*[àa]\s*vide/i],
    fr: 'POMPE À VIDE DE LABORATOIRE',
    ar: 'مضخة تخلية وتفريغ الهواء',
  },
  {
    patterns: [/ناقوس\s*(مفرغ|زجاجي)/i, /جرس\s*زجاجي/i, /cloche\s*[àa]\s*vide/i],
    fr: 'CLOCHE À VIDE EN VERRE SUR PLATINE',
    ar: 'ناقوس زجاجي للتفريغ على صفيحة',
  },

  // Optique & Mécanique
  {
    patterns: [/بنك\s*بصري/i, /سكة\s*بصرية/i, /منضدة\s*بصرية/i, /banc\s*d['’]optique/i],
    fr: 'BANC D’OPTIQUE COMPLET AVEC ACCESSOIRES',
    ar: 'منضدة بصرية متكاملة مع الملحقات',
  },
  {
    patterns: [/حوض\s*(الأمواج|الموجات)/i, /cuve\s*[àa]\s*ondes/i],
    fr: 'CUVE À ONDES POUR OPTIQUE ET MÉCANIQUE',
    ar: 'حوض الأمواج البصري والميكانيكي',
  },
  {
    patterns: [/منضدة\s*(هوائية|وسادة\s*هوائية)/i, /نضد\s*هوائي/i, /banc\s*[àa]\s*coussin\s*d['’]air/i],
    fr: 'BANC À COUSSIN D’AIR POUR MÉCANIQUE',
    ar: 'نضد هوائي لتجارب الميكانيك',
  },
  {
    patterns: [/منبع\s*(ليزر|ضوئي)/i, /\blaser\b/i],
    fr: 'SOURCE LASER DIDACTIQUE DE LABORATOIRE',
    ar: 'منبع ضوئي ليزري تعليمي',
  },
  {
    patterns: [/موشور/i, /\bprisme\b/i],
    fr: 'PRISME EN VERRE OPTIQUE',
    ar: 'موشور من الزجاج البصري',
  },
  {
    patterns: [/عدس(ة|ات)\s*(مقربة|مفرقة|محدبة|مقعرة)?/i, /\blentille\b/i],
    fr: 'JEU DE LENTILLES OPTIQUES SUR SUPPORT',
    ar: 'مجموعة عدسات بصرية على حوامل',
  },

  // Biologie, Anatomie & Géologie
  {
    patterns: [/هيكل\s*عظمي/i, /\bsquelette\b/i],
    fr: 'MODÈLE ANATOMIQUE DE SQUELETTE HUMAIN',
    ar: 'مجسم تشريحي للهيكل العظمي البشري',
  },
  {
    patterns: [/مجسم\s*(القلب|قلب)/i, /mod[èe]le.*c[œo]ur/i],
    fr: 'MODÈLE ANATOMIQUE DÉMONTABLE DU CŒUR',
    ar: 'مجسم تشريحي للقلب قابل للتفكيك',
  },
  {
    patterns: [/مجسم\s*(الدماغ|المخ)/i, /mod[èe]le.*cerveau/i],
    fr: 'MODÈLE ANATOMIQUE DÉMONTABLE DU CERVEAU',
    ar: 'مجسم تشريحي للدماغ قابل للتفكيك',
  },
  {
    patterns: [/مجسم\s*(العين|عين)/i],
    fr: 'MODÈLE ANATOMIQUE DE L’ŒIL HUMAIN',
    ar: 'مجسم تشريحي للعين البشرية',
  },
  {
    patterns: [/مجسم\s*(الأذن|أذن)/i],
    fr: 'MODÈLE ANATOMIQUE DE L’OREILLE HUMAINE',
    ar: 'مجسم تشريحي للأذن البشرية',
  },
  {
    patterns: [/مجسم\s*(الجذع|جذع|جسم)/i, /\btorse\b/i],
    fr: 'TORSE ANATOMIQUE HUMAIN DÉMONTABLE',
    ar: 'مجسم تشريحي لجذع الإنسان قابل للتفكيك',
  },
  {
    patterns: [/مجسم/i, /نموذج\s*تشريحي/i, /لوحة\s*تشريح/i],
    fr: 'MODÈLE ANATOMIQUE DIDACTIQUE DE BIOLOGIE',
    ar: 'مجسم تشريحي تعليمي للعلوم الطبيعية',
  },
  {
    patterns: [/نموذج\s*(جزيئي|ذري|بلوري)/i, /mod[èe]les?\s*mol[ée]culaires?/i],
    fr: 'COFFRET DE MODÈLES MOLÉCULAIRES',
    ar: 'علبة النماذج الجزيئية والذرية',
  },
  {
    patterns: [/عدة\s*التشريح/i, /حافظة\s*التشريح/i, /trousse\s*de\s*dissection/i],
    fr: 'TROUSSE DE DISSECTION EN ACIER INOXYDABLE',
    ar: 'حافظة أدوات التشريح من الفولاذ المقاوم للصدأ',
  },
  {
    patterns: [/حوض\s*التشريح/i, /صينية\s*تشريح/i, /cuvette\s*[àa]\s*dissection/i],
    fr: 'CUVETTE À DISSECTION POUR SCIENCES NATURELLES',
    ar: 'حوض تشريح لعلوم الطبيعة والحياة',
  },
  {
    patterns: [/صخور/i, /معادن/i, /مستحاثات/i, /collection\s*de\s*(roches|min[ée]raux|fossiles)/i],
    fr: 'COLLECTION DIDACTIQUE DE ROCHES ET MINÉRAUX',
    ar: 'مجموعة تعليمية للصخور والمعادن والمستحاثات',
  },

  // ExAO, Informatique & Supports
  {
    patterns: [/إكزاو/i, /واجهة\s*قياسات/i, /لاقط/i, /ملتقط/i, /\bexao\b/i, /\bcapteur\b/i],
    fr: 'SYSTÈME ET CAPTEURS D’EXPÉRIMENTATION EXAO',
    ar: 'جهاز ولواقط التجريب المدعم بالحاسوب',
  },
  {
    patterns: [/حاسوب/i, /كمبيوتر/i, /micro[\s-]*ordinateur/i, /\bordinateur\b/i, /\bpc\b/i],
    fr: 'MICRO-ORDINATEUR DE TRAVAIL SCIENTIFIQUE',
    ar: 'حاسوب للعمل المخبري والعلمي',
  },
  {
    patterns: [/جهاز\s*(العرض|إسقاط)/i, /داتا\s*شو/i, /vid[ée]oprojecteur/i],
    fr: 'VIDÉOPROJECTEUR MULTIMÉDIA DE LABORATOIRE',
    ar: 'جهاز العرض المرئي التعليمي',
  },
  {
    patterns: [/طابعة/i, /\bimprimante\b/i],
    fr: 'IMPRIMANTE MULTIFONCTION DE LABORATOIRE',
    ar: 'طابعة متعددة الوظائف للمخبر',
  },
  {
    patterns: [/حامل\s*(الأنابيب|أنابيب)/i, /porte[\s-]*tubes/i],
    fr: 'PORTE-TUBES À ESSAIS DE LABORATOIRE',
    ar: 'حامل أنابيب الاختبار',
  },
  {
    patterns: [/حامل\s*(مخبري|معدني|ثلاثي)/i, /ساق\s*و?ملقط/i, /support\s*universel/i],
    fr: 'SUPPORT UNIVERSEL AVEC NOIX ET PINCE',
    ar: 'حامل مخبري شامل مع ملقط التثبيت',
  },

  // Sécurité & Mobilier Technique
  {
    patterns: [/خزانة\s*(الأمان|حفظ|مواد)/i, /armoire\s*de\s*s[ée]curit[ée]/i],
    fr: 'ARMOIRE DE SÉCURITÉ POUR PRODUITS CHIMIQUES',
    ar: 'خزانة الأمان لحفظ المواد الكيميائية',
  },
  {
    patterns: [/مطفأة/i, /\bextincteur\b/i],
    fr: 'EXTINCTEUR D’INCENDIE DE LABORATOIRE',
    ar: 'مطفأة حريق مخبرية',
  },
  {
    patterns: [/دوش\s*(الطوارئ|أمان)/i, /غاسل\s*العيون/i, /douche\s*de\s*s[ée]curit[ée]/i],
    fr: 'DOUCHE DE SÉCURITÉ ET RINCÉ-ŒIL D’URGENCE',
    ar: 'مرش الطوارئ وغاسل العيون الوقائي',
  },
  {
    patterns: [/نظارات\s*(واقية|حماية)/i, /lunettes\s*de\s*protection/i],
    fr: 'LUNETTES DE PROTECTION CHIMIQUE',
    ar: 'نظارات واقية للعمل المخبري',
  },
  {
    patterns: [/مئزر/i, /معطف\s*مخبري/i, /\bblouse\b/i],
    fr: 'BLOUSE DE LABORATOIRE EN COTON',
    ar: 'مئزر مخبري قطني للوقاية',
  },
];

function extractCapacitySuffix(rawText: string): string {
  const match = rawText.match(/\b(\d+(?:[.,]\d+)?\s*(?:ml|l|cl|dl|cm|mm|mg|g|kg|v|a|ma|hz|khz|mhz|w|kw|ohm|Ω))\b/i);
  return match ? match[1].replace(/\s+/g, ' ').toUpperCase() : '';
}

function extractExplicitLatinName(rawText: string): string | null {
  // Ignore isolated unit tokens or model codes; only accept a meaningful French/Latin noun phrase.
  const stripped = rawText
    .replace(/[\u0600-\u06FF]+/g, ' ')
    .replace(/\b\d+(?:[.,]\d+)?\s*(?:ml|l|cl|dl|cm|mm|mg|g|kg|v|a|ma|hz|khz|mhz|w|kw|ohm)\b/gi, ' ')
    .replace(/[()[\]{}\-_—–/|\\:;,]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!stripped) return null;
  const alphaChars = (stripped.match(/[A-Za-zÀ-ÿ]/g) || []).length;
  const words = stripped.split(' ').filter((w) => /[A-Za-zÀ-ÿ]{3,}/.test(w));
  if (alphaChars >= 5 && words.length >= 1) {
    // Reject mere brand/material noise words alone
    const noiseOnly = words.every((w) => /^(pyrex|borosilicate|class|type|modele|model|iso|din|labo|set)$/i.test(w));
    if (!noiseOnly) {
      return stripped.toLocaleUpperCase('fr-FR');
    }
  }
  return null;
}

function cleanDesignationValue(raw: unknown): string {
  const s = String(raw ?? '').trim();
  if (!s || s === '-' || s === '--' || s === '---' || s === '—') return '';
  return s;
}

function resolveSpecificFrenchFromCandidate(
  candidate: string,
  rawType: Equipment['type'] | undefined,
  resolvedType: Equipment['type'],
  typeManuallySet?: boolean
): string | null {
  const trimmed = cleanDesignationValue(candidate);
  if (!trimmed) return null;

  const normalizedHaystack = trimmed.toLowerCase();
  const capacitySuffix = extractCapacitySuffix(trimmed);
  const primaryNameType = classifyEquipmentType({ name: trimmed, rawType });

  const tryMatchGlasswareCatalog = (): string | null => {
    let bestCatalogFr = '';
    let bestCatalogScore = 0;
    for (const tpl of GLASSWARE_CATALOG_DATA) {
      const score = scoreGlasswareCatalogMatch(tpl, normalizedHaystack);
      if (score > bestCatalogScore) {
        bestCatalogScore = score;
        bestCatalogFr = tpl.designationFr;
      }
    }
    if (bestCatalogScore >= 16 && bestCatalogFr) {
      const upper = bestCatalogFr.toLocaleUpperCase('fr-FR');
      if (capacitySuffix && !upper.includes(capacitySuffix)) {
        return `${upper} (${capacitySuffix})`;
      }
      return upper;
    }
    return null;
  };

  const tryMatchLabDictionary = (): string | null => {
    for (const entry of LAB_FRENCH_DICTIONARY) {
      if (entry.patterns.some((rx) => rx.test(normalizedHaystack))) {
        const upper = entry.fr.toLocaleUpperCase('fr-FR');
        if (capacitySuffix && !upper.includes(capacitySuffix)) {
          return `${upper} (${capacitySuffix})`;
        }
        return upper;
      }
    }
    return null;
  };

  const preferGlasswareCatalog =
    resolvedType === 'glassware' || (!typeManuallySet && primaryNameType === 'glassware');

  if (preferGlasswareCatalog) {
    const catalogMatch = tryMatchGlasswareCatalog();
    if (catalogMatch) return catalogMatch;
    const dictMatch = tryMatchLabDictionary();
    if (dictMatch) return dictMatch;
  } else {
    const dictMatch = tryMatchLabDictionary();
    if (dictMatch) return dictMatch;
    if (primaryNameType === 'glassware') {
      const catalogMatch = tryMatchGlasswareCatalog();
      if (catalogMatch) return catalogMatch;
    }
  }

  const latinFromTitle = extractExplicitLatinName(trimmed);
  if (latinFromTitle) {
    return capacitySuffix && !latinFromTitle.includes(capacitySuffix)
      ? `${latinFromTitle} (${capacitySuffix})`
      : latinFromTitle;
  }

  return null;
}

/**
 * Resolves the French designation of an equipment record and strictly formats it
 * in uppercase ("Lettres Capitales d'Imprimerie").
 * Prioritizes database designationFr (التسمية بالفرنسية), then smartNameAr (التسمية المعتمدة),
 * then primary name (تعيين الشيء), then category fallback.
 */
export function resolveEquipmentFrenchDesignation(item: Partial<EquipmentWithOptionalFr>): string {
  const explicitFr = cleanDesignationValue(item.designationFr);
  if (explicitFr) {
    return explicitFr.toLocaleUpperCase('fr-FR');
  }

  const resolvedType = resolveEffectiveEquipmentType(item);
  const smartNameAr = cleanDesignationValue(item.smartNameAr);
  const primaryName = cleanDesignationValue(item.name);

  if (smartNameAr) {
    const matchedFromSmart = resolveSpecificFrenchFromCandidate(
      smartNameAr,
      item.type,
      resolvedType,
      item.typeManuallySet
    );
    if (matchedFromSmart) return matchedFromSmart;
  }

  if (primaryName && primaryName !== smartNameAr) {
    const matchedFromName = resolveSpecificFrenchFromCandidate(
      primaryName,
      item.type,
      resolvedType,
      item.typeManuallySet
    );
    if (matchedFromName) return matchedFromName;
  }

  const capacitySuffix = extractCapacitySuffix(smartNameAr || primaryName);
  return getEquipmentCategoryFrenchFallback(resolvedType, capacitySuffix);
}

function getTypeLabelAr(itemOrType?: Partial<Equipment> | Equipment['type'] | string): string {
  const resolved = !itemOrType
    ? 'other'
    : typeof itemOrType === 'string'
    ? itemOrType
    : resolveEffectiveEquipmentType(itemOrType);

  if (resolved === 'it_exao') {
    return 'عتاد الإعلام الآلي والتجريب المدعم بالحاسوب';
  }
  return getEquipmentTypeLabel(resolved);
}

const LATIN_UNIT_TO_AR: Array<[RegExp, string]> = [
  [/(\d)\s*ml\b/gi, '$1 مل'],
  [/(\d)\s*cl\b/gi, '$1 سل'],
  [/(\d)\s*dl\b/gi, '$1 دسل'],
  [/(\d)\s*l\b/gi, '$1 ل'],
  [/(\d)\s*mm\b/gi, '$1 مم'],
  [/(\d)\s*cm\b/gi, '$1 سم'],
  [/(\d)\s*dm\b/gi, '$1 دسم'],
  [/(\d)\s*km\b/gi, '$1 كم'],
  [/(\d)\s*m\b/gi, '$1 م'],
  [/(\d)\s*mg\b/gi, '$1 مغ'],
  [/(\d)\s*kg\b/gi, '$1 كغ'],
  [/(\d)\s*g\b/gi, '$1 غ'],
  [/(\d)\s*kv\b/gi, '$1 كيلو فولط'],
  [/(\d)\s*mv\b/gi, '$1 ميلي فولط'],
  [/(\d)\s*v\b/gi, '$1 فولط'],
  [/(\d)\s*ka\b/gi, '$1 كيلو أمبير'],
  [/(\d)\s*ma\b/gi, '$1 ميلي أمبير'],
  [/(\d)\s*a\b/gi, '$1 أمبير'],
  [/(\d)\s*mhz\b/gi, '$1 ميغاهرتز'],
  [/(\d)\s*khz\b/gi, '$1 كيلوهرتز'],
  [/(\d)\s*hz\b/gi, '$1 هرتز'],
  [/(\d)\s*kw\b/gi, '$1 كيلوواط'],
  [/(\d)\s*mw\b/gi, '$1 ميلي واط'],
  [/(\d)\s*w\b/gi, '$1 واط'],
  [/(\d)\s*(?:ohm|Ω)\b/gi, '$1 أوم'],
  [/(\d)\s*nm\b/gi, '$1 نانومتر'],
  [/(\d)\s*(?:µm|um)\b/gi, '$1 ميكرومتر'],
  [/°\s*c\b/gi, '°م'],
  [/°\s*f\b/gi, '°ف'],
];

function translateTechnicalTermsAndUnitsToArabic(segment: string): string {
  let out = segment;

  for (const [rx, replacement] of LATIN_UNIT_TO_AR) {
    out = out.replace(rx, replacement);
  }

  out = out
    .replace(/مقياس\s*pH\b/gi, 'مقياس درجة الحموضة')
    .replace(/\bpH[\s-]*متر\b/gi, 'مقياس درجة الحموضة')
    .replace(/\bpH\b/gi, 'درجة الحموضة')
    .replace(/واجهة\s*ExAO\b/gi, 'واجهة التجريب المدعم بالحاسوب')
    .replace(/\bExAO\b/gi, 'التجريب المدعم بالحاسوب')
    .replace(/مولد\s+التوترات\s+المنخفضة\s*\(?\s*GBF\s*\)?/gi, 'مولد التوترات المنخفضة')
    .replace(/\bGBF\b/gi, 'مولد التوترات المنخفضة')
    .replace(/\bCO2\b|CO₂/gi, 'ثنائي أكسيد الكربون')
    .replace(/\bO2\b|O₂/gi, 'الأكسجين')
    .replace(/\bH2O\b/gi, 'الماء')
    .replace(/\bPyrex\b/gi, 'بيريكس')
    .replace(/\bBorosilicate\b/gi, 'البوروسيليكات')
    .replace(/\bSDS\b/gi, 'بطاقة السلامة الكيميائية')
    .replace(/\bPC\b/gi, 'حاسوب')
    .replace(/\bUSB\b/gi, 'منفذ رقمي')
    .replace(/\bLED\b/gi, 'ثنائي ضوئي')
    .replace(/\bLCD\b/gi, 'شاشة رقمية')
    .replace(/\b(?:AC\s*\/\s*DC|CC\s*\/\s*CA)\b/gi, 'تيار متناوب ومستمر')
    .replace(/\bAC\b/gi, 'تيار متناوب')
    .replace(/\bDC\b/gi, 'تيار مستمر');

  // Remove any remaining Latin/French words outside HTML angle tags
  out = out
    .replace(/\([^)]*[A-Za-zÀ-ÿ][^)]*\)/g, (grp) =>
      /[\u0600-\u06FF]/.test(grp) ? grp.replace(/[A-Za-zÀ-ÿ]+/g, ' ') : ''
    )
    .replace(/\[[^\]]*[A-Za-zÀ-ÿ][^\]]*\]/g, (grp) =>
      /[\u0600-\u06FF]/.test(grp) ? grp.replace(/[A-Za-zÀ-ÿ]+/g, ' ') : ''
    )
    .replace(/[A-Za-zÀ-ÿ]+(?:['’\-/][A-Za-zÀ-ÿ]+)*/g, ' ')
    .replace(/\(\s*\)|\[\s*\]/g, ' ')
    .replace(/\s*[-–—/|]+\s*$/g, '')
    .replace(/^\s*[-–—/|]+\s*/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return out;
}

/**
 * Resolves a pure Arabic designation for the DÉSIGNATION (AR) column.
 * Translates French/Latin-only equipment names via catalog/dictionary and converts
 * embedded Latin units/abbreviations into Arabic while preserving angle-bracket tokens for escaping.
 */
export function resolveEquipmentArabicDesignation(item: Partial<EquipmentWithOptionalFr>): string {
  const raw = cleanDesignationValue(item.smartNameAr) || cleanDesignationValue(item.name);
  if (!raw) return 'وسيلة تعليمية';

  const capacityRaw = extractCapacitySuffix(raw);
  const capacityAr = capacityRaw ? translateTechnicalTermsAndUnitsToArabic(capacityRaw) : '';

  if (!/[\u0600-\u06FF]/.test(raw)) {
    const normalized = raw.toLowerCase();
    const resolvedType = resolveEffectiveEquipmentType(item);
    const primaryNameType = classifyEquipmentType({ name: raw, rawType: item.type });

    const tryMatchGlasswareAr = (): string | null => {
      let bestCatalogAr = '';
      let bestCatalogScore = 0;
      for (const tpl of GLASSWARE_CATALOG_DATA) {
        const score = scoreGlasswareCatalogMatch(tpl, normalized);
        if (score > bestCatalogScore) {
          bestCatalogScore = score;
          bestCatalogAr = tpl.nameAr;
        }
      }
      if (bestCatalogScore >= 16 && bestCatalogAr) {
        const cleanAr = translateTechnicalTermsAndUnitsToArabic(bestCatalogAr);
        return capacityAr && !cleanAr.includes(capacityAr) ? `${cleanAr} (${capacityAr})` : cleanAr;
      }
      return null;
    };

    const tryMatchDictionaryAr = (): string | null => {
      for (const entry of LAB_FRENCH_DICTIONARY) {
        if (entry.patterns.some((rx) => rx.test(normalized))) {
          return capacityAr ? `${entry.ar} (${capacityAr})` : entry.ar;
        }
      }
      return null;
    };

    if (resolvedType === 'glassware' || (!item.typeManuallySet && primaryNameType === 'glassware')) {
      const catalogAr = tryMatchGlasswareAr();
      if (catalogAr) return catalogAr;
      const dictAr = tryMatchDictionaryAr();
      if (dictAr) return dictAr;
    } else {
      const dictAr = tryMatchDictionaryAr();
      if (dictAr) return dictAr;
      if (primaryNameType === 'glassware') {
        const catalogAr = tryMatchGlasswareAr();
        if (catalogAr) return catalogAr;
      }
    }

    const fallbackAr = getTypeLabelAr(item);
    return capacityAr ? `${fallbackAr} (${capacityAr})` : fallbackAr;
  }

  // Split around <tag>...</tag> or <...> tokens so XSS-escaped HTML payloads remain testable while plain text becomes purely Arabic
  const segments = raw.split(/(<([A-Za-z][A-Za-z0-9]*)\b[^>]*>[\s\S]*?<\/\2>|<[^>]*>)/g);
  const cleanedParts: string[] = [];
  for (let i = 0; i < segments.length; i += 3) {
    const plain = segments[i];
    if (plain) {
      const ar = translateTechnicalTermsAndUnitsToArabic(plain);
      if (ar) cleanedParts.push(ar);
    }
    const tagBlock = segments[i + 1];
    if (tagBlock) cleanedParts.push(tagBlock);
  }
  const cleaned = cleanedParts.join(' ').replace(/\s{2,}/g, ' ').trim();

  return cleaned || getTypeLabelAr(item);
}

function formatNumberTabular(val: number): string {
  return Number.isFinite(val) ? val.toLocaleString('en-US') : '0';
}

/**
 * Formats the QTÉ / DISP. secondary breakdown label according to each item's status:
 * uses "مفقودة" for missing items and "مسقط" for written-off items instead of "صالح | تالف".
 */
export function formatEquipmentQuantitySplitText(item: Partial<EquipmentWithOptionalFr>): string {
  const qtyTotal = Math.max(0, Number(item.totalQuantity) || 0);
  const qtyBroken = Math.max(0, Number(item.brokenQuantity) || 0);
  const qtyAvail =
    item.availableQuantity !== undefined && item.availableQuantity !== null
      ? Math.max(0, Number(item.availableQuantity) || 0)
      : Math.max(0, qtyTotal - qtyBroken);

  if (item.status === 'missing') {
    const missingQty = qtyAvail > 0 && qtyTotal > qtyAvail ? qtyTotal - qtyAvail : qtyTotal;
    return qtyAvail > 0
      ? `صالح: ${formatNumberTabular(qtyAvail)} | مفقودة: ${formatNumberTabular(missingQty)}`
      : `مفقودة: ${formatNumberTabular(missingQty)}`;
  }

  if (item.status === 'written_off') {
    const writtenOffQty =
      qtyBroken > 0
        ? qtyBroken
        : qtyAvail > 0 && qtyTotal > qtyAvail
        ? qtyTotal - qtyAvail
        : qtyTotal;
    return qtyAvail > 0
      ? `صالح: ${formatNumberTabular(qtyAvail)} | مسقط: ${formatNumberTabular(writtenOffQty)}`
      : `مسقط: ${formatNumberTabular(writtenOffQty)}`;
  }

  if (item.status === 'broken' && qtyAvail === 0) {
    const brokenCount = qtyBroken > 0 ? qtyBroken : qtyTotal;
    return `تالف: ${formatNumberTabular(brokenCount)}`;
  }

  return `صالح: ${formatNumberTabular(qtyAvail)} | تالف: ${formatNumberTabular(qtyBroken)}`;
}

function formatCurrencyDzd(val: number): string {
  if (!Number.isFinite(val) || val <= 0) return '0.00 د.ج';
  return `${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} د.ج`;
}

function formatCurrencyHtmlDzd(val: number): string {
  if (!Number.isFinite(val) || val <= 0) {
    return '<span dir="ltr">0.00</span> <span>د.ج</span>';
  }
  const formatted = val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `<span dir="ltr">${escapeEquipmentHtml(formatted)}</span> <span>د.ج</span>`;
}

function formatPriceHtmlDzd(rawPrice: unknown): string {
  const formatted = formatEquipmentPriceDzd(rawPrice);
  if (!formatted || formatted === '-') return '—';
  const match = formatted.match(/^(.+?)\s*(د\.ج|دج|DA|DZD)$/i);
  if (match) {
    return `<span dir="ltr">${escapeEquipmentHtml(match[1].trim())}</span> <span>${escapeEquipmentHtml(match[2])}</span>`;
  }
  return `<span dir="ltr">${escapeEquipmentHtml(formatted)}</span>`;
}

function keepUnitsTogether(text: string): string {
  return text.replace(/(\d)\s+(ml|l|cl|dl|cm|mm|mg|g|kg|v|a|ma|hz|khz|mhz|w|kw|ohm|Ω)\b/gi, '$1\u00A0$2');
}

/**
 * Generates the official, formal, responsive HTML document for:
 * "سجل الوسائل التعليمية للمؤسسة — النموذج الخاص الكامل"
 */
export function buildEquipmentRegistryCustomHtml({
  items,
  settings = DEFAULT_PRINT_SETTINGS,
  schoolInfo = {},
  generatedDate = new Date(),
  filterSummary,
  documentTitleAr,
  documentTitleFr,
  documentHeaderLabel,
  targetStatus,
}: BuildEquipmentRegistryHtmlParams): string {
  const inst = settings.institution || DEFAULT_PRINT_SETTINGS.institution;
  const layout = settings.layout || DEFAULT_PRINT_SETTINGS.layout;
  const appearance = settings.appearance || DEFAULT_PRINT_SETTINGS.appearance;
  const sig = settings.signatures || DEFAULT_PRINT_SETTINGS.signatures;

  const isBw = appearance.colorMode === 'blackAndWhite';
  const isGrayscale = appearance.colorMode === 'grayscale';
  const isCompact = Boolean(appearance.compactRows);
  const isStriped = appearance.tableStriped !== false;
  const highContrast = Boolean(appearance.highContrastBorders) || appearance.borderStyle === 'high_contrast' || isBw;
  const isDoubleBorder = appearance.borderStyle === 'double_official';
  const isMinimalHeader = inst.headerStyle === 'minimal';

  const scaleMultiplier =
    (layout.fontSizeScale === 'small' ? 0.88 : layout.fontSizeScale === 'large' ? 1.13 : 1) *
    ((layout.customScalePercent || 100) / 100);

  const lineHeightVal =
    layout.lineHeight === 'compact' ? '1.28' : layout.lineHeight === 'relaxed' ? '1.65' : '1.42';

  const marginMm = layout.margins === 'compact' ? 8 : layout.margins === 'spacious' ? 20 : 10;
  const gutterMm = Math.max(0, Math.min(25, Number(layout.gutterMm) || 0));
  const paperSize = (layout.paperSize || 'a4').toUpperCase();
  const pageOrientation = layout.orientation === 'portrait' ? 'portrait' : 'landscape';

  const fontStack =
    layout.fontFamily === 'ManaraDocs'
      ? "'ManaraDocs', 'ManaraDocsAmatti', 'Cairo', 'Amiri', sans-serif"
      : `'${layout.fontFamily || 'Cairo'}', 'Cairo', 'Amiri', 'Segoe UI', Tahoma, sans-serif`;

  const inkPrimary = isBw ? '#000000' : isGrayscale ? '#18181b' : '#1b2b16';
  const accentDark = isBw ? '#000000' : isGrayscale ? '#27272a' : '#243a1d';
  const accentMuted = isBw ? '#333333' : isGrayscale ? '#52525b' : '#4a5c41';
  const headerBg = isBw ? '#ffffff' : isGrayscale ? '#e4e4e7' : '#1f3318';
  const headerText = isBw || isGrayscale ? '#000000' : '#ffffff';
  const subHeaderBg = isBw ? '#f4f4f5' : isGrayscale ? '#f4f4f5' : '#eef3ea';
  const stripeBg = isBw ? '#ffffff' : isGrayscale ? '#f8f8f8' : '#f7f9f5';
  const borderStrong = highContrast ? '#000000' : isGrayscale ? '#71717a' : '#2d4125';
  const borderLight = highContrast ? '#000000' : isGrayscale ? '#d4d4d8' : '#cfd7ca';

  const activeDirectorate = schoolInfo.directorate || inst.directorate || 'مديرية التربية لولاية';
  const activeSchool = schoolInfo.schoolName || inst.school || 'المؤسسة التعليمية';
  const activeCommune = schoolInfo.commune ?? inst.commune ?? '';
  const activeLab = schoolInfo.laboratory || inst.laboratory || 'مخبر العلوم الفيزيائية و العلوم الطبيعية';
  const activeYear = schoolInfo.academicYear || inst.academicYear || getCurrentAcademicYear(generatedDate, true);
  const activeLabRank = resolveActiveLabRank(schoolInfo.jobTitle, sig.labManagerTitle);
  const logoSrc = schoolInfo.logoUrl || inst.customLogoUrl || '/ministry-logo.png';

  const formattedDateAr = generatedDate.toLocaleDateString('ar-DZ', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const formattedDateNumeric = `${generatedDate.getDate().toString().padStart(2, '0')}/${(generatedDate.getMonth() + 1).toString().padStart(2, '0')}/${generatedDate.getFullYear()}`;

  // Aggregate registry KPIs
  let totalUnits = 0;
  let totalEstimatedValue = 0;

  for (const item of items) {
    const qty = Math.max(0, Number(item.totalQuantity) || 0);
    totalUnits += qty;

    const unitPrice = getPriceNumeric(item.price);
    if (unitPrice >= 0) {
      totalEstimatedValue += unitPrice * (qty > 0 ? qty : 1);
    }
  }

  const resolvedStatusScope = resolvePrintStatusScope(
    targetStatus,
    documentTitleAr,
    documentHeaderLabel
  );
  const kpiCards = buildEquipmentRegistryKpiCards(items, resolvedStatusScope);
  const kpiStripAriaLabel = resolvedStatusScope
    ? `ملخص قائمة ${getEquipmentStatusLabel(resolvedStatusScope)}`
    : 'ملخص الجرد';

  // Dynamic Signers list honoring PrintSettings signature toggles
  const resolvedSigners: Array<{ title: string; subtitle: string; className: string }> = [];
  if (sig.showLabManager !== false) {
    resolvedSigners.push({
      title: activeLabRank,
      subtitle: '(الختم والإمضاء)',
      className: 'eq-reg-sig-lab',
    });
  }
  if (sig.signersCount !== 1 && sig.showNazir !== false) {
    resolvedSigners.push({
      title: (sig.nazirTitle || 'الناظر').replace(/ناظر\s*الدروس/g, 'الناظر'),
      subtitle: '(الختم والإمضاء)',
      className: 'eq-reg-sig-nazir',
    });
  }
  if (sig.showEconomist) {
    resolvedSigners.push({
      title: (sig.economistTitle || 'المقتصد / المسير المالي').trim() || 'المقتصد / المسير المالي',
      subtitle: '(الختم والإمضاء)',
      className: 'eq-reg-sig-economist',
    });
  }
  if (sig.showTeacher) {
    resolvedSigners.push({
      title: sig.teacherTitle || 'الأستاذ مسؤول المادة',
      subtitle: '(الختم والإمضاء)',
      className: 'eq-reg-sig-teacher',
    });
  }
  if (sig.showInspector) {
    resolvedSigners.push({
      title: sig.inspectorTitle || 'مفتش المادة / التسيير المالي',
      subtitle: '(الختم والإمضاء)',
      className: 'eq-reg-sig-inspector',
    });
  }
  if (sig.signersCount !== 1 && sig.showPrincipal !== false) {
    resolvedSigners.push({
      title: sig.principalTitle || 'مدير(ة) المؤسسة',
      subtitle: '(الختم والإمضاء)',
      className: 'eq-reg-sig-principal',
    });
  }

  const visibleSigners = sig.showSignatures === false ? [] : resolvedSigners;

  const tableRowsHtml = items
    .map((item, idx) => {
      const displayNameAr = resolveEquipmentArabicDesignation(item);
      const frenchDesignation = resolveEquipmentFrenchDesignation(item);
      const typeAr = getTypeLabelAr(item);
      const regDate = String(item.registrationDate || item.foundationalInventory || '').trim();
      const decennial = String(item.decennialReview || '').trim();
      const sourceStr = String(item.source || item.supplier || '').trim();
      const qtyTotal = Math.max(0, Number(item.totalQuantity) || 0);
      const qtySplitText = formatEquipmentQuantitySplitText(item);

      const unitPriceNumeric = getPriceNumeric(item.price);
      const unitPriceHtml = formatPriceHtmlDzd(item.price);
      const lineTotalHtml =
        unitPriceNumeric >= 0 && qtyTotal > 1
          ? formatCurrencyHtmlDzd(unitPriceNumeric * qtyTotal)
          : '';

      const statusLabel = getEquipmentStatusLabel(item.status);
      const isAlertStatus =
        item.status === 'broken' || item.status === 'written_off' || item.status === 'missing';
      const isWarnStatus =
        item.status === 'maintenance' || item.status === 'needs_inspection';
      const statusBadgeClass = isBw
        ? 'eq-reg-badge eq-reg-badge-bw'
        : isAlertStatus
        ? 'eq-reg-badge eq-reg-badge-danger'
        : isWarnStatus
        ? 'eq-reg-badge eq-reg-badge-warn'
        : 'eq-reg-badge eq-reg-badge-ok';

      const exitText = String(item.exitDate || '').trim();
      const cleanCal = (val: unknown): string => {
        const s = String(val ?? '').trim();
        return s && s !== '-' && s !== '---' ? s : '';
      };
      const lastCal = cleanCal(item.lastCalibration);
      const nextCal = cleanCal(item.nextCalibration);
      const calibrationParts: string[] = [];
      if (lastCal) calibrationParts.push(`آخر معايرة: ${lastCal}`);
      if (nextCal) calibrationParts.push(`قادمة: ${nextCal}`);

      const notesText =
        item.notes && item.notes.trim() && item.notes.trim() !== '-' && item.notes.trim() !== '---'
          ? item.notes.trim()
          : '';
      const notesPieces: string[] = notesText ? [notesText] : [];

      return `
        <tr>
          <td class="eq-reg-num">${(idx + 1).toString().padStart(2, '0')}</td>
          <td class="eq-reg-serial"><span dir="ltr">${escapeEquipmentHtml(item.serialNumber || '—')}</span></td>
          <td class="eq-reg-dates">
            <div class="eq-reg-date-main" dir="ltr">${escapeEquipmentHtml(regDate || '—')}</div>
            ${decennial ? `<div class="eq-reg-sub">عشرية: ${escapeEquipmentHtml(decennial)}</div>` : ''}
          </td>
          <td class="eq-reg-name-ar">
            <div class="eq-reg-ar-title">${escapeEquipmentHtml(keepUnitsTogether(displayNameAr))}</div>
            <div class="eq-reg-sub">${escapeEquipmentHtml(typeAr)}</div>
          </td>
          <td class="eq-reg-name-fr" dir="ltr">
            <div class="eq-reg-fr-title">${escapeEquipmentHtml(frenchDesignation)}</div>
          </td>
          <td class="eq-reg-qty">
            <div class="eq-reg-qty-total">${formatNumberTabular(qtyTotal)}</div>
            <div class="eq-reg-qty-split">${escapeEquipmentHtml(qtySplitText)}</div>
          </td>
          <td class="eq-reg-source">${escapeEquipmentHtml(sourceStr || '—')}</td>
          <td class="eq-reg-price">
            <div class="eq-reg-price-unit">${unitPriceHtml}</div>
            ${lineTotalHtml ? `<div class="eq-reg-sub">الإجمالي: ${lineTotalHtml}</div>` : ''}
          </td>
          <td class="eq-reg-location">${escapeEquipmentHtml(item.location || '—')}</td>
          <td class="eq-reg-status">
            <span class="${statusBadgeClass}">${escapeEquipmentHtml(statusLabel)}</span>
            ${exitText && exitText !== '-' && exitText !== '---' ? `<div class="eq-reg-exit" dir="ltr">خروج: ${escapeEquipmentHtml(exitText)}</div>` : ''}
            ${calibrationParts.length > 0 ? `<div class="eq-reg-sub">${escapeEquipmentHtml(calibrationParts.join(' · '))}</div>` : ''}
          </td>
          <td class="eq-reg-notes">${escapeEquipmentHtml(notesPieces.join(' — ') || '—')}</td>
        </tr>
      `;
    })
    .join('');

  const emptyRowHtml = `
    <tr>
      <td colspan="11" class="eq-reg-empty">لا توجد وسائل تعليمية مسجلة مطابقة لمعايير العرض الحالية</td>
    </tr>
  `;

  return `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8" />
  <title>${escapeEquipmentHtml(documentTitleAr || 'سجل الوسائل التعليمية للمؤسسة')} — ${escapeEquipmentHtml(activeSchool)}</title>
  <style>
    @page {
      size: ${paperSize} ${pageOrientation};
      margin: ${marginMm}mm;
    }
    ${gutterMm > 0 ? `
    @page :left {
      margin-right: ${marginMm + gutterMm}mm;
      margin-left: ${marginMm}mm;
    }
    @page :right {
      margin-left: ${marginMm + gutterMm}mm;
      margin-right: ${marginMm}mm;
    }
    ` : ''}
    .eq-reg-sheet {
      width: 100%;
      color: ${inkPrimary};
      font-family: ${fontStack};
      font-size: ${9.2 * scaleMultiplier}pt;
      line-height: ${lineHeightVal};
      direction: rtl;
      background: #ffffff;
    }
    .eq-reg-header {
      border-bottom: 2px solid ${borderStrong};
      padding-bottom: 7px;
      margin-bottom: 8px;
    }
    .eq-reg-republic {
      text-align: center;
      font-family: 'Amiri', 'Cairo', serif;
      font-size: ${12.5 * scaleMultiplier}pt;
      font-weight: 800;
      color: ${inkPrimary};
      margin: 0;
      letter-spacing: 0.2px;
    }
    .eq-reg-ministry {
      text-align: center;
      font-family: 'Amiri', 'Cairo', serif;
      font-size: ${10.5 * scaleMultiplier}pt;
      font-weight: 700;
      color: ${accentMuted};
      margin: 1px 0 6px;
    }
    .eq-reg-header-grid {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      font-size: ${8.8 * scaleMultiplier}pt;
    }
    .eq-reg-header-right {
      flex: 1.25;
      text-align: right;
      line-height: 1.55;
      font-weight: 700;
    }
    .eq-reg-header-center {
      flex: 0.45;
      text-align: center;
    }
    .eq-reg-logo {
      height: 46px;
      max-width: 60px;
      object-fit: contain;
    }
    .eq-reg-header-left {
      flex: 1.2;
      text-align: left;
      line-height: 1.5;
      border: 1px solid ${borderLight};
      background: ${subHeaderBg};
      padding: 5px 9px;
      border-radius: 3px;
      font-size: ${8.2 * scaleMultiplier}pt;
    }
    .eq-reg-header-left-row {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      direction: rtl;
    }
    .eq-reg-banner {
      background: ${headerBg};
      color: ${headerText};
      border: ${isBw || isGrayscale ? `1.5px solid ${borderStrong}` : 'none'};
      ${isDoubleBorder ? `outline: 3px double ${borderStrong}; outline-offset: 2px;` : ''}
      padding: 7px 14px;
      margin: 8px 0;
      text-align: center;
      border-radius: 3px;
    }
    .eq-reg-banner-ar {
      font-size: ${13.5 * scaleMultiplier}pt;
      font-weight: 900;
      margin: 0;
      letter-spacing: 0.2px;
    }
    .eq-reg-banner-fr {
      font-size: ${8.5 * scaleMultiplier}pt;
      font-weight: 700;
      letter-spacing: 0.8px;
      text-transform: uppercase;
      opacity: ${isBw ? '1' : '0.92'};
      margin-top: 2px;
    }
    .eq-reg-banner-meta {
      font-size: ${7.8 * scaleMultiplier}pt;
      margin-top: 2px;
      opacity: 0.9;
    }
    .eq-reg-kpi-strip {
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 6px;
      margin-bottom: 8px;
    }
    .eq-reg-kpi {
      border: 1px solid ${borderLight};
      border-top: 2.5px solid ${borderStrong};
      background: ${isBw ? '#ffffff' : subHeaderBg};
      padding: 4px 6px;
      text-align: center;
      border-radius: 2px;
    }
    .eq-reg-kpi-label {
      font-size: ${7.3 * scaleMultiplier}pt;
      color: ${accentMuted};
      font-weight: 700;
      margin-bottom: 1px;
    }
    .eq-reg-kpi-val {
      font-size: ${10.5 * scaleMultiplier}pt;
      font-weight: 900;
      color: ${inkPrimary};
      font-variant-numeric: tabular-nums;
    }
    .eq-reg-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      font-size: ${isCompact ? 7.6 * scaleMultiplier : 8.2 * scaleMultiplier}pt;
      border: ${isDoubleBorder ? `3px double ${borderStrong}` : `1.5px solid ${borderStrong}`};
    }
    .eq-reg-table thead {
      display: table-header-group;
    }
    .eq-reg-table tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .eq-reg-table th {
      background: ${headerBg};
      color: ${headerText};
      border: 1px solid ${highContrast ? '#000000' : isBw || isGrayscale ? borderStrong : '#344c2b'};
      padding: ${isCompact ? '4px 3px' : '6px 4px'};
      text-align: center;
      font-weight: 800;
      vertical-align: middle;
      line-height: 1.25;
      word-wrap: break-word;
    }
    .eq-reg-th-sub {
      display: block;
      font-size: ${6.7 * scaleMultiplier}pt;
      font-weight: 700;
      opacity: 0.9;
      margin-top: 2px;
      letter-spacing: 0.3px;
      direction: ltr;
      unicode-bidi: embed;
    }
    .eq-reg-th-sub-upper {
      text-transform: uppercase;
    }
    .eq-reg-table td {
      border: 1px solid ${borderLight};
      padding: ${isCompact ? '3px 4px' : '5px 5px'};
      vertical-align: middle;
      background: #ffffff;
      word-wrap: break-word;
      overflow-wrap: break-word;
    }
    ${isStriped ? `
    .eq-reg-table tbody tr:nth-child(even) td {
      background: ${stripeBg};
    }
    ` : ''}
    .eq-reg-num {
      text-align: center;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      color: ${accentMuted};
    }
    .eq-reg-serial {
      text-align: center;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      color: ${accentDark};
    }
    .eq-reg-dates {
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
    .eq-reg-date-main {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-weight: 700;
    }
    .eq-reg-name-ar {
      text-align: right;
    }
    .eq-reg-ar-title {
      font-weight: 800;
      color: ${inkPrimary};
    }
    .eq-reg-name-fr {
      text-align: left;
      direction: ltr;
    }
    .eq-reg-fr-title {
      font-family: 'Cairo', 'Segoe UI', Arial, sans-serif;
      font-weight: 800;
      font-size: ${isCompact ? 7.3 * scaleMultiplier : 7.8 * scaleMultiplier}pt;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      line-height: 1.3;
      color: ${inkPrimary};
    }
    .eq-reg-qty {
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
    .eq-reg-qty-total {
      font-weight: 900;
      font-size: ${9.2 * scaleMultiplier}pt;
    }
    .eq-reg-qty-split {
      font-size: ${6.7 * scaleMultiplier}pt;
      color: ${accentMuted};
      margin-top: 1px;
    }
    .eq-reg-source,
    .eq-reg-location {
      text-align: center;
      font-weight: 600;
    }
    .eq-reg-price {
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
    .eq-reg-price-unit {
      font-weight: 800;
    }
    .eq-reg-status {
      text-align: center;
    }
    .eq-reg-badge {
      display: inline-block;
      padding: 1.5px 6px;
      border-radius: 3px;
      font-size: ${7.1 * scaleMultiplier}pt;
      font-weight: 800;
      border: 1px solid transparent;
    }
    .eq-reg-badge-ok {
      background: #ecfdf5;
      color: #065f46;
      border-color: #a7f3d0;
    }
    .eq-reg-badge-warn {
      background: #fffbeb;
      color: #92400e;
      border-color: #fde68a;
    }
    .eq-reg-badge-danger {
      background: #fef2f2;
      color: #991b1b;
      border-color: #fecaca;
    }
    .eq-reg-badge-bw {
      background: #ffffff;
      color: #000000;
      border-color: #000000;
    }
    .eq-reg-exit {
      margin-top: 2px;
      font-size: ${6.9 * scaleMultiplier}pt;
      font-weight: 800;
      color: ${isBw ? '#000000' : '#991b1b'};
    }
    .eq-reg-sub {
      font-size: ${6.7 * scaleMultiplier}pt;
      color: ${accentMuted};
      margin-top: 1px;
      line-height: 1.25;
    }
    .eq-reg-notes {
      text-align: right;
      font-size: ${7.3 * scaleMultiplier}pt;
      color: ${inkPrimary};
      line-height: 1.3;
    }
    .eq-reg-empty {
      text-align: center;
      padding: 20px;
      font-weight: 700;
      color: ${accentMuted};
    }
    .eq-reg-closing {
      margin-top: 9px;
      border: 1px solid ${borderLight};
      border-right: 3px solid ${borderStrong};
      background: ${isBw ? '#ffffff' : subHeaderBg};
      padding: 8px 14px;
      font-size: ${8.2 * scaleMultiplier}pt;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .eq-reg-closing-note {
      font-weight: 700;
      color: ${inkPrimary};
    }
    .eq-reg-closing-date {
      font-weight: 800;
      white-space: nowrap;
      color: ${accentDark};
    }
    .eq-reg-signatures {
      margin-top: 10px;
      display: flex;
      justify-content: space-between;
      gap: 10px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .eq-reg-sig-card {
      flex: 1;
      border: 1px solid ${borderLight};
      border-radius: 3px;
      padding: 6px 8px;
      text-align: center;
      min-height: ${sig.reserveStampSpace ? '76px' : '58px'};
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: #ffffff;
    }
    .eq-reg-sig-title {
      font-weight: 800;
      font-size: ${8.8 * scaleMultiplier}pt;
      color: ${inkPrimary};
    }
    .eq-reg-sig-sub {
      font-size: ${7.2 * scaleMultiplier}pt;
      color: ${accentMuted};
      margin-top: 1px;
    }
    .eq-reg-stamp-zone {
      margin: 6px auto 0;
      width: 48px;
      height: 48px;
      border: 1px dashed ${borderLight};
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 6.5pt;
      color: ${accentMuted};
    }
    @media print {
      .eq-reg-sheet {
        padding: 0;
      }
      .eq-reg-table th,
      .eq-reg-banner,
      .eq-reg-kpi {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
    }
  </style>
</head>
<body>
  <div class="eq-reg-sheet">
    ${!isMinimalHeader ? `
    <header class="eq-reg-header official-header">
      ${inst.showRepublicHeader !== false ? `<h2 class="eq-reg-republic republic-title">${escapeEquipmentHtml(inst.country)}</h2>` : ''}
      ${inst.showMinistry !== false ? `<h3 class="eq-reg-ministry ministry-title">${escapeEquipmentHtml(inst.ministry)}</h3>` : ''}
      <div class="eq-reg-header-grid">
        ${inst.showInstitutionDetails !== false ? `
        <div class="eq-reg-header-right">
          <div>${escapeEquipmentHtml(activeDirectorate)}</div>
          <div>${escapeEquipmentHtml(formatSchoolWithCommune(activeSchool, activeCommune))}</div>
          <div>المخبر / المصلحة: ${escapeEquipmentHtml(activeLab)}</div>
        </div>
        ` : '<div class="eq-reg-header-right"></div>'}

        ${inst.showLogo !== false ? `
        <div class="eq-reg-header-center">
          <img src="${escapeEquipmentHtml(logoSrc)}" alt="شعار الوزارة" class="eq-reg-logo" />
        </div>
        ` : ''}

        <div class="eq-reg-header-left">
          <div class="eq-reg-header-left-row">
            <strong>الوثيقة:</strong>
            <span>${escapeEquipmentHtml(documentHeaderLabel || 'سجل الجرد العام للوسائل التعليمية')}</span>
          </div>
          <div class="eq-reg-header-left-row">
            <strong>السنة الدراسية:</strong>
            <span dir="ltr">${escapeEquipmentHtml(activeYear)}</span>
          </div>
          ${inst.showDate !== false ? `
          <div class="eq-reg-header-left-row">
            <strong>تاريخ التحرير:</strong>
            <span dir="ltr">${escapeEquipmentHtml(formattedDateNumeric)}</span>
          </div>
          ` : ''}
        </div>
      </div>
    </header>
    ` : ''}

    <div class="eq-reg-banner title-banner">
      <h1 class="eq-reg-banner-ar">${escapeEquipmentHtml(documentTitleAr || 'سجل الوسائل التعليمية للمؤسسة')}</h1>
      <div class="eq-reg-banner-fr">${escapeEquipmentHtml(documentTitleFr || 'REGISTRE OFFICIEL D’INVENTAIRE GÉNÉRAL DU MATÉRIEL DIDACTIQUE')}</div>
      ${filterSummary ? `<div class="eq-reg-banner-meta">${escapeEquipmentHtml(filterSummary)}</div>` : ''}
    </div>

    <section
      class="eq-reg-kpi-strip"
      style="grid-template-columns: repeat(${kpiCards.length}, minmax(0, 1fr));"
      aria-label="${escapeEquipmentHtml(kpiStripAriaLabel)}"
    >
      ${kpiCards
        .map(
          (card) => `
      <div class="eq-reg-kpi">
        <div class="eq-reg-kpi-label">${escapeEquipmentHtml(card.label)}</div>
        <div class="eq-reg-kpi-val">${card.valueHtml}</div>
      </div>`
        )
        .join('')}
    </section>

    <table class="eq-reg-table">
      <colgroup>
        <col style="width: 3%;" />
        <col style="width: 7%;" />
        <col style="width: 8%;" />
        <col style="width: 15%;" />
        <col style="width: 19%;" />
        <col style="width: 8%;" />
        <col style="width: 8%;" />
        <col style="width: 8%;" />
        <col style="width: 7%;" />
        <col style="width: 8%;" />
        <col style="width: 9%;" />
      </colgroup>
      <thead>
        <tr>
          <th>#</th>
          <th>رقم التسجيل<span class="eq-reg-th-sub">N° INV.</span></th>
          <th>تاريخ التكفل بالتسجيل<span class="eq-reg-th-sub">PRISE EN CHARGE</span></th>
          <th>تعيين الشيء<span class="eq-reg-th-sub">DÉSIGNATION (AR)</span></th>
          <th>تعيين الشيء<span class="eq-reg-th-sub eq-reg-th-sub-upper">DÉSIGNATION (FR)</span></th>
          <th>الكميات<span class="eq-reg-th-sub">QTÉ / DISP.</span></th>
          <th>المصدر / الممون<span class="eq-reg-th-sub">ORIGINE</span></th>
          <th>القيمة (د.ج)<span class="eq-reg-th-sub">VALEUR (DA)</span></th>
          <th>التعيين (الموقع)<span class="eq-reg-th-sub">AFFECTATION</span></th>
          <th>الحالة وخروجه<span class="eq-reg-th-sub">ÉTAT / SORTIE</span></th>
          <th>ملاحظات ومواصفات<span class="eq-reg-th-sub">OBSERVATIONS</span></th>
        </tr>
      </thead>
      <tbody>
        ${items.length > 0 ? tableRowsHtml : emptyRowHtml}
      </tbody>
    </table>

    <div class="eq-reg-closing">
      <div class="eq-reg-closing-note">
        حُصر وأُوقف هذا السجل الرسمي للوسائل التعليمية عند البند رقم (${formatNumberTabular(items.length)})، بمجموع (${formatNumberTabular(totalUnits)}) وحدة وبقيمة مالية إجمالية قدرها (${escapeEquipmentHtml(formatCurrencyDzd(totalEstimatedValue))}).${sig.customDisclaimer ? ` — ${escapeEquipmentHtml(sig.customDisclaimer)}` : ''}
      </div>
      <div class="eq-reg-closing-date">
        حرر بـ ${escapeEquipmentHtml(activeCommune || activeSchool)} في: ${escapeEquipmentHtml(formattedDateAr)}
      </div>
    </div>

    ${visibleSigners.length > 0 ? `
    <section class="eq-reg-signatures signatures-section">
      ${visibleSigners.map((signer) => `
      <div class="eq-reg-sig-card ${signer.className}">
        <div>
          <div class="eq-reg-sig-title">${escapeEquipmentHtml(signer.title)}</div>
          <div class="eq-reg-sig-sub">${escapeEquipmentHtml(signer.subtitle)}</div>
        </div>
        ${sig.reserveStampSpace ? `<div class="eq-reg-stamp-zone">الختم والإمضاء</div>` : `<div style="height: 20px;"></div>`}
      </div>
      `).join('')}
    </section>
    ` : ''}
  </div>
</body>
</html>
  `.trim();
}
