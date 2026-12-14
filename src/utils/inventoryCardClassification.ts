import { EquipmentType } from '../types/equipment';
import { resolveEffectiveEquipmentType } from './equipmentCategory';

export type InventoryCategoryCode = 'A' | 'B' | 'C' | 'D';

export interface InventoryCategorySpec {
  code: InventoryCategoryCode;
  labelAr: string;
  labelFr: string;
  shortAr: string;
  shortFr: string;
  sectionsScopeAr: string;
  sectionsScopeFr: string;
  copiesAr: string;
  copiesFr: string;
  cardColorAr: string;
  cardColorFr: string;
  displayBilingual: string;
  dropdownLabel: string;
}

export interface InventorySectionSpec {
  code: string;
  category: InventoryCategoryCode;
  shortAr: string;
  shortFr: string;
  fullAr: string;
  fullFr: string;
  displayBilingual: string;
  dropdownLabel: string;
}

/**
 * Classification officielle selon l'Instruction sur la comptabilité et l'administration financière
 * des établissements publics d'enseignement (TE SD 10 N 2145, datée du 13 décembre 1963).
 */
export const INVENTORY_CATEGORIES_1963: Record<InventoryCategoryCode, InventoryCategorySpec> = {
  A: {
    code: 'A',
    labelAr: 'الفئة (أ) — الأثاث المعتاد',
    labelFr: 'Catégorie A — Mobilier usuel',
    shortAr: 'أ — الأثاث المعتاد',
    shortFr: 'Cat. A — Mobilier usuel',
    sectionsScopeAr: 'الأقسام A1 إلى A14+',
    sectionsScopeFr: 'Sections A1 à A14+',
    copiesAr: 'نسخة واحدة (بيضاء لدى المقتصد)',
    copiesFr: '1 exemplaire (Blanc — Intendance)',
    cardColorAr: 'بيضاء',
    cardColorFr: 'Blanc',
    displayBilingual: 'الفئة (أ) — الأثاث المعتاد / Cat. A — Mobilier usuel',
    dropdownLabel: 'الفئة (أ) — الأثاث المعتاد (A1–A14 · نسخة واحدة بيضاء) / Cat. A — Mobilier usuel (1 ex. Blanc)',
  },
  B: {
    code: 'B',
    labelAr: 'الفئة (ب) — المكتبة',
    labelFr: 'Catégorie B — Bibliothèque',
    shortAr: 'ب — المكتبة',
    shortFr: 'Cat. B — Bibliothèque',
    sectionsScopeAr: 'سلسلة وحيدة (بدون فروع)',
    sectionsScopeFr: 'Série unique (sans sections)',
    copiesAr: 'نسختان (بيضاء للمقتصد + صفراء لمسؤول المكتبة)',
    copiesFr: '2 exemplaires (Blanc Intendance + Jaune Bibliothécaire)',
    cardColorAr: 'بيضاء + صفراء',
    cardColorFr: 'Blanc + Jaune',
    displayBilingual: 'الفئة (ب) — المكتبة / Cat. B — Bibliothèque',
    dropdownLabel: 'الفئة (ب) — المكتبة (سلسلة وحيدة · نسختان: بيضاء + صفراء) / Cat. B — Bibliothèque (2 ex. Blanc + Jaune)',
  },
  C: {
    code: 'C',
    labelAr: 'الفئة (جـ) — الوسائل التعليمية',
    labelFr: "Catégorie C — Matériel d'enseignement",
    shortAr: 'جـ — الوسائل التعليمية',
    shortFr: "Cat. C — Matériel d'enseignement",
    sectionsScopeAr: 'الأقسام C1 إلى C11+',
    sectionsScopeFr: 'Sections C1 à C11+',
    copiesAr: 'نسختان (بيضاء للمقتصد + وردية للموثق/الأستاذ المعين)',
    copiesFr: '2 exemplaires (Blanc Intendance + Rose Documentaliste/Enseignant)',
    cardColorAr: 'بيضاء + وردية',
    cardColorFr: 'Blanc + Rose',
    displayBilingual: "الفئة (جـ) — الوسائل التعليمية / Cat. C — Matériel d'enseignement",
    dropdownLabel: "الفئة (جـ) — الوسائل التعليمية (C1–C11+ · نسختان: بيضاء + وردية) / Cat. C — Matériel d'enseignement (2 ex. Blanc + Rose)",
  },
  D: {
    code: 'D',
    labelAr: 'الفئة (د) — عتاد الورشات',
    labelFr: "Catégorie D — Matériel d'atelier",
    shortAr: 'د — عتاد الورشات',
    shortFr: "Cat. D — Matériel d'atelier",
    sectionsScopeAr: 'فروع خاصة بالمؤسسة',
    sectionsScopeFr: "Sections propres à l'établissement",
    copiesAr: 'نسختان (بيضاء للمقتصد + خضراء لمسؤول الورشات)',
    copiesFr: '2 exemplaires (Blanc Intendance + Vert Responsable ateliers)',
    cardColorAr: 'بيضاء + خضراء',
    cardColorFr: 'Blanc + Vert',
    displayBilingual: "الفئة (د) — عتاد الورشات / Cat. D — Matériel d'atelier",
    dropdownLabel: "الفئة (د) — عتاد الورشات (فروع المؤسسة · نسختان: بيضاء + خضراء) / Cat. D — Matériel d'atelier (2 ex. Blanc + Vert)",
  },
};

