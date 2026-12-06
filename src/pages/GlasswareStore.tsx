import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Beaker,
  Plus,
  Search,
  Printer,
  FileDown,
  Download,
  FileUp,
  Trash2,
  Edit3,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Package,
  Layers,
  Sparkles,
  RefreshCw,
  X,
  Thermometer,
  ShieldCheck,
  MapPin,
  BookOpen,
  Info,
  Check,
  Minus,
  CheckSquare,
  ArrowRightLeft,
  LayoutGrid,
  List,
  Wand2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Image as ImageIcon,
  RotateCcw,
  Globe,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { Link } from 'react-router-dom';
import { useSchool } from '../context/SchoolContext';
import { useUserRole } from '../context/UserRoleContext';
import { usePrintSettings } from '../context/PrintSettingsContext';
import { usePdfPreview } from '../context/PdfPreviewContext';
import { useSqlCollection } from '../hooks/useSqlCollection';
import { PDFService } from '../services/pdfService';
import { ROUTES } from '../config/routes';
import { cn, formatSchoolWithCommune, getCurrentAcademicYear } from '../lib/utils';
import { Equipment } from '../types/equipment';
import GlasswareSmartAIModal from '../components/GlasswareSmartAIModal';
import GlasswareImagePickerModal, {
  GlasswareImageEditSavePayload,
  GlasswareImageEditTarget,
} from '../components/GlasswareImagePickerModal';
import { GlasswareBulkConfirmModal } from '../components/GlasswareBulkConfirmModal';
import { GlasswareSmartReviewModal } from '../components/GlasswareSmartReviewModal';
import UserAiKeyQuickPrompt from '../components/UserAiKeyQuickPrompt';
import { AiServiceError } from '../utils/aiEndpointUtils';
import {
  getGlasswareBatchIntelligence,
  getGlasswareImageIntelligence,
} from '../services/geminiService';
import {
  GlasswareItem,
  GlasswareStatus,
  createGlassware,
  createGlasswareBulk,
  updateGlassware,
  updateGlasswareBulk,
  deleteGlassware,
  deleteGlasswareBulk,
} from '../lib/api/glassware';
import {
  getCustomGlasswareModels,
  saveCustomGlasswareModel,
  saveCustomGlasswareModelsBulk,
  deleteCustomGlasswareModel,
} from '../lib/api/glasswareModels';
import {
  GlasswareStudioLibraryItem,
  getCustomStudioImages,
  deleteCustomStudioImage,
} from '../lib/api/glasswareStudioImages';
import {
  GLASSWARE_CATALOG,
  GLASSWARE_CATEGORIES,
  GlasswareCategoryId,
  GlasswareCatalogTemplate,
  GlasswareImageKey,
  GlasswareQuickFillModel,
  buildQuickFillList,
  findGlasswareCatalogMatch,
  isValidGlasswareImageKey,
  resolveGlasswareImage,
  resolveGlasswareItemImage,
  resolveImageForGlasswareKey,
} from '../data/glasswareCatalog';
import {
  findMissingStockTemplates,
  mergeGlasswareCatalog,
  normalizeGlasswareKey,
} from '../utils/glasswareModelsUtils';
import {
  GlasswareSmartPatch,
  GlasswareSmartSuggestion,
  GlasswareSmartUpdateOptions,
  buildGlasswareCatalogFallbackSuggestion,
  buildGlasswareSmartUpdatePatch,
  hasGlasswarePatchChanges,
  isGlasswareMissingInfo,
  selectGlasswareSmartUpdateTargets,
} from '../utils/glasswareSmartUpdateUtils';
import {
  GlasswareCatalogSortOption,
  GlasswareSortDirection,
  GlasswareSortField,
  sortGlasswareCatalog,
  sortGlasswareItems,
} from '../utils/glasswareSortUtils';
import {
  createGlasswarePrintPreviewData,
  resolveGlasswareCardSchoolInfo,
} from '../services/glasswareStockCardPrintService';

type ActiveTab = 'stock' | 'catalog';

const STATUS_STYLES: Record<GlasswareStatus, string> = {
  جيدة: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
  'تحتاج إصلاح':
    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
  مكسورة: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60',
  مفقودة: 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700',
};

function GlasswareThumb({
  src,
  alt,
  className,
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={cn(
          'flex items-center justify-center bg-gradient-to-br from-sky-50 to-cyan-100 dark:from-slate-800 dark:to-slate-900 text-primary/60',
          className
        )}
      >
        <Beaker className="w-1/2 h-1/2 max-w-10 max-h-10" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={cn('object-cover', className)}
    />
  );
}

