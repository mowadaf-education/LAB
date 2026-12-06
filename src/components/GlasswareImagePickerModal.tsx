import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookmarkPlus,
  Check,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  Link2,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import {
  GLASSWARE_CATEGORIES,
  GlasswareCatalogTemplate,
  GlasswareCategoryId,
  GlasswareImageKey,
  isValidGlasswareImageKey,
  mergeGlasswareStudioGallery,
  resolveImageForGlasswareKey,
} from '../data/glasswareCatalog';
import {
  GlasswareImageIntelligenceResult,
  WebGlasswareImageCandidate,
  fetchWebGlasswareImageAsDataUrl,
  getGlasswareImageIntelligence,
  searchWebGlasswareImages,
} from '../services/geminiService';
import {
  GlasswareStudioLibraryItem,
  deleteCustomStudioImage,
  saveCustomStudioImage,
} from '../lib/api/glasswareStudioImages';
import { AiServiceError } from '../utils/aiEndpointUtils';
import { inferCategoryAndImageKey } from '../utils/glasswareModelsUtils';
import {
  normalizeImageToStudioStyle,
  prepareImageForAIUpload,
} from '../utils/studioImageProcessor';
import UserAiKeyQuickPrompt from './UserAiKeyQuickPrompt';
import { cn } from '../lib/utils';

export interface GlasswareImageEditTarget {
  mode: 'stock' | 'catalog' | 'form' | 'library';
  id?: string;
  nameAr: string;
  designationFr: string;
  type: string;
  category?: GlasswareCategoryId;
  location?: string;
  notes?: string;
  currentImageKey?: GlasswareImageKey;
  currentImageUrl?: string;
  initialSection?: 'studio' | 'web';
}

export interface GlasswareImageEditSavePayload {
  nameAr: string;
  designationFr: string;
  type: string;
  category?: GlasswareCategoryId;
  location?: string;
  notes?: string;
  imageKey: GlasswareImageKey;
  imageUrl?: string;
}

interface GlasswareImagePickerModalProps {
  isOpen: boolean;
  target: GlasswareImageEditTarget | null;
  fullCatalog: readonly GlasswareCatalogTemplate[];
  customStudioImages?: readonly GlasswareStudioLibraryItem[];
  isSaving?: boolean;
  onClose: () => void;
  onSave: (payload: GlasswareImageEditSavePayload) => Promise<void> | void;
  onAddStudioImage?: (item: GlasswareStudioLibraryItem) => void;
  onDeleteStudioImage?: (id: string) => Promise<void> | void;
}

const WEB_SEARCH_QUICK_CHIPS = [
  'حوجلة ثلاثية الأعناق',
  'مكثف غراهام الحلزوني',
  'أنبوب تيل لنقطة الانصهار',
  'قمع فصل زجاجي',
  'سحاحة معايرة',
  'جهاز سوكسليه للاستخلاص',
  'مكثف أليهن الكروي',
];