export const CATEGORY_C_SECTIONS_1963: readonly InventorySectionSpec[] = [
  {
    code: 'C1',
    category: 'C',
    shortAr: 'الفيزياء والكهرباء والإلكترونيك',
    shortFr: 'Physique, Électricité & Électronique',
    fullAr: 'عتاد التدريس ومخبر الفيزياء والكهرباء والإلكترونيك',
    fullFr: "Matériel d'enseignement et du laboratoire de physique, d'électricité et d'électronique",
    displayBilingual: 'C1 — الفيزياء والكهرباء والإلكترونيك / Physique, Électricité & Électronique',
    dropdownLabel: "C1 : الفيزياء والكهرباء والإلكترونيك — Physique, d'électricité et d'électronique",
  },
  {
    code: 'C2',
    category: 'C',
    shortAr: 'الكيمياء ومخبرها',
    shortFr: 'Chimie & Laboratoire',
    fullAr: 'عتاد التدريس ومخبر الكيمياء',
    fullFr: "Matériel d'enseignement et du laboratoire de chimie",
    displayBilingual: 'C2 — الكيمياء ومخبرها / Chimie & Laboratoire',
    dropdownLabel: 'C2 : عتاد التدريس ومخبر الكيمياء — Laboratoire de chimie',
  },
  {
    code: 'C3',
    category: 'C',
    shortAr: 'الميكانيك ومخبرها',
    shortFr: 'Mécanique & Laboratoire',
    fullAr: 'عتاد التدريس ومخبر الميكانيك',
    fullFr: "Matériel d'enseignement et du laboratoire de mécanique",
    displayBilingual: 'C3 — الميكانيك ومخبرها / Mécanique & Laboratoire',
    dropdownLabel: 'C3 : عتاد التدريس ومخبر الميكانيك — Laboratoire de mécanique',
  },
  {
    code: 'C4',
    category: 'C',
    shortAr: 'العلوم الطبيعية ومخبرها',
    shortFr: 'Sciences Naturelles',
    fullAr: 'عتاد التدريس ومخبر العلوم الطبيعية',
    fullFr: "Matériel d'enseignement et du laboratoire des sciences naturelles",
    displayBilingual: 'C4 — العلوم الطبيعية ومخبرها / Sciences Naturelles',
    dropdownLabel: 'C4 : عتاد التدريس ومخبر العلوم الطبيعية — Sciences naturelles',
  },
  {
    code: 'C5',
    category: 'C',
    shortAr: 'التربية البدنية والرياضية',
    shortFr: 'Éducation Physique & Sportive',
    fullAr: 'عتاد التربية البدنية والرياضية',
    fullFr: "Matériel d'éducation physique et sportive",
    displayBilingual: 'C5 — التربية البدنية والرياضية / Éducation Physique & Sportive',
    dropdownLabel: "C5 : عتاد التربية البدنية والرياضية — Éducation physique et sportive",
  },
  {
    code: 'C6',
    category: 'C',
    shortAr: 'التعليم الفلاحي',
    shortFr: 'Enseignement Agricole',
    fullAr: 'عتاد التعليم الفلاحي',
    fullFr: "Matériel d'enseignement agricole",
    displayBilingual: 'C6 — التعليم الفلاحي / Enseignement Agricole',
    dropdownLabel: "C6 : عتاد التعليم الفلاحي — Enseignement agricole",
  },
  {
    code: 'C7',
    category: 'C',
    shortAr: 'التاريخ والجغرافيا',
    shortFr: 'Histoire & Géographie',
    fullAr: 'عتاد تدريس التاريخ والجغرافيا',
    fullFr: "Matériel d'enseignement d'histoire et de géographie",
    displayBilingual: 'C7 — التاريخ والجغرافيا / Histoire & Géographie',
    dropdownLabel: "C7 : عتاد تدريس التاريخ والجغرافيا — Histoire et géographie",
  },
  {
    code: 'C8',
    category: 'C',
    shortAr: 'الاقتصاد المنزلي والرسم',
    shortFr: 'Enseignement Ménager & Dessin',
    fullAr: 'عتاد الاقتصاد المنزلي والرسم',
    fullFr: "Matériel d'enseignement ménager et du dessin",
    displayBilingual: 'C8 — الاقتصاد المنزلي والرسم / Enseignement Ménager & Dessin',
    dropdownLabel: "C8 : عتاد الاقتصاد المنزلي والرسم — Enseignement ménager et dessin",
  },
  {
    code: 'C9',
    category: 'C',
    shortAr: 'تدريس التكنولوجيا',
    shortFr: 'Technologie',
    fullAr: 'عتاد تدريس التكنولوجيا',
    fullFr: "Matériel d'enseignement de la technologie",
    displayBilingual: 'C9 — تدريس التكنولوجيا / Technologie',
    dropdownLabel: "C9 : عتاد تدريس التكنولوجيا — Technologie",
  },
  {
    code: 'C10',
    category: 'C',
    shortAr: 'التعليم الموسيقي',
    shortFr: 'Enseignement Musical',
    fullAr: 'عتاد التعليم الموسيقي',
    fullFr: "Matériel d'enseignement musical",
    displayBilingual: 'C10 — التعليم الموسيقي / Enseignement Musical',
    dropdownLabel: "C10 : عتاد التعليم الموسيقي — Enseignement musical",
  },
  {
    code: 'C11',
    category: 'C',
    shortAr: 'التعليم السمعي البصري',
    shortFr: 'Audio-Visuel',
    fullAr: 'عتاد التعليم السمعي البصري',
    fullFr: "Matériel d'enseignement audio-visuel",
    displayBilingual: 'C11 — التعليم السمعي البصري / Audio-Visuel',
    dropdownLabel: "C11 : عتاد التعليم السمعي البصري — Audio-visuel",
  },
];

