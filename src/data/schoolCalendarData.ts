export type SchoolCalendarCategoryId =
  | 'exams_term'
  | 'national_exams'
  | 'holidays'
  | 'teacher_transfer'
  | 'admin_transfer'
  | 'announcements'
  | 'orientation'
  | 'primary_grade1'
  | 'preparatory'
  | 'exceptional_reg'
  | 'wilaya_teachers'
  | 'wilaya_admins'
  | 'school_entry'
  | 'reintegration'
  | 'competencies';

export interface SchoolCalendarCategory {
  id: SchoolCalendarCategoryId;
  key: string;
  label: string;
  color: string;
}

export interface SchoolCalendarEvent {
  id: string;
  start: string; // YYYY-MM-DD (inclusive)
  end?: string; // YYYY-MM-DD (inclusive, omitted for single-day events)
  categoryId: SchoolCalendarCategoryId;
  title: string;
}

export interface CalendarGridDay {
  isoDate: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isWeekend: boolean;
  isToday: boolean;
}

export const SCHOOL_CALENDAR_CATEGORIES: SchoolCalendarCategory[] = [
  { id: 'exams_term', key: 'اختبارات', label: 'إختبارات', color: '#8B0000' },
  { id: 'national_exams', key: 'امتحانات', label: 'الامتحانات المدرسية', color: '#f08080' },
  { id: 'holidays', key: 'عطل', label: 'عطل', color: '#006400' },
  { id: 'teacher_transfer', key: 'أساتذة', label: 'الحركة التنقلية للأساتذة', color: '#007BA7' },
  { id: 'admin_transfer', key: 'إداريون', label: 'الحركة التنقلية للإداريين', color: '#d2691e' },
  { id: 'announcements', key: 'إعلانات', label: 'إعلانات', color: '#FFD700' },
  { id: 'orientation', key: 'توجيه', label: 'التوجيه', color: '#FF69B4' },
  { id: 'primary_grade1', key: 'أولى', label: 'التسجيل في السنة الأولى ابتدائي', color: '#4b0082' },
  { id: 'preparatory', key: 'تحضيري', label: 'التسجيل في التربية التحضيرية', color: '#1E90FF' },
  { id: 'exceptional_reg', key: 'استثنائي', label: 'التسجيل الاستثنائي في السنة الأولى ابتدائي', color: '#32CD32' },
  { id: 'wilaya_teachers', key: 'ولائي-أساتذة', label: 'الدخول والخروج الولائي للاساتذة', color: '#2F4F4F' },
  {
    id: 'wilaya_admins',
    key: 'ولائي-إداريين',
    label: 'الدخول والخروج الولائي لموظفي إدارة مؤسسات التربية والتعليم',
    color: '#00CED1',
  },
  { id: 'school_entry', key: 'دخول', label: 'الدخول المدرسي', color: '#000FBF' },
  { id: 'reintegration', key: 'إدماج', label: 'إعادة إدماج التلاميذ', color: '#8B4513' },
  { id: 'competencies', key: 'مكتسبات', label: 'تقييم المكتسبات', color: '#9370DB' },
];

export const SCHOOL_CALENDAR_CATEGORY_MAP: Record<SchoolCalendarCategoryId, SchoolCalendarCategory> =
  SCHOOL_CALENDAR_CATEGORIES.reduce(
    (acc, cat) => {
      acc[cat.id] = cat;
      return acc;
    },
    {} as Record<SchoolCalendarCategoryId, SchoolCalendarCategory>
  );

