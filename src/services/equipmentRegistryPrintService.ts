import { GLASSWARE_CATALOG_DATA, scoreGlasswareCatalogMatch } from '../data/glasswareCatalogData';
import { formatSchoolWithCommune, getCurrentAcademicYear, resolveActiveLabRank } from '../lib/utils';
import { Equipment, getEquipmentStatusLabel } from '../types/equipment';
import { DEFAULT_PRINT_SETTINGS, PrintSettings } from '../types/printSettings';
import {
  escapeEquipmentHtml,
  formatEquipmentPriceDzd,
  getPriceNumeric,
} from '../utils/equipmentSort';
import { BASE_RTL_PRINT_CSS, escapePrintHtml } from './printCore';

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
}

interface LabFrenchEntry {
  patterns: RegExp[];
  fr: string;
}

const LAB_FRENCH_DICTIONARY: LabFrenchEntry[] = [
  // Microscopes & Optique Biologique
  {
    patterns: [/مجهر\s*(رقمي|إلكتروني|كاميرا)/i, /microscope\s*(num[ée]rique|[ée]lectronique)/i],
    fr: 'MICROSCOPE NUMÉRIQUE À CAMÉRA INTÉGRÉE',
  },
  {
    patterns: [/مجهر\s*(ضوئي|ثنائي|أحادي|بيولوجي|مخبري)?/i, /ميكروسكوب/i, /\bmicroscope\b/i],
    fr: 'MICROSCOPE OPTIQUE BINOCULAIRE DE LABORATOIRE',
  },
  {
    patterns: [/مكبرة\s*(ثنائية|زوجية|العين)?/i, /عدسة\s*مكبرة/i, /\bloupe\b/i],
    fr: 'LOUPE BINOCULAIRE STÉRÉOSCOPIQUE',
  },
  {
    patterns: [/شرائح\s*(مجهرية|زجاجية|جاهزة)/i, /لصاقات/i, /lames?\s*(pr[ée]par[ée]es|porte-objet)/i],
    fr: 'COFFRET DE LAMES PRÉPARÉES POUR MICROSCOPIE',
  },

  // Électricité, Électronique & Physique
  {
    patterns: [/راسم\s*(الاهتزاز|الذبذبات|المهبطي)/i, /أوسيلوسكوب/i, /\boscilloscope\b/i],
    fr: 'OSCILLOSCOPE BI-COURBE DE LABORATOIRE',
  },
  {
    patterns: [/مولد\s*(التوترات|الترددات|الإشارات)?\s*(المنخفضة)?/i, /\bgbf\b/i, /g[ée]n[ée]rateur\s*basses?\s*fr[ée]quences?/i],
    fr: 'GÉNÉRATEUR DE BASSES FRÉQUENCES (GBF)',
  },
  {
    patterns: [/منبع\s*تغذية/i, /مولد\s*(تيار|كهربائي)?\s*(مستمر|متناوب|مقنن|متغير)?/i, /alimentation\s*(stabilis[ée]e|continue)/i],
    fr: 'ALIMENTATION ÉLECTRIQUE STABILISÉE (CC / CA)',
  },
  {
    patterns: [/مولد/i, /g[ée]n[ée]rateur/i],
    fr: 'GÉNÉRATEUR ÉLECTRIQUE DIDACTIQUE',
  },
  {
    patterns: [/متعدد\s*القياسات/i, /ملتيمتر/i, /\bmultim[èe]tre\b/i],
    fr: 'MULTIMÈTRE NUMÉRIQUE DE PRÉCISION',
  },
  {
    patterns: [/أمبير\s*متر/i, /امبيرمتر/i, /\bamp[èe]rem[èe]tre\b/i],
    fr: 'AMPÈREMÈTRE DE LABORATOIRE',
  },
  {
    patterns: [/فولط\s*متر/i, /فولتمتر/i, /\bvoltm[èe]tre\b/i],
    fr: 'VOLTMÈTRE DE LABORATOIRE',
  },
  {
    patterns: [/أوم\s*متر/i, /\bohmm[èe]tre\b/i],
    fr: 'OHMMÈTRE DE PRÉCISION',
  },
  {
    patterns: [/غلفانومتر/i, /جلفانومتر/i, /\bgalvanom[èe]tre\b/i],
    fr: 'GALVANOMÈTRE SENSIBLE DE DÉMONSTRATION',
  },
  {
    patterns: [/واطمتر/i, /\bwattm[èe]tre\b/i],
    fr: 'WATTMÈTRE ÉLECTRODYNAMIQUE',
  },
  {
    patterns: [/محول\s*(كهربائي|قابل\s*للتفكيك)?/i, /\btransformateur\b/i],
    fr: 'TRANSFORMATEUR ÉLECTRIQUE DÉMONTABLE',
  },
  {
    patterns: [/معدلة/i, /ريوسطا/i, /\brh[ée]ostat\b/i],
    fr: 'RHÉOSTAT À CURSEUR DE LABORATOIRE',
  },
  {
    patterns: [/علبة\s*(المقاومات|مقاومات)/i, /مقاومة\s*(عيارية|كهربائية)?/i, /bo[îi]te\s*de\s*r[ée]sistances/i],
    fr: 'BOÎTE DE RÉSISTANCES ÉTALONS',
  },
  {
    patterns: [/علبة\s*(المكثفات|مكثفات)/i, /مكثف(ة)?/i, /\bcondensateur\b/i],
    fr: 'BOÎTE DE CAPACITÉS / CONDENSATEUR DE LABORATOIRE',
  },
  {
    patterns: [/وشيعة/i, /وشائع/i, /\bbobine\b/i],
    fr: 'BOBINE D’INDUCTION ÉLECTROMAGNÉTIQUE',
  },
  {
    patterns: [/قاطعة/i, /مبدلة/i, /\binterrupteur\b/i, /\bcommutateur\b/i],
    fr: 'INTERRUPTEUR / COMMUTATEUR SUR SOCLE',
  },
  {
    patterns: [/أسلاك\s*(التوصيل|توصيل)/i, /fils?\s*de\s*connexion/i],
    fr: 'JEU DE FILS DE CONNEXION À FICHES BANANES',
  },
  {
    patterns: [/حامل\s*مصباح/i, /مصباح\s*(كهربائي|توهج)?/i, /\blampe\b/i],
    fr: 'LAMPE SUR SUPPORT AVEC DOUILLE DE SÉCURITÉ',
  },
  {
    patterns: [/لوحة\s*(التجارب|التركيب|إلكترونية)/i, /breadboard/i, /plaque\s*d'essais/i],
    fr: 'PLAQUE D’ESSAIS POUR MONTAGES ÉLECTRONIQUES',
  },
  {
    patterns: [/مغناطيس/i, /\baimant\b/i],
    fr: 'AIMANT DROIT ET EN FER À CHEVAL',
  },
  {
    patterns: [/إبرة\s*ممغنطة/i, /بوصلة/i, /aiguille\s*aimant[ée]e/i, /\bboussole\b/i],
    fr: 'AIGUILLE AIMANTÉE SUR PIVOT / BOUSSOLE',
  },

  // Mesure, Chimie Analytique & Appareils Scientifiques
  {
    patterns: [/ph[\s-]*متر/i, /قياس\s*(الـ\s*)?ph/i, /حموضة/i, /\bph[\s-]*m[èe]tre\b/i],
    fr: 'PH-MÈTRE NUMÉRIQUE AVEC ÉLECTRODE COMBINÉE',
  },
  {
    patterns: [/الناقلية/i, /كونداكتيمتر/i, /\bconductim[èe]tre\b/i],
    fr: 'CONDUCTIMÈTRE NUMÉRIQUE DE LABORATOIRE',
  },
  {
    patterns: [/أكسيمتر/i, /الأكسجين\s*المذاب/i, /\boxym[èe]tre\b/i],
    fr: 'OXYMÈTRE NUMÉRIQUE PORTATIF',
  },
  {
    patterns: [/مقياس\s*الطيف/i, /سبكترو/i, /\bspectrophotom[èe]tre\b/i],
    fr: 'SPECTROPHOTOMÈTRE UV-VISIBLE DE LABORATOIRE',
  },
  {
    patterns: [/ميزان\s*(إلكتروني|رقمي|حساس|دقيق)/i, /balance\s*([ée]lectronique|de\s*pr[ée]cision|analytique)/i],
    fr: 'BALANCE ÉLECTRONIQUE DE PRÉCISION',
  },
  {
    patterns: [/ميزان\s*روبرفال/i, /ذو\s*كفتين/i, /balance\s*de\s*roberval/i],
    fr: 'BALANCE DE ROBERVAL À DEUX PLATEAUX',
  },
  {
    patterns: [/ميزان/i, /\bbalance\b/i],
    fr: 'BALANCE DE LABORATOIRE',
  },
  {
    patterns: [/علبة\s*(الأثقال|أثقال|عيارات)/i, /masses?\s*marqu[ée]es?/i],
    fr: 'BOÎTE DE MASSES MARQUÉES ÉTALONS',
  },
  {
    patterns: [/ربيعة/i, /دينامومتر/i, /\bdynamom[èe]tre\b/i],
    fr: 'DYNAMOMÈTRE TUBULAIRE DE PRÉCISION',
  },
  {
    patterns: [/قدم\s*قنوية/i, /ميكرومتر/i, /pied\s*[àa]\s*coulisse/i, /\bmicrom[èe]tre\b/i],
    fr: 'PIED À COULISSE / MICROMÈTRE DE PRÉCISION',
  },
  {
    patterns: [/ميقاتية/i, /ساعة\s*(توقيت|إيقاف)/i, /كرينومتر/i, /\bchronom[èe]tre\b/i],
    fr: 'CHRONOMÈTRE ÉLECTRONIQUE DE LABORATOIRE',
  },
  {
    patterns: [/محرار/i, /ميزان\s*حرارة/i, /ترمومتر/i, /\bthermom[èe]tre\b/i],
    fr: 'THERMOMÈTRE DE LABORATOIRE DE PRÉCISION',
  },
  {
    patterns: [/بارومتر/i, /ضغط\s*جوي/i, /\bbarom[èe]tre\b/i],
    fr: 'BAROMÈTRE ANÉROÏDE DE LABORATOIRE',
  },
  {
    patterns: [/هيغرومتر/i, /مقياس\s*الرطوبة/i, /\bhygrom[èe]tre\b/i],
    fr: 'HYGROMÈTRE DE LABORATOIRE',
  },
  {
    patterns: [/لوكسمتر/i, /شدة\s*الإضاءة/i, /\bluxm[èe]tre\b/i],
    fr: 'LUXMÈTRE NUMÉRIQUE DE LABORATOIRE',
  },
  {
    patterns: [/سونومتر/i, /شدة\s*الصوت/i, /\bsonom[èe]tre\b/i],
    fr: 'SONOMÈTRE NUMÉRIQUE DE PRÉCISION',
  },

  // Chauffage, Agitation, Centrifugation & Traitement
  {
    patterns: [/حمام\s*مائي/i, /bain[\s-]*marie/i],
    fr: 'BAIN-MARIE THERMOSTATÉ DE LABORATOIRE',
  },
  {
    patterns: [/فرن\s*(تجفيف|تعقيم|مخبري)?/i, /إيتوف/i, /\b[ée]tuve\b/i, /\bautoclave\b/i],
    fr: 'ÉTUVE DE SÉCHAGE ET DE STÉRILISATION',
  },
  {
    patterns: [/طرد\s*مركزي/i, /نابذة/i, /\bcentrifugeuse\b/i],
    fr: 'CENTRIFUGEUSE ÉLECTRIQUE DE LABORATOIRE',
  },
  {
    patterns: [/محرك\s*مغناطيسي/i, /خلاط\s*مغناطيسي/i, /مخلاط/i, /agitateur\s*magn[ée]tique/i],
    fr: 'AGITATEUR MAGNÉTIQUE CHAUFFANT',
  },
  {
    patterns: [/صفيحة\s*(تسخين|مسخنة)/i, /plaque\s*chauffante/i],
    fr: 'PLAQUE CHAUFFANTE DE LABORATOIRE',
  },
  {
    patterns: [/موقد\s*(بنزن|غاز)/i, /bec\s*bunsen/i],
    fr: 'BEC BUNSEN À GAZ DE LABORATOIRE',
  },
  {
    patterns: [/مسعر/i, /\bcalorim[èe]tre\b/i],
    fr: 'CALORIMÈTRE DIDACTIQUE COMPLET',
  },
  {
    patterns: [/مقطر\s*(الماء|ماء)?/i, /جهاز\s*تقطير\s*الماء/i, /\bdistillateur\b/i],
    fr: 'DISTILLATEUR D’EAU DE LABORATOIRE',
  },
  {
    patterns: [/مضخة\s*(تفريغ|تخلية|فراغ)/i, /pompe\s*[àa]\s*vide/i],
    fr: 'POMPE À VIDE DE LABORATOIRE',
  },
  {
    patterns: [/ناقوس\s*(مفرغ|زجاجي)/i, /جرس\s*زجاجي/i, /cloche\s*[àa]\s*vide/i],
    fr: 'CLOCHE À VIDE EN VERRE SUR PLATINE',
  },

  // Optique & Mécanique
  {
    patterns: [/بنك\s*بصري/i, /سكة\s*بصرية/i, /منضدة\s*بصرية/i, /banc\s*d['’]optique/i],
    fr: 'BANC D’OPTIQUE COMPLET AVEC ACCESSOIRES',
  },
  {
    patterns: [/حوض\s*(الأمواج|الموجات)/i, /cuve\s*[àa]\s*ondes/i],
    fr: 'CUVE À ONDES POUR OPTIQUE ET MÉCANIQUE',
  },
  {
    patterns: [/منضدة\s*(هوائية|وسادة\s*هوائية)/i, /نضد\s*هوائي/i, /banc\s*[àa]\s*coussin\s*d['’]air/i],
    fr: 'BANC À COUSSIN D’AIR POUR MÉCANIQUE',
  },
  {
    patterns: [/منبع\s*(ليزر|ضوئي)/i, /\blaser\b/i],
    fr: 'SOURCE LASER DIDACTIQUE DE LABORATOIRE',
  },
  {
    patterns: [/موشور/i, /\bprisme\b/i],
    fr: 'PRISME EN VERRE OPTIQUE',
  },
  {
    patterns: [/عدس(ة|ات)\s*(مقربة|مفرقة|محدبة|مقعرة)?/i, /\blentille\b/i],
    fr: 'JEU DE LENTILLES OPTIQUES SUR SUPPORT',
  },

  // Biologie, Anatomie & Géologie
  {
    patterns: [/هيكل\s*عظمي/i, /\bsquelette\b/i],
    fr: 'MODÈLE ANATOMIQUE DE SQUELETTE HUMAIN',
  },
  {
    patterns: [/مجسم\s*(القلب|قلب)/i, /mod[èe]le.*c[œo]ur/i],
    fr: 'MODÈLE ANATOMIQUE DÉMONTABLE DU CŒUR',
  },
  {
    patterns: [/مجسم\s*(الدماغ|المخ)/i, /mod[èe]le.*cerveau/i],
    fr: 'MODÈLE ANATOMIQUE DÉMONTABLE DU CERVEAU',
  },
  {
    patterns: [/مجسم\s*(العين|عين)/i],
    fr: 'MODÈLE ANATOMIQUE DE L’ŒIL HUMAIN',
  },
  {
    patterns: [/مجسم\s*(الأذن|أذن)/i],
    fr: 'MODÈLE ANATOMIQUE DE L’OREILLE HUMAINE',
  },
  {
    patterns: [/مجسم\s*(الجذع|جذع|جسم)/i, /\btorse\b/i],
    fr: 'TORSE ANATOMIQUE HUMAIN DÉMONTABLE',
  },
  {
    patterns: [/مجسم/i, /نموذج\s*تشريحي/i, /لوحة\s*تشريح/i],
    fr: 'MODÈLE ANATOMIQUE DIDACTIQUE DE BIOLOGIE',
  },
  {
    patterns: [/نموذج\s*(جزيئي|ذري|بلوري)/i, /mod[èe]les?\s*mol[ée]culaires?/i],
    fr: 'COFFRET DE MODÈLES MOLÉCULAIRES',
  },
  {
    patterns: [/عدة\s*التشريح/i, /حافظة\s*التشريح/i, /trousse\s*de\s*dissection/i],
    fr: 'TROUSSE DE DISSECTION EN ACIER INOXYDABLE',
  },
  {
    patterns: [/حوض\s*التشريح/i, /صينية\s*تشريح/i, /cuvette\s*[àa]\s*dissection/i],
    fr: 'CUVETTE À DISSECTION POUR SCIENCES NATURELLES',
  },
  {
    patterns: [/صخور/i, /معادن/i, /مستحاثات/i, /collection\s*de\s*(roches|min[ée]raux|fossiles)/i],
    fr: 'COLLECTION DIDACTIQUE DE ROCHES ET MINÉRAUX',
  },

  // ExAO, Informatique & Supports
  {
    patterns: [/إكزاو/i, /واجهة\s*قياسات/i, /لاقط/i, /ملتقط/i, /\bexao\b/i, /\bcapteur\b/i],
    fr: 'SYSTÈME ET CAPTEURS D’EXPÉRIMENTATION EXAO',
  },
  {
    patterns: [/حاسوب/i, /كمبيوتر/i, /micro[\s-]*ordinateur/i, /\bordinateur\b/i, /\bpc\b/i],
    fr: 'MICRO-ORDINATEUR DE TRAVAIL SCIENTIFIQUE',
  },
  {
    patterns: [/جهاز\s*(العرض|إسقاط)/i, /داتا\s*شو/i, /vid[ée]oprojecteur/i],
    fr: 'VIDÉOPROJECTEUR MULTIMÉDIA DE LABORATOIRE',
  },
  {
    patterns: [/طابعة/i, /\bimprimante\b/i],
    fr: 'IMPRIMANTE MULTIFONCTION DE LABORATOIRE',
  },
  {
    patterns: [/حامل\s*(الأنابيب|أنابيب)/i, /porte[\s-]*tubes/i],
    fr: 'PORTE-TUBES À ESSAIS DE LABORATOIRE',
  },
  {
    patterns: [/حامل\s*(مخبري|معدني|ثلاثي)/i, /ساق\s*و?ملقط/i, /support\s*universel/i],
    fr: 'SUPPORT UNIVERSEL AVEC NOIX ET PINCE',
  },

  // Sécurité & Mobilier Technique
  {
    patterns: [/خزانة\s*(الأمان|حفظ|مواد)/i, /armoire\s*de\s*s[ée]curit[ée]/i],
    fr: 'ARMOIRE DE SÉCURITÉ POUR PRODUITS CHIMIQUES',
  },
  {
    patterns: [/مطفأة/i, /\bextincteur\b/i],
    fr: 'EXTINCTEUR D’INCENDIE DE LABORATOIRE',
  },
  {
    patterns: [/دوش\s*(الطوارئ|أمان)/i, /غاسل\s*العيون/i, /douche\s*de\s*s[ée]curit[ée]/i],
    fr: 'DOUCHE DE SÉCURITÉ ET RINCÉ-ŒIL D’URGENCE',
  },
  {
    patterns: [/نظارات\s*(واقية|حماية)/i, /lunettes\s*de\s*protection/i],
    fr: 'LUNETTES DE PROTECTION CHIMIQUE',
  },
  {
    patterns: [/مئزر/i, /معطف\s*مخبري/i, /\bblouse\b/i],
    fr: 'BLOUSE DE LABORATOIRE EN COTON',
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

/**
 * Resolves the French designation of an equipment record and strictly formats it
 * in uppercase ("Lettres Capitales d'Imprimerie").
 */
export function resolveEquipmentFrenchDesignation(item: Partial<EquipmentWithOptionalFr>): string {
  const explicitFr = String(item.designationFr || '').trim();
  if (explicitFr) {
    return explicitFr.toLocaleUpperCase('fr-FR');
  }

  const namePrimary = String(item.smartNameAr || item.name || '').trim();
  const secondaryText = `${item.name || ''} ${item.smartNameAr || ''} ${item.smartDescriptionAr || ''} ${item.imageKeyword || ''}`.trim();
  const normalizedHaystack = `${namePrimary} ${secondaryText}`.toLowerCase();
  const capacitySuffix = extractCapacitySuffix(`${namePrimary} ${item.name || ''}`);

  // 1. Check bilingual glassware/laboratory catalog with positive score threshold (no blind fallback to Bécher)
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

  // 2. Check structured scientific / physics / biology / IT lab equipment dictionary
  for (const entry of LAB_FRENCH_DICTIONARY) {
    if (entry.patterns.some((rx) => rx.test(normalizedHaystack))) {
      const upper = entry.fr.toLocaleUpperCase('fr-FR');
      if (capacitySuffix && !upper.includes(capacitySuffix)) {
        return `${upper} (${capacitySuffix})`;
      }
      return upper;
    }
  }

  // 3. Extract meaningful French/Latin words directly present inside the item's title
  const latinFromTitle = extractExplicitLatinName(namePrimary);
  if (latinFromTitle) {
    return capacitySuffix && !latinFromTitle.includes(capacitySuffix)
      ? `${latinFromTitle} (${capacitySuffix})`
      : latinFromTitle;
  }

  // 4. Clean deterministic typed fallback (always uppercase Lettres Capitales d'Imprimerie)
  if (item.type === 'glassware') {
    return capacitySuffix
      ? `VERRERIE ET USTENSILES DE LABORATOIRE (${capacitySuffix})`
      : 'VERRERIE ET USTENSILES DE LABORATOIRE';
  }
  if (item.type === 'tech') {
    return capacitySuffix
      ? `APPAREIL SCIENTIFIQUE ET TECHNIQUE DE LABORATOIRE (${capacitySuffix})`
      : 'APPAREIL SCIENTIFIQUE ET TECHNIQUE DE LABORATOIRE';
  }
  return capacitySuffix
    ? `MATÉRIEL DIDACTIQUE ET ÉQUIPEMENT DE LABORATOIRE (${capacitySuffix})`
    : 'MATÉRIEL DIDACTIQUE ET ÉQUIPEMENT DE LABORATOIRE';
}

function getTypeLabelAr(type?: Equipment['type'] | string): string {
  if (type === 'glassware') return 'زجاجيات مخبرية';
  if (type === 'tech') return 'أجهزة تقنية';
  return 'وسائل أخرى';
}

function formatNumberTabular(val: number): string {
  return Number.isFinite(val) ? val.toLocaleString('en-US') : '0';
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
  let totalAvailable = 0;
  let totalBroken = 0;
  let exitedItemsCount = 0;
  let totalEstimatedValue = 0;
  let valuedItemsCount = 0;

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

    const hasExit =
      Boolean(item.exitDate && item.exitDate.trim() && item.exitDate.trim() !== '-' && item.exitDate.trim() !== '---') ||
      item.status === 'written_off' ||
      item.status === 'missing';
    if (hasExit) exitedItemsCount += 1;

    const unitPrice = getPriceNumeric(item.price);
    if (unitPrice >= 0) {
      totalEstimatedValue += unitPrice * (qty > 0 ? qty : 1);
      valuedItemsCount += 1;
    }
  }

  const readinessPercent = totalUnits > 0 ? Math.round((totalAvailable / totalUnits) * 100) : 100;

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
      const displayNameAr = String(item.smartNameAr || item.name || 'وسيلة تعليمية').trim();
      const frenchDesignation = resolveEquipmentFrenchDesignation(item);
      const typeAr = getTypeLabelAr(item.type);
      const regDate = String(item.registrationDate || item.foundationalInventory || '').trim();
      const decennial = String(item.decennialReview || '').trim();
      const sourceStr = String(item.source || item.supplier || '').trim();
      const qtyTotal = Math.max(0, Number(item.totalQuantity) || 0);
      const qtyBroken = Math.max(0, Number(item.brokenQuantity) || 0);
      const qtyAvail =
        item.availableQuantity !== undefined && item.availableQuantity !== null
          ? Math.max(0, Number(item.availableQuantity) || 0)
          : Math.max(0, qtyTotal - qtyBroken);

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
      const calibrationParts: string[] = [];
      if (item.lastCalibration) calibrationParts.push(`آخر معايرة: ${item.lastCalibration}`);
      if (item.nextCalibration) calibrationParts.push(`قادمة: ${item.nextCalibration}`);

      const notesPieces: string[] = [];
      if (item.notes && item.notes.trim() && item.notes.trim() !== '-' && item.notes.trim() !== '---') {
        notesPieces.push(item.notes.trim());
      }
      if (
        item.smartDescriptionAr &&
        item.smartDescriptionAr.trim() &&
        item.smartDescriptionAr.trim() !== item.notes?.trim()
      ) {
        notesPieces.push(item.smartDescriptionAr.trim());
      }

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
            <div class="eq-reg-qty-split">صالح: ${formatNumberTabular(qtyAvail)} | تالف: ${formatNumberTabular(qtyBroken)}</div>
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

    <section class="eq-reg-kpi-strip" aria-label="ملخص الجرد">
      <div class="eq-reg-kpi">
        <div class="eq-reg-kpi-label">عدد البنود المسجلة</div>
        <div class="eq-reg-kpi-val">${formatNumberTabular(items.length)}</div>
      </div>
      <div class="eq-reg-kpi">
        <div class="eq-reg-kpi-label">إجمالي الوحدات</div>
        <div class="eq-reg-kpi-val">${formatNumberTabular(totalUnits)}</div>
      </div>
      <div class="eq-reg-kpi">
        <div class="eq-reg-kpi-label">المتوفرة والصالحة</div>
        <div class="eq-reg-kpi-val">${formatNumberTabular(totalAvailable)}</div>
      </div>
      <div class="eq-reg-kpi">
        <div class="eq-reg-kpi-label">التالفة / المسقطة</div>
        <div class="eq-reg-kpi-val">${formatNumberTabular(totalBroken)} (${formatNumberTabular(exitedItemsCount)} خروج)</div>
      </div>
      <div class="eq-reg-kpi">
        <div class="eq-reg-kpi-label">نسبة الجاهزية</div>
        <div class="eq-reg-kpi-val">${readinessPercent}%</div>
      </div>
      <div class="eq-reg-kpi">
        <div class="eq-reg-kpi-label">القيمة المقدرة (${valuedItemsCount} بند)</div>
        <div class="eq-reg-kpi-val">${formatCurrencyHtmlDzd(totalEstimatedValue)}</div>
      </div>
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
          <th>التكفل والعشرية<span class="eq-reg-th-sub">PRISE EN CHARGE</span></th>
          <th>تعيين الشيء<span class="eq-reg-th-sub">DÉSIGNATION (AR)</span></th>
          <th>تعيين الشيء بالفرنسية<span class="eq-reg-th-sub eq-reg-th-sub-upper">DÉSIGNATION EN LETTRES CAPITALES D'IMPRIMERIE</span></th>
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
