export type WilayaRegion = 'الشمال والوسط' | 'الشرق' | 'الغرب' | 'الهضاب والجنوب';

export type DirectorateTaskCategory =
  | 'بيداغوجي وتربوي'
  | 'تخطيط وإحصاء'
  | 'موارد بشرية وتفتيش'
  | 'تنظيم وأمن';

export type DirectorateTaskIconKey =
  | 'graduation'
  | 'building'
  | 'map'
  | 'chart'
  | 'ruler'
  | 'book'
  | 'users'
  | 'award'
  | 'compass'
  | 'refresh'
  | 'search'
  | 'trophy'
  | 'shield';

export interface DirectorateContactInfo {
  address: string;
  phone: string;
  fax: string;
  website: string;
  websiteLabel: string;
  email: string;
  facebook?: string;
}

export interface WilayaDirectorate {
  code: string;
  nameAr: string;
  directorateNameAr: string;
  region: WilayaRegion;
  contact?: DirectorateContactInfo;
}

export interface DirectorateTaskItem {
  number: number;
  title: string;
  description: string;
  category: DirectorateTaskCategory;
  iconKey: DirectorateTaskIconKey;
}

export interface OrganizationService {
  name: string;
  bureaus: string[];
}

export interface OrganizationWilayaRef {
  code: string;
  label: string;
}

export interface DirectorateOrganizationModel {
  id: 'model-1' | 'model-2' | 'model-3' | 'model-4' | 'model-5';
  label: string;
  leadershipIntro: string;
  hierarchy: [string, string];
  wilayas: OrganizationWilayaRef[];
  services: OrganizationService[];
}

export const EDUCATION_DIRECTORATES_LINKS = {
  map: 'https://www.education.gov.dz/%d9%85%d8%af%d9%8a%d8%b1%d9%8a%d8%a7%d8%aa-%d8%a7%d9%84%d8%aa%d8%b1%d8%a8%d9%8a%d8%a9/%d8%ae%d8%b1%d9%8a%d8%b7%d8%a9-%d9%85%d8%af%d9%8a%d8%b1%d9%8a%d8%a7%d8%aa-%d8%a7%d9%84%d8%aa%d8%b1%d8%a8%d9%8a%d8%a9/',
  tasks:
    'https://www.education.gov.dz/%d9%85%d8%af%d9%8a%d8%b1%d9%8a%d8%a7%d8%aa-%d8%a7%d9%84%d8%aa%d8%b1%d8%a8%d9%8a%d8%a9/%d9%85%d9%87%d8%a7%d9%85-%d9%85%d8%af%d9%8a%d8%b1%d9%8a%d8%a7%d8%aa-%d8%a7%d9%84%d8%aa%d8%b1%d8%a8%d9%8a%d8%a9/',
  organization:
    'https://www.education.gov.dz/%d8%aa%d9%86%d8%b8%d9%8a%d9%85-%d9%85%d8%b5%d8%a7%d9%84%d8%ad-%d9%85%d8%af%d9%8a%d8%b1%d9%8a%d8%a7%d8%aa-%d8%a7%d9%84%d8%aa%d8%b1%d8%a8%d9%8a%d8%a9/',
} as const;

export const DIRECTORATE_LEGAL_BASIS = {
  tasksDecreeTitle: 'المرسوم التنفيذي رقم : 90-174 المؤرخ في : 09 يوليو سنة 1990',
  tasksPreamble:
    'بناء على المرسوم التنفيذي رقم : 90-174 المؤرخ في : 09 يوليو سنة 1990 الذي يحدد كيفيات تنظيم مصالح التربية على مستوى الولاية و سيرها،',
  tasksAuthorityHeading: 'تتولى مديرية التربية الموضوعة تحت سلطة وزير التربية :',
  organizationDecreeTitle:
    'القرار الوزاري المشترك المؤرخ في 20 ربيع الأول عام 1423 الموافق 2 يونيو سنة 2002 المعدل والمتمم',
  organizationPreamble:
    'بموجب القرار الوزاري المشترك المؤرخ في 20 ربيع الأول عام 1423 الموافق 2 يونيو سنة 2002 المعدل و المتمم، المتضمن تنظيم مصالح مديريات التربية و مكاتبها على مستوى الولايات تحرر كما يأتي:',
} as const;

