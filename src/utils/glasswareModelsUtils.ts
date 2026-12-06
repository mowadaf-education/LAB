import {
  GLASSWARE_CATEGORIES,
  GlasswareCatalogBaseTemplate,
  GlasswareCatalogTemplate,
  GlasswareCategoryId,
  GlasswareImageKey,
  scoreGlasswareCatalogMatch,
} from '../data/glasswareCatalogData.ts';

export interface StockLikeItem {
  id?: string;
  nameAr?: string;
  designationFr?: string;
  type?: string;
  unit?: string;
  quantity?: number;
  location?: string;
  notes?: string;
  imageKey?: GlasswareImageKey;
  imageUrl?: string;
  catalogId?: string;
}

export interface EquipmentLikeItem {
  id?: string;
  name?: string;
  smartNameAr?: string;
  smartDescriptionAr?: string;
  type?: string;
  totalQuantity?: number;
  location?: string;
  notes?: string;
}

export interface AIGlasswareIdentificationResult {
  nameAr: string;
  designationFr: string;
  type: string;
  category: GlasswareCategoryId;
  categoryAr?: string;
  material: string;
  capacities: string[];
  defaultCapacity: string;
  precisionClass: string;
  thermalResistance: string;
  primaryUses: string;
  careAndSafety: string;
  defaultUnit: string;
  defaultLocation: string;
  suggestedQuantity: number;
  keywords: string[];
  matchedCatalogId?: string;
  imageKey: GlasswareImageKey;
  confidenceNote?: string;
}

const VALID_CATEGORIES = new Set<GlasswareCategoryId>([
  'heating_mixing',
  'volumetric_measuring',
  'titration_pipetting',
  'tubes_rods',
  'distillation_separation',
  'biology_containers',
  'storage_general',
]);

const CATEGORY_LABELS: Record<GlasswareCategoryId, string> = {
  heating_mixing: 'أواني التسخين والخلط',
  volumetric_measuring: 'أدوات القياس والحجوم',
  titration_pipetting: 'أدوات المعايرة والسحب',
  tubes_rods: 'الأنابيب والقضبان',
  distillation_separation: 'أدوات التقطير والفصل',
  biology_containers: 'البيولوجيا والقطارات',
  storage_general: 'الحفظ والزجاجيات العامة',
};

const CAPACITY_REGEX = /(?:Ø\s*)?\d+(?:[.,×x*]\d+)*\s*(?:ml|mL|l|L|cl|cL|cc|CC|mm|cm|°C|مل|لتر|سل|مم)\b/gi;

export function extractCapacitiesFromText(text: string): string[] {
  if (!text) return [];
  const matches = text.match(CAPACITY_REGEX) || [];
  const cleaned = matches
    .map(m => m.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  return Array.from(new Set(cleaned));
}

export function stripCapacityFromName(name: string): string {
  if (!name) return '';
  return name
    .replace(/\([^)]*(?:ml|mL|cl|cc|mm|cm|مل|سل|مم)[^)]*\)/gi, '')
    .replace(CAPACITY_REGEX, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[-–—·\s]+|[-–—·\s]+$/g, '')
    .trim();
}

export function normalizeGlasswareKey(value?: string): string {
  const base = stripCapacityFromName(value || '');
  return base
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[éèêë]/g, 'e')
    .replace(/[àâ]/g, 'a')
    .replace(/[ûù]/g, 'u')
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ')
    .trim();
}

export function slugifyCatalogId(prefix: string, name: string): string {
  const normalized = normalizeGlasswareKey(name)
    .replace(/\s+/g, '_')
    .slice(0, 42);
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) - hash + name.charCodeAt(i)) | 0;
  }
  const suffix = Math.abs(hash).toString(36).slice(0, 5);
  return normalized ? `${prefix}_${normalized}_${suffix}` : `${prefix}_${suffix}`;
}

