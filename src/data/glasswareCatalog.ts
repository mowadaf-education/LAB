import singleBeakerImg from '../assets/images/single_beaker_1795512915437.jpg';
import singleErlenmeyerImg from '../assets/images/single_erlenmeyer_1795512914663.jpg';
import singleGraduatedCylinderImg from '../assets/images/single_graduated_cylinder_1795512916535.jpg';
import singleVolumetricFlaskImg from '../assets/images/single_volumetric_flask_1795512915628.jpg';
import singleMohrBuretteImg from '../assets/images/single_mohr_burette_1795512918162.jpg';
import singleVolumetricPipetteImg from '../assets/images/single_volumetric_pipette_1795512917186.jpg';
import singleGraduatedPipetteImg from '../assets/images/single_graduated_pipette_1795512917639.jpg';
import singleTestTubeImg from '../assets/images/single_test_tube_1795512917508.jpg';
import singleRoundFlaskImg from '../assets/images/single_round_flask_1795512918226.jpg';
import singleStirringRodImg from '../assets/images/single_stirring_rod_1795512918612.jpg';
import singleSeparatoryFunnelImg from '../assets/images/single_separatory_funnel_1795512918672.jpg';
import singleLiebigCondenserImg from '../assets/images/single_liebig_condenser_1795512919260.jpg';
import singleFilterFunnelImg from '../assets/images/single_filter_funnel_1795512920099.jpg';
import singleWoulfeBottleImg from '../assets/images/single_woulfe_bottle_1795513043152.jpg';
import singlePetriDishImg from '../assets/images/single_petri_dish_1795513042757.jpg';
import singleWatchGlassImg from '../assets/images/single_watch_glass_1795513026995.jpg';
import singleDropperBottleImg from '../assets/images/single_dropper_bottle_1795512967907.jpg';
import singlePorcelainCrucibleImg from '../assets/images/single_porcelain_crucible_1795513043279.jpg';
import singleDesiccatorImg from '../assets/images/single_desiccator_1795514960766.jpg';
import singleAlcoholLampImg from '../assets/images/single_alcohol_lamp_1795514961855.jpg';
import singleMortarPestleImg from '../assets/images/single_mortar_pestle_1795514961194.jpg';
import singleCrystallizerImg from '../assets/images/single_crystallizer_1795514963145.jpg';
import singleBuchnerFunnelImg from '../assets/images/single_buchner_funnel_1795514963001.jpg';
import singleReagentBottleImg from '../assets/images/single_reagent_bottle_1795514964089.jpg';
import singleLabThermometerImg from '../assets/images/single_lab_thermometer_1795514962857.jpg';
import singleKippApparatusImg from '../assets/images/single_kipp_apparatus_1795514964548.jpg';
import singleMicroscopeSlidesImg from '../assets/images/single_microscope_slides_1795514964018.jpg';
import singleEvaporatingDishImg from '../assets/images/single_evaporating_dish_1795514964378.jpg';
import singleWashBottleImg from '../assets/images/single_wash_bottle_1795971923357.jpg';
import singleSoxhletExtractorImg from '../assets/images/single_soxhlet_extractor_1795971924027.jpg';
import singleVigreuxColumnImg from '../assets/images/single_vigreux_column_1795971924161.jpg';
import singleUTubeElectrolysisImg from '../assets/images/single_u_tube_electrolysis_1795971924638.jpg';
import singleGasSyringeImg from '../assets/images/single_gas_syringe_1795971925418.jpg';
import singleDroppingFunnelImg from '../assets/images/single_dropping_funnel_1795971925838.jpg';
import singleReagentBottleClearImg from '../assets/images/single_reagent_bottle_clear_1795988505569.jpg';
import singleBuchnerVacuumFlaskImg from '../assets/images/single_buchner_vacuum_flask_1795988505840.jpg';
import singleAllihnCondenserImg from '../assets/images/single_allihn_condenser_1795988506716.jpg';
import singleVacuumBellJarImg from '../assets/images/single_vacuum_bell_jar_1795988507361.jpg';
import singleSideArmTestTubeImg from '../assets/images/single_side_arm_test_tube_1795988507676.jpg';
import singleFootedGlassImg from '../assets/images/single_footed_glass_1795988508473.jpg';

import {
  GLASSWARE_CATALOG_DATA,
  GLASSWARE_CATEGORIES,
  GlasswareCatalogTemplate,
  GlasswareCategoryId,
  GlasswareImageKey,
  GlasswareQuickFillModel,
  matchGlasswareCatalogFromList,
} from './glasswareCatalogData';