export default function GlasswareImagePickerModal({
  isOpen,
  target,
  fullCatalog,
  customStudioImages = [],
  isSaving = false,
  onClose,
  onSave,
  onAddStudioImage,
  onDeleteStudioImage,
}: GlasswareImagePickerModalProps) {
  const [nameAr, setNameAr] = useState('');
  const [designationFr, setDesignationFr] = useState('');
  const [typeLabel, setTypeLabel] = useState('');
  const [category, setCategory] = useState<GlasswareCategoryId>('heating_mixing');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');

  const [selectedImageKey, setSelectedImageKey] = useState<GlasswareImageKey>('beaker');
  const [selectedCustomStudioKey, setSelectedCustomStudioKey] = useState<string | null>(null);
  const [imageSourceMode, setImageSourceMode] = useState<'gallery' | 'custom_upload'>('gallery');
  const [customStudioUrl, setCustomStudioUrl] = useState<string>('');
  const [uploadedBase64, setUploadedBase64] = useState<string>('');
  const [uploadedMimeType, setUploadedMimeType] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');

  const [activeLibraryTab, setActiveLibraryTab] = useState<'studio' | 'web'>('studio');
  const [gallerySearch, setGallerySearch] = useState('');
  const [galleryCategory, setGalleryCategory] = useState<GlasswareCategoryId | 'all' | 'custom_only'>('all');

  const [isSmartLoading, setIsSmartLoading] = useState(false);
  const [aiRecommendation, setAiRecommendation] = useState<GlasswareImageIntelligenceResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | undefined>(undefined);
  const [isDragging, setIsDragging] = useState(false);

  // Web Image Search State
  const [webSearchQuery, setWebSearchQuery] = useState('');
  const [directImageUrl, setDirectImageUrl] = useState('');
  const [isWebSearching, setIsWebSearching] = useState(false);
  const [webResults, setWebResults] = useState<WebGlasswareImageCandidate[]>([]);
  const [webSearchedQueries, setWebSearchedQueries] = useState<string[]>([]);
  const [webSourcesUsed, setWebSourcesUsed] = useState<string[]>([]);
  const [webHasSearched, setWebHasSearched] = useState(false);
  const [convertingWebId, setConvertingWebId] = useState<string | null>(null);
  const [isSavingToLibrary, setIsSavingToLibrary] = useState(false);
  const [deletingStudioId, setDeletingStudioId] = useState<string | null>(null);

  // Staged web/custom photo ready to add to Approved Studio Library
  const [stagedWebPhoto, setStagedWebPhoto] = useState<{
    studioDataUrl: string;
    originalThumbUrl?: string;
    labelAr: string;
    labelFr: string;
    category: GlasswareCategoryId;
    sourceUrl?: string;
    sourcePageUrl?: string;
    sourceName?: string;
    license?: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const isLibraryOnlyMode = target?.mode === 'library';

  const mergedGallery = useMemo(
    () => mergeGlasswareStudioGallery(customStudioImages),
    [customStudioImages]
  );

  useEffect(() => {
    if (!isOpen || !target) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setErrorCode(undefined);
    setAiRecommendation(null);
    setGallerySearch('');
    setGalleryCategory('all');
    setUploadedBase64('');
    setStagedWebPhoto(null);
    setDirectImageUrl('');
    setWebResults([]);
    setWebSearchedQueries([]);
    setWebSourcesUsed([]);
    setWebHasSearched(false);

    setNameAr(target.nameAr || '');
    setDesignationFr(target.designationFr || '');
    setTypeLabel(target.type || '');
    setLocation(target.location || '');
    setNotes(target.notes || '');
    setWebSearchQuery(target.nameAr || target.designationFr || '');
    setActiveLibraryTab(target.initialSection || (target.mode === 'library' ? 'web' : 'studio'));

    const inferred = inferCategoryAndImageKey(
      `${target.nameAr || ''} ${target.designationFr || ''} ${target.type || ''}`
    );
    setCategory(target.category || inferred.category);

    const initialKey: GlasswareImageKey =
      target.currentImageKey && isValidGlasswareImageKey(target.currentImageKey)
        ? target.currentImageKey
        : inferred.imageKey;
    setSelectedImageKey(initialKey);

    if (target.currentImageUrl && target.currentImageUrl.trim()) {
      const matchedCustom = customStudioImages.find((c) => c.image === target.currentImageUrl);
      if (matchedCustom) {
        setSelectedCustomStudioKey(matchedCustom.key);
        setCustomStudioUrl(matchedCustom.image);
        setImageSourceMode('gallery');
      } else {
        setSelectedCustomStudioKey(null);
        setCustomStudioUrl(target.currentImageUrl);
        setImageSourceMode('custom_upload');
      }
    } else {
      setSelectedCustomStudioKey(null);
      setCustomStudioUrl('');
      setImageSourceMode('gallery');
    }
  }, [isOpen, target]);

  const activePreviewUrl = useMemo(() => {
    if (customStudioUrl.trim()) {
      return customStudioUrl;
    }
    return resolveImageForGlasswareKey(selectedImageKey, customStudioImages);
  }, [customStudioUrl, selectedImageKey, customStudioImages]);

  const activeGalleryItem = useMemo(() => {
    if (selectedCustomStudioKey) {
      return mergedGallery.find((g) => g.key === selectedCustomStudioKey);
    }
    return mergedGallery.find((g) => g.key === selectedImageKey);
  }, [mergedGallery, selectedCustomStudioKey, selectedImageKey]);

  const filteredGallery = useMemo(() => {
    const q = gallerySearch.trim().toLowerCase();
    return mergedGallery.filter((opt) => {
      const matchCat =
        galleryCategory === 'all'
          ? true
          : galleryCategory === 'custom_only'
          ? Boolean(opt.isCustomStudio)
          : opt.category === galleryCategory;
      const matchQuery =
        !q ||
        opt.labelAr.toLowerCase().includes(q) ||
        opt.labelFr.toLowerCase().includes(q) ||
        opt.key.toLowerCase().includes(q) ||
        (opt.sourceName || '').toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [mergedGallery, gallerySearch, galleryCategory]);

  const handleProcessUpload = async (source: File | string) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const prepared = await prepareImageForAIUpload(source, 768);
      setUploadedBase64(prepared.base64);
      setUploadedMimeType(prepared.mimeType);
      const studioUrl = await normalizeImageToStudioStyle(prepared.previewDataUrl, 640, 480);
      setCustomStudioUrl(studioUrl);
      setSelectedCustomStudioKey(null);
      setImageSourceMode('custom_upload');
    } catch (err: any) {
      setErrorMsg(err?.message || 'تعذر قراءة الصورة أو تجهيزها.');
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of Array.from(items)) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          void handleProcessUpload(file);
          break;
        }
      }
    }
  };

  const handleResetAutomaticMatch = () => {
    const inferred = inferCategoryAndImageKey(`${nameAr} ${designationFr} ${typeLabel}`);
    const catalogHit = fullCatalog.find((tpl) => tpl.imageKey === inferred.imageKey);
    const chosenKey = catalogHit?.imageKey || inferred.imageKey;
    setSelectedImageKey(chosenKey);
    setSelectedCustomStudioKey(null);
    setCustomStudioUrl('');
    setImageSourceMode('gallery');
    setAiRecommendation(null);
  };

  const handleSmartImageUpdate = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setErrorCode(undefined);
    setIsSmartLoading(true);
    try {
      const result = await getGlasswareImageIntelligence({
        nameAr,
        designationFr,
        type: typeLabel,
        notes,
        currentImageKey: selectedImageKey,
        imageBase64: uploadedBase64 || undefined,
        mimeType: uploadedMimeType,
      });

      if (!result) {
        setErrorMsg('تعذر الحصول على اقتراح الصورة من الذكاء الاصطناعي حالياً.');
        return;
      }

      const safeKey: GlasswareImageKey =
        result.imageKey && isValidGlasswareImageKey(result.imageKey)
          ? result.imageKey
          : inferCategoryAndImageKey(`${nameAr} ${designationFr} ${typeLabel}`).imageKey;

      setSelectedImageKey(safeKey);
      setSelectedCustomStudioKey(null);
      setCustomStudioUrl('');
      setImageSourceMode('gallery');
      setAiRecommendation({ ...result, imageKey: safeKey });
    } catch (err: any) {
      if (err instanceof AiServiceError) {
        setErrorCode(err.code);
        setErrorMsg(err.message);
      } else {
        setErrorMsg(err?.message || 'حدث خطأ أثناء تشغيل التحديث الذكي للصورة.');
      }
    } finally {
      setIsSmartLoading(false);
    }
  };

  const handleApplyAiMetadata = () => {
    if (!aiRecommendation) return;
    if (aiRecommendation.recommendedNameAr?.trim()) {
      setNameAr(aiRecommendation.recommendedNameAr.trim());
    }
    if (aiRecommendation.recommendedDesignationFr?.trim()) {
      setDesignationFr(aiRecommendation.recommendedDesignationFr.trim());
    }
    if (aiRecommendation.recommendedType?.trim()) {
      setTypeLabel(aiRecommendation.recommendedType.trim());
    }
    if (aiRecommendation.recommendedLocation?.trim() && target?.mode !== 'form') {
      setLocation(aiRecommendation.recommendedLocation.trim());
    }
  };

  const handleRunWebSearch = async (overrideQuery?: string) => {
    const cleanQ = (overrideQuery ?? webSearchQuery).trim();
    if (!cleanQ && !designationFr.trim()) {
      setErrorMsg('يرجى كتابة اسم الأداة الزجاجية للبحث عن صور حقيقية على الويب.');
      return;
    }
    setErrorMsg(null);
    setSuccessMsg(null);
    setErrorCode(undefined);
    setIsWebSearching(true);
    setStagedWebPhoto(null);
    if (overrideQuery !== undefined) {
      setWebSearchQuery(overrideQuery);
    }
    try {
      const resp = await searchWebGlasswareImages({
        query: cleanQ,
        designationFr: cleanQ === (nameAr || '').trim() ? designationFr : undefined,
        useAiExpansion: true,
      });
      setWebResults(resp.results);
      setWebSearchedQueries(resp.searchedQueries);
      setWebSourcesUsed(resp.sourcesUsed);
      setWebHasSearched(true);
      if (resp.aiSuggestedLabelAr && !nameAr.trim()) {
        setNameAr(resp.aiSuggestedLabelAr);
      }
      if (resp.aiSuggestedLabelFr && !designationFr.trim()) {
        setDesignationFr(resp.aiSuggestedLabelFr);
      }
    } catch (err: any) {
      if (err instanceof AiServiceError) {
        setErrorCode(err.code);
      }
      setErrorMsg(err?.message || 'تعذر إتمام البحث عن الصور على الويب.');
    } finally {
      setIsWebSearching(false);
    }
  };

  const handleStageCandidateAsStudio = async (candidate: WebGlasswareImageCandidate) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setConvertingWebId(candidate.id);
    try {
      const fetched = await fetchWebGlasswareImageAsDataUrl(candidate.fullUrl);
      const prepared = await prepareImageForAIUpload(fetched.dataUrl, 768);
      const studioDataUrl = await normalizeImageToStudioStyle(prepared.previewDataUrl, 640, 480);

      const defaultAr = nameAr.trim() || webSearchQuery.trim() || candidate.title;
      const defaultFr = designationFr.trim() || candidate.title;
      const inferred = inferCategoryAndImageKey(`${defaultAr} ${defaultFr}`);

      setStagedWebPhoto({
        studioDataUrl,
        originalThumbUrl: candidate.thumbUrl,
        labelAr: defaultAr,
        labelFr: defaultFr,
        category: target?.category || inferred.category,
        sourceUrl: candidate.fullUrl,
        sourcePageUrl: candidate.sourcePageUrl,
        sourceName: candidate.sourceName,
        license: candidate.license,
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'تعذر جلب الصورة أو تحويلها إلى نمط الاستوديو.');
    } finally {
      setConvertingWebId(null);
    }
  };

  const handleImportDirectUrl = async () => {
    const cleanUrl = directImageUrl.trim();
    if (!cleanUrl) {
      setErrorMsg('يرجى لصق رابط صورة مباشر يبدأ بـ https://');
      return;
    }
    setErrorMsg(null);
    setSuccessMsg(null);
    setConvertingWebId('direct_url');
    try {
      const fetched = await fetchWebGlasswareImageAsDataUrl(cleanUrl);
      const prepared = await prepareImageForAIUpload(fetched.dataUrl, 768);
      const studioDataUrl = await normalizeImageToStudioStyle(prepared.previewDataUrl, 640, 480);

      const defaultAr = nameAr.trim() || webSearchQuery.trim() || 'صورة مخبرية مستوردة';
      const defaultFr = designationFr.trim() || '';
      const inferred = inferCategoryAndImageKey(`${defaultAr} ${defaultFr}`);

      setStagedWebPhoto({
        studioDataUrl,
        originalThumbUrl: fetched.dataUrl,
        labelAr: defaultAr,
        labelFr: defaultFr,
        category: target?.category || inferred.category,
        sourceUrl: cleanUrl,
        sourceName: 'Web',
      });
      setDirectImageUrl('');
    } catch (err: any) {
      setErrorMsg(err?.message || 'تعذر استيراد الصورة من الرابط المباشر.');
    } finally {
      setConvertingWebId(null);
    }
  };

  const handleConfirmSaveStagedToLibrary = async (alsoUseForTarget: boolean) => {
    if (!stagedWebPhoto) return;
    if (!stagedWebPhoto.labelAr.trim()) {
      setErrorMsg('يرجى إدخال اسم عربي للصورة قبل إضافتها إلى مكتبة الاستوديو المعتمدة.');
      return;
    }
    setErrorMsg(null);
    setIsSavingToLibrary(true);
    try {
      const saved = await saveCustomStudioImage({
        labelAr: stagedWebPhoto.labelAr.trim(),
        labelFr: stagedWebPhoto.labelFr.trim(),
        category: stagedWebPhoto.category,
        image: stagedWebPhoto.studioDataUrl,
        sourceUrl: stagedWebPhoto.sourceUrl,
        sourcePageUrl: stagedWebPhoto.sourcePageUrl,
        sourceName: stagedWebPhoto.sourceName,
        license: stagedWebPhoto.license,
      });

      onAddStudioImage?.(saved);

      if (alsoUseForTarget && !isLibraryOnlyMode) {
        setSelectedCustomStudioKey(saved.key);
        setCustomStudioUrl(saved.image);
        setImageSourceMode('gallery');
        const inferred = inferCategoryAndImageKey(`${saved.labelAr} ${saved.labelFr}`);
        setSelectedImageKey(inferred.imageKey);
      }

      setStagedWebPhoto(null);
      setActiveLibraryTab('studio');
      setGalleryCategory('all');
      setSuccessMsg(`تمت إضافة "${saved.labelAr}" إلى مكتبة صور الاستوديو المعتمدة بنجاح.`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'تعذر حفظ الصورة في مكتبة الاستوديو المعتمدة.');
    } finally {
      setIsSavingToLibrary(false);
    }
  };

  const handleSaveCurrentUploadToLibrary = async () => {
    if (!customStudioUrl.trim()) return;
    const cleanLabel = nameAr.trim() || 'صورة مخبرية مضافة';
    setErrorMsg(null);
    setIsSavingToLibrary(true);
    try {
      const saved = await saveCustomStudioImage({
        labelAr: cleanLabel,
        labelFr: designationFr.trim(),
        category,
        image: customStudioUrl,
        sourceName: 'مرفوعة محلياً',
      });
      onAddStudioImage?.(saved);
      setSelectedCustomStudioKey(saved.key);
      setCustomStudioUrl(saved.image);
      setImageSourceMode('gallery');
      setSuccessMsg(`تمت إضافة "${saved.labelAr}" إلى مكتبة صور الاستوديو المعتمدة.`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'تعذر حفظ الصورة في مكتبة الاستوديو المعتمدة.');
    } finally {
      setIsSavingToLibrary(false);
    }
  };

  const handleDeleteExpandedImage = async (e: React.MouseEvent, id: string, key: string) => {
    e.stopPropagation();
    setDeletingStudioId(id);
    setErrorMsg(null);
    try {
      if (onDeleteStudioImage) {
        await onDeleteStudioImage(id);
      } else {
        await deleteCustomStudioImage(id);
      }
      if (selectedCustomStudioKey === key) {
        setSelectedCustomStudioKey(null);
        setCustomStudioUrl('');
        setImageSourceMode('gallery');
      }
      setSuccessMsg('تمت إزالة الصورة المضافة من مكتبة الاستوديو.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'تعذر حذف الصورة من المكتبة.');
    } finally {
      setDeletingStudioId(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLibraryOnlyMode) {
      onClose();
      return;
    }
    if (!nameAr.trim()) {
      setErrorMsg('يرجى إدخال التسمية بالعربية قبل الحفظ.');
      return;
    }
    setErrorMsg(null);
    await onSave({
      nameAr: nameAr.trim(),
      designationFr: designationFr.trim(),
      type: typeLabel.trim() || nameAr.trim(),
      category,
      location: location.trim() || undefined,
      notes: notes.trim() || undefined,
      imageKey: selectedImageKey,
      imageUrl: customStudioUrl.trim() ? customStudioUrl : '',
    });
  };

  if (!isOpen || !target) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="glassware-image-picker-title"
      dir="rtl"
      onPaste={handlePaste}
      className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
    >
      <div className="bg-surface border border-outline/15 rounded-3xl w-full max-w-5xl max-h-[92vh] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-outline/10 bg-surface-container-low/60 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              {isLibraryOnlyMode ? <Globe size={20} /> : <ImageIcon size={20} />}
            </div>
            <div className="min-w-0">
              <h3
                id="glassware-image-picker-title"
                className="text-lg font-black text-primary truncate"
              >
                {isLibraryOnlyMode
                  ? 'مكتبة صور الاستوديو المعتمدة والبحث على الويب'
                  : target.mode === 'catalog'
                  ? 'تعديل النموذج واختيار الصورة المناسبة'
                  : 'تعديل المعلومات واختيار الصورة المناسبة للزجاجية'}
              </h3>
              <p className="text-xs font-medium text-secondary/75 truncate">
                {isLibraryOnlyMode
                  ? `ابحث عن صور حقيقية للأدوات الزجاجية على الويب وحوّلها بنمط الاستوديو الموحد لتوسعة المكتبة (${mergedGallery.length} صورة)`
                  : `اختر من مكتبة الاستوديو (${mergedGallery.length} صورة) أو ابحث عن صور حقيقية على الويب وأضفها للمكتبة`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة اختيار الصورة"
            className="p-2 rounded-xl text-secondary hover:text-primary hover:bg-surface-container transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          <UserAiKeyQuickPrompt
            errorCode={errorCode}
            onKeyReady={() => {
              setErrorMsg(null);
              setErrorCode(undefined);
            }}
          />

          {errorMsg && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 flex items-start gap-2.5 text-xs font-bold text-rose-800 dark:text-rose-200"
            >
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span className="leading-relaxed">{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 flex items-center justify-between gap-2.5 text-xs font-bold text-emerald-900 dark:text-emerald-200"
            >
              <div className="flex items-center gap-2">
                <Check size={16} className="shrink-0" />
                <span>{successMsg}</span>
              </div>
              <button
                type="button"
                onClick={() => setSuccessMsg(null)}
                className="opacity-70 hover:opacity-100"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* Top Split: Preview + Editable Info (Shown when editing stock/catalog/form item) */}
          {!isLibraryOnlyMode && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* Left / Visual Preview & Upload */}
              <div className="lg:col-span-5 flex flex-col gap-3">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file && file.type.startsWith('image/')) {
                      void handleProcessUpload(file);
                    }
                  }}
                  className={cn(
                    'relative aspect-[4/3] rounded-2xl overflow-hidden border transition-colors bg-[#dfe3e8] dark:bg-slate-900 flex items-center justify-center',
                    isDragging ? 'border-primary ring-2 ring-primary/30' : 'border-outline/15'
                  )}
                >
                  <img
                    src={activePreviewUrl}
                    alt={nameAr || 'معاينة الصورة'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute bottom-2.5 start-2.5 end-2.5 flex items-center justify-between gap-2 bg-black/70 text-white px-3 py-1.5 rounded-xl text-[11px] font-bold">
                    <span className="truncate">
                      {imageSourceMode === 'custom_upload'
                        ? 'صورة مخصصة (معزولة استوديو)'
                        : activeGalleryItem?.labelAr || selectedImageKey}
                    </span>
                    <span className="font-mono text-[10px] opacity-80 shrink-0" dir="ltr">
                      {imageSourceMode === 'custom_upload'
                        ? 'custom'
                        : selectedCustomStudioKey
                        ? 'studio+'
                        : selectedImageKey}
                    </span>
                  </div>
                </div>

                {/* Action buttons under preview */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleProcessUpload(file);
                    e.target.value = '';
                  }}
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSmartImageUpdate}
                    disabled={isSmartLoading || isSaving}
                    className="flex-1 bg-primary text-on-primary hover:bg-primary/90 px-4 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    {isSmartLoading ? (
                      <RefreshCw size={15} className="animate-spin" />
                    ) : (
                      <Sparkles size={15} />
                    )}
                    <span>{isSmartLoading ? 'جاري مطابقة الصورة...' : 'التحديث الذكي للصورة'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-2.5 rounded-xl border border-outline/20 bg-surface hover:bg-surface-container-low text-primary text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Upload size={14} />
                    <span>رفع صورة</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetAutomaticMatch}
                    title="استعادة التطابق التلقائي حسب التسمية"
                    className="px-3 py-2.5 rounded-xl border border-outline/20 bg-surface hover:bg-surface-container-low text-secondary hover:text-primary text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <RotateCcw size={14} />
                    <span>تلقائي</span>
                  </button>
                </div>

                {imageSourceMode === 'custom_upload' && customStudioUrl.trim() && (
                  <button
                    type="button"
                    onClick={handleSaveCurrentUploadToLibrary}
                    disabled={isSavingToLibrary}
                    className="w-full px-3.5 py-2 rounded-xl border border-emerald-300/60 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-600 hover:text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    <BookmarkPlus size={14} />
                    <span>
                      {isSavingToLibrary
                        ? 'جاري الحفظ بالمكتبة...'
                        : 'حفظ هذه الصورة أيضاً في مكتبة الاستوديو المعتمدة'}
                    </span>
                  </button>
                )}
              </div>

              {/* Right / Editable Fields & AI Recommendation */}
              <div className="lg:col-span-7 flex flex-col justify-between gap-3.5">
                <div className="space-y-3 bg-surface-container-low/50 border border-outline/10 rounded-2xl p-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-secondary">التسمية بالعربية *</label>
                      <input
                        type="text"
                        required
                        value={nameAr}
                        onChange={(e) => setNameAr(e.target.value)}
                        className="w-full bg-surface border border-outline/15 rounded-xl px-3.5 py-2 text-sm font-bold text-primary"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-secondary">التسمية بالفرنسية</label>
                      <input
                        type="text"
                        dir="ltr"
                        value={designationFr}
                        onChange={(e) => setDesignationFr(e.target.value)}
                        className="w-full bg-surface border border-outline/15 rounded-xl px-3.5 py-2 text-sm font-mono text-left text-primary"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-secondary">الصنف</label>
                      <input
                        type="text"
                        value={typeLabel}
                        onChange={(e) => setTypeLabel(e.target.value)}
                        className="w-full bg-surface border border-outline/15 rounded-xl px-3.5 py-2 text-xs font-bold text-primary"
                      />
                    </div>
                    {target.mode === 'catalog' ? (
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-secondary">الفئة</label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value as GlasswareCategoryId)}
                          className="w-full bg-surface border border-outline/15 rounded-xl px-3.5 py-2 text-xs font-bold text-primary"
                        >
                          {GLASSWARE_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-secondary">مكان الحفظ</label>
                        <input
                          type="text"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          className="w-full bg-surface border border-outline/15 rounded-xl px-3.5 py-2 text-xs font-bold text-primary"
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-secondary">
                      {target.mode === 'catalog' ? 'تعليمات العناية والسلامة' : 'ملاحظات التخزين والعناية'}
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full bg-surface border border-outline/15 rounded-xl px-3.5 py-2 text-xs font-medium text-primary leading-relaxed"
                    />
                  </div>
                </div>

                {aiRecommendation && (
                  <div className="rounded-2xl border border-primary/25 bg-primary/[0.06] p-3.5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-black text-primary">
                        <Wand2 size={15} />
                        <span>
                          اقتراح التحديث الذكي للصورة:{' '}
                          {mergedGallery.find((g) => g.key === aiRecommendation.imageKey)?.labelAr ||
                            aiRecommendation.imageKey}
                        </span>
                      </div>
                      {(aiRecommendation.recommendedNameAr ||
                        aiRecommendation.recommendedDesignationFr ||
                        aiRecommendation.recommendedType) && (
                        <button
                          type="button"
                          onClick={handleApplyAiMetadata}
                          className="px-3 py-1.5 rounded-lg bg-primary text-on-primary text-[11px] font-bold hover:bg-primary/90 whitespace-nowrap shrink-0"
                        >
                          تطبيق التسمية العلمية المقترحة أيضاً
                        </button>
                      )}
                    </div>
                    <p className="text-xs font-medium text-primary/90 leading-relaxed">
                      {aiRecommendation.reasonAr}
                    </p>
                    {aiRecommendation.recommendedDesignationFr && (
                      <p className="text-[11px] font-mono text-secondary/80 text-left" dir="ltr">
                        {aiRecommendation.recommendedNameAr} · {aiRecommendation.recommendedDesignationFr}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Library vs Real Web Image Search Section */}
          <div className={cn('space-y-3.5', !isLibraryOnlyMode && 'pt-3 border-t border-outline/10')}>
            {/* Mode Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex p-1 rounded-2xl bg-surface-container-low border border-outline/15">
                <button
                  type="button"
                  onClick={() => setActiveLibraryTab('studio')}
                  className={cn(
                    'px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition-all whitespace-nowrap shrink-0',
                    activeLibraryTab === 'studio'
                      ? 'bg-primary text-on-primary shadow-xs'
                      : 'text-secondary hover:text-primary'
                  )}
                >
                  <ImageIcon size={14} />
                  <span>
                    مكتبة صور الاستوديو المعتمدة ({mergedGallery.length})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveLibraryTab('web')}
                  className={cn(
                    'px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition-all whitespace-nowrap shrink-0',
                    activeLibraryTab === 'web'
                      ? 'bg-primary text-on-primary shadow-xs'
                      : 'text-secondary hover:text-primary'
                  )}
                >
                  <Globe size={14} />
                  <span>البحث عن صور حقيقية على الويب</span>
                </button>
              </div>

              {customStudioImages.length > 0 && (
                <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                  {customStudioImages.length} صورة مضافة للمكتبة من الويب والاستوديو
                </span>
              )}
            </div>

            {activeLibraryTab === 'studio' ? (
              <div className="space-y-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <h4 className="text-sm font-black text-primary">
                      معرض صور الاستوديو المعتمدة ({filteredGallery.length} من أصل {mergedGallery.length})
                    </h4>
                    <p className="text-[11px] font-medium text-secondary/75">
                      {isLibraryOnlyMode
                        ? 'تصفح الصور المعتمدة والصور المضافة من الويب، أو انتقل لتبويب «البحث عن صور حقيقية على الويب» لتوسعة المكتبة'
                        : 'انقر على أي صورة لاختيارها وتطبيقها فوراً، أو أضف صوراً جديدة من الويب لتوسعة المكتبة'}
                    </p>
                  </div>
                  <div className="relative w-full md:w-72">
                    <Search
                      size={15}
                      className="absolute start-3 top-1/2 -translate-y-1/2 text-secondary/50 pointer-events-none"
                    />
                    <input
                      type="text"
                      value={gallerySearch}
                      onChange={(e) => setGallerySearch(e.target.value)}
                      placeholder="ابحث بالاسم العربي أو الفرنسي..."
                      className="w-full bg-surface border border-outline/15 rounded-xl ps-9 pe-8 py-2 text-xs font-medium text-primary"
                    />
                    {gallerySearch && (
                      <button
                        type="button"
                        onClick={() => setGallerySearch('')}
                        aria-label="مسح بحث الصور"
                        className="absolute end-2.5 top-1/2 -translate-y-1/2 text-secondary/60 hover:text-primary"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Category filter tabs */}
                <div className="flex flex-wrap gap-1.5">
                  {GLASSWARE_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setGalleryCategory(cat.id)}
                      className={cn(
                        'px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap shrink-0',
                        galleryCategory === cat.id
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-low text-secondary hover:text-primary'
                      )}
                    >
                      {cat.label}
                    </button>
                  ))}
                  {customStudioImages.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setGalleryCategory('custom_only')}
                      className={cn(
                        'px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 tabular-nums',
                        galleryCategory === 'custom_only'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60'
                      )}
                    >
                      المضافة للمكتبة ({customStudioImages.length})
                    </button>
                  )}
                </div>

                {/* Studio Gallery Grid */}
                <div
                  className={cn(
                    'grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5 overflow-y-auto p-1',
                    isLibraryOnlyMode ? 'max-h-[28rem]' : 'max-h-72'
                  )}
                >
                  {filteredGallery.map((opt) => {
                    const isSelected = !isLibraryOnlyMode && (
                      opt.isCustomStudio
                        ? selectedCustomStudioKey === opt.key && imageSourceMode === 'gallery'
                        : imageSourceMode === 'gallery' && !selectedCustomStudioKey && selectedImageKey === opt.key
                    );
                    return (
                      <div
                        key={opt.key}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          if (opt.isCustomStudio) {
                            setSelectedCustomStudioKey(opt.key);
                            setCustomStudioUrl(opt.image);
                            setImageSourceMode('gallery');
                            const inferred = inferCategoryAndImageKey(`${opt.labelAr} ${opt.labelFr}`);
                            setSelectedImageKey(inferred.imageKey);
                          } else {
                            setSelectedCustomStudioKey(null);
                            setCustomStudioUrl('');
                            setSelectedImageKey(opt.key as GlasswareImageKey);
                            setImageSourceMode('gallery');
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            (e.currentTarget as HTMLDivElement).click();
                          }
                        }}
                        className={cn(
                          'group relative rounded-xl border p-2 text-right transition-all flex flex-col gap-1.5 bg-surface hover:border-primary/60 cursor-pointer',
                          isSelected
                            ? 'border-primary ring-2 ring-primary/30 bg-primary/[0.04]'
                            : 'border-outline/15'
                        )}
                      >
                        <div className="relative aspect-[4/3] w-full rounded-lg overflow-hidden bg-[#dfe3e8] dark:bg-slate-900">
                          <img
                            src={opt.image}
                            alt={opt.labelAr}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                          />
                          {opt.isCustomStudio && (
                            <span className="absolute top-1.5 start-1.5 px-1.5 py-0.5 rounded-md bg-emerald-600/90 text-white text-[9px] font-black shadow-xs">
                              مضافة
                            </span>
                          )}
                          {isSelected && (
                            <span className="absolute top-1.5 end-1.5 w-5 h-5 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-sm">
                              <Check size={12} />
                            </span>
                          )}
                          {opt.isCustomStudio && opt.id && (
                            <button
                              type="button"
                              onClick={(e) => handleDeleteExpandedImage(e, opt.id!, opt.key)}
                              disabled={deletingStudioId === opt.id}
                              aria-label={`حذف ${opt.labelAr} من المكتبة`}
                              title="حذف من المكتبة"
                              className="absolute bottom-1.5 end-1.5 p-1 rounded-md bg-black/65 text-white hover:bg-rose-600 transition-colors opacity-85 group-hover:opacity-100"
                            >
                              {deletingStudioId === opt.id ? (
                                <RefreshCw size={11} className="animate-spin" />
                              ) : (
                                <Trash2 size={11} />
                              )}
                            </button>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-black text-primary truncate">{opt.labelAr}</p>
                          <p className="text-[10px] font-mono text-secondary/70 truncate text-left" dir="ltr">
                            {opt.labelFr || opt.sourceName || 'Studio'}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* REAL WEB IMAGE SEARCH & STUDIO CONVERSION */
              <div className="space-y-4">
                {/* Search Bar & Quick Chips */}
                <div className="bg-surface-container-low/50 border border-outline/10 rounded-2xl p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1">
                      <Search
                        size={15}
                        className="absolute start-3.5 top-1/2 -translate-y-1/2 text-secondary/50 pointer-events-none"
                      />
                      <input
                        type="text"
                        value={webSearchQuery}
                        onChange={(e) => setWebSearchQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            void handleRunWebSearch();
                          }
                        }}
                        placeholder="اكتب اسم الأداة بالعربية أو الفرنسية أو الإنجليزية (مثال: أنبوب تيل، مكثف غراهام، Thiele tube...)"
                        className="w-full bg-surface border border-outline/15 rounded-xl ps-10 pe-4 py-2.5 text-xs sm:text-sm font-bold text-primary"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleRunWebSearch()}
                      disabled={isWebSearching}
                      className="px-5 py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary/90 text-xs font-black flex items-center justify-center gap-2 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
                    >
                      {isWebSearching ? (
                        <RefreshCw size={15} className="animate-spin" />
                      ) : (
                        <Globe size={15} />
                      )}
                      <span>{isWebSearching ? 'جاري البحث على الويب...' : 'بحث عن صور حقيقية'}</span>
                    </button>
                  </div>

                  {/* Quick scientific query chips */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold text-secondary/75 ms-1">أمثلة سريعة:</span>
                    {WEB_SEARCH_QUICK_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => void handleRunWebSearch(chip)}
                        disabled={isWebSearching}
                        className="px-2.5 py-1 rounded-lg bg-surface border border-outline/15 text-[11px] font-bold text-secondary hover:text-primary hover:border-primary/40 transition-colors whitespace-nowrap shrink-0"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>

                  {/* Direct Image URL Import */}
                  <div className="pt-2 border-t border-outline/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <div className="relative flex-1">
                      <Link2
                        size={14}
                        className="absolute start-3 top-1/2 -translate-y-1/2 text-secondary/50 pointer-events-none"
                      />
                      <input
                        type="url"
                        dir="ltr"
                        value={directImageUrl}
                        onChange={(e) => setDirectImageUrl(e.target.value)}
                        placeholder="أو الصق رابط صورة مباشر (https://.../image.jpg)"
                        className="w-full bg-surface border border-outline/15 rounded-xl ps-9 pe-3 py-2 text-xs font-mono text-left text-primary"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleImportDirectUrl}
                      disabled={convertingWebId === 'direct_url' || !directImageUrl.trim()}
                      className="px-4 py-2 rounded-xl border border-outline/20 bg-surface hover:bg-surface-container-low text-primary text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50"
                    >
                      {convertingWebId === 'direct_url' ? (
                        <RefreshCw size={13} className="animate-spin" />
                      ) : (
                        <BookmarkPlus size={13} />
                      )}
                      <span>جلب وتحويل من الرابط</span>
                    </button>
                  </div>
                </div>

                {/* Staged Studio Conversion Confirmation Panel */}
                {stagedWebPhoto && (
                  <div className="rounded-2xl border-2 border-emerald-400/50 dark:border-emerald-700/60 bg-emerald-50/50 dark:bg-emerald-950/25 p-4 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-emerald-900 dark:text-emerald-200">
                        <Sparkles size={16} />
                        <span>معاينة الصورة المحوّلة بنمط الاستوديو المعتمد (4:3)</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStagedWebPhoto(null)}
                        className="p-1.5 rounded-lg text-secondary hover:text-primary hover:bg-surface"
                        aria-label="إلغاء معاينة الصورة المحولة"
                      >
                        <X size={15} />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      <div className="md:col-span-5 grid grid-cols-2 gap-2">
                        {stagedWebPhoto.originalThumbUrl && (
                          <div className="space-y-1 text-center">
                            <div className="aspect-[4/3] rounded-xl bg-white border border-outline/15 overflow-hidden">
                              <img
                                src={stagedWebPhoto.originalThumbUrl}
                                alt="الأصلية من الويب"
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-contain"
                              />
                            </div>
                            <span className="block text-[10px] font-bold text-secondary/80">
                              الصورة الأصلية ({stagedWebPhoto.sourceName || 'Web'})
                            </span>
                          </div>
                        )}
                        <div className={cn('space-y-1 text-center', !stagedWebPhoto.originalThumbUrl && 'col-span-2')}>
                          <div className="aspect-[4/3] rounded-xl bg-[#dfe3e8] border-2 border-primary/40 overflow-hidden">
                            <img
                              src={stagedWebPhoto.studioDataUrl}
                              alt="النسخة المعزولة استوديو"
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <span className="block text-[10px] font-black text-primary">
                            بعد العزل بنمط الاستوديو
                          </span>
                        </div>
                      </div>

                      <div className="md:col-span-7 space-y-2.5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div className="space-y-1">
                            <label className="block text-[11px] font-bold text-secondary">
                              اسم الصورة في المكتبة (عربي) *
                            </label>
                            <input
                              type="text"
                              value={stagedWebPhoto.labelAr}
                              onChange={(e) =>
                                setStagedWebPhoto((p) => (p ? { ...p, labelAr: e.target.value } : p))
                              }
                              className="w-full bg-surface border border-outline/15 rounded-xl px-3 py-1.5 text-xs font-bold text-primary"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="block text-[11px] font-bold text-secondary">
                              الاسم العلمي (فرنسي / إنجليزي)
                            </label>
                            <input
                              type="text"
                              dir="ltr"
                              value={stagedWebPhoto.labelFr}
                              onChange={(e) =>
                                setStagedWebPhoto((p) => (p ? { ...p, labelFr: e.target.value } : p))
                              }
                              className="w-full bg-surface border border-outline/15 rounded-xl px-3 py-1.5 text-xs font-mono text-left text-primary"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end">
                          <div className="space-y-1">
                            <label className="block text-[11px] font-bold text-secondary">فئة الزجاجية</label>
                            <select
                              value={stagedWebPhoto.category}
                              onChange={(e) =>
                                setStagedWebPhoto((p) =>
                                  p ? { ...p, category: e.target.value as GlasswareCategoryId } : p
                                )
                              }
                              className="w-full bg-surface border border-outline/15 rounded-xl px-3 py-1.5 text-xs font-bold text-primary"
                            >
                              {GLASSWARE_CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="flex flex-wrap gap-2 justify-end">
                            <button
                              type="button"
                              onClick={() => void handleConfirmSaveStagedToLibrary(!isLibraryOnlyMode)}
                              disabled={isSavingToLibrary || !stagedWebPhoto.labelAr.trim()}
                              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
                            >
                              {isSavingToLibrary ? (
                                <RefreshCw size={14} className="animate-spin" />
                              ) : (
                                <BookmarkPlus size={14} />
                              )}
                              <span>
                                {isLibraryOnlyMode
                                  ? 'إضافة لمكتبة صور الاستوديو المعتمدة'
                                  : 'حفظ في المكتبة واعتمادها للصنف'}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Search Metadata Strip */}
                {webHasSearched && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-secondary/80 px-1">
                    <span className="tabular-nums">
                      النتائج الحقيقية: {webResults.length} صورة
                      {webSourcesUsed.length > 0 ? ` · المصادر: ${webSourcesUsed.join(' · ')}` : ''}
                    </span>
                    {webSearchedQueries.length > 0 && (
                      <span className="font-mono truncate max-w-md" dir="ltr">
                        Queries: {webSearchedQueries.join(' | ')}
                      </span>
                    )}
                  </div>
                )}

                {/* Web Search Results Grid */}
                {isWebSearching ? (
                  <div className="py-12 flex flex-col items-center justify-center gap-2.5 text-secondary/75">
                    <RefreshCw size={24} className="animate-spin text-primary" />
                    <span className="text-xs font-bold">
                      جاري البحث في قواعد الصور العلمية الحقيقية (Wikimedia Commons · Wikipedia · Openverse)...
                    </span>
                  </div>
                ) : webResults.length > 0 ? (
                  <div
                    className={cn(
                      'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 overflow-y-auto p-1',
                      isLibraryOnlyMode ? 'max-h-[26rem]' : 'max-h-72'
                    )}
                  >
                    {webResults.map((candidate) => {
                      const isConverting = convertingWebId === candidate.id;
                      return (
                        <div
                          key={candidate.id}
                          className="rounded-xl border border-outline/15 bg-surface p-2 flex flex-col justify-between gap-2 hover:border-primary/50 transition-colors"
                        >
                          <div className="space-y-1.5">
                            <div className="relative aspect-[4/3] w-full rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-900">
                              <img
                                src={candidate.thumbUrl}
                                alt={candidate.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-contain"
                              />
                              <span className="absolute top-1.5 start-1.5 px-1.5 py-0.5 rounded-md bg-black/70 text-white text-[9px] font-bold">
                                {candidate.sourceName}
                              </span>
                              {candidate.sourcePageUrl && (
                                <a
                                  href={candidate.sourcePageUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  title="عرض صفحة المصدر على الويب"
                                  className="absolute bottom-1.5 end-1.5 p-1 rounded-md bg-black/65 text-white hover:bg-primary transition-colors"
                                >
                                  <ExternalLink size={11} />
                                </a>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-[11px] font-bold text-primary truncate" dir="auto">
                                {candidate.title}
                              </p>
                              <p className="text-[10px] text-secondary/70 truncate">
                                {candidate.license || candidate.sourceName}
                                {candidate.width && candidate.height ? ` · ${candidate.width}×${candidate.height}` : ''}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => void handleStageCandidateAsStudio(candidate)}
                            disabled={Boolean(convertingWebId)}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-on-primary text-[11px] font-black flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
                          >
                            {isConverting ? (
                              <RefreshCw size={12} className="animate-spin" />
                            ) : (
                              <BookmarkPlus size={12} />
                            )}
                            <span>{isConverting ? 'جاري التحويل...' : 'تحويل وإضافة للمكتبة'}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : webHasSearched ? (
                  <div className="py-10 text-center space-y-2 rounded-2xl border border-outline/10 bg-surface-container-low/40">
                    <Globe size={28} className="mx-auto text-secondary/45" />
                    <p className="text-xs font-bold text-primary">
                      لم يتم العثور على صور مطابقة لهذه العبارة
                    </p>
                    <p className="text-[11px] text-secondary/75">
                      جرّب كتابة الاسم العلمي بالفرنسية أو الإنجليزية أو لصق رابط صورة مباشر أعلاه.
                    </p>
                  </div>
                ) : (
                  <div className="py-8 px-4 text-center space-y-2 rounded-2xl border border-dashed border-outline/20 bg-surface-container-low/30">
                    <Globe size={26} className="mx-auto text-primary/65" />
                    <p className="text-xs font-black text-primary">
                      ابحث عن صور حقيقية للأدوات الزجاجية من مصادر علمية مفتوحة
                    </p>
                    <p className="text-[11px] text-secondary/75 max-w-lg mx-auto leading-relaxed">
                      يمكنك البحث بالعربية أو الفرنسية أو الإنجليزية (مثل: أنبوب تيل، مكثف غراهام، Ballon tricol)، ثم تحويل الصورة المختارة تلقائياً إلى خلفية الاستوديو الموحدة وحفظها في مكتبة صور الاستوديو المعتمدة.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-outline/10">
            {isLibraryOnlyMode ? (
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-black hover:bg-primary/90 whitespace-nowrap shrink-0"
              >
                إغلاق المكتبة
              </button>
            ) : (
              <>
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
                  disabled={isSaving || !nameAr.trim()}
                  className="px-6 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-black hover:bg-primary/90 disabled:opacity-50 flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Check size={15} />
                  <span>{isSaving ? 'جاري الحفظ...' : 'اعتماد وحفظ الصورة والمعلومات'}</span>
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