export default function GlasswareStore() {
  const { schoolName, directorate, commune, academicYear, fiscalYear, jobTitle, educationLevel, schoolLogo } = useSchool();
  const { userProfile } = useUserRole();
  const { openPrintPreview } = usePrintSettings();
  const { openPdfPreview } = usePdfPreview();

  const {
    data: items,
    loading,
    invalidate,
  } = useSqlCollection<GlasswareItem>('glassware_inventory', '/api/db/glassware');

  const { data: equipmentList } = useSqlCollection<Equipment>('equipment', '/api/db/equipment');

  const [activeTab, setActiveTab] = useState<ActiveTab>('stock');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [sortField, setSortField] = useState<GlasswareSortField>('default');
  const [sortDirection, setSortDirection] = useState<GlasswareSortDirection>('asc');
  const [catalogCategory, setCatalogCategory] = useState<GlasswareCategoryId | 'all'>('all');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogSort, setCatalogSort] = useState<GlasswareCatalogSortOption>('default');
  const [catalogViewMode, setCatalogViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCapacities, setSelectedCapacities] = useState<Record<string, string>>({});

  // UI feedback & modals
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<{
    template: GlasswareCatalogTemplate;
    item?: GlasswareItem;
  } | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isSmartAIModalOpen, setIsSmartAIModalOpen] = useState(false);
  const [smartAIInitialQuery, setSmartAIInitialQuery] = useState('');
  const [customModels, setCustomModels] = useState<GlasswareCatalogTemplate[]>([]);
  const [customStudioImages, setCustomStudioImages] = useState<GlasswareStudioLibraryItem[]>([]);
  const [editingItem, setEditingItem] = useState<GlasswareItem | null>(null);
  const [quickTemplateSearch, setQuickTemplateSearch] = useState('');
  const [selectedQuickTemplateId, setSelectedQuickTemplateId] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [isBulkConfirmOpen, setIsBulkConfirmOpen] = useState(false);
  const [isBulkUpdating, setIsBulkUpdating] = useState(false);
  const [bulkProgress, setBulkProgress] = useState<{
    current: number;
    total: number;
    successCount: number;
    failCount: number;
    currentLabel?: string;
  }>({ current: 0, total: 0, successCount: 0, failCount: 0, currentLabel: '' });
  const [smartUpdateError, setSmartUpdateError] = useState<{
    message: string;
    code?: string;
  } | null>(null);
  const [smartReviewTarget, setSmartReviewTarget] = useState<{
    item: GlasswareItem;
    suggestion: GlasswareSmartSuggestion;
  } | null>(null);
  const [smartRowLoadingId, setSmartRowLoadingId] = useState<string | null>(null);
  const [isSavingSmartReview, setIsSavingSmartReview] = useState(false);
  const [imagePickerState, setImagePickerState] = useState<{
    target: GlasswareImageEditTarget;
    stockItem?: GlasswareItem;
    catalogTemplate?: GlasswareCatalogTemplate;
  } | null>(null);
  const [isSavingImagePicker, setIsSavingImagePicker] = useState(false);
  const [smartImageLoadingKey, setSmartImageLoadingKey] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastClickedIndexRef = useRef<number | null>(null);
  const syncedAutoModelIdsRef = useRef<Set<string>>(new Set());
  const cancelBulkRef = useRef(false);

  const [formState, setFormState] = useState<{
    nameAr: string;
    designationFr: string;
    type: string;
    unit: string;
    quantity: number;
    status: GlasswareStatus;
    location: string;
    notes: string;
    imageKey?: GlasswareImageKey;
    imageUrl?: string;
  }>({
    nameAr: '',
    designationFr: '',
    type: 'بيشر',
    unit: 'قطعة',
    quantity: 1,
    status: 'جيدة',
    location: 'خزانة الزجاجيات — الرف A1',
    notes: '',
    imageKey: undefined,
    imageUrl: '',
  });

  const showToast = (type: 'success' | 'error' | 'info', message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast(prev => (prev?.message === message ? null : prev));
    }, 4000);
  };

  useEffect(() => {
    let cancelled = false;
    getCustomGlasswareModels()
      .then(models => {
        if (!cancelled && Array.isArray(models)) {
          setCustomModels(models);
        }
      })
      .catch(err => console.warn('Failed to load custom glassware models:', err));
    getCustomStudioImages()
      .then(studioImages => {
        if (!cancelled && Array.isArray(studioImages)) {
          setCustomStudioImages(studioImages);
        }
      })
      .catch(err => console.warn('Failed to load custom studio images:', err));
    return () => {
      cancelled = true;
    };
  }, []);

  // Glassware items currently stored inside Equipment table (type === 'glassware')
  const glasswareInEquipment = useMemo(
    () => (equipmentList || []).filter(e => e.type === 'glassware'),
    [equipmentList]
  );

  // Unified Illustrated Models List: Custom/AI + Base Catalog + Auto-detected missing models
  const fullCatalog = useMemo(
    () =>
      mergeGlasswareCatalog(
        GLASSWARE_CATALOG,
        customModels,
        items,
        glasswareInEquipment,
        (key) => resolveImageForGlasswareKey(key, customStudioImages)
      ),
    [customModels, items, glasswareInEquipment, customStudioImages]
  );

  const quickFillList = useMemo(() => buildQuickFillList(fullCatalog), [fullCatalog]);

  const autoDetectedModels = useMemo(
    () => fullCatalog.filter(m => m.isAutoDetected),
    [fullCatalog]
  );

  // Automatically persist any newly auto-detected missing models into the saved models list
  useEffect(() => {
    if (loading || autoDetectedModels.length === 0) return;
    const savedIds = new Set(customModels.map(m => m.id));
    const unsavedAuto = autoDetectedModels.filter(
      m => !savedIds.has(m.id) && !syncedAutoModelIdsRef.current.has(m.id)
    );
    if (unsavedAuto.length === 0) return;

    unsavedAuto.forEach(m => syncedAutoModelIdsRef.current.add(m.id));
    saveCustomGlasswareModelsBulk(unsavedAuto)
      .then(saved => {
        if (saved.length > 0) {
          setCustomModels(prev => {
            const map = new Map(prev.map(m => [m.id, m]));
            saved.forEach(m => map.set(m.id, m));
            return Array.from(map.values());
          });
        }
      })
      .catch(err => console.warn('Auto-sync missing glassware models warning:', err));
  }, [loading, autoDetectedModels, customModels]);

  const handleSelectSortField = (field: GlasswareSortField) => {
    if (field === 'default') {
      setSortField('default');
      setSortDirection('asc');
      return;
    }
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection(field === 'quantity' ? 'desc' : 'asc');
    }
  };

  // Filtered and sorted stock items
  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = items.filter(item => {
      const matchesSearch =
        !q ||
        (item.nameAr || '').toLowerCase().includes(q) ||
        (item.designationFr || '').toLowerCase().includes(q) ||
        (item.type || '').toLowerCase().includes(q) ||
        (item.location || '').toLowerCase().includes(q);
      const matchesType = !filterType || item.type === filterType;
      const matchesStatus = !filterStatus || item.status === filterStatus;
      return matchesSearch && matchesType && matchesStatus;
    });
    return sortGlasswareItems(filtered, sortField, sortDirection);
  }, [items, searchTerm, filterType, filterStatus, sortField, sortDirection]);

  // Category counts for catalog tabs
  const catalogCategoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: fullCatalog.length };
    for (const tpl of fullCatalog) {
      counts[tpl.category] = (counts[tpl.category] || 0) + 1;
    }
    return counts;
  }, [fullCatalog]);

  // Filtered and sorted catalog items
  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    const filtered = fullCatalog.filter(tpl => {
      const matchesCategory = catalogCategory === 'all' || tpl.category === catalogCategory;
      const matchesQuery =
        !q ||
        tpl.nameAr.toLowerCase().includes(q) ||
        tpl.designationFr.toLowerCase().includes(q) ||
        tpl.type.toLowerCase().includes(q) ||
        tpl.material.toLowerCase().includes(q) ||
        tpl.primaryUses.toLowerCase().includes(q) ||
        tpl.capacities.some(c => c.toLowerCase().includes(q)) ||
        tpl.keywords.some(k => k.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });

    return sortGlasswareCatalog(filtered, catalogSort, (tpl) => {
      const tplNorm = normalizeGlasswareKey(tpl.nameAr);
      return items.filter(
        (i) =>
          (i.nameAr || '').includes(tpl.nameAr) ||
          (tplNorm && normalizeGlasswareKey(i.nameAr) === tplNorm)
      ).length;
    });
  }, [fullCatalog, catalogCategory, catalogSearch, catalogSort, items]);

  // KPI metrics
  const totalTypes = items.length;
  const totalQuantity = useMemo(
    () => items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0),
    [items]
  );
  const goodPieces = useMemo(
    () =>
      items
        .filter(i => i.status === 'جيدة')
        .reduce((sum, i) => sum + (Number(i.quantity) || 0), 0),
    [items]
  );
  const issueItemsCount = useMemo(
    () => items.filter(i => i.status !== 'جيدة').length,
    [items]
  );

  const uniqueTypes = useMemo(
    () => Array.from(new Set(items.map(i => i.type).filter(Boolean))),
    [items]
  );

  const groupedQuickFillModels = useMemo(() => {
    const q = quickTemplateSearch.trim().toLowerCase();
    const filtered = q
      ? quickFillList.filter(
          m =>
            m.nameAr.toLowerCase().includes(q) ||
            m.designationFr.toLowerCase().includes(q) ||
            m.type.toLowerCase().includes(q) ||
            m.capacity.toLowerCase().includes(q) ||
            m.categoryAr.toLowerCase().includes(q)
        )
      : quickFillList;

    const groups = new Map<string, GlasswareQuickFillModel[]>();
    for (const model of filtered) {
      const list = groups.get(model.categoryAr) || [];
      list.push(model);
      groups.set(model.categoryAr, list);
    }
    return Array.from(groups.entries());
  }, [quickFillList, quickTemplateSearch]);

  const selectedQuickModel = useMemo(
    () => quickFillList.find(m => m.id === selectedQuickTemplateId),
    [quickFillList, selectedQuickTemplateId]
  );

  const modalPreviewImage = useMemo(
    () =>
      resolveGlasswareImage(
        formState.nameAr,
        formState.designationFr,
        formState.type,
        selectedQuickTemplateId || undefined,
        fullCatalog,
        formState.imageUrl,
        formState.imageKey,
        customStudioImages
      ),
    [
      formState.nameAr,
      formState.designationFr,
      formState.type,
      formState.imageUrl,
      formState.imageKey,
      selectedQuickTemplateId,
      fullCatalog,
      customStudioImages,
    ]
  );

  const customTemplateMap = useMemo(() => {
    const map: Record<string, GlasswareCatalogTemplate> = {};
    for (const item of items) {
      if (!item.id) continue;
      const baseMatched = findGlasswareCatalogMatch(
        item.nameAr,
        item.designationFr,
        item.type,
        fullCatalog
      );
      const resolvedImg = resolveGlasswareItemImage(item, fullCatalog, customStudioImages);
      map[item.id] = {
        ...baseMatched,
        imageKey: item.imageKey || baseMatched.imageKey,
        image: resolvedImg || baseMatched.image,
      };
    }
    return map;
  }, [items, fullCatalog, customStudioImages]);

  const openAddModal = () => {
    setEditingItem(null);
    setQuickTemplateSearch('');
    setSelectedQuickTemplateId('');
    setFormState({
      nameAr: '',
      designationFr: '',
      type: 'بيشر',
      unit: 'قطعة',
      quantity: 1,
      status: 'جيدة',
      location: 'خزانة الزجاجيات — الرف A1',
      notes: '',
      imageKey: undefined,
      imageUrl: '',
    });
    setIsFormModalOpen(true);
  };

  const openEditModal = (item: GlasswareItem) => {
    setEditingItem(item);
    setQuickTemplateSearch('');
    setSelectedQuickTemplateId('');
    setFormState({
      nameAr: item.nameAr || '',
      designationFr: item.designationFr || '',
      type: item.type || 'أخرى',
      unit: item.unit || 'قطعة',
      quantity: Number(item.quantity) || 0,
      status: item.status || 'جيدة',
      location: item.location || 'خزانة الزجاجيات',
      notes: item.notes || '',
      imageKey: item.imageKey,
      imageUrl: item.imageUrl || '',
    });
    setIsFormModalOpen(true);
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.nameAr.trim()) {
      showToast('error', 'يرجى إدخال التسمية بالعربية على الأقل.');
      return;
    }
    setIsBusy(true);
    try {
      const payload: Partial<GlasswareItem> = {
        nameAr: formState.nameAr,
        designationFr: formState.designationFr,
        type: formState.type,
        unit: formState.unit,
        quantity: formState.quantity,
        status: formState.status,
        location: formState.location,
        notes: formState.notes,
        imageKey: formState.imageKey,
        imageUrl: formState.imageUrl || '',
      };
      if (editingItem) {
        await updateGlassware(editingItem.id, payload);
        showToast('success', `تم تحديث "${formState.nameAr}" في مخزن الزجاجيات.`);
      } else {
        await createGlassware(payload);
        showToast('success', `تمت إضافة "${formState.nameAr}" وفتح بطاقة مخزون لها.`);
      }
      invalidate();
      setIsFormModalOpen(false);
    } catch (err) {
      console.error(err);
      showToast('error', 'تعذر حفظ البيانات. حاول مرة أخرى.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleApplyTemplateToForm = (modelId: string) => {
    setSelectedQuickTemplateId(modelId);
    if (!modelId) return;
    const baseTplId = modelId.includes('__') ? modelId.split('__')[0] : modelId;
    const matchedTpl = fullCatalog.find(t => t.id === baseTplId);
    const quickModel = quickFillList.find(m => m.id === modelId);
    if (quickModel) {
      setFormState(prev => ({
        ...prev,
        nameAr: quickModel.nameAr,
        designationFr: quickModel.designationFr,
        type: quickModel.type,
        unit: quickModel.unit,
        quantity: quickModel.suggestedQuantity,
        location: quickModel.location,
        notes: quickModel.notes,
        imageKey: matchedTpl?.imageKey,
        imageUrl: matchedTpl?.image?.startsWith('data:') ? matchedTpl.image : '',
      }));
      return;
    }

    const tpl = fullCatalog.find(t => t.id === modelId);
    if (!tpl) return;
    setFormState(prev => ({
      ...prev,
      nameAr: `${tpl.nameAr} ${tpl.defaultCapacity}`,
      designationFr: `${tpl.designationFr} (${tpl.defaultCapacity})`,
      type: tpl.type,
      unit: tpl.defaultUnit,
      quantity: tpl.suggestedQuantity,
      location: tpl.defaultLocation,
      notes: tpl.careAndSafety,
      imageKey: tpl.imageKey,
      imageUrl: tpl.image?.startsWith('data:') ? tpl.image : '',
    }));
  };

  const openStockImagePicker = (item: GlasswareItem) => {
    const matched = findGlasswareCatalogMatch(
      item.nameAr,
      item.designationFr,
      item.type,
      fullCatalog
    );
    setImagePickerState({
      stockItem: item,
      target: {
        mode: 'stock',
        id: item.id,
        nameAr: item.nameAr || '',
        designationFr: item.designationFr || '',
        type: item.type || matched.type,
        location: item.location || matched.defaultLocation,
        notes: item.notes || '',
        currentImageKey: item.imageKey || matched.imageKey,
        currentImageUrl: item.imageUrl || '',
      },
    });
  };

  const openCatalogImagePicker = (tpl: GlasswareCatalogTemplate) => {
    setImagePickerState({
      catalogTemplate: tpl,
      target: {
        mode: 'catalog',
        id: tpl.id,
        nameAr: tpl.nameAr,
        designationFr: tpl.designationFr,
        type: tpl.type,
        category: tpl.category,
        location: tpl.defaultLocation,
        notes: tpl.careAndSafety,
        currentImageKey: tpl.imageKey,
        currentImageUrl: tpl.image?.startsWith('data:') ? tpl.image : '',
      },
    });
  };

  const openStudioLibraryWebModal = (initialSection: 'studio' | 'web' = 'web') => {
    setImagePickerState({
      target: {
        mode: 'library',
        nameAr: '',
        designationFr: '',
        type: '',
        initialSection,
      },
    });
  };

  const openFormImagePicker = () => {
    const matched = findGlasswareCatalogMatch(
      formState.nameAr,
      formState.designationFr,
      formState.type,
      fullCatalog
    );
    setImagePickerState({
      target: {
        mode: 'form',
        id: editingItem?.id,
        nameAr: formState.nameAr,
        designationFr: formState.designationFr,
        type: formState.type,
        location: formState.location,
        notes: formState.notes,
        currentImageKey: formState.imageKey || matched.imageKey,
        currentImageUrl: formState.imageUrl || '',
      },
    });
  };

  const handleSaveImagePicker = async (payload: GlasswareImageEditSavePayload) => {
    if (!imagePickerState) return;
    setIsSavingImagePicker(true);
    try {
      if (imagePickerState.target.mode === 'form') {
        setFormState(prev => ({
          ...prev,
          nameAr: payload.nameAr,
          designationFr: payload.designationFr,
          type: payload.type,
          location: payload.location ?? prev.location,
          notes: payload.notes ?? prev.notes,
          imageKey: payload.imageKey,
          imageUrl: payload.imageUrl || '',
        }));
        setImagePickerState(null);
        showToast('success', 'تم تحديث صورة ومعلومات المسودة بنجاح.');
        return;
      }

      if (imagePickerState.target.mode === 'stock' && imagePickerState.stockItem) {
        const item = imagePickerState.stockItem;
        const patch: Partial<GlasswareItem> = {
          nameAr: payload.nameAr,
          designationFr: payload.designationFr,
          type: payload.type,
          location: payload.location ?? item.location,
          notes: payload.notes ?? item.notes,
          imageKey: payload.imageKey,
          imageUrl: payload.imageUrl || '',
        };
        const updatedItem = await updateGlassware(item.id, patch);
        await invalidate();
        if (previewTemplate?.item?.id === item.id) {
          const nextImg = resolveGlasswareItemImage(
            { ...item, ...patch },
            fullCatalog,
            customStudioImages
          );
          setPreviewTemplate({
            template: { ...previewTemplate.template, imageKey: payload.imageKey, image: nextImg },
            item: { ...item, ...updatedItem, ...patch },
          });
        }
        setImagePickerState(null);
        showToast('success', `تم حفظ الصورة والمعلومات لـ "${payload.nameAr}".`);
        return;
      }

      if (imagePickerState.target.mode === 'catalog' && imagePickerState.catalogTemplate) {
        const tpl = imagePickerState.catalogTemplate;
        const nextCategory = payload.category || tpl.category;
        const nextCatLabel =
          GLASSWARE_CATEGORIES.find(c => c.id === nextCategory)?.label || tpl.categoryAr;
        const nextImage = payload.imageUrl?.trim()
          ? payload.imageUrl
          : resolveImageForGlasswareKey(payload.imageKey, customStudioImages);

        const updatedTpl: GlasswareCatalogTemplate = {
          ...tpl,
          nameAr: payload.nameAr,
          designationFr: payload.designationFr,
          type: payload.type,
          category: nextCategory,
          categoryAr: nextCatLabel,
          imageKey: payload.imageKey,
          image: nextImage,
          careAndSafety: payload.notes ?? tpl.careAndSafety,
          isCustom: true,
        };
        const saved = await saveCustomGlasswareModel(updatedTpl);
        setCustomModels(prev => [saved, ...prev.filter(m => m.id !== saved.id)]);
        if (previewTemplate?.template.id === tpl.id && !previewTemplate.item) {
          setPreviewTemplate({ template: saved });
        }
        setImagePickerState(null);
        showToast('success', `تم تحديث نموذج "${saved.nameAr}" وصورته في الدليل.`);
      }
    } catch (err) {
      console.error(err);
      showToast('error', 'تعذر حفظ الصورة والتعديلات.');
    } finally {
      setIsSavingImagePicker(false);
    }
  };

  const handleSmartImageUpdateForForm = async () => {
    setSmartUpdateError(null);
    setSmartImageLoadingKey('form');
    try {
      const matched = findGlasswareCatalogMatch(
        formState.nameAr,
        formState.designationFr,
        formState.type,
        fullCatalog
      );
      const res = await getGlasswareImageIntelligence({
        nameAr: formState.nameAr,
        designationFr: formState.designationFr,
        type: formState.type,
        notes: formState.notes,
        currentImageKey: formState.imageKey || matched.imageKey,
      });
      if (!res || !isValidGlasswareImageKey(res.imageKey)) {
        showToast('info', 'تعذر تحديد صورة أدق بالذكاء الاصطناعي لهذا الوصف.');
        return;
      }
      setFormState(prev => ({
        ...prev,
        imageKey: res.imageKey as GlasswareImageKey,
        imageUrl: '',
        ...(res.recommendedDesignationFr && !prev.designationFr.trim()
          ? { designationFr: res.recommendedDesignationFr }
          : {}),
        ...(res.recommendedType && (!prev.type.trim() || prev.type === 'أخرى')
          ? { type: res.recommendedType }
          : {}),
      }));
      showToast('success', `التحديث الذكي للصورة: ${res.reasonAr}`);
    } catch (err: any) {
      if (err instanceof AiServiceError) {
        setSmartUpdateError({ message: err.message, code: err.code });
        showToast('error', err.message);
      } else {
        showToast('error', 'حدث خطأ أثناء التحديث الذكي للصورة.');
      }
    } finally {
      setSmartImageLoadingKey(null);
    }
  };

  const handleSmartImageUpdateForItemOrTemplate = async (opts: {
    item?: GlasswareItem;
    template?: GlasswareCatalogTemplate;
  }) => {
    const keyId = opts.item ? `stock_${opts.item.id}` : `cat_${opts.template?.id}`;
    setSmartUpdateError(null);
    setSmartImageLoadingKey(keyId);
    try {
      if (opts.item) {
        const item = opts.item;
        const matched = findGlasswareCatalogMatch(
          item.nameAr,
          item.designationFr,
          item.type,
          fullCatalog
        );
        const res = await getGlasswareImageIntelligence({
          nameAr: item.nameAr,
          designationFr: item.designationFr,
          type: item.type,
          notes: item.notes,
          currentImageKey: item.imageKey || matched.imageKey,
        });
        if (!res || !isValidGlasswareImageKey(res.imageKey)) {
          showToast('info', 'لم يتم العثور على صورة أنسب حالياً.');
          return;
        }
        const nextKey = res.imageKey as GlasswareImageKey;
        const patch: Partial<GlasswareItem> = {
          imageKey: nextKey,
          imageUrl: '',
        };
        await updateGlassware(item.id, patch);
        await invalidate();
        if (previewTemplate?.item?.id === item.id) {
          setPreviewTemplate({
            template: {
              ...previewTemplate.template,
              imageKey: nextKey,
              image: resolveImageForGlasswareKey(nextKey),
            },
            item: { ...item, ...patch },
          });
        }
        showToast('success', `تم التحديث الذكي للصورة: ${res.reasonAr}`);
        return;
      }

      if (opts.template) {
        const tpl = opts.template;
        const res = await getGlasswareImageIntelligence({
          nameAr: tpl.nameAr,
          designationFr: tpl.designationFr,
          type: tpl.type,
          notes: tpl.primaryUses,
          currentImageKey: tpl.imageKey,
        });
        if (!res || !isValidGlasswareImageKey(res.imageKey)) {
          showToast('info', 'لم يتم العثور على صورة أنسب حالياً.');
          return;
        }
        const nextKey = res.imageKey as GlasswareImageKey;
        const saved = await saveCustomGlasswareModel({
          ...tpl,
          imageKey: nextKey,
          image: resolveImageForGlasswareKey(nextKey),
          isCustom: true,
        });
        setCustomModels(prev => [saved, ...prev.filter(m => m.id !== saved.id)]);
        if (previewTemplate?.template.id === tpl.id && !previewTemplate.item) {
          setPreviewTemplate({ template: saved });
        }
        showToast('success', `تم التحديث الذكي لصورة النموذج: ${res.reasonAr}`);
      }
    } catch (err: any) {
      if (err instanceof AiServiceError) {
        setSmartUpdateError({ message: err.message, code: err.code });
        showToast('error', err.message);
      } else {
        showToast('error', 'تعذر تشغيل التحديث الذكي للصورة.');
      }
    } finally {
      setSmartImageLoadingKey(null);
    }
  };

  const handleOpenSmartAI = (prefill = '') => {
    setSmartAIInitialQuery(prefill);
    setIsSmartAIModalOpen(true);
  };

  const handleConfirmSmartAI = async (result: {
    template: GlasswareCatalogTemplate;
    addToCatalog: boolean;
    addToStock: boolean;
    stockItem: Partial<GlasswareItem>;
  }) => {
    setIsBusy(true);
    try {
      if (result.addToCatalog) {
        const saved = await saveCustomGlasswareModel({
          ...result.template,
          isCustom: true,
          isAutoDetected: false,
        });
        setCustomModels(prev => [saved, ...prev.filter(m => m.id !== saved.id)]);
      }

      if (result.addToStock) {
        await createGlassware(result.stockItem);
        await invalidate();
      }

      const actions: string[] = [];
      if (result.addToCatalog) actions.push('قائمة النماذج المصورة');
      if (result.addToStock) actions.push('مخزن الزجاجيات وبطاقات المخزون');
      showToast('success', `تمت إضافة "${result.template.nameAr}" إلى ${actions.join(' و')}.`);
    } finally {
      setIsBusy(false);
    }
  };

  const handleDeleteCustomModel = async (tpl: GlasswareCatalogTemplate) => {
    setIsBusy(true);
    try {
      const isBuiltInBase = GLASSWARE_CATALOG.some(b => b.id === tpl.id);
      await deleteCustomGlasswareModel(tpl.id);
      setCustomModels(prev => prev.filter(m => m.id !== tpl.id));
      if (isBuiltInBase) {
        const baseModel = GLASSWARE_CATALOG.find(b => b.id === tpl.id);
        if (baseModel && previewTemplate?.template.id === tpl.id && !previewTemplate.item) {
          setPreviewTemplate({ template: baseModel });
        }
        showToast('success', `تمت استعادة الصورة والمواصفات الافتراضية للنموذج "${tpl.nameAr}".`);
      } else {
        if (previewTemplate?.template.id === tpl.id && !previewTemplate.item) {
          setPreviewTemplate(null);
        }
        showToast('success', `تم حذف النموذج "${tpl.nameAr}" من قائمة النماذج المخصصة.`);
      }
    } catch {
      showToast('error', 'تعذر حذف النموذج أو استعادة الافتراضي.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleAddCatalogTemplateToStock = async (tpl: GlasswareCatalogTemplate) => {
    const chosenCap = selectedCapacities[tpl.id] || tpl.defaultCapacity;
    const fullNameAr = chosenCap && chosenCap !== 'قياسي' && !tpl.nameAr.includes(chosenCap)
      ? `${tpl.nameAr} ${chosenCap}`
      : tpl.nameAr;
    const fullNameFr = chosenCap && chosenCap !== 'قياسي' && !tpl.designationFr.includes(chosenCap)
      ? `${tpl.designationFr} (${chosenCap})`
      : tpl.designationFr;

    setIsBusy(true);
    try {
      await createGlassware({
        nameAr: fullNameAr,
        designationFr: fullNameFr,
        type: tpl.type,
        unit: tpl.defaultUnit,
        quantity: tpl.suggestedQuantity,
        status: 'جيدة',
        location: tpl.defaultLocation,
        notes: `${tpl.material} · ${tpl.thermalResistance}`,
        imageKey: tpl.imageKey,
        ...(tpl.image?.startsWith('data:') ? { imageUrl: tpl.image } : {}),
      });
      invalidate();
      showToast('success', `تمت إضافة "${fullNameAr}" إلى مخزن الزجاجيات بنجاح.`);
    } catch (err) {
      console.error(err);
      showToast('error', 'تعذر إضافة النموذج إلى المخزن.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleSeedCatalog = async () => {
    setIsBusy(true);
    try {
      const missingTemplates = findMissingStockTemplates(fullCatalog, items);
      const toAdd = missingTemplates.map(tpl => ({
        nameAr:
          tpl.defaultCapacity && tpl.defaultCapacity !== 'قياسي' && !tpl.nameAr.includes(tpl.defaultCapacity)
            ? `${tpl.nameAr} ${tpl.defaultCapacity}`
            : tpl.nameAr,
        designationFr:
          tpl.defaultCapacity && tpl.defaultCapacity !== 'قياسي' && !tpl.designationFr.includes(tpl.defaultCapacity)
            ? `${tpl.designationFr} (${tpl.defaultCapacity})`
            : tpl.designationFr,
        type: tpl.type,
        unit: tpl.defaultUnit,
        quantity: tpl.suggestedQuantity,
        status: 'جيدة' as GlasswareStatus,
        location: tpl.defaultLocation,
        notes: `${tpl.material} · ${tpl.thermalResistance}`,
        imageKey: tpl.imageKey,
        ...(tpl.image?.startsWith('data:') ? { imageUrl: tpl.image } : {}),
      }));

      if (toAdd.length === 0) {
        showToast('info', 'جميع النماذج القياسية المصورة مضافة مسبقاً في المخزن.');
        setIsBusy(false);
        return;
      }

      await createGlasswareBulk(toAdd);
      invalidate();
      showToast('success', `تمت إضافة ${toAdd.length} نموذجاً ناقصاً إلى مخزن الزجاجيات.`);
    } catch (err) {
      console.error(err);
      showToast('error', 'حدث خطأ أثناء إضافة النماذج القياسية.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleImportFromEquipment = async () => {
    if (glasswareInEquipment.length === 0) {
      showToast('info', 'لا توجد أصناف مصنفة كزجاجيات في سجل التجهيزات العام.');
      return;
    }

    setIsBusy(true);
    try {
      const existingNames = new Set(items.map(i => (i.nameAr || '').trim().toLowerCase()));
      const candidates = glasswareInEquipment.filter(eq => {
        const displayName = (eq.smartNameAr || eq.name || '').trim().toLowerCase();
        return displayName && !existingNames.has(displayName);
      });

      if (candidates.length === 0) {
        showToast('info', 'جميع الزجاجيات المسجلة في سجل التجهيزات موجودة بالفعل في مخزن الزجاجيات.');
        setIsBusy(false);
        return;
      }

      const payload: Partial<GlasswareItem>[] = candidates.map(eq => {
        const matched = findGlasswareCatalogMatch(
          eq.smartNameAr || eq.name,
          eq.name,
          undefined,
          fullCatalog
        );
        const mappedStatus: GlasswareStatus =
          eq.status === 'broken' || eq.status === 'written_off'
            ? 'مكسورة'
            : eq.status === 'missing'
            ? 'مفقودة'
            : eq.status === 'maintenance' || eq.status === 'needs_inspection'
            ? 'تحتاج إصلاح'
            : 'جيدة';

        return {
          nameAr: eq.smartNameAr || eq.name || matched.nameAr,
          designationFr: matched.designationFr,
          type: matched.type,
          unit: 'قطعة',
          quantity: Number(eq.totalQuantity) || 1,
          status: mappedStatus,
          location: eq.location || matched.defaultLocation,
          notes: eq.notes || `مستورد من سجل العتاد · ${matched.material}`,
          imageKey: matched.imageKey,
        };
      });

      await createGlasswareBulk(payload);
      invalidate();
      showToast('success', `تم استيراد ${payload.length} صنف زجاجيات إلى مخزن الزجاجيات وبطاقات المخزون.`);
    } catch (err) {
      console.error(err);
      showToast('error', 'فشل استيراد الزجاجيات من سجل التجهيزات.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleAdjustQuantity = async (item: GlasswareItem, delta: number) => {
    const nextQty = Math.max(0, (Number(item.quantity) || 0) + delta);
    try {
      await updateGlassware(item.id, { quantity: nextQty });
      invalidate();
    } catch {
      showToast('error', 'تعذر تحديث الكمية.');
    }
  };

  const handleInlineStatusChange = async (item: GlasswareItem, status: GlasswareStatus) => {
    try {
      await updateGlassware(item.id, { status });
      invalidate();
    } catch {
      showToast('error', 'تعذر تحديث الحالة.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!confirmDeleteId) return;
    setIsBusy(true);
    try {
      await deleteGlassware(confirmDeleteId);
      setSelectedIds(prev => prev.filter(id => id !== confirmDeleteId));
      await invalidate();
      showToast('success', 'تم حذف الصنف من مخزن الزجاجيات.');
    } catch {
      showToast('error', 'تعذر حذف الصنف.');
    } finally {
      setIsBusy(false);
      setConfirmDeleteId(null);
    }
  };

  // Multi-select helpers
  const activeSelectedIds = useMemo(() => {
    const validIds = new Set(items.map(i => i.id));
    return selectedIds.filter(id => validIds.has(id));
  }, [items, selectedIds]);

  const selectedItems = useMemo(() => {
    const set = new Set(activeSelectedIds);
    return items.filter(i => set.has(i.id));
  }, [items, activeSelectedIds]);

  const missingGlasswareCount = useMemo(
    () => items.filter(isGlasswareMissingInfo).length,
    [items]
  );

  const cancelBulkSmartUpdate = () => {
    cancelBulkRef.current = true;
    showToast('info', 'جاري إيقاف التحديث الذكي بعد انتهاء الدفعة الحالية...');
  };

  const handleRunBulkSmartUpdate = async (
    options: GlasswareSmartUpdateOptions = { scope: 'missing', overwriteExisting: false }
  ) => {
    setIsBulkConfirmOpen(false);
    setSmartUpdateError(null);

    const targets = selectGlasswareSmartUpdateTargets(items, activeSelectedIds, options.scope);
    if (targets.length === 0) {
      showToast('info', 'لا توجد زجاجيات تحتاج إلى تحديث ضمن النطاق المحدد.');
      return;
    }

    cancelBulkRef.current = false;
    setIsBulkUpdating(true);
    setBulkProgress({
      current: 0,
      total: targets.length,
      successCount: 0,
      failCount: 0,
      currentLabel: targets[0]?.nameAr || targets[0]?.designationFr || '',
    });

    let successCount = 0;
    let failCount = 0;
    let processedCount = 0;
    let stoppedByAuthOrQuota = false;

    const BATCH_SIZE = 10;

    for (let i = 0; i < targets.length; i += BATCH_SIZE) {
      if (cancelBulkRef.current) break;

      const chunk = targets.slice(i, i + BATCH_SIZE);
      const firstLabel = chunk[0]?.nameAr || chunk[0]?.designationFr || '';
      setBulkProgress({
        current: processedCount,
        total: targets.length,
        successCount,
        failCount,
        currentLabel: `${firstLabel}${chunk.length > 1 ? ` (+${chunk.length - 1})` : ''}`,
      });

      const suggestionMap = new Map<string, GlasswareSmartSuggestion>();

      try {
        const aiResults = await getGlasswareBatchIntelligence(
          chunk.map((item) => ({
            id: item.id,
            nameAr: item.nameAr,
            designationFr: item.designationFr,
            type: item.type,
            notes: item.notes,
            imageKey: item.imageKey,
          }))
        );
        if (Array.isArray(aiResults)) {
          aiResults.forEach((resItem) => {
            if (resItem?.id) {
              const safeImgKey =
                resItem.imageKey && isValidGlasswareImageKey(resItem.imageKey)
                  ? (resItem.imageKey as GlasswareImageKey)
                  : undefined;
              suggestionMap.set(resItem.id, {
                ...resItem,
                imageKey: safeImgKey,
              });
            }
          });
        }
      } catch (error: any) {
        if (error instanceof AiServiceError) {
          stoppedByAuthOrQuota = true;
          failCount += targets.length - processedCount;
          setSmartUpdateError({
            message: error.message,
            code: error.code,
          });
          showToast('error', error.message);
          break;
        }
      }

      const updatesToPersist: { id: string; data: Partial<GlasswareItem> }[] = [];
      for (const item of chunk) {
        const suggestion =
          suggestionMap.get(item.id) ||
          buildGlasswareCatalogFallbackSuggestion(item, fullCatalog);
        if (suggestion) {
          const patch = buildGlasswareSmartUpdatePatch(
            item,
            suggestion,
            options.overwriteExisting,
            { updateImages: options.updateImages !== false }
          );
          if (hasGlasswarePatchChanges(item, patch)) {
            updatesToPersist.push({ id: item.id, data: patch });
          }
          successCount++;
        } else {
          failCount++;
        }
        processedCount++;
      }

      if (updatesToPersist.length > 0) {
        try {
          await updateGlasswareBulk(updatesToPersist);
        } catch (persistErr) {
          console.error('Error persisting bulk glassware batch:', persistErr);
        }
      }

      setBulkProgress({
        current: processedCount,
        total: targets.length,
        successCount,
        failCount,
        currentLabel: firstLabel,
      });

      if (i + BATCH_SIZE < targets.length && !cancelBulkRef.current) {
        await new Promise((resolve) => setTimeout(resolve, 650));
      }
    }

    try {
      await invalidate();
    } catch {
      // Non-blocking cache refresh
    }

    setIsBulkUpdating(false);

    if (!stoppedByAuthOrQuota) {
      if (cancelBulkRef.current) {
        showToast('info', `تم إيقاف التحديث الذكي. تم تحديث ${successCount} صنف بنجاح.`);
      } else if (failCount === 0) {
        showToast('success', `اكتمل التحديث الذكي بنجاح لـ ${successCount} صنف من الزجاجيات.`);
      } else {
        showToast(
          'info',
          `اكتمل التحديث الذكي: ${successCount} صنف بنجاح، وتعذر تحديث ${failCount} صنف.`
        );
      }
    }
  };

  const handleRowSmartUpdate = async (item: GlasswareItem) => {
    setSmartUpdateError(null);
    setSmartRowLoadingId(item.id);
    try {
      const batchRes = await getGlasswareBatchIntelligence([
        {
          id: item.id,
          nameAr: item.nameAr,
          designationFr: item.designationFr,
          type: item.type,
          notes: item.notes,
          imageKey: item.imageKey,
        },
      ]);
      const rawAi = batchRes?.find((r) => r.id === item.id) || batchRes?.[0];
      const aiSuggestion: GlasswareSmartSuggestion | null = rawAi
        ? {
            ...rawAi,
            imageKey:
              rawAi.imageKey && isValidGlasswareImageKey(rawAi.imageKey)
                ? (rawAi.imageKey as GlasswareImageKey)
                : undefined,
          }
        : buildGlasswareCatalogFallbackSuggestion(item, fullCatalog);

      if (!aiSuggestion) {
        showToast('info', 'تعذر الحصول على اقتراحات تحديث لهذا الصنف حالياً.');
        return;
      }

      setSmartReviewTarget({ item, suggestion: aiSuggestion });
    } catch (error: any) {
      if (error instanceof AiServiceError) {
        setSmartUpdateError({ message: error.message, code: error.code });
        showToast('error', error.message);
      } else {
        showToast('error', 'حدث خطأ أثناء طلب التحديث الذكي للصنف.');
      }
    } finally {
      setSmartRowLoadingId(null);
    }
  };

  const handleApproveSmartReview = async (itemId: string, patch: GlasswareSmartPatch) => {
    setIsSavingSmartReview(true);
    try {
      await updateGlassware(itemId, patch);
      await invalidate();
      setSmartReviewTarget(null);
      showToast('success', `تم حفظ التحديث الذكي للصنف "${patch.nameAr}".`);
    } catch (err) {
      console.error(err);
      showToast('error', 'تعذر حفظ التحديث الذكي.');
    } finally {
      setIsSavingSmartReview(false);
    }
  };

  const isAllFilteredSelected =
    filteredItems.length > 0 && filteredItems.every(item => activeSelectedIds.includes(item.id));
  const isSomeFilteredSelected =
    filteredItems.some(item => activeSelectedIds.includes(item.id)) && !isAllFilteredSelected;

  const handleToggleSelectAllFiltered = () => {
    const filteredIdSet = new Set(filteredItems.map(i => i.id));
    if (isAllFilteredSelected) {
      setSelectedIds(prev => prev.filter(id => !filteredIdSet.has(id)));
    } else {
      setSelectedIds(prev => Array.from(new Set([...prev, ...filteredItems.map(i => i.id)])));
    }
  };

  const handleToggleSelectRow = (id: string, index: number, shiftKey = false) => {
    if (shiftKey && lastClickedIndexRef.current !== null && filteredItems[lastClickedIndexRef.current]) {
      const start = Math.min(lastClickedIndexRef.current, index);
      const end = Math.max(lastClickedIndexRef.current, index);
      const rangeIds = filteredItems.slice(start, end + 1).map(i => i.id);
      const isCurrentlySelected = activeSelectedIds.includes(id);
      setSelectedIds(prev => {
        if (isCurrentlySelected) {
          const removeSet = new Set(rangeIds);
          return prev.filter(itemId => !removeSet.has(itemId));
        }
        return Array.from(new Set([...prev, ...rangeIds]));
      });
    } else {
      setSelectedIds(prev =>
        prev.includes(id) ? prev.filter(itemId => itemId !== id) : [...prev, id]
      );
    }
    lastClickedIndexRef.current = index;
  };

  const handleQuickSelectOption = (mode: string) => {
    if (!mode) return;
    if (mode === 'all') {
      setSelectedIds(filteredItems.map(i => i.id));
    } else if (mode === 'all_store') {
      setSelectedIds(items.map(i => i.id));
    } else if (mode === 'good') {
      setSelectedIds(filteredItems.filter(i => i.status === 'جيدة').map(i => i.id));
    } else if (mode === 'damaged') {
      setSelectedIds(filteredItems.filter(i => i.status !== 'جيدة').map(i => i.id));
    } else if (mode === 'invert') {
      const current = new Set(activeSelectedIds);
      setSelectedIds(filteredItems.filter(i => !current.has(i.id)).map(i => i.id));
    } else if (mode === 'none') {
      setSelectedIds([]);
    }
  };

  const handleBulkDeleteConfirm = async () => {
    if (activeSelectedIds.length === 0) {
      setConfirmBulkDelete(false);
      return;
    }
    setIsBusy(true);
    try {
      const count = activeSelectedIds.length;
      await deleteGlasswareBulk(activeSelectedIds);
      setSelectedIds([]);
      await invalidate();
      showToast('success', `تم حذف ${count} صنف من مخزن الزجاجيات بنجاح.`);
    } catch (err) {
      console.error(err);
      showToast('error', 'تعذر حذف العناصر المحددة.');
    } finally {
      setIsBusy(false);
      setConfirmBulkDelete(false);
    }
  };

  const handlePrintStockCards = async (targetItems: Partial<GlasswareItem>[], title?: string) => {
    if (targetItems.length === 0) {
      showToast('info', 'لا توجد عناصر لطباعة بطاقات المخزون الخاصة بها.');
      return;
    }
    const cardSchoolInfo = await resolveGlasswareCardSchoolInfo({
      schoolName,
      directorate,
      commune,
      academicYear,
      fiscalYear,
      jobTitle,
      userGrade: userProfile?.grade,
      educationLevel: userProfile?.educationLevel || educationLevel,
      schoolLogo,
    });
    openPrintPreview(
      createGlasswarePrintPreviewData({
        items: targetItems,
        schoolInfo: cardSchoolInfo,
        title: title || `بطاقات مخزون الزجاجيات (${targetItems.length} صنف)`,
        customTemplateMap,
      })
    );
  };

  const getReportConfig = () => {
    const headers = [
      'رقم',
      'التسمية بالعربية',
      'التسمية بالفرنسية (Désignation)',
      'الصنف',
      'الوحدة',
      'الكمية',
      'الحالة',
      'مكان الحفظ',
      'ملاحظات',
    ];
    const rows = filteredItems.map((item, idx) => [
      idx + 1,
      item.nameAr || '—',
      item.designationFr || '—',
      item.type || '—',
      item.unit || 'قطعة',
      item.quantity ?? 0,
      item.status || 'جيدة',
      item.location || 'خزانة الزجاجيات',
      item.notes || '—',
    ]);
    return {
      title: 'سجل مخزن الزجاجيات وبطاقات المخزون',
      subtitle: 'وزارة التربية الوطنية — مخبر العلوم الفيزيائية و العلوم الطبيعية التعليمية (الزجاجيات لا تُرقّم في الجرد الدائم)',
      schoolInfo: {
        school: schoolName,
        directorate,
        commune,
        laboratory: 'مخزن الزجاجيات المخبرية',
      },
      headers,
      rows,
      orientation: 'l' as const,
      summaryCards: [
        { label: 'أصناف الزجاجيات', value: totalTypes },
        { label: 'إجمالي القطع', value: totalQuantity },
        { label: 'القطع السليمة', value: goodPieces },
        { label: 'أصناف تالفة / مفقودة', value: issueItemsCount },
      ],
      showSignatures: true,
      notes: 'تخضع الزجاجيات المخبرية لنظام بطاقات المخزون والمتابعة الدورية للكسور.',
    };
  };

  const handlePrintTable = () => {
    const cfg = getReportConfig();
    openPrintPreview({
      title: cfg.title,
      subtitle: `${formatSchoolWithCommune(schoolName, commune)} · ${academicYear || getCurrentAcademicYear()}`,
      type: 'table',
      suggestedOrientation: 'landscape',
      headers: cfg.headers,
      rows: cfg.rows,
      summaryCards: cfg.summaryCards,
    });
  };

  const handleExportPDF = async () => {
    const cfg = getReportConfig();
    await PDFService.exportLabReportPDF({
      ...cfg,
      fileName: `glassware_stock_${new Date().toISOString().split('T')[0]}.pdf`,
      save: true,
    });
  };

  const handlePreviewPDF = async () => {
    const cfg = getReportConfig();
    const doc = await PDFService.exportLabReportPDF({ ...cfg, save: false });
    openPdfPreview({
      file: doc.output('blob'),
      title: cfg.title,
      fileName: `glassware_stock_${new Date().toISOString().split('T')[0]}.pdf`,
      category: 'مخزن الزجاجيات',
    });
  };

  const handleExportWord = () => {
    const cfg = getReportConfig();
    PDFService.exportLabReportWord({
      ...cfg,
      fileName: `glassware_stock_${new Date().toISOString().split('T')[0]}.doc`,
    });
  };

  const handleExportExcel = (onlySelected = false) => {
    const list = onlySelected && selectedItems.length > 0 ? selectedItems : filteredItems;
    const dataToExport = list.map((item, idx) => ({
      الرقم: idx + 1,
      'التسمية بالعربية': item.nameAr,
      'Désignation (FR)': item.designationFr,
      الصنف: item.type,
      الوحدة: item.unit,
      الكمية: item.quantity,
      الحالة: item.status,
      'مكان الحفظ': item.location,
      ملاحظات: item.notes,
      'مفتاح الصورة': item.imageKey || '',
    }));
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    ws['!cols'] = [
      { wch: 6 },
      { wch: 28 },
      { wch: 36 },
      { wch: 16 },
      { wch: 10 },
      { wch: 10 },
      { wch: 14 },
      { wch: 24 },
      { wch: 28 },
      { wch: 22 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'مخزن الزجاجيات');
    XLSX.writeFile(wb, `مخزن_الزجاجيات_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async evt => {
      try {
        const wb = XLSX.read(evt.target?.result, { type: 'binary' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<Record<string, any>>(ws);
        if (!rows.length) {
          showToast('info', 'الملف فارغ ولا يحتوي على صفوف صالحة.');
          return;
        }
        const mapped: Partial<GlasswareItem>[] = rows
          .map(r => {
            const nameAr =
              r['التسمية بالعربية'] || r['الاسم'] || r['تعيين الشيء'] || r['nameAr'] || '';
            const designationFr =
              r['Désignation (FR)'] || r['التسمية بالفرنسية'] || r['designationFr'] || '';
            if (!nameAr && !designationFr) return null;
            const matched = findGlasswareCatalogMatch(
              String(nameAr),
              String(designationFr),
              undefined,
              fullCatalog
            );
            const rawImageKey = String(r['مفتاح الصورة'] || r['imageKey'] || '').trim();
            return {
              nameAr: String(nameAr || matched.nameAr),
              designationFr: String(designationFr || matched.designationFr),
              type: String(r['الصنف'] || r['النوع'] || matched.type),
              unit: String(r['الوحدة'] || matched.defaultUnit),
              quantity: Number(r['الكمية'] ?? 1) || 0,
              status: (r['الحالة'] as GlasswareStatus) || 'جيدة',
              location: String(r['مكان الحفظ'] || r['الموقع'] || matched.defaultLocation),
              notes: String(r['ملاحظات'] || ''),
              imageKey: isValidGlasswareImageKey(rawImageKey) ? rawImageKey : matched.imageKey,
            };
          })
          .filter(Boolean) as Partial<GlasswareItem>[];

        if (mapped.length === 0) {
          showToast('error', 'لم يتم العثور على أعمدة صالحة للاستيراد.');
          return;
        }
        await createGlasswareBulk(mapped);
        invalidate();
        showToast('success', `تم استيراد ${mapped.length} صنف زجاجيات بنجاح.`);
      } catch (err) {
        console.error(err);
        showToast('error', 'تعذر قراءة ملف Excel.');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-24 space-y-6 font-sans" dir="rtl">
      {/* Toast notification */}
      {toast && (
        <div
          className={cn(
            'fixed bottom-6 start-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-lg text-sm font-bold max-w-md transition-all',
            toast.type === 'success' &&
              'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-100 dark:border-emerald-800',
            toast.type === 'error' &&
              'bg-rose-50 text-rose-900 border-rose-200 dark:bg-rose-950 dark:text-rose-100 dark:border-rose-800',
            toast.type === 'info' &&
              'bg-sky-50 text-sky-900 border-sky-200 dark:bg-sky-950 dark:text-sky-100 dark:border-sky-800'
          )}
        >
          <Info size={18} className="shrink-0" />
          <span className="flex-1">{toast.message}</span>
          <button onClick={() => setToast(null)} className="opacity-60 hover:opacity-100">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Header */}
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-5 pt-2">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-primary">
            <Beaker size={15} />
            <span>الجرد والمخزون · نظام بطاقات المخزون (بدون جرد دائم)</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-primary tracking-tight">
            مخزن الزجاجيات وبطاقات المخزون
          </h1>
          <p className="text-sm sm:text-base text-secondary/80 font-medium max-w-2xl">
            تسيير مخزون الأدوات الزجاجية مثل المخزن الكيميائي، مع دليل نماذج مصورة بالخصائص العلمية وطباعة بطاقات المخزون الرسمية (A5 وجه وظهر).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xls,.xlsx"
            className="hidden"
            onChange={handleImportExcel}
          />
          <button
            onClick={() => handlePrintStockCards(filteredItems)}
            disabled={filteredItems.length === 0}
            className="bg-primary text-on-primary px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            <Printer size={17} />
            <span>طباعة بطاقات المخزون ({filteredItems.length})</span>
          </button>
          <button
            type="button"
            onClick={() => handleOpenSmartAI('')}
            className="bg-gradient-to-l from-primary to-primary/85 hover:opacity-95 text-on-primary px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-sm transition-all whitespace-nowrap shrink-0"
          >
            <Wand2 size={17} />
            <span>إضافة ذكية بالـ AI</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSmartUpdateError(null);
              setIsBulkConfirmOpen(true);
            }}
            disabled={isBulkUpdating || items.length === 0}
            aria-label="تحديث ذكي لمخزن الزجاجيات"
            title="تحديث ذكي للزجاجيات بالذكاء الاصطناعي"
            className="bg-surface-container-low text-primary border border-primary/25 hover:bg-primary/10 px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {isBulkUpdating ? (
              <>
                <RefreshCw size={16} className="animate-spin" />
                <span className="tabular-nums">
                  {bulkProgress.current}/{bulkProgress.total}
                </span>
              </>
            ) : (
              <>
                <Sparkles size={16} />
                <span>تحديث ذكي</span>
              </>
            )}
          </button>
          <button
            onClick={openAddModal}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-sm transition-colors whitespace-nowrap shrink-0"
          >
            <Plus size={17} />
            <span>إضافة صنف زجاجي</span>
          </button>
          <Link
            to={ROUTES.GLASSWARE_BREAKAGE}
            className="bg-surface border border-outline/15 text-primary hover:bg-surface-container-low px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <AlertTriangle size={16} />
            <span>سجل الكسور</span>
          </Link>
        </div>
      </header>

      {isBulkUpdating && (
        <div className="bg-surface-container-lowest border border-primary/25 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Sparkles size={19} />
              </div>
              <div>
                <h4 className="text-sm font-black text-primary">جاري التحديث الذكي للزجاجيات...</h4>
                <p className="text-xs font-bold text-secondary/75">
                  {bulkProgress.currentLabel
                    ? `الصنف الحالي: ${bulkProgress.currentLabel}`
                    : 'جاري توحيد التسميات والمواصفات العلمية...'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 self-end sm:self-auto">
              <span className="text-xs font-black text-primary tabular-nums">
                {bulkProgress.current} / {bulkProgress.total} (نجاح: {bulkProgress.successCount}
                {bulkProgress.failCount > 0 ? ` · تعذر: ${bulkProgress.failCount}` : ''})
              </span>
              <button
                type="button"
                onClick={cancelBulkSmartUpdate}
                className="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-200 border border-rose-200 dark:border-rose-800 text-xs font-black hover:bg-rose-600 hover:text-white transition-all whitespace-nowrap shrink-0"
              >
                إيقاف التحديث
              </button>
            </div>
          </div>
          <div className="w-full h-2 bg-surface-container-low rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-300"
              style={{
                width: `${
                  bulkProgress.total > 0
                    ? Math.min(100, Math.round((bulkProgress.current / bulkProgress.total) * 100))
                    : 0
                }%`,
              }}
            />
          </div>
        </div>
      )}

      {smartUpdateError && (
        <div className="rounded-2xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/25 p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs sm:text-sm font-bold text-rose-900 dark:text-rose-100">
              {smartUpdateError.message}
            </p>
            <button
              type="button"
              onClick={() => setSmartUpdateError(null)}
              aria-label="إغلاق تنبيه التحديث الذكي"
              className="p-1.5 rounded-lg text-rose-700 dark:text-rose-200 hover:bg-rose-500/10"
            >
              <X size={16} />
            </button>
          </div>
          <UserAiKeyQuickPrompt
            errorCode={smartUpdateError.code}
            onKeyReady={() => setSmartUpdateError(null)}
          />
        </div>
      )}

      {/* Regulatory Notice Banner */}
      <div className="rounded-2xl border border-sky-200/80 dark:border-sky-800/50 bg-sky-50/70 dark:bg-sky-950/30 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-2 rounded-xl bg-sky-100 dark:bg-sky-900/60 text-sky-700 dark:text-sky-300 shrink-0">
            <ShieldCheck size={18} />
          </div>
          <div className="text-xs sm:text-sm leading-relaxed text-sky-950 dark:text-sky-100">
            <span className="font-black">قاعدة الجرد المعتمدة: </span>
            الزجاجيات المخبرية لا تحمل أرقام جرد عام دائمة ولا تُطبع لها بطاقات الجرد، بل تُتابع عبر{' '}
            <span className="font-bold underline underline-offset-4">بطاقات المخزون</span> تماماً مثل المواد الكيميائية في المخزن الكيميائي.
          </div>
        </div>
        {glasswareInEquipment.length > 0 && (
          <button
            onClick={handleImportFromEquipment}
            disabled={isBusy}
            className="shrink-0 bg-white dark:bg-slate-900 text-sky-800 dark:text-sky-200 border border-sky-300 dark:border-sky-700 hover:bg-sky-100 dark:hover:bg-sky-900/50 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <ArrowRightLeft size={14} />
            <span>استيراد الزجاجيات من جدول العتاد ({glasswareInEquipment.length})</span>
          </button>
        )}
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'أصناف الزجاجيات',
            value: totalTypes,
            sub: 'بطاقة مخزون نشطة',
            icon: Layers,
            tone: 'text-primary bg-primary/10',
          },
          {
            label: 'إجمالي القطع بالمخزن',
            value: totalQuantity,
            sub: 'رصيد فعلي متوفر',
            icon: Package,
            tone: 'text-sky-700 dark:text-sky-300 bg-sky-500/10',
          },
          {
            label: 'قطع صالحة للاستعمال',
            value: goodPieces,
            sub: 'الحالة: جيدة',
            icon: CheckCircle2,
            tone: 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/10',
          },
          {
            label: 'تحتاج متابعة / كسور',
            value: issueItemsCount,
            sub: 'مكسورة · إصلاح · مفقودة',
            icon: AlertTriangle,
            tone: 'text-amber-700 dark:text-amber-300 bg-amber-500/10',
          },
        ].map(stat => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-surface-container-lowest border border-outline/10 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <p className="text-xs font-bold text-secondary/70 truncate">{stat.label}</p>
                <p className="text-2xl sm:text-3xl font-black text-primary tabular-nums">{stat.value}</p>
                <p className="text-[11px] font-medium text-secondary/60 truncate">{stat.sub}</p>
              </div>
              <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center shrink-0', stat.tone)}>
                <Icon size={20} />
              </div>
            </div>
          );
        })}
      </section>

      {/* Segmented Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline/10 pb-3">
        <div className="inline-flex p-1 rounded-2xl bg-surface-container-low border border-outline/10">
          <button
            onClick={() => setActiveTab('stock')}
            className={cn(
              'px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all',
              activeTab === 'stock'
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-secondary hover:text-primary'
            )}
          >
            <Package size={16} />
            <span>المخزن وبطاقات المخزون ({items.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('catalog')}
            className={cn(
              'px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all',
              activeTab === 'catalog'
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-secondary hover:text-primary'
            )}
          >
            <Sparkles size={16} />
            <span>النماذج الاحترافية المصورة ({fullCatalog.length})</span>
          </button>
        </div>

        {activeTab === 'stock' ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleSeedCatalog}
              disabled={isBusy}
              className="px-3.5 py-2 rounded-xl border border-outline/15 bg-surface text-primary hover:bg-surface-container-low text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <Sparkles size={14} />
              <span>إضافة النماذج القياسية</span>
            </button>
            <button
              onClick={handlePrintTable}
              className="px-3.5 py-2 rounded-xl border border-outline/15 bg-surface text-secondary hover:text-primary hover:bg-surface-container-low text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Printer size={14} />
              <span>طباعة السجل</span>
            </button>
            <button
              onClick={handlePreviewPDF}
              className="px-3.5 py-2 rounded-xl border border-outline/15 bg-surface text-secondary hover:text-primary hover:bg-surface-container-low text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Eye size={14} />
              <span>معاينة PDF</span>
            </button>
            <button
              onClick={handleExportPDF}
              className="px-3.5 py-2 rounded-xl border border-outline/15 bg-surface text-secondary hover:text-primary hover:bg-surface-container-low text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Download size={14} />
              <span>PDF</span>
            </button>
            <button
              onClick={handleExportWord}
              className="px-3.5 py-2 rounded-xl border border-blue-500/25 bg-blue-500/10 text-blue-700 dark:text-blue-300 hover:bg-blue-500 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <FileDown size={14} />
              <span>Word</span>
            </button>
            <button
              onClick={() => handleExportExcel(false)}
              className="px-3.5 py-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Download size={14} />
              <span>تصدير Excel</span>
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-2 rounded-xl border border-outline/15 bg-surface text-secondary hover:text-primary hover:bg-surface-container-low text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <FileUp size={14} />
              <span>استيراد Excel</span>
            </button>
          </div>
        ) : (
          <div className="text-xs font-bold text-secondary/70">
            اختر السعة المطلوبة وأضف النموذج مباشرة إلى مخزن الزجاجيات
          </div>
        )}
      </div>

      {/* TAB 1: ACTIVE STOCK LEDGER */}
      {activeTab === 'stock' && (
        <section className="bg-surface-container-lowest border border-outline/10 rounded-3xl overflow-hidden">
          {/* Search, Filters & Flex Sort Controls */}
          <div className="p-4 sm:p-5 border-b border-outline/10 bg-surface-container-low/40 space-y-3">
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search
                  size={17}
                  className="absolute start-3.5 top-1/2 -translate-y-1/2 text-secondary/50"
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="بحث بالتسمية العربية أو الفرنسية، الصنف، أو الخزانة..."
                  className="w-full bg-surface border border-outline/15 rounded-xl ps-10 pe-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {/* Quick Multi-Select Options Dropdown */}
                <div className="relative flex items-center">
                  <CheckSquare
                    size={14}
                    className="absolute start-3 pointer-events-none text-primary/70"
                  />
                  <select
                    value=""
                    onChange={e => {
                      handleQuickSelectOption(e.target.value);
                      e.target.value = '';
                    }}
                    aria-label="خيارات التحديد المتعدد"
                    className="bg-surface border border-outline/15 rounded-xl ps-8 pe-3.5 py-2.5 text-xs font-bold text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
                  >
                    <option value="">خيارات التحديد ({activeSelectedIds.length})</option>
                    <option value="all">تحديد كل المعروض ({filteredItems.length})</option>
                    <option value="all_store">تحديد كل المخزن ({items.length})</option>
                    <option value="good">تحديد الصالحة فقط (جيدة)</option>
                    <option value="damaged">تحديد التالفة والمفقودة والمحتاجة إصلاح</option>
                    <option value="invert">عكس التحديد الحالي</option>
                    <option value="none">إلغاء كل التحديد</option>
                  </select>
                </div>

                <select
                  value={filterType}
                  onChange={e => setFilterType(e.target.value)}
                  aria-label="تصفية حسب الصنف"
                  className="bg-surface border border-outline/15 rounded-xl px-3.5 py-2.5 text-xs font-bold text-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="">كل الأصناف ({uniqueTypes.length})</option>
                  {uniqueTypes.map(t => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>

                <select
                  value={filterStatus}
                  onChange={e => setFilterStatus(e.target.value)}
                  aria-label="تصفية حسب الحالة"
                  className="bg-surface border border-outline/15 rounded-xl px-3.5 py-2.5 text-xs font-bold text-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="">كل الحالات</option>
                  <option value="جيدة">جيدة</option>
                  <option value="تحتاج إصلاح">تحتاج إصلاح</option>
                  <option value="مكسورة">مكسورة</option>
                  <option value="مفقودة">مفقودة</option>
                </select>
              </div>
            </div>

            {/* Flex Items Bar for List Ordering */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-outline/10">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="أزرار ترتيب القائمة">
                <span className="inline-flex items-center gap-1.5 text-xs font-black text-secondary/80 me-1">
                  <ArrowUpDown size={14} className="text-primary" />
                  <span>ترتيب القائمة:</span>
                </span>
                {(
                  [
                    { field: 'default', label: 'الافتراضي' },
                    { field: 'nameAr', label: 'الاسم' },
                    { field: 'designationFr', label: 'الفرنسية' },
                    { field: 'type', label: 'الصنف' },
                    { field: 'quantity', label: 'الكمية' },
                    { field: 'status', label: 'الحالة' },
                    { field: 'location', label: 'مكان الحفظ' },
                  ] as const
                ).map((option) => {
                  const isActive = sortField === option.field;
                  return (
                    <button
                      key={option.field}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleSelectSortField(option.field)}
                      className={cn(
                        'flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                        isActive
                          ? 'bg-primary text-on-primary border-primary shadow-xs'
                          : 'bg-surface border-outline/15 text-secondary hover:text-primary hover:border-primary/35'
                      )}
                    >
                      <span>{option.label}</span>
                      {isActive && option.field !== 'default' && (
                        sortDirection === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                      )}
                    </button>
                  );
                })}
              </div>

              {sortField !== 'default' && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
                    aria-label="عكس اتجاه الترتيب"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface border border-primary/25 text-primary hover:bg-primary/10 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {sortDirection === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
                    <span>{sortDirection === 'asc' ? 'تصاعدي' : 'تنازلي'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectSortField('default')}
                    className="text-xs font-bold text-secondary hover:text-primary underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    إعادة ضبط
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Contextual Multi-Selection Bulk Action Bar */}
          {activeSelectedIds.length > 0 && (
            <div className="px-4 sm:px-5 py-3 bg-primary/[0.06] border-b border-primary/20 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-xs sm:text-sm font-bold text-primary">
                <span className="inline-flex items-center gap-1.5 font-black tabular-nums">
                  <CheckSquare size={16} />
                  تم تحديد {activeSelectedIds.length} صنف
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="text-xs text-secondary hover:text-primary underline font-bold"
                >
                  إلغاء التحديد
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSmartUpdateError(null);
                    setIsBulkConfirmOpen(true);
                  }}
                  disabled={isBulkUpdating}
                  className="px-3.5 py-2 rounded-xl bg-surface border border-primary/25 text-primary hover:bg-primary/10 text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <Sparkles size={14} />
                  <span>تحديث ذكي للمحدد ({selectedItems.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handlePrintStockCards(
                      selectedItems,
                      `بطاقات مخزون الزجاجيات المحددة (${selectedItems.length} صنف)`
                    )
                  }
                  className="px-3.5 py-2 rounded-xl bg-surface border border-outline/15 text-primary hover:bg-surface-container-low text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <Printer size={14} />
                  <span>طباعة بطاقات المحدد ({selectedItems.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExportExcel(true)}
                  className="px-3.5 py-2 rounded-xl bg-surface border border-outline/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <Download size={14} />
                  <span>تصدير المحدد Excel</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmBulkDelete(true)}
                  disabled={isBusy}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <Trash2 size={14} />
                  <span>حذف المحدد ({activeSelectedIds.length})</span>
                </button>
              </div>
            </div>
          )}

          {/* Stock Table */}
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-secondary/60">
              <RefreshCw size={26} className="animate-spin text-primary" />
              <span className="text-sm font-bold">جاري تحميل مخزن الزجاجيات...</span>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-16 px-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary mx-auto flex items-center justify-center">
                <Beaker size={30} />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-black text-primary">مخزن الزجاجيات فارغ حالياً</h3>
                <p className="text-sm text-secondary/70 max-w-md mx-auto">
                  يمكنك تصفح تبويب «النماذج الاحترافية المصورة» لإضافة الزجاجيات القياسية بنقرة واحدة، أو إضافة النماذج الافتراضية دفعة واحدة.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  onClick={() => setActiveTab('catalog')}
                  className="bg-primary text-on-primary px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2"
                >
                  <Sparkles size={16} />
                  <span>تصفح النماذج المصورة</span>
                </button>
                <button
                  onClick={handleSeedCatalog}
                  disabled={isBusy}
                  className="bg-surface border border-outline/15 text-primary px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-surface-container-low"
                >
                  <Plus size={16} />
                  <span>إضافة كل النماذج القياسية</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="bg-surface-container-low/60 border-b border-outline/10 text-[11px] font-black text-secondary/70">
                    <th className="px-3 py-3.5 text-center w-11">
                      <button
                        type="button"
                        onClick={handleToggleSelectAllFiltered}
                        aria-label={isAllFilteredSelected ? 'إلغاء تحديد الكل' : 'تحديد كل المعروض'}
                        title={isAllFilteredSelected ? 'إلغاء تحديد الكل' : 'تحديد كل المعروض'}
                        className={cn(
                          'w-5 h-5 mx-auto rounded-md border-2 flex items-center justify-center transition-all',
                          isAllFilteredSelected || isSomeFilteredSelected
                            ? 'bg-primary border-primary text-white'
                            : 'border-outline/35 bg-surface hover:border-primary/60'
                        )}
                      >
                        {isAllFilteredSelected ? (
                          <Check size={12} />
                        ) : isSomeFilteredSelected ? (
                          <Minus size={12} />
                        ) : null}
                      </button>
                    </th>
                    <th className="px-3 py-3.5 text-center w-10">#</th>
                    <th className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleSelectSortField('nameAr')}
                        className={cn(
                          'inline-flex items-center gap-1 hover:text-primary transition-colors cursor-pointer',
                          sortField === 'nameAr' && 'text-primary'
                        )}
                      >
                        <span>الأداة الزجاجية والخصائص</span>
                        {sortField === 'nameAr' ? (
                          sortDirection === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                        ) : (
                          <ArrowUpDown size={11} className="opacity-45" />
                        )}
                      </button>
                    </th>
                    <th className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleSelectSortField('type')}
                        className={cn(
                          'inline-flex items-center gap-1 hover:text-primary transition-colors cursor-pointer',
                          sortField === 'type' && 'text-primary'
                        )}
                      >
                        <span>الصنف</span>
                        {sortField === 'type' ? (
                          sortDirection === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                        ) : (
                          <ArrowUpDown size={11} className="opacity-45" />
                        )}
                      </button>
                    </th>
                    <th className="px-4 py-3.5 text-center">
                      <button
                        type="button"
                        onClick={() => handleSelectSortField('quantity')}
                        className={cn(
                          'inline-flex items-center justify-center gap-1 hover:text-primary transition-colors cursor-pointer',
                          sortField === 'quantity' && 'text-primary'
                        )}
                      >
                        <span>الكمية المتوفرة</span>
                        {sortField === 'quantity' ? (
                          sortDirection === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                        ) : (
                          <ArrowUpDown size={11} className="opacity-45" />
                        )}
                      </button>
                    </th>
                    <th className="px-4 py-3.5 text-center">
                      <button
                        type="button"
                        onClick={() => handleSelectSortField('status')}
                        className={cn(
                          'inline-flex items-center justify-center gap-1 hover:text-primary transition-colors cursor-pointer',
                          sortField === 'status' && 'text-primary'
                        )}
                      >
                        <span>الحالة</span>
                        {sortField === 'status' ? (
                          sortDirection === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                        ) : (
                          <ArrowUpDown size={11} className="opacity-45" />
                        )}
                      </button>
                    </th>
                    <th className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleSelectSortField('location')}
                        className={cn(
                          'inline-flex items-center gap-1 hover:text-primary transition-colors cursor-pointer',
                          sortField === 'location' && 'text-primary'
                        )}
                      >
                        <span>مكان الحفظ</span>
                        {sortField === 'location' ? (
                          sortDirection === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                        ) : (
                          <ArrowUpDown size={11} className="opacity-45" />
                        )}
                      </button>
                    </th>
                    <th className="px-4 py-3.5 text-center">بطاقة المخزون والإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline/10">
                  {filteredItems.map((item, idx) => {
                    const matched = findGlasswareCatalogMatch(
                      item.nameAr,
                      item.designationFr,
                      item.type,
                      fullCatalog
                    );
                    const itemImage = resolveGlasswareItemImage(
                      item,
                      fullCatalog,
                      customStudioImages
                    );
                    const previewTplForItem: GlasswareCatalogTemplate = {
                      ...matched,
                      imageKey: item.imageKey || matched.imageKey,
                      image: itemImage,
                    };
                    const isSelected = activeSelectedIds.includes(item.id);
                    const isSmartImageRowLoading = smartImageLoadingKey === `stock_${item.id}`;
                    return (
                      <tr
                        key={item.id}
                        className={cn(
                          'transition-colors group',
                          isSelected
                            ? 'bg-primary/[0.06] hover:bg-primary/[0.09]'
                            : 'hover:bg-primary/[0.025]'
                        )}
                      >
                        <td className="px-3 py-3 text-center">
                          <button
                            type="button"
                            onClick={e => handleToggleSelectRow(item.id, idx, e.shiftKey)}
                            aria-label={`تحديد ${item.nameAr}`}
                            className={cn(
                              'w-5 h-5 mx-auto rounded-md border-2 flex items-center justify-center transition-all',
                              isSelected
                                ? 'bg-primary border-primary text-white'
                                : 'border-outline/30 bg-surface group-hover:border-primary/60'
                            )}
                          >
                            {isSelected && <Check size={12} />}
                          </button>
                        </td>
                        <td className="px-3 py-3 text-center text-xs font-bold text-secondary/60 tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="px-4 py-3 min-w-[260px]">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewTemplate({
                                  template: previewTplForItem,
                                  item,
                                })
                              }
                              className="w-12 h-12 rounded-xl overflow-hidden border border-outline/10 shrink-0 hover:ring-2 hover:ring-primary/30 transition-all bg-[#eef1f5] dark:bg-slate-900"
                              title="معاينة الصورة والمواصفات"
                            >
                              <GlasswareThumb
                                key={itemImage}
                                src={itemImage}
                                alt={item.nameAr}
                                className="w-full h-full object-contain"
                              />
                            </button>
                            <div className="min-w-0">
                              <p className="font-black text-sm text-primary truncate">
                                {item.nameAr}
                              </p>
                              <p
                                className="text-xs font-mono text-secondary/65 truncate text-left"
                                dir="ltr"
                              >
                                {item.designationFr || matched.designationFr}
                              </p>
                              <p className="text-[11px] text-secondary/55 truncate mt-0.5">
                                {matched.material} · {item.unit || 'قطعة'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs font-bold text-secondary whitespace-nowrap">
                          {item.type || matched.type}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleAdjustQuantity(item, -1)}
                              className="w-7 h-7 rounded-lg border border-outline/15 bg-surface hover:bg-surface-container-low text-sm font-black text-secondary flex items-center justify-center"
                              title="إنقاص قطعة"
                            >
                              -
                            </button>
                            <span className="min-w-[2.5rem] text-center font-black text-sm text-primary tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleAdjustQuantity(item, 1)}
                              className="w-7 h-7 rounded-lg border border-outline/15 bg-surface hover:bg-surface-container-low text-sm font-black text-secondary flex items-center justify-center"
                              title="إضافة قطعة"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <select
                            value={item.status || 'جيدة'}
                            onChange={e =>
                              handleInlineStatusChange(item, e.target.value as GlasswareStatus)
                            }
                            className={cn(
                              'px-2.5 py-1 rounded-lg border text-xs font-bold cursor-pointer focus:outline-none',
                              STATUS_STYLES[item.status || 'جيدة']
                            )}
                          >
                            <option value="جيدة">جيدة</option>
                            <option value="تحتاج إصلاح">تحتاج إصلاح</option>
                            <option value="مكسورة">مكسورة</option>
                            <option value="مفقودة">مفقودة</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-xs font-medium text-secondary max-w-[180px] truncate">
                          {item.location || 'خزانة الزجاجيات'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                handlePrintStockCards([item], `بطاقة مخزون — ${item.nameAr}`)
                              }
                              className="px-2.5 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-on-primary text-xs font-bold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                              title="طباعة بطاقة مخزون هذه الزجاجية (A5 وجه وظهر)"
                            >
                              <Printer size={13} />
                              <span>بطاقة المخزون</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openStockImagePicker(item)}
                              aria-label={`تعديل واختيار صورة ${item.nameAr}`}
                              title="تعديل المعلومات واختيار الصورة المناسبة"
                              className="p-1.5 rounded-lg text-secondary hover:text-primary hover:bg-surface-container-low transition-colors"
                            >
                              <ImageIcon size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSmartImageUpdateForItemOrTemplate({ item })}
                              disabled={isSmartImageRowLoading || isBulkUpdating}
                              aria-label={`التحديث الذكي لصورة ${item.nameAr}`}
                              title="التحديث الذكي للصورة بالـ AI"
                              className="p-1.5 rounded-lg text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors disabled:opacity-50"
                            >
                              {isSmartImageRowLoading ? (
                                <RefreshCw size={15} className="animate-spin" />
                              ) : (
                                <Wand2 size={15} />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRowSmartUpdate(item)}
                              disabled={smartRowLoadingId === item.id || isBulkUpdating}
                              aria-label={`تحديث ذكي لـ ${item.nameAr}`}
                              title="تحديث ذكي شامل للمواصفات والصورة"
                              className="p-1.5 rounded-lg text-primary hover:bg-primary/10 transition-colors disabled:opacity-50"
                            >
                              {smartRowLoadingId === item.id ? (
                                <RefreshCw size={15} className="animate-spin" />
                              ) : (
                                <Sparkles size={15} />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setPreviewTemplate({ template: previewTplForItem, item })}
                              className="p-1.5 rounded-lg text-secondary hover:text-primary hover:bg-surface-container-low transition-colors"
                              title="معلومات العناية والسلامة"
                            >
                              <Eye size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              className="p-1.5 rounded-lg text-secondary hover:text-primary hover:bg-surface-container-low transition-colors"
                              title="تعديل"
                            >
                              <Edit3 size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                              title="حذف"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="px-5 py-3.5 bg-surface-container-low/40 border-t border-outline/10 flex flex-wrap justify-between items-center gap-2 text-xs font-bold text-secondary/70">
            <span className="tabular-nums">
              المعروض: {filteredItems.length} من أصل {items.length} صنف زجاجي
            </span>
            <span>نظام بطاقات المخزون — متوافق مع المخزن الكيميائي</span>
          </div>
        </section>
      )}

      {/* TAB 2: ILLUSTRATED PROFESSIONAL CATALOG */}
      {activeTab === 'catalog' && (
        <section className="space-y-6">
          {/* Category Filters, Search & View Mode Switcher */}
          <div className="bg-surface-container-lowest border border-outline/10 rounded-2xl p-4 space-y-3.5">
            <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-3">
              <div className="flex flex-wrap gap-1.5">
                {GLASSWARE_CATEGORIES.map(cat => {
                  const count = catalogCategoryCounts[cat.id] || 0;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCatalogCategory(cat.id)}
                      className={cn(
                        'px-3 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 tabular-nums',
                        catalogCategory === cat.id
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-low text-secondary hover:text-primary'
                      )}
                    >
                      {cat.label} ({count})
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="relative flex-1 min-w-[12rem] lg:w-64">
                  <Search
                    size={16}
                    className="absolute start-3.5 top-1/2 -translate-y-1/2 text-secondary/50 pointer-events-none"
                  />
                  <input
                    type="text"
                    value={catalogSearch}
                    onChange={e => setCatalogSearch(e.target.value)}
                    placeholder="ابحث بالاسم، الفرنسي، السعة، أو المادة..."
                    className="w-full bg-surface border border-outline/15 rounded-xl ps-9 pe-8 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                  {catalogSearch && (
                    <button
                      type="button"
                      onClick={() => setCatalogSearch('')}
                      aria-label="مسح البحث"
                      className="absolute end-2.5 top-1/2 -translate-y-1/2 text-secondary/60 hover:text-primary"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                {/* Catalog Sort Control */}
                <div className="flex items-center gap-1.5 bg-surface px-2.5 py-1.5 rounded-xl border border-outline/15 shrink-0">
                  <ArrowUpDown size={13} className="text-primary shrink-0" />
                  <select
                    value={catalogSort}
                    onChange={(e) => setCatalogSort(e.target.value as GlasswareCatalogSortOption)}
                    aria-label="ترتيب قائمة النماذج المصورة"
                    className="bg-transparent border-none text-xs font-bold text-primary focus:ring-0 outline-none cursor-pointer"
                  >
                    <option value="default">الترتيب الافتراضي</option>
                    <option value="nameAr_asc">الاسم (أ ← ي)</option>
                    <option value="nameAr_desc">الاسم (ي ← أ)</option>
                    <option value="category_asc">حسب الفئة</option>
                    <option value="stock_desc">الأكثر توفراً بالمخزن</option>
                  </select>
                </div>

                {/* Grid / Full-List View Toggle */}
                <div className="inline-flex p-1 rounded-xl bg-surface-container-low border border-outline/10 shrink-0">
                  <button
                    type="button"
                    onClick={() => setCatalogViewMode('grid')}
                    className={cn(
                      'px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0',
                      catalogViewMode === 'grid'
                        ? 'bg-primary text-on-primary'
                        : 'text-secondary hover:text-primary'
                    )}
                  >
                    <LayoutGrid size={14} />
                    <span>شبكة مصورة</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCatalogViewMode('list')}
                    className={cn(
                      'px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0',
                      catalogViewMode === 'list'
                        ? 'bg-primary text-on-primary'
                        : 'text-secondary hover:text-primary'
                    )}
                  >
                    <List size={14} />
                    <span>القائمة الكاملة</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-2.5 border-t border-outline/10 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-secondary/75">
              <span className="tabular-nums">
                عرض {filteredCatalog.length} من أصل {fullCatalog.length} نموذجاً مخبرياً معتمداً ·{' '}
                {quickFillList.length} قياساً وسعةً متوفرة
                {autoDetectedModels.length > 0 && (
                  <> · {autoDetectedModels.length} نموذج مضاف آلياً من المخزن</>
                )}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => openStudioLibraryWebModal('web')}
                  className="px-3.5 py-1.5 rounded-lg border border-sky-300/70 dark:border-sky-800/70 bg-sky-50/80 dark:bg-sky-950/30 text-sky-800 dark:text-sky-200 hover:bg-sky-600 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <Globe size={13} />
                  <span>توسعة مكتبة الصور من الويب</span>
                  {customStudioImages.length > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-sky-600/15 text-[10px] font-black tabular-nums">
                      +{customStudioImages.length}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenSmartAI('')}
                  className="px-3.5 py-1.5 rounded-lg bg-primary text-on-primary hover:bg-primary/90 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <Wand2 size={13} />
                  <span>إضافة صنف بالـ AI (صورة أو تسمية)</span>
                </button>
                <button
                  type="button"
                  onClick={handleSeedCatalog}
                  disabled={isBusy}
                  className="px-3.5 py-1.5 rounded-lg border border-primary/20 bg-primary/10 text-primary hover:bg-primary hover:text-on-primary text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  <Sparkles size={13} />
                  <span>إضافة جميع النماذج الناقصة للمخزن</span>
                </button>
              </div>
            </div>
          </div>

          {filteredCatalog.length === 0 ? (
            <div className="bg-surface-container-lowest border border-outline/10 rounded-2xl p-12 text-center space-y-3">
              <Beaker size={36} className="mx-auto text-secondary/40" />
              <p className="text-sm font-bold text-primary">
                لا توجد نماذج مطابقة لعبارة البحث الحالية
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {catalogSearch.trim() && (
                  <button
                    type="button"
                    onClick={() => handleOpenSmartAI(catalogSearch.trim())}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <Wand2 size={14} />
                    <span>إضافة "{catalogSearch.trim()}" بالذكاء الاصطناعي</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setCatalogCategory('all');
                    setCatalogSearch('');
                  }}
                  className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold"
                >
                  عرض جميع النماذج ({fullCatalog.length})
                </button>
              </div>
            </div>
          ) : catalogViewMode === 'grid' ? (
            /* Catalog Cards Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCatalog.map(tpl => {
                const chosenCapacity = selectedCapacities[tpl.id] || tpl.defaultCapacity;
                const tplNorm = normalizeGlasswareKey(tpl.nameAr);
                const alreadyCount = items.filter(
                  i =>
                    (i.nameAr || '').includes(tpl.nameAr) ||
                    (tplNorm && normalizeGlasswareKey(i.nameAr) === tplNorm)
                ).length;
                const isBuiltInBase = GLASSWARE_CATALOG.some(b => b.id === tpl.id);
                const hasCustomOverride = customModels.some(m => m.id === tpl.id);
                const isCustomSaved = Boolean(tpl.isCustom) && !isBuiltInBase;
                const isCatImageLoading = smartImageLoadingKey === `cat_${tpl.id}`;

                return (
                  <article
                    key={tpl.id}
                    className="bg-surface-container-lowest border border-outline/10 rounded-2xl overflow-hidden flex flex-col justify-between transition-colors hover:border-primary/30"
                  >
                    <div>
                      {/* 4:3 Studio Photo */}
                      <div className="relative aspect-[4/3] bg-[#dfe3e8] dark:bg-slate-900 overflow-hidden border-b border-outline/10">
                        <GlasswareThumb
                          src={tpl.image}
                          alt={tpl.nameAr}
                          className="w-full h-full transition-transform duration-300 hover:scale-105"
                        />
                      </div>

                      {/* Body */}
                      <div className="p-5 space-y-3">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-secondary/75">
                            <span className="truncate">
                              {tpl.categoryAr}
                              {tpl.isAutoDetected && ' · مضاف آلياً'}
                              {!tpl.isAutoDetected && isCustomSaved && ' · نموذج مخصص'}
                              {isBuiltInBase && hasCustomOverride && ' · صورة معدلة'}
                            </span>
                            {alreadyCount > 0 && (
                              <span className="text-emerald-700 dark:text-emerald-300 flex items-center gap-1 whitespace-nowrap shrink-0 tabular-nums">
                                <Check size={12} />
                                بالمخزن ({alreadyCount})
                              </span>
                            )}
                          </div>
                          <h3 className="text-lg font-black text-primary leading-snug">
                            {tpl.nameAr}
                          </h3>
                          <p className="text-xs font-mono text-secondary/75 text-left" dir="ltr">
                            {tpl.designationFr}
                          </p>
                          <p className="text-xs font-medium text-secondary/70 pt-0.5 tabular-nums">
                            {tpl.material} · السعة القياسية: {chosenCapacity}
                          </p>
                        </div>

                        <p className="text-xs text-secondary/85 leading-relaxed line-clamp-2">
                          {tpl.primaryUses}
                        </p>

                        {/* Capacities selector */}
                        <div className="space-y-1.5 pt-1">
                          <label className="block text-[11px] font-bold text-secondary/70">
                            اختر السعة / القياس للإضافة:
                          </label>
                          <div className="flex flex-wrap gap-1.5">
                            {tpl.capacities.map(cap => (
                              <button
                                key={cap}
                                type="button"
                                onClick={() =>
                                  setSelectedCapacities(prev => ({ ...prev, [tpl.id]: cap }))
                                }
                                className={cn(
                                  'px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors tabular-nums',
                                  chosenCapacity === cap
                                    ? 'bg-primary text-on-primary border-primary'
                                    : 'bg-surface border-outline/15 text-secondary hover:border-primary/40'
                                )}
                              >
                                {cap}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card Footer */}
                    <div className="px-4 py-3.5 bg-surface-container-low/40 border-t border-outline/10 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewTemplate({ template: tpl })}
                          className="px-2.5 py-2 rounded-xl border border-outline/15 bg-surface text-primary hover:bg-surface-container-low text-xs font-bold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Eye size={14} />
                          <span>المواصفات</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openCatalogImagePicker(tpl)}
                          title="تعديل المعلومات واختيار الصورة المناسبة"
                          className="px-2.5 py-2 rounded-xl border border-outline/15 bg-surface text-primary hover:bg-surface-container-low text-xs font-bold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                        >
                          <ImageIcon size={14} />
                          <span>تعديل الصورة</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSmartImageUpdateForItemOrTemplate({ template: tpl })}
                          disabled={isCatImageLoading || isBusy}
                          title="التحديث الذكي للصورة المتوافقة مع التسمية"
                          className="px-2.5 py-2 rounded-xl border border-emerald-300/60 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white text-xs font-bold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                        >
                          {isCatImageLoading ? (
                            <RefreshCw size={13} className="animate-spin" />
                          ) : (
                            <Sparkles size={13} />
                          )}
                          <span>تحديث ذكي للصورة</span>
                        </button>
                        {tpl.isAutoDetected && (
                          <button
                            type="button"
                            onClick={() => handleOpenSmartAI(tpl.nameAr)}
                            title="استكمال المواصفات والصورة بالذكاء الاصطناعي"
                            className="px-2.5 py-2 rounded-xl border border-primary/25 bg-primary/10 text-primary hover:bg-primary hover:text-on-primary text-xs font-bold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                          >
                            <Wand2 size={13} />
                            <span>إثراء بالـ AI</span>
                          </button>
                        )}
                        {isBuiltInBase && hasCustomOverride && (
                          <button
                            type="button"
                            onClick={() => handleDeleteCustomModel(tpl)}
                            disabled={isBusy}
                            aria-label={`استعادة الصورة الافتراضية لـ ${tpl.nameAr}`}
                            title="استعادة الصورة والمواصفات الافتراضية"
                            className="p-2 rounded-xl border border-outline/15 bg-surface text-secondary hover:text-primary hover:bg-surface-container-low transition-colors shrink-0"
                          >
                            <RotateCcw size={14} />
                          </button>
                        )}
                        {isCustomSaved && (
                          <button
                            type="button"
                            onClick={() => handleDeleteCustomModel(tpl)}
                            disabled={isBusy}
                            aria-label={`حذف النموذج ${tpl.nameAr}`}
                            title="حذف من قائمة النماذج المخصصة"
                            className="p-2 rounded-xl border border-outline/15 bg-surface text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors shrink-0"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAddCatalogTemplateToStock(tpl)}
                        disabled={isBusy}
                        className="px-3.5 py-2 rounded-xl bg-primary text-on-primary hover:bg-primary/90 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ms-auto"
                      >
                        <Plus size={14} />
                        <span>إضافة للمخزن</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            /* Full-Stack Illustrated Specification List */
            <div className="bg-surface-container-lowest border border-outline/10 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low/70 border-b border-outline/10 text-[11px] font-black text-secondary">
                      <th className="py-3 px-4 w-12 text-center">#</th>
                      <th className="py-3 px-3 w-20">الصورة</th>
                      <th className="py-3 px-4">النموذج والتسمية العلمية</th>
                      <th className="py-3 px-4">الفئة والمادة</th>
                      <th className="py-3 px-4">السعة / القياس</th>
                      <th className="py-3 px-4">الدقة والتحمل</th>
                      <th className="py-3 px-4 text-center">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline/10 text-xs">
                    {filteredCatalog.map((tpl, idx) => {
                      const chosenCapacity = selectedCapacities[tpl.id] || tpl.defaultCapacity;
                      const tplNorm = normalizeGlasswareKey(tpl.nameAr);
                      const alreadyCount = items.filter(
                        i =>
                          (i.nameAr || '').includes(tpl.nameAr) ||
                          (tplNorm && normalizeGlasswareKey(i.nameAr) === tplNorm)
                      ).length;
                      const isBuiltInBase = GLASSWARE_CATALOG.some(b => b.id === tpl.id);
                      const hasCustomOverride = customModels.some(m => m.id === tpl.id);
                      const isCustomSaved = Boolean(tpl.isCustom) && !isBuiltInBase;
                      const isCatImageLoading = smartImageLoadingKey === `cat_${tpl.id}`;

                      return (
                        <tr
                          key={tpl.id}
                          className="hover:bg-surface-container-low/40 transition-colors"
                        >
                          <td className="py-3 px-4 text-center font-mono font-bold text-secondary/70 tabular-nums">
                            {idx + 1}
                          </td>
                          <td className="py-3 px-3">
                            <button
                              type="button"
                              onClick={() => openCatalogImagePicker(tpl)}
                              title="تعديل واختيار صورة النموذج"
                              className="w-16 h-12 rounded-lg overflow-hidden border border-outline/10 bg-[#dfe3e8] dark:bg-slate-900 hover:ring-2 hover:ring-primary/30 transition-all"
                            >
                              <GlasswareThumb
                                src={tpl.image}
                                alt={tpl.nameAr}
                                className="w-full h-full object-cover"
                              />
                            </button>
                          </td>
                          <td className="py-3 px-4 max-w-xs">
                            <div className="font-black text-primary leading-snug">
                              {tpl.nameAr}
                            </div>
                            <div className="text-[11px] font-mono text-secondary/75 mt-0.5 truncate" dir="ltr">
                              {tpl.designationFr}
                            </div>
                            {alreadyCount > 0 && (
                              <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1 mt-1 tabular-nums">
                                <Check size={11} />
                                <span>متوفر بالمخزن ({alreadyCount})</span>
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 max-w-[210px]">
                            <div className="font-bold text-primary/90">
                              {tpl.categoryAr}
                              {tpl.isAutoDetected && ' · مضاف آلياً'}
                              {!tpl.isAutoDetected && isCustomSaved && ' · نموذج مخصص'}
                              {isBuiltInBase && hasCustomOverride && ' · صورة معدلة'}
                            </div>
                            <div className="text-[11px] text-secondary/75 mt-0.5">
                              {tpl.material}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={chosenCapacity}
                              onChange={e =>
                                setSelectedCapacities(prev => ({
                                  ...prev,
                                  [tpl.id]: e.target.value,
                                }))
                              }
                              aria-label={`اختر سعة ${tpl.nameAr}`}
                              className="bg-surface border border-outline/15 rounded-lg px-2.5 py-1.5 text-xs font-bold text-primary tabular-nums"
                            >
                              {tpl.capacities.map(cap => (
                                <option key={cap} value={cap}>
                                  {cap}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3 px-4 max-w-[230px] text-[11px] text-secondary/80 leading-relaxed">
                            <div className="font-bold text-primary/80">{tpl.precisionClass}</div>
                            <div className="truncate">{tpl.thermalResistance}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setPreviewTemplate({ template: tpl })}
                                className="px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface text-primary hover:bg-surface-container-low text-[11px] font-bold flex items-center gap-1 whitespace-nowrap shrink-0"
                              >
                                <Eye size={13} />
                                <span>المواصفات</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openCatalogImagePicker(tpl)}
                                title="تعديل المعلومات واختيار الصورة"
                                className="px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface text-primary hover:bg-surface-container-low text-[11px] font-bold flex items-center gap-1 whitespace-nowrap shrink-0"
                              >
                                <ImageIcon size={13} />
                                <span>تعديل الصورة</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleSmartImageUpdateForItemOrTemplate({ template: tpl })
                                }
                                disabled={isCatImageLoading || isBusy}
                                title="التحديث الذكي للصورة"
                                className="px-2.5 py-1.5 rounded-lg border border-emerald-300/60 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white text-[11px] font-bold flex items-center gap-1 whitespace-nowrap shrink-0 disabled:opacity-50"
                              >
                                {isCatImageLoading ? (
                                  <RefreshCw size={12} className="animate-spin" />
                                ) : (
                                  <Sparkles size={12} />
                                )}
                                <span>تحديث ذكي</span>
                              </button>
                              {tpl.isAutoDetected && (
                                <button
                                  type="button"
                                  onClick={() => handleOpenSmartAI(tpl.nameAr)}
                                  className="px-2.5 py-1.5 rounded-lg border border-primary/25 bg-primary/10 text-primary hover:bg-primary hover:text-on-primary text-[11px] font-bold flex items-center gap-1 whitespace-nowrap shrink-0"
                                >
                                  <Wand2 size={12} />
                                  <span>إثراء بالـ AI</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleAddCatalogTemplateToStock(tpl)}
                                disabled={isBusy}
                                className="px-3 py-1.5 rounded-lg bg-primary text-on-primary hover:bg-primary/90 text-[11px] font-bold flex items-center gap-1 whitespace-nowrap shrink-0 disabled:opacity-50"
                              >
                                <Plus size={13} />
                                <span>إضافة</span>
                              </button>
                              {isBuiltInBase && hasCustomOverride && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCustomModel(tpl)}
                                  disabled={isBusy}
                                  aria-label={`استعادة الصورة الافتراضية لـ ${tpl.nameAr}`}
                                  title="استعادة الصورة الافتراضية"
                                  className="p-1.5 rounded-lg text-secondary hover:text-primary hover:bg-surface-container-low shrink-0"
                                >
                                  <RotateCcw size={13} />
                                </button>
                              )}
                              {isCustomSaved && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCustomModel(tpl)}
                                  disabled={isBusy}
                                  aria-label={`حذف النموذج ${tpl.nameAr}`}
                                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 shrink-0"
                                >
                                  <Trash2 size={13} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      {/* PREVIEW TEMPLATE & CARE MODAL */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-surface border border-outline/15 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl">
            <div className="relative h-60 sm:h-72 bg-[#e3e6ea] dark:bg-slate-900">
              <GlasswareThumb
                src={previewTemplate.template.image}
                alt={previewTemplate.template.nameAr}
                className="w-full h-full object-contain"
              />
              <button
                onClick={() => setPreviewTemplate(null)}
                className="absolute top-4 end-4 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
              >
                <X size={18} />
              </button>
              <div className="absolute bottom-3 start-4 bg-black/75 text-white px-3 py-1 rounded-lg text-xs font-bold">
                {previewTemplate.template.categoryAr}
              </div>
            </div>

            <div className="p-6 space-y-5 max-h-[65vh] overflow-y-auto">
              <div>
                <h3 className="text-2xl font-black text-primary">
                  {previewTemplate.item?.nameAr || previewTemplate.template.nameAr}
                </h3>
                <p className="text-sm font-mono text-secondary/75 text-left mt-1" dir="ltr">
                  {previewTemplate.item?.designationFr || previewTemplate.template.designationFr}
                </p>
                <p className="text-xs font-bold text-secondary/70 mt-2">
                  {previewTemplate.template.material} · {previewTemplate.template.precisionClass}
                </p>
              </div>

              {smartUpdateError && (
                <div className="rounded-2xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/25 p-3 space-y-2.5">
                  <p className="text-xs font-bold text-rose-900 dark:text-rose-100">
                    {smartUpdateError.message}
                  </p>
                  <UserAiKeyQuickPrompt
                    errorCode={smartUpdateError.code}
                    onKeyReady={() => setSmartUpdateError(null)}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-surface-container-low border border-outline/10 space-y-1">
                  <div className="flex items-center gap-1.5 font-black text-primary">
                    <Thermometer size={14} />
                    <span>التحمل الحراري والفيزيائي</span>
                  </div>
                  <p className="text-secondary leading-relaxed">
                    {previewTemplate.template.thermalResistance}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-surface-container-low border border-outline/10 space-y-1">
                  <div className="flex items-center gap-1.5 font-black text-primary">
                    <MapPin size={14} />
                    <span>موقع الحفظ المقترح</span>
                  </div>
                  <p className="text-secondary leading-relaxed">
                    {previewTemplate.item?.location || previewTemplate.template.defaultLocation}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-surface-container-low border border-outline/10 space-y-1 sm:col-span-2">
                  <div className="flex items-center gap-1.5 font-black text-primary">
                    <BookOpen size={14} />
                    <span>الاستخدامات البيداغوجية في التجارب</span>
                  </div>
                  <p className="text-secondary leading-relaxed">
                    {previewTemplate.template.primaryUses}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 space-y-1 sm:col-span-2">
                  <div className="flex items-center gap-1.5 font-black text-amber-800 dark:text-amber-300">
                    <ShieldCheck size={14} />
                    <span>تعليمات السلامة والعناية والوقاية من الكسر</span>
                  </div>
                  <p className="text-amber-950/85 dark:text-amber-100/90 leading-relaxed">
                    {previewTemplate.template.careAndSafety}
                  </p>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-surface-container-low/50 border-t border-outline/10 flex flex-wrap justify-between items-center gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const target: Partial<GlasswareItem> = previewTemplate.item || {
                      nameAr: `${previewTemplate.template.nameAr} ${
                        selectedCapacities[previewTemplate.template.id] ||
                        previewTemplate.template.defaultCapacity
                      }`,
                      designationFr: previewTemplate.template.designationFr,
                      type: previewTemplate.template.type,
                      unit: previewTemplate.template.defaultUnit,
                      quantity: previewTemplate.template.suggestedQuantity,
                      status: 'جيدة',
                      location: previewTemplate.template.defaultLocation,
                      notes: previewTemplate.template.careAndSafety,
                      imageKey: previewTemplate.template.imageKey,
                      ...(previewTemplate.template.image?.startsWith('data:')
                        ? { imageUrl: previewTemplate.template.image }
                        : {}),
                    };
                    handlePrintStockCards([target], `بطاقة مخزون — ${target.nameAr}`);
                  }}
                  className="px-3.5 py-2 rounded-xl border border-primary/20 bg-primary/10 text-primary hover:bg-primary hover:text-on-primary text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <Printer size={14} />
                  <span>طباعة بطاقة المخزون (A5)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (previewTemplate.item) {
                      openStockImagePicker(previewTemplate.item);
                    } else {
                      openCatalogImagePicker(previewTemplate.template);
                    }
                  }}
                  className="px-3.5 py-2 rounded-xl border border-outline/15 bg-surface text-primary hover:bg-surface-container-low text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <ImageIcon size={14} />
                  <span>تعديل الصورة والمعلومات</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleSmartImageUpdateForItemOrTemplate({
                      item: previewTemplate.item,
                      template: previewTemplate.item ? undefined : previewTemplate.template,
                    })
                  }
                  disabled={
                    smartImageLoadingKey ===
                    (previewTemplate.item
                      ? `stock_${previewTemplate.item.id}`
                      : `cat_${previewTemplate.template.id}`)
                  }
                  className="px-3.5 py-2 rounded-xl border border-emerald-300/60 dark:border-emerald-800/60 bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  {smartImageLoadingKey ===
                  (previewTemplate.item
                    ? `stock_${previewTemplate.item.id}`
                    : `cat_${previewTemplate.template.id}`) ? (
                    <RefreshCw size={14} className="animate-spin" />
                  ) : (
                    <Sparkles size={14} />
                  )}
                  <span>التحديث الذكي للصورة</span>
                </button>
              </div>

              <div className="flex items-center gap-2 ms-auto">
                {!previewTemplate.item && (
                  <button
                    type="button"
                    onClick={() => {
                      handleAddCatalogTemplateToStock(previewTemplate.template);
                      setPreviewTemplate(null);
                    }}
                    className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Plus size={14} />
                    <span>إضافة للمخزن</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewTemplate(null)}
                  className="px-4 py-2 rounded-xl bg-surface border border-outline/15 text-secondary text-xs font-bold whitespace-nowrap shrink-0"
                >
                  إغلاق
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT STOCK ITEM MODAL */}
      {isFormModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-surface border border-outline/15 rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-outline/10 flex items-center justify-between bg-surface-container-low/50">
              <h3 className="text-lg font-black text-primary">
                {editingItem ? 'تعديل بطاقة مخزون الزجاجية' : 'إضافة زجاجية جديدة للمخزن'}
              </h3>
              <button
                onClick={() => setIsFormModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-surface-container text-secondary"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {!editingItem && (
                <div className="space-y-2 p-3.5 rounded-2xl bg-surface-container-low/70 border border-outline/10">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-bold text-primary">
                      تعبئة سريعة من النماذج القياسية (اختياري)
                    </label>
                    <span className="text-[11px] font-bold text-secondary/70 tabular-nums">
                      {quickFillList.length} نموذجاً وقياساً
                    </span>
                  </div>
                  <div className="relative">
                    <Search
                      size={14}
                      className="absolute start-3 top-1/2 -translate-y-1/2 text-secondary/50 pointer-events-none"
                    />
                    <input
                      type="text"
                      value={quickTemplateSearch}
                      onChange={e => setQuickTemplateSearch(e.target.value)}
                      placeholder="تصفية سريعة للقائمة (بيشر، سحاحة، مجفف، 250 ml...)"
                      className="w-full bg-surface border border-outline/15 rounded-xl ps-8 pe-8 py-2 text-xs font-medium text-primary placeholder:text-secondary/50"
                    />
                    {quickTemplateSearch && (
                      <button
                        type="button"
                        onClick={() => setQuickTemplateSearch('')}
                        className="absolute end-2.5 top-1/2 -translate-y-1/2 text-secondary/60 hover:text-primary"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>
                  <select
                    value={selectedQuickTemplateId}
                    onChange={e => handleApplyTemplateToForm(e.target.value)}
                    className="w-full bg-surface border border-outline/15 rounded-xl px-3.5 py-2.5 text-xs font-bold text-primary"
                  >
                    <option value="">
                      -- اختر نموذجاً لتعبئة المواصفات تلقائياً (
                      {groupedQuickFillModels.reduce((acc, [, list]) => acc + list.length, 0)} خيار متاح) --
                    </option>
                    {groupedQuickFillModels.map(([categoryLabel, models]) => (
                      <optgroup key={categoryLabel} label={`${categoryLabel} (${models.length})`}>
                        {models.map(model => (
                          <option key={model.id} value={model.id}>
                            {model.nameAr} — {model.designationFr}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>
              )}

              {/* LIVE REAL PICTURE PREVIEW OF SELECTED ITEM */}
              <div className="flex flex-col sm:flex-row items-center gap-4 p-3.5 rounded-2xl bg-surface-container-low/50 border border-outline/15">
                <div className="w-full sm:w-40 h-28 rounded-xl bg-[#eef1f5] dark:bg-slate-900 border border-outline/10 overflow-hidden shrink-0 flex items-center justify-center p-1.5">
                  <GlasswareThumb
                    key={modalPreviewImage}
                    src={modalPreviewImage}
                    alt={formState.nameAr || 'صورة الزجاجية المختارة'}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0 w-full space-y-2 text-center sm:text-start">
                  <div className="text-[11px] font-bold text-secondary/75 truncate">
                    صورة الصنف المختار
                    {formState.type ? ` · ${formState.type}` : ''}
                    {selectedQuickModel?.capacity ? ` · ${selectedQuickModel.capacity}` : ''}
                    {formState.imageUrl ? ' · صورة مخصصة' : ''}
                  </div>
                  <p className="text-sm font-black text-primary truncate">
                    {formState.nameAr || selectedQuickModel?.nameAr || 'اختر نموذجاً أو أدخل تسمية الزجاجية'}
                  </p>
                  <p className="text-[11px] font-mono text-secondary/75 truncate" dir="ltr">
                    {formState.designationFr ||
                      selectedQuickModel?.designationFr ||
                      'Désignation de la verrerie de laboratoire'}
                  </p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                    <button
                      type="button"
                      onClick={openFormImagePicker}
                      className="px-3 py-1.5 rounded-xl border border-outline/15 bg-surface text-primary hover:bg-surface-container-low text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                    >
                      <ImageIcon size={13} />
                      <span>اختيار / تعديل الصورة</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSmartImageUpdateForForm}
                      disabled={smartImageLoadingKey === 'form'}
                      className="px-3 py-1.5 rounded-xl border border-emerald-300/60 dark:border-emerald-800/60 bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                    >
                      {smartImageLoadingKey === 'form' ? (
                        <RefreshCw size={13} className="animate-spin" />
                      ) : (
                        <Sparkles size={13} />
                      )}
                      <span>التحديث الذكي للصورة</span>
                    </button>
                    {formState.imageUrl && (
                      <button
                        type="button"
                        onClick={() => setFormState(prev => ({ ...prev, imageUrl: '' }))}
                        className="px-2.5 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold whitespace-nowrap shrink-0"
                      >
                        إزالة المخصصة
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {smartUpdateError && (
                <div className="rounded-2xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/25 p-3 space-y-2.5">
                  <p className="text-xs font-bold text-rose-900 dark:text-rose-100">
                    {smartUpdateError.message}
                  </p>
                  <UserAiKeyQuickPrompt
                    errorCode={smartUpdateError.code}
                    onKeyReady={() => setSmartUpdateError(null)}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-secondary">التسمية بالعربية *</label>
                  <input
                    required
                    type="text"
                    value={formState.nameAr}
                    onChange={e => setFormState(p => ({ ...p, nameAr: e.target.value }))}
                    placeholder="مثال: بيشر مدرج بيريكس 250 ml"
                    className="w-full bg-surface border border-outline/15 rounded-xl px-3.5 py-2.5 text-sm font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-secondary">التسمية بالفرنسية</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={formState.designationFr}
                    onChange={e => setFormState(p => ({ ...p, designationFr: e.target.value }))}
                    placeholder="Bécher gradué Pyrex 250 ml"
                    className="w-full bg-surface border border-outline/15 rounded-xl px-3.5 py-2.5 text-sm font-mono text-left"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-secondary">الصنف</label>
                  <input
                    type="text"
                    value={formState.type}
                    onChange={e => setFormState(p => ({ ...p, type: e.target.value }))}
                    className="w-full bg-surface border border-outline/15 rounded-xl px-3 py-2 text-xs font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-secondary">الوحدة</label>
                  <input
                    type="text"
                    value={formState.unit}
                    onChange={e => setFormState(p => ({ ...p, unit: e.target.value }))}
                    className="w-full bg-surface border border-outline/15 rounded-xl px-3 py-2 text-xs font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-secondary">الكمية</label>
                  <input
                    type="number"
                    min={0}
                    value={formState.quantity}
                    onChange={e =>
                      setFormState(p => ({ ...p, quantity: Math.max(0, Number(e.target.value)) }))
                    }
                    className="w-full bg-surface border border-outline/15 rounded-xl px-3 py-2 text-xs font-bold tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-secondary">الحالة</label>
                  <select
                    value={formState.status}
                    onChange={e =>
                      setFormState(p => ({ ...p, status: e.target.value as GlasswareStatus }))
                    }
                    className="w-full bg-surface border border-outline/15 rounded-xl px-3 py-2 text-xs font-bold"
                  >
                    <option value="جيدة">جيدة</option>
                    <option value="تحتاج إصلاح">تحتاج إصلاح</option>
                    <option value="مكسورة">مكسورة</option>
                    <option value="مفقودة">مفقودة</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-secondary">مكان الحفظ والخزانة</label>
                <input
                  type="text"
                  value={formState.location}
                  onChange={e => setFormState(p => ({ ...p, location: e.target.value }))}
                  placeholder="خزانة الزجاجيات — الرف A1"
                  className="w-full bg-surface border border-outline/15 rounded-xl px-3.5 py-2 text-sm font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-secondary">
                  ملاحظات التخزين والعناية
                </label>
                <textarea
                  rows={2}
                  value={formState.notes}
                  onChange={e => setFormState(p => ({ ...p, notes: e.target.value }))}
                  className="w-full bg-surface border border-outline/15 rounded-xl px-3.5 py-2 text-sm font-medium"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-outline/15 text-xs font-bold text-secondary"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isBusy}
                  className="px-6 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold disabled:opacity-50"
                >
                  {editingItem ? 'حفظ التعديلات' : 'إضافة للمخزن'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRM MODAL (SINGLE) */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-surface border border-outline/15 rounded-2xl w-full max-w-sm p-6 space-y-4 shadow-2xl">
            <h4 className="text-lg font-black text-primary">تأكيد الحذف</h4>
            <p className="text-sm text-secondary">
              هل تريد حذف هذا الصنف من مخزن الزجاجيات وبطاقات المخزون نهائياً؟
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                disabled={isBusy}
                className="px-4 py-2 rounded-xl border border-outline/15 text-xs font-bold text-secondary disabled:opacity-50"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={isBusy}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 disabled:opacity-50"
              >
                {isBusy ? 'جاري الحذف...' : 'تأكيد الحذف'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BULK DELETE CONFIRM MODAL */}
      {confirmBulkDelete && activeSelectedIds.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-surface border border-outline/15 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/40 flex items-center justify-center shrink-0">
                <Trash2 size={20} />
              </div>
              <div>
                <h4 className="text-lg font-black text-primary">تأكيد الحذف المتعدد</h4>
                <p className="text-xs font-bold text-secondary/70 tabular-nums">
                  سيتم حذف {activeSelectedIds.length} صنف نهائياً من المخزن
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-surface-container-low border border-outline/10 p-3 max-h-36 overflow-y-auto space-y-1 text-xs font-bold text-secondary">
              {selectedItems.slice(0, 6).map(item => (
                <div key={item.id} className="truncate">
                  • {item.nameAr}
                </div>
              ))}
              {selectedItems.length > 6 && (
                <div className="text-primary/70 pt-1 tabular-nums">
                  و {selectedItems.length - 6} أصناف أخرى...
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmBulkDelete(false)}
                disabled={isBusy}
                className="px-4 py-2 rounded-xl border border-outline/15 text-xs font-bold text-secondary disabled:opacity-50"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleBulkDeleteConfirm}
                disabled={isBusy}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 disabled:opacity-50"
              >
                {isBusy ? 'جاري الحذف...' : `حذف (${activeSelectedIds.length}) نهائياً`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SMART AI GLASSWARE MODAL */}
      <GlasswareSmartAIModal
        isOpen={isSmartAIModalOpen}
        onClose={() => setIsSmartAIModalOpen(false)}
        fullCatalog={fullCatalog}
        customStudioImages={customStudioImages}
        initialQuery={smartAIInitialQuery}
        onConfirmAdd={handleConfirmSmartAI}
      />

      {/* GLASSWARE BULK SMART UPDATE MODAL */}
      <GlasswareBulkConfirmModal
        isOpen={isBulkConfirmOpen}
        totalCount={items.length}
        missingCount={missingGlasswareCount}
        selectedCount={activeSelectedIds.length}
        onClose={() => setIsBulkConfirmOpen(false)}
        onConfirm={handleRunBulkSmartUpdate}
      />

      {/* GLASSWARE SINGLE-ROW SMART REVIEW MODAL */}
      <GlasswareSmartReviewModal
        isOpen={Boolean(smartReviewTarget)}
        item={smartReviewTarget?.item || null}
        suggestion={smartReviewTarget?.suggestion || null}
        customStudioImages={customStudioImages}
        isSaving={isSavingSmartReview}
        onClose={() => setSmartReviewTarget(null)}
        onApprove={handleApproveSmartReview}
      />

      {/* GLASSWARE IMAGE PICKER & EDITOR MODAL */}
      <GlasswareImagePickerModal
        isOpen={Boolean(imagePickerState)}
        target={imagePickerState?.target || null}
        fullCatalog={fullCatalog}
        customStudioImages={customStudioImages}
        isSaving={isSavingImagePicker}
        onClose={() => setImagePickerState(null)}
        onSave={handleSaveImagePicker}
        onAddStudioImage={(item) => {
          setCustomStudioImages((prev) => [item, ...prev.filter((x) => x.id !== item.id)]);
          showToast('success', `تمت إضافة "${item.labelAr}" إلى مكتبة صور الاستوديو المعتمدة.`);
        }}
        onDeleteStudioImage={async (id) => {
          await deleteCustomStudioImage(id);
          setCustomStudioImages((prev) => prev.filter((x) => x.id !== id));
          showToast('info', 'تم حذف الصورة من مكتبة الاستوديو المعتمدة.');
        }}
      />
    </div>
  );
}