export const DIRECTORATE_TASKS: DirectorateTaskItem[] = [
  {
    number: 1,
    title: 'تنشيط ومتابعة النشاطات التربوية',
    description:
      'تنشيط مجموع النشاطات التربوية في مجال التعليم الأساسي و الثانوي تنسيقها و متابعتها.',
    category: 'بيداغوجي وتربوي',
    iconKey: 'graduation',
  },
  {
    number: 2,
    title: 'السير الحسن للمؤسسات التربوية',
    description: 'السهر على السير الحسن للمؤسسات التربوية.',
    category: 'تنظيم وأمن',
    iconKey: 'building',
  },
  {
    number: 3,
    title: 'إعداد الخريطة المدرسية',
    description:
      'إعداد الخريطة المدرسية لمختلف مراحل التعليم بالاتصال مع المصالح و الهيئات المعنية.',
    category: 'تخطيط وإحصاء',
    iconKey: 'map',
  },
  {
    number: 4,
    title: 'الإحصاءات المدرسية والتحقيقات',
    description:
      'جمع الإحصاءات المدرسية معالجتها، تحليلها و القيام بالتحقيقات في هذا المجال.',
    category: 'تخطيط وإحصاء',
    iconKey: 'chart',
  },
  {
    number: 5,
    title: 'المقاييس التربوية للبناءات والتجهيزات',
    description:
      'السهر على احترام المقاييس التربوية في مجال البناءات و التجهيزات المدرسية و التربوية.',
    category: 'تخطيط وإحصاء',
    iconKey: 'ruler',
  },
  {
    number: 6,
    title: 'تنظيم المؤسسات التربوية ومراقبتها',
    description: 'السهر على تنظيم المؤسسات التربوية ومراقبتها إدارياً و تربوياً.',
    category: 'تنظيم وأمن',
    iconKey: 'award',
  },
  {
    number: 7,
    title: 'تطبيق البرامج والمواقيت والتنظيم المدرسي',
    description: 'السهر على تطبيق البرامج و المواقيت الرسمية و التنظيم المدرسي.',
    category: 'بيداغوجي وتربوي',
    iconKey: 'book',
  },
  {
    number: 8,
    title: 'تسيير شؤون الموظفين والأعوان',
    description:
      'تسيير شؤون الموظفين التربويين و الإداريين و التقنيين و الأعوان في المؤسسات.',
    category: 'موارد بشرية وتفتيش',
    iconKey: 'users',
  },
  {
    number: 9,
    title: 'عمليات التوجيه والتقييم المدرسي',
    description: 'تنظيم عمليات التوجيه و التقييم المدرسي.',
    category: 'بيداغوجي وتربوي',
    iconKey: 'compass',
  },
  {
    number: 10,
    title: 'تكوين الموظفين وتحسين مستواهم',
    description: 'القيام بعملية تكوين الموظفين وتحسين مستواهم.',
    category: 'موارد بشرية وتفتيش',
    iconKey: 'refresh',
  },
  {
    number: 11,
    title: 'تنظيم نشاط أسلاك التفتيش',
    description: 'تنظيم نشاط أسلاك التفتيش.',
    category: 'موارد بشرية وتفتيش',
    iconKey: 'search',
  },
  {
    number: 12,
    title: 'ترقية الأنشطة التربوية والثقافية والرياضية',
    description: 'ترقية الأنشطة التربوية، الثقافية و الرياضية في المؤسسات المدرسية.',
    category: 'بيداغوجي وتربوي',
    iconKey: 'trophy',
  },
  {
    number: 13,
    title: 'حفظ الصحة والأمن في المؤسسات',
    description: 'السهر على احترام مقاييس حفظ الصحة و الأمن في المؤسسات التعليمية.',
    category: 'تنظيم وأمن',
    iconKey: 'shield',
  },
];