export { GLASSWARE_CATEGORIES };
export type { GlasswareCatalogTemplate, GlasswareCategoryId, GlasswareImageKey, GlasswareQuickFillModel };

export const GLASSWARE_IMAGE_MAP: Record<GlasswareImageKey, string> = {
  beaker: singleBeakerImg,
  erlenmeyer: singleErlenmeyerImg,
  graduated_cylinder: singleGraduatedCylinderImg,
  volumetric_flask: singleVolumetricFlaskImg,
  mohr_burette: singleMohrBuretteImg,
  volumetric_pipette: singleVolumetricPipetteImg,
  graduated_pipette: singleGraduatedPipetteImg,
  test_tube: singleTestTubeImg,
  round_flask: singleRoundFlaskImg,
  stirring_rod: singleStirringRodImg,
  separatory_funnel: singleSeparatoryFunnelImg,
  liebig_condenser: singleLiebigCondenserImg,
  filter_funnel: singleFilterFunnelImg,
  woulfe_bottle: singleWoulfeBottleImg,
  petri_dish: singlePetriDishImg,
  watch_glass: singleWatchGlassImg,
  dropper_bottle: singleDropperBottleImg,
  porcelain_crucible: singlePorcelainCrucibleImg,
  desiccator: singleDesiccatorImg,
  alcohol_lamp: singleAlcoholLampImg,
  mortar_pestle: singleMortarPestleImg,
  crystallizer: singleCrystallizerImg,
  buchner_funnel: singleBuchnerFunnelImg,
  reagent_bottle: singleReagentBottleImg,
  lab_thermometer: singleLabThermometerImg,
  kipp_apparatus: singleKippApparatusImg,
  microscope_slides: singleMicroscopeSlidesImg,
  evaporating_dish: singleEvaporatingDishImg,
  wash_bottle: singleWashBottleImg,
  soxhlet_extractor: singleSoxhletExtractorImg,
  vigreux_column: singleVigreuxColumnImg,
  u_tube_electrolysis: singleUTubeElectrolysisImg,
  gas_syringe: singleGasSyringeImg,
  dropping_funnel: singleDroppingFunnelImg,
  reagent_bottle_clear: singleReagentBottleClearImg,
  buchner_vacuum_flask: singleBuchnerVacuumFlaskImg,
  allihn_condenser: singleAllihnCondenserImg,
  vacuum_bell_jar: singleVacuumBellJarImg,
  side_arm_test_tube: singleSideArmTestTubeImg,
  footed_glass: singleFootedGlassImg,
};

export interface GlasswareImageGalleryOption {
  key: string;
  labelAr: string;
  labelFr: string;
  category: GlasswareCategoryId;
  image: string;
  isCustomStudio?: boolean;
  id?: string;
  sourceName?: string;
  sourcePageUrl?: string;
  license?: string;
}

