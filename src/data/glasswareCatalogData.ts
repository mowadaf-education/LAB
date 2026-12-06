export type GlasswareCategoryId =
  | 'heating_mixing'
  | 'volumetric_measuring'
  | 'titration_pipetting'
  | 'tubes_rods'
  | 'distillation_separation'
  | 'biology_containers'
  | 'storage_general';

export type GlasswareImageKey =
  | 'beaker'
  | 'erlenmeyer'
  | 'graduated_cylinder'
  | 'volumetric_flask'
  | 'mohr_burette'
  | 'volumetric_pipette'
  | 'graduated_pipette'
  | 'test_tube'
  | 'round_flask'
  | 'stirring_rod'
  | 'separatory_funnel'
  | 'liebig_condenser'
  | 'filter_funnel'
  | 'woulfe_bottle'
  | 'petri_dish'
  | 'watch_glass'
  | 'dropper_bottle'
  | 'porcelain_crucible'
  | 'desiccator'
  | 'alcohol_lamp'
  | 'mortar_pestle'
  | 'crystallizer'
  | 'buchner_funnel'
  | 'reagent_bottle'
  | 'lab_thermometer'
  | 'kipp_apparatus'
  | 'microscope_slides'
  | 'evaporating_dish'
  | 'wash_bottle'
  | 'soxhlet_extractor'
  | 'vigreux_column'
  | 'u_tube_electrolysis'
  | 'gas_syringe'
  | 'dropping_funnel'
  | 'reagent_bottle_clear'
  | 'buchner_vacuum_flask'
  | 'allihn_condenser'
  | 'vacuum_bell_jar'
  | 'side_arm_test_tube'
  | 'footed_glass';

export interface GlasswareCatalogBaseTemplate {
  id: string;
  nameAr: string;
  designationFr: string;
  type: string;
  category: GlasswareCategoryId;
  categoryAr: string;
  imageKey: GlasswareImageKey;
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
  isCustom?: boolean;
  isAutoDetected?: boolean;
}

export interface GlasswareCatalogTemplate extends GlasswareCatalogBaseTemplate {
  image: string;
}

export interface GlasswareQuickFillModel {
  id: string;
  nameAr: string;
  designationFr: string;
  capacity: string;
  type: string;
  categoryAr: string;
  image: string;
  unit: string;
  location: string;
  suggestedQuantity: number;
  notes: string;
}

export const GLASSWARE_CATEGORIES: Array<{ id: GlasswareCategoryId | 'all'; label: string }> = [
  { id: 'all', label: 'كل النماذج' },
  { id: 'heating_mixing', label: 'التسخين والخلط' },
  { id: 'volumetric_measuring', label: 'القياس والحجوم' },
  { id: 'titration_pipetting', label: 'المعايرة والسحب' },
  { id: 'tubes_rods', label: 'الأنابيب والقضبان' },
  { id: 'distillation_separation', label: 'التقطير والفصل' },
  { id: 'biology_containers', label: 'البيولوجيا والقطارات' },
  { id: 'storage_general', label: 'الحفظ والزجاجيات العامة' },
];