export function inferCategoryAndImageKey(
  text: string
): { category: GlasswareCategoryId; categoryAr: string; imageKey: GlasswareImageKey; defaultType: string } {
  const lower = text.toLowerCase();

  if (/سحاحة|burette|ماصة|pipette|إجاصة|propipette|poire/.test(lower)) {
    const imageKey: GlasswareImageKey = /سحاحة|burette/.test(lower)
      ? 'mohr_burette'
      : /عيارية|jaugée|jaugee/.test(lower)
      ? 'volumetric_pipette'
      : 'graduated_pipette';
    return {
      category: 'titration_pipetting',
      categoryAr: CATEGORY_LABELS.titration_pipetting,
      imageKey,
      defaultType: /سحاحة|burette/.test(lower) ? 'سحاحة' : 'ماصة',
    };
  }

  if (/تقطير|distill|مكثف|مبرد|réfrigérant|refrigerant|أليهن|allihn|ليبيق|liebig|فصل|إبانة|ابانه|décanter|decanter|بوخنر|büchner|buchner|قمع|entonnoir|funnel|وولف|woulfe|سوكسليه|soxhlet|فيغرو|vigreux|كيب|kipp/.test(lower)) {
    let imageKey: GlasswareImageKey = 'filter_funnel';
    if (/أليهن|allihn|à boules/.test(lower)) imageKey = 'allihn_condenser';
    else if (/ليبيق|liebig|مكثف|مبرد|réfrigérant/.test(lower)) imageKey = 'liebig_condenser';
    else if (/إبانة|ابانه|فصل|décanter|decanter/.test(lower)) imageKey = 'separatory_funnel';
    else if (/تنقيط|إضافة|coulée|isobare/.test(lower)) imageKey = 'dropping_funnel';
    else if (/شفط|فراغ|fiole à vide/.test(lower)) imageKey = 'buchner_vacuum_flask';
    else if (/بوخنر|büchner|buchner/.test(lower)) imageKey = 'buchner_funnel';
    else if (/وولف|woulfe|دريشل|drechsel/.test(lower)) imageKey = 'woulfe_bottle';
    else if (/سوكسليه|soxhlet/.test(lower)) imageKey = 'soxhlet_extractor';
    else if (/فيغرو|vigreux/.test(lower)) imageKey = 'vigreux_column';
    else if (/كيب|kipp/.test(lower)) imageKey = 'kipp_apparatus';
    else if (/حوجلة تقطير|ballon à distiller/.test(lower)) imageKey = 'round_flask';

    return {
      category: 'distillation_separation',
      categoryAr: CATEGORY_LABELS.distillation_separation,
      imageKey,
      defaultType: 'تقطير وفصل',
    };
  }

  if (/مخبار|éprouvette|eprouvette|cylinder|عياري|jaugée|jaugee|بكنومتر|pycnom|محرار|مقياس حرارة|thermom|محقنة|seringue/.test(lower)) {
    let imageKey: GlasswareImageKey = 'graduated_cylinder';
    if (/عياري|jaugée|jaugee|بكنومتر|pycnom/.test(lower)) imageKey = 'volumetric_flask';
    else if (/محرار|حرارة|thermom/.test(lower)) imageKey = 'lab_thermometer';
    else if (/محقنة|seringue/.test(lower)) imageKey = 'gas_syringe';

    return {
      category: 'volumetric_measuring',
      categoryAr: CATEGORY_LABELS.volumetric_measuring,
      imageKey,
      defaultType: 'قياس وحجوم',
    };
  }

  if (/أنبوب|انبوب|أنابيب|انابيب|tube|قضيب|قضبان|baguette|agitateur/.test(lower)) {
    let imageKey: GlasswareImageKey = 'test_tube';
    if (/ذراع جانبي|جانبي|dégagement latéral/.test(lower)) imageKey = 'side_arm_test_tube';
    else if (/حرف u|تحليل كهربائي|tube en u/.test(lower)) imageKey = 'u_tube_electrolysis';
    else if (/قضيب|قضبان|baguette|agitateur|توصيل/.test(lower)) imageKey = 'stirring_rod';

    return {
      category: 'tubes_rods',
      categoryAr: CATEGORY_LABELS.tubes_rods,
      imageKey,
      defaultType: 'أنابيب وقضبان',
    };
  }

  if (/بيتري|بيتر|petri|شرائح|شريحة|lames|lamelles|زجاجة ساعة|verre de montre|قطارة|compte.?goutte|dropper/.test(lower)) {
    let imageKey: GlasswareImageKey = 'petri_dish';
    if (/شرائح|شريحة|lames|lamelles/.test(lower)) imageKey = 'microscope_slides';
    else if (/ساعة|verre de montre/.test(lower)) imageKey = 'watch_glass';
    else if (/قطارة|تقطير|compte.?goutte|dropper/.test(lower)) imageKey = 'dropper_bottle';

    return {
      category: 'biology_containers',
      categoryAr: CATEGORY_LABELS.biology_containers,
      imageKey,
      defaultType: 'بيولوجيا وقطارات',
    };
  }

  if (/بيشر|bécher|becher|beaker|مخروطي|إرلنماير|ارلنماير|erlenmeyer|حوجلة|ballon|كروية|مصباح كحولي|lampe à alcool|جفنة|بوتقة|capsule|creuset|crucible/.test(lower)) {
    let imageKey: GlasswareImageKey = 'beaker';
    if (/مخروطي|إرلنماير|ارلنماير|erlenmeyer/.test(lower)) imageKey = 'erlenmeyer';
    else if (/حوجلة|كروية|كيلدال|ثلاث.*أعناق|عنق|ballon/.test(lower)) imageKey = 'round_flask';
    else if (/مصباح كحولي|lampe à alcool/.test(lower)) imageKey = 'alcohol_lamp';
    else if (/تبخير|evaporat/.test(lower)) imageKey = 'evaporating_dish';
    else if (/جفنة|بوتقة|creuset|crucible/.test(lower)) imageKey = 'porcelain_crucible';

    return {
      category: 'heating_mixing',
      categoryAr: CATEGORY_LABELS.heating_mixing,
      imageKey,
      defaultType: 'تسخين وخلط',
    };
  }

  let imageKey: GlasswareImageKey = 'reagent_bottle_clear';
  if (/عسلي|عسلية|معتم|ambré|ambre/.test(lower)) imageKey = 'reagent_bottle';
  else if (/بيسيت|رش|غسيل|pissette|wash/.test(lower)) imageKey = 'wash_bottle';
  else if (/تبلور|حوض|cristallisoir|cuve/.test(lower)) imageKey = 'crystallizer';
  else if (/مجفف|dessiccateur|desiccator/.test(lower)) imageKey = 'desiccator';
  else if (/ناقوس|فراغ|cloche/.test(lower)) imageKey = 'vacuum_bell_jar';
  else if (/هاون|مدقة|mortier|pilon/.test(lower)) imageKey = 'mortar_pestle';
  else if (/بقاعدة|غير مرقم|verre à pied|verre a pied/.test(lower)) imageKey = 'footed_glass';

  return {
    category: 'storage_general',
    categoryAr: CATEGORY_LABELS.storage_general,
    imageKey,
    defaultType: 'زجاجيات عامة',
  };
}