export const GLASSWARE_IMAGE_GALLERY: GlasswareImageGalleryOption[] = [
  { key: 'beaker', labelAr: 'بيشر مدرج بيريكس', labelFr: 'Bécher gradué', category: 'heating_mixing', image: GLASSWARE_IMAGE_MAP.beaker },
  { key: 'erlenmeyer', labelAr: 'حوجلة مخروطية (إرلنماير)', labelFr: 'Fiole Erlenmeyer', category: 'heating_mixing', image: GLASSWARE_IMAGE_MAP.erlenmeyer },
  { key: 'round_flask', labelAr: 'حوجلة كروية القاع / التقطير', labelFr: 'Ballon à fond rond', category: 'heating_mixing', image: GLASSWARE_IMAGE_MAP.round_flask },
  { key: 'alcohol_lamp', labelAr: 'مصباح كحولي زجاجي', labelFr: 'Lampe à alcool', category: 'heating_mixing', image: GLASSWARE_IMAGE_MAP.alcohol_lamp },
  { key: 'evaporating_dish', labelAr: 'جفنة تبخير خزفية', labelFr: 'Capsule d’évaporation', category: 'heating_mixing', image: GLASSWARE_IMAGE_MAP.evaporating_dish },
  { key: 'porcelain_crucible', labelAr: 'جفنة / بوتقة خزفية بغطاء', labelFr: 'Creuset en porcelaine', category: 'heating_mixing', image: GLASSWARE_IMAGE_MAP.porcelain_crucible },
  { key: 'graduated_cylinder', labelAr: 'مخبار مدرج بقاعدة سداسية', labelFr: 'Éprouvette graduée', category: 'volumetric_measuring', image: GLASSWARE_IMAGE_MAP.graduated_cylinder },
  { key: 'volumetric_flask', labelAr: 'حوجلة عيارية بسدادة', labelFr: 'Fiole jaugée', category: 'volumetric_measuring', image: GLASSWARE_IMAGE_MAP.volumetric_flask },
  { key: 'lab_thermometer', labelAr: 'مقياس حرارة مخبري (محرار)', labelFr: 'Thermomètre de laboratoire', category: 'volumetric_measuring', image: GLASSWARE_IMAGE_MAP.lab_thermometer },
  { key: 'gas_syringe', labelAr: 'محقنة غازية مدرجة', labelFr: 'Seringue à gaz', category: 'volumetric_measuring', image: GLASSWARE_IMAGE_MAP.gas_syringe },
  { key: 'mohr_burette', labelAr: 'سحاحة مدرجة بحنفية للمعايرة', labelFr: 'Burette graduée', category: 'titration_pipetting', image: GLASSWARE_IMAGE_MAP.mohr_burette },
  { key: 'volumetric_pipette', labelAr: 'ماصة عيارية (بخط أو خطين)', labelFr: 'Pipette jaugée', category: 'titration_pipetting', image: GLASSWARE_IMAGE_MAP.volumetric_pipette },
  { key: 'graduated_pipette', labelAr: 'ماصة مدرجة دقيقة', labelFr: 'Pipette graduée', category: 'titration_pipetting', image: GLASSWARE_IMAGE_MAP.graduated_pipette },
  { key: 'test_tube', labelAr: 'أنبوب اختبار بيريكس', labelFr: 'Tube à essais', category: 'tubes_rods', image: GLASSWARE_IMAGE_MAP.test_tube },
  { key: 'side_arm_test_tube', labelAr: 'أنبوب اختبار بذراع جانبي', labelFr: 'Tube à dégagement latéral', category: 'tubes_rods', image: GLASSWARE_IMAGE_MAP.side_arm_test_tube },
  { key: 'u_tube_electrolysis', labelAr: 'أنبوب على شكل حرف U', labelFr: 'Tube en U', category: 'tubes_rods', image: GLASSWARE_IMAGE_MAP.u_tube_electrolysis },
  { key: 'stirring_rod', labelAr: 'قضيب زجاجي للتحريك والتوصيل', labelFr: 'Agitateur / Baguette en verre', category: 'tubes_rods', image: GLASSWARE_IMAGE_MAP.stirring_rod },
  { key: 'separatory_funnel', labelAr: 'حباب الإبانة (قمع فصل)', labelFr: 'Ampoule à décanter', category: 'distillation_separation', image: GLASSWARE_IMAGE_MAP.separatory_funnel },
  { key: 'dropping_funnel', labelAr: 'قمع إضافة وتنقيط متوازن الضغط', labelFr: 'Ampoule de coulée', category: 'distillation_separation', image: GLASSWARE_IMAGE_MAP.dropping_funnel },
  { key: 'liebig_condenser', labelAr: 'مكثف ليبيق المستقيم للتقطير', labelFr: 'Réfrigérant de Liebig', category: 'distillation_separation', image: GLASSWARE_IMAGE_MAP.liebig_condenser },
  { key: 'allihn_condenser', labelAr: 'مكثف كروي للارتداد (أليهن)', labelFr: 'Réfrigérant à boules d’Allihn', category: 'distillation_separation', image: GLASSWARE_IMAGE_MAP.allihn_condenser },
  { key: 'vigreux_column', labelAr: 'عمود التقطير المجزأ (فيغرو)', labelFr: 'Colonne de Vigreux', category: 'distillation_separation', image: GLASSWARE_IMAGE_MAP.vigreux_column },
  { key: 'soxhlet_extractor', labelAr: 'جهاز سوكسليه للاستخلاص', labelFr: 'Extracteur de Soxhlet', category: 'distillation_separation', image: GLASSWARE_IMAGE_MAP.soxhlet_extractor },
  { key: 'filter_funnel', labelAr: 'قمع ترشيح زجاجي', labelFr: 'Entonnoir en verre', category: 'distillation_separation', image: GLASSWARE_IMAGE_MAP.filter_funnel },
  { key: 'buchner_funnel', labelAr: 'قمع بوخنر الخزفي للترشيح', labelFr: 'Entonnoir Büchner', category: 'distillation_separation', image: GLASSWARE_IMAGE_MAP.buchner_funnel },
  { key: 'buchner_vacuum_flask', labelAr: 'حوجلة الترشيح بالشفط (تحت الفراغ)', labelFr: 'Fiole à vide (Büchner)', category: 'distillation_separation', image: GLASSWARE_IMAGE_MAP.buchner_vacuum_flask },
  { key: 'woulfe_bottle', labelAr: 'قارورة وولف / غسل الغازات', labelFr: 'Flacon de Woulfe / Drechsel', category: 'distillation_separation', image: GLASSWARE_IMAGE_MAP.woulfe_bottle },
  { key: 'kipp_apparatus', labelAr: 'جهاز كيب لتوليد الغازات', labelFr: 'Appareil de Kipp', category: 'distillation_separation', image: GLASSWARE_IMAGE_MAP.kipp_apparatus },
  { key: 'petri_dish', labelAr: 'علبة بيتري زجاجية', labelFr: 'Boîte de Petri', category: 'biology_containers', image: GLASSWARE_IMAGE_MAP.petri_dish },
  { key: 'microscope_slides', labelAr: 'شرائح مجهرية وساترات', labelFr: 'Lames et lamelles', category: 'biology_containers', image: GLASSWARE_IMAGE_MAP.microscope_slides },
  { key: 'watch_glass', labelAr: 'زجاجة ساعة', labelFr: 'Verre de montre', category: 'biology_containers', image: GLASSWARE_IMAGE_MAP.watch_glass },
  { key: 'dropper_bottle', labelAr: 'قارورة تقطير كاشف (قطارة)', labelFr: 'Flacon compte-gouttes', category: 'biology_containers', image: GLASSWARE_IMAGE_MAP.dropper_bottle },
  { key: 'reagent_bottle_clear', labelAr: 'قارورة كواشف شفافة بسدادة', labelFr: 'Flacon de réactif clair', category: 'storage_general', image: GLASSWARE_IMAGE_MAP.reagent_bottle_clear },
  { key: 'reagent_bottle', labelAr: 'قارورة كواشف عسلية معتمة', labelFr: 'Flacon de réactif ambré', category: 'storage_general', image: GLASSWARE_IMAGE_MAP.reagent_bottle },
  { key: 'wash_bottle', labelAr: 'قارورة غسيل ورش (بيسيت)', labelFr: 'Pissette de lavage', category: 'storage_general', image: GLASSWARE_IMAGE_MAP.wash_bottle },
  { key: 'crystallizer', labelAr: 'حوض التبلور الزجاجي', labelFr: 'Cristallisoir en verre', category: 'storage_general', image: GLASSWARE_IMAGE_MAP.crystallizer },
  { key: 'desiccator', labelAr: 'مجفف زجاجي بغطاء', labelFr: 'Dessiccateur en verre', category: 'storage_general', image: GLASSWARE_IMAGE_MAP.desiccator },
  { key: 'vacuum_bell_jar', labelAr: 'ناقوس زجاجي تحت الفراغ', labelFr: 'Cloche à vide', category: 'storage_general', image: GLASSWARE_IMAGE_MAP.vacuum_bell_jar },
  { key: 'mortar_pestle', labelAr: 'هاون ومدقة خزفية للسحق', labelFr: 'Mortier et pilon en porcelaine', category: 'storage_general', image: GLASSWARE_IMAGE_MAP.mortar_pestle },
  { key: 'footed_glass', labelAr: 'كأس زجاجي بقاعدة غير مدرج', labelFr: 'Verre à pied', category: 'storage_general', image: GLASSWARE_IMAGE_MAP.footed_glass },
];