export const SCHOOL_CALENDAR_EVENTS: SchoolCalendarEvent[] = [
  // ——— اختبارات (إختبارات) ———
  { id: 'ex-1', start: '2025-05-11', end: '2025-05-15', categoryId: 'exams_term', title: 'اختبارات الفصل الثالث لسنة الثالثة ثانوي' },
  { id: 'ex-2', start: '2025-05-12', end: '2025-05-14', categoryId: 'exams_term', title: 'اختبارات الفصل الثالث لسنة رابعة متوسط' },
  { id: 'ex-3', start: '2025-05-18', end: '2025-05-22', categoryId: 'exams_term', title: 'اختبارات الفصل الثالث لطولر الثانوي -1ثانوي -2ثانوي' },
  { id: 'ex-4', start: '2025-05-18', end: '2025-05-22', categoryId: 'exams_term', title: 'اختبارات الفصل الثالث للطور المتوسط (1-2-3 متوسط)' },
  { id: 'ex-5', start: '2025-05-18', end: '2025-05-22', categoryId: 'exams_term', title: 'اختبارات الفصل الثالث لمرحلة التعليم الابتدائي' },
  { id: 'ex-6', start: '2025-06-23', end: '2025-06-24', categoryId: 'exams_term', title: 'الامتحانات الاستدراكية لسنوات 2-3-4 من التعليم الابتدائي' },
  { id: 'ex-7', start: '2025-06-23', end: '2025-06-24', categoryId: 'exams_term', title: 'الامتحانات الاستدراكية لسنوات الاولى والثانية من التعليم الثانوي' },
  { id: 'ex-8', start: '2025-06-23', end: '2025-06-24', categoryId: 'exams_term', title: 'الامتحانات الاستدراكية لسنوات الاولى والثانية والثالثة لتعليم المتوسط' },
  { id: 'ex-9', start: '2025-12-07', end: '2025-12-11', categoryId: 'exams_term', title: 'إختبارات الفصل الاول للسنة الدراسية 2025-2026' },
  { id: 'ex-10', start: '2026-03-08', end: '2026-03-12', categoryId: 'exams_term', title: 'إختبارات الفصل الثاني للسنة الدراسية 2025-2026' },
  { id: 'ex-11', start: '2026-05-10', end: '2026-05-14', categoryId: 'exams_term', title: 'إختبارات الفصل الثالث للسنة الدراسية 2025-2026' },
  { id: 'ex-12', start: '2026-06-22', end: '2026-06-23', categoryId: 'exams_term', title: 'الاختبارات الاستدراكية للسنة الدراسية 2025-2026' },
  { id: 'ex-13', start: '2026-12-06', end: '2026-12-10', categoryId: 'exams_term', title: 'إختبارات الفصل الاول للسنة الدراسية 2026-2027' },
  { id: 'ex-14', start: '2027-03-02', end: '2027-03-08', categoryId: 'exams_term', title: 'إختبارات الفصل الثاني للسنة الدراسية 2026-2027 (أيام 2-3-4-7-8 مارس)' },
  { id: 'ex-15', start: '2027-05-09', end: '2027-05-11', categoryId: 'exams_term', title: 'إختبارات الفصل الثالث للسنة الرابعة متوسط 2026-2027' },
  { id: 'ex-16', start: '2027-05-09', end: '2027-05-13', categoryId: 'exams_term', title: 'إختبارات الفصل الثالث للسنة الثالثة ثانوي 2026-2027' },
  { id: 'ex-17', start: '2027-05-23', end: '2027-05-27', categoryId: 'exams_term', title: 'إختبارات الفصل الثالث للسنة الدراسية 2026-2027' },

  // ——— امتحانات (الامتحانات المدرسية) ———
  { id: 'nat-1', start: '2025-06-01', end: '2025-06-03', categoryId: 'national_exams', title: '🎓 امتحان شهادة التعليم المتوسط' },
  { id: 'nat-2', start: '2025-06-15', end: '2025-06-19', categoryId: 'national_exams', title: '🎓 امتحان شهادة البكالوريا' },
  { id: 'nat-3', start: '2026-05-19', end: '2026-05-21', categoryId: 'national_exams', title: '🎓 امتحان شهادة التعليم المتوسط' },
  { id: 'nat-4', start: '2026-06-07', end: '2026-06-11', categoryId: 'national_exams', title: '🎓 امتحان شهادة البكالوريا' },

  // ——— عطل ———
  { id: 'hol-1', start: '2025-03-20', categoryId: 'holidays', title: 'عطلة الربيع' },
  { id: 'hol-2', start: '2025-07-10', categoryId: 'holidays', title: 'عطلة الصيف – الأساتذة' },
  { id: 'hol-3', start: '2025-07-17', categoryId: 'holidays', title: 'عطلة الصيف – الإداريون م3' },
  { id: 'hol-4', start: '2025-07-24', categoryId: 'holidays', title: 'عطلة الصيف – الإداريون م1 و م2' },
  { id: 'hol-5', start: '2025-10-28', end: '2025-11-02', categoryId: 'holidays', title: 'عطلة الخريف للسنة الدراسية 2025-2026' },
  { id: 'hol-6', start: '2025-12-18', end: '2026-01-04', categoryId: 'holidays', title: 'عطلة الشتاء للسنة الدراسية 2025-2026' },
  { id: 'hol-7', start: '2026-03-19', end: '2026-04-05', categoryId: 'holidays', title: 'عطلة الربيع للسنة الدراسية 2025-2026' },
  { id: 'hol-8', start: '2026-07-09', categoryId: 'holidays', title: 'عطلة الصيف للاساتذة' },
  { id: 'hol-9', start: '2026-07-16', categoryId: 'holidays', title: 'عطلة الصيف للاداريين م3' },
  { id: 'hol-10', start: '2026-07-23', categoryId: 'holidays', title: 'عطلة الصيف للاداريين م1-م2' },
  { id: 'hol-11', start: '2026-10-28', end: '2026-11-01', categoryId: 'holidays', title: 'عطلة الخريف للسنة الدراسية 2026-2027' },
  { id: 'hol-12', start: '2026-12-18', end: '2027-01-03', categoryId: 'holidays', title: 'عطلة الشتاء للسنة الدراسية 2026-2027' },
  { id: 'hol-13', start: '2027-03-19', end: '2027-04-04', categoryId: 'holidays', title: 'عطلة الربيع للسنة الدراسية 2026-2027' },
  { id: 'hol-14', start: '2027-07-09', categoryId: 'holidays', title: 'عطلة الصيف للاساتذة' },
  { id: 'hol-15', start: '2027-07-16', categoryId: 'holidays', title: 'عطلة الصيف للاداريين م3' },
  { id: 'hol-16', start: '2027-07-23', categoryId: 'holidays', title: 'عطلة الصيف للاداريين م1-م2' },

  // ——— أساتذة (الحركة التنقلية للأساتذة) ———
  {
    id: 'tt-1',
    start: '2025-05-22',
    end: '2025-05-31',
    categoryId: 'teacher_transfer',
    title: 'إطلاع الاساتذة المعنيين بالحركة التنقلية عبر الفضاء الخاص على ورود أسمائهم ضمن قائمة الأساتذة المعنيين بالمشاركة',
  },
  {
    id: 'tt-2',
    start: '2025-05-22',
    end: '2025-05-31',
    categoryId: 'teacher_transfer',
    title: 'تقديم الأساتذة تصريح إلكتروني بالرغبة في التراجع وعدم المشاركة في الحركة التنقلية (الأساتذة الذين عبرو عن رغبتهم)',
  },
  {
    id: 'tt-3',
    start: '2025-05-22',
    end: '2025-05-31',
    categoryId: 'teacher_transfer',
    title: 'حجز الأساتذة المعنيين بالمشارة في الحركة التنقلية لمعلوماتهم والشهادات ورفع الوثائق الثبوتية الخاصة بها',
  },
  {
    id: 'tt-4',
    start: '2025-06-11',
    end: '2025-06-21',
    categoryId: 'teacher_transfer',
    title: 'اختيار الأساتذة المعنيين بالمشاركة في الحركة التنقلية للمؤسسات التعليمية المرغوبة فيها عبر الفضاء الخاص بهم',
  },
  {
    id: 'tt-5',
    start: '2025-06-11',
    end: '2025-06-21',
    categoryId: 'teacher_transfer',
    title: 'اطلاع الاساتذة المعنيين بالمشاركة في الحركة التنقلية على المناصب الشاغرة والقابلة للشغولر',
  },
  {
    id: 'tt-6',
    start: '2025-06-19',
    end: '2025-06-21',
    categoryId: 'teacher_transfer',
    title: 'اطلاع الأساتذة على سلم تنقيطهم الخاص بالحركة',
  },
  {
    id: 'tt-7',
    start: '2025-06-29',
    end: '2025-07-03',
    categoryId: 'teacher_transfer',
    title: 'اطلاع الأساتذة على النتائج النهائية للحركة التنقلية عبر الفضاء الخاص بهم',
  },
  {
    id: 'tt-8',
    start: '2026-02-08',
    end: '2026-02-28',
    categoryId: 'teacher_transfer',
    title: 'إيداع التصريح بالرغبة للمشاركة في الحركة التنقلية (الأساتذة)',
  },
  {
    id: 'tt-9',
    start: '2026-05-31',
    end: '2026-06-08',
    categoryId: 'teacher_transfer',
    title: 'إنشاء الاساتذة العائدين الى الميدان لحساباتهم عبر فضاء الاستاذ',
  },
  {
    id: 'tt-10',
    start: '2026-06-01',
    end: '2026-06-10',
    categoryId: 'teacher_transfer',
    title: 'إطلاع الأساتذة المعنيين بالمشاركة في الحركة التنقلية عبر الفضاء الخاص على ورود أسمائهم ضمن قائمة الأساتذة المعنيين بالمشاركة',
  },
  {
    id: 'tt-11',
    start: '2026-06-01',
    end: '2026-06-10',
    categoryId: 'teacher_transfer',
    title: 'تقديم تصريح إلكتروني بالرغبة في التراجع وعدم المشاركة في الحركة التنقلية عبر الفضاء الخاص بهم بالنسبة للأساتذة الذين عبروا عن رغبتهم في المشاركة في الحركة التنقلية في الفترة السابقة',
  },
  {
    id: 'tt-12',
    start: '2026-06-01',
    end: '2026-06-10',
    categoryId: 'teacher_transfer',
    title: 'حجز الأساتذة المعنيين بالمشاركة في الحركة التنقلية لمعلوماتهم الشخصية والشهادات المتحصل عليها ورفع الوثائق الثبوتية الخاصة بها عبر الفضاء الخاص بهم',
  },
  {
    id: 'tt-13',
    start: '2026-06-21',
    end: '2026-06-30',
    categoryId: 'teacher_transfer',
    title: 'اختيار الأساتذة المعنيين بالمشاركة في الحركة التنقلية للمؤسسات التعليمية المرغوب فيها عبر الفضاء الخاص بهم',
  },
  {
    id: 'tt-14',
    start: '2026-06-21',
    end: '2026-06-30',
    categoryId: 'teacher_transfer',
    title: 'اطلاع الأساتذة المعنيين بالمشاركة في الحركة التنقلية على قائمة المناصب الشاغرة والقابلة للشغور عبر الفضاء الخاص بهم',
  },
  {
    id: 'tt-15',
    start: '2026-06-24',
    end: '2026-06-28',
    categoryId: 'teacher_transfer',
    title: 'طلاع الأساتذة على سلم تنقيطهم الخاص بالحركة عبر الفضاء الخاص بهم',
  },
  {
    id: 'tt-16',
    start: '2026-07-07',
    end: '2026-07-15',
    categoryId: 'teacher_transfer',
    title: 'اطلاع الأساتذة على النتائج النهائية للحركة التنقلية عبر الفضاء الخاص بهم',
  },

  // ——— إداريون (الحركة التنقلية للإداريين) ———
  {
    id: 'at-1',
    start: '2025-05-19',
    end: '2025-05-31',
    categoryId: 'admin_transfer',
    title: 'اطلاع مديري المؤسسات المعنيين بالحركة التنقلية عبر فضاء المؤسسة واختيار المؤسسات التعليمية المرغوبة فيها وتاكيدها',
  },
  {
    id: 'at-2',
    start: '2025-05-19',
    end: '2025-05-31',
    categoryId: 'admin_transfer',
    title: 'حجز مديري المؤسسات المعنيين بالحركة التنقلية معلوماتهم الشخصية والشهادات المتحصل عليها ورفع الوثائق الثبوتية',
  },
  {
    id: 'at-3',
    start: '2025-06-22',
    end: '2025-06-26',
    categoryId: 'admin_transfer',
    title: 'إطلاع مدري المؤسسات المعنيين بالحركة التنقلية على النتائج النهائية للحركة',
  },
  {
    id: 'at-4',
    start: '2026-02-08',
    end: '2026-02-28',
    categoryId: 'admin_transfer',
    title: 'إيداع التصريح بالرغبة للمشاركة في الحركة التنقلية (الإداريون)',
  },
  {
    id: 'at-5',
    start: '2026-06-01',
    end: '2026-06-14',
    categoryId: 'admin_transfer',
    title: 'حجز مديري المؤسسات المعنيين بالمشاركة في الحركة التنقلية لمعلوماتهم الشخصية والشهادات المتحصل عليها ورفع الوثائق الثبوتية الخاصة بها عبر فضاء المؤسسة',
  },
  {
    id: 'at-6',
    start: '2026-06-01',
    end: '2026-07-14',
    categoryId: 'admin_transfer',
    title: 'اطلاع المعنيين بالمشاركة في الحركة التنقلية عبر فضاء المؤسسة واختيار المؤسسات التعليمية المرغوب فيها وتاكيدها عبر فضاء المؤسسة',
  },
  {
    id: 'at-7',
    start: '2026-06-21',
    categoryId: 'admin_transfer',
    title: 'اطلاع المعنيين على سلم تنقيطهم',
  },
  {
    id: 'at-8',
    start: '2026-07-06',
    end: '2026-07-09',
    categoryId: 'admin_transfer',
    title: 'اطلاع المعنيين على النتائج النهائية للحركة التنقلية عبر فضاء المؤسسة',
  },

  // ——— إعلانات ———
  {
    id: 'ann-1',
    start: '2025-07-20',
    categoryId: 'announcements',
    title: '🎓 إعلان نتائج شهادة البكالوريا 🎓',
  },

  // ——— توجيه (التوجيه) ———
  { id: 'ori-1', start: '2025-03-20', end: '2025-03-30', categoryId: 'orientation', title: 'اطلاع أولياء التلاميذ على نتائج التوجيه المسبق' },
  { id: 'ori-2', start: '2025-04-06', end: '2025-04-10', categoryId: 'orientation', title: 'إعادة ترتيب الرغبات الأولية من طرف أولياء التلاميذ' },
  { id: 'ori-3', start: '2025-04-10', end: '2025-04-30', categoryId: 'orientation', title: 'تأكيد أولياء التلاميذ للرغبات الأولية أو تعديلها' },
  { id: 'ori-4', start: '2026-02-10', end: '2026-02-28', categoryId: 'orientation', title: 'حجز الرغبات الأولية عبر فضاء الاولياء' },
  { id: 'ori-5', start: '2026-03-15', end: '2026-03-30', categoryId: 'orientation', title: 'تعديل او تاكيد الرغبات الأولية عبر فضاء الاولياء' },
  { id: 'ori-6', start: '2026-05-15', end: '2026-05-30', categoryId: 'orientation', title: 'تثبيت الرغبات النهائية من طرف أولياء التلاميذ' },
  { id: 'ori-7', start: '2026-05-25', end: '2026-06-23', categoryId: 'orientation', title: 'تقديم أولياء التلاميذ التماسات اعادة التوجيه عبر فضاء الأولياء' },
  { id: 'ori-8', start: '2026-07-10', end: '2026-09-08', categoryId: 'orientation', title: 'تقديم أولياء التلاميذ طعون في قرارات مجلس القبول والتوجيه عبر فضاء الأولياء' },

  // ——— أولى (التسجيل في السنة الأولى ابتدائي) ———
  { id: 'pg1-1', start: '2025-05-04', end: '2025-05-31', categoryId: 'primary_grade1', title: 'التسجيلات في السنة الأولى إبتدائي عبر فضاء الأولياء' },
  { id: 'pg1-2', start: '2025-05-08', end: '2025-06-12', categoryId: 'primary_grade1', title: 'رفع أولياء التلاميذ التحفظات الخاصة بتسجيلات السنة الأولى ابتدائي عبر الفضاء الرقمي الخاص بهم' },
  { id: 'pg1-3', start: '2025-06-30', categoryId: 'primary_grade1', title: 'نشر قوائم المقبولين–أولى ابتدائي' },
  { id: 'pg1-4', start: '2025-06-30', end: '2025-07-01', categoryId: 'primary_grade1', title: 'إعلام الأولياء بنتائج تسجيل أبنائهم في السنة الأولى ابتدائي' },
  { id: 'pg1-5', start: '2026-05-03', end: '2026-05-30', categoryId: 'primary_grade1', title: 'التسجيلات في السنة الأولى ابتدائي عبر فضاء الأولياء' },
  { id: 'pg1-6', start: '2026-05-05', end: '2026-06-04', categoryId: 'primary_grade1', title: 'رفع التحفظات وتصحيحها' },
  { id: 'pg1-7', start: '2026-06-30', categoryId: 'primary_grade1', title: 'إعلام الأولياء بنتائج دراسة طلباتهم عبر فضاء الأولياء' },

  // ——— تحضيري (التسجيل في التربية التحضيرية) ———
  { id: 'prep-1', start: '2025-09-28', end: '2025-10-11', categoryId: 'preparatory', title: 'تقديم طلبات التسجيل في أقسام التربية التحضيرية عبر فضاء الاولياء' },
  { id: 'prep-2', start: '2025-10-14', categoryId: 'preparatory', title: 'نتائج التسجيل في التربية التحضيرية' },
  { id: 'prep-3', start: '2026-09-13', end: '2026-09-24', categoryId: 'preparatory', title: 'تقديم طلبات التسجيل في أقسام التربية التحضيرية عبر فضاء الاولياء' },
  { id: 'prep-4', start: '2026-10-01', categoryId: 'preparatory', title: 'نتائج التسجيل في التربية التحضيرية' },

  // ——— استثنائي (التسجيل الاستثنائي في السنة الأولى ابتدائي) ———
  { id: 'exc-1', start: '2025-09-28', end: '2025-10-11', categoryId: 'exceptional_reg', title: 'تقديم طلبات التسجيل الاستثنائي في السنة الاولى ابتدائي عبر فضاء الاولياء' },
  { id: 'exc-2', start: '2025-10-14', categoryId: 'exceptional_reg', title: 'نتائج التسجيل في الاستثنائي س1-إبتدائي' },
  { id: 'exc-3', start: '2026-10-01', categoryId: 'exceptional_reg', title: 'نتائج التسجيل الاستثنائي في السنة الأولى ابتدائي' },

  // ——— ولائي-أساتذة (الدخول والخروج الولائي للاساتذة) ———
  { id: 'wt-1', start: '2025-07-14', end: '2025-08-02', categoryId: 'wilaya_teachers', title: 'تاكيد طلب النقل من خلال استخراج وثيقة الالتزام من فضاء الاولياء وتوقيعها والمصادقة عليها من طرف مصالح البلدية' },
  { id: 'wt-2', start: '2025-07-14', end: '2025-08-02', categoryId: 'wilaya_teachers', title: 'تقديم الاساتذة لطلبات النقل خارج ادارتهم المستخدمة عبر الفضاء المخصص لهم' },
  { id: 'wt-3', start: '2025-07-14', end: '2025-08-02', categoryId: 'wilaya_teachers', title: 'رفع الاساتذة الوثائق التي تثبت سبب طلب النقل' },
  { id: 'wt-4', start: '2025-07-14', end: '2025-08-02', categoryId: 'wilaya_teachers', title: 'مراقبة المعلومات و التحقق من صحتها لاسيما الرتبة و المادة' },
  { id: 'wt-5', start: '2025-08-19', end: '2025-08-20', categoryId: 'wilaya_teachers', title: 'مراقبة المعلومات و التحقق من صحتها من طرف الاساتذة طالبي النقل' },
  { id: 'wt-6', start: '2025-08-27', end: '2025-08-30', categoryId: 'wilaya_teachers', title: 'اختيار المؤسسات التعليمية المرغوب فيها من طرف الاساتذة المقبولة طلباتهم' },
  { id: 'wt-7', start: '2025-08-27', end: '2025-08-30', categoryId: 'wilaya_teachers', title: 'اطلاع الاساتذة المشاركين في العملية النقل خارج الادارة المستخدمة على نتائج معالجة طلباتهم عبر الفضاء المخصص لهم' },
  { id: 'wt-8', start: '2025-08-27', end: '2025-08-30', categoryId: 'wilaya_teachers', title: 'نشر واشهار نتائج المعالجة الالية لطلبات النقل خارج الادارة المستخدمة' },
  { id: 'wt-9', start: '2025-09-01', end: '2025-09-04', categoryId: 'wilaya_teachers', title: 'نشر و اشهار نتائج المعالجة الالية للاختيارات عبر الفضاء المخصص للاستاذ' },

  // ——— ولائي-إداريين (الدخول والخروج الولائي لموظفي إدارة مؤسسات التربية والتعليم) ———
  { id: 'wa-1', start: '2025-07-14', end: '2025-07-24', categoryId: 'wilaya_admins', title: 'تاكيد موظفو إدارة مؤسسات التربية طلب النقل من خلال استخراج وثيقة الالتزام على الارضية الرقمية, وتوقيعها والمصادقة عليها من طرف مصالح البلدية ثم رفعها على ذات الارضية' },
  { id: 'wa-2', start: '2025-07-14', end: '2025-07-24', categoryId: 'wilaya_admins', title: 'تقديم موظفو إدارة مؤسسات التربية و التعليم لطلبات النقل خارج إدارتهم المستخدمة عبر الفضاء المخصص لهم' },
  { id: 'wa-3', start: '2025-07-14', end: '2025-07-24', categoryId: 'wilaya_admins', title: 'رفع موظفو إدارة مؤسسات التربية والتعليم الوثائق التي تثبت سبب طلب النقل' },
  { id: 'wa-4', start: '2025-07-14', end: '2025-07-24', categoryId: 'wilaya_admins', title: 'مراقبة المعلومات الخاصة بموظفو إدارة مؤسسات التربية والتعليم والتحقق من صحتها' },
  { id: 'wa-5', start: '2025-07-31', end: '2025-08-02', categoryId: 'wilaya_admins', title: 'مراقبة المعلومات والتحقق من صحتها من طرف بموظفي إدارة مؤسسات التربية والتعليم' },
  { id: 'wa-6', start: '2025-08-11', end: '2025-08-14', categoryId: 'wilaya_admins', title: 'إطلاع موظفو إدارة مؤسسات التربية والتعليم المشاركين في عملية النقل خارج الادارة المستخدمة على نتائج معالجة طلباتهم عبر الفضاء المخصص لهم' },
  { id: 'wa-7', start: '2025-08-11', end: '2025-08-14', categoryId: 'wilaya_admins', title: 'اختيار المؤسسات التعليمية المرغوب فيها من طرف موظفو مؤسسات التربية والتعليم المقبولة طلباتهم عبر الفضاء المخصص لهم' },
  { id: 'wa-8', start: '2025-08-11', end: '2025-08-14', categoryId: 'wilaya_admins', title: 'نشر واشهار نتائج المعالجة الالية لطلبات النقل خارج الادارة المستخدمة الخاصة بموظفي ادارة مؤسسات التربية والتعليم المشاركين' },
  { id: 'wa-9', start: '2025-08-18', end: '2025-08-21', categoryId: 'wilaya_admins', title: 'نشر وإشهار نتائج المعالجة الالية للاختيارات عبر الفضاء المخصص لموظفي إدارة مؤسسات التربية والتعليم' },

  // ——— دخول (الدخول المدرسي) ———
  { id: 'ent-1', start: '2025-09-07', categoryId: 'school_entry', title: 'الدخول المدرسي للاداريين' },
  { id: 'ent-2', start: '2025-09-14', categoryId: 'school_entry', title: 'الدخول المدرسي للاساتذة' },
  { id: 'ent-3', start: '2025-09-21', categoryId: 'school_entry', title: 'الدخول المدرسي للتلاميذ' },
  { id: 'ent-4', start: '2026-09-06', categoryId: 'school_entry', title: 'الدخول المدرسي للاداريين' },
  { id: 'ent-5', start: '2026-09-13', categoryId: 'school_entry', title: 'الدخول المدرسي للاساتذة' },
  { id: 'ent-6', start: '2026-09-21', categoryId: 'school_entry', title: 'الدخول المدرسي للتلاميذ' },

  // ——— إدماج (إعادة إدماج التلاميذ) ———
  { id: 'rei-1', start: '2025-09-24', end: '2025-10-04', categoryId: 'reintegration', title: 'طلب التماس إعادة إدماج عبر فضاء الأولياء' },
  { id: 'rei-2', start: '2025-10-08', categoryId: 'reintegration', title: 'نتائج دراسة التماس إعادة إدماج' },
  { id: 'rei-3', start: '2025-10-09', categoryId: 'reintegration', title: 'التحاق التلاميذ المقبولة التماسهم' },

  // ——— مكتسبات (تقييم المكتسبات) ———
  { id: 'cmp-1', start: '2026-05-03', end: '2026-05-05', categoryId: 'competencies', title: 'تقييم المكتسبات مرحلة التعليم الابتدائي' },
  { id: 'cmp-2', start: '2026-05-04', end: '2026-05-05', categoryId: 'competencies', title: 'تقييم المكتسبات في نهاية الطورين الاول والثاني من التعليم الابتدائي' },
];