export const DIRECTORATE_ORGANIZATION_MODELS: DirectorateOrganizationModel[] = [
  {
    id: 'model-1',
    label: 'النموذج الأول',
    leadershipIntro: 'تشمل مديرية التربية، تحت سلطة مدير التربية ويُساعده كاتب عام، في الولايات:',
    hierarchy: ['مدير التربية', 'الأمانة العامة'],
    wilayas: [
      { code: '11', label: 'تمنراست' },
      { code: '33', label: 'إليزي' },
      { code: '37', label: 'تندوف' },
      { code: '45', label: 'النعامة' },
      { code: '50', label: 'برج باجي مختار' },
      { code: '49', label: 'تيميمون' },
      { code: '51', label: 'أولاد جلال' },
      { code: '52', label: 'بني عباس' },
      { code: '53', label: 'إن صالح' },
      { code: '54', label: 'عين قزام' },
      { code: '56', label: 'جانت' },
      { code: '57', label: 'المغير' },
      { code: '58', label: 'المنيعة' },
    ],
    services: [
      {
        name: 'مصلحة تسيير نفقات المستخدمين',
        bureaus: [
          'مكتب تسيير نفقات مستخدمي التعليم',
          'مكتب تسيير نفقات المستخدمين الإداريين وأعوان الخدمة',
        ],
      },
      {
        name: 'مصلحة المستخدمين والتفتيش',
        bureaus: ['مكتب التكوين والتفتيش', 'مكتب المستخدمين'],
      },
      {
        name: 'مصلحة التمدرس والامتحانات',
        bureaus: [
          'مكتب التوجيه والامتحانات',
          'مكتب التعليم',
          'مكتب التنشيط الثقافي والرياضي',
        ],
      },
      {
        name: 'مصلحة البرمجة والمتابعة',
        bureaus: [
          'مكتب البرمجة والخريطة المدرسية',
          'مكتب الميزانية والنشاط الاجتماعي والصحة المدرسية',
        ],
      },
    ],
  },
  {
    id: 'model-2',
    label: 'النموذج الثاني',
    leadershipIntro: 'تشمل مديرية التربية، تحت سلطة مدير التربية ويُساعده كاتب عام، في الولايات:',
    hierarchy: ['مدير التربية', 'الأمانة العامة'],
    wilayas: [
      { code: '01', label: 'أدرار' },
      { code: '03', label: 'الأغواط' },
      { code: '32', label: 'البيض' },
      { code: '38', label: 'تيسمسيلت' },
      { code: '47', label: 'غرداية' },
      { code: '08', label: 'بشار' },
      { code: '55', label: 'توقرت' },
    ],
    services: [
      {
        name: 'مصلحة البرمجة والمتابعة',
        bureaus: [
          'مكتب البرمجة والخريطة المدرسية',
          'مكتب متابعة البناءات والتجهيزات المدرسية',
          'مكتب النشاط الاجتماعي والصحة المدرسية',
          'مكتب الميزانية والمصالح الاقتصادية',
        ],
      },
      {
        name: 'مصلحة التمدرس والامتحانات',
        bureaus: [
          'مكتب التعليم الأساسي',
          'مكتب التعليم الثانوي العام والتقني',
          'مكتب التوجيه والامتحانات',
          'مكتب التنشيط الثقافي والرياضي',
        ],
      },
      {
        name: 'مصلحة المستخدمين والتفتيش',
        bureaus: [
          'مكتب مستخدمي التعليم',
          'مكتب المستخدمين الإداريين وأعوان الخدمة',
          'مكتب التكوين والتفتيش',
        ],
      },
      {
        name: 'مصلحة تسيير نفقات المستخدمين',
        bureaus: [
          'مكتب تسيير نفقات مستخدمي التعليم لطورين الاول والثاني',
          'مكتب تسيير نفقات مستخدمي التعليم لطور الثالث من التعليم',
          'مكتب تسيير نفقات المستخدمين الإداريين وأعوان الخدمة',
          'مكتب متابعة البناءات والتجهيزات المدرسية',
        ],
      },
    ],
  },
  {
    id: 'model-3',
    label: 'النموذج الثالث',
    leadershipIntro: 'تشمل مديرية التربية، تحت سلطة مدير التربية ويُساعده كاتب عام، في الولايات:',
    hierarchy: ['مدير التربية', 'الأمانة العامة'],
    wilayas: [
      { code: '20', label: 'سعيدة' },
      { code: '40', label: 'خنشلة' },
      { code: '46', label: 'عين تيموشنت' },
      { code: '30', label: 'ورقلة' },
      { code: '36', label: 'الطارف' },
      { code: '41', label: 'سوق أهراس' },
      { code: '17', label: 'الجلفة' },
      { code: '24', label: 'قالمة' },
      { code: '39', label: 'الوادي' },
      { code: '07', label: 'بسكرة' },
      { code: '12', label: 'تبسة' },
    ],
    services: [
      {
        name: 'مصلحة المستخدمين',
        bureaus: [
          'مكتب مستخدمي التعليم للطورين الأول والثاني من التعليم الأساسي',
          'مكتب مستخدمي التعليم لطور الثالث من التعليم الأساسي',
          'مكتب المستخدمين الإداريين وأعوان الخدمة',
          'مكتب المعاشات والتقاعد والمنازعات',
        ],
      },
      {
        name: 'مصلحة التمدرس والامتحانات',
        bureaus: [
          'مكتب التعليم الأساسي',
          'مكتب التعليم الثانوي العام والتقني',
          'مكتب التوجيه والامتحانات',
          'مكتب التنشيط الثقافي والرياضي',
        ],
      },
      {
        name: 'مصلحة التكوين والتفتيش',
        bureaus: ['مكتب التفتيش', 'مكتب التكوين'],
      },
      {
        name: 'مصلحة البرمجة والمتابعة',
        bureaus: [
          'مكتب البرمجة والخريطة المدرسية',
          'مكتب متابعة البناءات والتجهيزات المدرسية',
          'مكتب النشاط الاجتماعي والصحة المدرسية',
          'مكتب الميزانية والمصالح الاقتصادية',
        ],
      },
      {
        name: 'مصلحة تسيير نفقات المستخدمين',
        bureaus: [
          'مكتب تسيير نفقات مستخدمي التعليم للطورين الأول والثاني',
          'مكتب تسيير نفقات مستخدمي التعليم لطور الثالث من التعليم',
          'مكتب تسيير نفقات المستخدمين الإداريين وأعوان الخدمة',
        ],
      },
    ],
  },
  {
    id: 'model-4',
    label: 'النموذج الرابع',
    leadershipIntro: 'تشمل مديرية التربية، تحت سلطة مدير التربية ويُساعده كاتب عام، في الولايات:',
    hierarchy: ['مدير التربية', 'الأمانة العامة'],
    wilayas: [
      { code: '04', label: 'ام البواقي' },
      { code: '27', label: 'مستغانم' },
      { code: '43', label: 'ميلة' },
      { code: '48', label: 'غيليزان' },
      { code: '34', label: 'برج بوعريريج' },
      { code: '23', label: 'عنابة' },
      { code: '18', label: 'جيجل' },
      { code: '28', label: 'المسيلة' },
      { code: '22', label: 'سيدي بلعباس' },
      { code: '29', label: 'معسكر' },
      { code: '44', label: 'عين الدفلى' },
      { code: '26', label: 'المدية' },
      { code: '10', label: 'البويرة' },
      { code: '35', label: 'بومرداس' },
      { code: '02', label: 'الشلف' },
      { code: '42', label: 'تيبازة' },
      { code: '21', label: 'سكيكدة' },
      { code: '14', label: 'تيارت' },
    ],
    services: [
      {
        name: 'مصلحة المستخدمين',
        bureaus: [
          'مكتب مستخدمي التعليم للطور الأول والثاني من التعليم الأساسي',
          'مكتب مستخدمي التعليم لطور الثالث من التعليم الأساسي',
          'مكتب المستخدمين الإداريين وأعوان الخدمة',
          'مكتب المعاشات والتقاعد والمنازعات',
        ],
      },
      {
        name: 'مصلحة التمدرس والامتحانات',
        bureaus: [
          'مكتب التعليم الأساسي',
          'مكتب التعليم الثانوي العام والتقني',
          'مكتب الامتحانات والمسابقات',
          'مكتب التنشيط الثقافي والرياضي',
        ],
      },
      {
        name: 'مصلحة التكوين والتفتيش',
        bureaus: [
          'مكتب التفتيش',
          'مكتب التكوين',
          'مكتب الوثائق والارشيف',
          'مكتب التوجيه والتقويم',
        ],
      },
      {
        name: 'مصلحة البرمجة والمتابعة',
        bureaus: [
          'مكتب البرمجة والخريطة المدرسية',
          'مكتب متابعة البناءات والتجهيزات المدرسية',
        ],
      },
      {
        name: 'مصلحة المالية والوسائل',
        bureaus: [
          'مكتب الميزانية والمحاسبة',
          'مكتب الميزانية والنشاط الاجتماعي والصحة المدرسية',
          'مكتب مراقبة التسيير المالي للمؤسسات',
        ],
      },
      {
        name: 'مصلحة تسيير نفقات المستخدمين',
        bureaus: [
          'مكتب تسيير نفقات مستخدمي التعليم للطورين الأول والثاني من التعليم الاساسي',
          'مكتب تسيير نفقات مستخدمي التعليم لطور الثالث من التعليم الاساسي',
          'مكتب تسيير نفقات المستخدمين الإداريين وأعوان الخدمة',
          'مكتب تسيير نفقات مستخدمي التعليم الثانوي العام والتقني',
        ],
      },
    ],
  },
  {
    id: 'model-5',
    label: 'النموذج الخامس',
    leadershipIntro: 'تشمل مديرية التربية، تحت سلطة مدير التربية ويُساعده كاتب عام، في الولايات:',
    hierarchy: ['مدير التربية', 'الأمانة العامة'],
    wilayas: [
      { code: '13', label: 'تلمسان' },
      { code: '06', label: 'بجاية' },
      { code: '25', label: 'قسنطينة' },
      { code: '09', label: 'البليدة' },
      { code: '05', label: 'باتنة' },
      { code: '31', label: 'وهران' },
      { code: '19', label: 'سطيف' },
      { code: '15', label: 'تيزي وزو' },
    ],
    services: [
      {
        name: 'مصلحة المستخدمين',
        bureaus: [
          'مكتب مستخدمي التعليم للطورين الأول والثاني من التعليم الأساسي',
          'مكتب مستخدمي التعليم لطور الثالث من التعليم الأساسي',
          'مكتب المستخدمين الإداريين وأعوان الخدمة',
        ],
      },
      {
        name: 'مصلحة التنظيم التربوي',
        bureaus: [
          'مكتب التعليم الأساسي',
          'مكتب التعليم الثانوي العام والتقني',
          'مكتب التنشيط الثقافي والرياضي',
        ],
      },
      {
        name: 'مصلحة التوجيه والامتحانات',
        bureaus: [
          'مكتب التوجيه والتقويم',
          'مكتب الامتحانات والمسابقات',
          'مكتب المعاشات والتقاعد والمنازعات',
        ],
      },
      {
        name: 'مصلحة التفتيش والتكوين',
        bureaus: ['مكتب الوثائق والارشيف', 'مكتب التفتيش', 'مكتب التكوين'],
      },
      {
        name: 'مصلحة البرمجة والمتابعة',
        bureaus: [
          'مكتب البرمجة والخريطة المدرسية',
          'مكتب متابعة البناءات والتجهيزات المدرسية',
        ],
      },
      {
        name: 'مصلحة المالية والوسائل',
        bureaus: [
          'مكتب الميزانية والمحاسبة',
          'مكتب مراقبة التسيير المالي للمؤسسات',
          'مكتب النشاط الاجتماعي والصحة المدرسية',
          'مكتب الوسائل العامة',
        ],
      },
      {
        name: 'مصلحة تسيير نفقات المستخدمين',
        bureaus: [
          'مكتب تسيير نفقات مستخدمي التعليم للطورين الأول والثاني',
          'مكتب تسيير نفقات مستخدمي التعليم لطور الثالث من التعليم',
          'مكتب تسيير نفقات المستخدمين الإداريين وأعوان الخدمة',
          'مكتب تسيير نفقات مستخدمي التعليم الثانوي العام والتقني',
        ],
      },
    ],
  },
];