export interface CustomStudioImageRef {
  id?: string;
  key: string;
  labelAr: string;
  labelFr: string;
  category: GlasswareCategoryId;
  image: string;
  sourceName?: string;
  sourcePageUrl?: string;
  license?: string;
}

export function mergeGlasswareStudioGallery(
  customImages: readonly CustomStudioImageRef[] = []
): GlasswareImageGalleryOption[] {
  const customOptions: GlasswareImageGalleryOption[] = customImages
    .filter((img) => Boolean(img && img.key && img.image))
    .map((img) => ({
      id: img.id || img.key,
      key: img.key,
      labelAr: img.labelAr,
      labelFr: img.labelFr || '',
      category: img.category,
      image: img.image,
      isCustomStudio: true,
      sourceName: img.sourceName,
      sourcePageUrl: img.sourcePageUrl,
      license: img.license,
    }));
  return [...customOptions, ...GLASSWARE_IMAGE_GALLERY];
}

export function isValidGlasswareImageKey(key?: string): key is GlasswareImageKey {
  return Boolean(key && key in GLASSWARE_IMAGE_MAP);
}

export function resolveImageForGlasswareKey(
  imageKey?: string,
  customImages?: readonly { key: string; image: string }[]
): string {
  if (imageKey && customImages && customImages.length > 0) {
    const customHit = customImages.find((c) => c.key === imageKey);
    if (customHit?.image) return customHit.image;
  }
  if (imageKey && imageKey in GLASSWARE_IMAGE_MAP) {
    return GLASSWARE_IMAGE_MAP[imageKey as GlasswareImageKey];
  }
  return GLASSWARE_IMAGE_MAP.beaker;
}

