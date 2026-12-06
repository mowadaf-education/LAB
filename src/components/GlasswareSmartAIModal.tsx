import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Sparkles,
  Upload,
  Image as ImageIcon,
  X,
  RefreshCw,
  Check,
  AlertCircle,
  Wand2,
  Package,
  Layers,
  ShieldCheck,
  Thermometer,
} from 'lucide-react';
import {
  GLASSWARE_CATEGORIES,
  GLASSWARE_CATALOG,
  GLASSWARE_IMAGE_MAP,
  GlasswareCatalogTemplate,
  GlasswareCategoryId,
  GlasswareImageKey,
  mergeGlasswareStudioGallery,
  resolveImageForGlasswareKey,
} from '../data/glasswareCatalog';
import { GlasswareItem } from '../lib/api/glassware';
import { GlasswareStudioLibraryItem } from '../lib/api/glasswareStudioImages';
import { identifyGlasswareWithAI } from '../services/geminiService';
import { AiServiceError } from '../utils/aiEndpointUtils';
import UserAiKeyQuickPrompt from './UserAiKeyQuickPrompt';
import {
  AIGlasswareIdentificationResult,
  aiIdentificationToCatalogTemplate,
  extractCapacitiesFromText,
  inferCategoryAndImageKey,
  stripCapacityFromName,
} from '../utils/glasswareModelsUtils';
import {
  normalizeImageToStudioStyle,
  prepareImageForAIUpload,
} from '../utils/studioImageProcessor';
import { cn } from '../lib/utils';

interface GlasswareSmartAIModalProps {
  isOpen: boolean;
  onClose: () => void;
  fullCatalog: readonly GlasswareCatalogTemplate[];
  customStudioImages?: readonly GlasswareStudioLibraryItem[];
  initialQuery?: string;
  onConfirmAdd: (result: {
    template: GlasswareCatalogTemplate;
    addToCatalog: boolean;
    addToStock: boolean;
    stockItem: Partial<GlasswareItem>;
  }) => Promise<void>;
}

const SAMPLE_PROMPTS = [
  'حوجلة كروية بثلاث أعناق 250 ml',
  'مبرد حلزوني غراهام للتقطير',
  'أنبوب تيل لقياس نقطة الانصهار',
  'قمع فصل إسطواني مدرج بالتنقيط 100 ml',
  'كأس تبلور زجاجي بحافة ملساء 500 ml',
];