export const GLASSWARE_CATALOG_DATA: GlasswareCatalogBaseTemplate[] = [
  // =========================================================
  // 1. أواني التسخين والخلط (heating_mixing)
  // =========================================================
  {
    id: 'beaker_pyrex',
    nameAr: 'بيشر مدرج بيريكس',
    designationFr: 'Bécher gradué en verre borosilicaté (Forme basse)',
    type: 'بيشر',
    category: 'heating_mixing',
    categoryAr: 'أواني التسخين والخلط',
    imageKey: 'beaker',
    material: 'زجاج البوروسيليكات 3.3 (Pyrex)',
    capacities: ['25 ml', '50 ml', '100 ml', '250 ml', '500 ml', '1000 ml'],
    defaultCapacity: '250 ml',
    precisionClass: 'تقريبي (±5% للتحضير والخلط)',
    thermalResistance: 'مقاوم للتسخين المباشر والصدمات الحرارية حتى 500°C',
    primaryUses: 'تحضير المحاليل، إذابة المواد الصلبة، التسخين على موقد أو صفيحة تسخين، وإجراء التفاعلات الكيميائية العامة.',
    careAndSafety: 'يُمنع تسخين البيشر وهو فارغ أو ملامسة قاعه الساخن لسطح مبلل بارد؛ يُغسل بفرشاة ناعمة ويُشطف بالماء المقطر.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الزجاجيات — الرف A1',
    suggestedQuantity: 10,
    keywords: ['بيشر', 'بيشر مدرج', 'كأس بيشر', 'كأس مدرج', 'becher', 'bécher', 'beaker', 'كأس زجاجي'],
  },
  {
    id: 'beaker_tall_form',
    nameAr: 'بيشر زجاجي طويل الشكل (بيرزليوس)',
    designationFr: 'Bécher forme haute (Berzelius) en verre borosilicaté',
    type: 'بيشر طويل',
    category: 'heating_mixing',
    categoryAr: 'أواني التسخين والخلط',
    imageKey: 'beaker',
    material: 'زجاج البوروسيليكات 3.3 (Pyrex)',
    capacities: ['100 ml', '250 ml', '400 ml', '600 ml'],
    defaultCapacity: '250 ml',
    precisionClass: 'تقريبي (±5% مع فوهة صب)',
    thermalResistance: 'مقاوم للتسخين حتى 500°C وعلى الحمام المائي',
    primaryUses: 'عمليات المعايرة الكهرومترية، غمر الأقطاب في حيز ضيق، والتسخين مع تقليل مساحة التبخر.',
    careAndSafety: 'أكثر عرضة للانقلاب بسبب ارتفاعه؛ يُوضع دائماً في موضع مستقر ويُحرك بقضيب زجاجي برفق.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الزجاجيات — الرف A1',
    suggestedQuantity: 6,
    keywords: ['بيشر طويل', 'بيرزليوس', 'forme haute', 'berzelius'],
  },
  {
    id: 'erlenmeyer_flask',
    nameAr: 'حوجلة مخروطية (إرلنماير)',
    designationFr: 'Fiole d’Erlenmeyer graduée col étroit',
    type: 'حوجلة مخروطية',
    category: 'heating_mixing',
    categoryAr: 'أواني التسخين والخلط',
    imageKey: 'erlenmeyer',
    material: 'زجاج البوروسيليكات 3.3 (Pyrex)',
    capacities: ['50 ml', '100 ml', '250 ml', '500 ml', '1000 ml'],
    defaultCapacity: '250 ml',
    precisionClass: 'تقريبي (±5% مع تدريجات بيضاء)',
    thermalResistance: 'مناسب للتسخين والارتداد البخاري حتى 500°C',
    primaryUses: 'المعايرة الحمضية القاعدية (يمنع تناثر القطرات أثناء الرج الدائري)، تسخين المحاليل المتطايرة، وحفظ الأوساط الزرعية.',
    careAndSafety: 'يُرج دائرياً برفق أثناء المعايرة؛ تُغلق بسدادة مطاطية أو بارافيلم عند الحفظ المؤقت فقط بدون تسخين.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الزجاجيات — الرف A2',
    suggestedQuantity: 8,
    keywords: ['إرلنماير', 'ارلنماير', 'مخروطية', 'erlenmeyer', 'fiole conique'],
  },
  {
    id: 'erlenmeyer_wide_neck',
    nameAr: 'حوجلة مخروطية واسعة العنق',
    designationFr: 'Fiole d’Erlenmeyer col large en verre Pyrex',
    type: 'حوجلة مخروطية واسعة العنق',
    category: 'heating_mixing',
    categoryAr: 'أواني التسخين والخلط',
    imageKey: 'erlenmeyer',
    material: 'زجاج البوروسيليكات 3.3 مقوى الحافة',
    capacities: ['100 ml', '250 ml', '500 ml'],
    defaultCapacity: '250 ml',
    precisionClass: 'تقريبي (±5%) بعنق واسع لتسهيل الإضافة',
    thermalResistance: 'مناسب للتسخين والخلط المغناطيسي حتى 500°C',
    primaryUses: 'إضافة المساحيق الصلبة بسهولة، الترشيح المباشر عبر قمع، وحضن المزارع الميكروبية.',
    careAndSafety: 'يُنظف بسهولة أكبر من ذي العنق الضيق؛ يُمنع سده بإحكام أثناء التسخين.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الزجاجيات — الرف A2',
    suggestedQuantity: 6,
    keywords: ['واسعة العنق', 'عنق واسع', 'col large'],
  },
  {
    id: 'round_bottom_flask',
    nameAr: 'حوجلة كروية القاع للتسخين والتقطير',
    designationFr: 'Ballon à fond rond col court (Verre Pyrex)',
    type: 'حوجلة كروية',
    category: 'heating_mixing',
    categoryAr: 'أواني التسخين والخلط',
    imageKey: 'round_flask',
    material: 'زجاج البوروسيليكات المقوى ذو سمك منتظم',
    capacities: ['100 ml', '250 ml', '500 ml', '1000 ml'],
    defaultCapacity: '250 ml',
    precisionClass: 'تصميم كروي لتوزيع الحرارة بالتساوي',
    thermalResistance: 'مثالي للتسخين في حاضنة التسخين (Chauffe-ballon) أو التقطير تحت الارتداد',
    primaryUses: 'تركيبات التصنيع العضوي (الأسترة، التصبن)، عمليات التقطير البسيط والجزئي، والغليان المنتظم.',
    careAndSafety: 'تُثبّت دائماً بماسك ومقبض معدني على الحامل، وتُضاف حبات الخفان لتنظيم الغليان.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الزجاجيات — الرف A3',
    suggestedQuantity: 4,
    keywords: ['كروية القاع', 'حوجلة كروية', 'كروية', 'ballon fond rond', 'ballon rond', 'fond rond'],
  },
  {
    id: 'flat_bottom_flask',
    nameAr: 'حوجلة مسطحة القاع',
    designationFr: 'Ballon à fond plat en verre borosilicaté',
    type: 'حوجلة مسطحة القاع',
    category: 'heating_mixing',
    categoryAr: 'أواني التسخين والخلط',
    imageKey: 'round_flask',
    material: 'زجاج البوروسيليكات 3.3',
    capacities: ['100 ml', '250 ml', '500 ml', '1000 ml'],
    defaultCapacity: '250 ml',
    precisionClass: 'قاعدة مسطحة للوضع المباشر على الطاولة',
    thermalResistance: 'مناسب للتسخين اللطيف على صفيحة تسخين حتى 400°C',
    primaryUses: 'حفظ وغلي المحاليل في الكيمياء العامة، تركيب مولدات الغازات البسيطة دون الحاجة لحامل دائم.',
    careAndSafety: 'لا تُستعمل تحت الفراغ العالي بسبب استواء القاعدة؛ تُسخن تدريجياً على شبكة أو صفيحة حرارية.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الزجاجيات — الرف A3',
    suggestedQuantity: 6,
    keywords: ['مسطحة القاع', 'fond plat'],
  },
  {
    id: 'kjeldahl_flask',
    nameAr: 'حوجلة كيلدال طويلة العنق للهضم',
    designationFr: 'Ballon de Kjeldahl col long en verre borosilicaté',
    type: 'حوجلة كيلدال',
    category: 'heating_mixing',
    categoryAr: 'أواني التسخين والخلط',
    imageKey: 'round_flask',
    material: 'زجاج البوروسيليكات الثقيل المقاوم للأحماض الساخنة',
    capacities: ['250 ml', '500 ml'],
    defaultCapacity: '500 ml',
    precisionClass: 'عنق طويل مائل لمنع فوران الأحماض',
    thermalResistance: 'مقاومة فائقة للتسخين المستمر مع الأحماض المركزة حتى 500°C',
    primaryUses: 'هضم المواد العضوية لتقدير الآزوت (النيتروجين)، والتسخين المائل لتقليل تطاير القطرات.',
    careAndSafety: 'تُجرى عمليات الهضم بحمض الكبريتيك داخل خزانة سحب الأبخرة (Hotte) مع ارتداء النظارات الواقية.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الزجاجيات — الرف A3',
    suggestedQuantity: 3,
    keywords: ['كيلدال', 'kjeldahl', 'هضم'],
  },
  {
    id: 'glass_alcohol_lamp',
    nameAr: 'مصباح كحولي زجاجي بفتيل وغطاء',
    designationFr: 'Lampe à alcool en verre avec mèche et capuchon',
    type: 'مصباح كحولي',
    category: 'heating_mixing',
    categoryAr: 'أواني التسخين والخلط',
    imageKey: 'alcohol_lamp',
    material: 'زجاج سميك مقوى + فتيل قطني وحامل معدني',
    capacities: ['100 ml', '150 ml', '250 ml'],
    defaultCapacity: '150 ml',
    precisionClass: 'لهب معتدل مستقر للتسخين المخبري البسيط',
    thermalResistance: 'زجاج مقاوم لحرارة الاحتراق الموضعي',
    primaryUses: 'التسخين الخفيف لأنابيب الاختبار، تعقيم إبر التلقيح البيولوجية، وإجراء اختبارات اللهب.',
    careAndSafety: 'يُملأ بالكحول الإيثيلي حتى ثلثيه فقط ويُطفأ بالغطاء المخصص دون نفخ؛ يُمنع إعادة تعبئته وهو ساخن.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة التسخين — الرف A4',
    suggestedQuantity: 8,
    keywords: ['مصباح كحولي', 'lampe à alcool', 'alcohol lamp'],
  },
  {
    id: 'porcelain_evaporating_dish',
    nameAr: 'جفنة تبخير خزفية بفوهة صب',
    designationFr: 'Capsule d’évaporation en porcelaine à fond plat/rond',
    type: 'جفنة تبخير',
    category: 'heating_mixing',
    categoryAr: 'أواني التسخين والخلط',
    imageKey: 'evaporating_dish',
    material: 'خزف مخبري مزجج مقاوم للأحماض والقلويات الخفيفة',
    capacities: ['50 ml', '100 ml', '150 ml', '250 ml'],
    defaultCapacity: '100 ml',
    precisionClass: 'سطح مفتوح عريض لتسريع التبخير',
    thermalResistance: 'يتحمل التسخين المباشر والمحفوف حتى 900°C',
    primaryUses: 'تبخير المذيبات المائية، استرجاع الأملاح البلورية من المحاليل، وتجفيف الرواسب.',
    careAndSafety: 'تُمسك بملقط معدني عند التسخين وتُترك لتبرد فوق صفيحة عازلة قبل غسلها.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة التسخين — الرف A4',
    suggestedQuantity: 8,
    keywords: ['جفنة تبخير', 'تبخير', 'capsule', 'évaporation', 'evaporating'],
  },
  {
    id: 'porcelain_crucible',
    nameAr: 'جفنة خزفية بغطاء للتسخين الشديد',
    designationFr: 'Creuset en porcelaine réfractaire avec couvercle',
    type: 'جفنة خزفية',
    category: 'heating_mixing',
    categoryAr: 'أواني التسخين والخلط',
    imageKey: 'porcelain_crucible',
    material: 'خزف مخبري مزجج مقاوم للحرارة العالية',
    capacities: ['25 ml', '30 ml', '50 ml'],
    defaultCapacity: '30 ml',
    precisionClass: 'خزف حراري قياسي',
    thermalResistance: 'يتحمل درجات حرارة قصوى حتى 1100°C في موقد بنزن أو فرن الترميد',
    primaryUses: 'حرق وترميـد العينات الصلبة، تسخين الأملاح المائية لنزع ماء التبلور، وصهر بعض المواد.',
    careAndSafety: 'تُمسك بملقط معدني خاص وتُبرّد داخل مجفف (Dessiccateur) قبل وزنها؛ يُمنع غسلها وهي ساخنة.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة التسخين — الرف A4',
    suggestedQuantity: 6,
    keywords: ['جفنة خزفية', 'جفنة', 'بوتقة', 'بوتقة خزفية', 'creuset', 'crucible'],
  },

  // =========================================================
  // 2. أدوات القياس والحجوم (volumetric_measuring)
  // =========================================================
  {
    id: 'graduated_cylinder',
    nameAr: 'مخبار مدرج بقاعدة سداسية',
    designationFr: 'Éprouvette graduée sur pied hexagonal',
    type: 'مخبار مدرج',
    category: 'volumetric_measuring',
    categoryAr: 'أدوات القياس والحجوم',
    imageKey: 'graduated_cylinder',
    material: 'زجاج البوروسيليكات 3.3 بدرجات زرقاء',
    capacities: ['10 ml', '25 ml', '50 ml', '100 ml', '250 ml', '500 ml', '1000 ml'],
    defaultCapacity: '100 ml',
    precisionClass: 'Class A / B (دقة قراءة متوسطة وعالية)',
    thermalResistance: 'غير مخصص للتسخين المباشر (الحد الأقصى للغسيل 60°C للحفاظ على المعايرة)',
    primaryUses: 'قياس حجوم السوائل بدقة أكبر من البيشر، وتعيين حجم الأجسام الصلبة غير المنتظمة بطريقة الغمر.',
    careAndSafety: 'تُقرأ القيمة عند أسفل الهلال السطحي (Ménisque) على مستوى العين أفقياً؛ يُحفظ واقفاً بقاعدته داخل رف محمي.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة القياسات — الرف B1',
    suggestedQuantity: 8,
    keywords: ['مخبار مدرج', 'مخبار', 'eprouvette', 'éprouvette', 'graduated cylinder', 'cylinder'],
  },
  {
    id: 'volumetric_flask',
    nameAr: 'حوجلة عيارية بسدادة (ذات معيار)',
    designationFr: 'Fiole jaugée Classe A avec bouchon rodé',
    type: 'دورق عياري',
    category: 'volumetric_measuring',
    categoryAr: 'أدوات القياس والحجوم',
    imageKey: 'volumetric_flask',
    material: 'زجاج البوروسيليكات المصنفر مع سدادة PE/زجاجية',
    capacities: ['25 ml', '50 ml', '100 ml', '250 ml', '500 ml', '1000 ml'],
    defaultCapacity: '100 ml',
    precisionClass: 'Class A (±0.10 ml عند 20°C)',
    thermalResistance: 'يُمنع تسخينها تماماً لأن التمدد الحراري يفسد عيار الحجم الدقيق',
    primaryUses: 'تحضير المحاليل القياسية ذات التركيز المولي الدقيق، وعمليات التمديد الكيميائي المعاير.',
    careAndSafety: 'لا تُسخّن ولا تُجفف في الفرن الحراري؛ تُقلب عدة مرات مع الإمساك بالسدادة لمجانسة التركيز.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة القياسات — الرف B2',
    suggestedQuantity: 6,
    keywords: ['حوجلة عيارية', 'دورق عياري', 'بمعيار', 'ذات معيار', 'fiole jaugée', 'fiole jaugee', 'ballon jauge', 'volumetric flask', 'volumetric'],
  },
  {
    id: 'pycnometer_glass',
    nameAr: 'بكنومتر زجاجي لقياس الكتلة الحجمية',
    designationFr: 'Pycnomètre en verre calibré avec bouchon capillaire',
    type: 'بكنومتر',
    category: 'volumetric_measuring',
    categoryAr: 'أدوات القياس والحجوم',
    imageKey: 'volumetric_flask',
    material: 'زجاج البوروسيليكات المعاير بسدادة شعرية',
    capacities: ['10 ml', '25 ml', '50 ml'],
    defaultCapacity: '25 ml',
    precisionClass: 'Class A (±0.01 ml للقياسات الفيزيائية)',
    thermalResistance: 'يُعاير عند 20°C ولا يُسخّن مطلقاً',
    primaryUses: 'تعيين الكتلة الحجمية والكثافة النسبية للسوائل النقية والمحاليل المائية في تجارب الفيزياء والكيمياء.',
    careAndSafety: 'يُجفف السطح الخارجي تماماً بورق ماص دون لمس باليد العارية قبل وضعه على الميزان التحليلي.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة القياسات — الرف B2',
    suggestedQuantity: 4,
    keywords: ['بكنومتر', 'pycnomètre', 'pycnometer'],
  },
  {
    id: 'weighing_bottle_glass',
    nameAr: 'قنينة وزن زجاجية بسدادة مصنفرة',
    designationFr: 'Flacon à peser (Pèse-filtre) à bouchon rodé',
    type: 'قنينة وزن',
    category: 'volumetric_measuring',
    categoryAr: 'أدوات القياس والحجوم',
    imageKey: 'reagent_bottle',
    material: 'زجاج البوروسيليكات المصنفر قليل الوزن',
    capacities: ['15 ml', '30 ml', '50 ml'],
    defaultCapacity: '30 ml',
    precisionClass: 'مخصص للموازين الحساسة (±0.1 mg)',
    thermalResistance: 'يتحمل التجفيف اللطيف في الفرن الحراري حتى 105°C مفتوح الغطاء',
    primaryUses: 'وزن العينات الصلبة الماصة للرطوبة أو السوائل المتطايرة بدقة عالية لتحضير المحاليل المعايرة.',
    careAndSafety: 'يُمسك بمنديل أو ملقط عند نقله من المجفف إلى الميزان لتفادي تغير الكتلة ببصمات الأصابع.',
    defaultUnit: 'قطعة',
    defaultLocation: 'درج أدوات الوزن والملاحظة — F2',
    suggestedQuantity: 6,
    keywords: ['قنينة وزن', 'flacon à peser', 'pèse-filtre'],
  },
  {
    id: 'lab_glass_thermometer',
    nameAr: 'مقياس حرارة مخبري زجاجي',
    designationFr: 'Thermomètre de laboratoire en verre gradué',
    type: 'مقياس حرارة زجاجي',
    category: 'volumetric_measuring',
    categoryAr: 'أدوات القياس والحجوم',
    imageKey: 'lab_thermometer',
    material: 'زجاج شعري مدرج بسائل كحولي ملون آمن',
    capacities: ['-10°C إلى +110°C', '-10°C إلى +250°C'],
    defaultCapacity: '-10°C إلى +110°C',
    precisionClass: 'تدريج بدقة ±1°C / ±0.5°C',
    thermalResistance: 'مصمم للغمر في السوائل والأبخرة ضمن المجال المحدد فقط',
    primaryUses: 'تتبع درجات الانصهار والغليان، مراقبة حرارة التفاعلات الحرارية والمسعرات، وضبط التقطير.',
    careAndSafety: 'يُمنع استعماله للتحريك؛ يُحفظ في غلافه الواقي أفقياً بعيداً عن الصدمات وحواف الطاولات.',
    defaultUnit: 'قطعة',
    defaultLocation: 'درج أدوات القياس — B3',
    suggestedQuantity: 10,
    keywords: ['مقياس حرارة', 'محرار', 'thermomètre', 'thermometer'],
  },
  {
    id: 'gas_syringe_glass',
    nameAr: 'محقنة غازية زجاجية مدرجة',
    designationFr: 'Seringue à gaz en verre borosilicaté graduée',
    type: 'محقنة غازية',
    category: 'volumetric_measuring',
    categoryAr: 'أدوات القياس والحجوم',
    imageKey: 'gas_syringe',
    material: 'زجاج البوروسيليكات بمكبس زجاجي مصنفر قليل الاحتكاك',
    capacities: ['50 ml', '100 ml'],
    defaultCapacity: '100 ml',
    precisionClass: 'تدريج ±1 ml للمتابعة الحركية السريعة',
    thermalResistance: 'استخدام في درجة حرارة المخبر (20°C–40°C)',
    primaryUses: 'تتبع التطور الحجمي للغازات المنطلقة أثناء المتابعة الزمنية للتحولات الكيميائية وحساب السرعة الحجمية.',
    careAndSafety: 'يُحفظ المكبس نظيفاً وجافاً دون شحم ثقيل قد يعيق انزلاقه الحر، ويُثبّت أفقياً بماسك مناسب.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة القياسات — الرف B3',
    suggestedQuantity: 4,
    keywords: ['محقنة غازية', 'محقنة', 'seringue à gaz', 'gas syringe'],
  },

  // =========================================================
  // 3. أدوات المعايرة والسحب (titration_pipetting)
  // =========================================================
  {
    id: 'burette_mohr',
    nameAr: 'سحاحة مدرجة بحنفية للمعايرة',
    designationFr: 'Burette graduée de Mohr avec robinet PTFE',
    type: 'سحاحة',
    category: 'titration_pipetting',
    categoryAr: 'أدوات المعايرة والسحب',
    imageKey: 'mohr_burette',
    material: 'زجاج بوروسيليكات + حنفية PTFE مقاومة للأحماض والأسس',
    capacities: ['10 ml', '25 ml', '50 ml'],
    defaultCapacity: '25 ml',
    precisionClass: 'Class A (±0.05 ml)',
    thermalResistance: 'تُستخدم في درجة حرارة المخبر الاعتيادية (20°C)',
    primaryUses: 'المعايرة اللونية والناقلة والـ pH-مترية، إضافة الحجوم قطرة بقطرة حتى نقطة التكافؤ.',
    careAndSafety: 'تُغسل بالمحلول المعاير قبل التعبئة، يُفرغ الصنبور من فقاعات الهواء، وتُشطف بالماء المقطر فوراً بعد القلويات لتجنب انسداد الصنبور.',
    defaultUnit: 'قطعة',
    defaultLocation: 'حامل السحاحات الرأسي — الرف C1',
    suggestedQuantity: 6,
    keywords: ['سحاحة', 'سحاحة مدرجة', 'موهر', 'burette', 'mohr'],
  },
  {
    id: 'volumetric_pipette',
    nameAr: 'ماصة عيارية (بخط أو خطي عيار)',
    designationFr: 'Pipette jaugée à 1 ou 2 traits (Classe A)',
    type: 'ماصة عيارية',
    category: 'titration_pipetting',
    categoryAr: 'أدوات المعايرة والسحب',
    imageKey: 'volumetric_pipette',
    material: 'زجاج البوروسيليكات المقوى عند الفوهة',
    capacities: ['1 ml', '2 ml', '5 ml', '10 ml', '20 ml', '25 ml'],
    defaultCapacity: '10 ml',
    precisionClass: 'Class A (±0.02 ml)',
    thermalResistance: 'تُستخدم في درجة حرارة المخبر (20°C) ولا تُسخّن',
    primaryUses: 'أخذ حجم ثابت ومضبوط بدقة متناهية من المحلول الأم لتحضير التمديدات أو المعايرة.',
    careAndSafety: 'يُمنع السحب بالفم منعاً باتاً؛ يجب استعمال إجاصة السحب (Propippette) دائماً.',
    defaultUnit: 'قطعة',
    defaultLocation: 'درج الماصات الأفقي — الرف C2',
    suggestedQuantity: 10,
    keywords: ['ماصة عيارية', 'ماصات عيارية', 'pipette jaugée', 'pipette jaugee', 'volumetric pipette', 'بخطين', 'بخط عيار'],
  },
  {
    id: 'graduated_pipette',
    nameAr: 'ماصة مدرجة دقيقة',
    designationFr: 'Pipette graduée en verre (0.1 ml div.)',
    type: 'ماصة مدرجة',
    category: 'titration_pipetting',
    categoryAr: 'أدوات المعايرة والسحب',
    imageKey: 'graduated_pipette',
    material: 'زجاج البوروسيليكات الشفاف',
    capacities: ['1 ml', '2 ml', '5 ml', '10 ml', '20 ml', '25 ml'],
    defaultCapacity: '10 ml',
    precisionClass: 'Class A (±0.05 ml)',
    thermalResistance: 'درجة حرارة الغرفة (20°C)',
    primaryUses: 'قياس ونقل حجوم متغيرة وصغيرة من السوائل والكواشف في التجارب الكيميائية والبيولوجية.',
    careAndSafety: 'تُستخدم مع إجاصة السحب فقط؛ تُحفظ في وضع أفقي مبطن لحماية الطرف المدبب من الكسر.',
    defaultUnit: 'قطعة',
    defaultLocation: 'درج الماصات الأفقي — الرف C2',
    suggestedQuantity: 12,
    keywords: ['ماصة مدرجة', 'ماصات مدرجة', 'ماصة', 'pipette graduée', 'pipette graduee', 'graduated pipette'],
  },
  {
    id: 'pasteur_pipette_glass',
    nameAr: 'ماصة باستور زجاجية (قطارة دقيقة)',
    designationFr: 'Pipette Pasteur en verre étiré',
    type: 'ماصة باستور',
    category: 'titration_pipetting',
    categoryAr: 'أدوات المعايرة والسحب',
    imageKey: 'graduated_pipette',
    material: 'زجاج رقيق مسحوب الطرف',
    capacities: ['150 mm', '230 mm'],
    defaultCapacity: '150 mm',
    precisionClass: 'نقل كيفي بالقطرة (غير مدرجة)',
    thermalResistance: 'تتحمل التعقيم باللهب السريع أو الفرن عند تعبئتها بقطن مرشح',
    primaryUses: 'نقل القطرات الصغيرة في التحليل الكيفي، تلقيح المستنبتات الميكروبية، وفصل الطور العضوي الدقيق.',
    careAndSafety: 'تُركب عليها حلمة مطاطية قبل السحب ويُتخلص من المكسور منها في حاوية الزجاج الآمنة.',
    defaultUnit: 'قطعة',
    defaultLocation: 'درج الماصات الأفقي — الرف C2',
    suggestedQuantity: 25,
    keywords: ['باستور', 'pasteur', 'ماصة باستور'],
  },

  // =========================================================
  // 4. الأنابيب والقضبان (tubes_rods)
  // =========================================================
  {
    id: 'test_tubes_pyrex',
    nameAr: 'أنابيب اختبار بيريكس',
    designationFr: 'Tubes à essais en verre Pyrex 18×180 mm',
    type: 'أنبوب اختبار',
    category: 'tubes_rods',
    categoryAr: 'الأنابيب والقضبان',
    imageKey: 'test_tube',
    material: 'زجاج البوروسيليكات الحراري 3.3',
    capacities: ['12×100 mm', '16×160 mm', '18×180 mm (30 ml)', '20×200 mm'],
    defaultCapacity: '18×180 mm',
    precisionClass: 'أنابيب تفاعل قياسية بحافة مدورة',
    thermalResistance: 'مقاومة ممتازة للهب المباشر حتى 500°C عند الإمساك بملقط خشبي',
    primaryUses: 'إجراء اختبارات الكشف عن الشوارد، تسخين كميات صغيرة من المحاليل، ومراقبة التفاعلات السريعة والترسبات.',
    careAndSafety: 'عند التسخين، تُوجّه فوهة الأنبوب بعيداً عن الوجوه بزاوية 45°، وتُوضع في حامل أنابيب بعد التبريد.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الأنابيب — الرف D1',
    suggestedQuantity: 50,
    keywords: ['أنبوب اختبار', 'أنابيب اختبار', 'انبوب اختبار', 'انابيب اختبار', 'tubes à essais', 'tube à essais', 'test tube'],
  },
  {
    id: 'side_arm_test_tube',
    nameAr: 'أنبوب اختبار بذراع جانبي لتوليد الغازات',
    designationFr: 'Tube à essais à dégagement latéral (Pyrex)',
    type: 'أنبوب اختبار جانبي',
    category: 'tubes_rods',
    categoryAr: 'الأنابيب والقضبان',
    imageKey: 'side_arm_test_tube',
    material: 'زجاج البوروسيليكات الحراري 3.3 بذراع زجاجي ملحوم',
    capacities: ['18×180 mm', '20×200 mm', '25×200 mm'],
    defaultCapacity: '18×180 mm',
    precisionClass: 'ذراع جانبي بقطر قياسي 8 mm لأنابيب التوصيل',
    thermalResistance: 'يتحمل التسخين المباشر على اللهب حتى 500°C',
    primaryUses: 'توليد الغازات وتمريرها عبر أنبوب مطاطي نحو كاشف (مثل ماء الجير)، وتجارب الأكسدة والإرجاع والتقطير المصغر.',
    careAndSafety: 'يُثبّت على حامل معدني بماسك مناسب ويُوصل الذراع برفق بعد ترطيب طرف الخرطوم بالماء أو الجليسرول.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الأنابيب — الرف D1',
    suggestedQuantity: 12,
    keywords: [
      'أنبوب اختبار بذراع جانبي',
      'أنبوب بذراع جانبي',
      'اختبار بذراع جانبي',
      'أنبوب اختبار جانبي',
      'dégagement latéral',
    ],
  },
  {
    id: 'centrifuge_tube_conical',
    nameAr: 'أنبوب طرد مركزي زجاجي مدرج',
    designationFr: 'Tube à centrifuger conique gradué en verre borosilicaté',
    type: 'أنبوب طرد مركزي',
    category: 'tubes_rods',
    categoryAr: 'الأنابيب والقضبان',
    imageKey: 'test_tube',
    material: 'زجاج البوروسيليكات المقوى لتحمل التسارع الطارد',
    capacities: ['10 ml', '15 ml', '50 ml'],
    defaultCapacity: '15 ml',
    precisionClass: 'طرف مخروطي مدرج بدقة ±0.2 ml',
    thermalResistance: 'يتحمل التعقيم والتبريد التدريجي دون تشقق',
    primaryUses: 'فصل الرواسب الكيميائية والمعلقات الخلوية داخل جهاز الطرد المركزي.',
    careAndSafety: 'يجب موازنة الأنابيب المتقابلة بالكتلة داخل الدوار قبل التشغيل وفحصها من أي خدش.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الأنابيب — الرف D1',
    suggestedQuantity: 12,
    keywords: ['طرد مركزي', 'centrifuger', 'centrifuge'],
  },
  {
    id: 'u_tube_electrolysis',
    nameAr: 'أنبوب على شكل حرف U للتحليل الكهربائي',
    designationFr: 'Tube en U en verre borosilicaté pour électrolyse',
    type: 'أنبوب U',
    category: 'tubes_rods',
    categoryAr: 'الأنابيب والقضبان',
    imageKey: 'u_tube_electrolysis',
    material: 'زجاج البوروسيليكات 3.3 بذراعين جانبيين',
    capacities: ['150 mm', '180 mm', '200 mm'],
    defaultCapacity: '180 mm',
    precisionClass: 'مقطع منتظم لاستقبال الأقطاب والسدادات',
    thermalResistance: 'مقاوم للتسخين الكيميائي والمحاليل الإلكتروليتية المركزة',
    primaryUses: 'التحليل الكهربائي لمحاليل كلوريد النحاس وكبريتات الصوديوم، هجرة الشوارد، ودراسة الأعمدة الكهربائية بالجسر الملحي.',
    careAndSafety: 'يُثبّت عمودياً على الحامل بماسك مزدوج ويُشطف جيداً بعد تجارب الرواسب المعدنية على الأقطاب.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الأنابيب — الرف D2',
    suggestedQuantity: 6,
    keywords: ['حرف u', 'تحليل كهربائي', 'tube en u', 'électrolyse', 'electrolysis'],
  },
  {
    id: 'glass_stirring_rod',
    nameAr: 'قضبان زجاجية للتحريك',
    designationFr: 'Agitateur / Baguette en verre plein Ø 6 mm',
    type: 'قضيب زجاجي',
    category: 'tubes_rods',
    categoryAr: 'الأنابيب والقضبان',
    imageKey: 'stirring_rod',
    material: 'زجاج صلب مصقول الأطراف بالنار',
    capacities: ['200×6 mm', '250×6 mm', '300×8 mm'],
    defaultCapacity: '250×6 mm',
    precisionClass: 'أطراف ملساء غير حادة',
    thermalResistance: 'مقاوم للحرارة والأحماض المركزة',
    primaryUses: 'تحريك ومجانسة المحاليل، وتوجيه السائل أثناء الصب لمنع تناثره عند الترشيح.',
    careAndSafety: 'يُمنع استعمال مقياس الحرارة بديلاً لقضيب التحريك؛ يُخزن في علبة أفقية مبطنة.',
    defaultUnit: 'قطعة',
    defaultLocation: 'درج الأدوات المساعدة — D2',
    suggestedQuantity: 15,
    keywords: ['قضيب', 'قضبان', 'تحريك', 'baguette', 'agitateur'],
  },
  {
    id: 'thistle_safety_funnel',
    nameAr: 'أنبوب أمان بقمع طويل (لتوليد الغازات)',
    designationFr: 'Tube à entonnoir / Tube de sûreté en verre',
    type: 'أنبوب أمان',
    category: 'tubes_rods',
    categoryAr: 'الأنابيب والقضبان',
    imageKey: 'filter_funnel',
    material: 'زجاج البوروسيليكات بساق طويلة متصلة بقمع علوي',
    capacities: ['250 mm', '300 mm'],
    defaultCapacity: '300 mm',
    precisionClass: 'ساق زجاجية Ø 7 mm لملاءمة السدادات المطاطية',
    thermalResistance: 'مقاوم لتفاعلات توليد الغاز المعتدلة',
    primaryUses: 'إضافة الأحماض داخل قارورة التفاعل المغلقة وتصريف الضغط الزائد ومنع ارتداد السائل.',
    careAndSafety: 'يُغمر طرفه السفلي أسفل مستوى السائل داخل القارورة لمنع تسرب الغاز؛ يُدهن بالجليسرول عند إدخاله في السدادة.',
    defaultUnit: 'قطعة',
    defaultLocation: 'درج الأدوات المساعدة — D2',
    suggestedQuantity: 6,
    keywords: ['أنبوب أمان', 'tube à entonnoir', 'sûreté'],
  },
  {
    id: 'bent_glass_delivery_tubes',
    nameAr: 'أنابيب توصيل زجاجية مثنية بزاوية',
    designationFr: 'Tubes de dégagement coudés en verre (Ø 6-8 mm)',
    type: 'أنبوب توصيل زجاجي',
    category: 'tubes_rods',
    categoryAr: 'الأنابيب والقضبان',
    imageKey: 'stirring_rod',
    material: 'زجاج البوروسيليكات مصقول الفوهات',
    capacities: ['زاوية 90°', 'زاوية مزدوجة', 'حرف U صغير'],
    defaultCapacity: 'زاوية 90°',
    precisionClass: 'قطر خارجي موحد 6–8 mm',
    thermalResistance: 'مقاوم لأبخرة الغازات الدافئة',
    primaryUses: 'توصيل أوعية توليد الغازات بأحواض الجمع أو أنابيب الكواشف في تجارب الفيزياء والكيمياء.',
    careAndSafety: 'تُرطب أو تُدهن بالجليسرول عند إدخالها في السدادات المثقوبة باللف اللطيف لتفادي الكسر وإصابة اليد.',
    defaultUnit: 'قطعة',
    defaultLocation: 'درج الأدوات المساعدة — D2',
    suggestedQuantity: 15,
    keywords: ['أنبوب توصيل', 'أنابيب توصيل', 'coudés', 'dégagement'],
  },

  // =========================================================
  // 5. أدوات التقطير والفصل (distillation_separation)
  // =========================================================
  {
    id: 'separatory_funnel',
    nameAr: 'حباب الإبانة (قمع الفصل)',
    designationFr: 'Ampoule à décanter piriforme avec robinet',
    type: 'قمع فصل',
    category: 'distillation_separation',
    categoryAr: 'أدوات التقطير والفصل',
    imageKey: 'separatory_funnel',
    material: 'زجاج البوروسيليكات + صنبور PTFE وسدادة مصنفرة',
    capacities: ['125 ml', '250 ml', '500 ml', '1000 ml'],
    defaultCapacity: '250 ml',
    precisionClass: 'مدرج لتقدير حجم الأطوار السائلة',
    thermalResistance: 'درجة حرارة الغرفة (بدون تسخين)',
    primaryUses: 'فصل السوائل غير الممتزجة (ماء/زيت أو الاستخلاص بالمذيبات العضوية) في دروس الكيمياء العضوية والفيزياء.',
    careAndSafety: 'أثناء الرج يجب تنفيس الضغط بفتح الصنبور للأعلى دورياً؛ تُرفع السدادة العلوية عند التفريغ.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الفصل والتقطير — الرف E1',
    suggestedQuantity: 4,
    keywords: ['إبانة', 'ابانه', 'قمع فصل', 'قمع الفصل', 'حباب الإبانة', 'ampoule à décanter', 'ampoule a decanter', 'separatory funnel', 'decanter'],
  },
  {
    id: 'dropping_addition_funnel',
    nameAr: 'قمع إضافة وتنقيط متوازن الضغط',
    designationFr: 'Ampoule de coulée isobare graduée avec robinet PTFE',
    type: 'قمع إضافة',
    category: 'distillation_separation',
    categoryAr: 'أدوات التقطير والفصل',
    imageKey: 'dropping_funnel',
    material: 'زجاج البوروسيليكات بوصلة جانبية لموازنة الضغط',
    capacities: ['100 ml', '250 ml', '500 ml'],
    defaultCapacity: '250 ml',
    precisionClass: 'تدريج واضح مع تحكم دقيق بمعدل التقطير',
    thermalResistance: 'وصلات مصنفرة متوافقة مع تركيبات التسخين والتقطير',
    primaryUses: 'إضافة الكواشف السائلة بالتنقيط المنتظم إلى حوجلة التفاعل المغلقة دون اختلال الضغط.',
    careAndSafety: 'تُشحّم الوصلة السفلية قليلاً وتُفحص حنفية PTFE من التسريب قبل سكب المحاليل الحمضية أو المذيبات.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الفصل والتقطير — الرف E1',
    suggestedQuantity: 3,
    keywords: ['قمع إضافة', 'قمع تنقيط', 'تنقيط', 'متوازن الضغط', 'ampoule de coulée', 'isobare', 'dropping funnel'],
  },
  {
    id: 'liebig_condenser',
    nameAr: 'مكثف ليبيق للتقطير (مبرد)',
    designationFr: 'Réfrigérant droit de Liebig à rodage normalisé',
    type: 'مكثف تقطير',
    category: 'distillation_separation',
    categoryAr: 'أدوات التقطير والفصل',
    imageKey: 'liebig_condenser',
    material: 'زجاج البوروسيليكات مزدوج الغلاف',
    capacities: ['250 mm', '300 mm', '400 mm'],
    defaultCapacity: '250 mm',
    precisionClass: 'وصلات مصنفرة قياسية (19/26 أو 29/32)',
    thermalResistance: 'مقاوم لتدفق الأبخرة الساخنة والماء البارد',
    primaryUses: 'تكثيف الأبخرة أثناء التقطير البسيط والتقطير المائي للزيوت العطرية وتجارب الارتداد.',
    careAndSafety: 'يدخل ماء التبريد دائماً من الفوهة السفلى ويخرج من العليا لضمان امتلاء الغلاف؛ تُشحّم الوصلات المصنفرة بانتظام.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الفصل والتقطير — الرف E2',
    suggestedQuantity: 3,
    keywords: ['مكثف ليبيق', 'مكثف', 'مبرد', 'ليبيق', 'réfrigérant', 'refrigerant', 'liebig'],
  },
  {
    id: 'allihn_condenser',
    nameAr: 'مكثف كروي للارتداد (أليهن)',
    designationFr: 'Réfrigérant à boules d’Allihn à rodage normalisé',
    type: 'مكثف كروي',
    category: 'distillation_separation',
    categoryAr: 'أدوات التقطير والفصل',
    imageKey: 'allihn_condenser',
    material: 'زجاج البوروسيليكات مزدوج الغلاف بأنبوب داخلي ذي انتفاخات',
    capacities: ['300 mm', '400 mm'],
    defaultCapacity: '300 mm',
    precisionClass: 'كفاءة تكثيف عالية للتسخين بالارتداد',
    thermalResistance: 'مصمم لتركيبات الارتداد الطويلة في الكيمياء العضوية',
    primaryUses: 'تفاعلات الأسترة، التحلل المائي، والتصنيع العضوي تحت التسخين بالارتداد (Reflux) دون فقدان المذيب.',
    careAndSafety: 'يُركب عمودياً دائماً فوق الحوجلة ويدخل الماء من الأسفل ويخرج من الأعلى.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الفصل والتقطير — الرف E2',
    suggestedQuantity: 3,
    keywords: ['مكثف كروي', 'أليهن', 'allihn', 'à boules'],
  },
  {
    id: 'vigreux_column',
    nameAr: 'عمود التقطير المجزأ (فيغرو)',
    designationFr: 'Colonne à distiller de Vigreux à pointes rodage normalisé',
    type: 'عمود فيغرو',
    category: 'distillation_separation',
    categoryAr: 'أدوات التقطير والفصل',
    imageKey: 'vigreux_column',
    material: 'زجاج البوروسيليكات ذو نتوءات داخلية عاكسة للبخار',
    capacities: ['200 mm', '300 mm', '400 mm'],
    defaultCapacity: '300 mm',
    precisionClass: 'فصل حراري متعدد المراحل (وصلة 29/32)',
    thermalResistance: 'يتحمل الأبخرة العضوية الساخنة والصدمات الحرارية المعتدلة',
    primaryUses: 'فصل مزيج سوائل ممتزجة متقاربة في درجة الغليان (مثل فصل الإيثانول والماء أو الإيستر) بالتقطير المجزأ.',
    careAndSafety: 'يُثبّت عمودياً بإحكام وتُلف أحياناً بطبقة عازلة للحرارة دون الضغط على النتوءات الزجاجية.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الفصل والتقطير — الرف E2',
    suggestedQuantity: 2,
    keywords: ['فيغرو', 'عمود تقطير', 'تقطير مجزأ', 'vigreux', 'colonne'],
  },
  {
    id: 'soxhlet_extractor',
    nameAr: 'جهاز سوكسليه للاستخلاص المستمر',
    designationFr: 'Extracteur de Soxhlet en verre borosilicaté avec siphon',
    type: 'جهاز سوكسليه',
    category: 'distillation_separation',
    categoryAr: 'أدوات التقطير والفصل',
    imageKey: 'soxhlet_extractor',
    material: 'زجاج البوروسيليكات 3.3 بوصلات مصنفرة معيارية',
    capacities: ['100 ml', '250 ml', '500 ml'],
    defaultCapacity: '250 ml',
    precisionClass: 'نظام سيفون آلي لتدوير المذيب العضوي',
    thermalResistance: 'يعمل مع حاضنة تسخين ومكثف علوي بشكل مستمر',
    primaryUses: 'استخلاص الزيوت الأساسية والليبيدات والمركبات الطبيعية من العينات النباتية الصلبة بمذيب متجدد.',
    careAndSafety: 'توضع العينة داخل خرطوشة سليلوز أسفل مخرج السيفون، وتُجرى العملية داخل خزانة التهوية.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الفصل والتقطير — الرف E2',
    suggestedQuantity: 2,
    keywords: ['سوكسليه', 'استخلاص', 'soxhlet', 'extracteur'],
  },
  {
    id: 'distillation_flask_side_arm',
    nameAr: 'حوجلة تقطير بذراع جانبي',
    designationFr: 'Ballon à distiller à tubulure latérale (Pyrex)',
    type: 'حوجلة تقطير',
    category: 'distillation_separation',
    categoryAr: 'أدوات التقطير والفصل',
    imageKey: 'round_flask',
    material: 'زجاج البوروسيليكات 3.3 بذراع جانبي مائل',
    capacities: ['250 ml', '500 ml'],
    defaultCapacity: '250 ml',
    precisionClass: 'زاوية ذراع جانبي قياسية 75° للتقطير البسيط',
    thermalResistance: 'مناسب للتسخين المباشر وحاضنة التسخين حتى 500°C',
    primaryUses: 'تركيب جهاز التقطير البسيط لفصل المياه المالحة أو استخلاص المقطر مع تثبيت محرار في العنق.',
    careAndSafety: 'تُثبّت بماسك على الحامل وتوصل بالمكثف عبر الذراع الجانبي مع استعمال حبات الخفان.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الفصل والتقطير — الرف E2',
    suggestedQuantity: 3,
    keywords: ['حوجلة تقطير', 'حوجلة تقطير بذراع جانبي', 'ballon à distiller'],
  },
  {
    id: 'filter_funnel',
    nameAr: 'قمع ترشيح زجاجي',
    designationFr: 'Entonnoir analytique en verre tige courte/longue',
    type: 'قمع',
    category: 'distillation_separation',
    categoryAr: 'أدوات التقطير والفصل',
    imageKey: 'filter_funnel',
    material: 'زجاج البوروسيليكات زاوية 60°',
    capacities: ['Ø 60 mm', 'Ø 75 mm', 'Ø 100 mm'],
    defaultCapacity: 'Ø 75 mm',
    precisionClass: 'زاوية مخروطية قياسية 60° لورق الترشيح',
    thermalResistance: 'يتحمل المحاليل الدافئة والأحماض',
    primaryUses: 'فصل الرواسب الصلبة عن المحاليل باستخدام ورق الترشيح، ونقل السوائل والمساحيق إلى الدورق العياري.',
    careAndSafety: 'يُغسل مباشرة بعد ترشيح الرواسب ويوضع على حامل الأقماع عند التشغيل.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الفصل والتقطير — الرف E1',
    suggestedQuantity: 8,
    keywords: ['قمع ترشيح', 'قمع زجاجي', 'قمع', 'entonnoir', 'funnel'],
  },
  {
    id: 'buchner_funnel_porcelain',
    nameAr: 'قمع بوخنر خزفي للترشيح بالشفط',
    designationFr: 'Entonnoir Büchner en porcelaine perforée',
    type: 'قمع بوخنر',
    category: 'distillation_separation',
    categoryAr: 'أدوات التقطير والفصل',
    imageKey: 'buchner_funnel',
    material: 'خزف مخبري مزجج بصفيحة مثقبة',
    capacities: ['Ø 70 mm', 'Ø 90 mm', 'Ø 110 mm'],
    defaultCapacity: 'Ø 90 mm',
    precisionClass: 'ترشيح سريع تحت ضغط مخفض',
    thermalResistance: 'يتحمل السوائل الدافئة والمحاليل الحمضية المخففة',
    primaryUses: 'فصل وتجفيف البلورات والرواسب الصلبة بسرعة عالية عند تركيبه فوق حوجلة الشفط ومضخة التفريغ.',
    careAndSafety: 'يوضع قرص ورق الترشيح مطابقاً لقطر الصفيحة المثقبة ومبللاً بالمذيب قبل تشغيل مضخة الشفط.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الفصل والتقطير — الرف E1',
    suggestedQuantity: 4,
    keywords: ['بوخنر', 'قمع بوخنر', 'büchner', 'buchner'],
  },
  {
    id: 'buchner_vacuum_flask',
    nameAr: 'حوجلة الترشيح بالشفط (تحت الفراغ)',
    designationFr: 'Fiole à vide / Erlenmeyer à tubulure latérale',
    type: 'حوجلة ترشيح بالشفط',
    category: 'distillation_separation',
    categoryAr: 'أدوات التقطير والفصل',
    imageKey: 'buchner_vacuum_flask',
    material: 'زجاج بوروسيليكات سميك الجدار مقاوم للضغط المنخفض',
    capacities: ['250 ml', '500 ml', '1000 ml'],
    defaultCapacity: '500 ml',
    precisionClass: 'سمك جدار مقوى لتفادي الانفجار الداخلي',
    thermalResistance: 'غير مخصصة للتسخين المباشر باللهب',
    primaryUses: 'استقبال الرشاحة أثناء الترشيح بالشفط مع قمع بوخنر وتوصيلها بمضخة الماء أو مضخة التفريغ.',
    careAndSafety: 'تُثبّت بحامل معدني لتجنب انقلابها بسبب ثقل خرطوم التفريغ وتُفحص من الشقوق قبل الشفط.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الفصل والتقطير — الرف E1',
    suggestedQuantity: 4,
    keywords: ['ترشيح بالشفط', 'تحت الفراغ', 'fiole à vide', 'fiole a vide'],
  },
  {
    id: 'woulfe_bottle',
    nameAr: 'قارورة وولف بفتحتين (توليد الغازات)',
    designationFr: 'Flacon de Woulfe à 2 ou 3 tubulures en verre',
    type: 'قارورة وولف',
    category: 'distillation_separation',
    categoryAr: 'أدوات التقطير والفصل',
    imageKey: 'woulfe_bottle',
    material: 'زجاج سميك مقاوم للضغط المنخفض',
    capacities: ['250 ml', '500 ml'],
    defaultCapacity: '500 ml',
    precisionClass: 'فتحات قياسية للسدادات المثقوبة',
    thermalResistance: 'استخدام في درجة حرارة الغرفة أو تسخين لطيف',
    primaryUses: 'توليد وغسل الغازات المخبرية (ثنائي أكسيد الكربون، ثنائي الهيدروجين) وتجارب الفصل.',
    careAndSafety: 'فحص الشقوق الدقيقة قبل كل تجربة توليد غاز والتأكد من إحكام السدادات والأنابيب الموصولة.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الفصل والتقطير — الرف E3',
    suggestedQuantity: 3,
    keywords: ['وولف', 'woulfe', 'wolf', 'tubulures'],
  },
  {
    id: 'drechsel_gas_wash_bottle',
    nameAr: 'قارورة غسل الغازات (دريشل)',
    designationFr: 'Flacon laveur de gaz de Drechsel en verre',
    type: 'قارورة غسل غازات',
    category: 'distillation_separation',
    categoryAr: 'أدوات التقطير والفصل',
    imageKey: 'woulfe_bottle',
    material: 'زجاج البوروسيليكات برأس غطاس داخلي مصنفر',
    capacities: ['250 ml', '500 ml'],
    defaultCapacity: '250 ml',
    precisionClass: 'رأس غسيل غاز بوصلة مصنفرة محكمة',
    thermalResistance: 'استخدام مخبري في درجة حرارة الغرفة',
    primaryUses: 'تجفيف الغازات عبر حمض الكبريتيك أو تنقيتها والكشف عنها بتمريرها داخل محلول كاشف.',
    careAndSafety: 'يُراعى اتجاه الدخول من الأنبوب الغطاس الطويل والخروج من القصير لتفادي اندفاع السائل.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الفصل والتقطير — الرف E3',
    suggestedQuantity: 3,
    keywords: ['دريشل', 'غسل الغازات', 'drechsel', 'laveur de gaz'],
  },
  {
    id: 'kipp_gas_generator',
    nameAr: 'جهاز كيب لتوليد الغازات',
    designationFr: 'Appareil de Kipp en verre borosilicaté',
    type: 'جهاز كيب',
    category: 'distillation_separation',
    categoryAr: 'أدوات التقطير والفصل',
    imageKey: 'kipp_apparatus',
    material: 'زجاج البوروسيليكات السميك ثلاثي الكرات مع صنبور تحكم',
    capacities: ['500 ml', '1000 ml'],
    defaultCapacity: '500 ml',
    precisionClass: 'تنظيم تلقائي لتوليد الغاز عند الطلب',
    thermalResistance: 'مقاوم للأحماض المخففة في درجة الحرارة الاعتيادية',
    primaryUses: 'تحضير تيار مستمر وقابل للإيقاف من غازات CO₂ أو H₂ أو H₂S بتفاعل صلب مع حمض.',
    careAndSafety: 'تُشحّم الوصلات المصنفرة جيداً وتُفحص السدادات، ولا يُترك الجهاز مملوءاً بالأحماض بعد الحصة.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الفصل والتقطير — الرف E3',
    suggestedQuantity: 2,
    keywords: ['كيب', 'جهاز كيب', 'kipp'],
  },

  // =========================================================
  // 6. البيولوجيا والقطارات (biology_containers)
  // =========================================================
  {
    id: 'petri_dish',
    nameAr: 'علب بيتري زجاجية',
    designationFr: 'Boîte de Petri en verre borosilicaté Ø 90 mm',
    type: 'علب بيتري',
    category: 'biology_containers',
    categoryAr: 'البيولوجيا والقطارات',
    imageKey: 'petri_dish',
    material: 'زجاج البوروسيليكات القابل للتعقيم بالفرن/الأوتوكلاف',
    capacities: ['Ø 80×15 mm', 'Ø 90×15 mm', 'Ø 100×20 mm'],
    defaultCapacity: 'Ø 90×15 mm',
    precisionClass: 'سطح مستوٍ شفاف للملاحظة المجهرية',
    thermalResistance: 'تتحمل التعقيم الحراري الجاف حتى 180°C والبخاري 121°C',
    primaryUses: 'زرع المستعمرات البكتيرية والفطرية، إنبات البذور، وعرض العينات البيولوجية والمعدنية.',
    careAndSafety: 'تُعقم قبل وبعد التجارب الميكروبيولوجية؛ تُحفظ أزواج القاعدة والغطاء معاً لتفادي الخدوش.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة علوم الطبيعة والحياة — الرف F1',
    suggestedQuantity: 12,
    keywords: ['علبة بيتري', 'علب بيتري', 'بيتري', 'بيتر', 'petri'],
  },
  {
    id: 'microscope_slides_covers',
    nameAr: 'شرائح مجهرية وغطاء شرائح زجاجية',
    designationFr: 'Lames porte-objet et lamelles couvre-objet en verre',
    type: 'شرائح مجهرية',
    category: 'biology_containers',
    categoryAr: 'البيولوجيا والقطارات',
    imageKey: 'microscope_slides',
    material: 'زجاج بصري أبيض نقي مصقول الحواف',
    capacities: ['علبة 50 قطعة (76×26 mm)', 'علبة 100 قطعة'],
    defaultCapacity: 'علبة 50 قطعة',
    precisionClass: 'سمك منتظم 1.0–1.2 mm للشرائح و0.15 mm للساترات',
    thermalResistance: 'استخدام في درجة حرارة المخبر مع تثبيت خفيف باللهب',
    primaryUses: 'تحضير المقاطع النسيجية النباتية والحيوانية، فحص الخلايا والبكتيريا والبلورات تحت المجهر الضوئي.',
    careAndSafety: 'تُمسك من الحواف لتجنب بصمات الأصابع؛ تُغمر الشرائح المستعملة في مطهر مناسب قبل التنظيف أو الإتلاف.',
    defaultUnit: 'علبة',
    defaultLocation: 'خزانة علوم الطبيعة والحياة — الرف F1',
    suggestedQuantity: 10,
    keywords: ['شرائح', 'شريحة', 'لآمل', 'مجهرية', 'lames', 'lamelles', 'slides'],
  },
  {
    id: 'watch_glass',
    nameAr: 'زجاجة ساعة',
    designationFr: 'Verre de montre concave Ø 80 mm',
    type: 'زجاجة ساعة',
    category: 'biology_containers',
    categoryAr: 'البيولوجيا والقطارات',
    imageKey: 'watch_glass',
    material: 'زجاج مصقول الحواف عالي النقاء',
    capacities: ['Ø 60 mm', 'Ø 80 mm', 'Ø 100 mm'],
    defaultCapacity: 'Ø 80 mm',
    precisionClass: 'تقعّر منتظم لوزن وتبخير العينات',
    thermalResistance: 'مقاومة للتسخين غير المباشر على حمام مائي',
    primaryUses: 'وزن المواد الكيميائية الصلبة على الميزان الإلكتروني، تغطية البيشر، وتبخير قطرات المحاليل لملاحظة البلورات.',
    careAndSafety: 'لا توضع مباشرة فوق اللهب المكشوف؛ تُمسح بورق ناعم خالٍ من الوبر قبل الوزن.',
    defaultUnit: 'قطعة',
    defaultLocation: 'درج أدوات الوزن والملاحظة — F2',
    suggestedQuantity: 10,
    keywords: ['زجاجة ساعة', 'زجاج ساعة', 'verre de montre', 'watch glass'],
  },
  {
    id: 'dropper_bottle',
    nameAr: 'قارورة تقطير كاشف (عادي / عسلي)',
    designationFr: 'Flacon compte-gouttes en verre avec pipette intégrée',
    type: 'قارورة تقطير',
    category: 'biology_containers',
    categoryAr: 'البيولوجيا والقطارات',
    imageKey: 'dropper_bottle',
    material: 'زجاج شفاف أو زجاج عسلي واقٍ من الأشعة فوق البنفسجية',
    capacities: ['30 ml', '60 ml', '125 ml'],
    defaultCapacity: '125 ml',
    precisionClass: 'رأس قطارة قياسي معاير',
    thermalResistance: 'حفظ في درجة حرارة الغرفة بعيداً عن أشعة الشمس',
    primaryUses: 'تخزين وصرف الكواشف الملونة والمشعرات (أزرق البروموثيمول، الفينولفتالين، ماء اليود، نترات الفضة بالزجاج العسلي).',
    careAndSafety: 'يُلصق اسم الكاشف ورمز الخطر GHS على القارورة؛ تُغسل القطارة المطاطية وتُبدل عند تلفها.',
    defaultUnit: 'قطعة',
    defaultLocation: 'رفوف الكواشف الجاهزة — الرف F3',
    suggestedQuantity: 12,
    keywords: ['قطارة', 'قارورة تقطير', 'compte gouttes', 'compte-gouttes', 'dropper'],
  },

  // =========================================================
  // 7. الحفظ والزجاجيات العامة (storage_general)
  // =========================================================
  {
    id: 'reagent_bottle_clear',
    nameAr: 'قارورة حفظ الكواشف بسدادة مصنفرة (شفافة)',
    designationFr: 'Flacon de réactif en verre clair à bouchon rodé',
    type: 'قارورة كواشف',
    category: 'storage_general',
    categoryAr: 'الحفظ والزجاجيات العامة',
    imageKey: 'reagent_bottle_clear',
    material: 'زجاج البوروسيليكات الشفاف بسدادة مصنفرة قياسية',
    capacities: ['125 ml', '250 ml', '500 ml', '1000 ml'],
    defaultCapacity: '500 ml',
    precisionClass: 'عنق قياسي محكم الإغلاق لمنع التبخر',
    thermalResistance: 'مخصصة للحفظ البارد وفي درجة حرارة الغرفة',
    primaryUses: 'حفظ المحاليل المحضرة والأحماض والقواعد والكواشف المائية غير الحساسة للضوء.',
    careAndSafety: 'يُلصق ملصق اسم المحلول وتركيزه وتاريخ التحضير ورمز الخطر GHS؛ لا تُحفظ القلويات المركزة بسدادات زجاجية دون تشحيم.',
    defaultUnit: 'قطعة',
    defaultLocation: 'رفوف الكواشف الجاهزة — الرف F3',
    suggestedQuantity: 10,
    keywords: ['قارورة حفظ', 'قارورة كواشف', 'flacon de réactif', 'bouchon rodé'],
  },
  {
    id: 'reagent_bottle_amber',
    nameAr: 'قارورة حفظ الكواشف بسدادة مصنفرة (عسلية معتمة)',
    designationFr: 'Flacon de réactif en verre ambré à bouchon rodé',
    type: 'قارورة كواشف عسلية',
    category: 'storage_general',
    categoryAr: 'الحفظ والزجاجيات العامة',
    imageKey: 'reagent_bottle',
    material: 'زجاج عسلي حاجب للأشعة فوق البنفسجية بسدادة مصنفرة',
    capacities: ['125 ml', '250 ml', '500 ml', '1000 ml'],
    defaultCapacity: '500 ml',
    precisionClass: 'حماية ضوئية للمحاليل المتفككة بالضوء',
    thermalResistance: 'تُحفظ بعيداً عن مصادر الحرارة وأشعة الشمس',
    primaryUses: 'حفظ المحاليل الحساسة للضوء مثل نترات الفضة، ماء اليود، ماء البروم، وبرمنغنات البوتاسيوم.',
    careAndSafety: 'يُلصق ملصق واضح للتركيز والتاريخ وتوضع داخل خزانة جيدة التهوية وفق التوافق الكيميائي.',
    defaultUnit: 'قطعة',
    defaultLocation: 'رفوف الكواشف الحساسة للضوء — الرف F3',
    suggestedQuantity: 10,
    keywords: [
      'قارورة حفظ الكواشف عسلية',
      'الكواشف عسلية',
      'قارورة كواشف عسلية',
      'verre ambré',
      'عسلية',
      'معتمة',
      'ambré',
      'ambre',
    ],
  },
  {
    id: 'wash_bottle_ldpe',
    nameAr: 'قارورة غسيل ورش بالماء المقطر (بيسيت)',
    designationFr: 'Pissette de lavage graduée en LDPE à bec courbé',
    type: 'قارورة رش',
    category: 'storage_general',
    categoryAr: 'الحفظ والزجاجيات العامة',
    imageKey: 'wash_bottle',
    material: 'بولي إيثيلين منخفض الكثافة (LDPE) مرن ومقاوم للكواشف',
    capacities: ['250 ml', '500 ml', '1000 ml'],
    defaultCapacity: '500 ml',
    precisionClass: 'فوهة رش دقيقة لتعديل مستوى الهلال',
    thermalResistance: 'استخدام في درجة حرارة الغرفة فقط (لا يُسخّن)',
    primaryUses: 'شطف الزجاجيات والأقطاب الكهربائية، وإكمال حجم الدورق العياري حتى خط المعيار بدقة.',
    careAndSafety: 'يُوضع ملصق واضح للمحتوى (ماء مقطر، إيثانول، أسيتون) وتُغسل القارورة دورياً لمنع تراكم الأملاح.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الأدوات العامة — الرف B3',
    suggestedQuantity: 12,
    keywords: ['قارورة غسيل', 'قارورة رش', 'بيسيت', 'pissette', 'wash bottle'],
  },
  {
    id: 'crystallizer_dish',
    nameAr: 'حوض التبلور الزجاجي',
    designationFr: 'Cristallisoir en verre borosilicaté sans/avec bec',
    type: 'حوض تبلور',
    category: 'storage_general',
    categoryAr: 'الحفظ والزجاجيات العامة',
    imageKey: 'crystallizer',
    material: 'زجاج البوروسيليكات 3.3 بجدار أسطواني سميك',
    capacities: ['250 ml (Ø 95 mm)', '500 ml (Ø 115 mm)', '1000 ml (Ø 140 mm)'],
    defaultCapacity: '500 ml (Ø 115 mm)',
    precisionClass: 'قاعدة مسطحة واسعة للتبلور والتبريد',
    thermalResistance: 'مناسب للحمامات المائية والجليدية حتى 300°C',
    primaryUses: 'تبلور الأملاح، تحضير الحمامات المائية والثلجية، وتجارب التحليل الكهربائي والكيميائي.',
    careAndSafety: 'يُمنع تسخينه على اللهب المباشر بدون صفيحة موزعة؛ يُحمل بكلتا اليدين عند امتلائه.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الزجاجيات — الرف B3',
    suggestedQuantity: 6,
    keywords: ['تبلور', 'حوض تبلور', 'cristallisoir'],
  },
  {
    id: 'glass_water_trough',
    nameAr: 'حوض زجاجي للتجارب (تجميع الغازات / البصريات)',
    designationFr: 'Cuve en verre à parois parallèles',
    type: 'حوض زجاجي',
    category: 'storage_general',
    categoryAr: 'الحفظ والزجاجيات العامة',
    imageKey: 'crystallizer',
    material: 'زجاج نقي سميك متوازي الأوجه',
    capacities: ['سعة 2 L', 'سعة 4 L'],
    defaultCapacity: 'سعة 2 L',
    precisionClass: 'جدران متوازية عالية الشفافية للملاحظة',
    thermalResistance: 'استخدام بالماء البارد أو الدافئ دون تغير حراري مفاجئ',
    primaryUses: 'تجميع الغازات بالإزاحة المائية، دراسة انكسار الضوء وانتشار الأمواج على سطح الماء.',
    careAndSafety: 'يُحمل من القاعدة بكلتا اليدين ويُفرغ ويجفف فور انتهاء تجارب جمع الغازات.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الزجاجيات — الرف B4',
    suggestedQuantity: 4,
    keywords: ['حوض زجاجي', 'cuve en verre'],
  },
  {
    id: 'glass_desiccator',
    nameAr: 'مجفف زجاجي بغطاء وصفيحة خزفية',
    designationFr: 'Dessiccateur en verre avec plaque en porcelaine',
    type: 'مجفف زجاجي',
    category: 'storage_general',
    categoryAr: 'الحفظ والزجاجيات العامة',
    imageKey: 'desiccator',
    material: 'زجاج سميك مقوى + صفيحة خزفية مثقبة + هلام السيليكا',
    capacities: ['Ø 150 mm', 'Ø 200 mm', 'Ø 250 mm'],
    defaultCapacity: 'Ø 200 mm',
    precisionClass: 'حفظ جاف معزول تماماً عن الرطوبة الجوية',
    thermalResistance: 'يتحمل تبريد الجفنات والزجاجيات الساخنة بعد إخراجها من الفرن',
    primaryUses: 'تبريد الأجسام الموزونة وحفظ المواد الماصة للرطوبة (مثل كلوريد الكالسيوم والهيدروكسيدات) جافة.',
    careAndSafety: 'تُشحّم حافة الغطاء بالفازلين السيليكوني ويُفتح الغطاء بالانزلاق الأفقي لا بالرفع العمودي.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الحفظ الجاف — الرف B4',
    suggestedQuantity: 2,
    keywords: ['مجفف', 'مجفف زجاجي', 'dessiccateur', 'desiccator'],
  },
  {
    id: 'vacuum_bell_jar',
    nameAr: 'ناقوس زجاجي للتجارب تحت الفراغ',
    designationFr: 'Cloche à vide en verre épais avec bouton de préhension',
    type: 'ناقوس زجاجي',
    category: 'storage_general',
    categoryAr: 'الحفظ والزجاجيات العامة',
    imageKey: 'vacuum_bell_jar',
    material: 'زجاج مقوى سميك بحافة سفلية مصنفرة',
    capacities: ['Ø 180×250 mm', 'Ø 220×300 mm'],
    defaultCapacity: 'Ø 180×250 mm',
    precisionClass: 'مقاومة للضغط الجوي الخارجي عند التفريغ',
    thermalResistance: 'استخدام في درجة حرارة المخبر دون لهب',
    primaryUses: 'تجارب انتشار الصوت في الفراغ، غليان الماء في درجة حرارة الغرفة تحت الضغط المنخفض، وتوازن الضغط.',
    careAndSafety: 'تُشحّم الحافة السفلية جيداً على صفيحة التفريغ ويُستخدم شبكة حماية عند التجارب تحت الفراغ العالي.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الحفظ الجاف — الرف B4',
    suggestedQuantity: 2,
    keywords: ['ناقوس', 'تحت الفراغ', 'cloche à vide', 'bell jar'],
  },
  {
    id: 'porcelain_mortar_pestle',
    nameAr: 'هاون ومدقة خزفية للسحق',
    designationFr: 'Mortier et pilon en porcelaine non vernissée intérieurement',
    type: 'هاون ومدقة',
    category: 'storage_general',
    categoryAr: 'الحفظ والزجاجيات العامة',
    imageKey: 'mortar_pestle',
    material: 'خزف مخبري ثقيل خشن السطح الداخلي',
    capacities: ['Ø 90 mm', 'Ø 120 mm', 'Ø 150 mm'],
    defaultCapacity: 'Ø 120 mm',
    precisionClass: 'تصميم متين لفوهة الصب وسحق البلورات',
    thermalResistance: 'يتحمل الغسل بالماء الساخن والتجفيف في الفرن',
    primaryUses: 'سحق الأملاح والمركبات الصلبة لتحويلها إلى مسحوق ناعم يسهل ذوبانه، واستخلاص الأصبغة النباتية.',
    careAndSafety: 'يُمنع منعاً باتاً سحق المواد المؤكسدة مع المختزلة معاً في الهاون لتفادي الانفجار.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة التحضير — الرف A4',
    suggestedQuantity: 6,
    keywords: ['هاون', 'مدقة', 'mortier', 'pilon', 'mortar'],
  },
  {
    id: 'footed_glass',
    nameAr: 'كأس زجاجي بقاعدة غير مدرج',
    designationFr: 'Verre à pied non gradué en verre de laboratoire',
    type: 'كأس بقاعدة',
    category: 'storage_general',
    categoryAr: 'الحفظ والزجاجيات العامة',
    imageKey: 'footed_glass',
    material: 'زجاج مخبري شفاف بقاعدة دائرية ثابتة',
    capacities: ['250 ml', '300 ml', '500 ml'],
    defaultCapacity: '250 ml',
    precisionClass: 'وعاء كيفي مستقر بقاعدة واسعة لمنع الانقلاب',
    thermalResistance: 'غير مخصص للتسخين المباشر باللهب (استخدام بارد أو دافئ)',
    primaryUses: 'إجراء الترسيب الكيفي، مراقبة تغير ألوان الكواشف، غسل الماصات، وعرض العينات السائلة أثناء الدرس.',
    careAndSafety: 'يُحمل من القاعدة أو الجدار الجانبي ويُغسل بالماء المقطر بعد التفريغ مباشرة.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة الزجاجيات — الرف A1',
    suggestedQuantity: 8,
    keywords: ['كأس غير مرقم', 'كأس بقاعدة', 'verre à pied', 'verre a pied', 'footed glass'],
  },
  {
    id: 'hollow_glass_tube',
    nameAr: 'قضبان وأنابيب زجاجية مفرغة للسحب والثني',
    designationFr: 'Baguette et tube en verre creux Ø 6-8 mm',
    type: 'أنبوب زجاجي مفرغ',
    category: 'tubes_rods',
    categoryAr: 'الأنابيب والقضبان',
    imageKey: 'stirring_rod',
    material: 'زجاج البوروسيليكات المفرغ القابل للتليين باللهب',
    capacities: ['Ø 6 mm (كغ)', 'Ø 8 mm (كغ)'],
    defaultCapacity: 'Ø 6 mm (كغ)',
    precisionClass: 'قطر موحد ملائم لثقوب السدادات المطاطية',
    thermalResistance: 'يتلين عند 700°C–820°C للتشكيل والقص المخبري',
    primaryUses: 'تحضير أنابيب توصيل الغازات المثنية حسب طول التركيبة التجريبية، وتصنيع الماصات الشعرية.',
    careAndSafety: 'يجب صهر الحواف الحادة بعد القص بالنار، وترطيب الطرف بالجليسرول عند إدخاله في السدادات.',
    defaultUnit: 'كغ',
    defaultLocation: 'درج الأدوات المساعدة — D2',
    suggestedQuantity: 2,
    keywords: ['قضبان زجاجية مفرغة', 'أنبوب زجاجي مفرغ', 'verre creux', 'baguette verre creux'],
  },
  {
    id: 'gas_collecting_jar',
    nameAr: 'مخبار جمع الغازات بغطاء زجاجي مصنفر',
    designationFr: 'Éprouvette / Flacon à gaz avec plaque de fermeture',
    type: 'مخبار جمع غازات',
    category: 'volumetric_measuring',
    categoryAr: 'أدوات القياس والحجوم',
    imageKey: 'graduated_cylinder',
    material: 'زجاج سميك بحافة مصنفرة لإحكام الإغلاق بالغطاء المسطح',
    capacities: ['250 ml', '500 ml'],
    defaultCapacity: '250 ml',
    precisionClass: 'حافة مستوية مصنفرة لاحتجاز الغازات',
    thermalResistance: 'يتحمل احتراق المغنيسيوم أو الكبريت داخل الغاز عند تبطين القاع بالماء أو الرمل',
    primaryUses: 'جمع غازات الأكسجين وثنائي الهيدروجين وثنائي أكسيد الكربون بالإزاحة المائية أو الهوائية.',
    careAndSafety: 'تُدهن الحافة بقليل من الفازلين عند الحفظ وتوضع طبقة ماء/رمل عند تجارب الاحتراق الداخلي.',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة القياسات — الرف B3',
    suggestedQuantity: 6,
    keywords: ['جمع الغازات', 'مخبار غازات', 'éprouvette à gaz', 'gas jar'],
  },
  {
    id: 'pipette_bulb_propipette',
    nameAr: 'إجاصة سحب ثلاثية الصمامات للماصات',
    designationFr: 'Propipette / Poire à pipeter de sécurité à 3 valves',
    type: 'إجاصة سحب',
    category: 'titration_pipetting',
    categoryAr: 'أدوات المعايرة والسحب',
    imageKey: 'dropper_bottle',
    material: 'مطاط طبيعي/سيليكون مقاوم للأبخرة الكيميائية',
    capacities: ['قياسي (للماصات 1–25 ml)', 'دقيق بأسنان دفع'],
    defaultCapacity: 'قياسي (للماصات 1–25 ml)',
    precisionClass: 'تحكم بثلاث صمامات (A تفريغ / S سحب / E تفليت)',
    thermalResistance: 'حفظ بعيداً عن الحرارة وأشعة الشمس المباشرة',
    primaryUses: 'سحب المحاليل الحمضية والقاعدية والكواشف السامة بالماصات العيارية والمدرجة بأمان تام دون فم.',
    careAndSafety: 'يُمنع دخول السائل داخل الإجاصة؛ تُشطف بالماء وتُجفف وتُفحص مرونة الصمامات دورياً.',
    defaultUnit: 'قطعة',
    defaultLocation: 'درج الماصات الأفقي — الرف C2',
    suggestedQuantity: 10,
    keywords: ['إجاصة سحب', 'propipette', 'poire à pipeter'],
  },
  {
    id: 'glassware_cleaning_brush',
    nameAr: 'فرشاة تنظيف الزجاجيات والأنابيب والمخابير',
    designationFr: 'Goupillon / Brosse de nettoyage pour verrerie de laboratoire',
    type: 'فرشاة تنظيف',
    category: 'storage_general',
    categoryAr: 'الحفظ والزجاجيات العامة',
    imageKey: 'test_tube',
    material: 'شعيرات نايلون ناعمة لا تخدش البوروسيليكات + سلك مجلفن',
    capacities: ['أنابيب 16-20 mm', 'مخابير 250 ml', 'دوارق 500 ml'],
    defaultCapacity: 'مخابير 250 ml',
    precisionClass: 'رأس شعيرات واقٍ لمنع خدش قعر الزجاجية',
    thermalResistance: 'استخدام مع الماء الدافئ ومحاليل التنظيف المخبرية',
    primaryUses: 'تنظيف أنابيب الاختبار والمخابير المدرجة والدوارق الضيقة العنق بعد انتهاء الحصص التطبيقية.',
    careAndSafety: 'تُشطف الفرشاة جيداً بالماء المقطر بعد إزالة الأحماض وتُعلق لتجف لمنع صدأ السلك.',
    defaultUnit: 'قطعة',
    defaultLocation: 'حوض الغسيل وخزانة التحضير — A4',
    suggestedQuantity: 10,
    keywords: ['فرشاة تنظيف', 'فرشاة', 'brosse', 'goupillon'],
  },
];

