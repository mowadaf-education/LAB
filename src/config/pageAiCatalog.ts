import { ROUTES } from './routes';

export type PageAiDomain =
  | 'dashboard'
  | 'portal'
  | 'inventory'
  | 'pedagogical'
  | 'scientific'
  | 'safety'
  | 'management';

export type PageAiCapability = 'analyze' | 'autofill' | 'camera' | 'tutor' | 'voice' | 'tts';

export interface PageAiQuickAction {
  id: string;
  label: string;
  prompt: string;
  mode?: 'copilot' | 'proposal' | 'tutor' | 'camera';
}

export interface PageAiRouteSpec {
  routePath: string;
  titleAr: string;
  domain: PageAiDomain;
  capabilities: PageAiCapability[];
  supportsCamera: boolean;
  supportsStemTutor: boolean;
  supportsAutofill: boolean;
  quickActions: PageAiQuickAction[];
  stemContextHint?: string;
}

const PUBLIC_UNAUTHENTICATED_ROUTES = new Set<string>([
  ROUTES.LOGIN,
  ROUTES.SIGNUP,
  ROUTES.PRIVACY_POLICY,
  ROUTES.DATA_DELETION,
  ROUTES.TERMS_OF_SERVICE,
]);

export function isPublicNonWorkspaceRoute(pathname: string): boolean {
  const clean = normalizeRoutePath(pathname);
  return PUBLIC_UNAUTHENTICATED_ROUTES.has(clean);
}

export function normalizeRoutePath(pathname: string): string {
  if (!pathname) return ROUTES.HOME;
  const stripped = pathname.split('?')[0].split('#')[0].trim();
  if (!stripped || stripped === '/') return ROUTES.HOME;
  return stripped.startsWith('/') ? stripped : `/${stripped}`;
}