export const CATEGORY_A_SECTIONS_1963: readonly InventorySectionSpec[] = [
  {
    code: 'A1',
    category: 'A',
    shortAr: 'الأثاث المدرسي للخارجي والداخلي',
    shortFr: "Mobilier scolaire (classes, études, foyers)",
    fullAr: 'الأثاث المدرسي للنظام الخارجي والداخلي (الأقسام، المذاكرة، النوادي)',
    fullFr: "Mobilier scolaire d'externat et d'internat (classes, études, foyers)",
    displayBilingual: "A1 — الأثاث المدرسي للخارجي والداخلي / Mobilier scolaire d'externat et d'internat",
    dropdownLabel: "A1 : الأثاث المدرسي (الأقسام والمذاكرة) — Mobilier scolaire d'externat et d'internat",
  },
  {
    code: 'A2',
    category: 'A',
    shortAr: 'أثاث المكاتب والأمانة والقاعات الرسمية',
    shortFr: 'Mobilier de bureau, secrétariat & pièces officielles',
    fullAr: 'أثاث المكاتب والأمانة والقاعات الرسمية',
    fullFr: 'Mobilier de bureau, secrétariat et pièces officielles',
    displayBilingual: 'A2 — أثاث المكاتب والأمانة / Mobilier de bureau, secrétariat et pièces officielles',
    dropdownLabel: 'A2 : أثاث المكاتب والأمانة — Mobilier de bureau, secrétariat et pièces officielles',
  },
  {
    code: 'A3',
    category: 'A',
    shortAr: 'أثاث المراقد وملحقاتها',
    shortFr: 'Mobilier des dortoirs et dépendances',
    fullAr: 'أثاث المراقد وملحقاتها',
    fullFr: 'Mobilier des dortoirs et dépendances',
    displayBilingual: 'A3 — أثاث المراقد وملحقاتها / Mobilier des dortoirs et dépendances',
    dropdownLabel: 'A3 : أثاث المراقد وملحقاتها — Mobilier des dortoirs et dépendances',
  },
  {
    code: 'A4',
    category: 'A',
    shortAr: 'أثاث المطاعم وقاعات الأكل',
    shortFr: 'Mobilier des réfectoires et salles à manger',
    fullAr: 'أثاث المطاعم وقاعات الأكل',
    fullFr: 'Mobilier des réfectoires et salles à manger',
    displayBilingual: 'A4 — أثاث المطاعم وقاعات الأكل / Mobilier des réfectoires et salles à manger',
    dropdownLabel: 'A4 : أثاث المطاعم وقاعات الأكل — Mobilier des réfectoires et salles à manger',
  },
  {
    code: 'A5',
    category: 'A',
    shortAr: 'أثاث وعتاد المطابخ',
    shortFr: 'Mobilier et matériel des cuisines',
    fullAr: 'أثاث وعتاد المطابخ',
    fullFr: 'Mobilier et matériel des cuisines',
    displayBilingual: 'A5 — أثاث وعتاد المطابخ / Mobilier et matériel des cuisines',
    dropdownLabel: 'A5 : أثاث وعتاد المطابخ — Mobilier et matériel des cuisines',
  },
  {
    code: 'A6',
    category: 'A',
    shortAr: 'أثاث وعتاد العيادة والمراقبة الطبية',
    shortFr: "Mobilier et matériel de l'infirmerie & contrôle médical",
    fullAr: 'أثاث وعتاد العيادة والمراقبة الطبية وملحقاتها',
    fullFr: "Mobilier et matériel de l'infirmerie, contrôle médical et dépendances",
    displayBilingual: "A6 — أثاث وعتاد العيادة والمراقبة الطبية / Mobilier et matériel de l'infirmerie",
    dropdownLabel: "A6 : العيادة والمراقبة الطبية — Infirmerie, contrôle médical et dépendances",
  },
  {
    code: 'A7',
    category: 'A',
    shortAr: 'أثاث الملبسة (اللينجري) وملحقاتها',
    shortFr: 'Mobilier de la lingerie et dépendances',
    fullAr: 'أثاث الملبسة وملحقاتها',
    fullFr: 'Mobilier de la lingerie et dépendances',
    displayBilingual: 'A7 — أثاث الملبسة وملحقاتها / Mobilier de la lingerie et dépendances',
    dropdownLabel: 'A7 : أثاث الملبسة وملحقاتها — Mobilier de la lingerie et dépendances',
  },
  {
    code: 'A8',
    category: 'A',
    shortAr: 'العتاد المتحرك والمرآب',
    shortFr: 'Matériel roulant et garages',
    fullAr: 'العتاد المتحرك والمرآب',
    fullFr: 'Matériel roulant et garages',
    displayBilingual: 'A8 — العتاد المتحرك والمرآب / Matériel roulant et garages',
    dropdownLabel: 'A8 : العتاد المتحرك والمرآب — Matériel roulant et garages',
  },
  {
    code: 'A9',
    category: 'A',
    shortAr: 'عتاد ورشات عمال الصيانة',
    shortFr: "Matériel des ateliers des ouvriers d'entretien",
    fullAr: 'عتاد ورشات عمال الصيانة والترميم',
    fullFr: "Matériel des ateliers des ouvriers d'entretien ou factotums",
    displayBilingual: "A9 — عتاد ورشات الصيانة / Matériel des ateliers des ouvriers d'entretien",
    dropdownLabel: "A9 : ورشات عمال الصيانة — Ateliers des ouvriers d'entretien ou factotums",
  },
  {
    code: 'A10',
    category: 'A',
    shortAr: 'عتاد صيانة الساحات والحدائق',
    shortFr: "Matériel d'entretien des parcs, cours et jardins",
    fullAr: 'عتاد صيانة المنتزهات والساحات والحدائق',
    fullFr: "Matériel d'entretien des parcs, cours et jardins",
    displayBilingual: "A10 — صيانة الساحات والحدائق / Matériel d'entretien des parcs, cours et jardins",
    dropdownLabel: "A10 : صيانة الساحات والحدائق — Entretien des parcs, cours et jardins",
  },
  {
    code: 'A11',
    category: 'A',
    shortAr: 'عتاد الاستغلال الفلاحي',
    shortFr: "Matériel d'exploitation agricole",
    fullAr: 'عتاد الاستغلال الفلاحي',
    fullFr: "Matériel d'exploitation agricole",
    displayBilingual: "A11 — عتاد الاستغلال الفلاحي / Matériel d'exploitation agricole",
    dropdownLabel: "A11 : عتاد الاستغلال الفلاحي — Matériel d'exploitation agricole",
  },
  {
    code: 'A12',
    category: 'A',
    shortAr: 'عتاد غرف التسخين ومحطات الضخ',
    shortFr: 'Matériel des chaufferies et stations de pompage',
    fullAr: 'عتاد غرف التسخين ومحطات الضخ',
    fullFr: 'Matériel des chaufferies et stations de pompage',
    displayBilingual: 'A12 — غرف التسخين ومحطات الضخ / Matériel des chaufferies et stations de pompage',
    dropdownLabel: 'A12 : غرف التسخين ومحطات الضخ — Chaufferies et stations de pompage',
  },
  {
    code: 'A13',
    category: 'A',
    shortAr: 'أثاث السكنات الوظيفية',
    shortFr: 'Mobilier des appartements des fonctionnaires logés',
    fullAr: 'أثاث شقق الموظفين المستفيدين من السكن الوظيفي',
    fullFr: 'Mobilier des appartements des fonctionnaires logés',
    displayBilingual: 'A13 — أثاث السكنات الوظيفية / Mobilier des appartements des fonctionnaires logés',
    dropdownLabel: 'A13 : أثاث السكنات الوظيفية — Appartements des fonctionnaires logés',
  },
  {
    code: 'A14',
    category: 'A',
    shortAr: 'تجهيزات ومعدات متنوعة',
    shortFr: 'Matériels divers',
    fullAr: 'تجهيزات ومعدات متنوعة',
    fullFr: 'Matériels divers',
    displayBilingual: 'A14 — تجهيزات متنوعة / Matériels divers',
    dropdownLabel: 'A14 : تجهيزات متنوعة — Matériels divers',
  },
];

