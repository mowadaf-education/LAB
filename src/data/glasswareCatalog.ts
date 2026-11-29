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

export function resolveImageForGlasswareKey(imageKey?: string): string {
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
  customImageUrl?: string
): string {
  if (customImageUrl && customImageUrl.trim()) {
    return customImageUrl;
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