export const WILAYA_DIRECTORATES: WilayaDirectorate[] = [
  { code: '01', nameAr: 'أدرار', directorateNameAr: 'مديرية التربية لولاية أدرار', region: 'الهضاب والجنوب' },
  { code: '02', nameAr: 'الشلف', directorateNameAr: 'مديرية التربية لولاية الشلف', region: 'الشمال والوسط' },
  { code: '03', nameAr: 'الأغواط', directorateNameAr: 'مديرية التربية لولاية الأغواط', region: 'الهضاب والجنوب' },
  { code: '04', nameAr: 'أم البواقي', directorateNameAr: 'مديرية التربية لولاية أم البواقي', region: 'الشرق' },
  {
    code: '05',
    nameAr: 'باتنة',
    directorateNameAr: 'مديرية التربية لولاية باتنة',
    region: 'الشرق',
    contact: {
      address: 'حي الوئام، باتنة',
      phone: '033253696',
      fax: '033253696',
      website: 'https://debatna.education.dz',
      websiteLabel: 'debatna.education.dz',
      email: 'debatna@education.gov.dz',
    },
  },
  { code: '06', nameAr: 'بجاية', directorateNameAr: 'مديرية التربية لولاية بجاية', region: 'الشمال والوسط' },
  { code: '07', nameAr: 'بسكرة', directorateNameAr: 'مديرية التربية لولاية بسكرة', region: 'الهضاب والجنوب' },
  { code: '08', nameAr: 'بشار', directorateNameAr: 'مديرية التربية لولاية بشار', region: 'الهضاب والجنوب' },
  { code: '09', nameAr: 'البليدة', directorateNameAr: 'مديرية التربية لولاية البليدة', region: 'الشمال والوسط' },
  { code: '10', nameAr: 'البويرة', directorateNameAr: 'مديرية التربية لولاية البويرة', region: 'الشمال والوسط' },
  { code: '11', nameAr: 'تمنراست', directorateNameAr: 'مديرية التربية لولاية تمنراست', region: 'الهضاب والجنوب' },
  { code: '12', nameAr: 'تبسة', directorateNameAr: 'مديرية التربية لولاية تبسة', region: 'الشرق' },
  { code: '13', nameAr: 'تلمسان', directorateNameAr: 'مديرية التربية لولاية تلمسان', region: 'الغرب' },
  { code: '14', nameAr: 'تيارت', directorateNameAr: 'مديرية التربية لولاية تيارت', region: 'الغرب' },
  { code: '15', nameAr: 'تيزي وزو', directorateNameAr: 'مديرية التربية لولاية تيزي وزو', region: 'الشمال والوسط' },
  { code: '16', nameAr: 'الجزائر', directorateNameAr: 'مديرية التربية لولاية الجزائر (وسط / شرق / غرب)', region: 'الشمال والوسط' },
  { code: '17', nameAr: 'الجلفة', directorateNameAr: 'مديرية التربية لولاية الجلفة', region: 'الهضاب والجنوب' },
  { code: '18', nameAr: 'جيجل', directorateNameAr: 'مديرية التربية لولاية جيجل', region: 'الشرق' },
  { code: '19', nameAr: 'سطيف', directorateNameAr: 'مديرية التربية لولاية سطيف', region: 'الشرق' },
  { code: '20', nameAr: 'سعيدة', directorateNameAr: 'مديرية التربية لولاية سعيدة', region: 'الغرب' },
  { code: '21', nameAr: 'سكيكدة', directorateNameAr: 'مديرية التربية لولاية سكيكدة', region: 'الشرق' },
  { code: '22', nameAr: 'سيدي بلعباس', directorateNameAr: 'مديرية التربية لولاية سيدي بلعباس', region: 'الغرب' },
  { code: '23', nameAr: 'عنابة', directorateNameAr: 'مديرية التربية لولاية عنابة', region: 'الشرق' },
  { code: '24', nameAr: 'قالمة', directorateNameAr: 'مديرية التربية لولاية قالمة', region: 'الشرق' },
  { code: '25', nameAr: 'قسنطينة', directorateNameAr: 'مديرية التربية لولاية قسنطينة', region: 'الشرق' },
  { code: '26', nameAr: 'المدية', directorateNameAr: 'مديرية التربية لولاية المدية', region: 'الشمال والوسط' },
  { code: '27', nameAr: 'مستغانم', directorateNameAr: 'مديرية التربية لولاية مستغانم', region: 'الغرب' },
  { code: '28', nameAr: 'المسيلة', directorateNameAr: 'مديرية التربية لولاية المسيلة', region: 'الهضاب والجنوب' },
  { code: '29', nameAr: 'معسكر', directorateNameAr: 'مديرية التربية لولاية معسكر', region: 'الغرب' },
  { code: '30', nameAr: 'ورقلة', directorateNameAr: 'مديرية التربية لولاية ورقلة', region: 'الهضاب والجنوب' },
  { code: '31', nameAr: 'وهران', directorateNameAr: 'مديرية التربية لولاية وهران', region: 'الغرب' },
  { code: '32', nameAr: 'البيض', directorateNameAr: 'مديرية التربية لولاية البيض', region: 'الهضاب والجنوب' },
  { code: '33', nameAr: 'إليزي', directorateNameAr: 'مديرية التربية لولاية إليزي', region: 'الهضاب والجنوب' },
  { code: '34', nameAr: 'برج بوعريريج', directorateNameAr: 'مديرية التربية لولاية برج بوعريريج', region: 'الشرق' },
  { code: '35', nameAr: 'بومرداس', directorateNameAr: 'مديرية التربية لولاية بومرداس', region: 'الشمال والوسط' },
  { code: '36', nameAr: 'الطارف', directorateNameAr: 'مديرية التربية لولاية الطارف', region: 'الشرق' },
  { code: '37', nameAr: 'تندوف', directorateNameAr: 'مديرية التربية لولاية تندوف', region: 'الهضاب والجنوب' },
  { code: '38', nameAr: 'تيسمسيلت', directorateNameAr: 'مديرية التربية لولاية تيسمسيلت', region: 'الشمال والوسط' },
  { code: '39', nameAr: 'الوادي', directorateNameAr: 'مديرية التربية لولاية الوادي', region: 'الهضاب والجنوب' },
  { code: '40', nameAr: 'خنشلة', directorateNameAr: 'مديرية التربية لولاية خنشلة', region: 'الشرق' },
  { code: '41', nameAr: 'سوق أهراس', directorateNameAr: 'مديرية التربية لولاية سوق أهراس', region: 'الشرق' },
  { code: '42', nameAr: 'تيبازة', directorateNameAr: 'مديرية التربية لولاية تيبازة', region: 'الشمال والوسط' },
  { code: '43', nameAr: 'ميلة', directorateNameAr: 'مديرية التربية لولاية ميلة', region: 'الشرق' },
  { code: '44', nameAr: 'عين الدفلى', directorateNameAr: 'مديرية التربية لولاية عين الدفلى', region: 'الشمال والوسط' },
  { code: '45', nameAr: 'النعامة', directorateNameAr: 'مديرية التربية لولاية النعامة', region: 'الهضاب والجنوب' },
  { code: '46', nameAr: 'عين تموشنت', directorateNameAr: 'مديرية التربية لولاية عين تموشنت', region: 'الغرب' },
  { code: '47', nameAr: 'غرداية', directorateNameAr: 'مديرية التربية لولاية غرداية', region: 'الهضاب والجنوب' },
  { code: '48', nameAr: 'غليزان', directorateNameAr: 'مديرية التربية لولاية غليزان', region: 'الغرب' },
  { code: '49', nameAr: 'تيميمون', directorateNameAr: 'مديرية التربية لولاية تيميمون', region: 'الهضاب والجنوب' },
  { code: '50', nameAr: 'برج باجي مختار', directorateNameAr: 'مديرية التربية لولاية برج باجي مختار', region: 'الهضاب والجنوب' },
  { code: '51', nameAr: 'أولاد جلال', directorateNameAr: 'مديرية التربية لولاية أولاد جلال', region: 'الهضاب والجنوب' },
  { code: '52', nameAr: 'بني عباس', directorateNameAr: 'مديرية التربية لولاية بني عباس', region: 'الهضاب والجنوب' },
  { code: '53', nameAr: 'عين صالح', directorateNameAr: 'مديرية التربية لولاية عين صالح', region: 'الهضاب والجنوب' },
  { code: '54', nameAr: 'عين قزام', directorateNameAr: 'مديرية التربية لولاية عين قزام', region: 'الهضاب والجنوب' },
  { code: '55', nameAr: 'تقرت', directorateNameAr: 'مديرية التربية لولاية تقرت', region: 'الهضاب والجنوب' },
  { code: '56', nameAr: 'جانت', directorateNameAr: 'مديرية التربية لولاية جانت', region: 'الهضاب والجنوب' },
  { code: '57', nameAr: 'المغير', directorateNameAr: 'مديرية التربية لولاية المغير', region: 'الهضاب والجنوب' },
  { code: '58', nameAr: 'المنيعة', directorateNameAr: 'مديرية التربية لولاية المنيعة', region: 'الهضاب والجنوب' },
];