const ARABIC_STOPWORDS = new Set([
  'من',
  'في',
  'على',
  'مع',
  'او',
  'و',
  'الزجاج',
  'زجاج',
  'زجاجي',
  'زجاجية',
  'مخبري',
  'مخبرية',
  'سعة',
  'قياس',
  'للمخبر',
  'بالمخبر',
  'en',
  'verre',
  'de',
  'du',
  'la',
  'le',
  'les',
  'a',
  'au',
  'avec',
  'pour',
  'borosilicate',
  'borosilicaté',
  'pyrex',
  'gradue',
  'graduée',
  'classe',
  'laboratoire',
]);

function tokenizeMeaningful(value?: string): string[] {
  const norm = normalizeGlasswareKey(value);
  if (!norm) return [];
  return norm
    .split(/\s+/)
    .map(t => (t.startsWith('ال') && t.length > 4 ? t.slice(2) : t))
    .filter(t => t.length >= 2 && !ARABIC_STOPWORDS.has(t));
}

/**
 * Finds a strong semantic match in a catalog without falling back blindly to catalog[0].
 * Prevents genuinely distinct unlisted items (e.g., "حوجلة ثلاثية الأعناق" or "مبرد غراهام")
 * from being swallowed by generic matches like "حوجلة" or "مبرد".
 */
