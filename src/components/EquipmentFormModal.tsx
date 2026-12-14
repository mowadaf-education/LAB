import React, { useEffect, useRef, useState } from 'react';
import {
  Eye,
  AlertTriangle,
  BookOpen,
  Camera,
  Check,
  Edit,
  Image as ImageIcon,
  Link2,
  Package,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from 'react-i18next';
import {
  Equipment,
  EQUIPMENT_STATUS_OPTIONS,
  EQUIPMENT_TYPE_OPTIONS,
  getEquipmentTypeLabel,
} from '../types/equipment';
import { classifyEquipmentType } from '../utils/equipmentCategory';
import {
  extractEquipmentImageBase64ForAi,
  isSafeEquipmentImageUrl,
  resolveAndUploadSuggestedEquipmentImage,
  uploadEquipmentImage,
} from '../utils/equipmentImageUtils';
import {
  STUDIO_ISOLATED_LABEL,
  type EquipmentImageSuggestionCandidate,
} from '../utils/equipmentImageSuggestionUtils';
import {
  applySmartEditSuggestions,
  buildLocalEquipmentFormSuggestion,
  buildSmartEditSuggestionBundle,
  SmartEditFieldKey,
  SmartEditSuggestionBundle,
  SmartEditSuggestionField,
} from '../utils/equipmentSmartEditUtils';
import {
  getLocalStudioEquipmentImageCandidates,
  suggestEquipmentEdit,
  suggestEquipmentImages,
} from '../services/geminiService';
import { AiServiceError } from '../utils/aiEndpointUtils';
import { notifyGlobal } from '../context/FeedbackContext';
import { cn } from '../lib/utils';
import EquipmentImage from './EquipmentImage';
import UserAiKeyQuickPrompt from './UserAiKeyQuickPrompt';

interface EquipmentFormModalProps {
  isOpen: boolean;
  editingEquipment: Equipment | null;
  newEquipment: Partial<Equipment>;
  setNewEquipment: React.Dispatch<React.SetStateAction<Partial<Equipment>>>;
  isTypeManuallyChosenRef: React.MutableRefObject<boolean>;
  schoolId?: string | null;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => Promise<void> | void;
  onPreviewImage?: (imageUrl: string, title: string) => void;
}

export default function EquipmentFormModal({
  isOpen,
  editingEquipment,
  newEquipment,
  setNewEquipment,
  isTypeManuallyChosenRef,
  schoolId,
  onClose,
  onSubmit,
  onPreviewImage,
}: EquipmentFormModalProps) {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');
  const [imageError, setImageError] = useState<string | null>(null);

  const [isGeneratingSuggestion, setIsGeneratingSuggestion] = useState(false);
  const [suggestionBundle, setSuggestionBundle] = useState<SmartEditSuggestionBundle | null>(
    null
  );
  const [suggestionError, setSuggestionError] = useState<{
    message: string;
    code?: string;
  } | null>(null);
  const [isApplyingSuggestions, setIsApplyingSuggestions] = useState(false);

  // Device Photo Suggestion State
  const [showImageSuggestions, setShowImageSuggestions] = useState(false);
  const [isSuggestingImages, setIsSuggestingImages] = useState(false);
  const [suggestedImages, setSuggestedImages] = useState<EquipmentImageSuggestionCandidate[]>([]);
  const [imageSuggestionQuery, setImageSuggestionQuery] = useState('');
  const [imageSuggestionError, setImageSuggestionError] = useState<string | null>(null);
  const [applyingImageId, setApplyingImageId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setImageError(null);
      setShowUrlInput(false);
      setUrlDraft('');
      setIsUploadingImage(false);
      setIsSaving(false);
      setIsGeneratingSuggestion(false);
      setSuggestionBundle(null);
      setSuggestionError(null);
      setIsApplyingSuggestions(false);
      setShowImageSuggestions(false);
      setIsSuggestingImages(false);
      setSuggestedImages([]);
      setImageSuggestionQuery('');
      setImageSuggestionError(null);
      setApplyingImageId(null);
    }
  }, [isOpen, editingEquipment?.id]);

  const canSuggestEdits = Boolean(
    (newEquipment.name || '').trim() ||
      (newEquipment.smartNameAr || '').trim() ||
      (newEquipment.imageKeyword || '').trim() ||
      (newEquipment.notes || '').trim() ||
      (newEquipment.smartDescriptionAr || '').trim() ||
      (newEquipment.imageUrl || '').trim()
  );

  const handleRequestSmartSuggestion = async () => {
    if (isGeneratingSuggestion || isUploadingImage || isSaving || isApplyingSuggestions) return;
    if (!canSuggestEdits) {
      setSuggestionError({
        message: 'أدخل اسم الوسيلة أو أرفق صورة للجهاز أولاً لتوليد اقتراحات تعديل ذكية.',
      });
      return;
    }

    setSuggestionError(null);
    setIsGeneratingSuggestion(true);
    try {
      const imagePayload = await extractEquipmentImageBase64ForAi(newEquipment.imageUrl);
      const aiResult = await suggestEquipmentEdit({
        id: newEquipment.id || editingEquipment?.id,
        name: newEquipment.name,
        smartNameAr: newEquipment.smartNameAr,
        imageKeyword: newEquipment.imageKeyword,
        type: newEquipment.type,
        location: newEquipment.location,
        source: newEquipment.source,
        supplier: newEquipment.supplier,
        price: newEquipment.price,
        lastCalibration: newEquipment.lastCalibration,
        nextCalibration: newEquipment.nextCalibration,
        smartDescriptionAr: newEquipment.smartDescriptionAr,
        notes: newEquipment.notes,
        status: newEquipment.status,
        imageBase64: imagePayload?.base64,
        imageMimeType: imagePayload?.mimeType,
      });

      if (!aiResult) {
        setSuggestionError({
          message: 'لم تُرجع خدمة الذكاء الاصطناعي مقترحات صالحة حالياً. يمكنك استخدام الكتالوج المحلي.',
        });
        return;
      }

      let imageCandidates: EquipmentImageSuggestionCandidate[] = [];
      if (!(newEquipment.imageUrl || '').trim()) {
        try {
          const imgLookup = await suggestEquipmentImages({
            name: aiResult.name || newEquipment.name,
            smartNameAr: aiResult.smartNameAr || newEquipment.smartNameAr,
            imageKeyword: aiResult.imageKeyword || newEquipment.imageKeyword,
            smartDescriptionAr: aiResult.smartDescriptionAr || newEquipment.smartDescriptionAr,
            type: aiResult.suggestedType || newEquipment.type,
            useAiExpansion: false,
          });
          imageCandidates = imgLookup.candidates;
          if (imageCandidates.length > 0) {
            setSuggestedImages(imageCandidates);
          }
        } catch {
          // Keep text suggestions intact even if web photo search hits an error
        }
      }

      const bundle = buildSmartEditSuggestionBundle(
        newEquipment,
        {
          ...aiResult,
          suggestedImageUrl: imageCandidates[0]?.fullUrl,
          imageCandidates,
        },
        {
          source: 'ai',
          usedPhotoAnalysis: Boolean(imagePayload),
        }
      );
      setSuggestionBundle(bundle);
    } catch (err: unknown) {
      if (err instanceof AiServiceError) {
        setSuggestionError({ message: err.message, code: err.code });
      } else {
        const msg =
          err instanceof Error
            ? err.message
            : 'تعذر توليد الاقتراحات الذكية. يرجى المحاولة مرة أخرى.';
        setSuggestionError({ message: msg });
      }
    } finally {
      setIsGeneratingSuggestion(false);
    }
  };

  const handleGenerateCatalogSuggestion = async () => {
    if (!canSuggestEdits) {
      setSuggestionError({
        message: 'أدخل اسم الوسيلة أولاً للحصول على اقتراح من الكتالوج المحلي.',
      });
      return;
    }
    setSuggestionError(null);
    const studioCandidates = !(newEquipment.imageUrl || '').trim()
      ? await getLocalStudioEquipmentImageCandidates({
          name: newEquipment.name,
          smartNameAr: newEquipment.smartNameAr,
          imageKeyword: newEquipment.imageKeyword,
          smartDescriptionAr: newEquipment.smartDescriptionAr,
        })
      : [];
    if (studioCandidates.length > 0) {
      setSuggestedImages(studioCandidates);
    }
    const localRaw = buildLocalEquipmentFormSuggestion(newEquipment, studioCandidates);
    const bundle = buildSmartEditSuggestionBundle(newEquipment, localRaw, {
      source: 'catalog',
      usedPhotoAnalysis: false,
    });
    setSuggestionBundle(bundle);
  };

  const handleRequestDevicePhotoSuggestions = async (overrideQuery?: string) => {
    if (isSuggestingImages || isUploadingImage || isSaving) return;

    const cleanOverride = (overrideQuery ?? imageSuggestionQuery).trim();
    const effectiveQuery =
      cleanOverride ||
      (newEquipment.name || newEquipment.smartNameAr || newEquipment.imageKeyword || '').trim();

    setShowImageSuggestions(true);
    setImageSuggestionError(null);

    if (!effectiveQuery) {
      setImageSuggestionQuery('');
      setImageSuggestionError('أدخل اسم الجهاز أو العتاد في خانة البحث أعلاه لاقتراح صور مناسبة.');
      return;
    }

    if (!cleanOverride) {
      setImageSuggestionQuery(effectiveQuery);
    }

    setIsSuggestingImages(true);
    try {
      const result = await suggestEquipmentImages({
        name: effectiveQuery,
        smartNameAr: newEquipment.smartNameAr,
        imageKeyword:
          cleanOverride && cleanOverride !== (newEquipment.name || '').trim()
            ? cleanOverride
            : newEquipment.imageKeyword,
        smartDescriptionAr: newEquipment.smartDescriptionAr,
        type: newEquipment.type,
        useAiExpansion: true,
      });

      setSuggestedImages(result.candidates);
      if (result.candidates.length === 0) {
        setImageSuggestionError(
          'لم يتم العثور على صور مطابقة مباشرة. جرّب تعديل الكلمة المفتاحية باللغة الفرنسية أو الإنجليزية.'
        );
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'تعذر جلب اقتراحات الصور حالياً. يمكنك رفع صورة يدوياً.';
      setImageSuggestionError(msg);
    } finally {
      setIsSuggestingImages(false);
    }
  };

  const handleAdoptSuggestedImage = async (candidate: EquipmentImageSuggestionCandidate) => {
    if (applyingImageId || isUploadingImage || isSaving) return;
    setImageError(null);
    setApplyingImageId(candidate.id);
    setIsUploadingImage(true);
    try {
      const uploadedUrl = await resolveAndUploadSuggestedEquipmentImage(candidate, schoolId);
      setNewEquipment((prev) => ({
        ...prev,
        imageUrl: uploadedUrl,
      }));
      notifyGlobal(`تم اعتماد صورة «${candidate.title}» وتجهيزها للحفظ.`, 'success');
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'تعذر اعتماد الصورة المقترحة. جرّب صورة أخرى.';
      setImageError(msg);
      notifyGlobal(msg, 'error');
    } finally {
      setApplyingImageId(null);
      setIsUploadingImage(false);
    }
  };

  const handleSelectImageCandidateInBundle = (candidate: EquipmentImageSuggestionCandidate) => {
    setSuggestionBundle((prev) =>
      prev
        ? {
            ...prev,
            fields: prev.fields.map((f) =>
              f.key === 'imageUrl'
                ? {
                    ...f,
                    suggestedValue: candidate.fullUrl,
                    suggestedDisplay: candidate.title,
                    imageCandidate: candidate,
                    selected: true,
                  }
                : f
            ),
          }
        : null
    );
  };

  const handleToggleSuggestionField = (key: SmartEditFieldKey) => {
    setSuggestionBundle((prev) =>
      prev
        ? {
            ...prev,
            fields: prev.fields.map((f) =>
              f.key === key ? { ...f, selected: !f.selected } : f
            ),
          }
        : null
    );
  };

  const handleUpdateSuggestionValue = (key: SmartEditFieldKey, nextValue: string) => {
    setSuggestionBundle((prev) =>
      prev
        ? {
            ...prev,
            fields: prev.fields.map((f) =>
              f.key === key
                ? {
                    ...f,
                    suggestedValue: nextValue,
                    suggestedDisplay:
                      key === 'type' ? getEquipmentTypeLabel(nextValue) : nextValue,
                    selected: true,
                  }
                : f
            ),
          }
        : null
    );
  };

  const handleToggleAllSuggestions = (selected: boolean) => {
    setSuggestionBundle((prev) =>
      prev
        ? {
            ...prev,
            fields: prev.fields.map((f) => ({ ...f, selected })),
          }
        : null
    );
  };

  const resolveImageFieldForApply = async (
    field: SmartEditSuggestionField
  ): Promise<SmartEditSuggestionField> => {
    const candidate =
      field.imageCandidates?.find((c) => c.fullUrl === field.suggestedValue) ||
      field.imageCandidate || {
        id: 'suggested_photo',
        title: field.suggestedDisplay || 'صورة مقترحة للجهاز',
        thumbUrl: field.suggestedValue,
        fullUrl: field.suggestedValue,
        sourceName: 'Web' as const,
      };
    const uploadedUrl = await resolveAndUploadSuggestedEquipmentImage(candidate, schoolId);
    return { ...field, suggestedValue: uploadedUrl, selected: true };
  };

  const handleApplySingleSuggestion = async (field: SmartEditSuggestionField) => {
    if (isApplyingSuggestions || isUploadingImage || isSaving) return;
    setIsApplyingSuggestions(true);
    try {
      let resolvedField: SmartEditSuggestionField = { ...field, selected: true };
      if (field.key === 'imageUrl') {
        setIsUploadingImage(true);
        resolvedField = await resolveImageFieldForApply(field);
      } else if (field.key === 'type') {
        isTypeManuallyChosenRef.current = false;
      }

      setNewEquipment((prev) => applySmartEditSuggestions(prev, [resolvedField]));
      setSuggestionBundle((prev) => {
        if (!prev) return null;
        const remaining = prev.fields.filter((f) => f.key !== field.key);
        return remaining.length > 0 ? { ...prev, fields: remaining } : null;
      });
      notifyGlobal(`تم تطبيق اقتراح «${field.label}» على النموذج.`, 'success');
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : `تعذر تطبيق اقتراح «${field.label}».`;
      notifyGlobal(msg, 'error');
    } finally {
      setIsApplyingSuggestions(false);
      setIsUploadingImage(false);
    }
  };

  const handleApplySelectedSuggestions = async () => {
    if (!suggestionBundle || isApplyingSuggestions || isUploadingImage || isSaving) return;
    const selectedFields = suggestionBundle.fields.filter((f) => f.selected);
    if (selectedFields.length === 0) return;

    setIsApplyingSuggestions(true);
    try {
      const resolvedFields: SmartEditSuggestionField[] = [];
      for (const field of selectedFields) {
        if (field.key === 'imageUrl') {
          setIsUploadingImage(true);
          resolvedFields.push(await resolveImageFieldForApply(field));
        } else {
          resolvedFields.push(field);
        }
      }

      if (resolvedFields.some((f) => f.key === 'type')) {
        isTypeManuallyChosenRef.current = false;
      }
      setNewEquipment((prev) => applySmartEditSuggestions(prev, resolvedFields));
      setSuggestionBundle(null);
      notifyGlobal(
        `تم تطبيق ${resolvedFields.length} اقتراحات تعديل ذكية على حقول الاستمارة. راجعها واضغط حفظ.`,
        'success'
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'تعذر تطبيق بعض الاقتراحات الذكية. حاول مجدداً.';
      notifyGlobal(msg, 'error');
    } finally {
      setIsApplyingSuggestions(false);
      setIsUploadingImage(false);
    }
  };

  const handleSelectedImageFile = async (file?: File | null) => {
    if (!file) return;
    setImageError(null);
    setIsUploadingImage(true);
    try {
      const uploadedUrl = await uploadEquipmentImage(file, schoolId);
      setNewEquipment((prev) => ({
        ...prev,
        imageUrl: uploadedUrl,
      }));
      notifyGlobal('تم تحميل صورة الجهاز وتجهيزها للحفظ.', 'success');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'تعذر تحميل الصورة. يرجى المحاولة بصورة أخرى.';
      setImageError(msg);
      notifyGlobal(msg, 'error');
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (cameraInputRef.current) cameraInputRef.current.value = '';
    }
  };

  const handleApplyExternalUrl = () => {
    const clean = urlDraft.trim();
    if (!clean) {
      setImageError('يرجى إدخال رابط الصورة أولاً.');
      return;
    }
    if (!isSafeEquipmentImageUrl(clean)) {
      setImageError('الرابط غير صالح. يجب أن يبدأ بـ https:// أو http://.');
      return;
    }
    setImageError(null);
    setNewEquipment((prev) => ({ ...prev, imageUrl: clean }));
    setShowUrlInput(false);
    setUrlDraft('');
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUploadingImage || isSaving) return;
    setIsSaving(true);
    try {
      await onSubmit(e);
    } finally {
      setIsSaving(false);
    }
  };

  const totalQty = Number(newEquipment.totalQuantity) || 0;
  const availableQty = Number(newEquipment.availableQuantity) || 0;
  const brokenQty = Number(newEquipment.brokenQuantity) || 0;
  const hasQtyMismatch = availableQty + brokenQty > totalQty && totalQty > 0;
  const selectedSuggestionsCount =
    suggestionBundle?.fields.filter((f) => f.selected).length || 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="equip-modal-title"
          className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              if (!isUploadingImage && !isSaving) onClose();
            }}
            className="absolute inset-0 bg-black/50 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            className="relative bg-surface w-full max-w-4xl max-h-[92vh] rounded-2xl shadow-2xl overflow-hidden border border-outline/15 flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-4 flex justify-between items-center bg-surface-container-low border-b border-outline/10 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 bg-primary rounded-xl text-on-primary shrink-0">
                  {editingEquipment ? <Edit size={20} /> : <Plus size={20} />}
                </div>
                <div className="min-w-0">
                  <h2 id="equip-modal-title" className="text-lg font-black text-primary truncate">
                    {editingEquipment
                      ? t('equipment.modal_edit_title', 'تعديل بيانات الوسيلة')
                      : t('equipment.modal_add_title', 'إضافة وسيلة تعليمية جديدة')}
                  </h2>
                  <p className="text-on-surface/60 text-xs font-medium truncate">
                    {editingEquipment
                      ? 'تعديل جميع البيانات والمعلومات التقنية والجردية وصورة الجهاز أو العتاد'
                      : 'أدخل جميع بيانات الوسيلة التعليمية الجديدة وصورتها لإدراجها في سجل الجرد'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="إغلاق النافذة"
                disabled={isUploadingImage || isSaving}
                onClick={onClose}
                className="p-2 hover:bg-surface-container rounded-xl text-on-surface/60 hover:text-primary transition-colors cursor-pointer disabled:opacity-40 shrink-0"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form Body + Sticky Footer */}
            <form onSubmit={handleFormSubmit} className="flex flex-col flex-1 min-h-0">
              <div className="flex-1 overflow-y-auto custom-scrollbar p-5 sm:p-6 space-y-6">
                {/* Hidden File Inputs */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(ev) => void handleSelectedImageFile(ev.target.files?.[0])}
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(ev) => void handleSelectedImageFile(ev.target.files?.[0])}
                />

                {/* Smart Edit Suggestion Assistant */}
                <section
                  aria-label="اقتراح تعديل ذكي للوسيلة"
                  className="rounded-2xl border border-primary/20 bg-primary/[0.03] p-4 space-y-3.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="p-2 rounded-xl bg-primary/10 text-primary shrink-0 mt-0.5">
                        <Sparkles size={16} />
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <h3 className="text-xs font-black text-primary">
                          اقتراح تعديل ذكي للبيانات
                        </h3>
                        <p className="text-[11px] font-medium text-on-surface/65 leading-relaxed">
                          {newEquipment.imageUrl
                            ? 'يحلل اسم الجهاز وبياناته وصورته المرفقة لاقتراح التسمية العلمية والتصنيف والمواصفات ومكان الحفظ.'
                            : 'يحلل اسم الجهاز وبياناته الحالية لاقتراح تحسين التسمية العلمية والتصنيف والمواصفات ومكان الحفظ.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={
                          isGeneratingSuggestion ||
                          isUploadingImage ||
                          isSaving ||
                          !canSuggestEdits
                        }
                        onClick={() => void handleRequestSmartSuggestion()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                      >
                        {isGeneratingSuggestion ? (
                          <RefreshCw size={14} className="animate-spin" />
                        ) : (
                          <Sparkles size={14} />
                        )}
                        <span>
                          {isGeneratingSuggestion
                            ? 'جاري تحليل البيانات...'
                            : 'اقتراح تعديل ذكي'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={
                          isGeneratingSuggestion ||
                          isUploadingImage ||
                          isSaving ||
                          !canSuggestEdits
                        }
                        onClick={() => void handleGenerateCatalogSuggestion()}
                        title="توليد اقتراح سريع من الكتالوج والتصنيف المخبري بدون إنترنت"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface border border-outline/20 text-primary text-xs font-bold hover:bg-surface-container transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                      >
                        <BookOpen size={14} />
                        <span>اقتراح محلي سريع</span>
                      </button>
                    </div>
                  </div>

                  {suggestionError && (
                    <div className="rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/75 dark:bg-rose-950/30 p-3 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 text-xs font-bold text-rose-800 dark:text-rose-200 leading-relaxed">
                          <AlertTriangle size={15} className="shrink-0 mt-0.5" />
                          <span>{suggestionError.message}</span>
                        </div>
                        <button
                          type="button"
                          aria-label="إغلاق تنبيه الاقتراح الذكي"
                          onClick={() => setSuggestionError(null)}
                          className="p-1 text-rose-700 dark:text-rose-300 hover:opacity-75 cursor-pointer"
                        >
                          <X size={14} />
                        </button>
                      </div>
                      {suggestionError.code && suggestionError.code !== 'NETWORK_ERROR' && (
                        <UserAiKeyQuickPrompt
                          errorCode={suggestionError.code}
                          onKeyReady={() => setSuggestionError(null)}
                        />
                      )}
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => void handleGenerateCatalogSuggestion()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-outline/20 text-xs font-bold text-primary hover:bg-surface-container cursor-pointer"
                        >
                          <BookOpen size={13} />
                          <span>استخدام الاقتراح المحلي من الكتالوج بدلاً من ذلك</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {suggestionBundle && (
                    <div className="rounded-xl border border-outline/15 bg-surface p-3.5 sm:p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-outline/10">
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-black text-primary">
                              {suggestionBundle.source === 'ai'
                                ? suggestionBundle.usedPhotoAnalysis
                                  ? 'مقترحات الذكاء الاصطناعي (البيانات + الصورة)'
                                  : 'مقترحات الذكاء الاصطناعي'
                                : 'مقترحات الكتالوج المخبري المحلي'}
                            </span>
                            {suggestionBundle.fields.length > 0 && (
                              <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[10px] font-mono tabular-nums font-black">
                                {suggestionBundle.fields.length} حقول مقترحة
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] font-medium text-on-surface/70">
                            {suggestionBundle.summaryAr}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {suggestionBundle.fields.length > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleAllSuggestions(
                                  selectedSuggestionsCount < suggestionBundle.fields.length
                                )
                              }
                              className="text-[11px] font-bold text-primary hover:underline cursor-pointer"
                            >
                              {selectedSuggestionsCount < suggestionBundle.fields.length
                                ? 'تحديد الكل'
                                : 'إلغاء تحديد الكل'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setSuggestionBundle(null)}
                            className="p-1 rounded-lg text-on-surface/55 hover:text-primary hover:bg-surface-container cursor-pointer"
                            aria-label="إغلاق لوحة الاقتراحات"
                          >
                            <X size={15} />
                          </button>
                        </div>
                      </div>

                      {suggestionBundle.fields.length === 0 ? (
                        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 py-2">
                          <Check size={15} />
                          <span>جميع الحقول الحالية متوافقة ومكتملة ولا تحتاج إلى تعديل إضافي.</span>
                        </div>
                      ) : (
                        <>
                          <div className="space-y-2.5 max-h-64 overflow-y-auto custom-scrollbar pe-1">
                            {suggestionBundle.fields.map((field) => (
                              <div
                                key={field.key}
                                className={cn(
                                  'rounded-xl border p-3 space-y-2 transition-colors',
                                  field.selected
                                    ? 'border-primary/30 bg-primary/[0.02]'
                                    : 'border-outline/15 bg-surface-container-low/40 opacity-75'
                                )}
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <label className="flex items-center gap-2 cursor-pointer min-w-0">
                                    <input
                                      type="checkbox"
                                      checked={field.selected}
                                      onChange={() => handleToggleSuggestionField(field.key)}
                                      className="w-4 h-4 rounded border-outline/30 text-primary focus:ring-primary/30 cursor-pointer"
                                    />
                                    <span className="text-xs font-black text-primary">
                                      {field.label}
                                    </span>
                                    <span
                                      className={cn(
                                        'px-1.5 py-0.5 rounded text-[10px] font-bold',
                                        field.changeType === 'add'
                                          ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                                          : 'bg-amber-500/12 text-amber-800 dark:text-amber-300'
                                      )}
                                    >
                                      {field.changeType === 'add' ? 'إكمال حقل' : 'تحسين'}
                                    </span>
                                  </label>

                                  <button
                                    type="button"
                                    disabled={isApplyingSuggestions}
                                    onClick={() => void handleApplySingleSuggestion(field)}
                                    className="px-2.5 py-1 rounded-lg bg-primary/10 text-primary text-[11px] font-bold hover:bg-primary hover:text-on-primary transition-colors cursor-pointer disabled:opacity-50"
                                  >
                                    تطبيق هذا الحقل
                                  </button>
                                </div>

                                {field.key === 'imageUrl' ? (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
                                    <div className="rounded-lg bg-surface-container-low px-3 py-2 border border-outline/10 flex flex-col justify-center">
                                      <span className="block font-bold text-on-surface/50 mb-1.5">
                                        الصورة الحالية
                                      </span>
                                      <div className="flex items-center gap-2 text-on-surface/55">
                                        <div className="w-16 h-12 rounded-lg border border-dashed border-outline/25 bg-surface flex items-center justify-center shrink-0">
                                          <ImageIcon size={16} />
                                        </div>
                                        <span className="font-semibold">{field.currentDisplay}</span>
                                      </div>
                                    </div>

                                    <div className="rounded-lg bg-surface px-3 py-2 border border-primary/20 space-y-2">
                                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                                        <span className="font-bold text-primary/75">
                                          صورة الجهاز المقترحة
                                        </span>
                                        <div className="flex flex-wrap items-center gap-1">
                                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                                            {field.imageCandidate?.studioStyleLabel ||
                                              STUDIO_ISOLATED_LABEL}
                                          </span>
                                          {field.imageCandidate?.sourceName && (
                                            <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-bold">
                                              {field.imageCandidate.sourceName}
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-2.5">
                                        <div className="w-24 aspect-4/3 rounded-lg border border-outline/15 bg-[#dfe3e8] dark:bg-slate-900 overflow-hidden shrink-0">
                                          <img
                                            src={
                                              field.imageCandidate?.thumbUrl ||
                                              field.suggestedValue
                                            }
                                            alt={field.suggestedDisplay}
                                            referrerPolicy="no-referrer"
                                            className="w-full h-full object-contain"
                                          />
                                        </div>
                                        <div className="min-w-0 flex-1 space-y-1">
                                          <p className="font-bold text-primary line-clamp-2">
                                            {field.suggestedDisplay}
                                          </p>
                                          {field.imageCandidates && field.imageCandidates.length > 1 && (
                                            <div className="flex flex-wrap items-center gap-1 pt-0.5">
                                              {field.imageCandidates.slice(0, 4).map((cand) => {
                                                const isPicked =
                                                  cand.fullUrl === field.suggestedValue;
                                                return (
                                                  <button
                                                    key={cand.id}
                                                    type="button"
                                                    onClick={() =>
                                                      handleSelectImageCandidateInBundle(cand)
                                                    }
                                                    title={`${cand.title} — ${
                                                      cand.studioStyleLabel || STUDIO_ISOLATED_LABEL
                                                    }`}
                                                    className={cn(
                                                      'w-10 aspect-4/3 rounded-md overflow-hidden border bg-[#dfe3e8] dark:bg-slate-900 transition-all cursor-pointer',
                                                      isPicked
                                                        ? 'border-primary ring-2 ring-primary/30 scale-105'
                                                        : 'border-outline/20 opacity-80 hover:opacity-100'
                                                    )}
                                                  >
                                                    <img
                                                      src={cand.thumbUrl}
                                                      alt={cand.title}
                                                      referrerPolicy="no-referrer"
                                                      className="w-full h-full object-contain"
                                                    />
                                                  </button>
                                                );
                                              })}
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                                    <div className="rounded-lg bg-surface-container-low px-2.5 py-1.5 border border-outline/10">
                                      <span className="block font-bold text-on-surface/50 mb-0.5">
                                        القيمة الحالية
                                      </span>
                                      <span className="font-semibold text-on-surface/75 break-words">
                                        {field.currentDisplay}
                                      </span>
                                    </div>

                                    <div className="rounded-lg bg-surface px-2.5 py-1.5 border border-primary/20">
                                      <span className="block font-bold text-primary/75 mb-0.5">
                                        المقترح الذكي (قابل للتعديل)
                                      </span>
                                      {field.key === 'type' ? (
                                        <select
                                          aria-label={`اقتراح ${field.label}`}
                                          value={field.suggestedValue}
                                          onChange={(ev) =>
                                            handleUpdateSuggestionValue(
                                              field.key,
                                              ev.target.value
                                            )
                                          }
                                          className="w-full bg-surface-container-low border border-outline/15 rounded-lg px-2 py-1 text-xs font-bold text-primary outline-none"
                                        >
                                          {EQUIPMENT_TYPE_OPTIONS.map((opt) => (
                                            <option key={opt.value} value={opt.value}>
                                              {opt.label}
                                            </option>
                                          ))}
                                        </select>
                                      ) : field.key === 'smartDescriptionAr' ||
                                        field.key === 'notes' ? (
                                        <textarea
                                          rows={2}
                                          aria-label={`اقتراح ${field.label}`}
                                          value={field.suggestedValue}
                                          onChange={(ev) =>
                                            handleUpdateSuggestionValue(
                                              field.key,
                                              ev.target.value
                                            )
                                          }
                                          className="w-full bg-surface-container-low border border-outline/15 rounded-lg px-2 py-1 text-xs font-medium text-on-surface outline-none resize-none"
                                        />
                                      ) : (
                                        <input
                                          type="text"
                                          dir={field.key === 'imageKeyword' ? 'ltr' : undefined}
                                          aria-label={`اقتراح ${field.label}`}
                                          value={field.suggestedValue}
                                          onChange={(ev) =>
                                            handleUpdateSuggestionValue(
                                              field.key,
                                              ev.target.value
                                            )
                                          }
                                          className={cn(
                                            'w-full bg-surface-container-low border border-outline/15 rounded-lg px-2 py-1 text-xs font-bold text-primary outline-none',
                                            field.key === 'imageKeyword' && 'font-mono text-start'
                                          )}
                                        />
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>

                          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-outline/10">
                            <button
                              type="button"
                              disabled={isApplyingSuggestions}
                              onClick={() => setSuggestionBundle(null)}
                              className="px-3.5 py-2 rounded-xl bg-surface-container-low text-on-surface/75 text-xs font-bold hover:bg-surface-container transition-colors cursor-pointer disabled:opacity-50"
                            >
                              تجاهل
                            </button>
                            <button
                              type="button"
                              disabled={selectedSuggestionsCount === 0 || isApplyingSuggestions}
                              onClick={() => void handleApplySelectedSuggestions()}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-black hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {isApplyingSuggestions ? (
                                <RefreshCw size={14} className="animate-spin" />
                              ) : (
                                <Check size={14} />
                              )}
                              <span>
                                {isApplyingSuggestions
                                  ? 'جاري التطبيق...'
                                  : `تطبيق المحدد (${selectedSuggestionsCount}) على النموذج`}
                              </span>
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </section>

                {/* Photo Section */}
                <section aria-label="صورة الجهاز أو العتاد" className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-black text-primary">
                      صورة الجهاز أو العتاد المخبري
                    </h3>
                    {newEquipment.imageUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setNewEquipment((prev) => ({ ...prev, imageUrl: '' }));
                          setImageError(null);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-bold text-error hover:underline cursor-pointer"
                      >
                        <Trash2 size={13} />
                        <span>إزالة الصورة</span>
                      </button>
                    )}
                  </div>

                  <div
                    onDragOver={(ev) => {
                      ev.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(ev) => {
                      ev.preventDefault();
                      setIsDragging(false);
                      const file = ev.dataTransfer.files?.[0];
                      if (file) void handleSelectedImageFile(file);
                    }}
                    className={cn(
                      'rounded-2xl border border-dashed p-4 flex flex-col sm:flex-row items-center gap-4 transition-colors',
                      isDragging
                        ? 'border-primary bg-primary/5'
                        : 'border-outline/25 bg-surface-container-low/50'
                    )}
                  >
                    {/* Preview Box */}
                    <div className="w-32 aspect-4/3 sm:w-36 rounded-xl border border-outline/15 bg-[#dfe3e8] dark:bg-slate-900 shrink-0 overflow-hidden relative flex items-center justify-center">
                      {isUploadingImage ? (
                        <div className="flex flex-col items-center gap-1.5 text-primary">
                          <RefreshCw size={20} className="animate-spin" />
                          <span className="text-[11px] font-bold">جاري التجهيز...</span>
                        </div>
                      ) : newEquipment.imageUrl ? (
                        <EquipmentImage
                          src={newEquipment.imageUrl}
                          alt={newEquipment.name || 'صورة الجهاز'}
                          className="w-full h-full bg-[#dfe3e8] dark:bg-slate-900"
                          imgClassName="object-contain"
                          onClick={
                            onPreviewImage
                              ? (resolved) =>
                                  onPreviewImage(
                                    resolved,
                                    newEquipment.name || 'صورة الجهاز'
                                  )
                              : undefined
                          }
                          fallback={<Package size={28} className="text-on-surface/30" />}
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-1 text-on-surface/35 text-center px-2">
                          <ImageIcon size={24} />
                          <span className="text-[11px] font-bold">بدون صورة</span>
                        </div>
                      )}
                    </div>

                    {/* Upload Controls */}
                    <div className="flex-1 w-full space-y-2.5 text-center sm:text-start">
                      <p className="text-xs font-bold text-on-surface/75">
                        أرفق صورة واضحة للجهاز أو العتاد (اسحب الصورة هنا أو اختر من جهازك)
                      </p>
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <button
                          type="button"
                          disabled={isUploadingImage}
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                        >
                          <Upload size={14} />
                          <span>{newEquipment.imageUrl ? 'تغيير الصورة' : 'رفع صورة'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={isUploadingImage}
                          onClick={() => cameraInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface border border-outline/20 text-primary text-xs font-bold hover:bg-surface-container transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                        >
                          <Camera size={14} />
                          <span>التقاط بالكاميرا</span>
                        </button>
                        <button
                          type="button"
                          disabled={isUploadingImage || isSuggestingImages}
                          onClick={() => void handleRequestDevicePhotoSuggestions()}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary/10 text-primary border border-primary/20 text-xs font-bold hover:bg-primary hover:text-on-primary transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                        >
                          {isSuggestingImages ? (
                            <RefreshCw size={14} className="animate-spin" />
                          ) : (
                            <Sparkles size={14} />
                          )}
                          <span>
                            {isSuggestingImages
                              ? 'جاري البحث والعزل استوديو...'
                              : 'اقتراح صورة للجهاز'}
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={isUploadingImage}
                          onClick={() => setShowUrlInput((prev) => !prev)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface border border-outline/20 text-on-surface/80 hover:text-primary text-xs font-bold hover:bg-surface-container transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                        >
                          <Link2 size={14} />
                          <span>إضافة عبر رابط</span>
                        </button>
                      </div>

                      {showUrlInput && (
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                          <input
                            type="url"
                            dir="ltr"
                            value={urlDraft}
                            onChange={(ev) => setUrlDraft(ev.target.value)}
                            placeholder="https://example.com/device-photo.jpg"
                            className="flex-1 bg-surface border border-outline/20 rounded-xl px-3 py-2 text-xs font-mono focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-start"
                          />
                          <button
                            type="button"
                            onClick={handleApplyExternalUrl}
                            className="px-4 py-2 rounded-xl bg-primary/10 text-primary border border-primary/20 text-xs font-bold hover:bg-primary hover:text-on-primary transition-colors cursor-pointer whitespace-nowrap"
                          >
                            اعتماد الرابط
                          </button>
                        </div>
                      )}

                      {imageError && (
                        <p className="text-xs font-bold text-error">{imageError}</p>
                      )}
                    </div>
                  </div>

                  {showImageSuggestions && (
                    <div className="rounded-2xl border border-primary/20 bg-surface p-3.5 sm:p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <Sparkles size={15} className="text-primary shrink-0" />
                            <h4 className="text-xs font-black text-primary">
                              الصور المقترحة للجهاز أو العتاد المخبري
                            </h4>
                            <span className="px-2 py-0.5 rounded bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                              {STUDIO_ISOLATED_LABEL}
                            </span>
                          </div>
                          <p className="text-[11px] font-medium text-on-surface/65">
                            تُعزل جميع الصور المقترحة تلقائياً بنمط «{STUDIO_ISOLATED_LABEL}» وبخلفية استوديو موحدة 4:3.
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label="إغلاق اقتراحات الصور"
                          onClick={() => setShowImageSuggestions(false)}
                          className="p-1 rounded-lg text-on-surface/55 hover:text-primary hover:bg-surface-container cursor-pointer shrink-0"
                        >
                          <X size={15} />
                        </button>
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <div className="relative flex-1">
                          <Search
                            size={14}
                            className="absolute start-3 top-1/2 -translate-y-1/2 text-on-surface/45 pointer-events-none"
                          />
                          <input
                            type="text"
                            value={imageSuggestionQuery}
                            onChange={(ev) => setImageSuggestionQuery(ev.target.value)}
                            onKeyDown={(ev) => {
                              if (ev.key === 'Enter') {
                                ev.preventDefault();
                                void handleRequestDevicePhotoSuggestions(imageSuggestionQuery);
                              }
                            }}
                            placeholder="اكتب اسم الجهاز بالعربية أو الفرنسية/الإنجليزية (مثال: مجهر ضوئي، oscilloscope...)"
                            className="w-full bg-surface-container-low border border-outline/15 rounded-xl ps-9 pe-3 py-2 text-xs font-bold text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          disabled={isSuggestingImages}
                          onClick={() =>
                            void handleRequestDevicePhotoSuggestions(imageSuggestionQuery)
                          }
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                        >
                          {isSuggestingImages ? (
                            <RefreshCw size={13} className="animate-spin" />
                          ) : (
                            <Search size={13} />
                          )}
                          <span>بحث واقتراح</span>
                        </button>
                      </div>

                      {imageSuggestionError && (
                        <p className="text-xs font-bold text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-2">
                          {imageSuggestionError}
                        </p>
                      )}

                      {isSuggestingImages ? (
                        <div className="space-y-2">
                          <p className="text-[11px] font-bold text-primary/80">
                            جاري البحث وعزل الصور بنمط «{STUDIO_ISOLATED_LABEL}»...
                          </p>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            {[0, 1, 2, 3].map((slot) => (
                              <div
                                key={slot}
                                className="rounded-xl border border-outline/10 bg-surface-container-low/70 p-2 space-y-2 animate-pulse"
                              >
                                <div className="aspect-4/3 rounded-lg bg-[#dfe3e8]/70 dark:bg-slate-900/70" />
                                <div className="h-3 rounded bg-surface-container w-3/4" />
                                <div className="h-7 rounded-lg bg-surface-container" />
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : suggestedImages.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          {suggestedImages.map((cand) => {
                            const isBusy = applyingImageId === cand.id;
                            return (
                              <div
                                key={cand.id}
                                className="rounded-xl border border-outline/15 bg-surface-container-low/40 hover:border-primary/40 transition-colors p-2 flex flex-col justify-between gap-2"
                              >
                                <div className="space-y-1.5">
                                  <div className="relative aspect-4/3 rounded-lg bg-[#dfe3e8] dark:bg-slate-900 overflow-hidden border border-outline/10">
                                    <img
                                      src={cand.thumbUrl}
                                      alt={cand.title}
                                      referrerPolicy="no-referrer"
                                      className="w-full h-full object-contain"
                                    />
                                    <span className="absolute top-1.5 start-1.5 px-1.5 py-0.5 rounded bg-surface/90 backdrop-blur-xs text-[9px] font-black text-primary border border-outline/10">
                                      {cand.sourceName}
                                    </span>
                                    {onPreviewImage && (
                                      <button
                                        type="button"
                                        onClick={() => onPreviewImage(cand.fullUrl, cand.title)}
                                        title="معاينة الصورة بحجم أكبر"
                                        className="absolute bottom-1.5 end-1.5 p-1.5 rounded-lg bg-surface/90 text-primary hover:bg-primary hover:text-on-primary shadow-xs transition-colors cursor-pointer"
                                      >
                                        <Eye size={12} />
                                      </button>
                                    )}
                                  </div>
                                  <div className="space-y-1">
                                    <span className="inline-block px-1.5 py-0.5 rounded bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-[9px] font-bold">
                                      {cand.studioStyleLabel || STUDIO_ISOLATED_LABEL}
                                    </span>
                                    <p
                                      className="text-[11px] font-bold text-on-surface/85 line-clamp-2 leading-snug"
                                      title={cand.title}
                                    >
                                      {cand.title}
                                    </p>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  disabled={Boolean(applyingImageId) || isUploadingImage}
                                  onClick={() => void handleAdoptSuggestedImage(cand)}
                                  className="w-full inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-on-primary text-[11px] font-black transition-colors cursor-pointer disabled:opacity-50"
                                >
                                  {isBusy ? (
                                    <RefreshCw size={12} className="animate-spin" />
                                  ) : (
                                    <Check size={12} />
                                  )}
                                  <span>{isBusy ? 'جاري التجهيز...' : 'اعتماد الصورة'}</span>
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      ) : null}
                    </div>
                  )}
                </section>

                {/* Section 1: Core Identification */}
                <section aria-label="البيانات الأساسية والتعريفية" className="pt-4 border-t border-outline/10 space-y-3">
                  <h3 className="text-xs font-black text-primary">
                    1. البيانات الأساسية والتعريفية
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-on-surface/75">
                        تعيين الشيء / اسم الوسيلة *
                      </label>
                      <input
                        required
                        className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        placeholder="مثال: مجهر ضوئي، بيشر 250مل..."
                        value={newEquipment.name || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (!editingEquipment && !isTypeManuallyChosenRef.current) {
                            const autoType = classifyEquipmentType({ name: val });
                            setNewEquipment((prev) => ({
                              ...prev,
                              name: val,
                              type: autoType,
                              typeManuallySet: false,
                            }));
                          } else {
                            setNewEquipment((prev) => ({ ...prev, name: val }));
                          }
                        }}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label className="block text-xs font-bold text-on-surface/75">
                          {t('equipment.field_type', 'الصنف / التصنيف')}
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            isTypeManuallyChosenRef.current = false;
                            const autoType = classifyEquipmentType({
                              name: newEquipment.name,
                              smartNameAr: newEquipment.smartNameAr,
                              smartDescriptionAr: newEquipment.smartDescriptionAr,
                              imageKeyword: newEquipment.imageKeyword,
                              forceReclassify: true,
                            });
                            setNewEquipment((prev) => ({
                              ...prev,
                              type: autoType,
                              typeManuallySet: false,
                            }));
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline cursor-pointer"
                        >
                          <Wand2 size={12} />
                          <span>تصنيف تلقائي</span>
                        </button>
                      </div>
                      <select
                        aria-label="الصنف / التصنيف"
                        className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        value={newEquipment.type || 'other'}
                        onChange={(e) => {
                          isTypeManuallyChosenRef.current = true;
                          setNewEquipment((prev) => ({
                            ...prev,
                            type: e.target.value as Equipment['type'],
                            typeManuallySet: true,
                          }));
                        }}
                      >
                        {EQUIPMENT_TYPE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-on-surface/75">
                        التسمية المعتمدة (عربي)
                      </label>
                      <input
                        className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        placeholder="التسمية المعتمدة بالعربية في السجل الشامل"
                        value={newEquipment.smartNameAr || ''}
                        onChange={(e) =>
                          setNewEquipment((prev) => ({
                            ...prev,
                            smartNameAr: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-on-surface/75">
                        التسمية بالفرنسية (DÉSIGNATION FR)
                      </label>
                      <input
                        dir="ltr"
                        className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold uppercase focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start"
                        placeholder="ex: MICROSCOPE OPTIQUE BINOCULAIRE"
                        value={newEquipment.designationFr || ''}
                        onChange={(e) =>
                          setNewEquipment((prev) => ({
                            ...prev,
                            designationFr: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-on-surface/75">
                        الكلمة المفتاحية للبحث عن الصور (FR / EN)
                      </label>
                      <input
                        dir="ltr"
                        className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start"
                        placeholder="ex: microscope binoculaire"
                        value={newEquipment.imageKeyword || ''}
                        onChange={(e) =>
                          setNewEquipment((prev) => ({
                            ...prev,
                            imageKeyword: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-on-surface/75">
                        رقم التسجيل / رقم الجرد
                      </label>
                      <input
                        dir="ltr"
                        className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start"
                        placeholder="رقم القيد في سجل الجرد العام"
                        value={newEquipment.serialNumber || ''}
                        onChange={(e) =>
                          setNewEquipment((prev) => ({
                            ...prev,
                            serialNumber: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-on-surface/75">
                        {t('equipment.field_status', 'الحالة التشغيلية')}
                      </label>
                      <select
                        aria-label="الحالة التشغيلية"
                        className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        value={newEquipment.status || 'functional'}
                        onChange={(e) =>
                          setNewEquipment((prev) => ({
                            ...prev,
                            status: e.target.value as Equipment['status'],
                          }))
                        }
                      >
                        {EQUIPMENT_STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </section>

                {/* Section 2: Quantities */}
                <section aria-label="الكميات والجاهزية" className="pt-4 border-t border-outline/10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-black text-primary">2. الكميات والجاهزية</h3>
                    <button
                      type="button"
                      onClick={() =>
                        setNewEquipment((prev) => ({
                          ...prev,
                          availableQuantity: Math.max(
                            0,
                            (Number(prev.totalQuantity) || 0) -
                              (Number(prev.brokenQuantity) || 0)
                          ),
                        }))
                      }
                      className="text-[11px] font-bold text-primary hover:underline cursor-pointer"
                    >
                      حساب المتوفر تلقائياً (الإجمالي − التالف)
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-on-surface/75">
                        {t('equipment.field_quantity', 'إجمالي الكمية')} *
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono tabular-nums font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        value={totalQty}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value) || 0);
                          setNewEquipment((prev) => {
                            const prevTotal = Number(prev.totalQuantity) || 0;
                            const prevBroken = Number(prev.brokenQuantity) || 0;
                            const prevAvail = Number(prev.availableQuantity) || 0;
                            const wasAutoSynced =
                              prevAvail === Math.max(0, prevTotal - prevBroken);
                            return {
                              ...prev,
                              totalQuantity: val,
                              availableQuantity: wasAutoSynced
                                ? Math.max(0, val - prevBroken)
                                : prevAvail,
                            };
                          });
                        }}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-on-surface/75">
                        الكمية المتوفرة (الصالحة)
                      </label>
                      <input
                        type="number"
                        min="0"
                        className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono tabular-nums font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        value={availableQty}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value) || 0);
                          setNewEquipment((prev) => ({
                            ...prev,
                            availableQuantity: val,
                          }));
                        }}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-on-surface/75">
                        الكمية التالفة
                      </label>
                      <input
                        type="number"
                        min="0"
                        className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono tabular-nums font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        value={brokenQty}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value) || 0);
                          setNewEquipment((prev) => {
                            const prevTotal = Number(prev.totalQuantity) || 0;
                            const prevBroken = Number(prev.brokenQuantity) || 0;
                            const prevAvail = Number(prev.availableQuantity) || 0;
                            const wasAutoSynced =
                              prevAvail === Math.max(0, prevTotal - prevBroken);
                            return {
                              ...prev,
                              brokenQuantity: val,
                              availableQuantity: wasAutoSynced
                                ? Math.max(0, prevTotal - val)
                                : prevAvail,
                            };
                          });
                        }}
                      />
                    </div>
                  </div>

                  {hasQtyMismatch && (
                    <p className="text-xs font-bold text-amber-700 dark:text-amber-300">
                      تنبيه: مجموع المتوفر ({availableQty}) والتالف ({brokenQty}) يتجاوز إجمالي الكمية ({totalQty}).
                    </p>
                  )}
                </section>

                {/* Section 3: Official Registry & Procurement */}
                <section aria-label="بيانات الجرد الرسمي والتمويل" className="pt-4 border-t border-outline/10 space-y-3">
                  <h3 className="text-xs font-black text-primary">
                    3. بيانات الجرد الرسمي، التمويل والموقع
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-on-surface/75">
                        تاريخ التكفل بالتسجيل
                      </label>
                      <input
                        dir="ltr"
                        className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start"
                        placeholder="DD/MM/YYYY"
                        value={newEquipment.registrationDate || ''}
                        onChange={(e) =>
                          setNewEquipment((prev) => ({
                            ...prev,
                            registrationDate: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-on-surface/75">
                        الجرد التأسيسي
                      </label>
                      <input
                        dir="ltr"
                        className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start"
                        placeholder="مرجع أو سنة الجرد التأسيسي"
                        value={newEquipment.foundationalInventory || ''}
                        onChange={(e) =>
                          setNewEquipment((prev) => ({
                            ...prev,
                            foundationalInventory: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-on-surface/75">
                        مصدره (جهة التمويل)
                      </label>
                      <input
                        className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        placeholder="ميزانية المؤسسة، وزارة التربية، هبة..."
                        value={newEquipment.source || ''}
                        onChange={(e) =>
                          setNewEquipment((prev) => ({
                            ...prev,
                            source: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-on-surface/75">
                        الممون / المورد
                      </label>
                      <input
                        className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        placeholder="اسم الشركة الممونة أو المتعامل"
                        value={newEquipment.supplier || ''}
                        onChange={(e) =>
                          setNewEquipment((prev) => ({
                            ...prev,
                            supplier: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-on-surface/75">
                        قيمته / سعر الوحدة (دج)
                      </label>
                      <input
                        dir="ltr"
                        className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start"
                        placeholder="45000.00 دج"
                        value={newEquipment.price || ''}
                        onChange={(e) =>
                          setNewEquipment((prev) => ({
                            ...prev,
                            price: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-on-surface/75">
                        التعيين / مكان التواجد
                      </label>
                      <input
                        className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        placeholder="مخبر العلوم الطبيعية، الخزانة 02..."
                        value={newEquipment.location || ''}
                        onChange={(e) =>
                          setNewEquipment((prev) => ({
                            ...prev,
                            location: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-on-surface/75">
                        {t('inventory_cards.col_decennial', 'المراجعة العشرية')}
                      </label>
                      <input
                        className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        placeholder="بيانات أو سنة المراجعة العشرية"
                        value={newEquipment.decennialReview || ''}
                        onChange={(e) =>
                          setNewEquipment((prev) => ({
                            ...prev,
                            decennialReview: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-on-surface/75">
                        خروجه (تاريخ أو سند الإسقاط)
                      </label>
                      <input
                        className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        placeholder="اتركه فارغاً إذا كان الصنف نشطاً"
                        value={newEquipment.exitDate || ''}
                        onChange={(e) =>
                          setNewEquipment((prev) => ({
                            ...prev,
                            exitDate: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                </section>

                {/* Section 4: Calibration, Specs & Notes */}
                <section aria-label="المعايرة والمواصفات التقنية" className="pt-4 border-t border-outline/10 space-y-3">
                  <h3 className="text-xs font-black text-primary">
                    4. الصيانة، المعايرة والمواصفات التقنية
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-on-surface/75">
                        تاريخ آخر معايرة / صيانة
                      </label>
                      <input
                        dir="ltr"
                        className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start"
                        placeholder="DD/MM/YYYY"
                        value={newEquipment.lastCalibration || ''}
                        onChange={(e) =>
                          setNewEquipment((prev) => ({
                            ...prev,
                            lastCalibration: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-on-surface/75">
                        تاريخ المعايرة القادمة
                      </label>
                      <input
                        dir="ltr"
                        className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start"
                        placeholder="DD/MM/YYYY"
                        value={newEquipment.nextCalibration || ''}
                        onChange={(e) =>
                          setNewEquipment((prev) => ({
                            ...prev,
                            nextCalibration: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="md:col-span-2 space-y-1.5">
                      <label className="block text-xs font-bold text-on-surface/75">
                        الوصف التقني والمواصفات العلمية
                      </label>
                      <textarea
                        rows={2}
                        className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none"
                        placeholder="الخصائص التقنية، الدقة، الملحقات أو إرشادات الاستعمال..."
                        value={newEquipment.smartDescriptionAr || ''}
                        onChange={(e) =>
                          setNewEquipment((prev) => ({
                            ...prev,
                            smartDescriptionAr: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="md:col-span-2 space-y-1.5">
                      <label className="block text-xs font-bold text-on-surface/75">
                        {t('equipment.field_notes', 'ملاحظات إضافية')}
                      </label>
                      <textarea
                        rows={3}
                        className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none"
                        placeholder="أي ملاحظات إدارية أو تقنية إضافية..."
                        value={newEquipment.notes || ''}
                        onChange={(e) =>
                          setNewEquipment((prev) => ({
                            ...prev,
                            notes: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                </section>
              </div>

              {/* Sticky Footer */}
              <div className="px-6 py-4 bg-surface-container-low border-t border-outline/10 flex items-center justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  disabled={isUploadingImage || isSaving}
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl bg-surface border border-outline/15 text-on-surface/75 text-xs font-bold hover:bg-surface-container transition-colors cursor-pointer disabled:opacity-40"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isUploadingImage || isSaving}
                  className="px-6 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-black hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center gap-2"
                >
                  {isSaving && <RefreshCw size={14} className="animate-spin" />}
                  <span>
                    {editingEquipment ? t('common.save', 'حفظ التعديلات') : 'تأكيد إضافة الوسيلة'}
                  </span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
