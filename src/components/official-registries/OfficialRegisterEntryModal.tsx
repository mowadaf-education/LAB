import React, { useEffect, useState } from 'react';
import { X, Users, CheckCircle2, ArrowDownToLine, ArrowUpFromLine } from 'lucide-react';
import ClassPicker from '../ClassPicker';
import {
  getOfficialRegisterDef,
  type OfficialRegisterCode,
  type OfficialRegistryEntry,
} from '../../types/officialRegistries';
import { REGISTRY_FIELD_LIMITS } from '../../utils/officialRegistriesUtils';

export interface TeacherOption {
  id: string;
  name: string;
  subject?: string;
}

interface OfficialRegisterEntryModalProps {
  isOpen: boolean;
  activeCode: OfficialRegisterCode;
  editingEntry: OfficialRegistryEntry | null;
  formState: Partial<OfficialRegistryEntry>;
  setFormState: React.Dispatch<React.SetStateAction<Partial<OfficialRegistryEntry>>>;
  balanceLockedManual: boolean;
  setBalanceLockedManual: React.Dispatch<React.SetStateAction<boolean>>;
  isSaving: boolean;
  timeSlots: string[];
  teachersList: TeacherOption[];
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function OfficialRegisterEntryModal({
  isOpen,
  activeCode,
  editingEntry,
  formState,
  setFormState,
  balanceLockedManual,
  setBalanceLockedManual,
  isSaving,
  timeSlots,
  teachersList,
  onClose,
  onSubmit,
}: OfficialRegisterEntryModalProps) {
  const [isClassPickerOpen, setIsClassPickerOpen] = useState(false);
  const [movementDelta, setMovementDelta] = useState<string>('');
  const activeDef = getOfficialRegisterDef(activeCode);

  useEffect(() => {
    if (!isOpen) return;
    setMovementDelta('');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSaving && !isClassPickerOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSaving, isClassPickerOpen, onClose]);

  if (!isOpen) return null;

  const handleQuantityChange25_2 = (field: 'quantityIn' | 'quantityOut', rawVal: string) => {
    const numeric = rawVal === '' ? 0 : Math.max(0, Number(rawVal) || 0);
    setFormState((prev) => {
      const nextIn = field === 'quantityIn' ? numeric : Number(prev.quantityIn ?? 0);
      const nextOut = field === 'quantityOut' ? numeric : Number(prev.quantityOut ?? 0);
      return {
        ...prev,
        [field]: numeric,
        balance: balanceLockedManual
          ? prev.balance
          : Math.max(0, Number((nextIn - nextOut).toFixed(2))),
      };
    });
  };

  const applyStockMovement25_2 = (direction: 'in' | 'out') => {
    const qty = Math.max(0, Number(movementDelta) || 0);
    if (qty <= 0) return;
    setBalanceLockedManual(false);
    setFormState((prev) => {
      const curIn = Number(prev.quantityIn ?? 0);
      const curOut = Number(prev.quantityOut ?? 0);
      const nextIn = direction === 'in' ? Number((curIn + qty).toFixed(2)) : curIn;
      const nextOut = direction === 'out' ? Number((curOut + qty).toFixed(2)) : curOut;
      return {
        ...prev,
        quantityIn: nextIn,
        quantityOut: nextOut,
        balance: Math.max(0, Number((nextIn - nextOut).toFixed(2))),
      };
    });
    setMovementDelta('');
  };

  const handleTeacherFieldChange = (name: string) => {
    const matched = teachersList.find((t) => t.name === name);
    setFormState((prev) => ({
      ...prev,
      teacherName: name,
      subject: matched?.subject || prev.subject,
    }));
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        onClick={() => {
          if (!isSaving) onClose();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="registry-modal-title"
          className="bg-surface border border-outline/20 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-6 py-4 border-b border-outline/10 flex items-center justify-between gap-4">
            <div>
              <h2 id="registry-modal-title" className="text-lg font-black text-on-surface">
                {editingEntry ? `تعديل قيد — ${activeDef.title}` : `إضافة قيد جديد — ${activeDef.title}`}
              </h2>
              <p className="text-xs font-semibold text-primary tabular-nums">
                {activeDef.classificationLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={() => !isSaving && onClose()}
              aria-label="إغلاق النافذة"
              className="p-2 rounded-xl text-on-surface/60 hover:text-on-surface hover:bg-surface-container-low"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={onSubmit} className="p-6 overflow-y-auto space-y-4">
            {activeCode === '24-2' || activeCode === '34-3' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                    رقم التسجيل
                  </label>
                  <input
                    type="text"
                    maxLength={REGISTRY_FIELD_LIMITS.registrationNumber}
                    value={formState.registrationNumber || ''}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, registrationNumber: e.target.value }))
                    }
                    placeholder="مثال: 001 / 2026"
                    className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface tabular-nums focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                    تاريخ التكفل بالتسجيل
                  </label>
                  <input
                    type="date"
                    maxLength={REGISTRY_FIELD_LIMITS.registrationDate}
                    value={formState.registrationDate || ''}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, registrationDate: e.target.value }))
                    }
                    className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface tabular-nums focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                    تعيين الشيء <span className="text-error">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={REGISTRY_FIELD_LIMITS.designation}
                    value={formState.designation || ''}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, designation: e.target.value }))
                    }
                    placeholder="اسم الجهاز أو الأثاث أو الوسيلة التعليمية بدقة"
                    className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                    مصدره
                  </label>
                  <input
                    type="text"
                    maxLength={REGISTRY_FIELD_LIMITS.source}
                    value={formState.source || ''}
                    onChange={(e) => setFormState((p) => ({ ...p, source: e.target.value }))}
                    placeholder="مديرية التربية / ميزانية المؤسسة / هبة..."
                    className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                    قيمته
                  </label>
                  <input
                    type="text"
                    maxLength={REGISTRY_FIELD_LIMITS.value}
                    value={formState.value || ''}
                    onChange={(e) => setFormState((p) => ({ ...p, value: e.target.value }))}
                    placeholder="مثال: 45000 دج"
                    className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface tabular-nums focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                    التعيين (المصلحة / المخبر)
                  </label>
                  <input
                    type="text"
                    maxLength={REGISTRY_FIELD_LIMITS.allocation}
                    value={formState.allocation || ''}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, allocation: e.target.value }))
                    }
                    placeholder="مخبر الفيزياء 01 / قاعة التحضير..."
                    className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                    خروجه (تاريخ أو سبب الإسقاط/التحويل)
                  </label>
                  <input
                    type="text"
                    maxLength={REGISTRY_FIELD_LIMITS.exitInfo}
                    value={formState.exitInfo || ''}
                    onChange={(e) => setFormState((p) => ({ ...p, exitInfo: e.target.value }))}
                    placeholder="اتركه فارغاً إن كان قيد الخدمة"
                    className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                    ملاحظات
                  </label>
                  <textarea
                    rows={2}
                    maxLength={REGISTRY_FIELD_LIMITS.notes}
                    value={formState.notes || ''}
                    onChange={(e) => setFormState((p) => ({ ...p, notes: e.target.value }))}
                    className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
            ) : activeCode === '25-2' ? (
              <div className="space-y-4">
                {editingEntry ? (
                  <div className="rounded-xl border border-outline/15 bg-surface-container-low p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-xs">
                      <span className="font-black text-on-surface block">تسجيل حركة مخزون سريعة</span>
                      <span className="text-on-surface/60">
                        أدخل الكمية وأضفها للمداخل أو المخارج مع تحديث الرصيد تلقائياً
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={movementDelta}
                        onChange={(e) => setMovementDelta(e.target.value)}
                        placeholder="الكمية"
                        className="w-24 rounded-xl border border-outline/20 bg-surface px-2.5 py-1.5 text-xs font-bold tabular-nums focus:outline-none focus:border-primary"
                      />
                      <button
                        type="button"
                        onClick={() => applyStockMovement25_2('in')}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-600/25 text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        <ArrowDownToLine className="w-3.5 h-3.5" />
                        <span>+ دخول</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => applyStockMovement25_2('out')}
                        className="px-2.5 py-1.5 rounded-xl bg-amber-600/15 text-amber-700 dark:text-amber-300 border border-amber-600/25 text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        <ArrowUpFromLine className="w-3.5 h-3.5" />
                        <span>- خروج</span>
                      </button>
                    </div>
                  </div>
                ) : null}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                      رقم التسجيل
                    </label>
                    <input
                      type="text"
                      maxLength={REGISTRY_FIELD_LIMITS.registrationNumber}
                      value={formState.registrationNumber || ''}
                      onChange={(e) =>
                        setFormState((p) => ({ ...p, registrationNumber: e.target.value }))
                      }
                      className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface tabular-nums focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                      التاريخ
                    </label>
                    <input
                      type="date"
                      maxLength={REGISTRY_FIELD_LIMITS.registrationDate}
                      value={formState.registrationDate || ''}
                      onChange={(e) =>
                        setFormState((p) => ({ ...p, registrationDate: e.target.value }))
                      }
                      className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface tabular-nums focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                      تعيين المادة أو الشيء <span className="text-error">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={REGISTRY_FIELD_LIMITS.designation}
                      value={formState.designation || ''}
                      onChange={(e) =>
                        setFormState((p) => ({ ...p, designation: e.target.value }))
                      }
                      placeholder="مثال: حمض كلور الماء HCl / بيشر زجاجي 250 مل"
                      className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                      المصدر / السند
                    </label>
                    <input
                      type="text"
                      maxLength={REGISTRY_FIELD_LIMITS.source}
                      value={formState.source || ''}
                      onChange={(e) => setFormState((p) => ({ ...p, source: e.target.value }))}
                      placeholder="فاتورة / وصل تسليم رقم..."
                      className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                      الوحدة
                    </label>
                    <input
                      type="text"
                      maxLength={REGISTRY_FIELD_LIMITS.unit}
                      value={formState.unit || ''}
                      onChange={(e) => setFormState((p) => ({ ...p, unit: e.target.value }))}
                      placeholder="قطعة / لتر / غرام / علبة"
                      className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                      المداخل
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={10000000}
                      step="any"
                      value={formState.quantityIn ?? 0}
                      onChange={(e) => handleQuantityChange25_2('quantityIn', e.target.value)}
                      className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface tabular-nums focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                      المخارج
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={10000000}
                      step="any"
                      value={formState.quantityOut ?? 0}
                      onChange={(e) => handleQuantityChange25_2('quantityOut', e.target.value)}
                      className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface tabular-nums focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                      الرصيد الباقي
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={10000000}
                      step="any"
                      value={formState.balance ?? 0}
                      onChange={(e) => {
                        setBalanceLockedManual(true);
                        const num =
                          e.target.value === '' ? 0 : Math.max(0, Number(e.target.value) || 0);
                        setFormState((p) => ({ ...p, balance: num }));
                      }}
                      className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface tabular-nums focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                      القيمة
                    </label>
                    <input
                      type="text"
                      maxLength={REGISTRY_FIELD_LIMITS.value}
                      value={formState.value || ''}
                      onChange={(e) => setFormState((p) => ({ ...p, value: e.target.value }))}
                      placeholder="مثال: 12000 دج"
                      className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface tabular-nums focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                      ملاحظات
                    </label>
                    <textarea
                      rows={2}
                      maxLength={REGISTRY_FIELD_LIMITS.notes}
                      value={formState.notes || ''}
                      onChange={(e) => setFormState((p) => ({ ...p, notes: e.target.value }))}
                      className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                    التاريخ
                  </label>
                  <input
                    type="date"
                    maxLength={REGISTRY_FIELD_LIMITS.date}
                    value={formState.date || ''}
                    onChange={(e) => setFormState((p) => ({ ...p, date: e.target.value }))}
                    className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface tabular-nums focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                    الساعة
                  </label>
                  <input
                    type="text"
                    list="official-registry-timeslots"
                    maxLength={REGISTRY_FIELD_LIMITS.time}
                    value={formState.time || ''}
                    onChange={(e) => setFormState((p) => ({ ...p, time: e.target.value }))}
                    placeholder="08:00 - 09:00"
                    className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface tabular-nums focus:outline-none focus:border-primary"
                  />
                  <datalist id="official-registry-timeslots">
                    {timeSlots.map((slot) => (
                      <option key={slot} value={slot} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                    القسم أو الفوج
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      maxLength={REGISTRY_FIELD_LIMITS.classGroup}
                      value={formState.classGroup || ''}
                      onChange={(e) =>
                        setFormState((p) => ({ ...p, classGroup: e.target.value }))
                      }
                      placeholder="مثال: 2 ع ت 1 — الفوج أ"
                      className="flex-1 min-w-0 rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                    />
                    <button
                      type="button"
                      onClick={() => setIsClassPickerOpen(true)}
                      title="اختيار من الخريطة التربوية"
                      aria-label="اختيار القسم من الخريطة التربوية"
                      className="px-3 py-2.5 rounded-xl border border-outline/20 bg-surface-container-low hover:bg-surface-container text-primary text-xs font-bold inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
                    >
                      <Users className="w-4 h-4" />
                      <span className="hidden sm:inline">الأقسام</span>
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                    رقم المخبر
                  </label>
                  <input
                    type="text"
                    maxLength={REGISTRY_FIELD_LIMITS.labNumber}
                    value={formState.labNumber || ''}
                    onChange={(e) => setFormState((p) => ({ ...p, labNumber: e.target.value }))}
                    placeholder="مخبر 01"
                    className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface tabular-nums focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                    إسم ولقب الأستاذ
                  </label>
                  <input
                    type="text"
                    list="official-registry-teachers"
                    maxLength={REGISTRY_FIELD_LIMITS.teacherName}
                    value={formState.teacherName || ''}
                    onChange={(e) => handleTeacherFieldChange(e.target.value)}
                    placeholder="اختر أو اكتب اسم الأستاذ"
                    className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                  <datalist id="official-registry-teachers">
                    {teachersList.map((teacher) => (
                      <option key={teacher.id} value={teacher.name} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                    المادة
                  </label>
                  <input
                    type="text"
                    maxLength={REGISTRY_FIELD_LIMITS.subject}
                    value={formState.subject || ''}
                    onChange={(e) => setFormState((p) => ({ ...p, subject: e.target.value }))}
                    placeholder="العلوم الفيزيائية / علوم الطبيعة والحياة"
                    className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                    عنوان الدرس
                  </label>
                  <input
                    type="text"
                    maxLength={REGISTRY_FIELD_LIMITS.lessonTitle}
                    value={formState.lessonTitle || ''}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, lessonTitle: e.target.value }))
                    }
                    placeholder="مثال: المعايرة اللونية لحمض بواسطة أساس"
                    className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                    الوسائل المطلوبة
                  </label>
                  <textarea
                    rows={2}
                    maxLength={REGISTRY_FIELD_LIMITS.requestedTools}
                    value={formState.requestedTools || ''}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, requestedTools: e.target.value }))
                    }
                    placeholder="الأجهزة، الزجاجيات، المحاليل والكواشف المستعملة..."
                    className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-on-surface/80">
                      توقيع الإستلام
                    </label>
                    {!formState.pickupSignature ? (
                      <button
                        type="button"
                        onClick={() =>
                          setFormState((p) => ({ ...p, pickupSignature: 'تم التوقيع' }))
                        }
                        className="text-[11px] font-bold text-primary hover:underline inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>تأشيرة سريعة</span>
                      </button>
                    ) : null}
                  </div>
                  <input
                    type="text"
                    maxLength={REGISTRY_FIELD_LIMITS.pickupSignature}
                    value={formState.pickupSignature || ''}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, pickupSignature: e.target.value }))
                    }
                    placeholder="تم التوقيع / اسم المؤشر"
                    className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-on-surface/80">
                      توقيع الإرجاع
                    </label>
                    {!formState.returnSignature ? (
                      <button
                        type="button"
                        onClick={() =>
                          setFormState((p) => ({ ...p, returnSignature: 'تم الإرجاع' }))
                        }
                        className="text-[11px] font-bold text-primary hover:underline inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>تأشيرة سريعة</span>
                      </button>
                    ) : null}
                  </div>
                  <input
                    type="text"
                    maxLength={REGISTRY_FIELD_LIMITS.returnSignature}
                    value={formState.returnSignature || ''}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, returnSignature: e.target.value }))
                    }
                    placeholder="تم الإرجاع / ملاحظة الحالة"
                    className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                    ملاحظات
                  </label>
                  <textarea
                    rows={2}
                    maxLength={REGISTRY_FIELD_LIMITS.notes}
                    value={formState.notes || ''}
                    onChange={(e) => setFormState((p) => ({ ...p, notes: e.target.value }))}
                    className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-outline/10 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={isSaving}
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-outline/20 text-sm font-bold text-on-surface/80 hover:bg-surface-container-low"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-on-primary text-sm font-bold inline-flex items-center gap-2 disabled:opacity-60"
              >
                <span>
                  {isSaving ? 'جاري الحفظ...' : editingEntry ? 'حفظ التعديلات' : 'حفظ القيد'}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>

      <ClassPicker
        isOpen={isClassPickerOpen}
        onClose={() => setIsClassPickerOpen(false)}
        initialValue={formState.classGroup || ''}
        onSelect={(className) => setFormState((p) => ({ ...p, classGroup: className }))}
      />
    </>
  );
}