export const PAGE_AI_ROUTE_CATALOG: Record<string, PageAiRouteSpec> = {
  // ── Dashboards & Role Portals ─────────────────────────────────────────────
  [ROUTES.HOME]: {
    routePath: ROUTES.HOME,
    titleAr: 'لوحة القيادة المخبرية',
    domain: 'dashboard',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'dash-brief', label: 'ملخص تنفيذي لليوم', prompt: 'قدم لي ملخصاً تنفيذياً لحالة المخبر اليوم بناءً على المؤشرات والأعطال والمخزون المنخفض الظاهر في اللوحة.' },
      { id: 'dash-priority', label: 'ترتيب الأولويات العاجلة', prompt: 'ما هي أخطر 3 أولويات عاجلة يجب معالجتها هذا الأسبوع في المخبر مع خطة عمل مختصرة؟', mode: 'proposal' },
      { id: 'dash-readiness', label: 'تقييم جاهزية التجهيزات', prompt: 'قيّم نسبة جاهزية الأجهزة والتجارب واقترح إجراءات وقائية فورية.' },
    ],
  },
  [ROUTES.DASHBOARD_OVERVIEW]: {
    routePath: ROUTES.DASHBOARD_OVERVIEW,
    titleAr: 'نظرة عامة تنفيذية على المخابر',
    domain: 'dashboard',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'ov-kpi', label: 'تحليل مؤشرات الأداء الشاملة', prompt: 'حلل مؤشرات التجهيزات والكواشف والزجاجيات ونشاط الأساتذة الظاهرة واستخلص أهم التوصيات.' },
      { id: 'ov-brief', label: 'إعداد ملخص إداري أسبوعي', prompt: 'صغ ملخصاً تنفيذياً جاهزاً للعرض على مدير المؤسسة حول وضع المخابر.', mode: 'proposal' },
    ],
  },
  [ROUTES.DASHBOARD_LAB_HEALTH]: {
    routePath: ROUTES.DASHBOARD_LAB_HEALTH,
    titleAr: 'صحة المخابر وتوافق السلامة',
    domain: 'safety',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'lh-audit', label: 'تقييم نقاط الضعف التقنية', prompt: 'قيّم نسبة جاهزية الأجهزة وحالات الصيانة وانتهاء الصلاحية واقترح تدخلات عاجلة.' },
      { id: 'lh-plan', label: 'خطة صيانة ومعايرة وقائية', prompt: 'اقترح جدول أولويات لصيانة الأجهزة المعطلة وتأمين التخزين الكيميائي.', mode: 'proposal' },
    ],
  },
  [ROUTES.DASHBOARD_TEACHER_ACTIVITY]: {
    routePath: ROUTES.DASHBOARD_TEACHER_ACTIVITY,
    titleAr: 'نشاط ومتابعة الأساتذة',
    domain: 'pedagogical',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'ta-rate', label: 'تحليل وتيرة استغلال المخابر', prompt: 'حلل نشاط الأساتذة في إجراء التجارب وحجز الحصص واقترح سبل دعم المواد الأقل نشاطاً.' },
      { id: 'ta-note', label: 'صياغة تنبيه تنسيقي للأساتذة', prompt: 'حرر رسالة تذكير مهنية بخصوص حجز المخابر وتوقيع التقارير اليومية.', mode: 'proposal' },
    ],
  },
  [ROUTES.INVENTORY_DASHBOARD]: {
    routePath: ROUTES.INVENTORY_DASHBOARD,
    titleAr: 'لوحة الجرد الشاملة',
    domain: 'dashboard',
    capabilities: ['analyze', 'camera', 'autofill', 'voice', 'tts'],
    supportsCamera: true,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'inv-summary', label: 'تحليل فجوات المخزون', prompt: 'حلل وضعية المخزون الشاملة وحدد المواد القريبة من النفاد أو منتهية الصلاحية.' },
      { id: 'inv-order', label: 'مسودة طلبية تزويد', prompt: 'اقترح مسودة طلبية تزويد لتعويض النقص في المخزون والوسائل المعطلة.', mode: 'proposal' },
    ],
  },
  [ROUTES.PEDAGOGICAL_DASHBOARD]: {
    routePath: ROUTES.PEDAGOGICAL_DASHBOARD,
    titleAr: 'اللوحة البيداغوجية',
    domain: 'dashboard',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'ped-sync', label: 'تحليل سير المنهاج', prompt: 'حلل وتيرة تنفيذ الأشغال التطبيقية والتأخرات البيداغوجية المسجلة.' },
      { id: 'ped-plan', label: 'اقتراح خطة استدراك', prompt: 'اقترح جدولاً استدراكياً للتجارب المتأخرة بالتنسيق مع الأساتذة.', mode: 'proposal' },
    ],
  },
  [ROUTES.SAFETY_HUB]: {
    routePath: ROUTES.SAFETY_HUB,
    titleAr: 'قطب الأمن والسلامة',
    domain: 'safety',
    capabilities: ['analyze', 'camera', 'autofill', 'voice', 'tts'],
    supportsCamera: true,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'saf-audit', label: 'تدقيق مخاطر السلامة', prompt: 'دقق مؤشرات السلامة والحوادث وسلامة التخزين الكيميائي واقترح أولويات الوقاية.' },
      { id: 'saf-drill', label: 'مسودة خطة تدخل سريع', prompt: 'حرر قائمة تحقق يومية للأمن والسلامة داخل قاعات المخبر والتحضير.', mode: 'proposal' },
    ],
  },
  [ROUTES.SCIENTIFIC_HUB]: {
    routePath: ROUTES.SCIENTIFIC_HUB,
    titleAr: 'فضاء الموارد العلمية',
    domain: 'scientific',
    capabilities: ['analyze', 'tutor', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: true,
    supportsAutofill: false,
    stemContextHint: 'توجيه شامل نحو المحاكيات العلمية وأدوات الفيزياء والكيمياء وعلوم الطبيعة والحياة',
    quickActions: [
      { id: 'sci-recommend', label: 'اقتراح أداة محاكاة للدرس', prompt: 'اقترح أفضل محاكاة أو أداة علمية مناسبة للدرس المراد تقديمه حسب المستوى الدراسي.', mode: 'tutor' },
      { id: 'sci-guide', label: 'بناء سيناريو حصة تطبيقية', prompt: 'صمم سيناريو حصة مخبرية رقمية خطوة بخطوة باستخدام الموارد المتاحة.', mode: 'tutor' },
    ],
  },
  [ROUTES.SETTINGS_HUB]: {
    routePath: ROUTES.SETTINGS_HUB,
    titleAr: 'الإدارة والإعدادات المركزية',
    domain: 'management',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'mgt-overview', label: 'مراجعة الإعدادات والحوكمة', prompt: 'راجع إعدادات المؤسسة والمهام الإدارية واقترح التحسينات الناقصة.' },
      { id: 'mgt-note', label: 'مسودة مذكرة تنظيمية داخلية', prompt: 'صغ مسودة مذكرة عمل تنظيمية لفريق المخبر.', mode: 'proposal' },
    ],
  },
  [ROUTES.ADMIN]: {
    routePath: ROUTES.ADMIN,
    titleAr: 'لوحة الإدارة المركزية للمشروع',
    domain: 'portal',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'adm-health', label: 'تقييم صحة المنصة والمؤسسات', prompt: 'حلل صحة المنصة والمؤسسات المسجلة وسجلات الأخطاء وحالة الحسابات.' },
      { id: 'adm-notice', label: 'صياغة تعميم إداري', prompt: 'اقترح نص تعميم أو إعلان رسمي لجميع المؤسسات المشتركة.', mode: 'proposal' },
    ],
  },
  [ROUTES.TEACHER_PORTAL]: {
    routePath: ROUTES.TEACHER_PORTAL,
    titleAr: 'فضاء الأستاذ',
    domain: 'portal',
    capabilities: ['analyze', 'autofill', 'tutor', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: true,
    supportsAutofill: true,
    stemContextHint: 'مرافقة بيداغوجية للأستاذ في تحضير الحصص المخبرية والبطاقات التقنية',
    quickActions: [
      { id: 'tch-prep', label: 'التحقق من جاهزية حصتي القادمة', prompt: 'راجع طلبات النشاط التطبيقي ومواعيد المخبر واقترح تحضيراً استباقياً للوسائل.' },
      { id: 'tch-sheet', label: 'مسودة بطاقة تقنية للتجربة', prompt: 'أنشئ مسودة بطاقة تقنية لتجربة مخبرية شاملة للأهداف والوسائل.', mode: 'proposal' },
    ],
  },
  [ROUTES.CENSOR_PORTAL]: {
    routePath: ROUTES.CENSOR_PORTAL,
    titleAr: 'فضاء الناظر',
    domain: 'portal',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'cen-audit', label: 'تقرير متابعة التأشيرات والبيداغوجيا', prompt: 'لخص وضعية التقارير اليومية المؤشرة والمعلقة وتنسيق استعمال المخابر.' },
      { id: 'cen-memo', label: 'ملاحظة بيداغوجية للأساتذة', prompt: 'اقترح صيغة مراسلة بيداغوجية لتحسين وتيرة استغلال المخابر.', mode: 'proposal' },
    ],
  },
  [ROUTES.DIRECTOR_PORTAL]: {
    routePath: ROUTES.DIRECTOR_PORTAL,
    titleAr: 'فضاء مدير المؤسسة',
    domain: 'portal',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'dir-brief', label: 'إحاطة شاملة لمدير الثانوية/المتوسطة', prompt: 'قدّم تقريراً إدارياً مختصراً حول جاهزية المخابر، الأمن، والطلبيات المعروضة للمصادقة.' },
      { id: 'dir-decision', label: 'مسودة مراسلة للوصاية أو المقتصد', prompt: 'صغ مسودة مراسلة إدارية رسمية لتجهيز أو صيانة المخبر.', mode: 'proposal' },
    ],
  },
  [ROUTES.ECONOMIST_PORTAL]: {
    routePath: ROUTES.ECONOMIST_PORTAL,
    titleAr: 'فضاء المقتصد والمسير المالي',
    domain: 'portal',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'eco-budget', label: 'تحليل الأولويات المالية والمشتريات', prompt: 'حلل طلبيات المخبر وعمليات الإسقاط والتجهيزات التي تحتاج تمويلاً عاجلاً.' },
      { id: 'eco-order', label: 'تبرير إداري لطلب الشراء', prompt: 'حرر مبرراً مالياً وتقنياً لطلبية اقتناء مواد أو تجهيزات مخبرية.', mode: 'proposal' },
    ],
  },

  // ── Inventory & Stock (Camera Inspection + Preview Autofill) ──────────────
  [ROUTES.CHEMICALS]: {
    routePath: ROUTES.CHEMICALS,
    titleAr: 'سجل الكواشف الكيميائية',
    domain: 'inventory',
    capabilities: ['analyze', 'autofill', 'camera', 'voice', 'tts'],
    supportsCamera: true,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'chem-audit', label: 'فحص الصلاحية والنفاد', prompt: 'حلل قائمة الكواشف الحالية وحدد المواد القريبة من انتهاء الصلاحية أو النقص الحرج.' },
      { id: 'chem-compat', label: 'تنبيهات التخزين المتعارض', prompt: 'اذكر أهم احتياطات الفصل والتخزين للمواد الخطرة الموجودة في السجل.' },
      { id: 'chem-cam', label: 'فحص قارورة كاشف بالكاميرا', prompt: 'افحص صورة ملصق الكاشف لاستخراج الصيغة ورموز الخطر GHS.', mode: 'camera' },
    ],
  },
  [ROUTES.GLASSWARE_STORE]: {
    routePath: ROUTES.GLASSWARE_STORE,
    titleAr: 'مخزن الزجاجيات',
    domain: 'inventory',
    capabilities: ['analyze', 'autofill', 'camera', 'voice', 'tts'],
    supportsCamera: true,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'gl-gap', label: 'اكتشاف النقص في الزجاجيات الأساسية', prompt: 'قارن رصيد الزجاجيات وحدد النماذج القياسية المفقودة أو منخفضة الرصيد.' },
      { id: 'gl-cam', label: 'التعرف على زجاجية بالكاميرا', prompt: 'افحص صورة الزجاجية للتعرف على اسمها وسعتها وموقعها المقترح.', mode: 'camera' },
    ],
  },
  [ROUTES.EQUIPMENT]: {
    routePath: ROUTES.EQUIPMENT,
    titleAr: 'سجل الوسائل التعليمية',
    domain: 'inventory',
    capabilities: ['analyze', 'autofill', 'camera', 'voice', 'tts'],
    supportsCamera: true,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'eq-status', label: 'تحليل الأعطال والوسائل المتاحة', prompt: 'حلل حالة الأجهزة التعليمية (السليمة مقابل المعطلة) واقترح خطة صيانة.' },
      { id: 'eq-add', label: 'تعبئة بطاقة جهاز جديد', prompt: 'اقترح بيانات بطاقة تعريف وتخزين لجهاز مخبري جديد للمعاينة.', mode: 'proposal' },
      { id: 'eq-cam', label: 'معاينة جهاز بالكاميرا', prompt: 'افحص صورة الجهاز لتحديد نوعه وحالته وملاحظات الصيانة.', mode: 'camera' },
    ],
  },
  [ROUTES.INVENTORY_AUDIT_TRAIL]: {
    routePath: ROUTES.INVENTORY_AUDIT_TRAIL,
    titleAr: 'سجل حركات وتدقيق المخزون',
    domain: 'inventory',
    capabilities: ['analyze', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: false,
    quickActions: [
      { id: 'aud-anomaly', label: 'مراجعة الحركات والعمليات الأخيرة', prompt: 'لخص الحركات الأخيرة في سجل التدقيق وحدد التعديلات الحساسة أو عمليات الاستهلاك الكبيرة.' },
    ],
  },
  [ROUTES.INVENTORY_REORDER]: {
    routePath: ROUTES.INVENTORY_REORDER,
    titleAr: 'مقترحات إعادة الطلب والتموين',
    domain: 'inventory',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'reo-prio', label: 'ترتيب أولويات التموين العاجل', prompt: 'رتب أصناف النقص الحرجة حسب الأهمية البيداغوجية وحدود الأمان المخبري.' },
      { id: 'reo-memo', label: 'تبرير طلبية التزويد للمقتصد', prompt: 'صغ مبرراً رسمياً لرفع سند التموين إلى المقتصدية.', mode: 'proposal' },
    ],
  },
  [ROUTES.INVENTORY_CARDS]: {
    routePath: ROUTES.INVENTORY_CARDS,
    titleAr: 'بطاقات الجرد',
    domain: 'inventory',
    capabilities: ['analyze', 'autofill', 'camera', 'voice', 'tts'],
    supportsCamera: true,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'ic-check', label: 'التحقق من اكتمال بطاقات الجرد', prompt: 'افحص بطاقات الجرد المسجلة وحدد البطاقات الناقصة أو التي تحتاج مراجعة رقم الجرد.' },
      { id: 'ic-draft', label: 'اقتراح تصنيف وترقيم بطاقة جرد', prompt: 'اقترح حقول بطاقة جرد نظامية لعنصر جديد قبل الحفظ.', mode: 'proposal' },
    ],
  },
  [ROUTES.OFFICIAL_REGISTRIES]: {
    routePath: ROUTES.OFFICIAL_REGISTRIES,
    titleAr: 'السجلات الرسمية (24-2 · 25-2 · 34-3 · 36-3)',
    domain: 'inventory',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'or-audit', label: 'مراجعة مطابقة السجلات الرسمية', prompt: 'راجع القيود المسجلة في السجلات الرسمية (24-2 و 25-2 و 34-3 و 36-3) وحدد النواقص أو الحقول غير المكتملة.' },
      { id: 'or-draft', label: 'تقرير إداري حول السجلات النظامية', prompt: 'صغ ملخصاً إدارياً حول وضعية الجرد العام والدائم وسجل استعمال الوسائل المخبرية.', mode: 'proposal' },
    ],
  },
  [ROUTES.TECH_INVENTORY]: {
    routePath: ROUTES.TECH_INVENTORY,
    titleAr: 'جرد التجهيزات التقنية',
    domain: 'inventory',
    capabilities: ['analyze', 'autofill', 'camera', 'voice', 'tts'],
    supportsCamera: true,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'tech-cal', label: 'متابعة الأجهزة الحساسة والمعايرة', prompt: 'حدد الأجهزة التقنية الحساسة وتواريخ المعايرة المستحقة.' },
      { id: 'tech-cam', label: 'فحص ملصق الجهاز التقني بالكاميرا', prompt: 'اقرأ بيانات الجهاز أو حالته من الصورة الملتقطة.', mode: 'camera' },
    ],
  },
  [ROUTES.CONSUMABLES_SDS]: {
    routePath: ROUTES.CONSUMABLES_SDS,
    titleAr: 'جرد المستهلكات وبطاقات السلامة SDS',
    domain: 'inventory',
    capabilities: ['analyze', 'autofill', 'camera', 'voice', 'tts'],
    supportsCamera: true,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'sds-gen', label: 'توليد ملخص بطاقة سلامة SDS', prompt: 'اقترح بنود بطاقة بيانات السلامة (المخاطر، الوقاية، الإسعافات الأولية) لمادة محددة.', mode: 'proposal' },
      { id: 'sds-cam', label: 'قراءة تحذيرات العبوة بالكاميرا', prompt: 'استخرج رموز الخطر وإرشادات التخزين من صورة العبوة.', mode: 'camera' },
    ],
  },
  [ROUTES.GLASSWARE_BREAKAGE]: {
    routePath: ROUTES.GLASSWARE_BREAKAGE,
    titleAr: 'سجل الزجاجيات والكسور',
    domain: 'inventory',
    capabilities: ['analyze', 'autofill', 'camera', 'voice', 'tts'],
    supportsCamera: true,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'brk-trend', label: 'تحليل أسباب الكسر المتكررة', prompt: 'حلل حالات الكسر المسجلة واقترح تدابير وقائية لتقليص التلف.' },
      { id: 'brk-draft', label: 'تحرير محضر كسر أو إتلاف', prompt: 'صغ مسودة محضر كسر زجاجيات للعرض والمعاينة قبل الحفظ.', mode: 'proposal' },
    ],
  },
  [ROUTES.CHEMICAL_STORAGE]: {
    routePath: ROUTES.CHEMICAL_STORAGE,
    titleAr: 'مصفوفة التوافق الكيميائي',
    domain: 'safety',
    capabilities: ['analyze', 'camera', 'voice', 'tts'],
    supportsCamera: true,
    supportsStemTutor: true,
    supportsAutofill: false,
    stemContextHint: 'قواعد التوافق الكيميائي والفصل بين الأحماض والأسس والمؤكسدات والمواد القابلة للاشتعال',
    quickActions: [
      { id: 'cs-matrix', label: 'اختبار توافق مادتين للتخزين', prompt: 'تحقق من توافق تخزين مادتين كيميائيتين مع بيان المسافة والخزانة المناسبة.' },
      { id: 'cs-audit', label: 'تقييم خزانة المواد الحالية', prompt: 'اقترح ترتيب الرفوف لتفادي التفاعلات الخطرة بين الأحماض والمؤكسدات.' },
    ],
  },
  [ROUTES.CHEMICAL_WASTE]: {
    routePath: ROUTES.CHEMICAL_WASTE,
    titleAr: 'إدارة النفايات الكيميائية',
    domain: 'safety',
    capabilities: ['analyze', 'autofill', 'camera', 'voice', 'tts'],
    supportsCamera: true,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'cw-neutralize', label: 'بروتوكول التحييد والتخلص الآمن', prompt: 'اقترح بروتوكول التحييد والتخزين المؤقت الآمن للنفايات الكيميائية المتوفرة.' },
      { id: 'cw-log', label: 'تحرير بطاقة ترحيل نفايات', prompt: 'جهّز بيانات بطاقة تصنيف وترحيل نفايات كيميائية للمعاينة.', mode: 'proposal' },
    ],
  },
  [ROUTES.MAINTENANCE]: {
    routePath: ROUTES.MAINTENANCE,
    titleAr: 'الصيانة والمعايرة',
    domain: 'inventory',
    capabilities: ['analyze', 'autofill', 'camera', 'voice', 'tts'],
    supportsCamera: true,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'mnt-diag', label: 'تشخيص عطل وتقدير تكلفة الصيانة', prompt: 'اقترح خطوات التشخيص الأولي والإصلاح أو المعايرة للأجهزة المعطلة.' },
      { id: 'mnt-cam', label: 'فحص العطل عبر الكاميرا', prompt: 'حلل صورة الجهاز المرفقة لاقتراح نوع العطل والإجراء الفني.', mode: 'camera' },
    ],
  },
  [ROUTES.SCRAPPING]: {
    routePath: ROUTES.SCRAPPING,
    titleAr: 'إسقاط التجهيزات والتكهين',
    domain: 'inventory',
    capabilities: ['analyze', 'autofill', 'camera', 'voice', 'tts'],
    supportsCamera: true,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'scr-just', label: 'صياغة التقرير التقني للإسقاط', prompt: 'حرر المبرر التقني لإسقاط تجهيز غير قابل للإصلاح للمعاينة قبل الاعتماد.', mode: 'proposal' },
      { id: 'scr-cam', label: 'توثيق حالة التجهيز بالكاميرا', prompt: 'افحص صورة الجهاز المتضرر لوصف التلف في محضر التكهين.', mode: 'camera' },
    ],
  },
  [ROUTES.LOAN_REQUEST]: {
    routePath: ROUTES.LOAN_REQUEST,
    titleAr: 'إعارة الوسائل التعليمية',
    domain: 'inventory',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'loan-check', label: 'مراجعة الإعارات المتأخرة', prompt: 'حدد الإعارات النشطة أو التي اقترب موعد إرجاعها مع تذكير مقترح.' },
      { id: 'loan-fill', label: 'ملء تعهد الإعارة ذكياً', prompt: 'اقترح حقول وصل إعارة وسيلة تعليمية وشروط إرجاعها للمعاينة.', mode: 'proposal' },
    ],
  },
  [ROUTES.QR_PRINT_CENTER]: {
    routePath: ROUTES.QR_PRINT_CENTER,
    titleAr: 'مركز طباعة رموز QR والملصقات',
    domain: 'inventory',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'qr-batch', label: 'ترتيب دفعة ملصقات المخبر', prompt: 'اقترح خطة ترقيم وطباعة ملصقات QR حسب الخزائن والأقسام.' },
      { id: 'qr-note', label: 'توصيات حجم ولصق البطاقات', prompt: 'ما هي أفضل مقاسات الملصقات للقوارير الزجاجية مقابل الأجهزة الكبيرة؟' },
    ],
  },

  // ── Pedagogical & Scheduling ──────────────────────────────────────────────
  [ROUTES.DAILY_REPORT]: {
    routePath: ROUTES.DAILY_REPORT,
    titleAr: 'التقرير اليومي للمخبر',
    domain: 'pedagogical',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'dr-draft', label: 'صياغة الملاحظات البيداغوجية اليومية', prompt: 'صغ ملخصاً احترافياً للتقرير اليومي بناءً على الحصص المنفذة أو الملاحظات المملاة.', mode: 'proposal' },
      { id: 'dr-check', label: 'تدقيق التقرير قبل التأشيرة', prompt: 'تحقق من اكتمال بيانات التقرير اليومي قبل إرساله للناظر أو المدير.' },
    ],
  },
  [ROUTES.TEACHERS]: {
    routePath: ROUTES.TEACHERS,
    titleAr: 'فريق الأساتذة',
    domain: 'pedagogical',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'tchr-load', label: 'توزيع المواد والأقسام المسندة', prompt: 'حلل قائمة الأساتذة وتوزيع الشعب والمخابر لاكتشاف أي نقص أو تداخل.' },
      { id: 'tchr-welcome', label: 'صياغة إشعار رمز الأستاذ الموثق', prompt: 'اكتب رسالة توجيهية مختصرة تشرح للأستاذ كيفية الدخول برمزه الوظيفي.', mode: 'proposal' },
    ],
  },
  [ROUTES.TIMETABLE]: {
    routePath: ROUTES.TIMETABLE,
    titleAr: 'جدولة الحصص الأسبوعية',
    domain: 'pedagogical',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'tt-conflict', label: 'اكتشاف تعارضات التوقيت', prompt: 'افحص الجدول الحالي وابحث عن تداخلات الأساتذة أو ضغط المخابر واقترح حلولاً.' },
      { id: 'tt-opt', label: 'اقتراح تعديل توقيت للمعاينة', prompt: 'اقترح توزيعاً محسناً لحصص الأعمال التطبيقية مع تبرير التعديل.', mode: 'proposal' },
    ],
  },
  [ROUTES.LAB_SCHEDULE]: {
    routePath: ROUTES.LAB_SCHEDULE,
    titleAr: 'جدول استعمال المخابر',
    domain: 'pedagogical',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'ls-util', label: 'قياس نسبة استغلال القاعات', prompt: 'احسب أوقات الذروة والفراغ في قاعات الفيزياء والعلوم واقترح مواعيد تحضير.' },
      { id: 'ls-slot', label: 'اقتراح حصة إضافية خالية', prompt: 'اقترح أفضل فترة شاغرة لحجز عمل تطبيقي إضافي.', mode: 'proposal' },
    ],
  },
  [ROUTES.PEDAGOGICAL_TRACKING]: {
    routePath: ROUTES.PEDAGOGICAL_TRACKING,
    titleAr: 'المتابعة البيداغوجية للمنهاج',
    domain: 'pedagogical',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'pt-delay', label: 'تشخيص التأخر البيداغوجي', prompt: 'حدد الوحدات المتأخرة عبر الأقسام واقترح خطة تدارك عملية.' },
      { id: 'pt-fill', label: 'تعبئة متابعة درس تطبيقي', prompt: 'اقترح حقول تسجيل وحدة ودرس التدرج السنوي للمعاينة.', mode: 'proposal' },
    ],
  },
  [ROUTES.FOLLOW_UP_REGISTRY]: {
    routePath: ROUTES.FOLLOW_UP_REGISTRY,
    titleAr: 'سجل المتابعة والتوجيهات',
    domain: 'pedagogical',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'fu-summary', label: 'تلخيص الملاحظات التفتيشية والتوجيهات', prompt: 'لخص أهم التوجيهات المسجلة في السجل وحوّلها إلى خطوات متابعة.' },
      { id: 'fu-draft', label: 'صياغة محضر متابعة دوري', prompt: 'اقترح صياغة رسمية لتسجيل زيارة أو متابعة داخل السجل.', mode: 'proposal' },
    ],
  },
  [ROUTES.STUDENT_GROUPS]: {
    routePath: ROUTES.STUDENT_GROUPS,
    titleAr: 'تسيير الأفواج التربوية',
    domain: 'pedagogical',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'sg-balance', label: 'توازن الأفواج وسعة المخبر', prompt: 'قيم عدد التلاميذ في كل فوج مقارنة بسعة طاولات العمل التطبيقي والسلامة.' },
      { id: 'sg-plan', label: 'اقتراح تقسيم أفواج أ وب', prompt: 'اقترح تقسيماً متوازناً للأفواج مع إجراءات توزيع الأدوات.', mode: 'proposal' },
    ],
  },
  [ROUTES.EDUCATIONAL_MAP]: {
    routePath: ROUTES.EDUCATIONAL_MAP,
    titleAr: 'الخريطة التربوية للمؤسسة',
    domain: 'pedagogical',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'em-needs', label: 'تقدير احتياجات المخابر من الخريطة', prompt: 'احسب احتياج المخابر من الأفواج والوسائل انطلاقاً من الخريطة التربوية.' },
      { id: 'em-report', label: 'ملخص إحصائي للخريطة التربوية', prompt: 'أنشئ ملخصاً رسمياً لعدد الأقسام والأفواج حسب المستويات والشعب.', mode: 'proposal' },
    ],
  },
  [ROUTES.SMART_FORMS]: {
    routePath: ROUTES.SMART_FORMS,
    titleAr: 'المولد الذكي للنماذج',
    domain: 'pedagogical',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'sf-draft', label: 'توليد نموذج إداري أو بيداغوجي', prompt: 'صمم حقول ونص نموذج مخبري رسمي حسب الطلب للمعاينة.', mode: 'proposal' },
      { id: 'sf-refine', label: 'تحسين الصياغة الرسمية للنموذج', prompt: 'دقق الصياغة الإدارية والقانونية للنموذج الحالي.' },
    ],
  },
  [ROUTES.ACTIVITY_REQUEST]: {
    routePath: ROUTES.ACTIVITY_REQUEST,
    titleAr: 'طلب نشاط تطبيقي',
    domain: 'pedagogical',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: true,
    supportsAutofill: true,
    stemContextHint: 'تحضير مستلزمات التجارب والكواشف واحتياطات السلامة لطلبات الأساتذة',
    quickActions: [
      { id: 'ar-fill', label: 'تعبئة طلب التجربة ومستلزماتها', prompt: 'اقترح المواد الكيميائية والزجاجيات والأدوات المطلوبة للنشاط المختار للمعاينة.', mode: 'proposal' },
      { id: 'ar-safe', label: 'تقييم مخاطر النشاط المطلوب', prompt: 'حدد احتياطات السلامة الواجب توفيرها قبل الموافقة على تنفيذ النشاط.' },
    ],
  },
  [ROUTES.SYNC]: {
    routePath: ROUTES.SYNC,
    titleAr: 'مزامنة الحصص والتدرج',
    domain: 'pedagogical',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'syn-diff', label: 'رصد الفوارق بين الأفواج المتوازية', prompt: 'حلل تزامن الحصص بين الأفواج لنفس المستوى وحدد مواضع التباعد.' },
      { id: 'syn-plan', label: 'اقتراح جدول توحيد التدرج', prompt: 'اقترح خطوات توحيد وتيرة التجارب بين الأفواج.', mode: 'proposal' },
    ],
  },
  [ROUTES.LAB_EXPERIMENTS]: {
    routePath: ROUTES.LAB_EXPERIMENTS,
    titleAr: 'سجل التجارب المخبرية المقررة',
    domain: 'pedagogical',
    capabilities: ['analyze', 'autofill', 'tutor', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: true,
    supportsAutofill: true,
    stemContextHint: 'بروتوكولات التجارب الفيزيائية والكيميائية وعلوم الطبيعة في المنهاج الجزائري',
    quickActions: [
      { id: 'le-protocol', label: 'شرح البروتوكول التجريبي والمعادلات', prompt: 'اشرح الخطوات العملية والمعادلات العلمية للتجربة المحددة.', mode: 'tutor' },
      { id: 'le-draft', label: 'توليد بطاقة تجربة جديدة للمعاينة', prompt: 'اقترح حقول تجربة مخبرية كاملة مع المواد والسلامة للمعاينة.', mode: 'proposal' },
    ],
  },
  [ROUTES.LAB_ASSISTANT]: {
    routePath: ROUTES.LAB_ASSISTANT,
    titleAr: 'المساعد المخبري الذكي',
    domain: 'pedagogical',
    capabilities: ['analyze', 'autofill', 'tutor', 'camera', 'voice', 'tts'],
    supportsCamera: true,
    supportsStemTutor: true,
    supportsAutofill: true,
    stemContextHint: 'تخطيط التجارب، التحقق من التوافق الكيميائي، والإرشاد المخبري الشامل',
    quickActions: [
      { id: 'la-voice', label: 'طرح سؤال مخبري بالصوت', prompt: 'اشرح خطوات تحضير المحاليل المعايرة وضبط الأمن المخبري.' },
      { id: 'la-tutor', label: 'وضع المعلم العلمي المتعمق', prompt: 'ساعدني في شرح تجربة مخبرية مع التمارين التقييمية.', mode: 'tutor' },
    ],
  },

  // ── Scientific Labs, 3D Viewers & Simulations (Interactive STEM Tutor) ────
  [ROUTES.CALCULATORS]: {
    routePath: ROUTES.CALCULATORS,
    titleAr: 'الحاسبة المخبرية لتحضير المحاليل',
    domain: 'scientific',
    capabilities: ['analyze', 'tutor', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: true,
    supportsAutofill: false,
    stemContextHint: 'حساب التركيز المولي، الكتلة المولية، التخفيف C1V1=C2V2، تحضير الأحماض التجارية، والـ pH',
    quickActions: [
      { id: 'calc-steps', label: 'شرح خطوات التحضير وبروتوكول الأمان', prompt: 'اشرح لي خطوات تحضير المحلول حسابياً وعملياً مع قاعدة إضافة الحمض للماء.', mode: 'tutor' },
      { id: 'calc-verify', label: 'التحقق من صحة التحويلات والوحدات', prompt: 'تحقق من صحة التحويل بين g/L و mol/L والكثافة والنقاوة في المعطيات الحالية.', mode: 'tutor' },
    ],
  },
  [ROUTES.PERIODIC_TABLE]: {
    routePath: ROUTES.PERIODIC_TABLE,
    titleAr: 'الجدول الدوري التفاعلي',
    domain: 'scientific',
    capabilities: ['analyze', 'tutor', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: true,
    supportsAutofill: false,
    stemContextHint: 'التوزيع الإلكتروني، الكهروسلبية، نصف القطر الذري، العائلات الكيميائية، والنظائر',
    quickActions: [
      { id: 'pt-explain', label: 'تفسير التوزيع الإلكتروني والخصائص الدورية', prompt: 'اشرح التوزيع الإلكتروني وموقع العنصر المختار وسلوكه الكيميائي المتوقع.', mode: 'tutor' },
      { id: 'pt-quiz', label: 'سؤال تدريبي حول العنصر', prompt: 'اطرح عليّ سؤالاً تطبيقياً حول خصائص هذا العنصر مع التصحيح.', mode: 'tutor' },
    ],
  },
  [ROUTES.CHEMISTRY_TOOLS]: {
    routePath: ROUTES.CHEMISTRY_TOOLS,
    titleAr: 'أدوات الكيمياء وموازنة المعادلات',
    domain: 'scientific',
    capabilities: ['analyze', 'tutor', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: true,
    supportsAutofill: false,
    stemContextHint: 'موازنة المعادلات الكيميائية، الأكسدة والإرجاع، الكتلة المولية، والحصيلة المولية',
    quickActions: [
      { id: 'ct-balance', label: 'شرح طريقة موازنة المعادلة خطوة بخطوة', prompt: 'اشرح خطوات موازنة المعادلة الكيميائية وحساب التقدم الأعظمي x_max.', mode: 'tutor' },
      { id: 'ct-redox', label: 'تحديد المؤكسد والمرجع والثنائيات', prompt: 'استخرج الثنائيات (Ox/Red) والمعادلتين النصفيتين للتفاعل المدروس.', mode: 'tutor' },
    ],
  },
  [ROUTES.ATOM_3D]: {
    routePath: ROUTES.ATOM_3D,
    titleAr: 'مجسمات الذرات ثلاثية الأبعاد 3D',
    domain: 'scientific',
    capabilities: ['analyze', 'tutor', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: true,
    supportsAutofill: false,
    stemContextHint: 'نموذج بور، المدارات الإلكترونية، البروتونات والنيوترونات، وتكوين الشوارد',
    quickActions: [
      { id: 'at-model', label: 'تفسير بنية النواة والمدارات', prompt: 'فسّر بنية هذه الذرة وتوزيع إلكترونات التكافؤ في المدار الأخير.', mode: 'tutor' },
      { id: 'at-ion', label: 'تنبؤ بتكوين الشاردة المستقرة', prompt: 'ما الشاردة المتوقعة لهذه الذرة ولماذا تحقق القاعدة الثمانية؟', mode: 'tutor' },
    ],
  },
  [ROUTES.VIRTUAL_LAB]: {
    routePath: ROUTES.VIRTUAL_LAB,
    titleAr: 'المخبر الافتراضي التفاعلي',
    domain: 'scientific',
    capabilities: ['analyze', 'tutor', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: true,
    supportsAutofill: false,
    stemContextHint: 'المعايرة اللونية والـ pH-مترية، تفاعلات الحمض-أساس، الكشف عن الشوارد، وتفسير المنحنيات',
    quickActions: [
      { id: 'vl-guide', label: 'إرشادي أثناء التجربة الافتراضية', prompt: 'فسّر الظاهرة الملاحظة الآن في المخبر الافتراضي وحدد نقطة التكافؤ أو الكاشف المناسب.', mode: 'tutor' },
      { id: 'vl-error', label: 'تحليل أخطاء القياس الافتراضية', prompt: 'ما مصادر الخطأ التجريبي في هذه التجربة وكيف نقللها مخبرياً؟', mode: 'tutor' },
    ],
  },
  [ROUTES.WORKSHEET_GENERATOR]: {
    routePath: ROUTES.WORKSHEET_GENERATOR,
    titleAr: 'مولد أوراق العمل والاختبارات',
    domain: 'scientific',
    capabilities: ['analyze', 'autofill', 'tutor', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: true,
    supportsAutofill: true,
    stemContextHint: 'بناء وضعيات إدماجية وتمارين عملية وسلالم تنقيط وفق المقاربة بالكفاءات',
    quickActions: [
      { id: 'wg-draft', label: 'توليد تمرين عملي مع سلم التنقيط', prompt: 'صمم ورقة عمل تطبيقية متدرجة الصعوبة مع الحل النموذجي للمعاينة.', mode: 'proposal' },
      { id: 'wg-adapt', label: 'تكييف الأسئلة لمستوى التلاميذ', prompt: 'اقترح نسخة مبسطة وأخرى متقدمة لنفس الموضوع العلمي.', mode: 'tutor' },
    ],
  },
  [ROUTES.EXAO]: {
    routePath: ROUTES.EXAO,
    titleAr: 'التجريب المدعم بالحاسوب (ExAO)',
    domain: 'scientific',
    capabilities: ['analyze', 'tutor', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: true,
    supportsAutofill: false,
    stemContextHint: 'التقاط المعطيات عبر اللواقط (pH، الناقلية، التوتر، الحرارة، الأكسجين) وتحليل المنحنيات التجريبية',
    quickActions: [
      { id: 'ex-curve', label: 'قراءة وتفسير المنحنى التجريبي', prompt: 'حلل شكل المنحنى في ExAO وفسّر مناطق التغير السريع وثابت الزمن أو التكافؤ.', mode: 'tutor' },
      { id: 'ex-sensor', label: 'معايرة اللواقط وضبط تردد الالتقاط', prompt: 'ما أفضل إعدادات زمن القياس ومعايرة اللاقط قبل بدء التسجيل؟', mode: 'tutor' },
    ],
  },
  [ROUTES.PHYSICS_SIMULATIONS]: {
    routePath: ROUTES.PHYSICS_SIMULATIONS,
    titleAr: 'محاكاة الظواهر الفيزيائية',
    domain: 'scientific',
    capabilities: ['analyze', 'tutor', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: true,
    supportsAutofill: false,
    stemContextHint: 'الميكانيك، السقوط الحر، النواس المرن والبسيط، الكهرباء RC/RL، البصريات والأمواج',
    quickActions: [
      { id: 'ph-law', label: 'استنتاج القانون الفيزيائي من المحاكاة', prompt: 'اربط بين المتغيرات الظاهرة في المحاكاة واكتب المعادلة التفاضلية أو القانون الحاكم.', mode: 'tutor' },
      { id: 'ph-param', label: 'اقتراح تجربة تغيير متغير واحد', prompt: 'ماذا يحدث إذا ضاعفنا الكتلة أو السعة أو المقاومة في هذه المحاكاة؟', mode: 'tutor' },
    ],
  },
  [ROUTES.VIRTUAL_MICROSCOPE]: {
    routePath: ROUTES.VIRTUAL_MICROSCOPE,
    titleAr: 'المجهر الضوئي الافتراضي',
    domain: 'scientific',
    capabilities: ['analyze', 'tutor', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: true,
    supportsAutofill: false,
    stemContextHint: 'الفحص المجهري للخلايا النباتية والحيوانية، الانقسام الخيطي المتساوي، حساب التكبير، وضبط الإضاءة',
    quickActions: [
      { id: 'vm-id', label: 'التعرف على العضيات والأنسجة المرئية', prompt: 'اشرح المكونات الخلوية التي تظهر في هذه العينة عند التكبير الحالي.', mode: 'tutor' },
      { id: 'vm-focus', label: 'نصيحة ضبط الحجاب الحاجز والضبط الدقيق', prompt: 'لماذا تصبح الصورة باهتة عند التكبير القوي ×40 أو ×100 وكيف نضبطها؟', mode: 'tutor' },
    ],
  },
  [ROUTES.SCIENTIFIC_CALCULATOR]: {
    routePath: ROUTES.SCIENTIFIC_CALCULATOR,
    titleAr: 'الحاسبة العلمية المتقدمة',
    domain: 'scientific',
    capabilities: ['analyze', 'tutor', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: true,
    supportsAutofill: false,
    stemContextHint: 'اللوغاريتمات، الدوال المثلثية، الأعداد المركبة، التحليل البعدي، والأرقام المعنوية',
    quickActions: [
      { id: 'sc-explain', label: 'تفسير خطوات الحساب العلمي', prompt: 'اشرح ترتيب الأولويات الرياضية أو تحويل الوحدات في المسألة الحالية.', mode: 'tutor' },
      { id: 'sc-sig', label: 'قاعدة الأرقام المعنوية والارتياب', prompt: 'كيف نحدد عدد الأرقام المعنوية والارتياب المطلق في النتيجة المخبرية؟', mode: 'tutor' },
    ],
  },
  [ROUTES.MOLECULAR_VIEWER]: {
    routePath: ROUTES.MOLECULAR_VIEWER,
    titleAr: 'عارض الجزيئات ثلاثي الأبعاد 3D',
    domain: 'scientific',
    capabilities: ['analyze', 'tutor', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: true,
    supportsAutofill: false,
    stemContextHint: 'تمثيل لويس، هندسة VSEPR، القطبية، الزوايا التكافئية، والزمر الوظيفية العضوية',
    quickActions: [
      { id: 'mol-vsepr', label: 'تحديد الهندسة الفراغية والقطبية', prompt: 'اشرح الشكل الهندسي للجزيء المعروض وفق نظرية VSEPR وهل هو قطبي أم لا.', mode: 'tutor' },
      { id: 'mol-func', label: 'تسمية الزمرة الوظيفية والتفاعلات', prompt: 'حدد الزمر الوظيفية وخصائصها الكيميائية الأساسية.', mode: 'tutor' },
    ],
  },
  [ROUTES.ASTRONOMY]: {
    routePath: ROUTES.ASTRONOMY,
    titleAr: 'الفضاء وعلم الفلك',
    domain: 'scientific',
    capabilities: ['analyze', 'tutor', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: true,
    supportsAutofill: false,
    stemContextHint: 'قوانين كيبلر، المدارات الكوكبية، أطوار القمر، الكسوف والخسوف، والطيف النجمي',
    quickActions: [
      { id: 'ast-orb', label: 'تطبيق قوانين كيبلر والجاذبية', prompt: 'فسّر الحركة المدارية الظاهرة باستخدام قانون الجذب العام وقوانين كيبلر.', mode: 'tutor' },
      { id: 'ast-phen', label: 'تفسير ظاهرة فلكية للتلاميذ', prompt: 'قدّم شرحاً مبسطاً لأطوار القمر أو الكسوف والخسوف مع رسم ذهني.', mode: 'tutor' },
    ],
  },
  [ROUTES.EARTH_SCIENCES]: {
    routePath: ROUTES.EARTH_SCIENCES,
    titleAr: 'علوم الأرض والجيولوجيا',
    domain: 'scientific',
    capabilities: ['analyze', 'tutor', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: true,
    supportsAutofill: false,
    stemContextHint: 'تكتونية الصفائح، الطبقات الجيولوجية، الصخور النارية والرسوبية والمتحولة، والنشاط الزلزالي بالجزائر',
    quickActions: [
      { id: 'es-rocks', label: 'مفتاح التمييز بين الصخور والمعادن', prompt: 'كيف يميز التلميذ عملياً بين الصخور الكلسية والغرانيت والبازلت في المخبر؟', mode: 'tutor' },
      { id: 'es-tect', label: 'تفسير الظواهر الزلزالية والتكتونية', prompt: 'اشرح آلية التقارب التكتوني وبنية الكرة الأرضية الداخلية.', mode: 'tutor' },
    ],
  },
  [ROUTES.ANATOMY]: {
    routePath: ROUTES.ANATOMY,
    titleAr: 'نماذج التشريح والأجهزة الحيوية 3D',
    domain: 'scientific',
    capabilities: ['analyze', 'tutor', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: true,
    supportsAutofill: false,
    stemContextHint: 'الجهاز العصبي، القلب والدوران، التنفس، الهضم، والمناعة وفق المنهاج الجزائري',
    quickActions: [
      { id: 'ana-fn', label: 'ربط البنية بالوظيفة الفيزيولوجية', prompt: 'اشرح العلاقة بين البنية التشريحية للعضو المختار ووظيفته الحيوية.', mode: 'tutor' },
      { id: 'ana-quiz', label: 'سؤال تسمية بيانات وتفسير', prompt: 'اختبرني في تحديد الأجزاء التشريحية الأساسية ووظيفة كل جزء.', mode: 'tutor' },
    ],
  },

  // ── Safety, Legislation & Library ─────────────────────────────────────────
  [ROUTES.SAFETY]: {
    routePath: ROUTES.SAFETY,
    titleAr: 'الأمن والسلامة والحوادث',
    domain: 'safety',
    capabilities: ['analyze', 'autofill', 'camera', 'voice', 'tts'],
    supportsCamera: true,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'saf-inc', label: 'تحليل الأسباب الجذرية للحوادث', prompt: 'حلل الحوادث المسجلة واستخلص الإجراءات التصحيحية الفورية.' },
      { id: 'saf-rep', label: 'مسودة تصريح بحادث مخبري', prompt: 'اقترح حقول تقرير حادث أو تنبيه سلامة للمعاينة قبل التسجيل.', mode: 'proposal' },
      { id: 'saf-cam', label: 'معاينة موقع أو خطر بالكاميرا', prompt: 'افحص الصورة لتقييم الخطر المخبري واقتراح تدخل فوري.', mode: 'camera' },
    ],
  },
  [ROUTES.SAFETY_GUIDE]: {
    routePath: ROUTES.SAFETY_GUIDE,
    titleAr: 'دليل السلامة والإسعافات المخبرية',
    domain: 'safety',
    capabilities: ['analyze', 'tutor', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: true,
    supportsAutofill: false,
    stemContextHint: 'إجراءات الطوارئ، غسل العين، الحروق الكيميائية، طفايات الحريق، ورموز الخطر GHS',
    quickActions: [
      { id: 'sg-emerg', label: 'بروتوكول طوارئ فوري (صوتياً)', prompt: 'ما التصرف الإسعافي الصحيح عند ملامسة حمض مركز للجلد أو العين؟', mode: 'tutor' },
      { id: 'sg-ext', label: 'اختيار نوع مطفأة الحريق المناسبة', prompt: 'قارن بين أنواع طفايات الحريق ومتى يُمنع استخدام الماء في المخبر.' },
    ],
  },
  [ROUTES.SCHOOL_LEGISLATION]: {
    routePath: ROUTES.SCHOOL_LEGISLATION,
    titleAr: 'التشريع المدرسي والقرارات المنظمة',
    domain: 'safety',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'leg-qa', label: 'البحث القانوني وتفسير المهام', prompt: 'لخص الصلاحيات والمهام القانونية لموظفي المخابر وحقوقهم المهنية حسب النصوص الرسمية.' },
      { id: 'leg-ref', label: 'اقتباس مرجع قانوني لمراسلة', prompt: 'استخرج المراجع القانونية المناسبة لإدراجها في طلب إداري.', mode: 'proposal' },
    ],
  },
  [ROUTES.DOCUMENT_LIBRARY]: {
    routePath: ROUTES.DOCUMENT_LIBRARY,
    titleAr: 'المكتبة الرقمية والوثائق',
    domain: 'pedagogical',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'doc-org', label: 'تنظيم وتصنيف الوثائق المرجعية', prompt: 'اقترح أفضل طريقة لتصنيف المذكرات والتدرجات داخل المكتبة الرقمية.' },
      { id: 'doc-sum', label: 'تلخيص وثيقة أو تحضير وصف', prompt: 'اقترح وصفاً وعنواناً وكلمات مفتاحية لوثيقة مخبرية للمعاينة.', mode: 'proposal' },
    ],
  },
  [ROUTES.PROFESSIONAL_EXAMS]: {
    routePath: ROUTES.PROFESSIONAL_EXAMS,
    titleAr: 'التحضير للامتحانات المهنية',
    domain: 'scientific',
    capabilities: ['analyze', 'tutor', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: true,
    supportsAutofill: false,
    stemContextHint: 'مواضيع الامتحانات المهنية لملحق رئيسي بالمخبر ومشرفي التربية: تشريع، تسيير مخبري، وتقنيات تجريبية',
    quickActions: [
      { id: 'pe-mock', label: 'طرح سؤال امتحان مهني مع التصحيح', prompt: 'اطرح عليّ سؤالاً نموذجياً في مسابقة ملحق رئيسي بالمخبر (تشريع أو تقنية مخبرية) مع الحل.', mode: 'tutor' },
      { id: 'pe-plan', label: 'برنامج مراجعة مركّز', prompt: 'ضع خطة مراجعة أسبوعية لمحاور الامتحان المهني.' },
    ],
  },

  // ── Management, Reports, Archive, Settings & Diagnostics ──────────────────
  [ROUTES.REPORTS]: {
    routePath: ROUTES.REPORTS,
    titleAr: 'التقارير الإحصائية الرسمية',
    domain: 'management',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'rep-synth', label: 'تحليل سردي للإحصائيات الدورية', prompt: 'حوّل إحصائيات المواد والتجارب والأعطال الظاهرة إلى خلاصة تحليلية احترافية.' },
      { id: 'rep-notes', label: 'تعبئة ملاحظات التقرير الدوري', prompt: 'اقترح فقرة التوصيات والملاحظات الرسمية لتضمينها في التقرير الدوري للمعاينة.', mode: 'proposal' },
    ],
  },
  [ROUTES.ARCHIVE]: {
    routePath: ROUTES.ARCHIVE,
    titleAr: 'الأرشيف الرقمي للتقارير',
    domain: 'management',
    capabilities: ['analyze', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: false,
    quickActions: [
      { id: 'arc-trend', label: 'استخلاص اتجاهات النشاط عبر الأشهر', prompt: 'حلل السجلات المؤرشفة لاستنتاج فترات الذروة والتحديات المتكررة.' },
      { id: 'arc-comp', label: 'توصيات تحسين الأرشفة والتأشير', prompt: 'اقترح طريقة لمراجعة التقارير غير المؤشرة وإغلاق الملفات الشهرية.' },
    ],
  },
  [ROUTES.ADMIN_TEMPLATES]: {
    routePath: ROUTES.ADMIN_TEMPLATES,
    titleAr: 'نماذج الوثائق الإدارية',
    domain: 'management',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'at-draft', label: 'توليد نص وثيقة إدارية رسمية', prompt: 'صغ مسودة محضر أو مراسلة مخبرية بالصيغة الإدارية الجزائرية للمعاينة.', mode: 'proposal' },
      { id: 'at-review', label: 'تدقيق لغوي وإداري للوثيقة', prompt: 'راجع صياغة المراسلة وتأكد من وجود الصفة والموضوع والمراجع.' },
    ],
  },
  [ROUTES.BUDGET_PURCHASES]: {
    routePath: ROUTES.BUDGET_PURCHASES,
    titleAr: 'الميزانية والطلبيات',
    domain: 'management',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'bp-prio', label: 'ترتيب بنود الميزانية حسب الأهمية', prompt: 'صنّف الطلبيات والمشتريات حسب أولوية الأمن المخبري والمنهاج التربوي.' },
      { id: 'bp-just', label: 'صياغة مبرر طلب شراء للمقتصد', prompt: 'اقترح حقول طلب شراء أو مبرراً تقنياً قبل الاعتماد.', mode: 'proposal' },
    ],
  },
  [ROUTES.SETTINGS]: {
    routePath: ROUTES.SETTINGS,
    titleAr: 'الإعدادات الشخصية والربط الذكي',
    domain: 'management',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'set-check', label: 'تدقيق اكتمال إعدادات الحساب والمخبر', prompt: 'تحقق من جاهزية إعدادات المؤسسة، الرتبة القانونية، والربط بمفتاح Gemini الشخصي.' },
      { id: 'set-help', label: 'شرح ميزات تشفير المفتاح والنسخ', prompt: 'اشرح كيف يعمل المفتاح المشفر الشخصي مقارنة بالخادم المشترك.' },
    ],
  },
  [ROUTES.BACKUP_CENTER]: {
    routePath: ROUTES.BACKUP_CENTER,
    titleAr: 'مركز النسخ الاحتياطي والبيانات',
    domain: 'management',
    capabilities: ['analyze', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: false,
    quickActions: [
      { id: 'bk-audit', label: 'قائمة فحص قبل التصدير أو الاستيراد', prompt: 'اذكر خطوات التحقق الآمنة قبل استيراد نسخة احتياطية شاملة لتجنب فقدان السجلات.' },
      { id: 'bk-schedule', label: 'توصيات وتيرة الحفظ الدوري', prompt: 'ما أفضل جدول دوري لأخذ نسخ احتياطية كاملة للمخبر خلال السنة الدراسية؟' },
    ],
  },
  [ROUTES.DATABASE_MANAGEMENT]: {
    routePath: ROUTES.DATABASE_MANAGEMENT,
    titleAr: 'إدارة قاعدة البيانات والصيانة',
    domain: 'management',
    capabilities: ['analyze', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: false,
    quickActions: [
      { id: 'db-hygiene', label: 'فحص سلامة وتناسق الجداول', prompt: 'قدّم إرشادات لتنظيف السجلات المكررة والتحقق من صحة الترابط قبل أي حذف جماعي.' },
      { id: 'db-safe', label: 'تحذيرات ما قبل التصفير', prompt: 'ما الخطوات الإلزامية قبل تصفير أو إعادة تهيئة مجموعات البيانات؟' },
    ],
  },
  [ROUTES.SCHOOL_CALENDAR]: {
    routePath: ROUTES.SCHOOL_CALENDAR,
    titleAr: 'الرزنامة المدرسية والإدارية',
    domain: 'management',
    capabilities: ['analyze', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: false,
    quickActions: [
      { id: 'cal-next', label: 'تلخيص المواعيد والاختبارات القادمة', prompt: 'رتّب مواعيد الاختبارات الفصلية والعطل والامتحانات الرسمية القادمة لموسم 2026-2027.' },
    ],
  },
  [ROUTES.OFFICIAL_BULLETIN]: {
    routePath: ROUTES.OFFICIAL_BULLETIN,
    titleAr: 'النشرة الرسمية للتربية الوطنية',
    domain: 'management',
    capabilities: ['analyze', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: false,
    quickActions: [
      { id: 'bul-guide', label: 'دليل محتويات النشرة الرسمية', prompt: 'اشرح أنواع النصوص التنظيمية التي تصدر في النشرة الرسمية لوزارة التربية الوطنية وكيفية توثيق مراجعها.' },
    ],
  },
  [ROUTES.EDUCATION_DIRECTORATES]: {
    routePath: ROUTES.EDUCATION_DIRECTORATES,
    titleAr: 'مديريات التربية بالولايات',
    domain: 'management',
    capabilities: ['analyze', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: false,
    quickActions: [
      { id: 'dir-tasks', label: 'تلخيص مهام مديرية التربية (المرسوم 90-174)', prompt: 'لخّص المهام الأساسية لمديريات التربية على مستوى الولاية وفق المرسوم التنفيذي 90-174 وهيكلة مصالحها.' },
    ],
  },
  [ROUTES.IMPORTANT_LINKS]: {
    routePath: ROUTES.IMPORTANT_LINKS,
    titleAr: 'موارد وروابط تربوية هامة',
    domain: 'management',
    capabilities: ['analyze', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: false,
    quickActions: [
      { id: 'lnk-find', label: 'توجيه سريع للمنصة الوزارية المناسبة', prompt: 'ساعدني في اختيار البوابة الرسمية المناسبة (فضاء الموظف، الديوان، التفتيش).' },
    ],
  },
  [ROUTES.SUPPORT]: {
    routePath: ROUTES.SUPPORT,
    titleAr: 'الدعم الفني والاقتراحات',
    domain: 'management',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'sup-draft', label: 'صياغة تذكرة دعم أو طلب ميزة', prompt: 'حوّل وصفي المختصر إلى تذكرة دعم فني واضحة بالخطوات المتوقعة للمعاينة.', mode: 'proposal' },
    ],
  },
  [ROUTES.DIAGNOSTIC]: {
    routePath: ROUTES.DIAGNOSTIC,
    titleAr: 'تشخيص النظام والاتصال',
    domain: 'management',
    capabilities: ['analyze', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: false,
    quickActions: [
      { id: 'dia-exp', label: 'تفسير نتائج فحص الاتصال والصلاحيات', prompt: 'فسّر رسائل التشخيص الظاهرة واقترح خطوات الإصلاح العملية.' },
    ],
  },
  [ROUTES.DESIGN_SYSTEM]: {
    routePath: ROUTES.DESIGN_SYSTEM,
    titleAr: 'نظام التصميم والواجهة',
    domain: 'management',
    capabilities: ['analyze', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: false,
    quickActions: [
      { id: 'ds-guide', label: 'مراجعة تناسق الألوان وإمكانية الوصول', prompt: 'قيم تباين الألوان ووضوح الخطوط في الوضعين الفاتح والداكن.' },
    ],
  },
};

export function resolvePageAiSpec(pathname: string): PageAiRouteSpec {
  const clean = normalizeRoutePath(pathname);
  if (PAGE_AI_ROUTE_CATALOG[clean]) {
    return PAGE_AI_ROUTE_CATALOG[clean];
  }

  // Fallback for any dynamic or nested subroute inside workspace
  const matchedPrefix = Object.values(PAGE_AI_ROUTE_CATALOG).find(
    (spec) => spec.routePath !== ROUTES.HOME && clean.startsWith(`${spec.routePath}/`)
  );
  if (matchedPrefix) {
    return matchedPrefix;
  }

  return {
    routePath: clean,
    titleAr: 'مساحة العمل المخبرية',
    domain: 'management',
    capabilities: ['analyze', 'autofill', 'voice', 'tts'],
    supportsCamera: false,
    supportsStemTutor: false,
    supportsAutofill: true,
    quickActions: [
      { id: 'gen-analyze', label: 'تحليل معطيات الصفحة', prompt: 'لخص محتوى هذه الصفحة واقترح الخطوات العملية التالية.' },
      { id: 'gen-draft', label: 'مساعدة في الصياغة أو التعبئة', prompt: 'ساعدني في صياغة نص أو اقتراح حقول مناسبة لهذه الصفحة للمعاينة.', mode: 'proposal' },
    ],
  };
}