export function findStrongCatalogMatch<T extends GlasswareCatalogBaseTemplate>(
  catalog: readonly T[],
  nameAr?: string,
  designationFr?: string,
  type?: string
): { template: T; score: number } | null {
  const haystack = `${nameAr || ''} ${designationFr || ''} ${type || ''}`.toLowerCase().trim();
  if (!haystack) return null;

  const normalizedQueryName = normalizeGlasswareKey(nameAr);
  const normalizedQueryFr = normalizeGlasswareKey(designationFr);
  const queryNameTokens = tokenizeMeaningful(nameAr);
  const queryFrTokens = tokenizeMeaningful(designationFr);

  let bestTemplate: T | null = null;
  let bestScore = 0;

  for (const item of catalog) {
    const itemNormAr = normalizeGlasswareKey(item.nameAr);
    const itemNormFr = normalizeGlasswareKey(item.designationFr);

    // 1. Exact base name match (Arabic or French)
    if (normalizedQueryName && itemNormAr && normalizedQueryName === itemNormAr) {
      return { template: item, score: 250 };
    }
    if (normalizedQueryFr && itemNormFr && normalizedQueryFr === itemNormFr) {
      return { template: item, score: 240 };
    }

    const itemTokens = new Set([
      ...tokenizeMeaningful(item.nameAr),
      ...tokenizeMeaningful(item.designationFr),
      ...(item.keywords || []).flatMap(k => tokenizeMeaningful(k)),
      ...tokenizeMeaningful(item.type),
    ]);

    // 2. Measure how well the query's Arabic tokens are covered by this template
    let arCoverage = 0;
    if (queryNameTokens.length > 0) {
      const matchedCount = queryNameTokens.filter(t => itemTokens.has(t)).length;
      arCoverage = matchedCount / queryNameTokens.length;
    }

    // 3. Measure French token coverage
    let frCoverage = 0;
    if (queryFrTokens.length > 0) {
      const matchedCount = queryFrTokens.filter(t => itemTokens.has(t)).length;
      frCoverage = matchedCount / queryFrTokens.length;
    }

    // 4. Exact keyword hit (only counts strongly if keyword covers most of query or is highly specific)
    const rawScore = scoreGlasswareCatalogMatch(item, haystack);

    let compositeScore = 0;
    if (arCoverage >= 0.75 || frCoverage >= 0.75) {
      compositeScore = Math.round(Math.max(arCoverage, frCoverage) * 150) + Math.min(rawScore, 60);
    } else if (
      normalizedQueryName &&
      itemNormAr &&
      normalizedQueryName.length >= 6 &&
      itemNormAr.includes(normalizedQueryName)
    ) {
      compositeScore = 120;
    }

    if (compositeScore > bestScore) {
      bestScore = compositeScore;
      bestTemplate = item;
    }
  }

  if (bestTemplate && bestScore >= 90) {
    return { template: bestTemplate, score: bestScore };
  }
  return null;
}

/**
 * Automatically detects all glassware models present in stock or equipment records
 * that are missing from the provided catalog, synthesizing standardized catalog templates for them.
 */
