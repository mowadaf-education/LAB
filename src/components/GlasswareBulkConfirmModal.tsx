import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Check, Layers, ListChecks, AlertCircle, X } from 'lucide-react';
import { cn } from '../lib/utils';
import {
  GlasswareSmartScope,
  GlasswareSmartUpdateOptions,
} from '../utils/glasswareSmartUpdateUtils';

interface GlasswareBulkConfirmModalProps {
  isOpen: boolean;
  totalCount: number;
  missingCount: number;
  selectedCount: number;
  onClose: () => void;
  onConfirm: (options: GlasswareSmartUpdateOptions) => void;
}

export function GlasswareBulkConfirmModal({
  isOpen,
  totalCount,
  missingCount,
  selectedCount,
  onClose,
  onConfirm,
}: GlasswareBulkConfirmModalProps) {
  const [scope, setScope] = useState<GlasswareSmartScope>(
    selectedCount > 0 ? 'selected' : missingCount > 0 ? 'missing' : 'all'
  );
  const [overwriteExisting, setOverwriteExisting] = useState(false);
  const [updateImages, setUpdateImages] = useState(true);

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
      setUpdateImages(true);
    }
  }, [isOpen, selectedCount, missingCount]);

  if (!isOpen) return null;

  const targetCount =
    scope === 'selected' ? selectedCount : scope === 'missing' ? missingCount : totalCount;

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="glassware-bulk-smart-title"
        className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          dir="rtl"
          className="relative bg-surface-container-lowest rounded-3xl p-6 md:p-7 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-outline/15 text-right space-y-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 bg-primary/10 rounded-2xl flex items-center justify-center shrink-0">
                <Sparkles size={22} className="text-primary" />
              </div>
              <div>
                <h3 id="glassware-bulk-smart-title" className="text-xl font-black text-primary tracking-tight">
                  تحديث ذكي لمخزن الزجاجيات
                </h3>
                <p className="text-xs font-bold text-secondary/75 mt-0.5">
                  توحيد التسميات العربية والفرنسية، تصنيف الأصناف، واقتراح الرف وتعليمات العناية والسلامة
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-secondary/60 hover:text-primary hover:bg-surface-container-low transition-colors"
              aria-label="إغلاق نافذة التحديث الذكي"
            >
              <X size={18} />
            </button>
          </div>

          <div className="space-y-2.5">
            {selectedCount > 0 && (
              <button
                type="button"
                onClick={() => setScope('selected')}
                className={cn(
                  'w-full flex items-center justify-between p-4 rounded-2xl border text-right transition-all',
                  scope === 'selected'
                    ? 'bg-primary/8 border-primary text-primary shadow-sm'
                    : 'bg-surface-container-low/60 border-outline/10 text-secondary hover:border-outline/30'
                )}
              >
                <div className="flex items-center gap-3">
                  <ListChecks size={18} className="shrink-0" />
                  <div>
                    <p className="text-sm font-black">تحديث الزجاجيات المحددة فقط</p>
                    <p className="text-[11px] font-bold opacity-75">
                      تشغيل التحديث الذكي على الصفوف المختارة في الجدول
                    </p>
                  </div>
                </div>
                <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-surface border border-outline/10 tabular-nums shrink-0">
                  {selectedCount}
                </span>
              </button>
            )}

            <button
              type="button"
              disabled={missingCount === 0}
              onClick={() => setScope('missing')}
              className={cn(
                'w-full flex items-center justify-between p-4 rounded-2xl border text-right transition-all disabled:opacity-50 disabled:cursor-not-allowed',
                scope === 'missing'
                  ? 'bg-primary/8 border-primary text-primary shadow-sm'
                  : 'bg-surface-container-low/60 border-outline/10 text-secondary hover:border-outline/30'
              )}
            >
              <div className="flex items-center gap-3">
                <AlertCircle size={18} className="shrink-0" />
                <div>
                  <p className="text-sm font-black">إكمال الزجاجيات ذات البيانات الناقصة فقط</p>
                  <p className="text-[11px] font-bold opacity-75">
                    {missingCount > 0
                      ? 'تستهدف فقط الأصناف التي تنقصها التسمية الفرنسية أو الصنف الدقيق أو الملاحظات'
                      : 'جميع أصناف الزجاجيات مكتملة البيانات الأساسية'}
                  </p>
                </div>
              </div>
              <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-surface border border-outline/10 tabular-nums shrink-0">
                {missingCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setScope('all')}
              className={cn(
                'w-full flex items-center justify-between p-4 rounded-2xl border text-right transition-all',
                scope === 'all'
                  ? 'bg-primary/8 border-primary text-primary shadow-sm'
                  : 'bg-surface-container-low/60 border-outline/10 text-secondary hover:border-outline/30'
              )}
            >
              <div className="flex items-center gap-3">
                <Layers size={18} className="shrink-0" />
                <div>
                  <p className="text-sm font-black">مراجعة وتحديث جميع الزجاجيات</p>
                  <p className="text-[11px] font-bold opacity-75">
                    تحديث كافة السجلات دفعة واحدة دون المساس بالأرصدة
                  </p>
                </div>
              </div>
              <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-surface border border-outline/10 tabular-nums shrink-0">
                {totalCount}
              </span>
            </button>
          </div>

          <div className="space-y-2.5">
            <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-primary/[0.05] border border-primary/20 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={updateImages}
                onChange={(e) => setUpdateImages(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded accent-primary cursor-pointer"
              />
              <div className="space-y-0.5">
                <span className="block text-xs font-black text-primary">
                  التحديث الذكي وتصحيح الصور المتوافقة مع المعلومات
                </span>
                <span className="block text-[11px] font-bold text-secondary/75 leading-relaxed">
                  يُطابق كل زجاجية مع صورتها الدقيقة في معرض الاستوديو ويصلح الصور غير المتطابقة تلقائياً.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-surface-container-low border border-outline/10 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={overwriteExisting}
                onChange={(e) => setOverwriteExisting(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded accent-primary cursor-pointer"
              />
              <div className="space-y-0.5">
                <span className="block text-xs font-black text-primary">
                  استبدال البيانات المعبأة مسبقاً أيضاً
                </span>
                <span className="block text-[11px] font-bold text-secondary/75 leading-relaxed">
                  عند إلغاء التحديد، تُملأ الحقول الفارغة فقط دون تغيير ملاحظاتك الحالية. الكمية والحالة تبقى محفوظة دائماً.
                </span>
              </div>
            </label>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              disabled={targetCount === 0}
              onClick={() => onConfirm({ scope, overwriteExisting, updateImages })}
              className="flex-1 bg-primary text-on-primary py-3 px-5 rounded-xl font-black text-sm shadow-md shadow-primary/20 hover:bg-primary/90 transition-all disabled:opacity-50 flex items-center justify-center gap-2 whitespace-nowrap shrink-0 tabular-nums"
            >
              <Check size={17} />
              <span>بدء التحديث الذكي ({targetCount})</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 bg-surface border border-outline/20 text-secondary py-3 rounded-xl font-black text-sm hover:bg-surface-container-high transition-all whitespace-nowrap shrink-0"
            >
              إلغاء
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
