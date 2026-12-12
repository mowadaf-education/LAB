import { useCallback, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Copy,
  Crosshair,
  Droplets,
  Eye,
  Focus,
  Grid,
  Info,
  Microscope,
  RotateCcw,
  Sliders,
  Sun,
} from 'lucide-react';
import { useRegisterPageAi } from '../context/PageAiContext';
import { cn } from '../lib/utils';

type EyepiecePower = 10 | 16;
type ObjectivePower = 4 | 10 | 40 | 100;
type StainType = 'none' | 'iodine' | 'methylene_blue' | 'methyl_green';
type SlideId = 'onion' | 'elodea' | 'cheek' | 'blood' | 'mitosis' | 'stomata';

interface HotspotAnnotation {
  id: string;
  labelAr: string;
  latinName: string;
  descriptionAr: string;
  xPercent: number;
  yPercent: number;
}

interface SlideDefinition {
  id: SlideId;
  titleAr: string;
  levelAr: string;
  subjectAr: string;
  recommendedStain: StainType;
  recommendedObjective: ObjectivePower;
  prepProtocolAr: string;
  observationGoalAr: string;
  hotspots: HotspotAnnotation[];
}

const SLIDES: SlideDefinition[] = [
  {
    id: 'onion',
    titleAr: 'بشرة البصل (خلايا نباتية)',
    levelAr: '1 ثانوي / 1 متوسط',
    subjectAr: 'البنية المجهرية للخلية النباتية',
    recommendedStain: 'iodine',
    recommendedObjective: 40,
    prepProtocolAr:
      'يُنزع غشاء رقيق من الوجه الداخلي لحرشفة البصل بملقط، ويوضع على صفيحة مع قطرة من ماء اليود لتلوين النواة، ثم يُغطى بساترة دون حبس فقاعات هوائية.',
    observationGoalAr:
      'ملاحظة خلايا متطاولة متراصة ذات أشكال هندسية سداسية، محددة بجدار سيلولوزي سميك، تحتوي على فجوة عصارية كبيرة ونواة مصطبغة بالأصفر البني.',
    hotspots: [
      {
        id: 'cell_wall',
        labelAr: 'الجدار البيكتوسيلولوزي',
        latinName: 'Paroi pectocellulosique',
        descriptionAr: 'غلاف صلب يحيط بالخلية النباتية ويمنحها شكلها الهندسي الثابت وحمايتها.',
        xPercent: 32,
        yPercent: 30,
      },
      {
        id: 'nucleus',
        labelAr: 'النواة',
        latinName: 'Noyau',
        descriptionAr: 'عضية كروية كثيفة تتلون بقوة بماء اليود أو أزرق الميثيلين، وتحتوي على المعلومة الوراثية.',
        xPercent: 56,
        yPercent: 44,
      },
      {
        id: 'vacuole',
        labelAr: 'الفجوة العصارية',
        latinName: 'Vacuole centrale',
        descriptionAr: 'تجويف واسع مملوء بالنسغ يحافظ على انتفاخ الخلية النباتية ويدفع النواة نحو المحيط.',
        xPercent: 48,
        yPercent: 55,
      },
      {
        id: 'cytoplasm',
        labelAr: 'الهيولى المحيطية',
        latinName: 'Cytoplasme',
        descriptionAr: 'طبقة رقيقة محصورة بين الغشاء الهيولي والفجوة العصارية.',
        xPercent: 64,
        yPercent: 62,
      },
    ],
  },
  {
    id: 'elodea',
    titleAr: 'ورقة الألوديا المائي (صانعات خضراء)',
    levelAr: '1 ثانوي / 3 ثانوي',
    subjectAr: 'التركيب الضوئي والحركة الهيولية',
    recommendedStain: 'none',
    recommendedObjective: 40,
    prepProtocolAr:
      'تُؤخذ وريقة فتية من نبات الألوديا المائي وتُوضع مباشرة في قطرة ماء عذب بين صفيحة وساترة دون الحاجة لتلوين اصطناعي بفضل صبغة اليخضور الطبيعية.',
    observationGoalAr:
      'تظهر الخلايا النباتية غنية بالصانعات الخضراء (Chloroplastes) القرصية التي تدور ببطء حول الفجوة المركزية بفعل التيار الهيولي تحت تأثير الضوء.',
    hotspots: [
      {
        id: 'chloroplasts',
        labelAr: 'الصانعات الخضراء',
        latinName: 'Chloroplastes',
        descriptionAr: 'عضيات خضراء تحتوي على اليخضور، وهي مقر عملية التركيب الضوئي وإنتاج المادة العضوية.',
        xPercent: 45,
        yPercent: 41,
      },
      {
        id: 'cell_wall_elodea',
        labelAr: 'الجدار الهيكلي السيلولوزي',
        latinName: 'Paroi cellulosique',
        descriptionAr: 'يفصل الخلايا النباتية المستطيلة المتراصة في نسيج الورقة.',
        xPercent: 28,
        yPercent: 50,
      },
      {
        id: 'vacuole_elodea',
        labelAr: 'الفجوة المركزية',
        latinName: 'Vacuole',
        descriptionAr: 'تشغل مركز الخلية مما يجعل الصانعات الخضراء تترتب على محيطها.',
        xPercent: 54,
        yPercent: 52,
      },
    ],
  },
  {
    id: 'cheek',
    titleAr: 'خلايا مخاطية الفم (خلية حيوانية)',
    levelAr: '1 ثانوي / 1 متوسط',
    subjectAr: 'المقارنة بين الخلية الحيوانية والنباتية',
    recommendedStain: 'methylene_blue',
    recommendedObjective: 40,
    prepProtocolAr:
      'تُكشط بلطف الجهة الداخلية للخد بعود نظيف معقم، يُنشر المسح على صفيحة وتُضاف قطرة من أزرق الميثيلين لإبراز الغشاء والنواة، ثم توضع الساترة.',
    observationGoalAr:
      'خلايا غير منتظمة الشكل (تفتقر للجدار السيلولوزي)، تبدو منفردة أو في تجمعات صغيرة، وتتميز بغشاء هيولي رفيع وهيولى محببة ونواة مركزية زرقاء داكنة.',
    hotspots: [
      {
        id: 'plasma_membrane',
        labelAr: 'الغشاء الهيولي',
        latinName: 'Membrane plasmique',
        descriptionAr: 'غلاف رقيق مرن يحدد الخلية الحيوانية وينظم المبادلات بين الوسط الداخلي والخارجي.',
        xPercent: 40,
        yPercent: 38,
      },
      {
        id: 'animal_nucleus',
        labelAr: 'نواة مركزية واضحة',
        latinName: 'Noyau central',
        descriptionAr: 'تقع غالباً في وسط الخلية الحيوانية وتأخذ لوناً أزرق داكناً عند المعالجة بأزرق الميثيلين.',
        xPercent: 50,
        yPercent: 48,
      },
      {
        id: 'animal_cytoplasm',
        labelAr: 'الهيولى (السيتوبلازم)',
        latinName: 'Cytoplasme',
        descriptionAr: 'وسط هلامي شفاف نسبياً يملأ الخلية وتسبح فيه العضيات الخلوية.',
        xPercent: 57,
        yPercent: 56,
      },
    ],
  },
  {
    id: 'blood',
    titleAr: 'لطاخة دموية للإنسان',
    levelAr: '4 متوسط / 2 ثانوي',
    subjectAr: 'مكونات الدم والخلايا المناعية',
    recommendedStain: 'methylene_blue',
    recommendedObjective: 100,
    prepProtocolAr:
      'لطاخة دموية محضرة ومثبتة مسبقاً ومصبوغة بملون ماي-غرونوالد جيمزا (MGG). يُنصح باستعمال العدسة الغمرية 100× مع قطرة زيت الأرز لمراقبة فصوص الكريات البيضاء.',
    observationGoalAr:
      'وفرة الكريات الحمراء قرصية مقعرة الوجهين وعديمة النواة، تتخللها كريات بيضاء أكبر حجماً بنواة مفصصة (أو وحيدة كبيرة) وصفائح دموية دقيقة.',
    hotspots: [
      {
        id: 'rbc',
        labelAr: 'كريات دموية حمراء',
        latinName: 'Érythrocytes (Hématies)',
        descriptionAr: 'خلايا مقعرة الوجهين عديمة النواة غنية بالهيموغلوبين، وظيفتها نقل الغازات التنفسية (O₂ و CO₂).',
        xPercent: 36,
        yPercent: 45,
      },
      {
        id: 'wbc',
        labelAr: 'كرية دموية بيضاء مفصصة النواة',
        latinName: 'Leucocyte polynucléaire',
        descriptionAr: 'خلية مناعية تحتوي على نواة مفصصة، تتدخل في البلعمة والدفاع عن العضوية ضد الميكروبات.',
        xPercent: 54,
        yPercent: 48,
      },
      {
        id: 'platelets',
        labelAr: 'صفائح دموية',
        latinName: 'Plaquettes sanguines',
        descriptionAr: 'أجزاء خلوية صغيرة تتدخل أساساً في تخثر الدم وإيقاف النزيف.',
        xPercent: 64,
        yPercent: 61,
      },
    ],
  },
  {
    id: 'mitosis',
    titleAr: 'الانقسام الخيطي المتساوي (قمة جذر)',
    levelAr: '1 ثانوي / 2 ثانوي',
    subjectAr: 'أطوار الانقسام الخيطي المتساوي والصبغيات',
    recommendedStain: 'methyl_green',
    recommendedObjective: 100,
    prepProtocolAr:
      'تُغمر نهاية جذر بصل في حمض الهيدروكلوريك المخفف لتفكيك الخلايا الميرستيمية، ثم تُلون بأخضر الميثيل أو الكارمن الأسيتيك وتُهرس برفق تحت الساترة.',
    observationGoalAr:
      'رصد خلايا في حالة نشاط انقسامي (نسيج ميرستيمي): زوال الغلاف النووي في التمهيدي، توضع الصبغيات في اللوحة الاستوائية، انفصال الكروماتيدات في الانفصالي وتشكل الصفيحة الخلوية في النهائي.',
    hotspots: [
      {
        id: 'prophase',
        labelAr: 'الطور التمهيدي (Prophase)',
        latinName: 'Prophase',
        descriptionAr: 'تحلزن وتكثف الصبغيات المضاعفة وبداية تلاشي الغلاف النووي.',
        xPercent: 33,
        yPercent: 42,
      },
      {
        id: 'metaphase',
        labelAr: 'الطور الاستوائي (Métaphase)',
        latinName: 'Métaphase',
        descriptionAr: 'توضع الصبغيات بأوضح شكل في منتصف الخلية مشكلة اللوحة الاستوائية.',
        xPercent: 50,
        yPercent: 46,
      },
      {
        id: 'anaphase',
        labelAr: 'الطور الانفصالي (Anaphase)',
        latinName: 'Anaphase',
        descriptionAr: 'انشطار الجزء المركزي وهجرة صبغيات الابن متماثلة نحو قطبي الخلية.',
        xPercent: 66,
        yPercent: 45,
      },
      {
        id: 'telophase',
        labelAr: 'الطور النهائي (Télophase)',
        latinName: 'Télophase',
        descriptionAr: 'تشكل نواتين متماثلتين وظهور الجدار الفاصل بين الخليتين البنتين.',
        xPercent: 48,
        yPercent: 67,
      },
    ],
  },
  {
    id: 'stomata',
    titleAr: 'بشرة ورقة نباتية والثغور (Stomates)',
    levelAr: '1 ثانوي علوم وتكنولوجيا',
    subjectAr: 'بنية الثغر الورقي والمبادلات الغازية',
    recommendedStain: 'none',
    recommendedObjective: 40,
    prepProtocolAr:
      'يُقشر غشاء البشرة السفلي لورقة خضراء (مثل السلق أو الجيرانيوم) بملقط دقيق، ويُفحص في قطرة ماء مقطر بين صفيحة وساترة.',
    observationGoalAr:
      'ملاحظة خلايا بشرة عديمة اليخضور تحيط بثغور مكونة من خليتين ثغريتين كلويتي الشكل غنيتين بالصانعات الخضراء وتحصران بينهما فتحة الثغر (Ostiole).',
    hotspots: [
      {
        id: 'guard_cells',
        labelAr: 'الخليتان الحارستان (الكلويتان)',
        latinName: 'Cellules de garde',
        descriptionAr: 'خليتان كلويتا الشكل غنيتان بالصانعات الخضراء، تتحكمان في انفتاح وانغلاق الثغر حسب درجة الامتلاء.',
        xPercent: 44,
        yPercent: 48,
      },
      {
        id: 'ostiole',
        labelAr: 'فتحة الثغر (Ostiole)',
        latinName: 'Ostiole',
        descriptionAr: 'منفذ المبادلات الغازية اليخضورية (دخول CO₂ وطرح O₂ وبخار الماء).',
        xPercent: 50,
        yPercent: 50,
      },
      {
        id: 'epidermal_cell',
        labelAr: 'خلايا البشرة المجاورة',
        latinName: 'Cellules épidermiques',
        descriptionAr: 'خلايا متعرجة الحدود ومتماسكة تشكل النسيج الواقي للورقة.',
        xPercent: 68,
        yPercent: 34,
      },
    ],
  },
];