export const ARABIC_WEEKDAY_LABELS = [
  'الأحد',
  'الاثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
] as const;

export function padTwo(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

export function toIsoDate(year: number, monthIndex0: number, day: number): string {
  return `${year}-${padTwo(monthIndex0 + 1)}-${padTwo(day)}`;
}

export function parseIsoDateUTC(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function getRelativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r8 = parseInt(clean.slice(0, 2), 16) / 255;
  const g8 = parseInt(clean.slice(2, 4), 16) / 255;
  const b8 = parseInt(clean.slice(4, 6), 16) / 255;

  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * toLinear(r8) + 0.7152 * toLinear(g8) + 0.0722 * toLinear(b8);
}

export function getContrastTextColor(hex: string): '#111827' | '#ffffff' {
  return getRelativeLuminance(hex) > 0.22 ? '#111827' : '#ffffff';
}

export function normalizeCalendarSearch(value: string): string {
  return value
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function filterCalendarEvents(
  events: SchoolCalendarEvent[],
  activeCategory: SchoolCalendarCategoryId | 'all',
  searchQuery: string
): SchoolCalendarEvent[] {
  const normalizedQuery = normalizeCalendarSearch(searchQuery);

  return events.filter((event) => {
    if (activeCategory !== 'all' && event.categoryId !== activeCategory) {
      return false;
    }
    if (!normalizedQuery) return true;

    const category = SCHOOL_CALENDAR_CATEGORY_MAP[event.categoryId];
    const haystack = normalizeCalendarSearch(
      `${event.title} ${category?.label ?? ''} ${category?.key ?? ''} ${event.start} ${event.end ?? ''}`
    );
    return haystack.includes(normalizedQuery);
  });
}

export function getInclusiveDurationDays(start: string, end?: string): number {
  if (!end || end === start) return 1;
  const startUtc = parseIsoDateUTC(start).getTime();
  const endUtc = parseIsoDateUTC(end).getTime();
  const diff = Math.round((endUtc - startUtc) / 86_400_000) + 1;
  return diff > 0 ? diff : 1;
}

export function formatDurationLabel(start: string, end?: string): string {
  const days = getInclusiveDurationDays(start, end);
  if (days === 1) return 'يوم واحد';
  if (days === 2) return 'يومان';
  if (days <= 10) return `${days} أيام`;
  return `${days} يوماً`;
}

export function formatArabicFullDate(isoDate: string): string {
  const date = parseIsoDateUTC(isoDate);
  return new Intl.DateTimeFormat('ar-DZ', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
    numberingSystem: 'latn',
  } as Intl.DateTimeFormatOptions).format(date);
}

export function formatArabicMonthTitle(year: number, monthIndex0: number): string {
  const date = new Date(Date.UTC(year, monthIndex0, 1));
  return new Intl.DateTimeFormat('ar-DZ', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
    numberingSystem: 'latn',
  } as Intl.DateTimeFormatOptions).format(date);
}

