import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  Check,
  Eye,
  Layers,
  ListChecks,
  Sparkles,
  X,
} from 'lucide-react';
import { cn } from '../lib/utils';
import {
  EquipmentSmartScope,
  EquipmentSmartUpdateOptions,
} from '../utils/equipmentSmartUpdateUtils';
import UserAiKeyQuickPrompt from './UserAiKeyQuickPrompt';

interface EquipmentSmartConfirmModalProps {
  isOpen: boolean;
  totalCount: number;
  missingCount: number;
  selectedCount: number;
  aiErrorMessage?: string | null;
  aiErrorCode?: string;
  onDismissError?: () => void;
  onClose: () => void;
  onConfirm: (options: EquipmentSmartUpdateOptions) => void;
}

export function EquipmentSmartConfirmModal({
  isOpen,
  totalCount,
  missingCount,
  selectedCount,
  aiErrorMessage,
  aiErrorCode,
  onDismissError,
  onClose,
  onConfirm,
}: EquipmentSmartConfirmModalProps) {
  const [scope, setScope] = useState<EquipmentSmartScope>(
    selectedCount > 0 ? 'selected' : missingCount > 0 ? 'missing' : 'all'
  );
  const [overwriteExisting, setOverwriteExisting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (selectedCount > 0) {
        setScope('selected');
      } else if (missingCount > 0) {
        setScope('missing');
      } else {
        setScope('all');
      }
      setOverwriteExisting(false);
    }
  }, [isOpen, selectedCount, missingCount]);

  if (!isOpen) return null;

  const targetCount =
    scope === 'selected'
      ? selectedCount
      : scope === 'missing'
      ? missingCount
      : totalCount;

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="equipment-smart-modal-title"
        className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/55 backdrop-blur-xs"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          dir="rtl"
          className="relative bg-surface-container-lowest rounded-3xl p-6 md:p-7 max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-outline/15 text-right space-y-5"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 bg-primary/10 rounded-2xl flex items-center justify-center shrink-0">
                <Sparkles size={22} className="text-primary" />
              </div>
              <div>
                <h2
                  id="equipment-smart-modal-title"
                  className="text-xl font-black text-primary tracking-tight"
                >
                  نافذة التحديث الذكي للوسائل والتجهيزات
                </h2>
                <p className="text-xs font-bold text-secondary/75 mt-0.5 leading-relaxed">
                  إكمال البيانات الناقصة، مراجعة جميع السجلات، ومعاينة الفرق بين المعلومات المحيّنة والمحدثة قبل الحفظ
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق نافذة التحديث الذكي"
              className="p-2 rounded-xl text-secondary/60 hover:text-primary hover:bg-surface-container-low transition-colors cursor-pointer shrink-0"
            >
              <X size={18} />
            </button>
          </div>

          {aiErrorMessage && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/75 dark:bg-rose-950/35 px-4 py-3 flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 text-xs font-bold text-rose-800 dark:text-rose-200 leading-relaxed">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{aiErrorMessage}</span>
              </div>
              {onDismissError && (
                <button
                  type="button"
                  onClick={onDismissError}
                  aria-label="إخفاء التنبيه"
                  className="text-rose-700 dark:text-rose-300 hover:opacity-75 p-1 shrink-0 cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          )}

          {/* Scope Cards */}
          <div className="space-y-2.5">
            {selectedCount > 0 && (
              <button
                type="button"
                onClick={() => setScope('selected')}
                className={cn(
                  'w-full flex items-center justify-between p-4 rounded-2xl border text-right transition-all cursor-pointer',
                  scope === 'selected'
                    ? 'bg-primary/[0.07] border-primary text-primary'
                    : 'bg-surface-container-low/60 border-outline/10 text-secondary hover:border-outline/30'
                )}
              >
                <div className="flex items-center gap-3">
                  <ListChecks size={18} className="shrink-0" />
                  <div>
                    <p className="text-sm font-black">تحديث الوسائل المحددة في الجدول فقط</p>
                    <p className="text-[11px] font-bold opacity-75">
                      تشغيل التحليل الذكي وعرض المعاينة للصفوف التي قمت بتحديدها
                    </p>
                  </div>
                </div>
                <span className="text-xs font-black font-mono px-2.5 py-1 rounded-lg bg-surface border border-outline/15 tabular-nums shrink-0">
                  {selectedCount}
                </span>
              </button>
            )}

            <button
              type="button"
              disabled={missingCount === 0}
              onClick={() => setScope('missing')}
              className={cn(
                'w-full flex items-center justify-between p-4 rounded-2xl border text-right transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
                scope === 'missing'
                  ? 'bg-primary/[0.07] border-primary text-primary'
                  : 'bg-surface-container-low/60 border-outline/10 text-secondary hover:border-outline/30'
              )}
            >
              <div className="flex items-center gap-3">
                <AlertCircle size={18} className="shrink-0" />
                <div>
                  <p className="text-sm font-black">إكمال البيانات الناقصة</p>
                  <p className="text-[11px] font-bold opacity-75">
                    {missingCount > 0
                      ? 'يستهدف فقط الوسائل التي ينقصها الصنف أو مكان التعيين أو الملاحظات أو التسمية العلمية'
                      : 'جميع الوسائل التعليمية في السجل مكتملة البيانات الأساسية'}
                  </p>
                </div>
              </div>
              <span className="text-xs font-black font-mono px-2.5 py-1 rounded-lg bg-surface border border-outline/15 tabular-nums shrink-0">
                {missingCount}
              </span>
            </button>

            <button
              type="button"
              disabled={totalCount === 0}
              onClick={() => setScope('all')}
              className={cn(
                'w-full flex items-center justify-between p-4 rounded-2xl border text-right transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
                scope === 'all'
                  ? 'bg-primary/[0.07] border-primary text-primary'
                  : 'bg-surface-container-low/60 border-outline/10 text-secondary hover:border-outline/30'
              )}
            >
              <div className="flex items-center gap-3">
                <Layers size={18} className="shrink-0" />
                <div>
                  <p className="text-sm font-black">مراجعة وتحديث جميع البيانات</p>
                  <p className="text-[11px] font-bold opacity-75">
                    فحص كافة عناصر السجل ومراجعتها مع الحفاظ الكامل على الكميات وأرقام الجرد والأسعار
                  </p>
                </div>
              </div>
              <span className="text-xs font-black font-mono px-2.5 py-1 rounded-lg bg-surface border border-outline/15 tabular-nums shrink-0">
                {totalCount}
              </span>
            </button>
          </div>

          {/* Overwrite Mode + Diff Preview Guarantee */}
          <div className="space-y-2.5">
            <label className="flex items-start gap-3 p-4 rounded-2xl bg-amber-500/[0.06] border border-amber-500/25 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={overwriteExisting}
                onChange={(e) => setOverwriteExisting(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded accent-primary cursor-pointer"
              />
              <div className="space-y-1">
                <span className="block text-xs font-black text-primary">
                  استبدال البيانات المعبأة مسبقاً أيضاً (بعد المعاينة والمقارنة)
                </span>
                <span className="block text-[11px] font-bold text-secondary/80 leading-relaxed">
                  عند التفعيل: يقترح النظام تحديثاً حتى للحقول المعبأة مسبقاً؛ ولن يتم حفظ أي تغيير مباشرة بل ستظهر لك أولاً نافذة مقارنة لملاحظة الفرق بين المعلومات المحيّنة والمعلومات المحدثة واعتماد ما تختاره.
                </span>
              </div>
            </label>

            <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline/10 text-[11px] font-bold text-secondary/80">
              <Eye size={15} className="text-primary shrink-0 mt-0.5" />
              <span>
                جميع التعديلات تُعرض أولاً في شاشة معاينة ومقارنة الفروقات قبل تطبيقها في سجل الجرد.
              </span>
            </div>
          </div>

          {/* AI Key Quick Prompt */}
          <UserAiKeyQuickPrompt errorCode={aiErrorCode} onKeyReady={onDismissError} />

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              disabled={targetCount === 0}
              onClick={() => onConfirm({ scope, overwriteExisting })}
              className="flex-1 bg-primary text-on-primary py-3 px-5 rounded-xl font-black text-sm hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 whitespace-nowrap shrink-0 tabular-nums cursor-pointer"
            >
              <Check size={17} />
              <span>تحليل ومعاينة الفروقات ({targetCount})</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 bg-surface border border-outline/20 text-secondary py-3 rounded-xl font-black text-sm hover:bg-surface-container-low transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