export default function GlasswareSmartAIModal({
  isOpen,
  onClose,
  fullCatalog,
  customStudioImages = [],
  initialQuery,
  onConfirmAdd,
}: GlasswareSmartAIModalProps) {
  const [queryText, setQueryText] = useState('');
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [uploadedBase64, setUploadedBase64] = useState<string>('');
  const [uploadedMimeType, setUploadedMimeType] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');
  const [normalizedStudioUrl, setNormalizedStudioUrl] = useState<string | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | undefined>(undefined);

  // Review state
  const [aiConfidenceNote, setAiConfidenceNote] = useState<string>('');
  const [matchedCatalogId, setMatchedCatalogId] = useState<string>('');
  const [hasDraft, setHasDraft] = useState(false);
  const [imageSourceMode, setImageSourceMode] = useState<'studio_catalog' | 'uploaded_studio'>('studio_catalog');
  const [selectedImageKey, setSelectedImageKey] = useState<GlasswareImageKey>('beaker');
  const [selectedCustomStudioKey, setSelectedCustomStudioKey] = useState<string | null>(null);

  // Editable draft fields
  const [nameAr, setNameAr] = useState('');
  const [designationFr, setDesignationFr] = useState('');
  const [typeLabel, setTypeLabel] = useState('بيشر');
  const [category, setCategory] = useState<GlasswareCategoryId>('heating_mixing');
  const [material, setMaterial] = useState('زجاج البوروسيليكات 3.3 (Pyrex)');
  const [capacitiesText, setCapacitiesText] = useState('100 ml, 250 ml, 500 ml');
  const [defaultCapacity, setDefaultCapacity] = useState('250 ml');
  const [precisionClass, setPrecisionClass] = useState('مواصفة مخبرية قياسية');
  const [thermalResistance, setThermalResistance] = useState('يتحمل التسخين المباشر والتغير الحراري');
  const [primaryUses, setPrimaryUses] = useState('');
  const [careAndSafety, setCareAndSafety] = useState('');
  const [defaultUnit, setDefaultUnit] = useState('قطعة');
  const [defaultLocation, setDefaultLocation] = useState('خزانة الزجاجيات — الرف A1');
  const [quantity, setQuantity] = useState<number>(4);
  const [keywords, setKeywords] = useState<string[]>([]);

  const [addToCatalog, setAddToCatalog] = useState(true);
  const [addToStock, setAddToStock] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const studioGalleryItems = useMemo(
    () => mergeGlasswareStudioGallery(customStudioImages),
    [customStudioImages]
  );

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setErrorCode(undefined);
    setHasDraft(false);
    setUploadedPreviewUrl(null);
    setUploadedBase64('');
    setNormalizedStudioUrl(null);
    setAiConfidenceNote('');
    setMatchedCatalogId('');
    setImageSourceMode('studio_catalog');
    setSelectedCustomStudioKey(null);
    setAddToCatalog(true);
    setAddToStock(true);
    setQueryText(initialQuery || '');
  }, [isOpen, initialQuery]);

  const activePreviewImage = useMemo(() => {
    if (imageSourceMode === 'uploaded_studio' && normalizedStudioUrl) {
      return normalizedStudioUrl;
    }
    if (selectedCustomStudioKey) {
      return resolveImageForGlasswareKey(selectedCustomStudioKey, customStudioImages);
    }
    return resolveImageForGlasswareKey(selectedImageKey, customStudioImages);
  }, [imageSourceMode, normalizedStudioUrl, selectedCustomStudioKey, selectedImageKey, customStudioImages]);

  const processFileOrDataUrl = async (source: File | string) => {
    setErrorMsg(null);
    try {
      const prepared = await prepareImageForAIUpload(source, 768);
      setUploadedBase64(prepared.base64);
      setUploadedMimeType(prepared.mimeType);
      setUploadedPreviewUrl(prepared.previewDataUrl);

      // Generate isolated #dfe3e8 4:3 studio version cleanly in background
      const studioNormalized = await normalizeImageToStudioStyle(prepared.previewDataUrl, 640, 480);
      setNormalizedStudioUrl(studioNormalized);
    } catch (err: any) {
      setErrorMsg(err?.message || 'تعذر قراءة الصورة أو معالجتها.');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await processFileOrDataUrl(file);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      await processFileOrDataUrl(file);
    }
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith('image/')) {
        const blob = items[i].getAsFile();
        if (blob) {
          e.preventDefault();
          await processFileOrDataUrl(blob);
          break;
        }
      }
    }
  };

  const handleAnalyzeWithAI = async () => {
    const cleanQuery = queryText.trim();
    if (!cleanQuery && !uploadedBase64) {
      setErrorMsg('يرجى رفع صورة الزجاجية أو كتابة تسميتها على الأقل للتحليل.');
      return;
    }

    setErrorMsg(null);
    setErrorCode(undefined);
    setIsAnalyzing(true);
    try {
      const catalogSummary = fullCatalog.slice(0, 80).map(c => ({
        id: c.id,
        nameAr: c.nameAr,
        designationFr: c.designationFr,
        type: c.type,
        imageKey: c.imageKey,
      }));

      const rawResult = (await identifyGlasswareWithAI({
        query: cleanQuery,
        imageBase64: uploadedBase64 || undefined,
        mimeType: uploadedMimeType,
        catalogSummary,
      })) as AIGlasswareIdentificationResult;

      if (!rawResult || !rawResult.nameAr) {
        throw new Error('لم يتمكن الذكاء الاصطناعي من استخراج بيانات الصنف. حاول توضيح التسمية أو الصورة.');
      }

      const fallbackInferred = inferCategoryAndImageKey(
        `${rawResult.nameAr} ${rawResult.designationFr} ${rawResult.type} ${cleanQuery}`
      );
      const safeImageKey: GlasswareImageKey =
        rawResult.imageKey && rawResult.imageKey in GLASSWARE_IMAGE_MAP
          ? rawResult.imageKey
          : fallbackInferred.imageKey;

      setNameAr(rawResult.nameAr);
      setDesignationFr(rawResult.designationFr || '');
      setTypeLabel(rawResult.type || fallbackInferred.defaultType);
      setCategory(rawResult.category || fallbackInferred.category);
      setMaterial(rawResult.material || 'زجاج البوروسيليكات 3.3 (Pyrex)');

      const caps =
        Array.isArray(rawResult.capacities) && rawResult.capacities.length > 0
          ? rawResult.capacities
          : [rawResult.defaultCapacity || '250 ml'];
      setCapacitiesText(caps.join(', '));
      setDefaultCapacity(rawResult.defaultCapacity || caps[0]);
      setPrecisionClass(rawResult.precisionClass || 'مواصفة مخبرية قياسية');
      setThermalResistance(rawResult.thermalResistance || 'مقاوم للحرارة والمواد الكيميائية المخبرية');
      setPrimaryUses(rawResult.primaryUses || '');
      setCareAndSafety(rawResult.careAndSafety || '');
      setDefaultUnit(rawResult.defaultUnit || 'قطعة');
      setDefaultLocation(rawResult.defaultLocation || 'خزانة الزجاجيات — الرف A1');
      setQuantity(Math.max(1, Number(rawResult.suggestedQuantity) || 4));
      setKeywords(Array.isArray(rawResult.keywords) ? rawResult.keywords : []);
      setMatchedCatalogId(rawResult.matchedCatalogId || '');
      setSelectedImageKey(safeImageKey);
      setAiConfidenceNote(rawResult.confidenceNote || '');

      // Default to consistent isolated studio catalog shape unless user uploaded a unique shape
      setImageSourceMode(
        uploadedBase64 && normalizedStudioUrl && !rawResult.matchedCatalogId
          ? 'uploaded_studio'
          : 'studio_catalog'
      );
      setHasDraft(true);
    } catch (err: any) {
      setErrorCode(err instanceof AiServiceError ? err.code : undefined);
      setErrorMsg(err?.message || 'حدث خطأ أثناء التحليل بالذكاء الاصطناعي.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleOpenManualDraft = () => {
    const cleanQuery = queryText.trim();
    const inferred = inferCategoryAndImageKey(cleanQuery);
    const extractedCaps = extractCapacitiesFromText(cleanQuery);
    const cleanName = stripCapacityFromName(cleanQuery) || cleanQuery || 'صنف زجاجي جديد';

    setNameAr(cleanName);
    setDesignationFr('');
    setTypeLabel(inferred.defaultType);
    setCategory(inferred.category);
    setMaterial('زجاج البوروسيليكات 3.3 (Pyrex)');
    if (extractedCaps.length > 0) {
      setCapacitiesText(extractedCaps.join(', '));
      setDefaultCapacity(extractedCaps[0]);
    } else {
      setCapacitiesText('100 ml, 250 ml, 500 ml');
      setDefaultCapacity('250 ml');
    }
    setSelectedImageKey(inferred.imageKey);
    setImageSourceMode(uploadedBase64 && normalizedStudioUrl ? 'uploaded_studio' : 'studio_catalog');
    setAiConfidenceNote('');
    setMatchedCatalogId('');
    setHasDraft(true);
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameAr.trim()) {
      setErrorMsg('يرجى إدخال التسمية بالعربية.');
      return;
    }
    if (!addToCatalog && !addToStock) {
      setErrorMsg('يرجى اختيار إضافة الصنف إلى قائمة النماذج أو إلى المخزن.');
      return;
    }

    setErrorMsg(null);
    setIsSaving(true);
    try {
      const parsedCapacities = capacitiesText
        .split(/[,،]/)
        .map(s => s.trim())
        .filter(Boolean);
      const safeCaps = parsedCapacities.length > 0 ? parsedCapacities : [defaultCapacity.trim() || 'قياسي'];
      const chosenDefCap = defaultCapacity.trim() || safeCaps[0];

      const aiPayload: AIGlasswareIdentificationResult = {
        nameAr: nameAr.trim(),
        designationFr: designationFr.trim(),
        type: typeLabel.trim() || nameAr.trim(),
        category,
        material: material.trim(),
        capacities: safeCaps,
        defaultCapacity: chosenDefCap,
        precisionClass: precisionClass.trim(),
        thermalResistance: thermalResistance.trim(),
        primaryUses: primaryUses.trim(),
        careAndSafety: careAndSafety.trim(),
        defaultUnit: defaultUnit.trim() || 'قطعة',
        defaultLocation: defaultLocation.trim() || 'خزانة الزجاجيات',
        suggestedQuantity: Math.max(1, Number(quantity) || 1),
        keywords,
        matchedCatalogId: matchedCatalogId || undefined,
        imageKey: selectedImageKey,
      };

      const template = aiIdentificationToCatalogTemplate(
        aiPayload,
        activePreviewImage,
        fullCatalog
      );

      const fullStockNameAr =
        chosenDefCap && chosenDefCap !== 'قياسي' && !nameAr.includes(chosenDefCap)
          ? `${template.nameAr} ${chosenDefCap}`
          : template.nameAr;
      const fullStockFr =
        chosenDefCap && chosenDefCap !== 'قياسي' && !template.designationFr.includes(chosenDefCap)
          ? `${template.designationFr} (${chosenDefCap})`
          : template.designationFr;

      await onConfirmAdd({
        template,
        addToCatalog,
        addToStock,
        stockItem: {
          nameAr: fullStockNameAr,
          designationFr: fullStockFr,
          type: template.type,
          unit: template.defaultUnit,
          quantity: Math.max(0, Number(quantity) || 1),
          status: 'جيدة',
          location: template.defaultLocation,
          notes: `${template.material} · ${template.thermalResistance}`,
          imageKey: selectedImageKey,
          ...(imageSourceMode === 'uploaded_studio' && normalizedStudioUrl
            ? { imageUrl: normalizedStudioUrl }
            : selectedCustomStudioKey
            ? { imageUrl: activePreviewImage }
            : {}),
        },
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'تعذر حفظ الصنف الزجاجي.');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
      onPaste={handlePaste}
      dir="rtl"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="smart-ai-glassware-title"
        className="bg-surface border border-outline/15 rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-outline/10 bg-surface-container-low/60 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Sparkles size={20} />
            </div>
            <div className="min-w-0">
              <h3 id="smart-ai-glassware-title" className="text-lg font-black text-primary truncate">
                إضافة صنف زجاجي بالذكاء الاصطناعي
              </h3>
              <p className="text-xs font-medium text-secondary/75 truncate">
                ارفع صورة الزجاجية أو اكتب تسميتها لتجهيز بطاقتها العلمية بصورة استوديو منفردة متناسقة
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة الذكاء الاصطناعي"
            className="p-2 rounded-xl text-secondary hover:text-primary hover:bg-surface-container transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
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

          {/* INPUT SECTION: IMAGE + TEXT */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
            {/* Image Upload / Paste Dropzone */}
            <div className="md:col-span-5 flex flex-col">
              <label className="block text-xs font-bold text-primary mb-1.5">
                1. رفع أو لصق صورة الزجاجية (اختياري)
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/*"
                className="hidden"
                onChange={handleFileChange}
              />
              <div
                onDragOver={e => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={cn(
                  'relative flex-1 min-h-[175px] rounded-2xl border-2 border-dashed transition-colors flex flex-col items-center justify-center p-4 text-center overflow-hidden',
                  isDragging
                    ? 'border-primary bg-primary/5'
                    : 'border-outline/25 bg-[#dfe3e8]/45 dark:bg-slate-900/60 hover:border-primary/50'
                )}
              >
                {uploadedPreviewUrl ? (
                  <>
                    <img
                      src={normalizedStudioUrl || uploadedPreviewUrl}
                      alt="معاينة الصورة المرفوعة"
                      className="max-h-36 w-auto object-contain rounded-xl"
                    />
                    <div className="mt-2.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 rounded-lg bg-surface border border-outline/20 text-[11px] font-bold text-primary hover:bg-surface-container-low"
                      >
                        تغيير الصورة
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUploadedPreviewUrl(null);
                          setUploadedBase64('');
                          setNormalizedStudioUrl(null);
                          setImageSourceMode('studio_catalog');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 text-[11px] font-bold"
                      >
                        إزالة
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-2.5">
                    <div className="w-11 h-11 rounded-2xl bg-surface border border-outline/15 text-primary mx-auto flex items-center justify-center">
                      <Upload size={20} />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-black text-primary">
                        اسحب الصورة هنا أو اضغط للرفع
                      </p>
                      <p className="text-[11px] text-secondary/75 leading-relaxed">
                        يمكنك أيضاً لصق صورة مباشرة (Ctrl+V) وسيتم عزلها بنمط الاستوديو الموحد
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold inline-flex items-center gap-1.5 hover:bg-primary/90"
                    >
                      <ImageIcon size={14} />
                      <span>اختيار صورة من الجهاز</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Text Prompt + Suggestions */}
            <div className="md:col-span-7 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <label htmlFor="ai-glassware-query" className="block text-xs font-bold text-primary">
                  2. كتابة التسمية أو وصف الأداة (بالعربية أو الفرنسية)
                </label>
                <textarea
                  id="ai-glassware-query"
                  rows={3}
                  value={queryText}
                  onChange={e => setQueryText(e.target.value)}
                  placeholder="مثال: حوجلة ثلاثية الأعناق 250 ml، مبرد حلزوني غراهام، أنبوب تيل، Ballon tricol en verre borosilicaté..."
                  className="w-full bg-surface-container-low/50 border border-outline/20 rounded-2xl px-4 py-3 text-sm font-medium text-primary placeholder:text-secondary/50 focus:border-primary"
                />

                <div className="space-y-1.5">
                  <span className="block text-[11px] font-bold text-secondary/75">
                    أمثلة سريعة لنماذج غير مدرجة شائعة:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {SAMPLE_PROMPTS.map(sample => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => setQueryText(sample)}
                        className="px-2.5 py-1 rounded-lg bg-surface-container-low border border-outline/15 text-[11px] font-bold text-secondary hover:text-primary hover:border-primary/40 transition-colors"
                      >
                        {sample}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-[11px] font-medium text-secondary/75">
                  يستنتج الذكاء الاصطناعي الاسم الفرنسي، السعات القياسية، التحمل الحراري، والصورة المتناسقة
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {!hasDraft && (
                    <button
                      type="button"
                      onClick={handleOpenManualDraft}
                      className="px-4 py-2.5 rounded-xl border border-outline/20 bg-surface text-xs font-bold text-primary hover:bg-surface-container transition-colors"
                    >
                      تعبئة النموذج يدوياً
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleAnalyzeWithAI}
                    disabled={isAnalyzing || (!queryText.trim() && !uploadedBase64)}
                    className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs sm:text-sm font-bold flex items-center gap-2 shadow-sm hover:bg-primary/90 disabled:opacity-50 transition-colors"
                  >
                    {isAnalyzing ? (
                      <>
                        <RefreshCw size={16} className="animate-spin" />
                        <span>جاري التحليل الذكي...</span>
                      </>
                    ) : (
                      <>
                        <Wand2 size={16} />
                        <span>{hasDraft ? 'إعادة التحليل بالذكاء الاصطناعي' : 'تحليل وتجهيز المواصفات بالـ AI'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* REVIEW & STUDIO PHOTO NORMALIZATION FORM */}
          {hasDraft && (
            <form
              id="smart-ai-confirm-form"
              onSubmit={handleConfirm}
              className="pt-4 border-t border-outline/15 space-y-5"
            >
              {aiConfidenceNote && (
                <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 px-3.5 py-2.5 flex items-center gap-2 text-xs font-bold text-emerald-900 dark:text-emerald-200">
                  <Check size={15} className="shrink-0" />
                  <span>{aiConfidenceNote}</span>
                </div>
              )}

              {/* Consistent 4:3 Isolated Studio Preview + Shape Picker */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 bg-surface-container-low/60 border border-outline/10 rounded-2xl p-4">
                <div className="lg:col-span-5 space-y-2.5">
                  <div className="aspect-[4/3] w-full rounded-xl bg-[#dfe3e8] border border-outline/15 overflow-hidden flex items-center justify-center">
                    <img
                      src={activePreviewImage}
                      alt={nameAr || 'صورة النموذج الزجاجي'}
                      className="w-full h-full object-contain"
                    />
                  </div>

                  {normalizedStudioUrl && (
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setImageSourceMode('studio_catalog')}
                        className={cn(
                          'px-2.5 py-2 rounded-xl text-[11px] font-bold border transition-colors',
                          imageSourceMode === 'studio_catalog'
                            ? 'bg-primary text-on-primary border-primary'
                            : 'bg-surface border-outline/15 text-secondary hover:text-primary'
                        )}
                      >
                        صورة استوديو موحدة
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageSourceMode('uploaded_studio')}
                        className={cn(
                          'px-2.5 py-2 rounded-xl text-[11px] font-bold border transition-colors',
                          imageSourceMode === 'uploaded_studio'
                            ? 'bg-primary text-on-primary border-primary'
                            : 'bg-surface border-outline/15 text-secondary hover:text-primary'
                        )}
                      >
                        صورتي المعزولة (استوديو)
                      </button>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-7 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-black text-primary">
                        تناسق الصورة المنفردة في قائمة النماذج
                      </label>
                      <span className="text-[11px] font-medium text-secondary/75">
                        خلفية استوديو موحدة 4:3
                      </span>
                    </div>
                    <p className="text-[11px] text-secondary/80 leading-relaxed">
                      يمكنك اعتماد صورة الاستوديو المقترحة آلياً أو اختيار أقرب شكل منفرد من مكتبة الصور القياسية أدناه:
                    </p>
                    <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5 max-h-40 overflow-y-auto p-1.5 rounded-xl bg-surface border border-outline/10">
                      {studioGalleryItems.map(item => {
                        const isItemSelected =
                          imageSourceMode === 'studio_catalog' &&
                          (item.isCustomStudio
                            ? selectedCustomStudioKey === item.key
                            : !selectedCustomStudioKey && selectedImageKey === item.key);
                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => {
                              if (item.isCustomStudio) {
                                setSelectedCustomStudioKey(item.key);
                                const inferred = inferCategoryAndImageKey(`${item.labelAr} ${item.labelFr}`);
                                setSelectedImageKey(inferred.imageKey);
                              } else {
                                setSelectedCustomStudioKey(null);
                                setSelectedImageKey(item.key as GlasswareImageKey);
                              }
                              setImageSourceMode('studio_catalog');
                            }}
                            title={item.labelAr}
                            aria-label={`اختيار صورة ${item.labelAr}`}
                            className={cn(
                              'aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all bg-[#dfe3e8]',
                              isItemSelected
                                ? 'border-primary ring-2 ring-primary/25 scale-[1.03]'
                                : 'border-transparent hover:border-outline/40 opacity-85 hover:opacity-100'
                            )}
                          >
                            <img
                              src={item.image}
                              alt={item.labelAr}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Editable Scientific & Inventory Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label htmlFor="ai-name-ar" className="block text-xs font-bold text-secondary">
                    التسمية العلمية بالعربية *
                  </label>
                  <input
                    id="ai-name-ar"
                    required
                    type="text"
                    value={nameAr}
                    onChange={e => setNameAr(e.target.value)}
                    className="w-full bg-surface border border-outline/20 rounded-xl px-3.5 py-2 text-sm font-bold text-primary"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="ai-name-fr" className="block text-xs font-bold text-secondary">
                    التسمية بالفرنسية (Désignation)
                  </label>
                  <input
                    id="ai-name-fr"
                    type="text"
                    dir="ltr"
                    value={designationFr}
                    onChange={e => setDesignationFr(e.target.value)}
                    className="w-full bg-surface border border-outline/20 rounded-xl px-3.5 py-2 text-sm font-mono text-left"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="ai-category" className="block text-xs font-bold text-secondary">
                    الفئة في قائمة النماذج
                  </label>
                  <select
                    id="ai-category"
                    value={category}
                    onChange={e => setCategory(e.target.value as GlasswareCategoryId)}
                    className="w-full bg-surface border border-outline/20 rounded-xl px-3 py-2 text-xs font-bold text-primary"
                  >
                    {GLASSWARE_CATEGORIES.filter(c => c.id !== 'all').map(c => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="ai-type" className="block text-xs font-bold text-secondary">
                    الصنف (النوع)
                  </label>
                  <input
                    id="ai-type"
                    type="text"
                    value={typeLabel}
                    onChange={e => setTypeLabel(e.target.value)}
                    className="w-full bg-surface border border-outline/20 rounded-xl px-3.5 py-2 text-xs font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="ai-capacities" className="block text-xs font-bold text-secondary">
                    السعات / المقاسات القياسية
                  </label>
                  <input
                    id="ai-capacities"
                    type="text"
                    dir="ltr"
                    value={capacitiesText}
                    onChange={e => setCapacitiesText(e.target.value)}
                    placeholder="100 ml, 250 ml, 500 ml"
                    className="w-full bg-surface border border-outline/20 rounded-xl px-3.5 py-2 text-xs font-mono text-left"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label htmlFor="ai-default-cap" className="block text-xs font-bold text-secondary">
                      السعة المضافة
                    </label>
                    <input
                      id="ai-default-cap"
                      type="text"
                      dir="ltr"
                      value={defaultCapacity}
                      onChange={e => setDefaultCapacity(e.target.value)}
                      className="w-full bg-surface border border-outline/20 rounded-xl px-2.5 py-2 text-xs font-mono text-left"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="ai-qty" className="block text-xs font-bold text-secondary">
                      الكمية
                    </label>
                    <input
                      id="ai-qty"
                      type="number"
                      min={1}
                      value={quantity}
                      onChange={e => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full bg-surface border border-outline/20 rounded-xl px-2.5 py-2 text-xs font-bold tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="ai-unit" className="block text-xs font-bold text-secondary">
                      الوحدة
                    </label>
                    <input
                      id="ai-unit"
                      type="text"
                      value={defaultUnit}
                      onChange={e => setDefaultUnit(e.target.value)}
                      className="w-full bg-surface border border-outline/20 rounded-xl px-2.5 py-2 text-xs font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="ai-material" className="block text-xs font-bold text-secondary">
                    مادة الصنع والدقة
                  </label>
                  <input
                    id="ai-material"
                    type="text"
                    value={material}
                    onChange={e => setMaterial(e.target.value)}
                    className="w-full bg-surface border border-outline/20 rounded-xl px-3.5 py-2 text-xs font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="ai-location" className="block text-xs font-bold text-secondary">
                    موقع الحفظ المقترح
                  </label>
                  <input
                    id="ai-location"
                    type="text"
                    value={defaultLocation}
                    onChange={e => setDefaultLocation(e.target.value)}
                    className="w-full bg-surface border border-outline/20 rounded-xl px-3.5 py-2 text-xs font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="ai-thermal" className="flex items-center gap-1 text-xs font-bold text-secondary">
                    <Thermometer size={12} />
                    <span>التحمل الحراري والكيميائي</span>
                  </label>
                  <input
                    id="ai-thermal"
                    type="text"
                    value={thermalResistance}
                    onChange={e => setThermalResistance(e.target.value)}
                    className="w-full bg-surface border border-outline/20 rounded-xl px-3.5 py-2 text-xs font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="ai-uses" className="block text-xs font-bold text-secondary">
                    الاستخدامات البيداغوجية
                  </label>
                  <input
                    id="ai-uses"
                    type="text"
                    value={primaryUses}
                    onChange={e => setPrimaryUses(e.target.value)}
                    className="w-full bg-surface border border-outline/20 rounded-xl px-3.5 py-2 text-xs font-medium"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label htmlFor="ai-safety" className="flex items-center gap-1 text-xs font-bold text-secondary">
                    <ShieldCheck size={12} />
                    <span>تعليمات السلامة والعناية</span>
                  </label>
                  <input
                    id="ai-safety"
                    type="text"
                    value={careAndSafety}
                    onChange={e => setCareAndSafety(e.target.value)}
                    className="w-full bg-surface border border-outline/20 rounded-xl px-3.5 py-2 text-xs font-medium"
                  />
                </div>
              </div>

              {/* Destination Checkboxes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <label className="flex items-center gap-3 p-3.5 rounded-2xl border border-outline/15 bg-surface-container-low/50 cursor-pointer hover:border-primary/40">
                  <input
                    type="checkbox"
                    checked={addToCatalog}
                    onChange={e => setAddToCatalog(e.target.checked)}
                    className="w-4 h-4 accent-primary rounded"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-black text-primary flex items-center gap-1.5">
                      <Layers size={14} />
                      <span>إضافة إلى قائمة النماذج المصورة</span>
                    </div>
                    <p className="text-[11px] text-secondary/75">
                      يظهر ضمن النماذج الاحترافية المصورة وقائمة التعبئة السريعة
                    </p>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3.5 rounded-2xl border border-outline/15 bg-surface-container-low/50 cursor-pointer hover:border-primary/40">
                  <input
                    type="checkbox"
                    checked={addToStock}
                    onChange={e => setAddToStock(e.target.checked)}
                    className="w-4 h-4 accent-primary rounded"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-black text-primary flex items-center gap-1.5">
                      <Package size={14} />
                      <span>إضافة إلى مخزن الزجاجيات وبطاقات المخزون</span>
                    </div>
                    <p className="text-[11px] text-secondary/75">
                      ينشئ بطاقة مخزون نشطة بالسعة والكمية المحددة
                    </p>
                  </div>
                </label>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-outline/10 bg-surface-container-low/60 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-outline/15 bg-surface text-xs font-bold text-secondary hover:text-primary"
          >
            إلغاء
          </button>

          {hasDraft && (
            <button
              type="submit"
              form="smart-ai-confirm-form"
              disabled={isSaving || (!addToCatalog && !addToStock)}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-sm disabled:opacity-50 transition-colors"
            >
              {isSaving ? (
                <>
                  <RefreshCw size={15} className="animate-spin" />
                  <span>جاري الحفظ...</span>
                </>
              ) : (
                <>
                  <Check size={16} />
                  <span>حفظ واعتماد الصنف</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
