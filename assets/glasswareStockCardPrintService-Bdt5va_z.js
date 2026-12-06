import{o as ue,m as fe}from"./vendor-firebase-BDts6zym.js";import{I as R,av as ze,C as Oe,B as he,a6 as Ye,b as H,k as ye,a5 as qe}from"./index-B3qayWZC.js";import{resolveStockCardDimensionsMm as Ve,escapeHtml as c,resolveWatermarkText as We,resolveOfficerRankTitle as Ze,resolveDirectorTitle as Je,computeStockCardRowCounts as Xe,renderStockCardQrSvg as He,isGenericRolePlaceholder as et}from"./chemicalStockCardPrintService-hKU8-MSa.js";const ta=[{id:"all",label:"كل النماذج"},{id:"heating_mixing",label:"التسخين والخلط"},{id:"volumetric_measuring",label:"القياس والحجوم"},{id:"titration_pipetting",label:"المعايرة والسحب"},{id:"tubes_rods",label:"الأنابيب والقضبان"},{id:"distillation_separation",label:"التقطير والفصل"},{id:"biology_containers",label:"البيولوجيا والقطارات"},{id:"storage_general",label:"الحفظ والزجاجيات العامة"}],tt=[{id:"beaker_pyrex",nameAr:"بيشر مدرج بيريكس",designationFr:"Bécher gradué en verre borosilicaté (Forme basse)",type:"بيشر",category:"heating_mixing",categoryAr:"أواني التسخين والخلط",imageKey:"beaker",material:"زجاج البوروسيليكات 3.3 (Pyrex)",capacities:["25 ml","50 ml","100 ml","250 ml","500 ml","1000 ml"],defaultCapacity:"250 ml",precisionClass:"تقريبي (±5% للتحضير والخلط)",thermalResistance:"مقاوم للتسخين المباشر والصدمات الحرارية حتى 500°C",primaryUses:"تحضير المحاليل، إذابة المواد الصلبة، التسخين على موقد أو صفيحة تسخين، وإجراء التفاعلات الكيميائية العامة.",careAndSafety:"يُمنع تسخين البيشر وهو فارغ أو ملامسة قاعه الساخن لسطح مبلل بارد؛ يُغسل بفرشاة ناعمة ويُشطف بالماء المقطر.",defaultUnit:"قطعة",defaultLocation:"خزانة الزجاجيات — الرف A1",suggestedQuantity:10,keywords:["بيشر","بيشر مدرج","كأس بيشر","كأس مدرج","becher","bécher","beaker","كأس زجاجي"]},{id:"beaker_tall_form",nameAr:"بيشر زجاجي طويل الشكل (بيرزليوس)",designationFr:"Bécher forme haute (Berzelius) en verre borosilicaté",type:"بيشر طويل",category:"heating_mixing",categoryAr:"أواني التسخين والخلط",imageKey:"beaker",material:"زجاج البوروسيليكات 3.3 (Pyrex)",capacities:["100 ml","250 ml","400 ml","600 ml"],defaultCapacity:"250 ml",precisionClass:"تقريبي (±5% مع فوهة صب)",thermalResistance:"مقاوم للتسخين حتى 500°C وعلى الحمام المائي",primaryUses:"عمليات المعايرة الكهرومترية، غمر الأقطاب في حيز ضيق، والتسخين مع تقليل مساحة التبخر.",careAndSafety:"أكثر عرضة للانقلاب بسبب ارتفاعه؛ يُوضع دائماً في موضع مستقر ويُحرك بقضيب زجاجي برفق.",defaultUnit:"قطعة",defaultLocation:"خزانة الزجاجيات — الرف A1",suggestedQuantity:6,keywords:["بيشر طويل","بيرزليوس","forme haute","berzelius"]},{id:"erlenmeyer_flask",nameAr:"حوجلة مخروطية (إرلنماير)",designationFr:"Fiole d’Erlenmeyer graduée col étroit",type:"حوجلة مخروطية",category:"heating_mixing",categoryAr:"أواني التسخين والخلط",imageKey:"erlenmeyer",material:"زجاج البوروسيليكات 3.3 (Pyrex)",capacities:["50 ml","100 ml","250 ml","500 ml","1000 ml"],defaultCapacity:"250 ml",precisionClass:"تقريبي (±5% مع تدريجات بيضاء)",thermalResistance:"مناسب للتسخين والارتداد البخاري حتى 500°C",primaryUses:"المعايرة الحمضية القاعدية (يمنع تناثر القطرات أثناء الرج الدائري)، تسخين المحاليل المتطايرة، وحفظ الأوساط الزرعية.",careAndSafety:"يُرج دائرياً برفق أثناء المعايرة؛ تُغلق بسدادة مطاطية أو بارافيلم عند الحفظ المؤقت فقط بدون تسخين.",defaultUnit:"قطعة",defaultLocation:"خزانة الزجاجيات — الرف A2",suggestedQuantity:8,keywords:["إرلنماير","ارلنماير","مخروطية","erlenmeyer","fiole conique"]},{id:"erlenmeyer_wide_neck",nameAr:"حوجلة مخروطية واسعة العنق",designationFr:"Fiole d’Erlenmeyer col large en verre Pyrex",type:"حوجلة مخروطية واسعة العنق",category:"heating_mixing",categoryAr:"أواني التسخين والخلط",imageKey:"erlenmeyer",material:"زجاج البوروسيليكات 3.3 مقوى الحافة",capacities:["100 ml","250 ml","500 ml"],defaultCapacity:"250 ml",precisionClass:"تقريبي (±5%) بعنق واسع لتسهيل الإضافة",thermalResistance:"مناسب للتسخين والخلط المغناطيسي حتى 500°C",primaryUses:"إضافة المساحيق الصلبة بسهولة، الترشيح المباشر عبر قمع، وحضن المزارع الميكروبية.",careAndSafety:"يُنظف بسهولة أكبر من ذي العنق الضيق؛ يُمنع سده بإحكام أثناء التسخين.",defaultUnit:"قطعة",defaultLocation:"خزانة الزجاجيات — الرف A2",suggestedQuantity:6,keywords:["واسعة العنق","عنق واسع","col large"]},{id:"round_bottom_flask",nameAr:"حوجلة كروية القاع للتسخين والتقطير",designationFr:"Ballon à fond rond col court (Verre Pyrex)",type:"حوجلة كروية",category:"heating_mixing",categoryAr:"أواني التسخين والخلط",imageKey:"round_flask",material:"زجاج البوروسيليكات المقوى ذو سمك منتظم",capacities:["100 ml","250 ml","500 ml","1000 ml"],defaultCapacity:"250 ml",precisionClass:"تصميم كروي لتوزيع الحرارة بالتساوي",thermalResistance:"مثالي للتسخين في حاضنة التسخين (Chauffe-ballon) أو التقطير تحت الارتداد",primaryUses:"تركيبات التصنيع العضوي (الأسترة، التصبن)، عمليات التقطير البسيط والجزئي، والغليان المنتظم.",careAndSafety:"تُثبّت دائماً بماسك ومقبض معدني على الحامل، وتُضاف حبات الخفان لتنظيم الغليان.",defaultUnit:"قطعة",defaultLocation:"خزانة الزجاجيات — الرف A3",suggestedQuantity:4,keywords:["كروية القاع","حوجلة كروية","كروية","ballon fond rond","ballon rond","fond rond"]},{id:"flat_bottom_flask",nameAr:"حوجلة مسطحة القاع",designationFr:"Ballon à fond plat en verre borosilicaté",type:"حوجلة مسطحة القاع",category:"heating_mixing",categoryAr:"أواني التسخين والخلط",imageKey:"round_flask",material:"زجاج البوروسيليكات 3.3",capacities:["100 ml","250 ml","500 ml","1000 ml"],defaultCapacity:"250 ml",precisionClass:"قاعدة مسطحة للوضع المباشر على الطاولة",thermalResistance:"مناسب للتسخين اللطيف على صفيحة تسخين حتى 400°C",primaryUses:"حفظ وغلي المحاليل في الكيمياء العامة، تركيب مولدات الغازات البسيطة دون الحاجة لحامل دائم.",careAndSafety:"لا تُستعمل تحت الفراغ العالي بسبب استواء القاعدة؛ تُسخن تدريجياً على شبكة أو صفيحة حرارية.",defaultUnit:"قطعة",defaultLocation:"خزانة الزجاجيات — الرف A3",suggestedQuantity:6,keywords:["مسطحة القاع","fond plat"]},{id:"kjeldahl_flask",nameAr:"حوجلة كيلدال طويلة العنق للهضم",designationFr:"Ballon de Kjeldahl col long en verre borosilicaté",type:"حوجلة كيلدال",category:"heating_mixing",categoryAr:"أواني التسخين والخلط",imageKey:"round_flask",material:"زجاج البوروسيليكات الثقيل المقاوم للأحماض الساخنة",capacities:["250 ml","500 ml"],defaultCapacity:"500 ml",precisionClass:"عنق طويل مائل لمنع فوران الأحماض",thermalResistance:"مقاومة فائقة للتسخين المستمر مع الأحماض المركزة حتى 500°C",primaryUses:"هضم المواد العضوية لتقدير الآزوت (النيتروجين)، والتسخين المائل لتقليل تطاير القطرات.",careAndSafety:"تُجرى عمليات الهضم بحمض الكبريتيك داخل خزانة سحب الأبخرة (Hotte) مع ارتداء النظارات الواقية.",defaultUnit:"قطعة",defaultLocation:"خزانة الزجاجيات — الرف A3",suggestedQuantity:3,keywords:["كيلدال","kjeldahl","هضم"]},{id:"glass_alcohol_lamp",nameAr:"مصباح كحولي زجاجي بفتيل وغطاء",designationFr:"Lampe à alcool en verre avec mèche et capuchon",type:"مصباح كحولي",category:"heating_mixing",categoryAr:"أواني التسخين والخلط",imageKey:"alcohol_lamp",material:"زجاج سميك مقوى + فتيل قطني وحامل معدني",capacities:["100 ml","150 ml","250 ml"],defaultCapacity:"150 ml",precisionClass:"لهب معتدل مستقر للتسخين المخبري البسيط",thermalResistance:"زجاج مقاوم لحرارة الاحتراق الموضعي",primaryUses:"التسخين الخفيف لأنابيب الاختبار، تعقيم إبر التلقيح البيولوجية، وإجراء اختبارات اللهب.",careAndSafety:"يُملأ بالكحول الإيثيلي حتى ثلثيه فقط ويُطفأ بالغطاء المخصص دون نفخ؛ يُمنع إعادة تعبئته وهو ساخن.",defaultUnit:"قطعة",defaultLocation:"خزانة التسخين — الرف A4",suggestedQuantity:8,keywords:["مصباح كحولي","lampe à alcool","alcohol lamp"]},{id:"porcelain_evaporating_dish",nameAr:"جفنة تبخير خزفية بفوهة صب",designationFr:"Capsule d’évaporation en porcelaine à fond plat/rond",type:"جفنة تبخير",category:"heating_mixing",categoryAr:"أواني التسخين والخلط",imageKey:"evaporating_dish",material:"خزف مخبري مزجج مقاوم للأحماض والقلويات الخفيفة",capacities:["50 ml","100 ml","150 ml","250 ml"],defaultCapacity:"100 ml",precisionClass:"سطح مفتوح عريض لتسريع التبخير",thermalResistance:"يتحمل التسخين المباشر والمحفوف حتى 900°C",primaryUses:"تبخير المذيبات المائية، استرجاع الأملاح البلورية من المحاليل، وتجفيف الرواسب.",careAndSafety:"تُمسك بملقط معدني عند التسخين وتُترك لتبرد فوق صفيحة عازلة قبل غسلها.",defaultUnit:"قطعة",defaultLocation:"خزانة التسخين — الرف A4",suggestedQuantity:8,keywords:["جفنة تبخير","تبخير","capsule","évaporation","evaporating"]},{id:"porcelain_crucible",nameAr:"جفنة خزفية بغطاء للتسخين الشديد",designationFr:"Creuset en porcelaine réfractaire avec couvercle",type:"جفنة خزفية",category:"heating_mixing",categoryAr:"أواني التسخين والخلط",imageKey:"porcelain_crucible",material:"خزف مخبري مزجج مقاوم للحرارة العالية",capacities:["25 ml","30 ml","50 ml"],defaultCapacity:"30 ml",precisionClass:"خزف حراري قياسي",thermalResistance:"يتحمل درجات حرارة قصوى حتى 1100°C في موقد بنزن أو فرن الترميد",primaryUses:"حرق وترميـد العينات الصلبة، تسخين الأملاح المائية لنزع ماء التبلور، وصهر بعض المواد.",careAndSafety:"تُمسك بملقط معدني خاص وتُبرّد داخل مجفف (Dessiccateur) قبل وزنها؛ يُمنع غسلها وهي ساخنة.",defaultUnit:"قطعة",defaultLocation:"خزانة التسخين — الرف A4",suggestedQuantity:6,keywords:["جفنة خزفية","جفنة","بوتقة","بوتقة خزفية","creuset","crucible"]},{id:"graduated_cylinder",nameAr:"مخبار مدرج بقاعدة سداسية",designationFr:"Éprouvette graduée sur pied hexagonal",type:"مخبار مدرج",category:"volumetric_measuring",categoryAr:"أدوات القياس والحجوم",imageKey:"graduated_cylinder",material:"زجاج البوروسيليكات 3.3 بدرجات زرقاء",capacities:["10 ml","25 ml","50 ml","100 ml","250 ml","500 ml","1000 ml"],defaultCapacity:"100 ml",precisionClass:"Class A / B (دقة قراءة متوسطة وعالية)",thermalResistance:"غير مخصص للتسخين المباشر (الحد الأقصى للغسيل 60°C للحفاظ على المعايرة)",primaryUses:"قياس حجوم السوائل بدقة أكبر من البيشر، وتعيين حجم الأجسام الصلبة غير المنتظمة بطريقة الغمر.",careAndSafety:"تُقرأ القيمة عند أسفل الهلال السطحي (Ménisque) على مستوى العين أفقياً؛ يُحفظ واقفاً بقاعدته داخل رف محمي.",defaultUnit:"قطعة",defaultLocation:"خزانة القياسات — الرف B1",suggestedQuantity:8,keywords:["مخبار مدرج","مخبار","eprouvette","éprouvette","graduated cylinder","cylinder"]},{id:"volumetric_flask",nameAr:"حوجلة عيارية بسدادة (ذات معيار)",designationFr:"Fiole jaugée Classe A avec bouchon rodé",type:"دورق عياري",category:"volumetric_measuring",categoryAr:"أدوات القياس والحجوم",imageKey:"volumetric_flask",material:"زجاج البوروسيليكات المصنفر مع سدادة PE/زجاجية",capacities:["25 ml","50 ml","100 ml","250 ml","500 ml","1000 ml"],defaultCapacity:"100 ml",precisionClass:"Class A (±0.10 ml عند 20°C)",thermalResistance:"يُمنع تسخينها تماماً لأن التمدد الحراري يفسد عيار الحجم الدقيق",primaryUses:"تحضير المحاليل القياسية ذات التركيز المولي الدقيق، وعمليات التمديد الكيميائي المعاير.",careAndSafety:"لا تُسخّن ولا تُجفف في الفرن الحراري؛ تُقلب عدة مرات مع الإمساك بالسدادة لمجانسة التركيز.",defaultUnit:"قطعة",defaultLocation:"خزانة القياسات — الرف B2",suggestedQuantity:6,keywords:["حوجلة عيارية","دورق عياري","بمعيار","ذات معيار","fiole jaugée","fiole jaugee","ballon jauge","volumetric flask","volumetric"]},{id:"pycnometer_glass",nameAr:"بكنومتر زجاجي لقياس الكتلة الحجمية",designationFr:"Pycnomètre en verre calibré avec bouchon capillaire",type:"بكنومتر",category:"volumetric_measuring",categoryAr:"أدوات القياس والحجوم",imageKey:"volumetric_flask",material:"زجاج البوروسيليكات المعاير بسدادة شعرية",capacities:["10 ml","25 ml","50 ml"],defaultCapacity:"25 ml",precisionClass:"Class A (±0.01 ml للقياسات الفيزيائية)",thermalResistance:"يُعاير عند 20°C ولا يُسخّن مطلقاً",primaryUses:"تعيين الكتلة الحجمية والكثافة النسبية للسوائل النقية والمحاليل المائية في تجارب الفيزياء والكيمياء.",careAndSafety:"يُجفف السطح الخارجي تماماً بورق ماص دون لمس باليد العارية قبل وضعه على الميزان التحليلي.",defaultUnit:"قطعة",defaultLocation:"خزانة القياسات — الرف B2",suggestedQuantity:4,keywords:["بكنومتر","pycnomètre","pycnometer"]},{id:"weighing_bottle_glass",nameAr:"قنينة وزن زجاجية بسدادة مصنفرة",designationFr:"Flacon à peser (Pèse-filtre) à bouchon rodé",type:"قنينة وزن",category:"volumetric_measuring",categoryAr:"أدوات القياس والحجوم",imageKey:"reagent_bottle",material:"زجاج البوروسيليكات المصنفر قليل الوزن",capacities:["15 ml","30 ml","50 ml"],defaultCapacity:"30 ml",precisionClass:"مخصص للموازين الحساسة (±0.1 mg)",thermalResistance:"يتحمل التجفيف اللطيف في الفرن الحراري حتى 105°C مفتوح الغطاء",primaryUses:"وزن العينات الصلبة الماصة للرطوبة أو السوائل المتطايرة بدقة عالية لتحضير المحاليل المعايرة.",careAndSafety:"يُمسك بمنديل أو ملقط عند نقله من المجفف إلى الميزان لتفادي تغير الكتلة ببصمات الأصابع.",defaultUnit:"قطعة",defaultLocation:"درج أدوات الوزن والملاحظة — F2",suggestedQuantity:6,keywords:["قنينة وزن","flacon à peser","pèse-filtre"]},{id:"lab_glass_thermometer",nameAr:"مقياس حرارة مخبري زجاجي",designationFr:"Thermomètre de laboratoire en verre gradué",type:"مقياس حرارة زجاجي",category:"volumetric_measuring",categoryAr:"أدوات القياس والحجوم",imageKey:"lab_thermometer",material:"زجاج شعري مدرج بسائل كحولي ملون آمن",capacities:["-10°C إلى +110°C","-10°C إلى +250°C"],defaultCapacity:"-10°C إلى +110°C",precisionClass:"تدريج بدقة ±1°C / ±0.5°C",thermalResistance:"مصمم للغمر في السوائل والأبخرة ضمن المجال المحدد فقط",primaryUses:"تتبع درجات الانصهار والغليان، مراقبة حرارة التفاعلات الحرارية والمسعرات، وضبط التقطير.",careAndSafety:"يُمنع استعماله للتحريك؛ يُحفظ في غلافه الواقي أفقياً بعيداً عن الصدمات وحواف الطاولات.",defaultUnit:"قطعة",defaultLocation:"درج أدوات القياس — B3",suggestedQuantity:10,keywords:["مقياس حرارة","محرار","thermomètre","thermometer"]},{id:"gas_syringe_glass",nameAr:"محقنة غازية زجاجية مدرجة",designationFr:"Seringue à gaz en verre borosilicaté graduée",type:"محقنة غازية",category:"volumetric_measuring",categoryAr:"أدوات القياس والحجوم",imageKey:"gas_syringe",material:"زجاج البوروسيليكات بمكبس زجاجي مصنفر قليل الاحتكاك",capacities:["50 ml","100 ml"],defaultCapacity:"100 ml",precisionClass:"تدريج ±1 ml للمتابعة الحركية السريعة",thermalResistance:"استخدام في درجة حرارة المخبر (20°C–40°C)",primaryUses:"تتبع التطور الحجمي للغازات المنطلقة أثناء المتابعة الزمنية للتحولات الكيميائية وحساب السرعة الحجمية.",careAndSafety:"يُحفظ المكبس نظيفاً وجافاً دون شحم ثقيل قد يعيق انزلاقه الحر، ويُثبّت أفقياً بماسك مناسب.",defaultUnit:"قطعة",defaultLocation:"خزانة القياسات — الرف B3",suggestedQuantity:4,keywords:["محقنة غازية","محقنة","seringue à gaz","gas syringe"]},{id:"burette_mohr",nameAr:"سحاحة مدرجة بحنفية للمعايرة",designationFr:"Burette graduée de Mohr avec robinet PTFE",type:"سحاحة",category:"titration_pipetting",categoryAr:"أدوات المعايرة والسحب",imageKey:"mohr_burette",material:"زجاج بوروسيليكات + حنفية PTFE مقاومة للأحماض والأسس",capacities:["10 ml","25 ml","50 ml"],defaultCapacity:"25 ml",precisionClass:"Class A (±0.05 ml)",thermalResistance:"تُستخدم في درجة حرارة المخبر الاعتيادية (20°C)",primaryUses:"المعايرة اللونية والناقلة والـ pH-مترية، إضافة الحجوم قطرة بقطرة حتى نقطة التكافؤ.",careAndSafety:"تُغسل بالمحلول المعاير قبل التعبئة، يُفرغ الصنبور من فقاعات الهواء، وتُشطف بالماء المقطر فوراً بعد القلويات لتجنب انسداد الصنبور.",defaultUnit:"قطعة",defaultLocation:"حامل السحاحات الرأسي — الرف C1",suggestedQuantity:6,keywords:["سحاحة","سحاحة مدرجة","موهر","burette","mohr"]},{id:"volumetric_pipette",nameAr:"ماصة عيارية (بخط أو خطي عيار)",designationFr:"Pipette jaugée à 1 ou 2 traits (Classe A)",type:"ماصة عيارية",category:"titration_pipetting",categoryAr:"أدوات المعايرة والسحب",imageKey:"volumetric_pipette",material:"زجاج البوروسيليكات المقوى عند الفوهة",capacities:["1 ml","2 ml","5 ml","10 ml","20 ml","25 ml"],defaultCapacity:"10 ml",precisionClass:"Class A (±0.02 ml)",thermalResistance:"تُستخدم في درجة حرارة المخبر (20°C) ولا تُسخّن",primaryUses:"أخذ حجم ثابت ومضبوط بدقة متناهية من المحلول الأم لتحضير التمديدات أو المعايرة.",careAndSafety:"يُمنع السحب بالفم منعاً باتاً؛ يجب استعمال إجاصة السحب (Propippette) دائماً.",defaultUnit:"قطعة",defaultLocation:"درج الماصات الأفقي — الرف C2",suggestedQuantity:10,keywords:["ماصة عيارية","ماصات عيارية","pipette jaugée","pipette jaugee","volumetric pipette","بخطين","بخط عيار"]},{id:"graduated_pipette",nameAr:"ماصة مدرجة دقيقة",designationFr:"Pipette graduée en verre (0.1 ml div.)",type:"ماصة مدرجة",category:"titration_pipetting",categoryAr:"أدوات المعايرة والسحب",imageKey:"graduated_pipette",material:"زجاج البوروسيليكات الشفاف",capacities:["1 ml","2 ml","5 ml","10 ml","20 ml","25 ml"],defaultCapacity:"10 ml",precisionClass:"Class A (±0.05 ml)",thermalResistance:"درجة حرارة الغرفة (20°C)",primaryUses:"قياس ونقل حجوم متغيرة وصغيرة من السوائل والكواشف في التجارب الكيميائية والبيولوجية.",careAndSafety:"تُستخدم مع إجاصة السحب فقط؛ تُحفظ في وضع أفقي مبطن لحماية الطرف المدبب من الكسر.",defaultUnit:"قطعة",defaultLocation:"درج الماصات الأفقي — الرف C2",suggestedQuantity:12,keywords:["ماصة مدرجة","ماصات مدرجة","ماصة","pipette graduée","pipette graduee","graduated pipette"]},{id:"pasteur_pipette_glass",nameAr:"ماصة باستور زجاجية (قطارة دقيقة)",designationFr:"Pipette Pasteur en verre étiré",type:"ماصة باستور",category:"titration_pipetting",categoryAr:"أدوات المعايرة والسحب",imageKey:"graduated_pipette",material:"زجاج رقيق مسحوب الطرف",capacities:["150 mm","230 mm"],defaultCapacity:"150 mm",precisionClass:"نقل كيفي بالقطرة (غير مدرجة)",thermalResistance:"تتحمل التعقيم باللهب السريع أو الفرن عند تعبئتها بقطن مرشح",primaryUses:"نقل القطرات الصغيرة في التحليل الكيفي، تلقيح المستنبتات الميكروبية، وفصل الطور العضوي الدقيق.",careAndSafety:"تُركب عليها حلمة مطاطية قبل السحب ويُتخلص من المكسور منها في حاوية الزجاج الآمنة.",defaultUnit:"قطعة",defaultLocation:"درج الماصات الأفقي — الرف C2",suggestedQuantity:25,keywords:["باستور","pasteur","ماصة باستور"]},{id:"test_tubes_pyrex",nameAr:"أنابيب اختبار بيريكس",designationFr:"Tubes à essais en verre Pyrex 18×180 mm",type:"أنبوب اختبار",category:"tubes_rods",categoryAr:"الأنابيب والقضبان",imageKey:"test_tube",material:"زجاج البوروسيليكات الحراري 3.3",capacities:["12×100 mm","16×160 mm","18×180 mm (30 ml)","20×200 mm"],defaultCapacity:"18×180 mm",precisionClass:"أنابيب تفاعل قياسية بحافة مدورة",thermalResistance:"مقاومة ممتازة للهب المباشر حتى 500°C عند الإمساك بملقط خشبي",primaryUses:"إجراء اختبارات الكشف عن الشوارد، تسخين كميات صغيرة من المحاليل، ومراقبة التفاعلات السريعة والترسبات.",careAndSafety:"عند التسخين، تُوجّه فوهة الأنبوب بعيداً عن الوجوه بزاوية 45°، وتُوضع في حامل أنابيب بعد التبريد.",defaultUnit:"قطعة",defaultLocation:"خزانة الأنابيب — الرف D1",suggestedQuantity:50,keywords:["أنبوب اختبار","أنابيب اختبار","انبوب اختبار","انابيب اختبار","tubes à essais","tube à essais","test tube"]},{id:"side_arm_test_tube",nameAr:"أنبوب اختبار بذراع جانبي لتوليد الغازات",designationFr:"Tube à essais à dégagement latéral (Pyrex)",type:"أنبوب اختبار جانبي",category:"tubes_rods",categoryAr:"الأنابيب والقضبان",imageKey:"side_arm_test_tube",material:"زجاج البوروسيليكات الحراري 3.3 بذراع زجاجي ملحوم",capacities:["18×180 mm","20×200 mm","25×200 mm"],defaultCapacity:"18×180 mm",precisionClass:"ذراع جانبي بقطر قياسي 8 mm لأنابيب التوصيل",thermalResistance:"يتحمل التسخين المباشر على اللهب حتى 500°C",primaryUses:"توليد الغازات وتمريرها عبر أنبوب مطاطي نحو كاشف (مثل ماء الجير)، وتجارب الأكسدة والإرجاع والتقطير المصغر.",careAndSafety:"يُثبّت على حامل معدني بماسك مناسب ويُوصل الذراع برفق بعد ترطيب طرف الخرطوم بالماء أو الجليسرول.",defaultUnit:"قطعة",defaultLocation:"خزانة الأنابيب — الرف D1",suggestedQuantity:12,keywords:["أنبوب اختبار بذراع جانبي","أنبوب بذراع جانبي","اختبار بذراع جانبي","أنبوب اختبار جانبي","dégagement latéral"]},{id:"centrifuge_tube_conical",nameAr:"أنبوب طرد مركزي زجاجي مدرج",designationFr:"Tube à centrifuger conique gradué en verre borosilicaté",type:"أنبوب طرد مركزي",category:"tubes_rods",categoryAr:"الأنابيب والقضبان",imageKey:"test_tube",material:"زجاج البوروسيليكات المقوى لتحمل التسارع الطارد",capacities:["10 ml","15 ml","50 ml"],defaultCapacity:"15 ml",precisionClass:"طرف مخروطي مدرج بدقة ±0.2 ml",thermalResistance:"يتحمل التعقيم والتبريد التدريجي دون تشقق",primaryUses:"فصل الرواسب الكيميائية والمعلقات الخلوية داخل جهاز الطرد المركزي.",careAndSafety:"يجب موازنة الأنابيب المتقابلة بالكتلة داخل الدوار قبل التشغيل وفحصها من أي خدش.",defaultUnit:"قطعة",defaultLocation:"خزانة الأنابيب — الرف D1",suggestedQuantity:12,keywords:["طرد مركزي","centrifuger","centrifuge"]},{id:"u_tube_electrolysis",nameAr:"أنبوب على شكل حرف U للتحليل الكهربائي",designationFr:"Tube en U en verre borosilicaté pour électrolyse",type:"أنبوب U",category:"tubes_rods",categoryAr:"الأنابيب والقضبان",imageKey:"u_tube_electrolysis",material:"زجاج البوروسيليكات 3.3 بذراعين جانبيين",capacities:["150 mm","180 mm","200 mm"],defaultCapacity:"180 mm",precisionClass:"مقطع منتظم لاستقبال الأقطاب والسدادات",thermalResistance:"مقاوم للتسخين الكيميائي والمحاليل الإلكتروليتية المركزة",primaryUses:"التحليل الكهربائي لمحاليل كلوريد النحاس وكبريتات الصوديوم، هجرة الشوارد، ودراسة الأعمدة الكهربائية بالجسر الملحي.",careAndSafety:"يُثبّت عمودياً على الحامل بماسك مزدوج ويُشطف جيداً بعد تجارب الرواسب المعدنية على الأقطاب.",defaultUnit:"قطعة",defaultLocation:"خزانة الأنابيب — الرف D2",suggestedQuantity:6,keywords:["حرف u","تحليل كهربائي","tube en u","électrolyse","electrolysis"]},{id:"glass_stirring_rod",nameAr:"قضبان زجاجية للتحريك",designationFr:"Agitateur / Baguette en verre plein Ø 6 mm",type:"قضيب زجاجي",category:"tubes_rods",categoryAr:"الأنابيب والقضبان",imageKey:"stirring_rod",material:"زجاج صلب مصقول الأطراف بالنار",capacities:["200×6 mm","250×6 mm","300×8 mm"],defaultCapacity:"250×6 mm",precisionClass:"أطراف ملساء غير حادة",thermalResistance:"مقاوم للحرارة والأحماض المركزة",primaryUses:"تحريك ومجانسة المحاليل، وتوجيه السائل أثناء الصب لمنع تناثره عند الترشيح.",careAndSafety:"يُمنع استعمال مقياس الحرارة بديلاً لقضيب التحريك؛ يُخزن في علبة أفقية مبطنة.",defaultUnit:"قطعة",defaultLocation:"درج الأدوات المساعدة — D2",suggestedQuantity:15,keywords:["قضيب","قضبان","تحريك","baguette","agitateur"]},{id:"thistle_safety_funnel",nameAr:"أنبوب أمان بقمع طويل (لتوليد الغازات)",designationFr:"Tube à entonnoir / Tube de sûreté en verre",type:"أنبوب أمان",category:"tubes_rods",categoryAr:"الأنابيب والقضبان",imageKey:"filter_funnel",material:"زجاج البوروسيليكات بساق طويلة متصلة بقمع علوي",capacities:["250 mm","300 mm"],defaultCapacity:"300 mm",precisionClass:"ساق زجاجية Ø 7 mm لملاءمة السدادات المطاطية",thermalResistance:"مقاوم لتفاعلات توليد الغاز المعتدلة",primaryUses:"إضافة الأحماض داخل قارورة التفاعل المغلقة وتصريف الضغط الزائد ومنع ارتداد السائل.",careAndSafety:"يُغمر طرفه السفلي أسفل مستوى السائل داخل القارورة لمنع تسرب الغاز؛ يُدهن بالجليسرول عند إدخاله في السدادة.",defaultUnit:"قطعة",defaultLocation:"درج الأدوات المساعدة — D2",suggestedQuantity:6,keywords:["أنبوب أمان","tube à entonnoir","sûreté"]},{id:"bent_glass_delivery_tubes",nameAr:"أنابيب توصيل زجاجية مثنية بزاوية",designationFr:"Tubes de dégagement coudés en verre (Ø 6-8 mm)",type:"أنبوب توصيل زجاجي",category:"tubes_rods",categoryAr:"الأنابيب والقضبان",imageKey:"stirring_rod",material:"زجاج البوروسيليكات مصقول الفوهات",capacities:["زاوية 90°","زاوية مزدوجة","حرف U صغير"],defaultCapacity:"زاوية 90°",precisionClass:"قطر خارجي موحد 6–8 mm",thermalResistance:"مقاوم لأبخرة الغازات الدافئة",primaryUses:"توصيل أوعية توليد الغازات بأحواض الجمع أو أنابيب الكواشف في تجارب الفيزياء والكيمياء.",careAndSafety:"تُرطب أو تُدهن بالجليسرول عند إدخالها في السدادات المثقوبة باللف اللطيف لتفادي الكسر وإصابة اليد.",defaultUnit:"قطعة",defaultLocation:"درج الأدوات المساعدة — D2",suggestedQuantity:15,keywords:["أنبوب توصيل","أنابيب توصيل","coudés","dégagement"]},{id:"separatory_funnel",nameAr:"حباب الإبانة (قمع الفصل)",designationFr:"Ampoule à décanter piriforme avec robinet",type:"قمع فصل",category:"distillation_separation",categoryAr:"أدوات التقطير والفصل",imageKey:"separatory_funnel",material:"زجاج البوروسيليكات + صنبور PTFE وسدادة مصنفرة",capacities:["125 ml","250 ml","500 ml","1000 ml"],defaultCapacity:"250 ml",precisionClass:"مدرج لتقدير حجم الأطوار السائلة",thermalResistance:"درجة حرارة الغرفة (بدون تسخين)",primaryUses:"فصل السوائل غير الممتزجة (ماء/زيت أو الاستخلاص بالمذيبات العضوية) في دروس الكيمياء العضوية والفيزياء.",careAndSafety:"أثناء الرج يجب تنفيس الضغط بفتح الصنبور للأعلى دورياً؛ تُرفع السدادة العلوية عند التفريغ.",defaultUnit:"قطعة",defaultLocation:"خزانة الفصل والتقطير — الرف E1",suggestedQuantity:4,keywords:["إبانة","ابانه","قمع فصل","قمع الفصل","حباب الإبانة","ampoule à décanter","ampoule a decanter","separatory funnel","decanter"]},{id:"dropping_addition_funnel",nameAr:"قمع إضافة وتنقيط متوازن الضغط",designationFr:"Ampoule de coulée isobare graduée avec robinet PTFE",type:"قمع إضافة",category:"distillation_separation",categoryAr:"أدوات التقطير والفصل",imageKey:"dropping_funnel",material:"زجاج البوروسيليكات بوصلة جانبية لموازنة الضغط",capacities:["100 ml","250 ml","500 ml"],defaultCapacity:"250 ml",precisionClass:"تدريج واضح مع تحكم دقيق بمعدل التقطير",thermalResistance:"وصلات مصنفرة متوافقة مع تركيبات التسخين والتقطير",primaryUses:"إضافة الكواشف السائلة بالتنقيط المنتظم إلى حوجلة التفاعل المغلقة دون اختلال الضغط.",careAndSafety:"تُشحّم الوصلة السفلية قليلاً وتُفحص حنفية PTFE من التسريب قبل سكب المحاليل الحمضية أو المذيبات.",defaultUnit:"قطعة",defaultLocation:"خزانة الفصل والتقطير — الرف E1",suggestedQuantity:3,keywords:["قمع إضافة","قمع تنقيط","تنقيط","متوازن الضغط","ampoule de coulée","isobare","dropping funnel"]},{id:"liebig_condenser",nameAr:"مكثف ليبيق للتقطير (مبرد)",designationFr:"Réfrigérant droit de Liebig à rodage normalisé",type:"مكثف تقطير",category:"distillation_separation",categoryAr:"أدوات التقطير والفصل",imageKey:"liebig_condenser",material:"زجاج البوروسيليكات مزدوج الغلاف",capacities:["250 mm","300 mm","400 mm"],defaultCapacity:"250 mm",precisionClass:"وصلات مصنفرة قياسية (19/26 أو 29/32)",thermalResistance:"مقاوم لتدفق الأبخرة الساخنة والماء البارد",primaryUses:"تكثيف الأبخرة أثناء التقطير البسيط والتقطير المائي للزيوت العطرية وتجارب الارتداد.",careAndSafety:"يدخل ماء التبريد دائماً من الفوهة السفلى ويخرج من العليا لضمان امتلاء الغلاف؛ تُشحّم الوصلات المصنفرة بانتظام.",defaultUnit:"قطعة",defaultLocation:"خزانة الفصل والتقطير — الرف E2",suggestedQuantity:3,keywords:["مكثف ليبيق","مكثف","مبرد","ليبيق","réfrigérant","refrigerant","liebig"]},{id:"allihn_condenser",nameAr:"مكثف كروي للارتداد (أليهن)",designationFr:"Réfrigérant à boules d’Allihn à rodage normalisé",type:"مكثف كروي",category:"distillation_separation",categoryAr:"أدوات التقطير والفصل",imageKey:"allihn_condenser",material:"زجاج البوروسيليكات مزدوج الغلاف بأنبوب داخلي ذي انتفاخات",capacities:["300 mm","400 mm"],defaultCapacity:"300 mm",precisionClass:"كفاءة تكثيف عالية للتسخين بالارتداد",thermalResistance:"مصمم لتركيبات الارتداد الطويلة في الكيمياء العضوية",primaryUses:"تفاعلات الأسترة، التحلل المائي، والتصنيع العضوي تحت التسخين بالارتداد (Reflux) دون فقدان المذيب.",careAndSafety:"يُركب عمودياً دائماً فوق الحوجلة ويدخل الماء من الأسفل ويخرج من الأعلى.",defaultUnit:"قطعة",defaultLocation:"خزانة الفصل والتقطير — الرف E2",suggestedQuantity:3,keywords:["مكثف كروي","أليهن","allihn","à boules"]},{id:"vigreux_column",nameAr:"عمود التقطير المجزأ (فيغرو)",designationFr:"Colonne à distiller de Vigreux à pointes rodage normalisé",type:"عمود فيغرو",category:"distillation_separation",categoryAr:"أدوات التقطير والفصل",imageKey:"vigreux_column",material:"زجاج البوروسيليكات ذو نتوءات داخلية عاكسة للبخار",capacities:["200 mm","300 mm","400 mm"],defaultCapacity:"300 mm",precisionClass:"فصل حراري متعدد المراحل (وصلة 29/32)",thermalResistance:"يتحمل الأبخرة العضوية الساخنة والصدمات الحرارية المعتدلة",primaryUses:"فصل مزيج سوائل ممتزجة متقاربة في درجة الغليان (مثل فصل الإيثانول والماء أو الإيستر) بالتقطير المجزأ.",careAndSafety:"يُثبّت عمودياً بإحكام وتُلف أحياناً بطبقة عازلة للحرارة دون الضغط على النتوءات الزجاجية.",defaultUnit:"قطعة",defaultLocation:"خزانة الفصل والتقطير — الرف E2",suggestedQuantity:2,keywords:["فيغرو","عمود تقطير","تقطير مجزأ","vigreux","colonne"]},{id:"soxhlet_extractor",nameAr:"جهاز سوكسليه للاستخلاص المستمر",designationFr:"Extracteur de Soxhlet en verre borosilicaté avec siphon",type:"جهاز سوكسليه",category:"distillation_separation",categoryAr:"أدوات التقطير والفصل",imageKey:"soxhlet_extractor",material:"زجاج البوروسيليكات 3.3 بوصلات مصنفرة معيارية",capacities:["100 ml","250 ml","500 ml"],defaultCapacity:"250 ml",precisionClass:"نظام سيفون آلي لتدوير المذيب العضوي",thermalResistance:"يعمل مع حاضنة تسخين ومكثف علوي بشكل مستمر",primaryUses:"استخلاص الزيوت الأساسية والليبيدات والمركبات الطبيعية من العينات النباتية الصلبة بمذيب متجدد.",careAndSafety:"توضع العينة داخل خرطوشة سليلوز أسفل مخرج السيفون، وتُجرى العملية داخل خزانة التهوية.",defaultUnit:"قطعة",defaultLocation:"خزانة الفصل والتقطير — الرف E2",suggestedQuantity:2,keywords:["سوكسليه","استخلاص","soxhlet","extracteur"]},{id:"distillation_flask_side_arm",nameAr:"حوجلة تقطير بذراع جانبي",designationFr:"Ballon à distiller à tubulure latérale (Pyrex)",type:"حوجلة تقطير",category:"distillation_separation",categoryAr:"أدوات التقطير والفصل",imageKey:"round_flask",material:"زجاج البوروسيليكات 3.3 بذراع جانبي مائل",capacities:["250 ml","500 ml"],defaultCapacity:"250 ml",precisionClass:"زاوية ذراع جانبي قياسية 75° للتقطير البسيط",thermalResistance:"مناسب للتسخين المباشر وحاضنة التسخين حتى 500°C",primaryUses:"تركيب جهاز التقطير البسيط لفصل المياه المالحة أو استخلاص المقطر مع تثبيت محرار في العنق.",careAndSafety:"تُثبّت بماسك على الحامل وتوصل بالمكثف عبر الذراع الجانبي مع استعمال حبات الخفان.",defaultUnit:"قطعة",defaultLocation:"خزانة الفصل والتقطير — الرف E2",suggestedQuantity:3,keywords:["حوجلة تقطير","حوجلة تقطير بذراع جانبي","ballon à distiller"]},{id:"filter_funnel",nameAr:"قمع ترشيح زجاجي",designationFr:"Entonnoir analytique en verre tige courte/longue",type:"قمع",category:"distillation_separation",categoryAr:"أدوات التقطير والفصل",imageKey:"filter_funnel",material:"زجاج البوروسيليكات زاوية 60°",capacities:["Ø 60 mm","Ø 75 mm","Ø 100 mm"],defaultCapacity:"Ø 75 mm",precisionClass:"زاوية مخروطية قياسية 60° لورق الترشيح",thermalResistance:"يتحمل المحاليل الدافئة والأحماض",primaryUses:"فصل الرواسب الصلبة عن المحاليل باستخدام ورق الترشيح، ونقل السوائل والمساحيق إلى الدورق العياري.",careAndSafety:"يُغسل مباشرة بعد ترشيح الرواسب ويوضع على حامل الأقماع عند التشغيل.",defaultUnit:"قطعة",defaultLocation:"خزانة الفصل والتقطير — الرف E1",suggestedQuantity:8,keywords:["قمع ترشيح","قمع زجاجي","قمع","entonnoir","funnel"]},{id:"buchner_funnel_porcelain",nameAr:"قمع بوخنر خزفي للترشيح بالشفط",designationFr:"Entonnoir Büchner en porcelaine perforée",type:"قمع بوخنر",category:"distillation_separation",categoryAr:"أدوات التقطير والفصل",imageKey:"buchner_funnel",material:"خزف مخبري مزجج بصفيحة مثقبة",capacities:["Ø 70 mm","Ø 90 mm","Ø 110 mm"],defaultCapacity:"Ø 90 mm",precisionClass:"ترشيح سريع تحت ضغط مخفض",thermalResistance:"يتحمل السوائل الدافئة والمحاليل الحمضية المخففة",primaryUses:"فصل وتجفيف البلورات والرواسب الصلبة بسرعة عالية عند تركيبه فوق حوجلة الشفط ومضخة التفريغ.",careAndSafety:"يوضع قرص ورق الترشيح مطابقاً لقطر الصفيحة المثقبة ومبللاً بالمذيب قبل تشغيل مضخة الشفط.",defaultUnit:"قطعة",defaultLocation:"خزانة الفصل والتقطير — الرف E1",suggestedQuantity:4,keywords:["بوخنر","قمع بوخنر","büchner","buchner"]},{id:"buchner_vacuum_flask",nameAr:"حوجلة الترشيح بالشفط (تحت الفراغ)",designationFr:"Fiole à vide / Erlenmeyer à tubulure latérale",type:"حوجلة ترشيح بالشفط",category:"distillation_separation",categoryAr:"أدوات التقطير والفصل",imageKey:"buchner_vacuum_flask",material:"زجاج بوروسيليكات سميك الجدار مقاوم للضغط المنخفض",capacities:["250 ml","500 ml","1000 ml"],defaultCapacity:"500 ml",precisionClass:"سمك جدار مقوى لتفادي الانفجار الداخلي",thermalResistance:"غير مخصصة للتسخين المباشر باللهب",primaryUses:"استقبال الرشاحة أثناء الترشيح بالشفط مع قمع بوخنر وتوصيلها بمضخة الماء أو مضخة التفريغ.",careAndSafety:"تُثبّت بحامل معدني لتجنب انقلابها بسبب ثقل خرطوم التفريغ وتُفحص من الشقوق قبل الشفط.",defaultUnit:"قطعة",defaultLocation:"خزانة الفصل والتقطير — الرف E1",suggestedQuantity:4,keywords:["ترشيح بالشفط","تحت الفراغ","fiole à vide","fiole a vide"]},{id:"woulfe_bottle",nameAr:"قارورة وولف بفتحتين (توليد الغازات)",designationFr:"Flacon de Woulfe à 2 ou 3 tubulures en verre",type:"قارورة وولف",category:"distillation_separation",categoryAr:"أدوات التقطير والفصل",imageKey:"woulfe_bottle",material:"زجاج سميك مقاوم للضغط المنخفض",capacities:["250 ml","500 ml"],defaultCapacity:"500 ml",precisionClass:"فتحات قياسية للسدادات المثقوبة",thermalResistance:"استخدام في درجة حرارة الغرفة أو تسخين لطيف",primaryUses:"توليد وغسل الغازات المخبرية (ثنائي أكسيد الكربون، ثنائي الهيدروجين) وتجارب الفصل.",careAndSafety:"فحص الشقوق الدقيقة قبل كل تجربة توليد غاز والتأكد من إحكام السدادات والأنابيب الموصولة.",defaultUnit:"قطعة",defaultLocation:"خزانة الفصل والتقطير — الرف E3",suggestedQuantity:3,keywords:["وولف","woulfe","wolf","tubulures"]},{id:"drechsel_gas_wash_bottle",nameAr:"قارورة غسل الغازات (دريشل)",designationFr:"Flacon laveur de gaz de Drechsel en verre",type:"قارورة غسل غازات",category:"distillation_separation",categoryAr:"أدوات التقطير والفصل",imageKey:"woulfe_bottle",material:"زجاج البوروسيليكات برأس غطاس داخلي مصنفر",capacities:["250 ml","500 ml"],defaultCapacity:"250 ml",precisionClass:"رأس غسيل غاز بوصلة مصنفرة محكمة",thermalResistance:"استخدام مخبري في درجة حرارة الغرفة",primaryUses:"تجفيف الغازات عبر حمض الكبريتيك أو تنقيتها والكشف عنها بتمريرها داخل محلول كاشف.",careAndSafety:"يُراعى اتجاه الدخول من الأنبوب الغطاس الطويل والخروج من القصير لتفادي اندفاع السائل.",defaultUnit:"قطعة",defaultLocation:"خزانة الفصل والتقطير — الرف E3",suggestedQuantity:3,keywords:["دريشل","غسل الغازات","drechsel","laveur de gaz"]},{id:"kipp_gas_generator",nameAr:"جهاز كيب لتوليد الغازات",designationFr:"Appareil de Kipp en verre borosilicaté",type:"جهاز كيب",category:"distillation_separation",categoryAr:"أدوات التقطير والفصل",imageKey:"kipp_apparatus",material:"زجاج البوروسيليكات السميك ثلاثي الكرات مع صنبور تحكم",capacities:["500 ml","1000 ml"],defaultCapacity:"500 ml",precisionClass:"تنظيم تلقائي لتوليد الغاز عند الطلب",thermalResistance:"مقاوم للأحماض المخففة في درجة الحرارة الاعتيادية",primaryUses:"تحضير تيار مستمر وقابل للإيقاف من غازات CO₂ أو H₂ أو H₂S بتفاعل صلب مع حمض.",careAndSafety:"تُشحّم الوصلات المصنفرة جيداً وتُفحص السدادات، ولا يُترك الجهاز مملوءاً بالأحماض بعد الحصة.",defaultUnit:"قطعة",defaultLocation:"خزانة الفصل والتقطير — الرف E3",suggestedQuantity:2,keywords:["كيب","جهاز كيب","kipp"]},{id:"petri_dish",nameAr:"علب بيتري زجاجية",designationFr:"Boîte de Petri en verre borosilicaté Ø 90 mm",type:"علب بيتري",category:"biology_containers",categoryAr:"البيولوجيا والقطارات",imageKey:"petri_dish",material:"زجاج البوروسيليكات القابل للتعقيم بالفرن/الأوتوكلاف",capacities:["Ø 80×15 mm","Ø 90×15 mm","Ø 100×20 mm"],defaultCapacity:"Ø 90×15 mm",precisionClass:"سطح مستوٍ شفاف للملاحظة المجهرية",thermalResistance:"تتحمل التعقيم الحراري الجاف حتى 180°C والبخاري 121°C",primaryUses:"زرع المستعمرات البكتيرية والفطرية، إنبات البذور، وعرض العينات البيولوجية والمعدنية.",careAndSafety:"تُعقم قبل وبعد التجارب الميكروبيولوجية؛ تُحفظ أزواج القاعدة والغطاء معاً لتفادي الخدوش.",defaultUnit:"قطعة",defaultLocation:"خزانة علوم الطبيعة والحياة — الرف F1",suggestedQuantity:12,keywords:["علبة بيتري","علب بيتري","بيتري","بيتر","petri"]},{id:"microscope_slides_covers",nameAr:"شرائح مجهرية وغطاء شرائح زجاجية",designationFr:"Lames porte-objet et lamelles couvre-objet en verre",type:"شرائح مجهرية",category:"biology_containers",categoryAr:"البيولوجيا والقطارات",imageKey:"microscope_slides",material:"زجاج بصري أبيض نقي مصقول الحواف",capacities:["علبة 50 قطعة (76×26 mm)","علبة 100 قطعة"],defaultCapacity:"علبة 50 قطعة",precisionClass:"سمك منتظم 1.0–1.2 mm للشرائح و0.15 mm للساترات",thermalResistance:"استخدام في درجة حرارة المخبر مع تثبيت خفيف باللهب",primaryUses:"تحضير المقاطع النسيجية النباتية والحيوانية، فحص الخلايا والبكتيريا والبلورات تحت المجهر الضوئي.",careAndSafety:"تُمسك من الحواف لتجنب بصمات الأصابع؛ تُغمر الشرائح المستعملة في مطهر مناسب قبل التنظيف أو الإتلاف.",defaultUnit:"علبة",defaultLocation:"خزانة علوم الطبيعة والحياة — الرف F1",suggestedQuantity:10,keywords:["شرائح","شريحة","لآمل","مجهرية","lames","lamelles","slides"]},{id:"watch_glass",nameAr:"زجاجة ساعة",designationFr:"Verre de montre concave Ø 80 mm",type:"زجاجة ساعة",category:"biology_containers",categoryAr:"البيولوجيا والقطارات",imageKey:"watch_glass",material:"زجاج مصقول الحواف عالي النقاء",capacities:["Ø 60 mm","Ø 80 mm","Ø 100 mm"],defaultCapacity:"Ø 80 mm",precisionClass:"تقعّر منتظم لوزن وتبخير العينات",thermalResistance:"مقاومة للتسخين غير المباشر على حمام مائي",primaryUses:"وزن المواد الكيميائية الصلبة على الميزان الإلكتروني، تغطية البيشر، وتبخير قطرات المحاليل لملاحظة البلورات.",careAndSafety:"لا توضع مباشرة فوق اللهب المكشوف؛ تُمسح بورق ناعم خالٍ من الوبر قبل الوزن.",defaultUnit:"قطعة",defaultLocation:"درج أدوات الوزن والملاحظة — F2",suggestedQuantity:10,keywords:["زجاجة ساعة","زجاج ساعة","verre de montre","watch glass"]},{id:"dropper_bottle",nameAr:"قارورة تقطير كاشف (عادي / عسلي)",designationFr:"Flacon compte-gouttes en verre avec pipette intégrée",type:"قارورة تقطير",category:"biology_containers",categoryAr:"البيولوجيا والقطارات",imageKey:"dropper_bottle",material:"زجاج شفاف أو زجاج عسلي واقٍ من الأشعة فوق البنفسجية",capacities:["30 ml","60 ml","125 ml"],defaultCapacity:"125 ml",precisionClass:"رأس قطارة قياسي معاير",thermalResistance:"حفظ في درجة حرارة الغرفة بعيداً عن أشعة الشمس",primaryUses:"تخزين وصرف الكواشف الملونة والمشعرات (أزرق البروموثيمول، الفينولفتالين، ماء اليود، نترات الفضة بالزجاج العسلي).",careAndSafety:"يُلصق اسم الكاشف ورمز الخطر GHS على القارورة؛ تُغسل القطارة المطاطية وتُبدل عند تلفها.",defaultUnit:"قطعة",defaultLocation:"رفوف الكواشف الجاهزة — الرف F3",suggestedQuantity:12,keywords:["قطارة","قارورة تقطير","compte gouttes","compte-gouttes","dropper"]},{id:"reagent_bottle_clear",nameAr:"قارورة حفظ الكواشف بسدادة مصنفرة (شفافة)",designationFr:"Flacon de réactif en verre clair à bouchon rodé",type:"قارورة كواشف",category:"storage_general",categoryAr:"الحفظ والزجاجيات العامة",imageKey:"reagent_bottle_clear",material:"زجاج البوروسيليكات الشفاف بسدادة مصنفرة قياسية",capacities:["125 ml","250 ml","500 ml","1000 ml"],defaultCapacity:"500 ml",precisionClass:"عنق قياسي محكم الإغلاق لمنع التبخر",thermalResistance:"مخصصة للحفظ البارد وفي درجة حرارة الغرفة",primaryUses:"حفظ المحاليل المحضرة والأحماض والقواعد والكواشف المائية غير الحساسة للضوء.",careAndSafety:"يُلصق ملصق اسم المحلول وتركيزه وتاريخ التحضير ورمز الخطر GHS؛ لا تُحفظ القلويات المركزة بسدادات زجاجية دون تشحيم.",defaultUnit:"قطعة",defaultLocation:"رفوف الكواشف الجاهزة — الرف F3",suggestedQuantity:10,keywords:["قارورة حفظ","قارورة كواشف","flacon de réactif","bouchon rodé"]},{id:"reagent_bottle_amber",nameAr:"قارورة حفظ الكواشف بسدادة مصنفرة (عسلية معتمة)",designationFr:"Flacon de réactif en verre ambré à bouchon rodé",type:"قارورة كواشف عسلية",category:"storage_general",categoryAr:"الحفظ والزجاجيات العامة",imageKey:"reagent_bottle",material:"زجاج عسلي حاجب للأشعة فوق البنفسجية بسدادة مصنفرة",capacities:["125 ml","250 ml","500 ml","1000 ml"],defaultCapacity:"500 ml",precisionClass:"حماية ضوئية للمحاليل المتفككة بالضوء",thermalResistance:"تُحفظ بعيداً عن مصادر الحرارة وأشعة الشمس",primaryUses:"حفظ المحاليل الحساسة للضوء مثل نترات الفضة، ماء اليود، ماء البروم، وبرمنغنات البوتاسيوم.",careAndSafety:"يُلصق ملصق واضح للتركيز والتاريخ وتوضع داخل خزانة جيدة التهوية وفق التوافق الكيميائي.",defaultUnit:"قطعة",defaultLocation:"رفوف الكواشف الحساسة للضوء — الرف F3",suggestedQuantity:10,keywords:["قارورة حفظ الكواشف عسلية","الكواشف عسلية","قارورة كواشف عسلية","verre ambré","عسلية","معتمة","ambré","ambre"]},{id:"wash_bottle_ldpe",nameAr:"قارورة غسيل ورش بالماء المقطر (بيسيت)",designationFr:"Pissette de lavage graduée en LDPE à bec courbé",type:"قارورة رش",category:"storage_general",categoryAr:"الحفظ والزجاجيات العامة",imageKey:"wash_bottle",material:"بولي إيثيلين منخفض الكثافة (LDPE) مرن ومقاوم للكواشف",capacities:["250 ml","500 ml","1000 ml"],defaultCapacity:"500 ml",precisionClass:"فوهة رش دقيقة لتعديل مستوى الهلال",thermalResistance:"استخدام في درجة حرارة الغرفة فقط (لا يُسخّن)",primaryUses:"شطف الزجاجيات والأقطاب الكهربائية، وإكمال حجم الدورق العياري حتى خط المعيار بدقة.",careAndSafety:"يُوضع ملصق واضح للمحتوى (ماء مقطر، إيثانول، أسيتون) وتُغسل القارورة دورياً لمنع تراكم الأملاح.",defaultUnit:"قطعة",defaultLocation:"خزانة الأدوات العامة — الرف B3",suggestedQuantity:12,keywords:["قارورة غسيل","قارورة رش","بيسيت","pissette","wash bottle"]},{id:"crystallizer_dish",nameAr:"حوض التبلور الزجاجي",designationFr:"Cristallisoir en verre borosilicaté sans/avec bec",type:"حوض تبلور",category:"storage_general",categoryAr:"الحفظ والزجاجيات العامة",imageKey:"crystallizer",material:"زجاج البوروسيليكات 3.3 بجدار أسطواني سميك",capacities:["250 ml (Ø 95 mm)","500 ml (Ø 115 mm)","1000 ml (Ø 140 mm)"],defaultCapacity:"500 ml (Ø 115 mm)",precisionClass:"قاعدة مسطحة واسعة للتبلور والتبريد",thermalResistance:"مناسب للحمامات المائية والجليدية حتى 300°C",primaryUses:"تبلور الأملاح، تحضير الحمامات المائية والثلجية، وتجارب التحليل الكهربائي والكيميائي.",careAndSafety:"يُمنع تسخينه على اللهب المباشر بدون صفيحة موزعة؛ يُحمل بكلتا اليدين عند امتلائه.",defaultUnit:"قطعة",defaultLocation:"خزانة الزجاجيات — الرف B3",suggestedQuantity:6,keywords:["تبلور","حوض تبلور","cristallisoir"]},{id:"glass_water_trough",nameAr:"حوض زجاجي للتجارب (تجميع الغازات / البصريات)",designationFr:"Cuve en verre à parois parallèles",type:"حوض زجاجي",category:"storage_general",categoryAr:"الحفظ والزجاجيات العامة",imageKey:"crystallizer",material:"زجاج نقي سميك متوازي الأوجه",capacities:["سعة 2 L","سعة 4 L"],defaultCapacity:"سعة 2 L",precisionClass:"جدران متوازية عالية الشفافية للملاحظة",thermalResistance:"استخدام بالماء البارد أو الدافئ دون تغير حراري مفاجئ",primaryUses:"تجميع الغازات بالإزاحة المائية، دراسة انكسار الضوء وانتشار الأمواج على سطح الماء.",careAndSafety:"يُحمل من القاعدة بكلتا اليدين ويُفرغ ويجفف فور انتهاء تجارب جمع الغازات.",defaultUnit:"قطعة",defaultLocation:"خزانة الزجاجيات — الرف B4",suggestedQuantity:4,keywords:["حوض زجاجي","cuve en verre"]},{id:"glass_desiccator",nameAr:"مجفف زجاجي بغطاء وصفيحة خزفية",designationFr:"Dessiccateur en verre avec plaque en porcelaine",type:"مجفف زجاجي",category:"storage_general",categoryAr:"الحفظ والزجاجيات العامة",imageKey:"desiccator",material:"زجاج سميك مقوى + صفيحة خزفية مثقبة + هلام السيليكا",capacities:["Ø 150 mm","Ø 200 mm","Ø 250 mm"],defaultCapacity:"Ø 200 mm",precisionClass:"حفظ جاف معزول تماماً عن الرطوبة الجوية",thermalResistance:"يتحمل تبريد الجفنات والزجاجيات الساخنة بعد إخراجها من الفرن",primaryUses:"تبريد الأجسام الموزونة وحفظ المواد الماصة للرطوبة (مثل كلوريد الكالسيوم والهيدروكسيدات) جافة.",careAndSafety:"تُشحّم حافة الغطاء بالفازلين السيليكوني ويُفتح الغطاء بالانزلاق الأفقي لا بالرفع العمودي.",defaultUnit:"قطعة",defaultLocation:"خزانة الحفظ الجاف — الرف B4",suggestedQuantity:2,keywords:["مجفف","مجفف زجاجي","dessiccateur","desiccator"]},{id:"vacuum_bell_jar",nameAr:"ناقوس زجاجي للتجارب تحت الفراغ",designationFr:"Cloche à vide en verre épais avec bouton de préhension",type:"ناقوس زجاجي",category:"storage_general",categoryAr:"الحفظ والزجاجيات العامة",imageKey:"vacuum_bell_jar",material:"زجاج مقوى سميك بحافة سفلية مصنفرة",capacities:["Ø 180×250 mm","Ø 220×300 mm"],defaultCapacity:"Ø 180×250 mm",precisionClass:"مقاومة للضغط الجوي الخارجي عند التفريغ",thermalResistance:"استخدام في درجة حرارة المخبر دون لهب",primaryUses:"تجارب انتشار الصوت في الفراغ، غليان الماء في درجة حرارة الغرفة تحت الضغط المنخفض، وتوازن الضغط.",careAndSafety:"تُشحّم الحافة السفلية جيداً على صفيحة التفريغ ويُستخدم شبكة حماية عند التجارب تحت الفراغ العالي.",defaultUnit:"قطعة",defaultLocation:"خزانة الحفظ الجاف — الرف B4",suggestedQuantity:2,keywords:["ناقوس","تحت الفراغ","cloche à vide","bell jar"]},{id:"porcelain_mortar_pestle",nameAr:"هاون ومدقة خزفية للسحق",designationFr:"Mortier et pilon en porcelaine non vernissée intérieurement",type:"هاون ومدقة",category:"storage_general",categoryAr:"الحفظ والزجاجيات العامة",imageKey:"mortar_pestle",material:"خزف مخبري ثقيل خشن السطح الداخلي",capacities:["Ø 90 mm","Ø 120 mm","Ø 150 mm"],defaultCapacity:"Ø 120 mm",precisionClass:"تصميم متين لفوهة الصب وسحق البلورات",thermalResistance:"يتحمل الغسل بالماء الساخن والتجفيف في الفرن",primaryUses:"سحق الأملاح والمركبات الصلبة لتحويلها إلى مسحوق ناعم يسهل ذوبانه، واستخلاص الأصبغة النباتية.",careAndSafety:"يُمنع منعاً باتاً سحق المواد المؤكسدة مع المختزلة معاً في الهاون لتفادي الانفجار.",defaultUnit:"قطعة",defaultLocation:"خزانة التحضير — الرف A4",suggestedQuantity:6,keywords:["هاون","مدقة","mortier","pilon","mortar"]},{id:"footed_glass",nameAr:"كأس زجاجي بقاعدة غير مدرج",designationFr:"Verre à pied non gradué en verre de laboratoire",type:"كأس بقاعدة",category:"storage_general",categoryAr:"الحفظ والزجاجيات العامة",imageKey:"footed_glass",material:"زجاج مخبري شفاف بقاعدة دائرية ثابتة",capacities:["250 ml","300 ml","500 ml"],defaultCapacity:"250 ml",precisionClass:"وعاء كيفي مستقر بقاعدة واسعة لمنع الانقلاب",thermalResistance:"غير مخصص للتسخين المباشر باللهب (استخدام بارد أو دافئ)",primaryUses:"إجراء الترسيب الكيفي، مراقبة تغير ألوان الكواشف، غسل الماصات، وعرض العينات السائلة أثناء الدرس.",careAndSafety:"يُحمل من القاعدة أو الجدار الجانبي ويُغسل بالماء المقطر بعد التفريغ مباشرة.",defaultUnit:"قطعة",defaultLocation:"خزانة الزجاجيات — الرف A1",suggestedQuantity:8,keywords:["كأس غير مرقم","كأس بقاعدة","verre à pied","verre a pied","footed glass"]},{id:"hollow_glass_tube",nameAr:"قضبان وأنابيب زجاجية مفرغة للسحب والثني",designationFr:"Baguette et tube en verre creux Ø 6-8 mm",type:"أنبوب زجاجي مفرغ",category:"tubes_rods",categoryAr:"الأنابيب والقضبان",imageKey:"stirring_rod",material:"زجاج البوروسيليكات المفرغ القابل للتليين باللهب",capacities:["Ø 6 mm (كغ)","Ø 8 mm (كغ)"],defaultCapacity:"Ø 6 mm (كغ)",precisionClass:"قطر موحد ملائم لثقوب السدادات المطاطية",thermalResistance:"يتلين عند 700°C–820°C للتشكيل والقص المخبري",primaryUses:"تحضير أنابيب توصيل الغازات المثنية حسب طول التركيبة التجريبية، وتصنيع الماصات الشعرية.",careAndSafety:"يجب صهر الحواف الحادة بعد القص بالنار، وترطيب الطرف بالجليسرول عند إدخاله في السدادات.",defaultUnit:"كغ",defaultLocation:"درج الأدوات المساعدة — D2",suggestedQuantity:2,keywords:["قضبان زجاجية مفرغة","أنبوب زجاجي مفرغ","verre creux","baguette verre creux"]},{id:"gas_collecting_jar",nameAr:"مخبار جمع الغازات بغطاء زجاجي مصنفر",designationFr:"Éprouvette / Flacon à gaz avec plaque de fermeture",type:"مخبار جمع غازات",category:"volumetric_measuring",categoryAr:"أدوات القياس والحجوم",imageKey:"graduated_cylinder",material:"زجاج سميك بحافة مصنفرة لإحكام الإغلاق بالغطاء المسطح",capacities:["250 ml","500 ml"],defaultCapacity:"250 ml",precisionClass:"حافة مستوية مصنفرة لاحتجاز الغازات",thermalResistance:"يتحمل احتراق المغنيسيوم أو الكبريت داخل الغاز عند تبطين القاع بالماء أو الرمل",primaryUses:"جمع غازات الأكسجين وثنائي الهيدروجين وثنائي أكسيد الكربون بالإزاحة المائية أو الهوائية.",careAndSafety:"تُدهن الحافة بقليل من الفازلين عند الحفظ وتوضع طبقة ماء/رمل عند تجارب الاحتراق الداخلي.",defaultUnit:"قطعة",defaultLocation:"خزانة القياسات — الرف B3",suggestedQuantity:6,keywords:["جمع الغازات","مخبار غازات","éprouvette à gaz","gas jar"]},{id:"pipette_bulb_propipette",nameAr:"إجاصة سحب ثلاثية الصمامات للماصات",designationFr:"Propipette / Poire à pipeter de sécurité à 3 valves",type:"إجاصة سحب",category:"titration_pipetting",categoryAr:"أدوات المعايرة والسحب",imageKey:"dropper_bottle",material:"مطاط طبيعي/سيليكون مقاوم للأبخرة الكيميائية",capacities:["قياسي (للماصات 1–25 ml)","دقيق بأسنان دفع"],defaultCapacity:"قياسي (للماصات 1–25 ml)",precisionClass:"تحكم بثلاث صمامات (A تفريغ / S سحب / E تفليت)",thermalResistance:"حفظ بعيداً عن الحرارة وأشعة الشمس المباشرة",primaryUses:"سحب المحاليل الحمضية والقاعدية والكواشف السامة بالماصات العيارية والمدرجة بأمان تام دون فم.",careAndSafety:"يُمنع دخول السائل داخل الإجاصة؛ تُشطف بالماء وتُجفف وتُفحص مرونة الصمامات دورياً.",defaultUnit:"قطعة",defaultLocation:"درج الماصات الأفقي — الرف C2",suggestedQuantity:10,keywords:["إجاصة سحب","propipette","poire à pipeter"]},{id:"glassware_cleaning_brush",nameAr:"فرشاة تنظيف الزجاجيات والأنابيب والمخابير",designationFr:"Goupillon / Brosse de nettoyage pour verrerie de laboratoire",type:"فرشاة تنظيف",category:"storage_general",categoryAr:"الحفظ والزجاجيات العامة",imageKey:"test_tube",material:"شعيرات نايلون ناعمة لا تخدش البوروسيليكات + سلك مجلفن",capacities:["أنابيب 16-20 mm","مخابير 250 ml","دوارق 500 ml"],defaultCapacity:"مخابير 250 ml",precisionClass:"رأس شعيرات واقٍ لمنع خدش قعر الزجاجية",thermalResistance:"استخدام مع الماء الدافئ ومحاليل التنظيف المخبرية",primaryUses:"تنظيف أنابيب الاختبار والمخابير المدرجة والدوارق الضيقة العنق بعد انتهاء الحصص التطبيقية.",careAndSafety:"تُشطف الفرشاة جيداً بالماء المقطر بعد إزالة الأحماض وتُعلق لتجف لمنع صدأ السلك.",defaultUnit:"قطعة",defaultLocation:"حوض الغسيل وخزانة التحضير — A4",suggestedQuantity:10,keywords:["فرشاة تنظيف","فرشاة","brosse","goupillon"]}];function k(e){return e?e.toLowerCase().replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/[éèêë]/g,"e").replace(/[àâ]/g,"a").replace(/[ûùü]/g,"u").replace(/[îï]/g,"i").replace(/[ôö]/g,"o").replace(/ç/g,"c").replace(/\([^)]*\)/g," ").replace(/\b\d+(?:[.,×x*]\d+)*\s*(?:ml|l|cl|cc|mm|cm|مل|لتر|سل|مم)\b/gi," ").replace(/[^a-z0-9\u0600-\u06ff]+/g," ").replace(/\s+/g," ").trim():""}const at=new Set(["من","في","على","مع","او","و","زجاج","زجاجي","زجاجيه","مخبري","مخبريه","سعه","للتحضير","en","verre","de","du","la","le","les","a","au","avec","pour","borosilicate","pyrex","classe","laboratoire"]);function I(e){const s=k(e);return s?s.split(/\s+/).map(t=>t.startsWith("ال")&&t.length>4?t.slice(2):t).filter(t=>t.length>=2&&!at.has(t)):[]}function rt(e){return e?/سحاحه|burette/.test(e)?"mohr_burette":/ماصه عياريه|pipette jaugee/.test(e)?"volumetric_pipette":/ماصه|pipette/.test(e)?"graduated_pipette":/حوجله عياريه|دورق عياري|fiole jaugee/.test(e)?"volumetric_flask":/ارلنماير|مخروطيه|erlenmeyer/.test(e)?"erlenmeyer":/بوخنر|buchner/.test(e)?/شفط|فراغ|fiole a vide/.test(e)?"buchner_vacuum_flask":"buchner_funnel":/ابانه|فصل|decanter/.test(e)?"separatory_funnel":/تنقيط|اضافه|coulee|isobare/.test(e)?"dropping_funnel":/قمع|entonnoir|funnel/.test(e)?"filter_funnel":/الييهن|اليهن|allihn|كروي/.test(e)?"allihn_condenser":/مكثف|مبرد|ليبيق|refrigerant|liebig/.test(e)?"liebig_condenser":/مخبار|eprouvette/.test(e)?"graduated_cylinder":/ذراع جانبي|degagement lateral/.test(e)?"side_arm_test_tube":/حرف u|تحليل كهربائي|tube en u/.test(e)?"u_tube_electrolysis":/انبوب|انابيب|tube/.test(e)?"test_tube":/حوجله|كرويه|ballon/.test(e)?"round_flask":/بيشر|becher|beaker/.test(e)?"beaker":/مجفف|dessiccateur|desiccator/.test(e)?"desiccator":/بيتري|بيتر|petri/.test(e)?"petri_dish":/شرائح|شريحه|lames|lamelles/.test(e)?"microscope_slides":/زجاجه ساعه|verre de montre/.test(e)?"watch_glass":/قطاره|compte gouttes/.test(e)?"dropper_bottle":/محرار|حراره|thermometre|thermometer/.test(e)?"lab_thermometer":/هاون|مدقه|mortier|pilon/.test(e)?"mortar_pestle":/مصباح كحولي|lampe a alcool/.test(e)?"alcohol_lamp":/تبلور|حوض|cristallisoir/.test(e)?"crystallizer":/قاروره غسيل|بيسيت|pissette/.test(e)?"wash_bottle":/عسليه|ambre/.test(e)?"reagent_bottle":/قاروره|كواشف|flacon/.test(e)?"reagent_bottle_clear":null:null}function it(e,s){let t=0;const r=k(s),o=s.toLowerCase(),p=k(e.nameAr),g=k(e.type),y=k(e.designationFr);p&&(o.includes(e.nameAr.toLowerCase())||r.includes(p))&&(t=Math.max(t,p.length*2+45)),y&&(o.includes(e.designationFr.toLowerCase())||r.includes(y))&&(t=Math.max(t,y.length*2+40)),g&&(o.includes(e.type.toLowerCase())||r.includes(g))&&(t=Math.max(t,g.length*2+25));for(const f of e.keywords){const i=f.toLowerCase(),d=k(f);(i&&o.includes(i)||d&&r.includes(d))&&(t=Math.max(t,(d||i).length*2+15))}const u=I(s);if(u.length>0){const f=new Set([...I(e.nameAr),...I(e.designationFr),...I(e.type)]),i=u.filter(d=>f.has(d)).length;if(i>=2||i===1&&u.length===1){const d=i*22+Math.round(i/u.length*35);t=Math.max(t,d)}}return t}function _e(e,s,t,r){const o=`${s||""} ${t||""} ${r||""}`.toLowerCase().trim();if(!o)return e[0];let p=null,g=0;for(const u of e){const f=it(u,o);f>g&&(g=f,p=u)}if(p&&g>0)return p;const y=rt(k(o));if(y){const u=e.find(f=>f.imageKey===y);if(u)return u}return e[0]}const ot=""+new URL("single_beaker_1795512915437-wyBxppM8.jpg",import.meta.url).href,st=""+new URL("single_erlenmeyer_1795512914663-CqLvHBKC.jpg",import.meta.url).href,lt=""+new URL("single_graduated_cylinder_1795512916535-Cjoh2nw-.jpg",import.meta.url).href,nt=""+new URL("single_volumetric_flask_1795512915628-BSgg3fOu.jpg",import.meta.url).href,ct=""+new URL("single_mohr_burette_1795512918162-D7yedVuD.jpg",import.meta.url).href,dt=""+new URL("single_volumetric_pipette_1795512917186-C-rT93e0.jpg",import.meta.url).href,mt=""+new URL("single_graduated_pipette_1795512917639-xGk_2GbL.jpg",import.meta.url).href,gt=""+new URL("single_test_tube_1795512917508-CNBUemLM.jpg",import.meta.url).href,pt=""+new URL("single_round_flask_1795512918226-CpkdXl7A.jpg",import.meta.url).href,ut=""+new URL("single_stirring_rod_1795512918612-9lyN0nPF.jpg",import.meta.url).href,ft=""+new URL("single_separatory_funnel_1795512918672-BHXx2Kf2.jpg",import.meta.url).href,yt=""+new URL("single_liebig_condenser_1795512919260-C9LWRj-p.jpg",import.meta.url).href,bt=""+new URL("single_filter_funnel_1795512920099-D9ZEkGL2.jpg",import.meta.url).href,ht=""+new URL("single_woulfe_bottle_1795513043152-DkKK5SDM.jpg",import.meta.url).href,_t=""+new URL("single_petri_dish_1795513042757-BlEoMu_B.jpg",import.meta.url).href,wt=""+new URL("single_watch_glass_1795513026995-CoFL8W58.jpg",import.meta.url).href,vt=""+new URL("single_dropper_bottle_1795512967907-CnhUfUjj.jpg",import.meta.url).href,xt=""+new URL("single_porcelain_crucible_1795513043279-DfvUNy1a.jpg",import.meta.url).href,At=""+new URL("single_desiccator_1795514960766-DVv4fh7n.jpg",import.meta.url).href,kt=""+new URL("single_alcohol_lamp_1795514961855-BPRuMfkE.jpg",import.meta.url).href,Ct=""+new URL("single_mortar_pestle_1795514961194-NUD8UzZY.jpg",import.meta.url).href,$t=""+new URL("single_crystallizer_1795514963145-B3-55ssl.jpg",import.meta.url).href,St=""+new URL("single_buchner_funnel_1795514963001-wMdbtXyG.jpg",import.meta.url).href,Ft=""+new URL("single_reagent_bottle_1795514964089-K37FxTJg.jpg",import.meta.url).href,Ut=""+new URL("single_lab_thermometer_1795514962857-BNwHBcFo.jpg",import.meta.url).href,Lt=""+new URL("single_kipp_apparatus_1795514964548-CfgpTJzr.jpg",import.meta.url).href,Rt=""+new URL("single_microscope_slides_1795514964018-B78Zre_K.jpg",import.meta.url).href,Bt=""+new URL("single_evaporating_dish_1795514964378-BndI3G-D.jpg",import.meta.url).href,jt=""+new URL("single_wash_bottle_1795971923357-CaXsLxHJ.jpg",import.meta.url).href,Tt=""+new URL("single_soxhlet_extractor_1795971924027-BYXpq1YK.jpg",import.meta.url).href,Kt=""+new URL("single_vigreux_column_1795971924161--x9-NdOp.jpg",import.meta.url).href,Pt=""+new URL("single_u_tube_electrolysis_1795971924638-BOAY1Apq.jpg",import.meta.url).href,Mt=""+new URL("single_gas_syringe_1795971925418-Ch5jYFcV.jpg",import.meta.url).href,Qt=""+new URL("single_dropping_funnel_1795971925838-DV7yZh40.jpg",import.meta.url).href,It=""+new URL("single_reagent_bottle_clear_1795988505569-B9SxuLHc.jpg",import.meta.url).href,Et=""+new URL("single_buchner_vacuum_flask_1795988505840-CLdO_FPc.jpg",import.meta.url).href,Gt=""+new URL("single_allihn_condenser_1795988506716-v3ZUxz9c.jpg",import.meta.url).href,Dt=""+new URL("single_vacuum_bell_jar_1795988507361-BkUFCx6c.jpg",import.meta.url).href,Nt=""+new URL("single_side_arm_test_tube_1795988507676-B4xPhh5L.jpg",import.meta.url).href,zt=""+new URL("single_footed_glass_1795988508473-CLSGeSCn.jpg",import.meta.url).href,l={beaker:ot,erlenmeyer:st,graduated_cylinder:lt,volumetric_flask:nt,mohr_burette:ct,volumetric_pipette:dt,graduated_pipette:mt,test_tube:gt,round_flask:pt,stirring_rod:ut,separatory_funnel:ft,liebig_condenser:yt,filter_funnel:bt,woulfe_bottle:ht,petri_dish:_t,watch_glass:wt,dropper_bottle:vt,porcelain_crucible:xt,desiccator:At,alcohol_lamp:kt,mortar_pestle:Ct,crystallizer:$t,buchner_funnel:St,reagent_bottle:Ft,lab_thermometer:Ut,kipp_apparatus:Lt,microscope_slides:Rt,evaporating_dish:Bt,wash_bottle:jt,soxhlet_extractor:Tt,vigreux_column:Kt,u_tube_electrolysis:Pt,gas_syringe:Mt,dropping_funnel:Qt,reagent_bottle_clear:It,buchner_vacuum_flask:Et,allihn_condenser:Gt,vacuum_bell_jar:Dt,side_arm_test_tube:Nt,footed_glass:zt},Ot=[{key:"beaker",labelAr:"بيشر مدرج بيريكس",labelFr:"Bécher gradué",category:"heating_mixing",image:l.beaker},{key:"erlenmeyer",labelAr:"حوجلة مخروطية (إرلنماير)",labelFr:"Fiole Erlenmeyer",category:"heating_mixing",image:l.erlenmeyer},{key:"round_flask",labelAr:"حوجلة كروية القاع / التقطير",labelFr:"Ballon à fond rond",category:"heating_mixing",image:l.round_flask},{key:"alcohol_lamp",labelAr:"مصباح كحولي زجاجي",labelFr:"Lampe à alcool",category:"heating_mixing",image:l.alcohol_lamp},{key:"evaporating_dish",labelAr:"جفنة تبخير خزفية",labelFr:"Capsule d’évaporation",category:"heating_mixing",image:l.evaporating_dish},{key:"porcelain_crucible",labelAr:"جفنة / بوتقة خزفية بغطاء",labelFr:"Creuset en porcelaine",category:"heating_mixing",image:l.porcelain_crucible},{key:"graduated_cylinder",labelAr:"مخبار مدرج بقاعدة سداسية",labelFr:"Éprouvette graduée",category:"volumetric_measuring",image:l.graduated_cylinder},{key:"volumetric_flask",labelAr:"حوجلة عيارية بسدادة",labelFr:"Fiole jaugée",category:"volumetric_measuring",image:l.volumetric_flask},{key:"lab_thermometer",labelAr:"مقياس حرارة مخبري (محرار)",labelFr:"Thermomètre de laboratoire",category:"volumetric_measuring",image:l.lab_thermometer},{key:"gas_syringe",labelAr:"محقنة غازية مدرجة",labelFr:"Seringue à gaz",category:"volumetric_measuring",image:l.gas_syringe},{key:"mohr_burette",labelAr:"سحاحة مدرجة بحنفية للمعايرة",labelFr:"Burette graduée",category:"titration_pipetting",image:l.mohr_burette},{key:"volumetric_pipette",labelAr:"ماصة عيارية (بخط أو خطين)",labelFr:"Pipette jaugée",category:"titration_pipetting",image:l.volumetric_pipette},{key:"graduated_pipette",labelAr:"ماصة مدرجة دقيقة",labelFr:"Pipette graduée",category:"titration_pipetting",image:l.graduated_pipette},{key:"test_tube",labelAr:"أنبوب اختبار بيريكس",labelFr:"Tube à essais",category:"tubes_rods",image:l.test_tube},{key:"side_arm_test_tube",labelAr:"أنبوب اختبار بذراع جانبي",labelFr:"Tube à dégagement latéral",category:"tubes_rods",image:l.side_arm_test_tube},{key:"u_tube_electrolysis",labelAr:"أنبوب على شكل حرف U",labelFr:"Tube en U",category:"tubes_rods",image:l.u_tube_electrolysis},{key:"stirring_rod",labelAr:"قضيب زجاجي للتحريك والتوصيل",labelFr:"Agitateur / Baguette en verre",category:"tubes_rods",image:l.stirring_rod},{key:"separatory_funnel",labelAr:"حباب الإبانة (قمع فصل)",labelFr:"Ampoule à décanter",category:"distillation_separation",image:l.separatory_funnel},{key:"dropping_funnel",labelAr:"قمع إضافة وتنقيط متوازن الضغط",labelFr:"Ampoule de coulée",category:"distillation_separation",image:l.dropping_funnel},{key:"liebig_condenser",labelAr:"مكثف ليبيق المستقيم للتقطير",labelFr:"Réfrigérant de Liebig",category:"distillation_separation",image:l.liebig_condenser},{key:"allihn_condenser",labelAr:"مكثف كروي للارتداد (أليهن)",labelFr:"Réfrigérant à boules d’Allihn",category:"distillation_separation",image:l.allihn_condenser},{key:"vigreux_column",labelAr:"عمود التقطير المجزأ (فيغرو)",labelFr:"Colonne de Vigreux",category:"distillation_separation",image:l.vigreux_column},{key:"soxhlet_extractor",labelAr:"جهاز سوكسليه للاستخلاص",labelFr:"Extracteur de Soxhlet",category:"distillation_separation",image:l.soxhlet_extractor},{key:"filter_funnel",labelAr:"قمع ترشيح زجاجي",labelFr:"Entonnoir en verre",category:"distillation_separation",image:l.filter_funnel},{key:"buchner_funnel",labelAr:"قمع بوخنر الخزفي للترشيح",labelFr:"Entonnoir Büchner",category:"distillation_separation",image:l.buchner_funnel},{key:"buchner_vacuum_flask",labelAr:"حوجلة الترشيح بالشفط (تحت الفراغ)",labelFr:"Fiole à vide (Büchner)",category:"distillation_separation",image:l.buchner_vacuum_flask},{key:"woulfe_bottle",labelAr:"قارورة وولف / غسل الغازات",labelFr:"Flacon de Woulfe / Drechsel",category:"distillation_separation",image:l.woulfe_bottle},{key:"kipp_apparatus",labelAr:"جهاز كيب لتوليد الغازات",labelFr:"Appareil de Kipp",category:"distillation_separation",image:l.kipp_apparatus},{key:"petri_dish",labelAr:"علبة بيتري زجاجية",labelFr:"Boîte de Petri",category:"biology_containers",image:l.petri_dish},{key:"microscope_slides",labelAr:"شرائح مجهرية وساترات",labelFr:"Lames et lamelles",category:"biology_containers",image:l.microscope_slides},{key:"watch_glass",labelAr:"زجاجة ساعة",labelFr:"Verre de montre",category:"biology_containers",image:l.watch_glass},{key:"dropper_bottle",labelAr:"قارورة تقطير كاشف (قطارة)",labelFr:"Flacon compte-gouttes",category:"biology_containers",image:l.dropper_bottle},{key:"reagent_bottle_clear",labelAr:"قارورة كواشف شفافة بسدادة",labelFr:"Flacon de réactif clair",category:"storage_general",image:l.reagent_bottle_clear},{key:"reagent_bottle",labelAr:"قارورة كواشف عسلية معتمة",labelFr:"Flacon de réactif ambré",category:"storage_general",image:l.reagent_bottle},{key:"wash_bottle",labelAr:"قارورة غسيل ورش (بيسيت)",labelFr:"Pissette de lavage",category:"storage_general",image:l.wash_bottle},{key:"crystallizer",labelAr:"حوض التبلور الزجاجي",labelFr:"Cristallisoir en verre",category:"storage_general",image:l.crystallizer},{key:"desiccator",labelAr:"مجفف زجاجي بغطاء",labelFr:"Dessiccateur en verre",category:"storage_general",image:l.desiccator},{key:"vacuum_bell_jar",labelAr:"ناقوس زجاجي تحت الفراغ",labelFr:"Cloche à vide",category:"storage_general",image:l.vacuum_bell_jar},{key:"mortar_pestle",labelAr:"هاون ومدقة خزفية للسحق",labelFr:"Mortier et pilon en porcelaine",category:"storage_general",image:l.mortar_pestle},{key:"footed_glass",labelAr:"كأس زجاجي بقاعدة غير مدرج",labelFr:"Verre à pied",category:"storage_general",image:l.footed_glass}];function aa(e=[]){return[...e.filter(t=>!!(t&&t.key&&t.image)).map(t=>({id:t.id||t.key,key:t.key,labelAr:t.labelAr,labelFr:t.labelFr||"",category:t.category,image:t.image,isCustomStudio:!0,sourceName:t.sourceName,sourcePageUrl:t.sourcePageUrl,license:t.license})),...Ot]}function Yt(e){return!!(e&&e in l)}function ra(e,s){if(e&&s&&s.length>0){const t=s.find(r=>r.key===e);if(t!=null&&t.image)return t.image}return e&&e in l?l[e]:l.beaker}const B=tt.map(e=>({...e,image:l[e.imageKey]}));function qt(e,s,t,r){const o=r&&r.length>0?[...r,...B]:B;return _e(o,e,s,t)}function we(e){return e.flatMap(s=>s.capacities.map(t=>({id:`${s.id}__${t}`,nameAr:`${s.nameAr} ${t}`,designationFr:`${s.designationFr} (${t})`,capacity:t,type:s.type,categoryAr:s.categoryAr,image:s.image,unit:s.defaultUnit,location:s.defaultLocation,suggestedQuantity:s.suggestedQuantity,notes:s.careAndSafety})))}we(B);function Vt(e,s,t,r,o,p,g,y){if(p&&p.trim())return p;if(g&&y&&y.length>0){const i=y.find(d=>d.key===g);if(i!=null&&i.image)return i.image}if(g&&Yt(g))return l[g];const u=o&&o.length>0?[...o,...B]:B;if(r){const d=we(u).find(v=>v.id===r);if(d)return d.image}return`${e||""} ${s||""} ${t||""}`.toLowerCase().trim()?_e(u,e,s,t).image:B[0].image}function ia(e,s,t){return Vt(e.nameAr,e.designationFr,e.type,void 0,s,e.imageUrl,e.imageKey,t)}function be(e,s,t){const r=t!=null&&t.settings?{...R,...t.settings,institution:{...R.institution,...t.settings.institution},layout:{...R.layout,...t.settings.layout},appearance:{...R.appearance,...t.settings.appearance},signatures:{...R.signatures,...t.settings.signatures}}:R,o={...ze,accentTheme:"ministry_green",...(t==null?void 0:t.cardOptions)||{}},p=r.layout.paperSize||"a5",g=r.layout.orientation&&r.layout.orientation!=="auto"?r.layout.orientation:"portrait",{widthMm:y,heightMm:u}=Ve(p,g),f=r.layout.margins||"standard",i=f==="compact"?4:f==="spacious"?8.5:6,d=Math.max(0,Math.min(20,r.layout.gutterMm||0)),v=Math.max(1,Math.min(5,r.layout.copies||1)),E=r.layout.fontSizeScale==="small"?.88:r.layout.fontSizeScale==="large"?1.12:1,G=(r.layout.customScalePercent||100)/100,C=Number((E*G).toFixed(3)),$=Number((5.9*Math.max(.95,Math.min(1.15,C))).toFixed(2)),m=_=>`${(_*C).toFixed(2)}pt`,S=r.layout.lineHeight==="compact"?"1.25":r.layout.lineHeight==="relaxed"?"1.65":"1.42",F=r.layout.fontFamily||"Cairo",x=F==="ManaraDocs"?"'ManaraDocs', 'ManaraDocsAmatti', 'Cairo', 'Amiri', sans-serif":F==="Amiri"?"'Amiri', 'Cairo', serif":F==="system"?"system-ui, -apple-system, 'Segoe UI', Tahoma, sans-serif":"'Cairo', 'Amiri', sans-serif",U=r.appearance.colorMode||"color",a=U==="blackAndWhite",D=U==="grayscale",w=o.accentTheme==="chemical_blue"?{primary:"#0f4c6e",primaryDark:"#09354d",primarySoft:"#eef5f9",pillBorder:"#93c5fd",fieldBg:"#f0f7fb",initialRowBg:"#f0fdf4",carryRowBg:"#f8fafc"}:o.accentTheme==="slate_dark"?{primary:"#334155",primaryDark:"#0f172a",primarySoft:"#f1f5f9",pillBorder:"#cbd5e1",fieldBg:"#f8fafc",initialRowBg:"#f1f5f9",carryRowBg:"#f8fafc"}:{primary:"#2b3d22",primaryDark:"#1d2b16",primarySoft:"#eef3ea",pillBorder:"#b7c9aa",fieldBg:"#f5f8f2",initialRowBg:"#f5f8f2",carryRowBg:"#fafbf9"},n=a?{primary:"#000000",primaryDark:"#000000",primarySoft:"#ffffff",pillBorder:"#000000",fieldBg:"#ffffff",secondary:"#111111",borderColor:"#000000",stripBg:"#ffffff",stripText:"#000000",thBg:"#f2f2f2",zebraBg:"#ffffff",initialRowBg:"#f5f5f5",carryRowBg:"#f5f5f5",goodBg:"#ffffff",goodText:"#000000",goodBorder:"#000000",warnBg:"#ffffff",warnText:"#000000",warnBorder:"#000000",dangerBg:"#ffffff",dangerText:"#000000",dangerBorder:"#000000"}:D?{primary:"#262626",primaryDark:"#111111",primarySoft:"#efefef",pillBorder:"#a3a3a3",fieldBg:"#f5f5f5",secondary:"#404040",borderColor:"#9ca3af",stripBg:"#374151",stripText:"#ffffff",thBg:"#ebebeb",zebraBg:"#f7f7f7",initialRowBg:"#efefef",carryRowBg:"#f5f5f5",goodBg:"#f4f4f5",goodText:"#171717",goodBorder:"#a3a3a3",warnBg:"#f4f4f5",warnText:"#171717",warnBorder:"#737373",dangerBg:"#e5e5e5",dangerText:"#111111",dangerBorder:"#525252"}:{primary:w.primary,primaryDark:w.primaryDark,primarySoft:w.primarySoft,pillBorder:w.pillBorder,fieldBg:w.fieldBg,secondary:"#5c6146",borderColor:"#d2d8ce",stripBg:w.primary,stripText:"#ffffff",thBg:w.primarySoft,zebraBg:"#f8fafc",initialRowBg:w.initialRowBg,carryRowBg:w.carryRowBg,goodBg:"#ecfdf5",goodText:"#065f46",goodBorder:"#a7f3d0",warnBg:"#fffbeb",warnText:"#92400e",warnBorder:"#fde68a",dangerBg:"#fef2f2",dangerText:"#991b1b",dangerBorder:"#fecaca"},L=r.appearance.borderStyle||"standard",h=!!(r.appearance.highContrastBorders||L==="high_contrast"||a),ee=L==="double_official"?`3.5px double ${n.primaryDark}`:h?"2px solid #000000":L==="minimal"?`1px solid ${n.borderColor}`:`1.5px solid ${n.primary}`,j=h?"0.9pt solid #000000":`0.6pt solid ${D?"#888888":"#94a38f"}`,ve=!!r.appearance.tableStriped,N=o.showHeader&&r.institution.headerStyle!=="minimal",z=r.institution.headerStyle||"official",xe=o.showLogo!==!1&&r.institution.showLogo!==!1,O=o.showQrCode!==!1,Ae=(s.schoolLogo||r.institution.customLogoUrl||"./ministry-logo.png").trim(),T=o.showStampBox&&r.signatures.reserveStampSpace,Y=r.signatures.showSignatures&&o.signersMode!=="none",ke=(t==null?void 0:t.includeCatalogImage)!==!1&&o.showCatalogImage!==!1,q=!!r.appearance.showPrintDateTime,V=!!r.appearance.showPageNumbers,te=c(We(r)),Ce=new Date().toLocaleDateString("en-GB"),$e=c(`${new Date().toLocaleDateString("ar-DZ")} · ${new Date().toLocaleTimeString("ar-DZ",{hour:"2-digit",minute:"2-digit"})}`),ae=c(Oe(s.schoolName||r.institution.school||"المؤسسة التربوية",s.commune??r.institution.commune??"")),Se=c(s.directorate||r.institution.directorate||"مديرية التربية"),Fe=c(s.fiscalYear||r.institution.fiscalYear||he()||Ye()),Ue=c((o.officerTitleOverride||"").trim()||Ze(s.officerRank,s.officerRankCandidates)),re=c((o.directorTitleOverride||"").trim()||Je(s.educationLevel,s.schoolName)),ie=o.sides!=="back",oe=o.sides!=="front",W=[];e.forEach((_,b)=>{for(let K=0;K<v;K++)W.push({entry:_,sourceIndex:b,copyIndex:K})});const Le=(ie?1:0)+(oe?1:0),Re=Math.max(1,W.length*Le);let se=0;const le=Xe({paperSize:p,orientation:g,ghsCount:0,showHeader:N,showSafetyStrip:o.showSafetyStrip,showGhs:!1,showSafetyRules:o.showSafetyRules,showFiscalClose:o.showFiscalClose,showSignatures:Y,margins:f,hasFooter:q||V,fontScale:C}),Be=W.map(({entry:{item:_,matched:b},sourceIndex:K,copyIndex:je})=>{const Z=`5.10.2-${String(K+1).padStart(3,"0")}${v>1?`-${je+1}`:""}`,J=_.status||"جيدة",Te=J==="جيدة"?"status-good":J==="تحتاج إصلاح"?"status-warn":"status-danger",M=Number(_.quantity??b.suggestedQuantity??0),A=_.unit||b.defaultUnit||"قطعة",X=_.location||b.defaultLocation||"خزانة الزجاجيات",Ke=_.notes&&_.notes.trim().length>0?_.notes.trim():`${b.careAndSafety} (${b.thermalResistance})`,Q=_.nameAr||b.nameAr,ne=_.designationFr||b.designationFr,ce=_.type||b.type,Pe=b.material.includes("Pyrex")?"Pyrex 3.3":b.material,Me=`GLASS|${Z}|${Q}|${ne}|${M}${A}|${X}`,de=O?He(Me,54):"",Qe=o.showInitialStockRow?`
          <tr class="initial-stock">
            <td class="mono">${Ce}</td>
            <td>—</td>
            <td>—</td>
            <td>رصيد أول المدة</td>
            <td>—</td>
            <td>—</td>
            <td class="mono">${c(M)}</td>
            <td class="bold mono">${c(M)}</td>
            <td>رصيد مخزني ابتدائي</td>
          </tr>
        `:"<tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>",Ie=o.showInitialStockRow?`
          <tr class="initial-stock">
            <td colspan="5">المجموع المنقول من وجه البطاقة</td>
            <td></td>
            <td></td>
            <td class="bold">..........</td>
            <td>نقل ←</td>
          </tr>
        `:"<tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>",me=P=>!q&&!V?"":(se+=1,`
          <div class="pcard-footer">
            <span>${q?`طُبع بتاريخ: ${$e}`:ae}</span>
            <span>${V?`بطاقة ${se} من ${Re} (${P})`:P}</span>
          </div>
        `),ge=()=>te?`<div class="pcard-watermark"><span>${te}</span></div>`:"",Ee=()=>{if(!Y)return"";const P=o.signersMode==="both"||o.signersMode==="officer_only",pe=o.signersMode==="both"||o.signersMode==="director_only";return`
          <div class="signatures-strip ${(P?1:0)+(pe?1:0)==1?"single-signer":""}">
            ${P?`
              <div class="sig-box">
                <div class="sig-title">${Ue}</div>
                <div class="sig-sub">${T?"(الختم والإمضاء)":"(الإمضاء)"}</div>
              </div>
            `:""}
            ${pe?`
              <div class="sig-box">
                <div class="sig-title">${re}</div>
                <div class="sig-sub">${T?"(الختم والإمضاء)":"(الإمضاء)"}</div>
              </div>
            `:""}
          </div>
        `},Ge=ie?`
        <div class="pcard">
          ${ge()}
          ${N?`
          <div class="ph-container header-${z}">
            <div class="ph">
              <div class="ph-r">
                <div>${Se}</div>
                <div>${ae}</div>
                <div>مخبر العلوم الفيزيائية و العلوم الطبيعية</div>
              </div>
              <div class="ph-c">
                ${z!=="compact"?`
                  <div>الجمهورية الجزائرية الديمقراطية الشعبية</div>
                  <div>وزارة التربية الوطنية</div>
                `:""}
                ${xe?`<div class="ph-logo-wrap"><img src="${c(Ae)}" alt="شعار المؤسسة" class="ph-logo" /></div>`:""}
              </div>
              <div class="ph-l">
                <div class="ph-l-row">
                  ${O?`<div class="ph-qr ${T?"match-stack":"compact"}" title="QR">${de}</div>`:""}
                  <div class="ph-l-stack">
                    <div class="card-ref-pill">بطاقة رقم: <span dir="ltr" class="card-ref-code">${Z}</span></div>
                    ${T?'<div class="header-stamp">ختم المؤسسة</div>':""}
                  </div>
                </div>
              </div>
            </div>
          </div>
          `:""}

          ${!N&&O?`
          <div class="pcard-title-row">
            <h1 class="pcard-title">بطاقة مخزون زجاجيات مخبرية  (Fiche de Stock)</h1>
            <div class="ph-qr" title="QR">${de}</div>
          </div>
          `:'<h1 class="pcard-title">بطاقة مخزون زجاجيات مخبرية  (Fiche de Stock)</h1>'}

          <div class="ic-top-row">
            <div class="ic-meta-expressive">
              <div class="ic-field main">
                <span class="l">التسمية بالعربية</span>
                <span class="v">${c(Q)}</span>
              </div>
              <div class="ic-field sub">
                <span class="l">DÉSIGNATION</span>
                <span class="v fr">${c(ne)}</span>
              </div>
            </div>
            ${ke&&b.image?`<div class="ic-thumb"><img src="${c(b.image)}" alt="${c(Q)}" /></div>`:""}
          </div>

          <div class="ic-grid-info">
            <div class="ic-info-box">
              <span class="l">الصنف / الفئة</span>
              <span class="v">${c(ce)}</span>
            </div>
            <div class="ic-info-box">
              <span class="l">مادة الصنع</span>
              <span class="v">${c(Pe)}</span>
            </div>
            <div class="ic-info-box">
              <span class="l">مكان الحفظ</span>
              <span class="v">${c(X)}</span>
            </div>
            <div class="ic-info-box ${Te}">
              <span class="l">الحالة الحالية</span>
              <span class="v">${c(J)}</span>
            </div>
          </div>

          ${o.showSafetyStrip?`
          <div class="ic-safety-strip">
            <span><b>وحدة القياس:</b> ${c(A)}</span>
            <span class="sep">|</span>
            <span><b>المواصفات:</b> ${c(b.precisionClass)}</span>
            <span class="sep">|</span>
            <span><b>الرصيد الحالي:</b> ${o.showInitialStockRow?`${c(M)} ${c(A)}`:`......... ${c(A)}`}</span>
          </div>
          `:""}

          <div class="ic-table-container">
            <table class="ic-tbl">
              <thead>
                <tr>
                  <th rowspan="2" width="13%">التاريخ</th>
                  <th colspan="2" width="15%">سند الطلب</th>
                  <th rowspan="2" width="19%">المصدر / التعيين</th>
                  <th rowspan="2" width="9%">الثمن</th>
                  <th colspan="3" width="22%">الكمية (${c(A)})</th>
                  <th rowspan="2">ملاحظات / الكسور</th>
                </tr>
                <tr>
                  <th>خروج</th>
                  <th>دخول</th>
                  <th>خروج</th>
                  <th>دخول</th>
                  <th>المخزون</th>
                </tr>
              </thead>
              <tbody>
                ${Qe}
                ${Array(le.frontBlankRows).fill("<tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>").join("")}
                <tr class="carry-over">
                  <td colspan="5">الرصيد المنقول لظهر البطاقة</td>
                  <td></td>
                  <td></td>
                  <td class="bold">..........</td>
                  <td>ينقل ←</td>
                </tr>
              </tbody>
            </table>
          </div>
          ${me("الوجه")}
        </div>
      `:"",De=o.showSafetyRules||o.showFiscalClose||Y,Ne=oe?`
        <div class="pcard back">
          ${ge()}
          <div class="back-header">
            <span>تتمة حركة مخزون الزجاجيات — ${c(Q)}</span>
            <span class="ref">${Z} · ${c(ce)}</span>
          </div>

          <div class="ic-table-container">
            <table class="ic-tbl">
              <thead>
                <tr>
                  <th rowspan="2" width="13%">التاريخ</th>
                  <th colspan="2" width="15%">سند الطلب</th>
                  <th rowspan="2" width="19%">المصدر / الاستعمال</th>
                  <th rowspan="2" width="9%">الثمن</th>
                  <th colspan="3" width="22%">الكمية (${c(A)})</th>
                  <th rowspan="2">ملاحظات / محضر كسر</th>
                </tr>
                <tr>
                  <th>خروج</th>
                  <th>دخول</th>
                  <th>خروج</th>
                  <th>دخول</th>
                  <th>المخزون</th>
                </tr>
              </thead>
              <tbody>
                ${Ie}
                ${Array(le.backBlankRows).fill("<tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>").join("")}
              </tbody>
            </table>
          </div>

          ${De?`
          <div class="ic-safety-rules">
            ${o.showSafetyRules?"<h3>إرشادات العناية والحفظ والوقاية من الكسر</h3>":""}
            ${o.showSafetyRules?`
            <div class="rules-box">
              <div><b>الاستعمال البيداغوجي:</b> ${c(b.primaryUses)}</div>
              <div style="margin-top: 3px;">
                <b>شروط الحفظ والسلامة:</b> ${c(Ke)}
                <span style="margin: 0 8px; opacity: 0.5;">|</span>
                <b>مكان الحفظ:</b> ${c(X)}
              </div>
            </div>
            `:""}
            ${o.showFiscalClose?`
            <div class="fiscal-close-box">
              <div class="fiscal-close-header">
                <span>إطار غلق البطاقة عند نهاية كل سنة مالية</span>
                <span class="fiscal-close-actor">خاص بـ ${re}</span>
              </div>
              <table class="fiscal-close-tbl">
                <thead>
                  <tr>
                    <th width="28%">السنة المالية</th>
                    <th width="37%">الرصيد عند الغلق (${c(A)})</th>
                    <th width="35%">تاريخ الغلق</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>${Fe}</td><td></td><td>.... / .... / ....</td></tr>
                </tbody>
              </table>
            </div>
            `:""}
            ${Ee()}
          </div>
          `:""}
          ${me("الظهر")}
        </div>
      `:"";return`${Ge}${Ne}`}).join("");return`
    <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8" />
        <title>بطاقات مخزون الزجاجيات المخبرية</title>
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&family=Amiri:wght@400;700&display=swap" rel="stylesheet" />
        <style>
          @font-face {
            font-family: 'ManaraDocs';
            src: url('/ManaraDocs_Amatti.ttf') format('truetype');
            font-weight: normal;
            font-style: normal;
          }
          @font-face {
            font-family: 'ManaraDocsAmatti';
            src: url('/ManaraDocs_Amatti.ttf') format('truetype');
            font-weight: normal;
            font-style: normal;
          }

          :root {
            --primary: ${n.primary};
            --primary-dark: ${n.primaryDark};
            --primary-soft: ${n.primarySoft};
            --secondary: ${n.secondary};
            --border-color: ${n.borderColor};
            --good-bg: ${n.goodBg};
            --good-text: ${n.goodText};
            --warn-bg: ${n.warnBg};
            --warn-text: ${n.warnText};
            --danger-bg: ${n.dangerBg};
            --danger-text: ${n.dangerText};
          }

          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            font-family: ${x};
            direction: rtl;
            background: transparent;
            color: #1e2819;
            line-height: ${S};
            padding: 0;
          }

          .pcard {
            background: #ffffff;
            width: ${y}mm;
            height: ${u}mm;
            margin: 0 auto 14px auto;
            padding: ${i}mm;
            padding-right: ${i+d}mm;
            border-radius: 6px;
            box-shadow: 0 6px 18px rgba(43, 61, 34, 0.12);
            display: flex;
            flex-direction: column;
            border: ${ee};
            position: relative;
            overflow: hidden;
            font-family: ${x};
            line-height: ${S};
          }

          .pcard.back {
            border-style: ${L==="double_official"?"double":"dashed"};
            margin-bottom: 18px;
            padding-right: ${i}mm;
            padding-left: ${i+d}mm;
          }

          .pcard-watermark {
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            pointer-events: none;
            user-select: none;
            z-index: 5;
            overflow: hidden;
          }
          .pcard-watermark span {
            transform: rotate(-35deg);
            font-size: ${m(36)};
            font-weight: 900;
            color: rgba(100, 116, 139, 0.12);
            border: 3px dashed rgba(100, 116, 139, 0.18);
            padding: 4px 20px;
            border-radius: 10px;
            white-space: nowrap;
            letter-spacing: 2px;
          }

          .ph-container {
            background: var(--primary-soft);
            margin: -${i}mm -${i+d}mm 1.5mm -${i}mm;
            padding: ${Math.max(1.8,i*.45)}mm ${i}mm ${Math.max(1.5,i*.38)}mm ${i}mm;
            padding-right: ${i+d}mm;
            border-bottom: 2px solid var(--primary);
          }
          .pcard.back .ph-container {
            margin: -${i}mm -${i}mm 1.5mm -${i+d}mm;
            padding: ${Math.max(1.8,i*.45)}mm ${i}mm ${Math.max(1.5,i*.38)}mm ${i+d}mm;
          }
          .ph-container.header-modern {
            background: #ffffff;
            border-bottom: 2.5px solid var(--primary);
          }
          .ph-container.header-compact {
            padding-top: 2mm;
            padding-bottom: 1.5mm;
          }
          .ph {
            display: grid;
            grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
            font-size: ${m(6.2)};
            gap: 4px;
            align-items: center;
            color: #3c4632;
          }
          .ph-r { text-align: right; line-height: 1.35; font-weight: 700; }
          .ph-c { text-align: center; font-weight: 800; line-height: 1.35; color: #1e2819; display: flex; flex-direction: column; align-items: center; justify-content: center; justify-self: center; }
          .ph-c > div { white-space: nowrap; text-align: center; }
          .ph-logo-wrap {
            margin-top: 2px;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 100%;
          }
          .ph-logo {
            max-height: ${z==="compact"?"6.8mm":"8mm"};
            max-width: 13.5mm;
            width: auto;
            height: auto;
            object-fit: contain;
            border-radius: 3px;
          }
          .ph-l { text-align: left; line-height: 1.3; font-weight: 700; display: flex; flex-direction: column; align-items: flex-end; justify-content: center; gap: 2px; }
          .ph-l-row { display: flex; flex-direction: row; align-items: stretch; justify-content: flex-end; gap: 4px; }
          .ph-l-stack { display: flex; flex-direction: column; align-items: stretch; justify-content: space-between; gap: 2px; min-width: 0; }
          .ph-qr {
            width: 14mm;
            height: 14mm;
            background: #ffffff;
            border: 1px solid ${n.pillBorder};
            border-radius: 4px;
            padding: 0.8mm;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
          }
          .ph-qr.compact {
            width: 10.5mm;
            height: 10.5mm;
            padding: 0.7mm;
            align-self: center;
          }
          .ph-qr svg {
            width: 100%;
            height: 100%;
            display: block;
          }
          .pcard-title-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            margin: 0.5mm 0 1.6mm 0;
          }
          .pcard-title-row .pcard-title {
            margin: 0;
            flex: 1;
          }

          .card-ref-pill {
            background: #ffffff;
            color: var(--primary);
            border: 1px solid ${n.pillBorder};
            padding: 1px 6px;
            border-radius: 4px;
            font-size: ${m(6.2)};
            font-weight: 900;
            font-family: monospace;
            white-space: nowrap;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 3px;
          }
          .card-ref-code {
            direction: ltr;
            unicode-bidi: isolate;
            display: inline-block;
          }

          .header-stamp {
            flex: 1;
            min-width: 24mm;
            min-height: 9.5mm;
            border: 1px dashed ${h?"#000000":"#828c7d"};
            border-radius: 4px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: ${m(5.8)};
            color: ${h?"#111111":n.secondary};
            background: rgba(255, 255, 255, 0.85);
          }

          .pcard-title {
            text-align: center;
            font-size: ${m(11.8)};
            font-weight: 900;
            color: var(--primary-dark);
            margin: 0.4mm 0 1.6mm 0;
          }

          .ic-top-row {
            display: flex;
            gap: 8px;
            align-items: stretch;
            margin-bottom: 1.6mm;
          }
          .ic-meta-expressive {
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: 4px;
          }
          .ic-field {
            border-radius: 6px;
            padding: 4px 9px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
          }
          .ic-field.main {
            background: ${n.fieldBg};
            border-right: 3px solid var(--primary);
            border-top: 1px solid ${n.pillBorder};
            border-bottom: 1px solid ${n.pillBorder};
            border-left: 1px solid ${n.pillBorder};
          }
          .ic-field.sub {
            background: ${a?"#ffffff":"#fafbf9"};
            border-right: 3px solid ${a?"#000000":n.secondary};
            border-top: 1px solid ${h?"#000000":"#e1e6d7"};
            border-bottom: 1px solid ${h?"#000000":"#e1e6d7"};
            border-left: 1px solid ${h?"#000000":"#e1e6d7"};
          }
          .ic-field .l { font-weight: 700; color: ${a?"#000000":n.secondary}; font-size: ${m(7)}; white-space: nowrap; }
          .ic-field .v { font-weight: 800; font-size: ${m(9.2)}; text-align: left; color: #1e2819; }
          .ic-field .v.fr { font-family: sans-serif; font-size: ${m(8)}; direction: ltr; color: #3c4632; }

          .ic-thumb {
            width: 22mm;
            height: 17.5mm;
            border-radius: 6px;
            overflow: hidden;
            border: ${h?"1.5px solid #000000":"1px solid var(--border-color)"};
            background: ${n.fieldBg};
            flex-shrink: 0;
          }
          .ic-thumb img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
            ${a?"filter: grayscale(100%) contrast(125%);":D?"filter: grayscale(100%);":""}
          }

          .ic-grid-info {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 5px;
            margin-bottom: 1.6mm;
          }
          .ic-info-box {
            background: #ffffff;
            border: ${h?"1.2px solid #000000":"1px solid var(--border-color)"};
            border-radius: 5px;
            padding: 3.5px 5px;
            text-align: center;
          }
          .ic-info-box .l {
            display: block;
            font-size: ${m(6)};
            font-weight: 700;
            color: ${a?"#111111":n.secondary};
            margin-bottom: 1px;
          }
          .ic-info-box .v {
            font-weight: 800;
            font-size: ${m(7.2)};
            display: block;
            line-height: 1.25;
            color: #1e2819;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .ic-info-box.status-good { background: var(--good-bg); color: var(--good-text); border-color: ${n.goodBorder}; }
          .ic-info-box.status-good .v { color: var(--good-text); }
          .ic-info-box.status-warn { background: var(--warn-bg); color: var(--warn-text); border-color: ${n.warnBorder}; }
          .ic-info-box.status-warn .v { color: var(--warn-text); }
          .ic-info-box.status-danger { background: var(--danger-bg); color: var(--danger-text); border-color: ${n.dangerBorder}; }
          .ic-info-box.status-danger .v { color: var(--danger-text); }

          .ic-safety-strip {
            background: ${n.stripBg};
            color: ${n.stripText};
            border: ${a?"1.5px solid #000000":"none"};
            border-radius: 5px;
            padding: 4px 8px;
            font-size: ${m(6.9)};
            margin-bottom: 1.6mm;
            line-height: 1.35;
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 4px;
          }
          .ic-safety-strip .sep { margin: 0 3px; opacity: 0.55; }

          .ic-table-container {
            flex: 1;
            min-height: 0;
            display: flex;
            flex-direction: column;
            margin-bottom: 0;
          }
          .pcard.back .ic-table-container {
            margin-bottom: 2.5mm;
          }
          .ic-tbl {
            width: 100%;
            height: auto;
            border-collapse: collapse;
            font-size: ${m(7)};
            table-layout: fixed;
          }
          .ic-tbl th, .ic-tbl td { border: ${j}; padding: 1.5px 2.5px; text-align: center; line-height: 1.25; }
          .ic-tbl thead th { height: 4.8mm; }
          .ic-tbl th { background: ${n.thBg} !important; color: var(--primary-dark) !important; font-weight: 800; font-size: ${m(6.4)}; }
          .ic-tbl tbody tr { height: ${$}mm; }
          .ic-tbl tbody td { height: ${$}mm; background: #ffffff; color: #1e2819; }
          ${ve?`.ic-tbl tbody tr:not(.initial-stock):not(.carry-over):nth-child(even) td { background: ${n.zebraBg}; }`:""}
          .ic-tbl td.mono { font-family: monospace; font-size: ${m(6.8)}; }
          tr.initial-stock td { background: ${n.initialRowBg} !important; font-weight: 700; }
          tr.carry-over td { background: ${n.carryRowBg} !important; font-weight: 700; }
          .bold { font-weight: 900; }

          .back-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 2px solid var(--primary);
            padding-bottom: 4px;
            margin-bottom: 3mm;
            font-weight: 900;
            font-size: ${m(9.5)};
            color: var(--primary-dark);
          }
          .back-header .ref { font-size: ${m(7.5)}; font-family: monospace; color: ${a?"#111111":n.secondary}; direction: ltr; }

          .ic-safety-rules h3 {
            font-size: ${m(8)};
            font-weight: 900;
            color: var(--primary-dark);
            margin-bottom: 4px;
          }
          .rules-box {
            background: ${a?"#ffffff":n.fieldBg};
            border: 1px solid ${h?"#000000":"var(--border-color)"};
            padding: 6px 9px;
            border-radius: 6px;
            font-size: ${m(7)};
            color: ${a?"#000000":"var(--primary-dark)"};
            line-height: ${S};
          }
          .fiscal-close-box {
            margin-top: 6px;
            border: ${h?"1.5px solid #000000":L==="double_official"?"3px double var(--primary)":"1px solid var(--primary)"};
            border-radius: 6px;
            overflow: hidden;
            background: #ffffff;
          }
          .fiscal-close-header {
            background: var(--primary-soft);
            color: var(--primary-dark);
            border-bottom: 1px solid ${h?"#000000":"#cbd5e1"};
            padding: 3px 8px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-size: ${m(7)};
            font-weight: 900;
          }
          .fiscal-close-actor {
            font-size: ${m(6.4)};
            font-weight: 800;
            color: var(--primary);
          }
          .fiscal-close-tbl {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
            font-size: ${m(6.5)};
          }
          .fiscal-close-tbl th,
          .fiscal-close-tbl td {
            border-top: ${j};
            border-left: ${j};
            text-align: center;
            padding: 2px 4px;
          }
          .fiscal-close-tbl th:last-child,
          .fiscal-close-tbl td:last-child {
            border-left: none;
          }
          .fiscal-close-tbl th {
            background: ${a?"#f2f2f2":"#f8fafc"};
            color: #334155;
            font-weight: 800;
            font-size: ${m(6.1)};
            height: 4.4mm;
          }
          .fiscal-close-tbl td {
            height: 4.8mm;
            color: #64748b;
            font-weight: 700;
            background: #ffffff;
          }
          .signatures-strip {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
            margin-top: 6px;
          }
          .signatures-strip.single-signer {
            grid-template-columns: 1fr;
          }
          .sig-box {
            border: 1px dashed ${h?"#000000":"#94a3b8"};
            border-radius: 6px;
            background: ${a?"#ffffff":"#fafcf9"};
            padding: 5px 10px 6px 10px;
            min-height: ${T?"21mm":"15mm"};
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            text-align: center;
          }
          .sig-title {
            font-size: ${m(7.6)};
            font-weight: 900;
            color: var(--primary-dark);
            border-bottom: 1px solid ${h?"#000000":"#e2e8f0"};
            padding-bottom: 3px;
          }
          .sig-sub {
            font-size: ${m(6.3)};
            font-weight: 700;
            color: ${a?"#111111":"#64748b"};
            margin-top: auto;
          }

          .pcard-footer {
            margin-top: 2mm;
            padding-top: 1.5mm;
            border-top: 0.6pt solid ${h?"#000000":"#cbd5e1"};
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: ${m(5.8)};
            font-weight: 700;
            color: ${a?"#111111":"#64748b"};
          }

          @media print {
            body { background: white !important; padding: 0 !important; }
            @page { size: ${p} ${g}; margin: 3mm; }
            .pcard {
              width: 100% !important;
              height: calc(${u}mm - 6mm) !important;
              margin: 0 !important;
              border: ${ee} !important;
              border-radius: 6px !important;
              box-shadow: none !important;
              page-break-after: always !important;
              padding: ${i}mm !important;
              padding-right: ${i+d}mm !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .pcard.back {
              border-style: ${L==="double_official"?"double":"dashed"} !important;
              padding-right: ${i}mm !important;
              padding-left: ${i+d}mm !important;
            }
            .pcard:last-child { page-break-after: avoid !important; }
            .ph-container {
              margin: -${i}mm -${i+d}mm 2.5mm -${i}mm;
              padding: ${Math.max(2.5,i*.65)}mm ${i}mm ${Math.max(2,i*.5)}mm ${i}mm;
              padding-right: ${i+d}mm;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .pcard.back .ph-container {
              margin: -${i}mm -${i}mm 2.5mm -${i+d}mm;
              padding: ${Math.max(2.5,i*.65)}mm ${i}mm ${Math.max(2,i*.5)}mm ${i+d}mm;
            }
            .ic-tbl th { background: ${n.thBg} !important; color: var(--primary-dark) !important; border: ${j} !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .ic-tbl td { border: ${j} !important; }
            .ic-safety-strip, .ic-field, .ic-info-box, .rules-box, .card-ref-pill, .sig-box, .fiscal-close-box, .fiscal-close-header, .fiscal-close-tbl th { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          }
        </style>
      </head>
      <body>
        <div id="body">
          ${Be}
        </div>
      </body>
    </html>
  `}function Wt(e){const s=["#","التسمية بالعربية","DÉSIGNATION","الصنف","الكمية","الوحدة","الحالة","مكان الحفظ"],t=e.map(({item:r,matched:o},p)=>[p+1,r.nameAr||o.nameAr||"—",r.designationFr||o.designationFr||"—",r.type||o.type||"—",Number(r.quantity??o.suggestedQuantity??0),r.unit||o.defaultUnit||"قطعة",r.status||"جيدة",r.location||o.defaultLocation||"خزانة الزجاجيات"]);return{headers:s,rows:t}}function Zt(e,s){return e.map(t=>{const r=t.id&&(s==null?void 0:s[t.id])||qt(t.nameAr,t.designationFr,t.type);return{item:t,matched:r}})}async function oa(e){var S,F;let s,t,r,o,p,g,y,u,f,i;if(H.currentUser){const[x,U]=await Promise.allSettled([ue(fe(ye,"settings",H.currentUser.uid)),ue(fe(ye,"users",H.currentUser.uid))]);if(x.status==="fulfilled"&&x.value.exists()){const a=x.value.data();s=a==null?void 0:a.jobTitle,t=(a==null?void 0:a.cycle)||(a==null?void 0:a.educationLevel),r=(a==null?void 0:a.schoolName)||(a==null?void 0:a.school),o=(a==null?void 0:a.schoolLogo)||(a==null?void 0:a.logoUrl)||((F=(S=a==null?void 0:a.printSettings)==null?void 0:S.institution)==null?void 0:F.customLogoUrl),p=(a==null?void 0:a.academicYear)||(a==null?void 0:a.schoolYear),g=a==null?void 0:a.academicYearMode,y=a==null?void 0:a.fiscalYear,u=a==null?void 0:a.fiscalYearMode}if(U.status==="fulfilled"&&U.value.exists()){const a=U.value.data();f=a==null?void 0:a.grade,i=(a==null?void 0:a.educationLevel)||(a==null?void 0:a.cycle)}}const d=typeof window<"u"?localStorage.getItem("algeria_lab_job_title"):null,v=typeof window<"u"?localStorage.getItem("algeria_lab_statutory_grade"):null,E=typeof window<"u"?localStorage.getItem("algeria_lab_grade_name"):null,G=typeof window<"u"?localStorage.getItem("algeria_lab_education_level"):null,C=[s,f,e.userGrade,d,v,E,e.jobTitle],$=C.find(x=>!et(x))||"";$&&typeof window<"u"&&localStorage.setItem("algeria_lab_job_title",$);const m=t||i||e.educationLevel||G||"";return{schoolName:r||e.schoolName||"المؤسسة التربوية",directorate:e.directorate||"مديرية التربية",commune:e.commune,academicYear:e.academicYear||qe(p,g),fiscalYear:e.fiscalYear||he(y,u),officerRank:$,officerRankCandidates:C,educationLevel:m,schoolLogo:e.schoolLogo||o}}function sa(e){const{items:s,schoolInfo:t,title:r,includeCatalogImage:o,customTemplateMap:p}=e,g=Zt(s,p),{headers:y,rows:u}=Wt(g),f={accentTheme:"ministry_green",showCatalogImage:o!==!1},i=be(g,t,{includeCatalogImage:o,cardOptions:f});return{title:r||`بطاقات مخزون الزجاجيات (${s.length} صنف)`,subtitle:`نموذج بطاقة مخزون الزجاجيات (Fiche de Stock) — ${t.schoolName||"المؤسسة"}`,type:"cards",stockCardKind:"glassware",defaultStockCardOptions:f,customHtml:i,renderCustomHtml:(d,v)=>be(g,t,{includeCatalogImage:o,settings:d,cardOptions:v}),headers:y,rows:u,suggestedPaperSize:"a5",suggestedOrientation:"portrait"}}export{tt as G,ta as a,aa as b,sa as c,ra as d,l as e,qt as f,ia as g,we as h,Yt as i,Vt as j,B as k,_e as m,oa as r,it as s};