export const SPECIAL_CATEGORY_SECTIONS_1963: readonly InventorySectionSpec[] = [
  {
    code: 'B',
    category: 'B',
    shortAr: 'سلسلة وحيدة (بدون فروع)',
    shortFr: 'Série unique (sans sections)',
    fullAr: 'المكتبة — سلسلة وحيدة (بدون فروع، ترتيب حسب المؤلف أو الموضوع)',
    fullFr: 'Bibliothèque — Série unique (sans sections)',
    displayBilingual: 'B — سلسلة وحيدة (بدون فروع) / Série unique (sans sections)',
    dropdownLabel: 'B : سلسلة وحيدة بدون فروع — Série unique (sans sections)',
  },
  {
    code: 'D',
    category: 'D',
    shortAr: 'فرع الورشة الخاص بالمؤسسة',
    shortFr: "Section propre à l'établissement",
    fullAr: 'عتاد الورشات — فروع خاصة بالمؤسسة حسب التخصصات',
    fullFr: "Matériel d'atelier — Sections propres à l'établissement",
    displayBilingual: "D — فرع الورشة الخاص بالمؤسسة / Section propre à l'établissement",
    dropdownLabel: "D : فرع الورشة الخاص بالمؤسسة — Section propre à l'établissement",
  },
];