const STAIN_INFO: Record<
  StainType,
  { labelAr: string; filterCss: string; bgTint: string; strokeTint: string; noteAr: string }
> = {
  none: {
    labelAr: 'دون تلوين (طبيعي)',
    filterCss: 'none',
    bgTint: '#f8fafc',
    strokeTint: '#64748b',
    noteAr: 'فحص في الماء العذب — مناسب للملاحظة الحية مثل الألوديا والثغور.',
  },
  iodine: {
    labelAr: 'ماء اليود (Lugol)',
    filterCss: 'sepia(0.55) saturate(1.45) hue-rotate(-8deg)',
    bgTint: '#fef9c3',
    strokeTint: '#92400e',
    noteAr: 'يلون النواة بالبني المذهب والنشا بالبنفسجي الداكن.',
  },
  methylene_blue: {
    labelAr: 'أزرق الميثيلين',
    filterCss: 'hue-rotate(190deg) saturate(1.35)',
    bgTint: '#eff6ff',
    strokeTint: '#1d4ed8',
    noteAr: 'يبرز الأغشية الهيولية والأنوية باللون الأزرق.',
  },
  methyl_green: {
    labelAr: 'أخضر الميثيل (للصبغيات)',
    filterCss: 'hue-rotate(105deg) saturate(1.35)',
    bgTint: '#ecfdf5',
    strokeTint: '#047857',
    noteAr: 'يلون الحمض النووي (ADN) والصبغيات المتكثفة بدقة أثناء الانقسام.',
  },
};