function normalizeGlasswareMatchText(value?: string): string {
  if (!value) return '';
  return value
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[éèêë]/g, 'e')
    .replace(/[àâ]/g, 'a')
    .replace(/[ûùü]/g, 'u')
    .replace(/[îï]/g, 'i')
    .replace(/[ôö]/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\b\d+(?:[.,×x*]\d+)*\s*(?:ml|l|cl|cc|mm|cm|مل|لتر|سل|مم)\b/gi, ' ')
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const MATCH_STOPWORDS = new Set([
  'من',
  'في',
  'على',
  'مع',
  'او',
  'و',
  'زجاج',
  'زجاجي',
  'زجاجيه',
  'مخبري',
  'مخبريه',
  'سعه',
  'للتحضير',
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
  'pyrex',
  'classe',
  'laboratoire',
]);

function extractMatchTokens(value?: string): string[] {
  const norm = normalizeGlasswareMatchText(value);
  if (!norm) return [];
  return norm
    .split(/\s+/)
    .map((t) => (t.startsWith('ال') && t.length > 4 ? t.slice(2) : t))
    .filter((t) => t.length >= 2 && !MATCH_STOPWORDS.has(t));
}

function inferFallbackImageKey(normalizedHaystack: string): GlasswareImageKey | null {
  if (!normalizedHaystack) return null;
  if (/سحاحه|burette/.test(normalizedHaystack)) return 'mohr_burette';
  if (/ماصه عياريه|pipette jaugee/.test(normalizedHaystack)) return 'volumetric_pipette';
  if (/ماصه|pipette/.test(normalizedHaystack)) return 'graduated_pipette';
  if (/حوجله عياريه|دورق عياري|fiole jaugee/.test(normalizedHaystack)) return 'volumetric_flask';
  if (/ارلنماير|مخروطيه|erlenmeyer/.test(normalizedHaystack)) return 'erlenmeyer';
  if (/بوخنر|buchner/.test(normalizedHaystack)) {
    return /شفط|فراغ|fiole a vide/.test(normalizedHaystack)
      ? 'buchner_vacuum_flask'
      : 'buchner_funnel';
  }
  if (/ابانه|فصل|decanter/.test(normalizedHaystack)) return 'separatory_funnel';
  if (/تنقيط|اضافه|coulee|isobare/.test(normalizedHaystack)) return 'dropping_funnel';
  if (/قمع|entonnoir|funnel/.test(normalizedHaystack)) return 'filter_funnel';
  if (/الييهن|اليهن|allihn|كروي/.test(normalizedHaystack)) return 'allihn_condenser';
  if (/مكثف|مبرد|ليبيق|refrigerant|liebig/.test(normalizedHaystack)) return 'liebig_condenser';
  if (/مخبار|eprouvette/.test(normalizedHaystack)) return 'graduated_cylinder';
  if (/ذراع جانبي|degagement lateral/.test(normalizedHaystack)) return 'side_arm_test_tube';
  if (/حرف u|تحليل كهربائي|tube en u/.test(normalizedHaystack)) return 'u_tube_electrolysis';
  if (/انبوب|انابيب|tube/.test(normalizedHaystack)) return 'test_tube';
  if (/حوجله|كرويه|ballon/.test(normalizedHaystack)) return 'round_flask';
  if (/بيشر|becher|beaker/.test(normalizedHaystack)) return 'beaker';
  if (/مجفف|dessiccateur|desiccator/.test(normalizedHaystack)) return 'desiccator';
  if (/بيتري|بيتر|petri/.test(normalizedHaystack)) return 'petri_dish';
  if (/شرائح|شريحه|lames|lamelles/.test(normalizedHaystack)) return 'microscope_slides';
  if (/زجاجه ساعه|verre de montre/.test(normalizedHaystack)) return 'watch_glass';
  if (/قطاره|compte gouttes/.test(normalizedHaystack)) return 'dropper_bottle';
  if (/محرار|حراره|thermometre|thermometer/.test(normalizedHaystack)) return 'lab_thermometer';
  if (/هاون|مدقه|mortier|pilon/.test(normalizedHaystack)) return 'mortar_pestle';
  if (/مصباح كحولي|lampe a alcool/.test(normalizedHaystack)) return 'alcohol_lamp';
  if (/تبلور|حوض|cristallisoir/.test(normalizedHaystack)) return 'crystallizer';
  if (/قاروره غسيل|بيسيت|pissette/.test(normalizedHaystack)) return 'wash_bottle';
  if (/عسليه|ambre/.test(normalizedHaystack)) return 'reagent_bottle';
  if (/قاروره|كواشف|flacon/.test(normalizedHaystack)) return 'reagent_bottle_clear';
  return null;
}