export const ALL_STANDARD_SECTIONS: readonly InventorySectionSpec[] = [
  ...CATEGORY_C_SECTIONS_1963,
  ...CATEGORY_A_SECTIONS_1963,
  ...SPECIAL_CATEGORY_SECTIONS_1963,
];

const SECTION_BY_CODE = new Map<string, InventorySectionSpec>(
  ALL_STANDARD_SECTIONS.map((sec) => [sec.code.toUpperCase(), sec])
);

export function getSectionSpecByCode(code?: string): InventorySectionSpec | undefined {
  if (!code) return undefined;
  return SECTION_BY_CODE.get(code.trim().toUpperCase());
}

/**
 * Extracts a leading or standalone section code such as C1..C11+, A1..A14+, B, or D1..Dn
 * from a serial number (e.g. A2-125, D14-57, C4/012) or section label.
 */
export function extractSectionCode(text?: string): string | null {
  const raw = String(text || '').trim().toUpperCase();
  if (!raw) return null;
  const match = raw.match(/^(C[1-9]\d*|A[1-9]\d*|D[1-9]\d*)(?:\b|[\s\-_/–—:])/);
  if (match) return match[1];
  const exact = raw.match(/^(C[1-9]\d*|A[1-9]\d*|D[1-9]\d*)$/);
  if (exact) return exact[1];
  if (raw === 'B' || /^B(?:\s*[—–\-:]|\s+S[ÉE]RIE)/.test(raw)) return 'B';
  if (raw === 'D' || /^D(?:\s*[—–\-:]|\s+SECTION|\s+ATELIER)/.test(raw)) return 'D';
  return null;
}

export interface ClassificationItemInput {
  serialNumber?: string;
  name?: string;
  registryName?: string;
  smartNameAr?: string;
  smartDescriptionAr?: string;
  imageKeyword?: string;
  type?: EquipmentType | string;
  location?: string;
  fichier?: string;
  section?: string;
}

export interface ResolvedInventoryClassification {
  categoryCode: InventoryCategoryCode;
  sectionCode: string;
  fichier: string;
  fichierAr: string;
  fichierFr: string;
  sectionsScopeAr: string;
  sectionsScopeFr: string;
  section: string;
  sectionAr: string;
  sectionFr: string;
  copiesNoteAr: string;
  copiesNoteFr: string;
  cardColorAr: string;
  cardColorFr: string;
}

function splitBilingualCellText(raw: string): { ar: string; fr: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { ar: '', fr: '' };
  const slashIdx = trimmed.indexOf(' / ');
  if (slashIdx > 0) {
    return {
      ar: trimmed.slice(0, slashIdx).trim(),
      fr: trimmed.slice(slashIdx + 3).trim(),
    };
  }
  return { ar: trimmed, fr: '' };
}