const OBJECTIVE_SPECS: Record<
  ObjectivePower,
  {
    colorRing: string;
    labelAr: string;
    scaleFactor: number;
    optimalFocal: number;
    fovMicronsAt10xEyepiece: number;
    oilImmersion?: boolean;
  }
> = {
  4: {
    colorRing: 'bg-red-500',
    labelAr: '4× (استكشافي)',
    scaleFactor: 0.72,
    optimalFocal: 45,
    fovMicronsAt10xEyepiece: 4500,
  },
  10: {
    colorRing: 'bg-yellow-400',
    labelAr: '10× (متوسط)',
    scaleFactor: 1.05,
    optimalFocal: 55,
    fovMicronsAt10xEyepiece: 1800,
  },
  40: {
    colorRing: 'bg-blue-500',
    labelAr: '40× (قوي)',
    scaleFactor: 1.65,
    optimalFocal: 67,
    fovMicronsAt10xEyepiece: 450,
  },
  100: {
    colorRing: 'bg-white border border-slate-400',
    labelAr: '100× (غمري بزيت الأرز)',
    scaleFactor: 2.35,
    optimalFocal: 78,
    fovMicronsAt10xEyepiece: 180,
    oilImmersion: true,
  },
};

function SlideSpecimenSvg({
  slideId,
  stain,
}: {
  slideId: SlideId;
  stain: StainType;
}) {
  const nucleusFill =
    stain === 'iodine'
      ? '#b45309'
      : stain === 'methylene_blue'
        ? '#1d4ed8'
        : stain === 'methyl_green'
          ? '#047857'
          : '#94a3b8';

  const wallStroke =
    stain === 'iodine'
      ? '#78350f'
      : stain === 'methylene_blue'
        ? '#1e40af'
        : stain === 'methyl_green'
          ? '#065f46'
          : '#475569';

  if (slideId === 'onion') {
    const cells = [
      { x: 40, y: 40, w: 120, h: 68, nx: 130, ny: 72 },
      { x: 162, y: 40, w: 132, h: 68, nx: 192, ny: 84 },
      { x: 296, y: 40, w: 118, h: 68, nx: 340, ny: 66 },
      { x: 15, y: 110, w: 130, h: 74, nx: 112, ny: 134 },
      { x: 147, y: 110, w: 140, h: 74, nx: 245, ny: 162 },
      { x: 289, y: 110, w: 130, h: 74, nx: 325, ny: 154 },
      { x: 42, y: 186, w: 126, h: 74, nx: 84, ny: 214 },
      { x: 170, y: 186, w: 138, h: 74, nx: 224, ny: 204 },
      { x: 310, y: 186, w: 112, h: 74, nx: 356, ny: 230 },
      { x: 24, y: 262, w: 136, h: 72, nx: 122, ny: 298 },
      { x: 162, y: 262, w: 134, h: 72, nx: 254, ny: 286 },
      { x: 298, y: 262, w: 124, h: 72, nx: 344, ny: 306 },
    ];
    return (
      <svg viewBox="0 0 440 380" className="w-full h-full">
        <defs>
          <radialGradient id="vacuoleGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0.45" />
          </radialGradient>
        </defs>
        {cells.map((c, idx) => (
          <g key={idx}>
            {/* Cell Wall */}
            <rect
              x={c.x}
              y={c.y}
              width={c.w}
              height={c.h}
              rx={7}
              fill="url(#vacuoleGrad)"
              stroke={wallStroke}
              strokeWidth={4.2}
            />
            {/* Inner Plasma Membrane / Cytoplasm rim */}
            <rect
              x={c.x + 5}
              y={c.y + 5}
              width={c.w - 10}
              height={c.h - 10}
              rx={5}
              fill="none"
              stroke={nucleusFill}
              strokeOpacity={0.28}
              strokeWidth={1.6}
            />
            {/* Central Vacuole outline */}
            <ellipse
              cx={c.x + c.w / 2}
              cy={c.y + c.h / 2}
              rx={c.w * 0.36}
              ry={c.h * 0.32}
              fill="#ffffff"
              fillOpacity={0.55}
              stroke={wallStroke}
              strokeOpacity={0.2}
              strokeDasharray="3 3"
            />
            {/* Peripheral Nucleus + Nucleolus */}
            <circle cx={c.nx} cy={c.ny} r={8.5} fill={nucleusFill} fillOpacity={0.85} />
            <circle cx={c.nx + 2} cy={c.ny - 1.5} r={2.4} fill="#0f172a" fillOpacity={0.5} />
          </g>
        ))}
      </svg>
    );
  }

  if (slideId === 'elodea') {
    const rows = [52, 128, 204, 280];
    const cols = [42, 152, 262, 372];
    return (
      <svg viewBox="0 0 440 380" className="w-full h-full">
        {rows.map((ry, rIdx) =>
          cols.slice(0, 3).map((cx, cIdx) => {
            const x = cx + (rIdx % 2 === 0 ? 0 : 18);
            return (
              <g key={`${rIdx}-${cIdx}`}>
                <rect
                  x={x}
                  y={ry}
                  width={106}
                  height={72}
                  rx={6}
                  fill="#ecfdf5"
                  fillOpacity={0.75}
                  stroke="#047857"
                  strokeWidth={3.8}
                />
                <rect
                  x={x + 16}
                  y={ry + 16}
                  width={74}
                  height={40}
                  rx={14}
                  fill="#ffffff"
                  fillOpacity={0.65}
                  stroke="#10b981"
                  strokeOpacity={0.35}
                />
                {/* Chloroplasts arranged around vacuole rim */}
                {[
                  [14, 12],
                  [34, 10],
                  [56, 10],
                  [78, 12],
                  [92, 26],
                  [92, 46],
                  [78, 60],
                  [56, 62],
                  [34, 62],
                  [14, 58],
                  [12, 36],
                ].map(([dx, dy], pIdx) => (
                  <ellipse
                    key={pIdx}
                    cx={x + dx}
                    cy={ry + dy}
                    rx={5.5}
                    ry={3.8}
                    transform={`rotate(${(pIdx * 35) % 180} ${x + dx} ${ry + dy})`}
                    fill="#16a34a"
                    stroke="#14532d"
                    strokeWidth={0.8}
                  />
                ))}
              </g>
            );
          })
        )}
      </svg>
    );
  }

  if (slideId === 'cheek') {
    const cells = [
      {
        cx: 220,
        cy: 185,
        d: 'M165,145 C195,122 258,128 275,168 C292,208 265,248 216,246 C168,244 138,205 165,145 Z',
      },
      {
        cx: 120,
        cy: 120,
        d: 'M78,94 C105,72 156,84 166,116 C174,145 142,168 106,162 C72,155 58,118 78,94 Z',
      },
      {
        cx: 326,
        cy: 262,
        d: 'M282,226 C318,206 364,225 372,262 C380,298 345,322 308,312 C272,302 260,254 282,226 Z',
      },
    ];
    return (
      <svg viewBox="0 0 440 380" className="w-full h-full">
        {cells.map((c, idx) => (
          <g key={idx}>
            <path
              d={c.d}
              fill={stain === 'methylene_blue' ? '#bfdbfe' : '#e2e8f0'}
              fillOpacity={0.55}
              stroke={wallStroke}
              strokeWidth={2.2}
            />
            {/* Fine cytoplasmic granules */}
            <circle cx={c.cx - 18} cy={c.cy + 14} r={1.8} fill={wallStroke} fillOpacity={0.35} />
            <circle cx={c.cx + 22} cy={c.cy - 12} r={1.6} fill={wallStroke} fillOpacity={0.35} />
            <circle cx={c.cx + 12} cy={c.cy + 20} r={2} fill={wallStroke} fillOpacity={0.35} />
            {/* Central Nucleus */}
            <ellipse
              cx={c.cx}
              cy={c.cy}
              rx={13}
              ry={10.5}
              fill={nucleusFill}
              fillOpacity={0.85}
              stroke="#0f172a"
              strokeOpacity={0.25}
            />
            <circle cx={c.cx + 3} cy={c.cy - 2} r={3} fill="#0f172a" fillOpacity={0.4} />
          </g>
        ))}
      </svg>
    );
  }

  if (slideId === 'blood') {
    const rbcs = [
      [85, 92],
      [148, 84],
      [212, 98],
      [286, 86],
      [352, 118],
      [108, 165],
      [164, 174],
      [304, 168],
      [368, 198],
      [92, 250],
      [166, 272],
      [238, 286],
      [325, 288],
      [365, 315],
      [126, 326],
      [268, 118],
    ];
    return (
      <svg viewBox="0 0 440 380" className="w-full h-full">
        {/* Red Blood Cells (Biconcave discs) */}
        {rbcs.map(([x, y], idx) => (
          <g key={idx}>
            <circle cx={x} cy={y} r={19} fill="#ef4444" fillOpacity={0.78} stroke="#b91c1c" strokeWidth={1.6} />
            <circle cx={x} cy={y} r={7.5} fill="#fca5a5" fillOpacity={0.7} />
          </g>
        ))}

        {/* Neutrophil (White Blood Cell with lobed nucleus) */}
        <g transform="translate(238, 182)">
          <circle cx={0} cy={0} r={34} fill="#dbeafe" stroke="#3b82f6" strokeWidth={2.2} />
          <path
            d="M-14,-8 C-20,-18 -4,-24 2,-12 C8,-22 22,-14 14,0 C20,12 4,22 -6,12 C-16,18 -24,6 -14,-8 Z"
            fill="#4338ca"
            fillOpacity={0.85}
          />
          <circle cx={-18} cy={14} r={1.8} fill="#6366f1" fillOpacity={0.45} />
          <circle cx={19} cy={-16} r={1.8} fill="#6366f1" fillOpacity={0.45} />
        </g>

        {/* Monocyte / Lymphocyte secondary WBC */}
        <g transform="translate(134, 212)">
          <circle cx={0} cy={0} r={27} fill="#e0e7ff" stroke="#4f46e5" strokeWidth={1.8} />
          <circle cx={2} cy={-1} r={17} fill="#3730a3" fillOpacity={0.85} />
        </g>

        {/* Platelets */}
        {[
          [282, 232],
          [290, 238],
          [276, 241],
          [196, 134],
          [202, 139],
        ].map(([px, py], idx) => (
          <circle key={`pl-${idx}`} cx={px} cy={py} r={3.5} fill="#7e22ce" fillOpacity={0.75} />
        ))}
      </svg>
    );
  }

  if (slideId === 'mitosis') {
    const chromColor = stain === 'methyl_green' ? '#047857' : stain === 'methylene_blue' ? '#1e40af' : '#7c2d12';
    return (
      <svg viewBox="0 0 440 380" className="w-full h-full">
        {/* Prophase cell */}
        <g transform="translate(86, 108)">
          <rect x={0} y={0} width={108} height={96} rx={8} fill="#f8fafc" stroke={wallStroke} strokeWidth={3.5} />
          <circle cx={54} cy={48} r={24} fill="none" stroke={chromColor} strokeDasharray="4 4" strokeWidth={1.6} />
          <path d="M40,42 C48,36 52,54 62,40 M42,56 C52,48 58,64 68,50 M46,35 L58,60" stroke={chromColor} strokeWidth={3} strokeLinecap="round" fill="none" />
        </g>

        {/* Metaphase cell */}
        <g transform="translate(202, 108)">
          <rect x={0} y={0} width={116} height={96} rx={8} fill="#f8fafc" stroke={wallStroke} strokeWidth={3.5} />
          {/* Spindle fibers */}
          <line x1={58} y1={8} x2={58} y2={88} stroke="#cbd5e1" strokeWidth={1} strokeDasharray="2 3" />
          <line x1={58} y1={8} x2={34} y2={48} stroke="#cbd5e1" strokeWidth={1} />
          <line x1={58} y1={8} x2={82} y2={48} stroke="#cbd5e1" strokeWidth={1} />
          <line x1={58} y1={88} x2={34} y2={48} stroke="#cbd5e1" strokeWidth={1} />
          <line x1={58} y1={88} x2={82} y2={48} stroke="#cbd5e1" strokeWidth={1} />
          {/* Equatorial plate chromosomes */}
          {[-24, -10, 4, 18, 30].map((dx, i) => (
            <path
              key={i}
              d={`M${54 + dx},40 L${54 + dx},56 M${50 + dx},48 L${58 + dx},48`}
              stroke={chromColor}
              strokeWidth={3.2}
              strokeLinecap="round"
            />
          ))}
        </g>

        {/* Anaphase cell */}
        <g transform="translate(326, 108)">
          <rect x={0} y={0} width={98} height={96} rx={8} fill="#f8fafc" stroke={wallStroke} strokeWidth={3.5} />
          {/* Upper pole chromatids */}
          <path d="M26,28 L34,20 L42,28 M46,28 L54,20 L62,28 M66,28 L74,20 L82,28" stroke={chromColor} strokeWidth={2.8} fill="none" strokeLinecap="round" />
          {/* Lower pole chromatids */}
          <path d="M26,68 L34,76 L42,68 M46,68 L54,76 L62,68 M66,68 L74,76 L82,68" stroke={chromColor} strokeWidth={2.8} fill="none" strokeLinecap="round" />
        </g>

        {/* Telophase cell (dividing) */}
        <g transform="translate(154, 224)">
          <rect x={0} y={0} width={132} height={106} rx={8} fill="#f8fafc" stroke={wallStroke} strokeWidth={3.5} />
          <line x1={4} y1={53} x2={128} y2={53} stroke={wallStroke} strokeWidth={2.2} strokeDasharray="6 4" />
          <circle cx={66} cy={27} r={14} fill={chromColor} fillOpacity={0.68} />
          <circle cx={66} cy={79} r={14} fill={chromColor} fillOpacity={0.68} />
        </g>
      </svg>
    );
  }

  // stomata
  return (
    <svg viewBox="0 0 440 380" className="w-full h-full">
      {/* Epidermal jigsaw cells */}
      <path
        d="M30,40 Q95,20 155,48 Q220,25 290,52 Q365,30 415,65 L415,325 Q340,350 270,320 Q180,348 110,318 Q48,340 28,285 Z"
        fill="#f0fdf4"
        stroke="#64748b"
        strokeWidth={2}
      />
      <path d="M28,160 Q110,130 170,170 M270,175 Q340,140 415,165 M215,42 Q190,100 220,138 M220,242 Q195,295 225,332" fill="none" stroke="#94a3b8" strokeWidth={2.5} />

      {/* Central Stoma: Guard cells + Ostiole */}
      <g transform="translate(220, 190)">
        <path
          d="M-6,-58 C-48,-52 -52,52 -6,58 C-16,32 -16,-32 -6,-58 Z"
          fill="#bbf7d0"
          stroke="#15803d"
          strokeWidth={3.2}
        />
        <path
          d="M6,-58 C48,-52 52,52 6,58 C16,32 16,-32 6,-58 Z"
          fill="#bbf7d0"
          stroke="#15803d"
          strokeWidth={3.2}
        />
        {/* Stomatal pore (Ostiole) */}
        <ellipse cx={0} cy={0} rx={10} ry={34} fill="#0f172a" fillOpacity={0.78} />
        {/* Guard cell chloroplasts */}
        {[
          [-26, -24],
          [-30, -2],
          [-26, 22],
          [-19, 36],
          [26, -24],
          [30, -2],
          [26, 22],
          [19, 36],
        ].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={4.2} fill="#16a34a" />
        ))}
      </g>
    </svg>
  );
}