export function findMissingCatalogModelsFromInventory(
  existingCatalog: readonly GlasswareCatalogTemplate[],
  stockItems: readonly StockLikeItem[],
  equipmentItems: readonly EquipmentLikeItem[],
  resolveImageByKey: (imageKey?: string) => string
): GlasswareCatalogTemplate[] {
  const missingMap = new Map<string, GlasswareCatalogTemplate>();

  const considerCandidate = (candidate: {
    nameAr: string;
    designationFr: string;
    type: string;
    unit: string;
    quantity: number;
    location: string;
    notes: string;
    imageKey?: GlasswareImageKey;
    imageUrl?: string;
  }) => {
    const rawName = (candidate.nameAr || '').trim();
    const rawFr = (candidate.designationFr || '').trim();
    if (!rawName && !rawFr) return;

    // Ignore non-glassware miscellaneous placeholders if clearly not labware
    const combinedLower = `${rawName} ${rawFr} ${candidate.type}`.toLowerCase();
    if (/وشيعة محرضة|مقاومة كهربائية|قاطعة/.test(combinedLower)) return;

    // Check against existing catalog first
    const strongHit = findStrongCatalogMatch(
      existingCatalog,
      rawName,
      rawFr,
      candidate.type
    );
    if (strongHit) return;

    const cleanBaseName = stripCapacityFromName(rawName) || rawName;
    const normKey = normalizeGlasswareKey(cleanBaseName || rawFr);
    if (!normKey) return;

    const extractedCaps = extractCapacitiesFromText(`${rawName} ${rawFr}`);
    const existingDiscovered = missingMap.get(normKey);

    if (existingDiscovered) {
      for (const cap of extractedCaps) {
        if (!existingDiscovered.capacities.includes(cap)) {
          existingDiscovered.capacities.push(cap);
        }
      }
      if (!existingDiscovered.image && candidate.imageUrl) {
        existingDiscovered.image = candidate.imageUrl;
      }
      return;
    }

    const inferred = inferCategoryAndImageKey(`${rawName} ${rawFr} ${candidate.type}`);
    const chosenImageKey = candidate.imageKey || inferred.imageKey;
    const capacities = extractedCaps.length > 0 ? extractedCaps : ['قياسي'];
    const cleanFr = stripCapacityFromName(rawFr) || rawFr || `${cleanBaseName} (Verrerie de laboratoire)`;

    missingMap.set(normKey, {
      id: slugifyCatalogId('auto', cleanBaseName || cleanFr),
      nameAr: cleanBaseName,
      designationFr: cleanFr,
      type: (candidate.type && candidate.type !== 'أخرى' ? candidate.type : inferred.defaultType),
      category: inferred.category,
      categoryAr: inferred.categoryAr,
      imageKey: chosenImageKey,
      image: candidate.imageUrl || resolveImageByKey(chosenImageKey),
      material: 'زجاج البوروسيليكات المخبري (مضاف آلياً من المخزن)',
      capacities,
      defaultCapacity: capacities[0],
      precisionClass: 'مواصفة مخبرية قياسية',
      thermalResistance: 'مناسب للاستخدام المخبري وفق نوع الزجاج',
      primaryUses:
        candidate.notes?.trim() ||
        `أداة مخبرية مسجلة في المخزن (${cleanBaseName})؛ يمكن إثراء مواصفاتها العلمية بالذكاء الاصطناعي في أي وقت.`,
      careAndSafety:
        'يُفحص من الشقوق قبل الاستعمال، ويُغسل بالماء المقطر ويُحفظ في الرف المخصص.',
      defaultUnit: candidate.unit || 'قطعة',
      defaultLocation: candidate.location || 'خزانة الزجاجيات',
      suggestedQuantity: Math.max(1, Number(candidate.quantity) || 1),
      keywords: Array.from(
        new Set([cleanBaseName, rawName, cleanFr, candidate.type].filter(Boolean))
      ),
      isAutoDetected: true,
    });
  };

  for (const item of stockItems) {
    considerCandidate({
      nameAr: item.nameAr || '',
      designationFr: item.designationFr || '',
      type: item.type || '',
      unit: item.unit || 'قطعة',
      quantity: Number(item.quantity) || 1,
      location: item.location || 'خزانة الزجاجيات',
      notes: item.notes || '',
      imageKey: item.imageKey,
      imageUrl: item.imageUrl,
    });
  }

  for (const eq of equipmentItems) {
    if (eq.type !== 'glassware') continue;
    considerCandidate({
      nameAr: eq.smartNameAr || eq.name || '',
      designationFr: eq.name && /[a-zA-Z]/.test(eq.name) ? eq.name : '',
      type: 'زجاجيات',
      unit: 'قطعة',
      quantity: Number(eq.totalQuantity) || 1,
      location: eq.location || 'خزانة الزجاجيات',
      notes: eq.smartDescriptionAr || eq.notes || '',
    });
  }

  return Array.from(missingMap.values());
}

/**
 * Builds the complete unified models list (`قائمة النماذج`):
 * Custom/AI models + Base official catalog + Any missing models auto-detected from inventory.
 */
export function mergeGlasswareCatalog(
  baseCatalog: readonly GlasswareCatalogTemplate[],
  customModels: readonly GlasswareCatalogTemplate[],
  stockItems: readonly StockLikeItem[],
  equipmentItems: readonly EquipmentLikeItem[],
  resolveImageByKey: (imageKey?: string) => string
): GlasswareCatalogTemplate[] {
  const byId = new Map<string, GlasswareCatalogTemplate>();
  const seenNormalizedNames = new Set<string>();

  // 1. Persisted custom / AI models take priority so user-enriched entries stay authoritative
  for (const custom of customModels) {
    if (!custom || !custom.id || !custom.nameAr) continue;
    const normalized: GlasswareCatalogTemplate = {
      ...custom,
      image: custom.image || resolveImageByKey(custom.imageKey),
      capacities:
        Array.isArray(custom.capacities) && custom.capacities.length > 0
          ? custom.capacities
          : [custom.defaultCapacity || 'قياسي'],
      keywords:
        Array.isArray(custom.keywords) && custom.keywords.length > 0
          ? custom.keywords
          : [custom.nameAr, custom.designationFr, custom.type].filter(Boolean),
      isCustom: true,
    };
    byId.set(normalized.id, normalized);
    const normName = normalizeGlasswareKey(normalized.nameAr);
    if (normName) seenNormalizedNames.add(normName);
  }

  // 2. Official illustrated catalog
  for (const base of baseCatalog) {
    if (byId.has(base.id)) continue;
    const normName = normalizeGlasswareKey(base.nameAr);
    if (normName && seenNormalizedNames.has(normName)) continue;
    byId.set(base.id, base);
    if (normName) seenNormalizedNames.add(normName);
  }

  const combinedSoFar = Array.from(byId.values());

  // 3. Auto-detected missing models from stock & equipment
  const autoDetected = findMissingCatalogModelsFromInventory(
    combinedSoFar,
    stockItems,
    equipmentItems,
    resolveImageByKey
  );

  for (const autoTpl of autoDetected) {
    if (byId.has(autoTpl.id)) continue;
    byId.set(autoTpl.id, autoTpl);
  }

  return Array.from(byId.values());
}