function detectExplicitCategoryFromFichier(fichier?: string): InventoryCategoryCode | null {
  const explicitFichier = String(fichier || '').trim();
  if (!explicitFichier) return null;
  if (/^[ABCD]$/i.test(explicitFichier)) {
    return explicitFichier.toUpperCase() as InventoryCategoryCode;
  }
  if (/(?:^|\b)(?:الفئة\s*\(?\s*أ\s*\)?|cat(?:égorie|\.)?\s*a\b)/i.test(explicitFichier)) return 'A';
  if (/(?:^|\b)(?:الفئة\s*\(?\s*ب\s*\)?|cat(?:égorie|\.)?\s*b\b)/i.test(explicitFichier)) return 'B';
  if (/(?:^|\b)(?:الفئة\s*\(?\s*د\s*\)?|cat(?:égorie|\.)?\s*d\b)/i.test(explicitFichier)) return 'D';
  if (/(?:^|\b)(?:الفئة\s*\(?\s*ج|cat(?:égorie|\.)?\s*c\b)/i.test(explicitFichier)) return 'C';
  return null;
}

function inferCategoryASectionFromHaystack(haystack: string): string {
  if (/سكن\s*(?:وظيفي|الموظف)|شقق\s*الموظف|appartement|fonctionnaire\s*log/i.test(haystack)) return 'A13';
  if (/تسخين|مرجل|تدفئة|محطة\s*ضخ|مضخة\s*مياه|chaufferie|pompage/i.test(haystack)) return 'A12';
  if (/استغلال\s*فلاحي|مزرعة|حراثة|exploitation\s*agricole/i.test(haystack)) return 'A11';
  if (/حديقة|حدائق|ساحة|بستنة|جز\s*العشب|parcs|cours\s*et\s*jardins/i.test(haystack)) return 'A10';
  if (/صيانة|نجار|سباك|لحام\s*الصيانة|factotum|ouvrier\s*d['’]entretien/i.test(haystack)) return 'A9';
  if (/سيارة|شاحنة|عربة|دراجة|مرآب|عتاد\s*متحرك|roulant|garage/i.test(haystack)) return 'A8';
  if (/ملبسة|غسيل|خياطة|lingerie/i.test(haystack)) return 'A7';
  if (/عيادة|تمريض|طبي|فحص\s*طبي|infirmerie|m[ée]dical/i.test(haystack)) return 'A6';
  if (/مطبخ|طهي|قدور|ثلاجة\s*مطبخ|cuisine/i.test(haystack)) return 'A5';
  if (/مطعم|قاعة\s*(?:أكل|إطعام)|r[ée]fectoire|salle\s*[àa]\s*manger/i.test(haystack)) return 'A4';
  if (/مرقد|مراقد|سرير|فراش|خزانة\s*ملابس|dortoir/i.test(haystack)) return 'A3';
  if (/مكتب|أمانة|سكرتار|قاعة\s*(?:الأساتذة|اجتماعات)|bureau|secr[ée]tariat/i.test(haystack)) return 'A2';
  if (/طاولة\s*(?:تلميذ|دراسة)|سبورة|مقعد|قاعة\s*(?:درس|مذاكرة)|خزانة\s*قسم|mobilier\s*scolaire|externat|internat/i.test(haystack)) return 'A1';
  return 'A1';
}

export function inferSectionCodeForItem(item: ClassificationItemInput): string {
  // 1. Honor explicit section code if stored or passed
  const explicitSecCode = extractSectionCode(item.section);
  if (explicitSecCode) return explicitSecCode;

  // 2. Honor serial number prefix convention (e.g., C2-015, C4/12, A2-125, D14-57)
  const serialSecCode = extractSectionCode(item.serialNumber);
  if (serialSecCode) return serialSecCode;

  const haystack = [
    item.name || '',
    item.registryName || '',
    item.smartNameAr || '',
    item.smartDescriptionAr || '',
    item.imageKeyword || '',
    item.location || '',
  ]
    .join(' ')
    .toLowerCase();

  // 3. Honor explicit Category selection when Section wasn't explicitly coded
  const explicitCat = detectExplicitCategoryFromFichier(item.fichier);
  if (explicitCat === 'B') return 'B';
  if (explicitCat === 'D') return 'D';
  if (explicitCat === 'A') return inferCategoryASectionFromHaystack(haystack);

  // C11: Audio-visuel
  if (
    /داتا\s*شو|مسلاط|جهاز\s*(?:العرض|الإسقاط)|سمعي\s*بصري|مكبر\s*صوت|تلفاز|شاشة\s*عرض|كاميرا|vid[ée]oprojecteur|datashow|audio[\s-]*visuel|projecteur/i.test(
      haystack
    )
  ) {
    return 'C11';
  }

  // C10: Musique
  if (/موسيق|بيانو|عود|إيقاع|مقامات|solf[èe]ge|musique|musical/i.test(haystack)) {
    return 'C10';
  }

  // C5: EPS
  if (/تربية\s*بدنية|رياضي|كرة|وثب|جمباز|éducation\s*physique|sportif/i.test(haystack)) {
    return 'C5';
  }

  // C6: Agriculture
  if (/فلاح|زراع|بستنة|agricole|agriculture/i.test(haystack)) {
    return 'C6';
  }

  // C7: Histoire & Géographie
  if (/تاريخ|جغرافي|خريطة|كرة\s*أرضية|أطلس|histoire|g[ée]ographie|globe\s*terrestre|carte/i.test(haystack)) {
    return 'C7';
  }

  // C8: Ménager & Dessin
  if (/اقتصاد\s*منزلي|خياطة|رسم\s*(?:تقني|فني)?|ménager|dessin/i.test(haystack)) {
    return 'C8';
  }

  // C4: Sciences naturelles / Biologie / Géologie
  if (
    /مجهر|ميكروسكوب|مكبرة|شرائح\s*مجهر|هيكل\s*عظمي|تشريح|نموذج\s*تشريحي|مجسم\s*(?:القلب|الدماغ|العين|الأذن|الجذع|الخلية|الكلية|الزهرة)|صخور|معادن|مستحاثات|علوم\s*طبيعية|بيولوج|جيولوج|microscope|loupe|squelette|anatomi|dissection|sciences?\s*naturelles?|biologie|roches|fossiles/i.test(
      haystack
    )
  ) {
    return 'C4';
  }

  // C3: Mécanique
  if (
    /ميكانيك|نضد\s*هوائي|وسادة\s*هوائية|ربيعة|دينامومتر|قدم\s*قنوية|ميكرومتر|بالمير|سقوط\s*حر|نواس|بكرة|رافعة|m[ée]canique|coussin\s*d['’]air|dynamom[èe]tre|pied\s*[àa]\s*coulisse|microm[èe]tre|pendule|poulie/i.test(
      haystack
    )
  ) {
    return 'C3';
  }

  // C2: Chimie
  if (
    /كيمياء|كيميائ|حموضة|\bph\b|ناقلية|أكسيمتر|مطياف\s*uv|معايرة|تقطير|مقطر|طرد\s*مركزي|نابذة|حمام\s*مائي|خلاط\s*مغناطيسي|محرك\s*مغناطيسي|صفيحة\s*تسخين|موقد\s*بنزن|فرن\s*(?:تجفيف|تعقيم)|أوتوكلاف|جزيئي|بيشر|حوجلة|سحاحة|ماصة|مخبار|أنبوب\s*اختبار|قمع|مبرد\s*ليبيغ|خزانة\s*(?:الأمان|حفظ\s*المواد)|chimie|chimique|ph[\s-]*m[èe]tre|conductim[èe]tre|distillateur|centrifugeuse|bain[\s-]*marie|agitateur|bunsen|[ée]tuve|autoclave|mol[ée]culaire|b[ée]cher|erlenmeyer|burette|pipette|éprouvette/i.test(
      haystack
    )
  ) {
    return 'C2';
  }

  // C1: Physique, Électricité & Électronique
  if (
    /فيزياء|كهرباء|كهربائ|إلكتروني|راسم\s*(?:الاهتزاز|الذبذبات|المهبطي)|أوسيلوسكوب|مولد|منبع\s*تغذية|\bgbf\b|متعدد\s*القياسات|ملتيمتر|أمبير\s*متر|فولط\s*متر|أوم\s*متر|غلفانومتر|واطمتر|محول|معدلة|ريوسطا|مقاومة|مكثف|وشيعة|قاطعة|مبدلة|أسلاك\s*توصيل|مغناطيس|بوصلة|إبرة\s*ممغنطة|منضدة\s*بصرية|بنك\s*بصري|موشور|عدسة|ليزر|حوض\s*الأمواج|مسعر|مضخة\s*تفريغ|ناقوس|بارومتر|سونومتر|لوكسمتر|physique|[ée]lectricit[ée]|[ée]lectronique|oscilloscope|g[ée]n[ée]rateur|alimentation|multim[èe]tre|amp[èe]rem[èe]tre|voltm[èe]tre|rh[ée]ostat|transformateur|bobine|condensateur|aimant|optique|prisme|lentille|laser|calorim[èe]tre/i.test(
      haystack
    )
  ) {
    return 'C1';
  }

  // C9: Technologie / Informatique & ExAO didactique
  if (/تكنولوج|إكزاو|\bexao\b|واجهة\s*قياسات|لاقط|حاسوب|كمبيوتر|أردوينو|طابعة|technologie|arduino|capteur|ordinateur/i.test(haystack)) {
    return 'C9';
  }

  // 4. Honor explicit furniture equipment type (Category A — Mobilier usuel, A1-A14)
  if (!explicitCat && item.type === 'furniture' && !/خزانة\s*(?:الأمان|حفظ\s*المواد)/i.test(haystack)) {
    return inferCategoryASectionFromHaystack(haystack);
  }

  // Fallback by effective EquipmentType
  const effectiveType = resolveEffectiveEquipmentType({
    name: item.name,
    smartNameAr: item.smartNameAr,
    smartDescriptionAr: item.smartDescriptionAr,
    imageKeyword: item.imageKeyword,
    type: item.type as EquipmentType | undefined,
  });

  switch (effectiveType) {
    case 'biology':
      return 'C4';
    case 'glassware':
    case 'safety':
      return 'C2';
    case 'optics':
    case 'tech':
    case 'measurement':
      return 'C1';
    case 'it_exao':
      return 'C9';
    case 'furniture':
      return inferCategoryASectionFromHaystack(haystack);
    default:
      return 'C1';
  }
}

export function inferCategoryCodeForItem(item: ClassificationItemInput, inferredSectionCode: string): InventoryCategoryCode {
  const explicitCat = detectExplicitCategoryFromFichier(item.fichier);
  if (explicitCat) return explicitCat;

  if (inferredSectionCode.startsWith('A')) return 'A';
  if (inferredSectionCode.startsWith('B')) return 'B';
  if (inferredSectionCode.startsWith('D')) return 'D';
  return 'C';
}

export function resolveInventoryCardClassification(
  item: ClassificationItemInput,
  overrides?: { fichier?: string; section?: string }
): ResolvedInventoryClassification {
  const customFichier = overrides?.fichier?.trim() || item.fichier?.trim() || '';
  const customSection = overrides?.section?.trim() || item.section?.trim() || '';

  const sectionCode = extractSectionCode(customSection) || inferSectionCodeForItem({
    ...item,
    fichier: customFichier,
    section: customSection,
  });

  const categoryCode = inferCategoryCodeForItem(
    { ...item, fichier: customFichier, section: customSection },
    sectionCode
  );
  const catSpec = INVENTORY_CATEGORIES_1963[categoryCode];

  let fichierAr = catSpec.labelAr;
  let fichierFr = catSpec.shortFr;
  let fichier = catSpec.displayBilingual;
  if (customFichier) {
    const matchedCatByCode = /^[ABCD]$/i.test(customFichier)
      ? INVENTORY_CATEGORIES_1963[customFichier.toUpperCase() as InventoryCategoryCode]
      : undefined;
    if (matchedCatByCode) {
      fichierAr = matchedCatByCode.labelAr;
      fichierFr = matchedCatByCode.shortFr;
      fichier = matchedCatByCode.displayBilingual;
    } else {
      const parts = splitBilingualCellText(customFichier);
      fichierAr = parts.ar || customFichier;
      fichierFr = parts.fr;
      fichier = customFichier;
    }
  }

  let sectionAr: string;
  let sectionFr: string;
  let section: string;

  if (customSection) {
    const matchedSec = getSectionSpecByCode(customSection) || getSectionSpecByCode(sectionCode);
    if (matchedSec && customSection === matchedSec.displayBilingual) {
      sectionAr = `${matchedSec.code} — ${matchedSec.shortAr}`;
      sectionFr = matchedSec.shortFr;
      section = matchedSec.displayBilingual;
    } else if (getSectionSpecByCode(customSection)) {
      const exactSpec = getSectionSpecByCode(customSection)!;
      sectionAr = `${exactSpec.code} — ${exactSpec.shortAr}`;
      sectionFr = exactSpec.shortFr;
      section = exactSpec.displayBilingual;
    } else {
      const parts = splitBilingualCellText(customSection);
      sectionAr = parts.ar || customSection;
      sectionFr = parts.fr;
      section = customSection;
    }
  } else if (categoryCode === 'B') {
    sectionAr = 'سلسلة وحيدة (بدون فروع)';
    sectionFr = 'Série unique (Sans sections)';
    section = `${sectionAr} / ${sectionFr}`;
  } else if (categoryCode === 'D') {
    const dPrefix = sectionCode.startsWith('D') && sectionCode !== 'D' ? `${sectionCode} — ` : '';
    sectionAr = `${dPrefix}فرع الورشة الخاص بالمؤسسة`;
    sectionFr = 'Section propre à l’établissement';
    section = `${sectionAr} / ${sectionFr}`;
  } else {
    const matchedSec = getSectionSpecByCode(sectionCode);
    if (matchedSec) {
      sectionAr = `${matchedSec.code} — ${matchedSec.shortAr}`;
      sectionFr = matchedSec.shortFr;
      section = matchedSec.displayBilingual;
    } else if (sectionCode.startsWith('A')) {
      sectionAr = `${sectionCode} — الأثاث المعتاد (قسم إضافي)`;
      sectionFr = 'Mobilier usuel (Section additionnelle)';
      section = `${sectionAr} / ${sectionFr}`;
    } else {
      sectionAr = `${sectionCode} — الوسائل التعليمية`;
      sectionFr = "Matériel d'enseignement";
      section = `${sectionAr} / ${sectionFr}`;
    }
  }

  return {
    categoryCode,
    sectionCode: categoryCode === 'B' ? 'B' : sectionCode,
    fichier,
    fichierAr,
    fichierFr,
    sectionsScopeAr: catSpec.sectionsScopeAr,
    sectionsScopeFr: catSpec.sectionsScopeFr,
    section,
    sectionAr,
    sectionFr,
    copiesNoteAr: catSpec.copiesAr,
    copiesNoteFr: catSpec.copiesFr,
    cardColorAr: catSpec.cardColorAr,
    cardColorFr: catSpec.cardColorFr,
  };
}