export default function VirtualMicroscope() {
  const navigate = useNavigate();

  const [selectedSlideId, setSelectedSlideId] = useState<SlideId>('onion');
  const [eyepiece, setEyepiece] = useState<EyepiecePower>(10);
  const [objective, setObjective] = useState<ObjectivePower>(40);
  const [stain, setStain] = useState<StainType>('iodine');

  const [coarseFocus, setCoarseFocus] = useState<number>(67);
  const [fineFocus, setFineFocus] = useState<number>(0); // -10 to +10
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(105);
  const [showGrid, setShowGrid] = useState<boolean>(false);
  const [showHotspots, setShowHotspots] = useState<boolean>(true);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string>('nucleus');

  const [stageX, setStageX] = useState<number>(0);
  const [stageY, setStageY] = useState<number>(0);
  const [copiedNote, setCopiedNote] = useState<boolean>(false);

  const dragStartRef = useRef<{ x: number; y: number; sx: number; sy: number } | null>(null);

  const activeSlide = useMemo(
    () => SLIDES.find((s) => s.id === selectedSlideId) || SLIDES[0],
    [selectedSlideId]
  );

  const activeObjective = OBJECTIVE_SPECS[objective];
  const totalMagnification = eyepiece * objective;

  // Focus math: distance from objective's optimal plane
  const effectiveFocalPosition = coarseFocus + fineFocus * 0.4;
  const focusError = Math.abs(effectiveFocalPosition - activeObjective.optimalFocal);
  const blurPx = Number(Math.max(0, (focusError - 1.2) * 0.45).toFixed(2));
  const isInSharpFocus = blurPx <= 0.6;

  // Scale dynamically inside circular optical barrel
  const visualScale = Number((activeObjective.scaleFactor * (eyepiece === 16 ? 1.15 : 1)).toFixed(2));
  const fieldDiameterMicrons = Math.round(
    activeObjective.fovMicronsAt10xEyepiece / (eyepiece === 16 ? 1.25 : 1)
  );
  const scaleBarMicrons =
    fieldDiameterMicrons >= 2000
      ? 500
      : fieldDiameterMicrons >= 1000
        ? 200
        : fieldDiameterMicrons >= 350
          ? 50
          : 20;

  const selectedHotspot = useMemo(
    () =>
      activeSlide.hotspots.find((h) => h.id === selectedHotspotId) || activeSlide.hotspots[0],
    [activeSlide, selectedHotspotId]
  );

  const handleSelectSlide = useCallback((slide: SlideDefinition) => {
    setSelectedSlideId(slide.id);
    setStain(slide.recommendedStain);
    setObjective(slide.recommendedObjective);
    setCoarseFocus(OBJECTIVE_SPECS[slide.recommendedObjective].optimalFocal);
    setFineFocus(0);
    setStageX(0);
    setStageY(0);
    setSelectedHotspotId(slide.hotspots[0]?.id || '');
  }, []);

  const handleSwitchObjective = useCallback((nextObj: ObjectivePower) => {
    setObjective(nextObj);
    // Slightly shift perceived focus so user practices fine tuning or hits Auto-Focus
    setFineFocus((prev) => (prev === 0 ? 4 : prev));
  }, []);

  const handleAutoFocus = useCallback(() => {
    setCoarseFocus(activeObjective.optimalFocal);
    setFineFocus(0);
  }, [activeObjective.optimalFocal]);

  const handleCopyObservation = useCallback(() => {
    const text = [
      `تقرير الملاحظة المجهرية — ${activeSlide.titleAr}`,
      `المستوى: ${activeSlide.levelAr} | الموضوع: ${activeSlide.subjectAr}`,
      `التكبير المستعمل: ${totalMagnification}× (العينية ${eyepiece}× / الشيئية ${objective}×)`,
      `الملون المخبري: ${STAIN_INFO[stain].labelAr}`,
      `خطوات التحضير: ${activeSlide.prepProtocolAr}`,
      `الاستنتاج المجهري: ${activeSlide.observationGoalAr}`,
    ].join('\n');
    void navigator.clipboard?.writeText(text);
    setCopiedNote(true);
    setTimeout(() => setCopiedNote(false), 1800);
  }, [activeSlide, eyepiece, objective, stain, totalMagnification]);

  useRegisterPageAi({
    pageId: 'virtual-microscope',
    titleAr: 'المجهر الضوئي الافتراضي (SVT)',
    supportsStemTutor: true,
    stemState: useMemo(
      () => ({
        slide: activeSlide.titleAr,
        subject: activeSlide.subjectAr,
        eyepiece: `${eyepiece}x`,
        objective: `${objective}x`,
        totalMagnification: `${totalMagnification}x`,
        stain: STAIN_INFO[stain].labelAr,
        isInSharpFocus,
        selectedOrganelle: selectedHotspot?.labelAr || null,
      }),
      [
        activeSlide.subjectAr,
        activeSlide.titleAr,
        eyepiece,
        isInSharpFocus,
        objective,
        selectedHotspot,
        stain,
        totalMagnification,
      ]
    ),
  });

  return (
    <div className="min-h-screen bg-surface rtl font-sans pb-16" dir="rtl">
      <Helmet>
        <title>المجهر الضوئي الافتراضي | الأرضية الرقمية</title>
      </Helmet>

      {/* Top Sticky Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-outline/10 bg-surface/90 backdrop-blur-md sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="الرجوع"
            className="p-2 hover:bg-surface-container-high rounded-full transition-colors cursor-pointer"
          >
            <ArrowLeft size={20} className="text-on-surface-variant rotate-180" />
          </button>
          <div>
            <h1 className="text-lg sm:text-xl font-black text-primary flex items-center gap-2">
              <Microscope size={22} className="text-emerald-600" />
              <span>المجهر الضوئي الافتراضي — علوم الطبيعة والحياة (SVT)</span>
            </h1>
            <p className="text-xs text-on-surface/65">
              فحص شرائح المنهاج الجزائري مع ضبط العدسات الشيئية، التلوين المخبري، اللولب البؤري وميكرومتر القياس
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold">
          <span
            className={cn(
              'px-3 py-1.5 rounded-xl border font-mono',
              isInSharpFocus
                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
                : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25'
            )}
          >
            التكبير الكلي: {totalMagnification}× · {isInSharpFocus ? 'بؤرة واضحة' : 'تحتاج ضبط بؤري'}
          </span>
          {activeObjective.oilImmersion && (
            <span className="px-2.5 py-1.5 rounded-xl bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/25">
              عدسة غمرية (زيت الأرز)
            </span>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Right Column: Slide Library & Specimen Selection (3 cols) */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="bg-surface-container-lowest rounded-3xl border border-outline/15 p-4 shadow-sm space-y-3">
            <h2 className="text-sm font-black text-primary flex items-center gap-2 border-b border-outline/10 pb-2.5">
              <Eye size={16} className="text-emerald-600" />
              <span>الشرائح المجهرية المعتمدة ({SLIDES.length})</span>
            </h2>

            <div className="space-y-2">
              {SLIDES.map((s) => {
                const isActive = s.id === selectedSlideId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSelectSlide(s)}
                    className={cn(
                      'w-full text-start p-3 rounded-2xl border transition-all cursor-pointer space-y-1',
                      isActive
                        ? 'bg-emerald-500/10 border-emerald-500 text-primary shadow-xs'
                        : 'bg-surface border-outline/10 hover:border-primary/35 text-on-surface'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black">{s.titleAr}</span>
                      {isActive && <Check size={14} className="text-emerald-600 shrink-0" />}
                    </div>
                    <div className="text-[11px] text-on-surface/65">{s.levelAr}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stain Controls */}
          <div className="bg-surface-container-lowest rounded-3xl border border-outline/15 p-4 shadow-sm space-y-3">
            <h2 className="text-sm font-black text-primary flex items-center gap-2 border-b border-outline/10 pb-2">
              <Droplets size={16} className="text-sky-600" />
              <span>التلوين المخبري (Colorants)</span>
            </h2>

            <div className="grid grid-cols-1 gap-1.5">
              {(Object.keys(STAIN_INFO) as StainType[]).map((stKey) => {
                const active = stain === stKey;
                return (
                  <button
                    key={stKey}
                    type="button"
                    onClick={() => setStain(stKey)}
                    className={cn(
                      'text-start px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between',
                      active
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface-container-low/70 border-outline/10 text-primary hover:border-primary/40'
                    )}
                  >
                    <span>{STAIN_INFO[stKey].labelAr}</span>
                    {activeSlide.recommendedStain === stKey && (
                      <span
                        className={cn(
                          'text-[10px] px-1.5 py-0.5 rounded',
                          active ? 'bg-white/20 text-white' : 'bg-emerald-500/15 text-emerald-700'
                        )}
                      >
                        موصى به
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-on-surface/70 leading-relaxed bg-surface-container-low p-2.5 rounded-xl">
              {STAIN_INFO[stain].noteAr}
            </p>
          </div>
        </aside>

        {/* Center Column: Optical Viewport & Stage Controls (5 cols) */}
        <section className="lg:col-span-5 space-y-4">
          <div className="bg-slate-950 rounded-3xl border border-slate-800 p-4 sm:p-6 shadow-xl flex flex-col items-center space-y-4 relative overflow-hidden">
            {/* Top Optical Status Strip */}
            <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-300">
              <span>FOV ≈ {fieldDiameterMicrons} µm</span>
              <span>
                {eyepiece}× × {objective}× = {totalMagnification}×
              </span>
            </div>

            {/* Circular Optical Eyepiece Field */}
            <div
              onPointerDown={(e) => {
                dragStartRef.current = { x: e.clientX, y: e.clientY, sx: stageX, sy: stageY };
              }}
              onPointerMove={(e) => {
                if (!dragStartRef.current) return;
                const dx = e.clientX - dragStartRef.current.x;
                const dy = e.clientY - dragStartRef.current.y;
                setStageX(Math.max(-95, Math.min(95, dragStartRef.current.sx + dx)));
                setStageY(Math.max(-95, Math.min(95, dragStartRef.current.sy + dy)));
              }}
              onPointerUp={() => {
                dragStartRef.current = null;
              }}
              onPointerLeave={() => {
                dragStartRef.current = null;
              }}
              className="relative w-full max-w-[390px] aspect-square rounded-full border-[10px] border-slate-800 shadow-[0_0_60px_rgba(0,0,0,0.8)_inset,0_0_25px_rgba(16,185,129,0.12)] overflow-hidden select-none cursor-grab active:cursor-grabbing"
              style={{
                backgroundColor: STAIN_INFO[stain].bgTint,
                filter: `brightness(${brightness}%) contrast(${contrast}%)`,
              }}
            >
              {/* Specimen + Pan + Zoom + Optical Blur Layer */}
              <div
                className="w-full h-full transition-transform duration-200 ease-out relative"
                style={{
                  transform: `translate(${stageX}px, ${stageY}px) scale(${visualScale})`,
                  filter: `${STAIN_INFO[stain].filterCss} blur(${blurPx}px)`,
                }}
              >
                <SlideSpecimenSvg slideId={activeSlide.id} stain={stain} />

                {/* Interactive Organelle Hotspots */}
                {showHotspots &&
                  activeSlide.hotspots.map((spot) => {
                    const isSelected = selectedHotspot?.id === spot.id;
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedHotspotId(spot.id);
                        }}
                        title={spot.labelAr}
                        style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
                        className={cn(
                          'absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 transition-all cursor-pointer flex items-center justify-center shadow-sm',
                          isSelected
                            ? 'bg-emerald-500 border-white scale-125 ring-4 ring-emerald-400/35'
                            : 'bg-white/85 border-slate-900/70 hover:scale-110'
                        )}
                      >
                        <span
                          className={cn(
                            'w-1.5 h-1.5 rounded-full',
                            isSelected ? 'bg-white' : 'bg-emerald-700'
                          )}
                        />
                      </button>
                    );
                  })}
              </div>

              {/* Optical Crosshair & Micrometer Grid Overlay */}
              {showGrid && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="w-full h-px bg-slate-900/35" />
                  <div className="h-full w-px bg-slate-900/35 absolute" />
                  <div className="w-40 h-40 rounded-full border border-dashed border-slate-900/35" />
                  <div className="w-20 h-20 rounded-full border border-slate-900/25" />
                </div>
              )}

              {/* Optical Vignette Edge */}
              <div
                className="absolute inset-0 pointer-events-none rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(0,0,0,0) 64%, rgba(15,23,42,0.45) 90%, rgba(2,6,23,0.92) 100%)',
                }}
              />

              {/* Dynamic Scale Bar inside Viewport */}
              <div
                className="absolute bottom-5 left-1/2 -translate-x-1/2 pointer-events-none bg-slate-950/75 text-white px-2.5 py-1 rounded-full flex items-center gap-2 text-[10px] font-mono"
                dir="ltr"
              >
                <span className="inline-block w-10 h-1 bg-emerald-400 rounded-full" />
                <span>{scaleBarMicrons} µm</span>
              </div>
            </div>

            {/* Stage & Overlay Quick Actions */}
            <div className="w-full flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setStageX((x) => Math.min(95, x + 16))}
                  aria-label="تحريك لليمين"
                  className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 cursor-pointer"
                >
                  <ArrowRight size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setStageY((y) => Math.min(95, y + 16))}
                  aria-label="تحريك للأسفل"
                  className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 cursor-pointer"
                >
                  <ArrowDown size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStageX(0);
                    setStageY(0);
                  }}
                  aria-label="توسيط الصفيحة"
                  className="p-1.5 rounded-lg text-emerald-400 hover:bg-slate-800 cursor-pointer"
                >
                  <Crosshair size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setStageY((y) => Math.max(-95, y - 16))}
                  aria-label="تحريك للأعلى"
                  className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 cursor-pointer"
                >
                  <ArrowUp size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setStageX((x) => Math.max(-95, x - 16))}
                  aria-label="تحريك لليسار"
                  className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 cursor-pointer"
                >
                  <ArrowLeft size={14} />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowGrid((g) => !g)}
                  className={cn(
                    'px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 border cursor-pointer',
                    showGrid
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                      : 'bg-slate-900 text-slate-300 border-slate-800'
                  )}
                >
                  <Grid size={13} />
                  <span>شبكة القياس</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowHotspots((h) => !h)}
                  className={cn(
                    'px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 border cursor-pointer',
                    showHotspots
                      ? 'bg-indigo-500/20 text-indigo-300 border-indigo-400/40'
                      : 'bg-slate-900 text-slate-300 border-slate-800'
                  )}
                >
                  <Info size={13} />
                  <span>نقاط التعرف</span>
                </button>
              </div>
            </div>
          </div>

          {/* Selected Organelle / Structure Info Card */}
          {selectedHotspot && (
            <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-3xl p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-black text-primary">{selectedHotspot.labelAr}</h3>
                <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300 bg-white/70 dark:bg-slate-900/60 px-2 py-0.5 rounded-lg">
                  {selectedHotspot.latinName}
                </span>
              </div>
              <p className="text-xs text-on-surface/80 leading-relaxed">
                {selectedHotspot.descriptionAr}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {activeSlide.hotspots.map((spot) => (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setSelectedHotspotId(spot.id)}
                    className={cn(
                      'text-[11px] font-bold px-2.5 py-1 rounded-lg border cursor-pointer transition-colors',
                      selectedHotspot.id === spot.id
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-surface border-outline/15 text-primary hover:border-emerald-500/50'
                    )}
                  >
                    {spot.labelAr}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Left Column: Optics, Focus, Illumination & SVT Protocol (4 cols) */}
        <aside className="lg:col-span-4 space-y-4">
          {/* Eyepiece + Rotating Nosepiece */}
          <div className="bg-surface-container-lowest rounded-3xl border border-outline/15 p-4 shadow-sm space-y-4">
            <h2 className="text-sm font-black text-primary flex items-center gap-2 border-b border-outline/10 pb-2">
              <Sliders size={16} className="text-primary" />
              <span>التحكم في العدسات والتكبير</span>
            </h2>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-on-surface/80">
                <span>العدسة العينية (Oculaire)</span>
                <span className="font-mono text-primary">{eyepiece}×</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {([10, 16] as EyepiecePower[]).map((ep) => (
                  <button
                    key={ep}
                    type="button"
                    onClick={() => setEyepiece(ep)}
                    className={cn(
                      'py-2 rounded-xl text-xs font-black font-mono border cursor-pointer transition-colors',
                      eyepiece === ep
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface-container-low border-outline/15 text-primary'
                    )}
                  >
                    {ep}×
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-on-surface/80">
                <span>القرص الدوار — العدسات الشيئية (Objectifs)</span>
                <span className="font-mono text-primary">{objective}×</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {([4, 10, 40, 100] as ObjectivePower[]).map((obj) => {
                  const spec = OBJECTIVE_SPECS[obj];
                  const active = objective === obj;
                  return (
                    <button
                      key={obj}
                      type="button"
                      onClick={() => handleSwitchObjective(obj)}
                      className={cn(
                        'p-2.5 rounded-xl border text-start cursor-pointer transition-all flex items-center gap-2',
                        active
                          ? 'bg-primary/10 border-primary text-primary shadow-xs'
                          : 'bg-surface-container-low/60 border-outline/10 text-on-surface hover:border-primary/40'
                      )}
                    >
                      <span className={cn('w-3 h-3 rounded-full shrink-0', spec.colorRing)} />
                      <span className="text-xs font-bold">{spec.labelAr}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Focus & Condenser Controls */}
          <div className="bg-surface-container-lowest rounded-3xl border border-outline/15 p-4 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-outline/10 pb-2">
              <h2 className="text-sm font-black text-primary flex items-center gap-2">
                <Focus size={16} className="text-indigo-500" />
                <span>الضبط البؤري والمكثف</span>
              </h2>
              <button
                type="button"
                onClick={handleAutoFocus}
                className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 cursor-pointer flex items-center gap-1"
              >
                <RotateCcw size={12} />
                <span>ضبط تلقائي</span>
              </button>
            </div>

            <div className="space-y-3 text-xs font-bold text-primary">
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>اللولب الكبير (Vis macrométrique)</span>
                  <span className="font-mono text-on-surface/70">{coarseFocus}</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={95}
                  value={coarseFocus}
                  onChange={(e) => setCoarseFocus(Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>اللولب الدقيق (Vis micrométrique)</span>
                  <span className="font-mono text-on-surface/70">
                    {fineFocus > 0 ? `+${fineFocus}` : fineFocus}
                  </span>
                </div>
                <input
                  type="range"
                  min={-10}
                  max={10}
                  step={1}
                  value={fineFocus}
                  onChange={(e) => setFineFocus(Number(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </label>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <label className="block space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1">
                      <Sun size={12} /> الإضاءة
                    </span>
                    <span className="font-mono">{brightness}%</span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={145}
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span>الحجاب (التباين)</span>
                    <span className="font-mono">{contrast}%</span>
                  </div>
                  <input
                    type="range"
                    min={70}
                    max={145}
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Curriculum Protocol & Observation Summary */}
          <div className="bg-surface-container-lowest rounded-3xl border border-outline/15 p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-outline/10 pb-2">
              <h2 className="text-sm font-black text-primary">البروتوكول التجريبي والتقرير</h2>
              <button
                type="button"
                onClick={handleCopyObservation}
                className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 flex items-center gap-1 cursor-pointer"
              >
                {copiedNote ? <Check size={12} /> : <Copy size={12} />}
                <span>{copiedNote ? 'تم النسخ' : 'نسخ التقرير'}</span>
              </button>
            </div>

            <div className="space-y-2 text-xs leading-relaxed">
              <div className="p-2.5 rounded-xl bg-surface-container-low">
                <span className="font-black text-primary block mb-0.5">طريقة التحضير في المخبر:</span>
                <span className="text-on-surface/80">{activeSlide.prepProtocolAr}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-surface-container-low">
                <span className="font-black text-primary block mb-0.5">النتيجة والملاحظة المجهرية:</span>
                <span className="text-on-surface/80">{activeSlide.observationGoalAr}</span>
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