export function scoreGlasswareCatalogMatch(
  item: Pick<GlasswareCatalogBaseTemplate, 'nameAr' | 'designationFr' | 'type' | 'keywords'>,
  haystack: string
): number {
  let bestScore = 0;

  const normHaystack = normalizeGlasswareMatchText(haystack);
  const rawLower = haystack.toLowerCase();
  const normalizedName = normalizeGlasswareMatchText(item.nameAr);
  const normalizedType = normalizeGlasswareMatchText(item.type);
  const normalizedFr = normalizeGlasswareMatchText(item.designationFr);

  if (normalizedName && (rawLower.includes(item.nameAr.toLowerCase()) || normHaystack.includes(normalizedName))) {
    bestScore = Math.max(bestScore, normalizedName.length * 2 + 45);
  }
  if (normalizedFr && (rawLower.includes(item.designationFr.toLowerCase()) || normHaystack.includes(normalizedFr))) {
    bestScore = Math.max(bestScore, normalizedFr.length * 2 + 40);
  }
  if (normalizedType && (rawLower.includes(item.type.toLowerCase()) || normHaystack.includes(normalizedType))) {
    bestScore = Math.max(bestScore, normalizedType.length * 2 + 25);
  }

  for (const kw of item.keywords) {
    const rawKw = kw.toLowerCase();
    const normKw = normalizeGlasswareMatchText(kw);
    if (
      (rawKw && rawLower.includes(rawKw)) ||
      (normKw && normHaystack.includes(normKw))
    ) {
      bestScore = Math.max(bestScore, (normKw || rawKw).length * 2 + 15);
    }
  }

  // Token overlap bonus for queries like "حوجلة عيارية 100 ml" vs "حوجلة عيارية بسدادة (ذات معيار)"
  const queryTokens = extractMatchTokens(haystack);
  if (queryTokens.length > 0) {
    const itemTokenSet = new Set([
      ...extractMatchTokens(item.nameAr),
      ...extractMatchTokens(item.designationFr),
      ...extractMatchTokens(item.type),
    ]);
    const overlapCount = queryTokens.filter((t) => itemTokenSet.has(t)).length;
    if (overlapCount >= 2 || (overlapCount === 1 && queryTokens.length === 1)) {
      const tokenScore = overlapCount * 22 + Math.round((overlapCount / queryTokens.length) * 35);
      bestScore = Math.max(bestScore, tokenScore);
    }
  }

  return bestScore;
}