export const GLASSWARE_CATALOG: GlasswareCatalogTemplate[] = GLASSWARE_CATALOG_DATA.map(item => ({
  ...item,
  image: GLASSWARE_IMAGE_MAP[item.imageKey],
}));

export function findGlasswareCatalogMatch(
  nameAr?: string,
  designationFr?: string,
  type?: string,
  extraCatalog?: readonly GlasswareCatalogTemplate[]
): GlasswareCatalogTemplate {
  const combined =
    extraCatalog && extraCatalog.length > 0
      ? [...extraCatalog, ...GLASSWARE_CATALOG]
      : GLASSWARE_CATALOG;
  return matchGlasswareCatalogFromList(combined, nameAr, designationFr, type);
}

export function buildQuickFillList(catalog: readonly GlasswareCatalogTemplate[]): GlasswareQuickFillModel[] {
  return catalog.flatMap(tpl =>
    tpl.capacities.map(cap => ({
      id: `${tpl.id}__${cap}`,
      nameAr: `${tpl.nameAr} ${cap}`,
      designationFr: `${tpl.designationFr} (${cap})`,
      capacity: cap,
      type: tpl.type,
      categoryAr: tpl.categoryAr,
      image: tpl.image,
      unit: tpl.defaultUnit,
      location: tpl.defaultLocation,
      suggestedQuantity: tpl.suggestedQuantity,
      notes: tpl.careAndSafety,
    }))
  );
}

export const GLASSWARE_QUICK_FILL_LIST: GlasswareQuickFillModel[] = buildQuickFillList(GLASSWARE_CATALOG);

export function resolveGlasswareImage(
  nameAr?: string,
  designationFr?: string,
  type?: string,
  quickModelId?: string,
  extraCatalog?: readonly GlasswareCatalogTemplate[],
  customImageUrl?: string,
  explicitImageKey?: string,
  customStudioImages?: readonly { key: string; image: string }[]
): string {
  if (customImageUrl && customImageUrl.trim()) {
    return customImageUrl;
  }

  if (explicitImageKey && customStudioImages && customStudioImages.length > 0) {
    const studioHit = customStudioImages.find((img) => img.key === explicitImageKey);
    if (studioHit?.image) return studioHit.image;
  }

  if (explicitImageKey && isValidGlasswareImageKey(explicitImageKey)) {
    return GLASSWARE_IMAGE_MAP[explicitImageKey];
  }

  const combined =
    extraCatalog && extraCatalog.length > 0
      ? [...extraCatalog, ...GLASSWARE_CATALOG]
      : GLASSWARE_CATALOG;

  if (quickModelId) {
    const quickList = buildQuickFillList(combined);
    const quickHit = quickList.find(m => m.id === quickModelId);
    if (quickHit) return quickHit.image;
  }

  const haystack = `${nameAr || ''} ${designationFr || ''} ${type || ''}`.toLowerCase().trim();
  if (!haystack) {
    return GLASSWARE_CATALOG[0].image;
  }

  return matchGlasswareCatalogFromList(combined, nameAr, designationFr, type).image;
}

export function resolveGlasswareItemImage(
  item: {
    nameAr?: string;
    designationFr?: string;
    type?: string;
    imageKey?: string;
    imageUrl?: string;
  },
  extraCatalog?: readonly GlasswareCatalogTemplate[],
  customStudioImages?: readonly { key: string; image: string }[]
): string {
  return resolveGlasswareImage(
    item.nameAr,
    item.designationFr,
    item.type,
    undefined,
    extraCatalog,
    item.imageUrl,
    item.imageKey,
    customStudioImages
  );
}