export function getEventsForDay(events: SchoolCalendarEvent[], isoDate: string): SchoolCalendarEvent[] {
  return events.filter((ev) => {
    const effectiveEnd = ev.end || ev.start;
    return isoDate >= ev.start && isoDate <= effectiveEnd;
  });
}

export function getEventsForMonth(
  events: SchoolCalendarEvent[],
  year: number,
  monthIndex0: number
): SchoolCalendarEvent[] {
  const daysInMonth = new Date(Date.UTC(year, monthIndex0 + 1, 0)).getUTCDate();
  const monthStart = toIsoDate(year, monthIndex0, 1);
  const monthEnd = toIsoDate(year, monthIndex0, daysInMonth);

  return events
    .filter((ev) => {
      const effectiveEnd = ev.end || ev.start;
      return ev.start <= monthEnd && effectiveEnd >= monthStart;
    })
    .slice()
    .sort((a, b) => a.start.localeCompare(b.start) || (a.end || a.start).localeCompare(b.end || b.start));
}

export function buildMonthGridDays(
  year: number,
  monthIndex0: number,
  todayIso?: string
): CalendarGridDay[] {
  const resolvedToday =
    todayIso ??
    (() => {
      const now = new Date();
      return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
    })();

  const firstDayUtc = new Date(Date.UTC(year, monthIndex0, 1));
  const startOffset = firstDayUtc.getUTCDay(); // 0 = Sunday .. 6 = Saturday
  const daysInMonth = new Date(Date.UTC(year, monthIndex0 + 1, 0)).getUTCDate();
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  const gridStartUtc = new Date(Date.UTC(year, monthIndex0, 1 - startOffset));
  const days: CalendarGridDay[] = [];

  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(gridStartUtc.getTime() + i * 86_400_000);
    const cellYear = cellDate.getUTCFullYear();
    const cellMonth = cellDate.getUTCMonth();
    const cellDay = cellDate.getUTCDate();
    const weekday = cellDate.getUTCDay();
    const isoDate = toIsoDate(cellYear, cellMonth, cellDay);

    days.push({
      isoDate,
      dayNumber: cellDay,
      isCurrentMonth: cellYear === year && cellMonth === monthIndex0,
      isWeekend: weekday === 5 || weekday === 6, // Friday & Saturday in Algeria
      isToday: isoDate === resolvedToday,
    });
  }

  return days;
}