export function matchGlasswareCatalogFromList<T extends GlasswareCatalogBaseTemplate>(
  catalog: readonly T[],
  nameAr?: string,
  designationFr?: string,
  type?: string
): T {
  const haystack = `${nameAr || ''} ${designationFr || ''} ${type || ''}`.toLowerCase().trim();
  if (!haystack) {
    return catalog[0];
  }

  let bestItem: T | null = null;
  let bestScore = 0;

  for (const item of catalog) {
    const score = scoreGlasswareCatalogMatch(item, haystack);
    if (score > bestScore) {
      bestScore = score;
      bestItem = item;
    }
  }

  if (bestItem && bestScore > 0) {
    return bestItem;
  }

  const inferredKey = inferFallbackImageKey(normalizeGlasswareMatchText(haystack));
  if (inferredKey) {
    const keyMatch = catalog.find((item) => item.imageKey === inferredKey);
    if (keyMatch) return keyMatch;
  }

  return catalog[0];
}

export function computeCatalogCategoryCounts(
  catalog: readonly GlasswareCatalogBaseTemplate[]
): Record<string, number> {
  const counts: Record<string, number> = { all: catalog.length };
  for (const tpl of catalog) {
    counts[tpl.category] = (counts[tpl.category] || 0) + 1;
  }
  return counts;
}
