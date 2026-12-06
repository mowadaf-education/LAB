import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, RefreshCw, Sparkles, X } from 'lucide-react';
import { GlasswareItem } from '../lib/api/glassware';
import { GlasswareStudioLibraryItem } from '../lib/api/glasswareStudioImages';
import {
  GlasswareImageKey,
  isValidGlasswareImageKey,
  mergeGlasswareStudioGallery,
  resolveGlasswareItemImage,
  resolveImageForGlasswareKey,
} from '../data/glasswareCatalog';
import { getGlasswareImageIntelligence } from '../services/geminiService';
import { inferCategoryAndImageKey } from '../utils/glasswareModelsUtils';
import {
  GlasswareSmartPatch,
  GlasswareSmartSuggestion,
} from '../utils/glasswareSmartUpdateUtils';

interface GlasswareSmartReviewModalProps {
  isOpen: boolean;
  item: GlasswareItem | null;
  suggestion: GlasswareSmartSuggestion | null;
  customStudioImages?: readonly GlasswareStudioLibraryItem[];
  isSaving: boolean;
  onClose: () => void;
  onApprove: (itemId: string, patch: GlasswareSmartPatch) => void;
}

export function GlasswareSmartReviewModal({
  isOpen,
  item,
  suggestion,
  customStudioImages = [],
  isSaving,
  onClose,
  onApprove,
}: GlasswareSmartReviewModalProps) {
  const [draft, setDraft] = useState<GlasswareSmartPatch>({
    nameAr: '',
    designationFr: '',
    type: '',
    unit: 'قطعة',
    location: '',
    notes: '',
    imageKey: undefined,
    imageUrl: '',
  });
  const [selectedGalleryValue, setSelectedGalleryValue] = useState<string>('');
  const [imageReason, setImageReason] = useState('');
  const [isUpdatingImage, setIsUpdatingImage] = useState(false);

  const mergedGallery = useMemo(
    () => mergeGlasswareStudioGallery(customStudioImages),
    [customStudioImages]
  );

  useEffect(() => {
    if (isOpen && item && suggestion) {
      const customMatch = item.imageUrl
        ? customStudioImages.find((img) => img.image === item.imageUrl)
        : undefined;
      const initialImageKey = suggestion.imageKey || item.imageKey;
      setDraft({
        nameAr: suggestion.nameAr || item.nameAr || '',
        designationFr: suggestion.designationFr || item.designationFr || '',
        type: suggestion.type || item.type || 'أخرى',
        unit: suggestion.unit || item.unit || 'قطعة',
        location: suggestion.location || item.location || 'خزانة الزجاجيات',
        notes: suggestion.notes || item.notes || '',
        imageKey: initialImageKey,
        imageUrl: customMatch ? customMatch.image : item.imageUrl || '',
      });
      setSelectedGalleryValue(customMatch ? customMatch.key : initialImageKey || '');
      setImageReason('');
    }
  }, [isOpen, item, suggestion, customStudioImages]);

  if (!isOpen || !item || !suggestion) return null;

  const currentItemImage = resolveGlasswareItemImage(item, undefined, customStudioImages);
  const suggestedImage = draft.imageUrl?.trim()
    ? draft.imageUrl
    : draft.imageKey
    ? resolveImageForGlasswareKey(draft.imageKey, customStudioImages)
    : resolveGlasswareItemImage(
        {
          nameAr: draft.nameAr,
          designationFr: draft.designationFr,
          type: draft.type,
        },
        undefined,
        customStudioImages
      );

  const handleRefreshSmartImage = async () => {
    setIsUpdatingImage(true);
    try {
      const res = await getGlasswareImageIntelligence({
        nameAr: draft.nameAr,
        designationFr: draft.designationFr,
        type: draft.type,
        notes: draft.notes,
        currentImageKey: draft.imageKey,
      });
      if (res && isValidGlasswareImageKey(res.imageKey)) {
        const nextKey = res.imageKey as GlasswareImageKey;
        setDraft((p) => ({ ...p, imageKey: nextKey, imageUrl: '' }));
        setSelectedGalleryValue(nextKey);
        setImageReason(res.reasonAr || '');
      }
    } catch {
      // Keep existing image selection on transient error
    } finally {
      setIsUpdatingImage(false);
    }
  };

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="glassware-review-smart-title"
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
          className="relative bg-surface-container-lowest rounded-3xl p-6 md:p-7 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-outline/15 text-right space-y-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 bg-primary/10 rounded-2xl flex items-center justify-center shrink-0">
                <Sparkles size={22} className="text-primary" />
              </div>
              <div>
                <h3 id="glassware-review-smart-title" className="text-lg font-black text-primary">
                  مراجعة التحديث الذكي للصنف والصورة
                </h3>
                <p className="text-xs font-bold text-secondary/75 mt-0.5 tabular-nums">
                  {item.nameAr} · الرصيد المحفوظ: {item.quantity} {item.unit || 'قطعة'} · الحالة: {item.status}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق نافذة المراجعة"
              className="p-2 rounded-xl text-secondary/60 hover:text-primary hover:bg-surface-container-low transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onApprove(item.id, draft);
            }}
            className="space-y-4"
          >
            {/* Current vs Suggested Image Selector */}
            <div className="p-3.5 rounded-2xl bg-surface-container-low/70 border border-outline/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black text-primary">الصورة المقترحة والمطابقة</span>
                <button
                  type="button"
                  onClick={handleRefreshSmartImage}
                  disabled={isUpdatingImage}
                  className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-on-primary text-[11px] font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {isUpdatingImage ? (
                    <RefreshCw size={13} className="animate-spin" />
                  ) : (
                    <Sparkles size={13} />
                  )}
                  <span>التحديث الذكي للصورة</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                <div className="sm:col-span-5 flex items-center gap-2.5">
                  <div className="w-16 h-14 rounded-xl bg-[#dfe3e8] dark:bg-slate-900 border border-outline/10 overflow-hidden shrink-0">
                    <img
                      src={currentItemImage}
                      alt="الصورة الحالية"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <span className="text-xs font-bold text-secondary/60">←</span>
                  <div className="w-20 h-16 rounded-xl bg-[#dfe3e8] dark:bg-slate-900 border-2 border-primary/40 overflow-hidden shrink-0">
                    <img
                      src={suggestedImage}
                      alt="الصورة المعتمدة"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>
                <div className="sm:col-span-7 space-y-1">
                  <label className="block text-[11px] font-bold text-secondary">
                    اختيار الصورة المناسبة من المعرض ({mergedGallery.length}):
                  </label>
                  <select
                    value={selectedGalleryValue}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedGalleryValue(val);
                      if (!val) {
                        setDraft((p) => ({ ...p, imageKey: undefined, imageUrl: '' }));
                        return;
                      }
                      const hit = mergedGallery.find((g) => g.key === val);
                      if (hit?.isCustomStudio) {
                        const inferred = inferCategoryAndImageKey(`${hit.labelAr} ${hit.labelFr}`);
                        setDraft((p) => ({
                          ...p,
                          imageKey: inferred.imageKey,
                          imageUrl: hit.image,
                        }));
                      } else {
                        setDraft((p) => ({
                          ...p,
                          imageKey: val as GlasswareImageKey,
                          imageUrl: '',
                        }));
                      }
                    }}
                    className="w-full bg-surface border border-outline/15 rounded-xl px-3 py-2 text-xs font-bold text-primary"
                  >
                    <option value="">تحديد تلقائي حسب الاسم</option>
                    {mergedGallery.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.isCustomStudio ? `★ ${opt.labelAr}` : `${opt.labelAr} — ${opt.labelFr}`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {imageReason && (
                <p className="text-[11px] font-medium text-primary/90 leading-relaxed">
                  {imageReason}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-secondary">التسمية بالعربية</label>
                <input
                  type="text"
                  required
                  value={draft.nameAr}
                  onChange={(e) => setDraft((p) => ({ ...p, nameAr: e.target.value }))}
                  className="w-full bg-surface border border-outline/15 rounded-xl px-3.5 py-2 text-sm font-bold text-primary"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-secondary">التسمية بالفرنسية</label>
                <input
                  type="text"
                  dir="ltr"
                  value={draft.designationFr}
                  onChange={(e) => setDraft((p) => ({ ...p, designationFr: e.target.value }))}
                  className="w-full bg-surface border border-outline/15 rounded-xl px-3.5 py-2 text-sm font-mono text-left text-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-secondary">الصنف</label>
                <input
                  type="text"
                  value={draft.type}
                  onChange={(e) => setDraft((p) => ({ ...p, type: e.target.value }))}
                  className="w-full bg-surface border border-outline/15 rounded-xl px-3 py-2 text-xs font-bold text-primary"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-secondary">الوحدة</label>
                <input
                  type="text"
                  value={draft.unit}
                  onChange={(e) => setDraft((p) => ({ ...p, unit: e.target.value }))}
                  className="w-full bg-surface border border-outline/15 rounded-xl px-3 py-2 text-xs font-bold text-primary"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-secondary">مكان الحفظ</label>
                <input
                  type="text"
                  value={draft.location}
                  onChange={(e) => setDraft((p) => ({ ...p, location: e.target.value }))}
                  className="w-full bg-surface border border-outline/15 rounded-xl px-3 py-2 text-xs font-bold text-primary"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-secondary">
                المواصفات العلمية وملاحظات العناية
              </label>
              <textarea
                rows={3}
                value={draft.notes}
                onChange={(e) => setDraft((p) => ({ ...p, notes: e.target.value }))}
                className="w-full bg-surface border border-outline/15 rounded-xl px-3.5 py-2 text-sm font-medium text-primary leading-relaxed"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSaving}
                className="px-5 py-2.5 rounded-xl border border-outline/20 text-xs font-bold text-secondary hover:bg-surface-container-low disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={isSaving || !draft.nameAr.trim()}
                className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-black hover:bg-primary/90 disabled:opacity-50 flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Check size={15} />
                <span>{isSaving ? 'جاري الحفظ...' : 'اعتماد وحفظ التحديث'}</span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