export const WILAYA_REGIONS: WilayaRegion[] = [
  'الشمال والوسط',
  'الشرق',
  'الغرب',
  'الهضاب والجنوب',
];

export function normalizeArabicQuery(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/[ئى]/g, 'ي')
    .replace(/ة/g, 'ه');
}

function normalizeOrganizationLookup(value: string): string {
  return normalizeArabicQuery(value)
    .replace(/تيموشنت/g, 'تموشنت')
    .replace(/غيليزان/g, 'غليزان')
    .replace(/توقرت/g, 'تقرت')
    .replace(/ان صالح/g, 'عين صالح');
}

export function findOrganizationModelByWilaya(
  wilayaCodeOrName: string
): DirectorateOrganizationModel | null {
  const trimmed = wilayaCodeOrName.trim();
  if (!trimmed) return null;
  const paddedCode = /^\d{1,2}$/.test(trimmed) ? trimmed.padStart(2, '0') : null;
  const normalizedTarget = normalizeOrganizationLookup(trimmed);

  for (const model of DIRECTORATE_ORGANIZATION_MODELS) {
    const matched = model.wilayas.some((w) => {
      if (paddedCode && w.code === paddedCode) return true;
      return normalizeOrganizationLookup(w.label) === normalizedTarget;
    });
    if (matched) return model;
  }
  return null;
}

