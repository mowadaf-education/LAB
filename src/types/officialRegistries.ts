export type OfficialRegisterCode = '24-2' | '25-2' | '34-3' | '36-3';

export interface OfficialRegisterColumnDef {
  key: string;
  label: string;
  numeric?: boolean;
}

export interface OfficialRegisterDefinition {
  code: OfficialRegisterCode;
  title: string;
  classificationLabel: string;
  categoryLabel: string;
  description: string;
  columns: OfficialRegisterColumnDef[];
}

export const OFFICIAL_REGISTERS: readonly OfficialRegisterDefinition[] = [
  {
    code: '24-2',
    title: 'سجل الجرد العام',
    classificationLabel: '24-2',
    categoryLabel: 'الجرد العام للمؤسسة',
    description:
      'السجل الرسمي لقيد ومتابعة كافة التجهيزات والممتلكات المنقولة للمؤسسة من حيث رقم التسجيل وتاريخ التكفل والمصدر والقيمة والتعيين والخروج.',
    columns: [
      { key: 'registrationNumber', label: 'رقم التسجيل', numeric: true },
      { key: 'registrationDate', label: 'تاريخ التكفل بالتسجيل', numeric: true },
      { key: 'designation', label: 'تعيين الشيء' },
      { key: 'source', label: 'مصدره' },
      { key: 'value', label: 'قيمته', numeric: true },
      { key: 'allocation', label: 'التعيين' },
      { key: 'exitInfo', label: 'خروجه' },
      { key: 'notes', label: 'ملاحظات' },
    ],
  },
  {
    code: '25-2',
    title: 'دفتر الجرد الدائم',
    classificationLabel: '25-2',
    categoryLabel: 'حركة المخزون الدائم',
    description:
      'دفتر المتابعة الدائمة لحركة المداخل والمخارج والأرصدة المتبقية للمواد المستهلكة والزجاجيات والكواشف المخبرية.',
    columns: [
      { key: 'registrationNumber', label: 'رقم التسجيل', numeric: true },
      { key: 'registrationDate', label: 'التاريخ', numeric: true },
      { key: 'designation', label: 'تعيين المادة أو الشيء' },
      { key: 'source', label: 'المصدر / السند' },
      { key: 'unit', label: 'الوحدة' },
      { key: 'quantityIn', label: 'المداخل', numeric: true },
      { key: 'quantityOut', label: 'المخارج', numeric: true },
      { key: 'balance', label: 'الرصيد الباقي', numeric: true },
      { key: 'value', label: 'القيمة', numeric: true },
      { key: 'notes', label: 'ملاحظات' },
    ],
  },
  {
    code: '34-3',
    title: 'سجل الجرد العام للمخابر',
    classificationLabel: '34-3',
    categoryLabel: 'جرد عتاد المخابر',
    description:
      'السجل الرسمي المخصص لجرد الأجهزة والوسائل التعليمية والمخبرية بمخابر العلوم الفيزيائية وعلوم الطبيعة والحياة.',
    columns: [
      { key: 'registrationNumber', label: 'رقم التسجيل', numeric: true },
      { key: 'registrationDate', label: 'تاريخ التكفل بالتسجيل', numeric: true },
      { key: 'designation', label: 'تعيين الشيء' },
      { key: 'source', label: 'مصدره' },
      { key: 'value', label: 'قيمته', numeric: true },
      { key: 'allocation', label: 'التعيين' },
      { key: 'exitInfo', label: 'خروجه' },
      { key: 'notes', label: 'ملاحظات' },
    ],
  },
  {
    code: '36-3',
    title: 'سجل استعمال الوسائل المخبرية',
    classificationLabel: '36-3',
    categoryLabel: 'الاستعمال اليومي للمخبر',
    description:
      'السجل الرسمي لتقييد حصص الأشغال التطبيقية واستعارة الوسائل المخبرية وتأشيرة الاستلام والإرجاع من طرف الأساتذة.',
    columns: [
      { key: 'date', label: 'التاريخ', numeric: true },
      { key: 'time', label: 'الساعة', numeric: true },
      { key: 'classGroup', label: 'القسم أو الفوج' },
      { key: 'labNumber', label: 'رقم المخبر', numeric: true },
      { key: 'teacherName', label: 'إسم ولقب الأستاذ' },
      { key: 'subject', label: 'المادة' },
      { key: 'lessonTitle', label: 'عنوان الدرس' },
      { key: 'requestedTools', label: 'الوسائل المطلوبة' },
      { key: 'pickupSignature', label: 'توقيع الإستلام' },
      { key: 'returnSignature', label: 'توقيع الإرجاع' },
      { key: 'notes', label: 'ملاحظات' },
    ],
  },
] as const;

export interface OfficialRegistryEntry {
  id: string;
  registerCode: OfficialRegisterCode;

  // Fields for 24-2, 25-2, 34-3
  registrationNumber?: string;
  registrationDate?: string;
  designation?: string;
  source?: string;
  value?: string;
  allocation?: string;
  exitInfo?: string;

  // Additional perpetual inventory fields (25-2)
  unit?: string;
  quantityIn?: number;
  quantityOut?: number;
  balance?: number;

  // Fields for 36-3
  date?: string;
  time?: string;
  classGroup?: string;
  labNumber?: string;
  teacherName?: string;
  subject?: string;
  lessonTitle?: string;
  requestedTools?: string;
  pickupSignature?: string;
  returnSignature?: string;

  // Shared metadata
  notes?: string;
  sourceRecordId?: string;
  createdBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export function getOfficialRegisterDef(code: OfficialRegisterCode): OfficialRegisterDefinition {
  return OFFICIAL_REGISTERS.find((r) => r.code === code) ?? OFFICIAL_REGISTERS[0];
}
