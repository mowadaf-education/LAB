import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Check,
  CheckCheck,
  Edit3,
  GitCompareArrows,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { cn } from '../lib/utils';
import {
  EQUIPMENT_TYPE_OPTIONS,
  EquipmentType,
} from '../types/equipment';
import {
  EquipmentDiffFieldKey,
  EquipmentDiffPreviewItem,
  EquipmentSmartPatch,
  summarizeEquipmentDiffItems,
} from '../utils/equipmentSmartUpdateUtils';

type DiffFilterTab = 'all' | 'changed' | 'replaced';

interface EquipmentSmartDiffPreviewModalProps {
  isOpen: boolean;
  items: EquipmentDiffPreviewItem[];
  overwriteExisting: boolean;
  isSaving: boolean;
  onToggleOverwriteMode: (nextOverwrite: boolean) => void;
  onToggleItemApproved: (itemId: string) => void;
  onSetAllApproved: (approved: boolean) => void;
  onUpdateItemDraftPatch: (
    itemId: string,
    partial: Partial<EquipmentSmartPatch>
  ) => void;
  onKeepFieldCurrentValue: (
    itemId: string,
    field: EquipmentDiffFieldKey
  ) => void;
  onClose: () => void;
  onApplyApproved: () => void;
}

export function EquipmentSmartDiffPreviewModal({
  isOpen,
  items,
  overwriteExisting,
  isSaving,
  onToggleOverwriteMode,
  onToggleItemApproved,
  onSetAllApproved,
  onUpdateItemDraftPatch,
  onKeepFieldCurrentValue,
  onClose,
  onApplyApproved,
}: EquipmentSmartDiffPreviewModalProps) {
  const [activeTab, setActiveTab] = useState<DiffFilterTab>('changed');
  const [editingFieldKey, setEditingFieldKey] = useState<string | null>(null);

  const summary = useMemo(() => summarizeEquipmentDiffItems(items), [items]);

  const visibleItems = useMemo(() => {
    if (activeTab === 'changed') {
      const changed = items.filter((entry) => entry.hasAnyChange);
      return changed.length > 0 ? changed : items;
    }
    if (activeTab === 'replaced') {
      return items.filter((entry) => entry.replacedCount > 0);
    }
    return items;
  }, [items, activeTab]);

  if (!isOpen) return null;

  const isSingleItem = items.length === 1;
  const allChangedApproved =
    items.filter((e) => e.hasAnyChange).length > 0 &&
    items.filter((e) => e.hasAnyChange).every((e) => e.approved);

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="equipment-diff-preview-title"
        className="fixed inset-0 z-[105] flex items-center justify-center p-3 sm:p-5"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => !isSaving && onClose()}
          className="absolute inset-0 bg-black/60 backdrop-blur-xs"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 10 }}
          dir="rtl"
          className="relative bg-surface-container-lowest rounded-3xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl border border-outline/15 overflow-hidden text-right"
        >
          {/* Sticky Header */}
          <div className="px-6 py-5 border-b border-outline/10 bg-surface-container-low/50 flex flex-wrap items-start justify-between gap-4 shrink-0">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <GitCompareArrows size={22} />
              </div>
              <div className="min-w-0">
                <h2
                  id="equipment-diff-preview-title"
                  className="text-lg sm:text-xl font-black text-primary tracking-tight"
                >
                  {isSingleItem
                    ? 'معاينة وملاحظة الفرق قبل اعتماد التحديث الذكي'
                    : 'معاينة ومقارنة الفروقات بين المعلومات المحيّنة والمعلومات المحدثة'}
                </h2>
                <p className="text-xs font-bold text-secondary/75 mt-0.5 leading-relaxed">
                  راجع التغييرات المقترحة لكل حقل، وعدّل أو أبقِ على القيمة الحالية قبل حفظ التحديثات في السجل
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              aria-label="إغلاق نافذة المعاينة"
              className="p-2 rounded-xl text-secondary/60 hover:text-primary hover:bg-surface-container transition-colors shrink-0 cursor-pointer disabled:opacity-50"
            >
              <X size={18} />
            </button>
          </div>

          {/* KPI Diff Strip & Controls */}
          <div className="px-6 py-3.5 border-b border-outline/10 bg-surface flex flex-col gap-3 shrink-0">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="px-3.5 py-2.5 rounded-xl border border-outline/15 bg-surface-container-lowest">
                <span className="block text-[11px] font-bold text-secondary/70">
                  إجمالي المفحوصة
                </span>
                <span className="block text-lg font-black text-primary font-mono tabular-nums mt-0.5">
                  {summary.totalAnalyzed}
                </span>
              </div>
              <div className="px-3.5 py-2.5 rounded-xl border border-outline/15 bg-surface-container-lowest">
                <span className="block text-[11px] font-bold text-secondary/70">
                  وسائل ستُحدّث
                </span>
                <span className="block text-lg font-black text-primary font-mono tabular-nums mt-0.5">
                  {summary.withChanges}
                </span>
              </div>
              <div className="px-3.5 py-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.04]">
                <span className="block text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                  بيانات ناقصة أُكملت
                </span>
                <span className="block text-lg font-black text-emerald-700 dark:text-emerald-300 font-mono tabular-nums mt-0.5">
                  {summary.addedFieldsCount}
                </span>
              </div>
              <div className="px-3.5 py-2.5 rounded-xl border border-amber-500/25 bg-amber-500/[0.05]">
                <span className="block text-[11px] font-bold text-amber-800 dark:text-amber-300">
                  حقول معبأة ستُستبدل
                </span>
                <span className="block text-lg font-black text-amber-700 dark:text-amber-300 font-mono tabular-nums mt-0.5">
                  {summary.replacedFieldsCount}
                </span>
              </div>
            </div>

            {/* Live Overwrite Toggle + Filter Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-amber-500/30 bg-amber-500/[0.06] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={overwriteExisting}
                  disabled={isSaving}
                  onChange={(e) => onToggleOverwriteMode(e.target.checked)}
                  className="w-4 h-4 rounded accent-primary cursor-pointer"
                />
                <span className="text-xs font-black text-primary">
                  استبدال البيانات المعبأة مسبقاً أيضاً
                </span>
              </label>

              <div className="flex flex-wrap items-center gap-2">
                {!isSingleItem && (
                  <>
                    <div className="inline-flex items-center rounded-xl border border-outline/15 bg-surface-container-low p-0.5">
                      <button
                        type="button"
                        onClick={() => setActiveTab('changed')}
                        className={cn(
                          'px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums',
                          activeTab === 'changed'
                            ? 'bg-surface text-primary shadow-xs'
                            : 'text-secondary/75 hover:text-primary'
                        )}
                      >
                        التغييرات ({summary.withChanges})
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('replaced')}
                        className={cn(
                          'px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums',
                          activeTab === 'replaced'
                            ? 'bg-surface text-primary shadow-xs'
                            : 'text-secondary/75 hover:text-primary'
                        )}
                      >
                        الاستبدالات ({summary.itemsWithReplacementsCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('all')}
                        className={cn(
                          'px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums',
                          activeTab === 'all'
                            ? 'bg-surface text-primary shadow-xs'
                            : 'text-secondary/75 hover:text-primary'
                        )}
                      >
                        الكل ({summary.totalAnalyzed})
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={summary.withChanges === 0 || isSaving}
                      onClick={() => onSetAllApproved(!allChangedApproved)}
                      className="px-3 py-1.5 rounded-xl border border-outline/20 bg-surface text-xs font-bold text-primary hover:bg-surface-container-low transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      <CheckCheck size={14} />
                      <span>
                        {allChangedApproved ? 'إلغاء تحديد الكل' : 'تحديد الكل للاعتماد'}
                      </span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Scrollable List of Item Diff Cards */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 bg-surface-container-low/30">
            {visibleItems.length === 0 ? (
              <div className="py-12 text-center space-y-2 bg-surface-container-lowest rounded-2xl border border-outline/10">
                <Sparkles size={28} className="mx-auto text-primary/40" />
                <p className="text-sm font-black text-primary">
                  لا توجد عناصر مطابقة لهذا التبويب
                </p>
                <p className="text-xs font-bold text-secondary/70">
                  جرّب تفعيل «استبدال البيانات المعبأة مسبقاً أيضاً» أو عرض تبويب «الكل».
                </p>
              </div>
            ) : (
              visibleItems.map((entry) => {
                const { item, draftPatch, diffs, approved, addedCount, replacedCount, hasAnyChange } = entry;
                const changedDiffs = diffs.filter((d) => d.status !== 'unchanged');

                return (
                  <div
                    key={item.id}
                    className={cn(
                      'rounded-2xl border bg-surface-container-lowest transition-colors overflow-hidden',
                      approved && hasAnyChange
                        ? 'border-primary/35'
                        : 'border-outline/15 opacity-85'
                    )}
                  >
                    {/* Card Header */}
                    <div className="px-4 py-3 bg-surface-container-low/50 border-b border-outline/10 flex flex-wrap items-center justify-between gap-3">
                      <label className="flex items-center gap-3 cursor-pointer select-none min-w-0">
                        <input
                          type="checkbox"
                          checked={approved && hasAnyChange}
                          disabled={!hasAnyChange || isSaving}
                          onChange={() => onToggleItemApproved(item.id)}
                          className="w-4 h-4 rounded accent-primary cursor-pointer shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            {item.serialNumber && (
                              <span
                                dir="ltr"
                                className="text-[11px] font-mono tabular-nums font-bold px-2 py-0.5 rounded-md bg-surface border border-outline/15 text-primary/80"
                              >
                                #{item.serialNumber}
                              </span>
                            )}
                            <span className="text-sm font-black text-primary truncate">
                              {item.name || item.smartNameAr}
                            </span>
                          </div>
                        </div>
                      </label>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold shrink-0">
                        {addedCount > 0 && (
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-300 tabular-nums">
                            {addedCount} إكمال ناقص
                          </span>
                        )}
                        {replacedCount > 0 && (
                          <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-800 dark:text-amber-300 tabular-nums">
                            {replacedCount} استبدال لمعلومة مسبقة
                          </span>
                        )}
                        {!hasAnyChange && (
                          <span className="px-2.5 py-1 rounded-lg bg-surface-container border border-outline/15 text-secondary/70">
                            البيانات متطابقة تماماً (بلا تغيير)
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Field-by-Field Current vs Updated Comparison */}
                    {changedDiffs.length > 0 && (
                      <div className="divide-y divide-outline/10">
                        {changedDiffs.map((diff) => {
                          const editKey = `${item.id}_${diff.field}`;
                          const isEditingThisField = editingFieldKey === editKey;

                          return (
                            <div
                              key={diff.field}
                              className={cn(
                                'p-4 space-y-2.5',
                                diff.status === 'replaced'
                                  ? 'bg-amber-500/[0.025]'
                                  : 'bg-emerald-500/[0.02]'
                              )}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-black text-primary">
                                    {diff.label}
                                  </span>
                                  <span
                                    className={cn(
                                      'text-[10px] font-black px-2 py-0.5 rounded-md border',
                                      diff.status === 'replaced'
                                        ? 'bg-amber-500/10 border-amber-500/25 text-amber-800 dark:text-amber-300'
                                        : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-800 dark:text-emerald-300'
                                    )}
                                  >
                                    {diff.status === 'replaced'
                                      ? 'استبدال معلومة معبأة مسبقاً'
                                      : 'إكمال حقل ناقص'}
                                  </span>
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={isSaving}
                                    onClick={() =>
                                      setEditingFieldKey(isEditingThisField ? null : editKey)
                                    }
                                    className="px-2.5 py-1 rounded-lg border border-outline/15 bg-surface text-[11px] font-bold text-primary hover:bg-surface-container-low transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                                  >
                                    <Edit3 size={11} />
                                    <span>{isEditingThisField ? 'إنهاء التعديل' : 'تعديل المقترح'}</span>
                                  </button>

                                  {diff.status === 'replaced' && (
                                    <button
                                      type="button"
                                      disabled={isSaving}
                                      onClick={() => onKeepFieldCurrentValue(item.id, diff.field)}
                                      className="px-2.5 py-1 rounded-lg border border-outline/15 bg-surface text-[11px] font-bold text-secondary hover:text-primary hover:bg-surface-container-low transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                                    >
                                      <RotateCcw size={11} />
                                      <span>الإبقاء على الحالي</span>
                                    </button>
                                  )}
                                </div>
                              </div>

                              {/* Side-by-side comparison grid */}
                              <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-2.5 items-stretch">
                                {/* Current (المحيّنة / الحالية) */}
                                <div className="p-3 rounded-xl border border-outline/15 bg-surface-container-low/65 flex flex-col justify-between">
                                  <span className="block text-[10px] font-bold text-secondary/70 mb-1">
                                    المعلومة الحالية (المحيّنة)
                                  </span>
                                  <p
                                    className={cn(
                                      'text-xs leading-relaxed break-words',
                                      diff.status === 'added'
                                        ? 'italic text-secondary/50 font-bold'
                                        : 'font-bold text-on-surface/80'
                                    )}
                                  >
                                    {diff.beforeDisplay}
                                  </p>
                                </div>

                                <div className="hidden md:flex items-center justify-center text-primary/50 px-1">
                                  <ArrowLeft size={16} />
                                </div>

                                {/* Updated (المحدثة / المقترحة) */}
                                <div
                                  className={cn(
                                    'p-3 rounded-xl border flex flex-col justify-between',
                                    diff.status === 'replaced'
                                      ? 'border-amber-500/35 bg-amber-500/[0.06]'
                                      : 'border-emerald-500/35 bg-emerald-500/[0.06]'
                                  )}
                                >
                                  <span className="block text-[10px] font-bold text-primary/75 mb-1">
                                    المعلومة المحدثة (المقترحة للحفظ)
                                  </span>

                                  {isEditingThisField ? (
                                    diff.field === 'type' ? (
                                      <select
                                        value={draftPatch.type}
                                        onChange={(e) =>
                                          onUpdateItemDraftPatch(item.id, {
                                            type: e.target.value as EquipmentType,
                                            typeManuallySet: true,
                                          })
                                        }
                                        className="w-full bg-surface border border-primary/40 rounded-lg px-2.5 py-1.5 text-xs font-bold text-primary focus:outline-none"
                                      >
                                        {EQUIPMENT_TYPE_OPTIONS.map((opt) => (
                                          <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                          </option>
                                        ))}
                                      </select>
                                    ) : diff.field === 'notes' ? (
                                      <textarea
                                        rows={2}
                                        value={draftPatch.notes}
                                        onChange={(e) =>
                                          onUpdateItemDraftPatch(item.id, {
                                            notes: e.target.value,
                                            smartDescriptionAr: e.target.value,
                                          })
                                        }
                                        className="w-full bg-surface border border-primary/40 rounded-lg px-2.5 py-1.5 text-xs font-medium text-primary focus:outline-none leading-relaxed"
                                      />
                                    ) : diff.field === 'name' ? (
                                      <input
                                        type="text"
                                        value={draftPatch.name}
                                        onChange={(e) =>
                                          onUpdateItemDraftPatch(item.id, {
                                            name: e.target.value,
                                          })
                                        }
                                        className="w-full bg-surface border border-primary/40 rounded-lg px-2.5 py-1.5 text-xs font-bold text-primary focus:outline-none"
                                      />
                                    ) : diff.field === 'smartNameAr' ? (
                                      <input
                                        type="text"
                                        value={draftPatch.smartNameAr}
                                        onChange={(e) =>
                                          onUpdateItemDraftPatch(item.id, {
                                            smartNameAr: e.target.value,
                                          })
                                        }
                                        className="w-full bg-surface border border-primary/40 rounded-lg px-2.5 py-1.5 text-xs font-bold text-primary focus:outline-none"
                                      />
                                    ) : (
                                      <input
                                        type="text"
                                        value={draftPatch.location}
                                        onChange={(e) =>
                                          onUpdateItemDraftPatch(item.id, {
                                            location: e.target.value,
                                          })
                                        }
                                        className="w-full bg-surface border border-primary/40 rounded-lg px-2.5 py-1.5 text-xs font-bold text-primary focus:outline-none"
                                      />
                                    )
                                  ) : (
                                    <p className="text-xs font-black text-primary leading-relaxed break-words">
                                      {diff.afterDisplay}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Sticky Footer */}
          <div className="px-6 py-4 border-t border-outline/10 bg-surface flex flex-wrap items-center justify-between gap-3 shrink-0">
            <p className="text-xs font-bold text-secondary/80 tabular-nums">
              سيتم تطبيق التعديلات على{' '}
              <span className="font-black text-primary">{summary.approvedWithChanges}</span> وسيلة محددة
              <span className="mx-1.5 opacity-45">·</span>
              تبقى الكميات وأرقام التسجيل والأسعار والحالات محفوظة دون مساس
            </p>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                disabled={isSaving}
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl border border-outline/20 bg-surface text-xs font-bold text-secondary hover:bg-surface-container-low transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                تجاهل وإلغاء
              </button>
              <button
                type="button"
                disabled={isSaving || summary.approvedWithChanges === 0}
                onClick={onApplyApproved}
                className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-black hover:bg-primary/90 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 tabular-nums cursor-pointer disabled:opacity-50"
              >
                <Check size={16} />
                <span>
                  {isSaving
                    ? 'جاري حفظ التحديثات...'
                    : `اعتماد وتطبيق التحديثات (${summary.approvedWithChanges})`}
                </span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