/**
 * Returns templates from the catalog that do not yet exist in the stock ledger.
 */
export function findMissingStockTemplates(
  fullCatalog: readonly GlasswareCatalogTemplate[],
  stockItems: readonly StockLikeItem[]
): GlasswareCatalogTemplate[] {
  const existingFullNames = new Set(
    stockItems.map(i => (i.nameAr || '').trim().toLowerCase()).filter(Boolean)
  );
  const existingBaseNames = new Set(
    stockItems.map(i => normalizeGlasswareKey(i.nameAr)).filter(Boolean)
  );

  return fullCatalog.filter(tpl => {
    const defaultFull = `${tpl.nameAr} ${tpl.defaultCapacity}`.trim().toLowerCase();
    if (existingFullNames.has(defaultFull)) return false;
    const normBase = normalizeGlasswareKey(tpl.nameAr);
    if (normBase && existingBaseNames.has(normBase)) return false;
    return true;
  });
}

/**
 * Converts AI identification result into a standardized GlasswareCatalogTemplate.
 */
export function aiIdentificationToCatalogTemplate(
  ai: AIGlasswareIdentificationResult,
  imageUrl: string,
  existingCatalog: readonly GlasswareCatalogTemplate[]
): GlasswareCatalogTemplate {
  const category: GlasswareCategoryId = VALID_CATEGORIES.has(ai.category)
    ? ai.category
    : inferCategoryAndImageKey(`${ai.nameAr} ${ai.designationFr} ${ai.type}`).category;
  const categoryAr = CATEGORY_LABELS[category] || GLASSWARE_CATEGORIES.find(c => c.id === category)?.label || 'الحفظ والزجاجيات العامة';

  const cleanNameAr = stripCapacityFromName(ai.nameAr) || ai.nameAr.trim() || 'صنف زجاجي جديد';
  const cleanFr = ai.designationFr?.trim() || `${cleanNameAr} (Verrerie de laboratoire)`;
  const capacities =
    Array.isArray(ai.capacities) && ai.capacities.length > 0
      ? Array.from(new Set(ai.capacities.map(c => c.trim()).filter(Boolean)))
      : [ai.defaultCapacity?.trim() || '250 ml'];
  const defaultCapacity =
    ai.defaultCapacity?.trim() && capacities.includes(ai.defaultCapacity.trim())
      ? ai.defaultCapacity.trim()
      : capacities[0];

  const matchedExisting =
    ai.matchedCatalogId
      ? existingCatalog.find(t => t.id === ai.matchedCatalogId)
      : undefined;

  const id = matchedExisting?.id || slugifyCatalogId('ai', cleanNameAr);

  return {
    id,
    nameAr: cleanNameAr,
    designationFr: cleanFr,
    type: ai.type?.trim() || cleanNameAr,
    category,
    categoryAr,
    imageKey: ai.imageKey || 'beaker',
    image: imageUrl,
    material: ai.material?.trim() || 'زجاج البوروسيليكات 3.3 (Pyrex)',
    capacities,
    defaultCapacity,
    precisionClass: ai.precisionClass?.trim() || 'مواصفة مخبرية قياسية',
    thermalResistance: ai.thermalResistance?.trim() || 'مناسب للاستخدام المخبري الاعتيادي',
    primaryUses: ai.primaryUses?.trim() || 'أداة زجاجية مخبرية للتجارب التعليمية.',
    careAndSafety: ai.careAndSafety?.trim() || 'يُغسل بالماء المقطر ويُحفظ في مكان آمن.',
    defaultUnit: ai.defaultUnit?.trim() || 'قطعة',
    defaultLocation: ai.defaultLocation?.trim() || 'خزانة الزجاجيات — الرف A1',
    suggestedQuantity: Math.max(1, Number(ai.suggestedQuantity) || 2),
    keywords: Array.from(
      new Set([cleanNameAr, ai.nameAr, cleanFr, ai.type, ...(ai.keywords || [])].filter(Boolean))
    ),
    isCustom: true,
  };
}
