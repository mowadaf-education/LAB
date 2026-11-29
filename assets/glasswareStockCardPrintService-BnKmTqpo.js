import{l as pe,j as fe}from"./vendor-firebase-V1xyB863.js";import{S as F,T as Je,p as Xe,l as et,n as be,F as tt,b as V,e as ue,E as at}from"./index-B3oZw1TF.js";import{resolveStockCardDimensionsMm as it,escapeHtml as s,resolveWatermarkText as rt,resolveOfficerRankTitle as ot,resolveDirectorTitle as nt,computeStockCardRowCounts as st,renderStockCardQrSvg as lt,isGenericRolePlaceholder as dt}from"./chemicalStockCardPrintService-i9-Xxfhf.js";const ct=""+new URL("single_beaker_1795512915437-wyBxppM8.jpg",import.meta.url).href,we=""+new URL("single_erlenmeyer_1795512914663-CqLvHBKC.jpg",import.meta.url).href,mt=""+new URL("single_graduated_cylinder_1795512916535-Cjoh2nw-.jpg",import.meta.url).href,ve=""+new URL("single_volumetric_flask_1795512915628-BSgg3fOu.jpg",import.meta.url).href,gt=""+new URL("single_mohr_burette_1795512918162-D7yedVuD.jpg",import.meta.url).href,pt=""+new URL("single_volumetric_pipette_1795512917186-C-rT93e0.jpg",import.meta.url).href,xe=""+new URL("single_graduated_pipette_1795512917639-xGk_2GbL.jpg",import.meta.url).href,$e=""+new URL("single_test_tube_1795512917508-CNBUemLM.jpg",import.meta.url).href,J=""+new URL("single_round_flask_1795512918226-CpkdXl7A.jpg",import.meta.url).href,_e=""+new URL("single_stirring_rod_1795512918612-9lyN0nPF.jpg",import.meta.url).href,ft=""+new URL("single_separatory_funnel_1795512918672-BHXx2Kf2.jpg",import.meta.url).href,ke=""+new URL("single_liebig_condenser_1795512919260-C9LWRj-p.jpg",import.meta.url).href,Ae=""+new URL("single_filter_funnel_1795512920099-D9ZEkGL2.jpg",import.meta.url).href,Ce=""+new URL("single_woulfe_bottle_1795513043152-DkKK5SDM.jpg",import.meta.url).href,ut=""+new URL("single_petri_dish_1795513042757-BlEoMu_B.jpg",import.meta.url).href,yt=""+new URL("single_watch_glass_1795513026995-CoFL8W58.jpg",import.meta.url).href,ht=""+new URL("single_dropper_bottle_1795512967907-CnhUfUjj.jpg",import.meta.url).href,bt=""+new URL("single_porcelain_crucible_1795513043279-DfvUNy1a.jpg",import.meta.url).href,wt=""+new URL("single_desiccator_1795514960766-DVv4fh7n.jpg",import.meta.url).href,vt=""+new URL("single_alcohol_lamp_1795514961855-BPRuMfkE.jpg",import.meta.url).href,xt=""+new URL("single_mortar_pestle_1795514961194-NUD8UzZY.jpg",import.meta.url).href,ye=""+new URL("single_crystallizer_1795514963145-B3-55ssl.jpg",import.meta.url).href,$t=""+new URL("single_buchner_funnel_1795514963001-wMdbtXyG.jpg",import.meta.url).href,Z=""+new URL("single_reagent_bottle_1795514964089-K37FxTJg.jpg",import.meta.url).href,_t=""+new URL("single_lab_thermometer_1795514962857-BNwHBcFo.jpg",import.meta.url).href,kt=""+new URL("single_kipp_apparatus_1795514964548-CfgpTJzr.jpg",import.meta.url).href,At=""+new URL("single_microscope_slides_1795514964018-B78Zre_K.jpg",import.meta.url).href,Ct=""+new URL("single_evaporating_dish_1795514964378-BndI3G-D.jpg",import.meta.url).href,Tt=[{id:"all",label:"كل النماذج"},{id:"heating_mixing",label:"التسخين والخلط"},{id:"volumetric_measuring",label:"القياس والحجوم"},{id:"titration_pipetting",label:"المعايرة والسحب"},{id:"tubes_rods",label:"الأنابيب والقضبان"},{id:"distillation_separation",label:"التقطير والفصل"},{id:"biology_containers",label:"البيولوجيا والقطارات"}],T=[{id:"beaker_pyrex",nameAr:"بيشر مدرج بيريكس",designationFr:"Bécher gradué en verre borosilicaté (Forme basse)",type:"بيشر",category:"heating_mixing",categoryAr:"أواني التسخين والخلط",image:ct,material:"زجاج البوروسيليكات 3.3 (Pyrex)",capacities:["25 ml","50 ml","100 ml","250 ml","500 ml","1000 ml"],defaultCapacity:"250 ml",precisionClass:"تقريبي (±5% للتحضير والخلط)",thermalResistance:"مقاوم للتسخين المباشر والصدمات الحرارية حتى 500°C",primaryUses:"تحضير المحاليل، إذابة المواد الصلبة، التسخين على موقد أو صفيحة تسخين، وإجراء التفاعلات الكيميائية العامة.",careAndSafety:"يُمنع تسخين البيشر وهو فارغ أو ملامسة قاعه الساخن لسطح مبلل بارد؛ يُغسل بفرشاة ناعمة ويُشطف بالماء المقطر.",defaultUnit:"قطعة",defaultLocation:"خزانة الزجاجيات — الرف A1",suggestedQuantity:10,keywords:["بيشر","becher","bécher","beaker","كأس زجاجي"]},{id:"erlenmeyer_flask",nameAr:"حوجلة مخروطية (إرلنماير)",designationFr:"Fiole d’Erlenmeyer graduée col étroit",type:"حوجلة مخروطية",category:"heating_mixing",categoryAr:"أواني التسخين والخلط",image:we,material:"زجاج البوروسيليكات 3.3 (Pyrex)",capacities:["50 ml","100 ml","250 ml","500 ml","1000 ml"],defaultCapacity:"250 ml",precisionClass:"تقريبي (±5% مع تدريجات بيضاء)",thermalResistance:"مناسب للتسخين والارتداد البخاري حتى 500°C",primaryUses:"المعايرة الحمضية القاعدية (يمنع تناثر القطرات أثناء الرج الدائري)، تسخين المحاليل المتطايرة، وحفظ الأوساط الزرعية.",careAndSafety:"يُرج دائرياً برفق أثناء المعايرة؛ تُغلق بسدادة مطاطية أو بارافيلم عند الحفظ المؤقت فقط بدون تسخين.",defaultUnit:"قطعة",defaultLocation:"خزانة الزجاجيات — الرف A2",suggestedQuantity:8,keywords:["إرلنماير","ارلنماير","مخروطية","erlenmeyer","fiole conique"]},{id:"graduated_cylinder",nameAr:"مخبار مدرج بقاعدة سداسية",designationFr:"Éprouvette graduée sur pied hexagonal",type:"مخبار مدرج",category:"volumetric_measuring",categoryAr:"أدوات القياس والحجوم",image:mt,material:"زجاج البوروسيليكات 3.3 بدرجات زرقاء",capacities:["10 ml","25 ml","50 ml","100 ml","250 ml","500 ml","1000 ml"],defaultCapacity:"100 ml",precisionClass:"Class A / B (دقة قراءة متوسطة وعالية)",thermalResistance:"غير مخصص للتسخين المباشر (الحد الأقصى للغسيل 60°C للحفاظ على المعايرة)",primaryUses:"قياس حجوم السوائل بدقة أكبر من البيشر، تعيين حجم الأجسام الصلبة غير المنتظمة بطريقة الغمر.",careAndSafety:"تُقرأ القيمة عند أسفل الهلال السطحي (Ménisque) على مستوى العين أفقياً؛ يُحفظ واقفاً بقاعدته داخل رف محمي.",defaultUnit:"قطعة",defaultLocation:"خزانة القياسات — الرف B1",suggestedQuantity:8,keywords:["مخبار","مدرج","eprouvette","éprouvette","cylinder"]},{id:"volumetric_flask",nameAr:"حوجلة عيارية بسدادة (ذات معيار)",designationFr:"Fiole jaugée Classe A avec bouchon rodé",type:"دورق عياري",category:"volumetric_measuring",categoryAr:"أدوات القياس والحجوم",image:ve,material:"زجاج البوروسيليكات المصنفر مع سدادة PE/زجاجية",capacities:["25 ml","50 ml","100 ml","250 ml","500 ml","1000 ml"],defaultCapacity:"100 ml",precisionClass:"Class A (±0.10 ml عند 20°C)",thermalResistance:"يُمنع تسخينها تماماً لأن التمدد الحراري يفسد عيار الحجم الدقيق",primaryUses:"تحضير المحاليل القياسية ذات التركيز المولي الدقيق، وعمليات التمديد الكيميائي المعاير.",careAndSafety:"لا تُسخّن ولا تُجفف في الفرن الحراري؛ تُقلب عدة مرات مع الإمساك بالسدادة لمجانسة التركيز.",defaultUnit:"قطعة",defaultLocation:"خزانة القياسات — الرف B2",suggestedQuantity:6,keywords:["عيارية","بمعيار","fiole jaugée","fiole jaugee","volumetric"]},{id:"burette_mohr",nameAr:"سحاحة مدرجة بحنفية للمعايرة",designationFr:"Burette graduée de Mohr avec robinet PTFE",type:"سحاحة",category:"titration_pipetting",categoryAr:"أدوات المعايرة والسحب",image:gt,material:"زجاج بوروسيليكات + حنفية PTFE مقاومة للأحماض والأسس",capacities:["10 ml","25 ml","50 ml"],defaultCapacity:"25 ml",precisionClass:"Class A (±0.05 ml)",thermalResistance:"تُستخدم في درجة حرارة المخبر الاعتيادية (20°C)",primaryUses:"المعايرة اللونية والناقلة والـ pH-مترية، إضافة الحجوم قطرة بقطرة حتى نقطة التكافؤ.",careAndSafety:"تُغسل بالمحلول المعاير قبل التعبئة، يُفرغ الصنبور من فقاعات الهواء، وتُشطف بالماء المقطر فوراً بعد القلويات لتجنب انسداد الصنبور.",defaultUnit:"قطعة",defaultLocation:"حامل السحاحات الرأسي — الرف C1",suggestedQuantity:6,keywords:["سحاحة","موهر","burette","mohr","حنفية"]},{id:"volumetric_pipette",nameAr:"ماصة عيارية (بخط أو خطي عيار)",designationFr:"Pipette jaugée à 1 ou 2 traits (Classe A)",type:"ماصة عيارية",category:"titration_pipetting",categoryAr:"أدوات المعايرة والسحب",image:pt,material:"زجاج البوروسيليكات المقوى عند الفوهة",capacities:["1 ml","2 ml","5 ml","10 ml","20 ml","25 ml"],defaultCapacity:"10 ml",precisionClass:"Class A (±0.02 ml)",thermalResistance:"تُستخدم في درجة حرارة المخبر (20°C) ولا تُسخّن",primaryUses:"أخذ حجم ثابت ومضبوط بدقة متناهية من المحلول الأم لتحضير التمديدات أو المعايرة.",careAndSafety:"يُمنع السحب بالفم منعاً باتاً؛ يجب استعمال إجاصة السحب (Propippette) دائماً.",defaultUnit:"قطعة",defaultLocation:"درج الماصات الأفقي — الرف C2",suggestedQuantity:10,keywords:["ماصة","عيارية","pipette","jaugée","jaugee","بخطين"]},{id:"graduated_pipette",nameAr:"ماصة مدرجة دقيقة",designationFr:"Pipette graduée en verre (0.1 ml div.)",type:"ماصة مدرجة",category:"titration_pipetting",categoryAr:"أدوات المعايرة والسحب",image:xe,material:"زجاج البوروسيليكات الشفاف",capacities:["1 ml","2 ml","5 ml","10 ml","20 ml","25 ml"],defaultCapacity:"10 ml",precisionClass:"Class A (±0.05 ml)",thermalResistance:"درجة حرارة الغرفة (20°C)",primaryUses:"قياس ونقل حجوم متغيرة وصغيرة من السوائل والكواشف في التجارب الكيميائية والبيولوجية.",careAndSafety:"تُستخدم مع إجاصة السحب فقط؛ تُحفظ في وضع أفقي مبطن لحماية الطرف المدبب من الكسر.",defaultUnit:"قطعة",defaultLocation:"درج الماصات الأفقي — الرف C2",suggestedQuantity:12,keywords:["ماصة مدرجة","pipette graduée","pipettes"]},{id:"test_tubes_pyrex",nameAr:"أنابيب اختبار بيريكس",designationFr:"Tubes à essais en verre Pyrex 18×180 mm",type:"أنبوب اختبار",category:"tubes_rods",categoryAr:"الأنابيب والقضبان",image:$e,material:"زجاج البوروسيليكات الحراري 3.3",capacities:["12×100 mm","16×160 mm","18×180 mm (30 ml)","20×200 mm"],defaultCapacity:"18×180 mm",precisionClass:"أنابيب تفاعل قياسية بحافة مدورة",thermalResistance:"مقاومة ممتازة للهب المباشر حتى 500°C عند الإمساك بملقط خشبي",primaryUses:"إجراء اختبارات الكشف عن الشوارد، تسخين كميات صغيرة من المحاليل، ومراقبة التفاعلات السريعة والترسبات.",careAndSafety:"عند التسخين، تُوجّه فوهة الأنبوب بعيداً عن الوجوه بزاوية 45°، وتُوضع في حامل أنابيب بعد التبريد.",defaultUnit:"قطعة",defaultLocation:"خزانة الأنابيب — الرف D1",suggestedQuantity:50,keywords:["أنبوب","انابيب","اختبار","tubes à essais","tube","pyrex"]},{id:"round_bottom_flask",nameAr:"حوجلة كروية القاع للتسخين والتقطير",designationFr:"Ballon à fond rond col court (Verre Pyrex)",type:"حوجلة كروية",category:"heating_mixing",categoryAr:"أواني التسخين والخلط",image:J,material:"زجاج البوروسيليكات المقوى ذو سمك منتظم",capacities:["100 ml","250 ml","500 ml","1000 ml"],defaultCapacity:"250 ml",precisionClass:"تصميم كروي لتوزيع الحرارة بالتساوي",thermalResistance:"مثالي للتسخين في حاضنة التسخين (Chauffe-ballon) أو التقطير تحت الارتداد",primaryUses:"تركيبات التصنيع العضوي (الأسترة، التصبن)، عمليات التقطير البسيط والجزئي، والغليان المنتظم.",careAndSafety:"تُثبّت دائماً بماسك ومقبض معدني على الحامل، وتُضاف حبات الخفان لتنظيم الغليان.",defaultUnit:"قطعة",defaultLocation:"خزانة الزجاجيات — الرف A3",suggestedQuantity:4,keywords:["كروية","حوجلة كروية","ballon","fond rond"]},{id:"glass_stirring_rod",nameAr:"قضبان زجاجية للتحريك",designationFr:"Agitateur / Baguette en verre plein Ø 6 mm",type:"قضيب زجاجي",category:"tubes_rods",categoryAr:"الأنابيب والقضبان",image:_e,material:"زجاج صلب مصقول الأطراف بالنار",capacities:["200×6 mm","250×6 mm","300×8 mm"],defaultCapacity:"250×6 mm",precisionClass:"أطراف ملساء غير حادة",thermalResistance:"مقاوم للحرارة والأحماض المركزة",primaryUses:"تحريك ومجانسة المحاليل، وتوجيه السائل أثناء الصب لمنع تناثره عند الترشيح.",careAndSafety:"يُمنع استعمال مقياس الحرارة بديلاً لقضيب التحريك؛ يُخزن في علبة أفقية مبطنة.",defaultUnit:"قطعة",defaultLocation:"درج الأدوات المساعدة — D2",suggestedQuantity:15,keywords:["قضيب","قضبان","تحريك","baguette","agitateur"]},{id:"separatory_funnel",nameAr:"حباب الإبانة (قمع الفصل)",designationFr:"Ampoule à décanter piriforme avec robinet",type:"قمع فصل",category:"distillation_separation",categoryAr:"أدوات التقطير والفصل",image:ft,material:"زجاج البوروسيليكات + صنبور PTFE وسدادة مصنفرة",capacities:["125 ml","250 ml","500 ml","1000 ml"],defaultCapacity:"250 ml",precisionClass:"مدرج لتقدير حجم الأطوار السائلة",thermalResistance:"درجة حرارة الغرفة (بدون تسخين)",primaryUses:"فصل السوائل غير الممتزجة (ماء/زيت أو الاستخلاص بالمذيبات العضوية) في دروس الكيمياء العضوية والفيزياء.",careAndSafety:"أثناء الرج يجب تنفيس الضغط بفتح الصنبور للأعلى دورياً؛ تُرفع السدادة العلوية عند التفريغ.",defaultUnit:"قطعة",defaultLocation:"خزانة الفصل والتقطير — الرف E1",suggestedQuantity:4,keywords:["إبانة","ابانه","فصل","ampoule","décanter","decanter"]},{id:"liebig_condenser",nameAr:"مكثف ليبيق للتقطير (مبرد)",designationFr:"Réfrigérant droit de Liebig à rodage normalisé",type:"مكثف تقطير",category:"distillation_separation",categoryAr:"أدوات التقطير والفصل",image:ke,material:"زجاج البوروسيليكات مزدوج الغلاف",capacities:["250 mm","300 mm","400 mm"],defaultCapacity:"250 mm",precisionClass:"وصلات مصنفرة قياسية (19/26 أو 29/32)",thermalResistance:"مقاوم لتدفق الأبخرة الساخنة والماء البارد",primaryUses:"تكثيف الأبخرة أثناء التقطير البسيط والتقطير المائي للزيوت العطرية وتجارب الارتداد.",careAndSafety:"يدخل ماء التبريد دائماً من الفوهة السفلى ويخرج من العليا لضمان امتلاء الغلاف؛ تُشحّم الوصلات المصنفرة بانتظام.",defaultUnit:"قطعة",defaultLocation:"خزانة الفصل والتقطير — الرف E2",suggestedQuantity:3,keywords:["مكثف","مبرد","ليبيق","تبريد","réfrigérant","refrigerant","liebig"]},{id:"filter_funnel",nameAr:"قمع ترشيح زجاجي",designationFr:"Entonnoir analytique en verre tige courte/longue",type:"قمع",category:"distillation_separation",categoryAr:"أدوات التقطير والفصل",image:Ae,material:"زجاج البوروسيليكات زاوية 60°",capacities:["Ø 60 mm","Ø 75 mm","Ø 100 mm"],defaultCapacity:"Ø 75 mm",precisionClass:"زاوية مخروطية قياسية 60° لورق الترشيح",thermalResistance:"يتحمل المحاليل الدافئة والأحماض",primaryUses:"فصل الرواسب الصلبة عن المحاليل باستخدام ورق الترشيح، ونقل السوائل والمساحيق إلى الدورق العياري.",careAndSafety:"يُغسل مباشرة بعد ترشيح الرواسب ويوضع على حامل الأقماع عند التشغيل.",defaultUnit:"قطعة",defaultLocation:"خزانة الفصل والتقطير — الرف E1",suggestedQuantity:8,keywords:["قمع","ترشيح","entonnoir","funnel"]},{id:"woulfe_bottle",nameAr:"قارورة وولف بفتحتين (توليد الغازات)",designationFr:"Flacon de Woulfe à 2 ou 3 tubulures en verre",type:"قارورة وولف",category:"distillation_separation",categoryAr:"أدوات التقطير والفصل",image:Ce,material:"زجاج سميك مقاوم للضغط المنخفض",capacities:["250 ml","500 ml"],defaultCapacity:"500 ml",precisionClass:"فتحات قياسية للسدادات المثقوبة",thermalResistance:"استخدام في درجة حرارة الغرفة أو تسخين لطيف",primaryUses:"توليد وغسل الغازات المخبرية (ثنائي أكسيد الكربون، ثنائي الهيدروجين) وتجارب الفصل.",careAndSafety:"فحص الشقوق الدقيقة قبل كل تجربة توليد غاز والتأكد من إحكام السدادات والأنابيب الموصولة.",defaultUnit:"قطعة",defaultLocation:"خزانة الفصل والتقطير — الرف E3",suggestedQuantity:3,keywords:["وولف","woulfe","wolf","tubulures"]},{id:"petri_dish",nameAr:"علب بيتري زجاجية",designationFr:"Boîte de Petri en verre borosilicaté Ø 90 mm",type:"علب بيتري",category:"biology_containers",categoryAr:"البيولوجيا والقطارات",image:ut,material:"زجاج البوروسيليكات القابل للتعقيم بالفرن/الأوتوكلاف",capacities:["Ø 80×15 mm","Ø 90×15 mm","Ø 100×20 mm"],defaultCapacity:"Ø 90 mm",precisionClass:"سطح مستوٍ شفاف للملاحظة المجهرية",thermalResistance:"تتحمل التعقيم الحراري الجاف حتى 180°C والبخاري 121°C",primaryUses:"زرع المستعمرات البكتيرية والفطرية، إنبات البذور، وعرض العينات البيولوجية والمعدنية.",careAndSafety:"تُعقم قبل وبعد التجارب الميكروبيولوجية؛ تُحفظ أزواج القاعدة والغطاء معاً لتفادي الخدوش.",defaultUnit:"قطعة",defaultLocation:"خزانة علوم الطبيعة والحياة — الرف F1",suggestedQuantity:12,keywords:["بيتري","بيتر","petri","علب"]},{id:"watch_glass",nameAr:"زجاجة ساعة",designationFr:"Verre de montre concave Ø 80 mm",type:"زجاجة ساعة",category:"biology_containers",categoryAr:"البيولوجيا والقطارات",image:yt,material:"زجاج مصقول الحواف عالي النقاء",capacities:["Ø 60 mm","Ø 80 mm","Ø 100 mm"],defaultCapacity:"Ø 80 mm",precisionClass:"تقعّر منتظم لوزن وتبخير العينات",thermalResistance:"مقاومة للتسخين غير المباشر على حمام مائي",primaryUses:"وزن المواد الكيميائية الصلبة على الميزان الإلكتروني، تغطية البيشر، وتبخير قطرات المحاليل لملاحظة البلورات.",careAndSafety:"لا توضع مباشرة فوق اللهب المكشوف؛ تُمسح بورق ناعم خالٍ من الوبر قبل الوزن.",defaultUnit:"قطعة",defaultLocation:"درج أدوات الوزن والملاحظة — F2",suggestedQuantity:10,keywords:["ساعة","زجاجة ساعة","verre de montre","watch glass"]},{id:"dropper_bottle",nameAr:"قارورة تقطير كاشف (عادي / عسلي)",designationFr:"Flacon compte-gouttes en verre avec pipette intégrée",type:"قارورة تقطير",category:"biology_containers",categoryAr:"البيولوجيا والقطارات",image:ht,material:"زجاج شفاف أو زجاج عسلي واقٍ من الأشعة فوق البنفسجية",capacities:["30 ml","60 ml","125 ml"],defaultCapacity:"125 ml",precisionClass:"رأس قطارة قياسي معاير",thermalResistance:"حفظ في درجة حرارة الغرفة بعيداً عن أشعة الشمس",primaryUses:"تخزين وصرف الكواشف الملونة والمشعرات (أزرق البروموثيمول، الفينولفتالين، ماء اليود، نترات الفضة بالزجاج العسلي).",careAndSafety:"يُلصق اسم الكاشف ورمز الخطر GHS على القارورة؛ تُغسل القطارة المطاطية وتُبدل عند تلفها.",defaultUnit:"قطعة",defaultLocation:"رفوف الكواشف الجاهزة — الرف F3",suggestedQuantity:12,keywords:["قطارة","تقطير","قارورة","compte gouttes","compte-gouttes","flacon","dropper"]},{id:"porcelain_crucible",nameAr:"جفنة خزفية بغطاء للتسخين الشديد",designationFr:"Creuset en porcelaine réfractaire avec couvercle",type:"جفنة خزفية",category:"biology_containers",categoryAr:"البيولوجيا والقطارات",image:bt,material:"خزف مخبري مزجج مقاوم للحرارة العالية",capacities:["25 ml","30 ml","50 ml"],defaultCapacity:"30 ml",precisionClass:"خزف حراري قياسي",thermalResistance:"يتحمل درجات حرارة قصوى حتى 1100°C في موقد بنزن أو فرن الترميد",primaryUses:"حرق وترميـد العينات الصلبة، تسخين الأملاح المائية لنزع ماء التبلور، وصهر بعض المواد.",careAndSafety:"تُمسك بملقط معدني خاص وتُبرّد داخل مجفف (Dessiccateur) قبل وزنها؛ يُمنع غسلها وهي ساخنة.",defaultUnit:"قطعة",defaultLocation:"خزانة التسخين — الرف A4",suggestedQuantity:6,keywords:["جفنة","بوتقة","خزف","creuset","porcelaine","crucible"]}];function Se(i,r,n){const t=`${i||""} ${r||""} ${n||""}`.toLowerCase();for(const a of T)if(a.keywords.some(c=>t.includes(c.toLowerCase()))||t.includes(a.nameAr.toLowerCase())||t.includes(a.type.toLowerCase()))return a;return t.includes("verre")||t.includes("كأس"),T[0]}const Be=[{id:"flat_bottom_flask",nameAr:"حوجلة مسطحة القاع",designationFr:"Ballon à fond plat en verre borosilicaté",type:"حوجلة مسطحة القاع",categoryAr:"أواني التسخين والخلط",image:J,capacities:["100 ml","250 ml","500 ml","1000 ml"],unit:"قطعة",location:"خزانة الزجاجيات — الرف A3",suggestedQuantity:6,notes:"زجاج البوروسيليكات 3.3؛ تُستعمل لحفظ وغلي المحاليل مع إمكانية وضعها مباشرة على الطاولة.",keywords:["مسطحة القاع","fond plat"]},{id:"distillation_flask_side_arm",nameAr:"حوجلة تقطير بذراع جانبي",designationFr:"Ballon à distiller à tubulure latérale (Pyrex)",type:"حوجلة تقطير",categoryAr:"أدوات التقطير والفصل",image:J,capacities:["250 ml","500 ml"],unit:"قطعة",location:"خزانة الفصل والتقطير — الرف E2",suggestedQuantity:3,notes:"تُثبّت بماسك على الحامل وتوصل بالمكثف عبر الذراع الجانبي مع استعمال حبات الخفان.",keywords:["حوجلة تقطير","ذراع جانبي","ballon à distiller"]},{id:"buchner_vacuum_flask",nameAr:"حوجلة الترشيح بالشفط (تحت الفراغ)",designationFr:"Fiole à vide / Erlenmeyer à tubulure latérale",type:"حوجلة ترشيح بالشفط",categoryAr:"أدوات التقطير والفصل",image:we,capacities:["250 ml","500 ml","1000 ml"],unit:"قطعة",location:"خزانة الفصل والتقطير — الرف E1",suggestedQuantity:4,notes:"زجاج سميك مقاوم للضغط المنخفض؛ تُستعمل مع قمع بوخنر ومضخة الشفط المائية.",keywords:["ترشيح بالشفط","تحت الفراغ","fiole à vide","fiole a vide"]},{id:"buchner_funnel_porcelain",nameAr:"قمع بوخنر خزفي للترشيح بالشفط",designationFr:"Entonnoir Büchner en porcelaine perforée",type:"قمع بوخنر",categoryAr:"أدوات التقطير والفصل",image:$t,capacities:["Ø 70 mm","Ø 90 mm","Ø 110 mm"],unit:"قطعة",location:"خزانة الفصل والتقطير — الرف E1",suggestedQuantity:4,notes:"يوضع قرص ورق الترشيح مطابقاً لقطر القمع مع حلقة مطاطية محكمة فوق حوجلة الفراغ.",keywords:["بوخنر","büchner","buchner"]},{id:"allihn_condenser",nameAr:"مكثف كروي للارتداد (أليهن)",designationFr:"Réfrigérant à boules d’Allihn à rodage normalisé",type:"مكثف كروي",categoryAr:"أدوات التقطير والفصل",image:ke,capacities:["300 mm","400 mm"],unit:"قطعة",location:"خزانة الفصل والتقطير — الرف E2",suggestedQuantity:3,notes:"مخصص للتسخين بالارتداد (Reflux) في الكيمياء العضوية؛ يدخل ماء التبريد من الأسفل ويخرج من الأعلى.",keywords:["مكثف كروي","أليهن","allihn","à boules"]},{id:"drechsel_gas_wash_bottle",nameAr:"قارورة غسل الغازات (دريشل)",designationFr:"Flacon laveur de gaz de Drechsel en verre",type:"قارورة غسل غازات",categoryAr:"أدوات التقطير والفصل",image:Ce,capacities:["250 ml","500 ml"],unit:"قطعة",location:"خزانة الفصل والتقطير — الرف E3",suggestedQuantity:3,notes:"لتنقية الغازات أو الكشف عنها عبر تمريرها داخل محلول كاشف؛ يُراعى اتجاه الدخول والخروج.",keywords:["دريشل","غسل الغازات","drechsel","laveur de gaz"]},{id:"kipp_gas_generator",nameAr:"جهاز كيب لتوليد الغازات",designationFr:"Appareil de Kipp en verre borosilicaté",type:"جهاز كيب",categoryAr:"أدوات التقطير والفصل",image:kt,capacities:["500 ml","1000 ml"],unit:"قطعة",location:"خزانة الفصل والتقطير — الرف E3",suggestedQuantity:2,notes:"تُشحّم الوصلات المصنفرة جيداً وتُفحص السدادات قبل تحضير غازات H2 أو CO2.",keywords:["كيب","kipp"]},{id:"crystallizer_dish",nameAr:"حوض التبلور الزجاجي",designationFr:"Cristallisoir en verre borosilicaté sans/avec bec",type:"حوض تبلور",categoryAr:"زجاجيات عامة وحفظ الكواشف",image:ye,capacities:["250 ml (Ø 95 mm)","500 ml (Ø 115 mm)","1000 ml (Ø 140 mm)"],unit:"قطعة",location:"خزانة الزجاجيات — الرف B3",suggestedQuantity:6,notes:"يُستعمل لتبلور الأملاح وتحضير الحمامات المائية والتجارب الكهربائية والكيميائية.",keywords:["تبلور","cristallisoir"]},{id:"glass_desiccator",nameAr:"مجفف زجاجي بغطاء وصفيحة خزفية",designationFr:"Dessiccateur en verre avec plaque en porcelaine",type:"مجفف زجاجي",categoryAr:"زجاجيات عامة وحفظ الكواشف",image:wt,capacities:["Ø 150 mm","Ø 200 mm","Ø 250 mm"],unit:"قطعة",location:"خزانة الحفظ الجاف — الرف B4",suggestedQuantity:2,notes:"تُشحّم حافة الغطاء بالفازلين السيليكوني ويُفتح الغطاء بالانزلاق الأفقي لا بالرفع العمودي.",keywords:["مجفف","dessiccateur","desiccator"]},{id:"glass_water_trough",nameAr:"حوض زجاجي للتجارب (تجميع الغازات / البصريات)",designationFr:"Cuve en verre à parois parallèles",type:"حوض زجاجي",categoryAr:"زجاجيات عامة وحفظ الكواشف",image:ye,capacities:["سعة 2 L","سعة 4 L"],unit:"قطعة",location:"خزانة الزجاجيات — الرف B4",suggestedQuantity:4,notes:"يُحمل من القاعدة بكلتا اليدين ويُفرغ ويجفف بعد تجارب جمع الغازات بالإزاحة المائية.",keywords:["حوض زجاجي","cuve en verre"]},{id:"reagent_bottle_clear",nameAr:"قارورة حفظ الكواشف بسدادة مصنفرة (شفافة)",designationFr:"Flacon de réactif en verre clair à bouchon rodé",type:"قارورة كواشف",categoryAr:"زجاجيات عامة وحفظ الكواشف",image:Z,capacities:["125 ml","250 ml","500 ml","1000 ml"],unit:"قطعة",location:"رفوف الكواشف الجاهزة — الرف F3",suggestedQuantity:10,notes:"يُلصق ملصق اسم المحلول وتركيزه وتاريخ التحضير ورمز الخطر GHS بشكل واضح.",keywords:["قارورة حفظ","قارورة كواشف","flacon de réactif","bouchon rodé"]},{id:"reagent_bottle_amber",nameAr:"قارورة حفظ الكواشف بسدادة مصنفرة (عسلية معتمة)",designationFr:"Flacon de réactif en verre ambré à bouchon rodé",type:"قارورة كواشف عسلية",categoryAr:"زجاجيات عامة وحفظ الكواشف",image:Z,capacities:["125 ml","250 ml","500 ml","1000 ml"],unit:"قطعة",location:"رفوف الكواشف الحساسة للضوء — الرف F3",suggestedQuantity:10,notes:"مخصصة لحفظ المحاليل الحساسة للضوء مثل نترات الفضة وماء اليود وبرمنغنات البوتاسيوم.",keywords:["عسلية","معتمة","ambré","ambre"]},{id:"pycnometer_glass",nameAr:"بكنومتر زجاجي لقياس الكتلة الحجمية",designationFr:"Pycnomètre en verre calibré avec bouchon capillaire",type:"بكنومتر",categoryAr:"أدوات القياس والحجوم",image:ve,capacities:["25 ml","50 ml"],unit:"قطعة",location:"خزانة القياسات — الرف B2",suggestedQuantity:4,notes:"أداة دقيقة لتعيين الكتلة الحجمية والكثافة للسوائل؛ يُجفف خارجياً بمنديل قبل الوزن.",keywords:["بكنومتر","pycnomètre","pycnometer"]},{id:"weighing_bottle_glass",nameAr:"قنينة وزن زجاجية بسدادة مصنفرة",designationFr:"Flacon à peser (Pèse-filtre) à bouchon rodé",type:"قنينة وزن",categoryAr:"أدوات القياس والحجوم",image:Z,capacities:["30 ml","50 ml"],unit:"قطعة",location:"درج أدوات الوزن والملاحظة — F2",suggestedQuantity:6,notes:"لوزن المواد الماصة للرطوبة أو المتطايرة بدقة على الميزان التحليلي.",keywords:["قنينة وزن","flacon à peser","pèse-filtre"]},{id:"lab_glass_thermometer",nameAr:"مقياس حرارة مخبري زجاجي",designationFr:"Thermomètre de laboratoire en verre gradué",type:"مقياس حرارة زجاجي",categoryAr:"أدوات القياس والحجوم",image:_t,capacities:["-10°C إلى +110°C","-10°C إلى +250°C"],unit:"قطعة",location:"درج أدوات القياس — B3",suggestedQuantity:10,notes:"يُمنع استعماله للتحريك؛ يُحفظ في غلافه الواقي أفقياً بعيداً عن الصدمات.",keywords:["مقياس حرارة","محرار","thermomètre","thermometer"]},{id:"side_arm_test_tube",nameAr:"أنبوب اختبار بذراع جانبي لتوليد الغازات",designationFr:"Tube à essais à dégagement latéral (Pyrex)",type:"أنبوب اختبار جانبي",categoryAr:"الأنابيب والقضبان",image:$e,capacities:["18×180 mm","20×200 mm"],unit:"قطعة",location:"خزانة الأنابيب — الرف D1",suggestedQuantity:12,notes:"لتوليد وتمرير الغازات عبر أنبوب توصيل مطاطي؛ يُثبت بملقط خشبي أو حامل معدني.",keywords:["أنبوب اختبار جانبي","dégagement latéral"]},{id:"pasteur_pipette_glass",nameAr:"ماصة باستور زجاجية (قطارة دقيقة)",designationFr:"Pipette Pasteur en verre étiré",type:"ماصة باستور",categoryAr:"أدوات المعايرة والسحب",image:xe,capacities:["150 mm","230 mm"],unit:"قطعة",location:"درج الماصات الأفقي — الرف C2",suggestedQuantity:25,notes:"تُستعمل لنقل القطرات الدقيقة وتغذية المزارع البيولوجية؛ تُركب عليها حلمة مطاطية.",keywords:["باستور","pasteur"]},{id:"thistle_safety_funnel",nameAr:"أنبوب أمان بقمع طويل (لتوليد الغازات)",designationFr:"Tube à entonnoir / Tube de sûreté en verre",type:"أنبوب أمان",categoryAr:"الأنابيب والقضبان",image:Ae,capacities:["300 mm"],unit:"قطعة",location:"درج الأدوات المساعدة — D2",suggestedQuantity:6,notes:"يُغمر طرفه السفلي في السائل داخل القارورة لمنع تسرب الغاز وضبط الضغط.",keywords:["أنبوب أمان","tube à entonnoir","sûreté"]},{id:"bent_glass_delivery_tubes",nameAr:"أنابيب توصيل زجاجية مثنية بزاوية",designationFr:"Tubes de dégagement coudés en verre (Ø 6-8 mm)",type:"أنبوب توصيل زجاجي",categoryAr:"الأنابيب والقضبان",image:_e,capacities:["زاوية 90°","حرف U"],unit:"قطعة",location:"درج الأدوات المساعدة — D2",suggestedQuantity:15,notes:"تُرطب أو تُدهن بالجليسرول عند إدخالها في السدادات المطاطية المثقوبة لتفادي الكسر.",keywords:["أنبوب توصيل","أنابيب توصيل","coudés","dégagement"]},{id:"glass_alcohol_lamp",nameAr:"مصباح كحولي زجاجي بفتيل وغطاء",designationFr:"Lampe à alcool en verre avec mèche et capuchon",type:"مصباح كحولي",categoryAr:"أواني التسخين والخلط",image:vt,capacities:["100 ml","150 ml","250 ml"],unit:"قطعة",location:"خزانة التسخين — الرف A4",suggestedQuantity:8,notes:"يُملأ بالكحول الإيثيلي حتى ثلثيه فقط ويُطفأ بالغطاء المخصص دون نفخ.",keywords:["مصباح كحولي","lampe à alcool","alcohol lamp"]},{id:"porcelain_evaporating_dish",nameAr:"جفنة تبخير خزفية بفوهة صب",designationFr:"Capsule d’évaporation en porcelaine à fond plat/rond",type:"جفنة تبخير",categoryAr:"أواني التسخين والخلط",image:Ct,capacities:["50 ml","100 ml","150 ml"],unit:"قطعة",location:"خزانة التسخين — الرف A4",suggestedQuantity:8,notes:"لتبخير المحاليل والحصول على البلورات الجافة؛ تُمسك بملقط وتُترك لتبرد قبل الغسل.",keywords:["جفنة تبخير","تبخير","capsule","évaporation","evaporating"]},{id:"porcelain_mortar_pestle",nameAr:"هاون ومدقة خزفية للسحق",designationFr:"Mortier et pilon en porcelaine non vernissée intérieurement",type:"هاون ومدقة",categoryAr:"زجاجيات عامة وحفظ الكواشف",image:xt,capacities:["Ø 90 mm","Ø 120 mm","Ø 150 mm"],unit:"قطعة",location:"خزانة التحضير — الرف A4",suggestedQuantity:6,notes:"لسحق الأملاح والعينات الصلبة؛ يُمنع سحق المواد المؤكسدة مع المختزلة معاً.",keywords:["هاون","مدقة","mortier","pilon","mortar"]},{id:"microscope_slides_covers",nameAr:"شرائح مجهرية وغطاء شرائح زجاجية",designationFr:"Lames porte-objet et lamelles couvre-objet en verre",type:"شرائح مجهرية",categoryAr:"البيولوجيا والقطارات",image:At,capacities:["علبة 50 قطعة","علبة 100 قطعة"],unit:"علبة",location:"خزانة علوم الطبيعة والحياة — الرف F1",suggestedQuantity:10,notes:"شرائح رقيقة هشة للفحص المجهري؛ تُمسك من الحواف وتُنظف بورق ناعم.",keywords:["شرائح","شريحة","لآمل","lames","lamelles","slides"]}],St=[...T.flatMap(i=>i.capacities.map(r=>({id:`${i.id}__${r}`,nameAr:`${i.nameAr} ${r}`,designationFr:`${i.designationFr} (${r})`,capacity:r,type:i.type,categoryAr:i.categoryAr,image:i.image,unit:i.defaultUnit,location:i.defaultLocation,suggestedQuantity:i.suggestedQuantity,notes:i.careAndSafety}))),...Be.flatMap(i=>i.capacities.map(r=>({id:`${i.id}__${r}`,nameAr:`${i.nameAr} ${r}`,designationFr:`${i.designationFr} (${r})`,capacity:r,type:i.type,categoryAr:i.categoryAr,image:i.image,unit:i.unit,location:i.location,suggestedQuantity:i.suggestedQuantity,notes:i.notes})))];function Qt(i,r,n,t){if(t){const c=St.find(p=>p.id===t);if(c)return c.image}const a=`${i||""} ${r||""} ${n||""}`.toLowerCase().trim();if(!a)return T[0].image;for(const c of Be)if(c.keywords.some(p=>a.includes(p.toLowerCase()))||a.includes(c.nameAr.toLowerCase())||a.includes(c.type.toLowerCase()))return c.image;return Se(i,r,n).image}function he(i,r,n){const t=n!=null&&n.settings?{...F,...n.settings,institution:{...F.institution,...n.settings.institution},layout:{...F.layout,...n.settings.layout},appearance:{...F.appearance,...n.settings.appearance},signatures:{...F.signatures,...n.settings.signatures}}:F,a={...Je,accentTheme:"ministry_green",...(n==null?void 0:n.cardOptions)||{}},c=t.layout.paperSize||"a5",p=t.layout.orientation&&t.layout.orientation!=="auto"?t.layout.orientation:"portrait",{widthMm:x,heightMm:w}=it(c,p),y=t.layout.margins||"standard",d=y==="compact"?4:y==="spacious"?8.5:6,u=Math.max(0,Math.min(20,t.layout.gutterMm||0)),$=Math.max(1,Math.min(5,t.layout.copies||1)),P=t.layout.fontSizeScale==="small"?.88:t.layout.fontSizeScale==="large"?1.12:1,M=(t.layout.customScalePercent||100)/100,_=Number((P*M).toFixed(3)),k=Number((5.9*Math.max(.95,Math.min(1.15,_))).toFixed(2)),l=f=>`${(f*_).toFixed(2)}pt`,A=t.layout.lineHeight==="compact"?"1.25":t.layout.lineHeight==="relaxed"?"1.65":"1.42",C=t.layout.fontFamily||"Cairo",b=C==="ManaraDocs"?"'ManaraDocs', 'ManaraDocsAmatti', 'Cairo', 'Amiri', sans-serif":C==="Amiri"?"'Amiri', 'Cairo', serif":C==="system"?"system-ui, -apple-system, 'Segoe UI', Tahoma, sans-serif":"'Cairo', 'Amiri', sans-serif",S=t.appearance.colorMode||"color",e=S==="blackAndWhite",z=S==="grayscale",h=a.accentTheme==="chemical_blue"?{primary:"#0f4c6e",primaryDark:"#09354d",primarySoft:"#eef5f9",pillBorder:"#93c5fd",fieldBg:"#f0f7fb",initialRowBg:"#f0fdf4",carryRowBg:"#f8fafc"}:a.accentTheme==="slate_dark"?{primary:"#334155",primaryDark:"#0f172a",primarySoft:"#f1f5f9",pillBorder:"#cbd5e1",fieldBg:"#f8fafc",initialRowBg:"#f1f5f9",carryRowBg:"#f8fafc"}:{primary:"#2b3d22",primaryDark:"#1d2b16",primarySoft:"#eef3ea",pillBorder:"#b7c9aa",fieldBg:"#f5f8f2",initialRowBg:"#f5f8f2",carryRowBg:"#fafbf9"},o=e?{primary:"#000000",primaryDark:"#000000",primarySoft:"#ffffff",pillBorder:"#000000",fieldBg:"#ffffff",secondary:"#111111",borderColor:"#000000",stripBg:"#ffffff",stripText:"#000000",thBg:"#f2f2f2",zebraBg:"#ffffff",initialRowBg:"#f5f5f5",carryRowBg:"#f5f5f5",goodBg:"#ffffff",goodText:"#000000",goodBorder:"#000000",warnBg:"#ffffff",warnText:"#000000",warnBorder:"#000000",dangerBg:"#ffffff",dangerText:"#000000",dangerBorder:"#000000"}:z?{primary:"#262626",primaryDark:"#111111",primarySoft:"#efefef",pillBorder:"#a3a3a3",fieldBg:"#f5f5f5",secondary:"#404040",borderColor:"#9ca3af",stripBg:"#374151",stripText:"#ffffff",thBg:"#ebebeb",zebraBg:"#f7f7f7",initialRowBg:"#efefef",carryRowBg:"#f5f5f5",goodBg:"#f4f4f5",goodText:"#171717",goodBorder:"#a3a3a3",warnBg:"#f4f4f5",warnText:"#171717",warnBorder:"#737373",dangerBg:"#e5e5e5",dangerText:"#111111",dangerBorder:"#525252"}:{primary:h.primary,primaryDark:h.primaryDark,primarySoft:h.primarySoft,pillBorder:h.pillBorder,fieldBg:h.fieldBg,secondary:"#5c6146",borderColor:"#d2d8ce",stripBg:h.primary,stripText:"#ffffff",thBg:h.primarySoft,zebraBg:"#f8fafc",initialRowBg:h.initialRowBg,carryRowBg:h.carryRowBg,goodBg:"#ecfdf5",goodText:"#065f46",goodBorder:"#a7f3d0",warnBg:"#fffbeb",warnText:"#92400e",warnBorder:"#fde68a",dangerBg:"#fef2f2",dangerText:"#991b1b",dangerBorder:"#fecaca"},B=t.appearance.borderStyle||"standard",g=!!(t.appearance.highContrastBorders||B==="high_contrast"||e),X=B==="double_official"?`3.5px double ${o.primaryDark}`:g?"2px solid #000000":B==="minimal"?`1px solid ${o.borderColor}`:`1.5px solid ${o.primary}`,R=g?"0.9pt solid #000000":`0.6pt solid ${z?"#888888":"#94a38f"}`,Fe=!!t.appearance.tableStriped,E=a.showHeader&&t.institution.headerStyle!=="minimal",G=t.institution.headerStyle||"official",Re=a.showLogo!==!1&&t.institution.showLogo!==!1,N=a.showQrCode!==!1,Le=(r.schoolLogo||t.institution.customLogoUrl||"./ministry-logo.png").trim(),L=a.showStampBox&&t.signatures.reserveStampSpace,D=t.signatures.showSignatures&&a.signersMode!=="none",Ue=(n==null?void 0:n.includeCatalogImage)!==!1&&a.showCatalogImage!==!1,H=!!t.appearance.showPrintDateTime,Y=!!t.appearance.showPageNumbers,ee=s(rt(t)),je=new Date().toLocaleDateString("en-GB"),Te=s(`${new Date().toLocaleDateString("ar-DZ")} · ${new Date().toLocaleTimeString("ar-DZ",{hour:"2-digit",minute:"2-digit"})}`),te=s(Xe(r.schoolName||t.institution.school||"المؤسسة التربوية",r.commune??t.institution.commune??"")),Qe=s(r.directorate||t.institution.directorate||"مديرية التربية");s(r.academicYear||t.institution.academicYear||et(new Date,!0));const Ie=s(r.fiscalYear||t.institution.fiscalYear||be()||tt()),Pe=s((a.officerTitleOverride||"").trim()||ot(r.officerRank,r.officerRankCandidates)),ae=s((a.directorTitleOverride||"").trim()||nt(r.educationLevel,r.schoolName)),ie=a.sides!=="back",re=a.sides!=="front",O=[];i.forEach((f,m)=>{for(let U=0;U<$;U++)O.push({entry:f,sourceIndex:m,copyIndex:U})});const Me=(ie?1:0)+(re?1:0),ze=Math.max(1,O.length*Me);let oe=0;const ne=st({paperSize:c,orientation:p,ghsCount:0,showHeader:E,showSafetyStrip:a.showSafetyStrip,showGhs:!1,showSafetyRules:a.showSafetyRules,showFiscalClose:a.showFiscalClose,showSignatures:D,margins:y,hasFooter:H||Y,fontScale:_}),Ee=O.map(({entry:{item:f,matched:m},sourceIndex:U,copyIndex:Ge})=>{const q=`5.10.2-${String(U+1).padStart(3,"0")}${$>1?`-${Ge+1}`:""}`,W=f.status||"جيدة",Ne=W==="جيدة"?"status-good":W==="تحتاج إصلاح"?"status-warn":"status-danger",Q=Number(f.quantity??m.suggestedQuantity??0),v=f.unit||m.defaultUnit||"قطعة",K=f.location||m.defaultLocation||"خزانة الزجاجيات",De=f.notes&&f.notes.trim().length>0?f.notes.trim():`${m.careAndSafety} (${m.thermalResistance})`,I=f.nameAr||m.nameAr,se=f.designationFr||m.designationFr,le=f.type||m.type,He=m.material.includes("Pyrex")?"Pyrex 3.3":m.material,Ye=`GLASS|${q}|${I}|${se}|${Q}${v}|${K}`,de=N?lt(Ye,54):"",Oe=a.showInitialStockRow?`
          <tr class="initial-stock">
            <td class="mono">${je}</td>
            <td>—</td>
            <td>—</td>
            <td>رصيد أول المدة</td>
            <td>—</td>
            <td>—</td>
            <td class="mono">${s(Q)}</td>
            <td class="bold mono">${s(Q)}</td>
            <td>رصيد مخزني ابتدائي</td>
          </tr>
        `:"<tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>",qe=a.showInitialStockRow?`
          <tr class="initial-stock">
            <td colspan="5">المجموع المنقول من وجه البطاقة</td>
            <td></td>
            <td></td>
            <td class="bold">..........</td>
            <td>نقل ←</td>
          </tr>
        `:"<tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>",ce=j=>!H&&!Y?"":(oe+=1,`
          <div class="pcard-footer">
            <span>${H?`طُبع بتاريخ: ${Te}`:te}</span>
            <span>${Y?`بطاقة ${oe} من ${ze} (${j})`:j}</span>
          </div>
        `),me=()=>ee?`<div class="pcard-watermark"><span>${ee}</span></div>`:"",We=()=>{if(!D)return"";const j=a.signersMode==="both"||a.signersMode==="officer_only",ge=a.signersMode==="both"||a.signersMode==="director_only";return`
          <div class="signatures-strip ${(j?1:0)+(ge?1:0)==1?"single-signer":""}">
            ${j?`
              <div class="sig-box">
                <div class="sig-title">${Pe}</div>
                <div class="sig-sub">${L?"(الختم والإمضاء)":"(الإمضاء)"}</div>
              </div>
            `:""}
            ${ge?`
              <div class="sig-box">
                <div class="sig-title">${ae}</div>
                <div class="sig-sub">${L?"(الختم والإمضاء)":"(الإمضاء)"}</div>
              </div>
            `:""}
          </div>
        `},Ke=ie?`
        <div class="pcard">
          ${me()}
          ${E?`
          <div class="ph-container header-${G}">
            <div class="ph">
              <div class="ph-r">
                <div>${Qe}</div>
                <div>${te}</div>
                <div>مخبر العلوم الفيزيائية والعلوم الطبيعية</div>
              </div>
              <div class="ph-c">
                ${G!=="compact"?`
                  <div>الجمهورية الجزائرية الديمقراطية الشعبية</div>
                  <div>وزارة التربية الوطنية</div>
                `:""}
                ${Re?`<div class="ph-logo-wrap"><img src="${s(Le)}" alt="شعار المؤسسة" class="ph-logo" /></div>`:""}
              </div>
              <div class="ph-l">
                <div class="ph-l-row">
                  ${N?`<div class="ph-qr ${L?"match-stack":"compact"}" title="QR">${de}</div>`:""}
                  <div class="ph-l-stack">
                    <div class="card-ref-pill">بطاقة رقم: <span dir="ltr" class="card-ref-code">${q}</span></div>
                    ${L?'<div class="header-stamp">ختم المؤسسة</div>':""}
                  </div>
                </div>
              </div>
            </div>
          </div>
          `:""}

          ${!E&&N?`
          <div class="pcard-title-row">
            <h1 class="pcard-title">بطاقة مخزون زجاجيات مخبرية  (Fiche de Stock)</h1>
            <div class="ph-qr" title="QR">${de}</div>
          </div>
          `:'<h1 class="pcard-title">بطاقة مخزون زجاجيات مخبرية  (Fiche de Stock)</h1>'}

          <div class="ic-top-row">
            <div class="ic-meta-expressive">
              <div class="ic-field main">
                <span class="l">التسمية بالعربية</span>
                <span class="v">${s(I)}</span>
              </div>
              <div class="ic-field sub">
                <span class="l">DÉSIGNATION</span>
                <span class="v fr">${s(se)}</span>
              </div>
            </div>
            ${Ue&&m.image?`<div class="ic-thumb"><img src="${s(m.image)}" alt="${s(I)}" /></div>`:""}
          </div>

          <div class="ic-grid-info">
            <div class="ic-info-box">
              <span class="l">الصنف / الفئة</span>
              <span class="v">${s(le)}</span>
            </div>
            <div class="ic-info-box">
              <span class="l">مادة الصنع</span>
              <span class="v">${s(He)}</span>
            </div>
            <div class="ic-info-box">
              <span class="l">مكان الحفظ</span>
              <span class="v">${s(K)}</span>
            </div>
            <div class="ic-info-box ${Ne}">
              <span class="l">الحالة الحالية</span>
              <span class="v">${s(W)}</span>
            </div>
          </div>

          ${a.showSafetyStrip?`
          <div class="ic-safety-strip">
            <span><b>وحدة القياس:</b> ${s(v)}</span>
            <span class="sep">|</span>
            <span><b>المواصفات:</b> ${s(m.precisionClass)}</span>
            <span class="sep">|</span>
            <span><b>الرصيد الحالي:</b> ${a.showInitialStockRow?`${s(Q)} ${s(v)}`:`......... ${s(v)}`}</span>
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
                  <th colspan="3" width="22%">الكمية (${s(v)})</th>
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
                ${Oe}
                ${Array(ne.frontBlankRows).fill("<tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>").join("")}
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
          ${ce("الوجه")}
        </div>
      `:"",Ve=a.showSafetyRules||a.showFiscalClose||D,Ze=re?`
        <div class="pcard back">
          ${me()}
          <div class="back-header">
            <span>تتمة حركة مخزون الزجاجيات — ${s(I)}</span>
            <span class="ref">${q} · ${s(le)}</span>
          </div>

          <div class="ic-table-container">
            <table class="ic-tbl">
              <thead>
                <tr>
                  <th rowspan="2" width="13%">التاريخ</th>
                  <th colspan="2" width="15%">سند الطلب</th>
                  <th rowspan="2" width="19%">المصدر / الاستعمال</th>
                  <th rowspan="2" width="9%">الثمن</th>
                  <th colspan="3" width="22%">الكمية (${s(v)})</th>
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
                ${qe}
                ${Array(ne.backBlankRows).fill("<tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>").join("")}
              </tbody>
            </table>
          </div>

          ${Ve?`
          <div class="ic-safety-rules">
            ${a.showSafetyRules?"<h3>إرشادات العناية والحفظ والوقاية من الكسر</h3>":""}
            ${a.showSafetyRules?`
            <div class="rules-box">
              <div><b>الاستعمال البيداغوجي:</b> ${s(m.primaryUses)}</div>
              <div style="margin-top: 3px;">
                <b>شروط الحفظ والسلامة:</b> ${s(De)}
                <span style="margin: 0 8px; opacity: 0.5;">|</span>
                <b>مكان الحفظ:</b> ${s(K)}
              </div>
            </div>
            `:""}
            ${a.showFiscalClose?`
            <div class="fiscal-close-box">
              <div class="fiscal-close-header">
                <span>إطار غلق البطاقة عند نهاية كل سنة مالية</span>
                <span class="fiscal-close-actor">خاص بـ ${ae}</span>
              </div>
              <table class="fiscal-close-tbl">
                <thead>
                  <tr>
                    <th width="28%">السنة المالية</th>
                    <th width="37%">الرصيد عند الغلق (${s(v)})</th>
                    <th width="35%">تاريخ الغلق</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>${Ie}</td><td></td><td>.... / .... / ....</td></tr>
                </tbody>
              </table>
            </div>
            `:""}
            ${We()}
          </div>
          `:""}
          ${ce("الظهر")}
        </div>
      `:"";return`${Ke}${Ze}`}).join("");return`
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
            --primary: ${o.primary};
            --primary-dark: ${o.primaryDark};
            --primary-soft: ${o.primarySoft};
            --secondary: ${o.secondary};
            --border-color: ${o.borderColor};
            --good-bg: ${o.goodBg};
            --good-text: ${o.goodText};
            --warn-bg: ${o.warnBg};
            --warn-text: ${o.warnText};
            --danger-bg: ${o.dangerBg};
            --danger-text: ${o.dangerText};
          }

          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            font-family: ${b};
            direction: rtl;
            background: transparent;
            color: #1e2819;
            line-height: ${A};
            padding: 0;
          }

          .pcard {
            background: #ffffff;
            width: ${x}mm;
            height: ${w}mm;
            margin: 0 auto 14px auto;
            padding: ${d}mm;
            padding-right: ${d+u}mm;
            border-radius: 6px;
            box-shadow: 0 6px 18px rgba(43, 61, 34, 0.12);
            display: flex;
            flex-direction: column;
            border: ${X};
            position: relative;
            overflow: hidden;
            font-family: ${b};
            line-height: ${A};
          }

          .pcard.back {
            border-style: ${B==="double_official"?"double":"dashed"};
            margin-bottom: 18px;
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
            font-size: ${l(36)};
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
            margin: -${d}mm -${d+u}mm 1.5mm -${d}mm;
            padding: ${Math.max(1.8,d*.45)}mm ${d}mm ${Math.max(1.5,d*.38)}mm ${d}mm;
            padding-right: ${d+u}mm;
            border-bottom: 2px solid var(--primary);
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
            font-size: ${l(6.2)};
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
            max-height: ${G==="compact"?"6.8mm":"8mm"};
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
            border: 1px solid ${o.pillBorder};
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
            border: 1px solid ${o.pillBorder};
            padding: 1px 6px;
            border-radius: 4px;
            font-size: ${l(6.2)};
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
            border: 1px dashed ${g?"#000000":"#828c7d"};
            border-radius: 4px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: ${l(5.8)};
            color: ${g?"#111111":o.secondary};
            background: rgba(255, 255, 255, 0.85);
          }

          .pcard-title {
            text-align: center;
            font-size: ${l(11.8)};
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
            background: ${o.fieldBg};
            border-right: 3px solid var(--primary);
            border-top: 1px solid ${o.pillBorder};
            border-bottom: 1px solid ${o.pillBorder};
            border-left: 1px solid ${o.pillBorder};
          }
          .ic-field.sub {
            background: ${e?"#ffffff":"#fafbf9"};
            border-right: 3px solid ${e?"#000000":o.secondary};
            border-top: 1px solid ${g?"#000000":"#e1e6d7"};
            border-bottom: 1px solid ${g?"#000000":"#e1e6d7"};
            border-left: 1px solid ${g?"#000000":"#e1e6d7"};
          }
          .ic-field .l { font-weight: 700; color: ${e?"#000000":o.secondary}; font-size: ${l(7)}; white-space: nowrap; }
          .ic-field .v { font-weight: 800; font-size: ${l(9.2)}; text-align: left; color: #1e2819; }
          .ic-field .v.fr { font-family: sans-serif; font-size: ${l(8)}; direction: ltr; color: #3c4632; }

          .ic-thumb {
            width: 22mm;
            height: 17.5mm;
            border-radius: 6px;
            overflow: hidden;
            border: ${g?"1.5px solid #000000":"1px solid var(--border-color)"};
            background: ${o.fieldBg};
            flex-shrink: 0;
          }
          .ic-thumb img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
            ${e?"filter: grayscale(100%) contrast(125%);":z?"filter: grayscale(100%);":""}
          }

          .ic-grid-info {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 5px;
            margin-bottom: 1.6mm;
          }
          .ic-info-box {
            background: #ffffff;
            border: ${g?"1.2px solid #000000":"1px solid var(--border-color)"};
            border-radius: 5px;
            padding: 3.5px 5px;
            text-align: center;
          }
          .ic-info-box .l {
            display: block;
            font-size: ${l(6)};
            font-weight: 700;
            color: ${e?"#111111":o.secondary};
            margin-bottom: 1px;
          }
          .ic-info-box .v {
            font-weight: 800;
            font-size: ${l(7.2)};
            display: block;
            line-height: 1.25;
            color: #1e2819;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .ic-info-box.status-good { background: var(--good-bg); color: var(--good-text); border-color: ${o.goodBorder}; }
          .ic-info-box.status-good .v { color: var(--good-text); }
          .ic-info-box.status-warn { background: var(--warn-bg); color: var(--warn-text); border-color: ${o.warnBorder}; }
          .ic-info-box.status-warn .v { color: var(--warn-text); }
          .ic-info-box.status-danger { background: var(--danger-bg); color: var(--danger-text); border-color: ${o.dangerBorder}; }
          .ic-info-box.status-danger .v { color: var(--danger-text); }

          .ic-safety-strip {
            background: ${o.stripBg};
            color: ${o.stripText};
            border: ${e?"1.5px solid #000000":"none"};
            border-radius: 5px;
            padding: 4px 8px;
            font-size: ${l(6.9)};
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
            font-size: ${l(7)};
            table-layout: fixed;
          }
          .ic-tbl th, .ic-tbl td { border: ${R}; padding: 1.5px 2.5px; text-align: center; line-height: 1.25; }
          .ic-tbl thead th { height: 4.8mm; }
          .ic-tbl th { background: ${o.thBg} !important; color: var(--primary-dark) !important; font-weight: 800; font-size: ${l(6.4)}; }
          .ic-tbl tbody tr { height: ${k}mm; }
          .ic-tbl tbody td { height: ${k}mm; background: #ffffff; color: #1e2819; }
          ${Fe?`.ic-tbl tbody tr:not(.initial-stock):not(.carry-over):nth-child(even) td { background: ${o.zebraBg}; }`:""}
          .ic-tbl td.mono { font-family: monospace; font-size: ${l(6.8)}; }
          tr.initial-stock td { background: ${o.initialRowBg} !important; font-weight: 700; }
          tr.carry-over td { background: ${o.carryRowBg} !important; font-weight: 700; }
          .bold { font-weight: 900; }

          .back-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 2px solid var(--primary);
            padding-bottom: 4px;
            margin-bottom: 3mm;
            font-weight: 900;
            font-size: ${l(9.5)};
            color: var(--primary-dark);
          }
          .back-header .ref { font-size: ${l(7.5)}; font-family: monospace; color: ${e?"#111111":o.secondary}; direction: ltr; }

          .ic-safety-rules h3 {
            font-size: ${l(8)};
            font-weight: 900;
            color: var(--primary-dark);
            margin-bottom: 4px;
          }
          .rules-box {
            background: ${e?"#ffffff":o.fieldBg};
            border: 1px solid ${g?"#000000":"var(--border-color)"};
            padding: 6px 9px;
            border-radius: 6px;
            font-size: ${l(7)};
            color: ${e?"#000000":"var(--primary-dark)"};
            line-height: ${A};
          }
          .fiscal-close-box {
            margin-top: 6px;
            border: ${g?"1.5px solid #000000":B==="double_official"?"3px double var(--primary)":"1px solid var(--primary)"};
            border-radius: 6px;
            overflow: hidden;
            background: #ffffff;
          }
          .fiscal-close-header {
            background: var(--primary-soft);
            color: var(--primary-dark);
            border-bottom: 1px solid ${g?"#000000":"#cbd5e1"};
            padding: 3px 8px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-size: ${l(7)};
            font-weight: 900;
          }
          .fiscal-close-actor {
            font-size: ${l(6.4)};
            font-weight: 800;
            color: var(--primary);
          }
          .fiscal-close-tbl {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
            font-size: ${l(6.5)};
          }
          .fiscal-close-tbl th,
          .fiscal-close-tbl td {
            border-top: ${R};
            border-left: ${R};
            text-align: center;
            padding: 2px 4px;
          }
          .fiscal-close-tbl th:last-child,
          .fiscal-close-tbl td:last-child {
            border-left: none;
          }
          .fiscal-close-tbl th {
            background: ${e?"#f2f2f2":"#f8fafc"};
            color: #334155;
            font-weight: 800;
            font-size: ${l(6.1)};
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
            border: 1px dashed ${g?"#000000":"#94a3b8"};
            border-radius: 6px;
            background: ${e?"#ffffff":"#fafcf9"};
            padding: 5px 10px 6px 10px;
            min-height: ${L?"21mm":"15mm"};
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            text-align: center;
          }
          .sig-title {
            font-size: ${l(7.6)};
            font-weight: 900;
            color: var(--primary-dark);
            border-bottom: 1px solid ${g?"#000000":"#e2e8f0"};
            padding-bottom: 3px;
          }
          .sig-sub {
            font-size: ${l(6.3)};
            font-weight: 700;
            color: ${e?"#111111":"#64748b"};
            margin-top: auto;
          }

          .pcard-footer {
            margin-top: 2mm;
            padding-top: 1.5mm;
            border-top: 0.6pt solid ${g?"#000000":"#cbd5e1"};
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: ${l(5.8)};
            font-weight: 700;
            color: ${e?"#111111":"#64748b"};
          }

          @media print {
            body { background: white !important; padding: 0 !important; }
            @page { size: ${c} ${p}; margin: 3mm; }
            .pcard {
              width: 100% !important;
              height: calc(${w}mm - 6mm) !important;
              margin: 0 !important;
              border: ${X} !important;
              border-radius: 6px !important;
              box-shadow: none !important;
              page-break-after: always !important;
              padding: ${d}mm !important;
              padding-right: ${d+u}mm !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .pcard.back { border-style: ${B==="double_official"?"double":"dashed"} !important; }
            .pcard:last-child { page-break-after: avoid !important; }
            .ph-container {
              margin: -${d}mm -${d+u}mm 2.5mm -${d}mm;
              padding: ${Math.max(2.5,d*.65)}mm ${d}mm ${Math.max(2,d*.5)}mm ${d}mm;
              padding-right: ${d+u}mm;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .ic-tbl th { background: ${o.thBg} !important; color: var(--primary-dark) !important; border: ${R} !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .ic-tbl td { border: ${R} !important; }
            .ic-safety-strip, .ic-field, .ic-info-box, .rules-box, .card-ref-pill, .sig-box, .fiscal-close-box, .fiscal-close-header, .fiscal-close-tbl th { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          }
        </style>
      </head>
      <body>
        <div id="body">
          ${Ee}
        </div>
      </body>
    </html>
  `}function Bt(i){const r=["#","التسمية بالعربية","DÉSIGNATION","الصنف","الكمية","الوحدة","الحالة","مكان الحفظ"],n=i.map(({item:t,matched:a},c)=>[c+1,t.nameAr||a.nameAr||"—",t.designationFr||a.designationFr||"—",t.type||a.type||"—",Number(t.quantity??a.suggestedQuantity??0),t.unit||a.defaultUnit||"قطعة",t.status||"جيدة",t.location||a.defaultLocation||"خزانة الزجاجيات"]);return{headers:r,rows:n}}function Ft(i,r){return i.map(n=>{const t=n.id&&(r==null?void 0:r[n.id])||Se(n.nameAr,n.designationFr,n.type);return{item:n,matched:t}})}async function It(i){var A,C;let r,n,t,a,c,p,x,w,y,d;if(V.currentUser){const[b,S]=await Promise.allSettled([pe(fe(ue,"settings",V.currentUser.uid)),pe(fe(ue,"users",V.currentUser.uid))]);if(b.status==="fulfilled"&&b.value.exists()){const e=b.value.data();r=e==null?void 0:e.jobTitle,n=(e==null?void 0:e.cycle)||(e==null?void 0:e.educationLevel),t=(e==null?void 0:e.schoolName)||(e==null?void 0:e.school),a=(e==null?void 0:e.schoolLogo)||(e==null?void 0:e.logoUrl)||((C=(A=e==null?void 0:e.printSettings)==null?void 0:A.institution)==null?void 0:C.customLogoUrl),c=(e==null?void 0:e.academicYear)||(e==null?void 0:e.schoolYear),p=e==null?void 0:e.academicYearMode,x=e==null?void 0:e.fiscalYear,w=e==null?void 0:e.fiscalYearMode}if(S.status==="fulfilled"&&S.value.exists()){const e=S.value.data();y=e==null?void 0:e.grade,d=(e==null?void 0:e.educationLevel)||(e==null?void 0:e.cycle)}}const u=typeof window<"u"?localStorage.getItem("algeria_lab_job_title"):null,$=typeof window<"u"?localStorage.getItem("algeria_lab_statutory_grade"):null,P=typeof window<"u"?localStorage.getItem("algeria_lab_grade_name"):null,M=typeof window<"u"?localStorage.getItem("algeria_lab_education_level"):null,_=[r,y,i.userGrade,u,$,P,i.jobTitle],k=_.find(b=>!dt(b))||"";k&&typeof window<"u"&&localStorage.setItem("algeria_lab_job_title",k);const l=n||d||i.educationLevel||M||"";return{schoolName:t||i.schoolName||"المؤسسة التربوية",directorate:i.directorate||"مديرية التربية",commune:i.commune,academicYear:i.academicYear||at(c,p),fiscalYear:i.fiscalYear||be(x,w),officerRank:k,officerRankCandidates:_,educationLevel:l,schoolLogo:i.schoolLogo||a}}function Pt(i){const{items:r,schoolInfo:n,title:t,includeCatalogImage:a,customTemplateMap:c}=i,p=Ft(r,c),{headers:x,rows:w}=Bt(p),y={accentTheme:"ministry_green",showCatalogImage:a!==!1},d=he(p,n,{includeCatalogImage:a,cardOptions:y});return{title:t||`بطاقات مخزون الزجاجيات (${r.length} صنف)`,subtitle:`نموذج بطاقة مخزون الزجاجيات (Fiche de Stock) — ${n.schoolName||"المؤسسة"}`,type:"cards",stockCardKind:"glassware",defaultStockCardOptions:y,customHtml:d,renderCustomHtml:(u,$)=>he(p,n,{includeCatalogImage:a,settings:u,cardOptions:$}),headers:x,rows:w,suggestedPaperSize:"a5",suggestedOrientation:"portrait"}}export{T as G,St as a,Qt as b,Pt as c,Tt as d,Se as f,It as r};