export function filterOrganizationModels(
  models: DirectorateOrganizationModel[],
  searchQuery?: string
): DirectorateOrganizationModel[] {
  const query = normalizeOrganizationLookup(searchQuery || '');
  if (!query) return models;

  return models.filter((model) => {
    const wilayaMatch = model.wilayas.some(
      (w) =>
        w.code === query.padStart(2, '0') ||
        normalizeOrganizationLookup(w.label).includes(query)
    );
    if (wilayaMatch) return true;

    if (normalizeOrganizationLookup(model.label).includes(query)) return true;

    return model.services.some(
      (svc) =>
        normalizeOrganizationLookup(svc.name).includes(query) ||
        svc.bureaus.some((b) => normalizeOrganizationLookup(b).includes(query))
    );
  });
}

export function filterWilayaDirectorates(
  list: WilayaDirectorate[],
  options: {
    searchQuery?: string;
    region?: WilayaRegion | 'all';
  }
): WilayaDirectorate[] {
  const normalizedQuery = normalizeArabicQuery(options.searchQuery || '');
  const numericQuery = normalizedQuery.replace(/^0+/, '');
  const region = options.region ?? 'all';

  return list.filter((item) => {
    if (region !== 'all' && item.region !== region) {
      return false;
    }

    if (!normalizedQuery) return true;

    const normalizedCode = item.code.replace(/^0+/, '');
    const haystack = normalizeArabicQuery(
      [
        item.code,
        item.nameAr,
        item.directorateNameAr,
        item.region,
        item.contact?.address ?? '',
        item.contact?.email ?? '',
        item.contact?.websiteLabel ?? '',
      ].join(' ')
    );

    return (
      haystack.includes(normalizedQuery) ||
      (numericQuery !== '' && normalizedCode === numericQuery)
    );
  });
}

export function filterDirectorateTasks(
  tasks: DirectorateTaskItem[],
  searchQuery?: string
): DirectorateTaskItem[] {
  const normalizedQuery = normalizeArabicQuery(searchQuery || '');
  if (!normalizedQuery) return tasks;

  return tasks.filter((task) => {
    const haystack = normalizeArabicQuery(
      `${task.number} ${task.title} ${task.description} ${task.category}`
    );
    return haystack.includes(normalizedQuery);
  });
}

export function getDirectoratesSummary(list: WilayaDirectorate[] = WILAYA_DIRECTORATES) {
  return {
    totalWilayas: list.length,
    totalTasks: DIRECTORATE_TASKS.length,
    totalModels: DIRECTORATE_ORGANIZATION_MODELS.length,
    verifiedContactsCount: list.filter((w) => Boolean(w.contact)).length,
  };
}
