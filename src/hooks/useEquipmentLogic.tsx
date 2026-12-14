import { useState, useEffect, useRef, useMemo } from 'react';
import { query, serverTimestamp, doc, writeBatch, where, getDocs, limit } from 'firebase/firestore';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { auth, db, getUserCollection } from '../firebase';
import { useSchool } from '../context/SchoolContext';
import { useFirestoreCollection } from './useFirestoreCollection';
import * as XLSX from 'xlsx';
import { getEquipmentIntelligence, ensureApiKey } from '../services/geminiService';
import { AiServiceError } from '../utils/aiEndpointUtils';
import { PDFService } from '../services/pdfService';
import { usePrintSettings } from '../context/PrintSettingsContext';
import { logActivity, LogAction, LogModule } from '../services/loggingService';
import {
  Equipment,
  EQUIPMENT_STATUS_LABELS,
  EquipmentStatus,
  MaintenanceLog,
  buildEquipmentFormDraft,
  createEmptyEquipmentDraft,
  getEquipmentStatusLabel,
  getEquipmentTypeLabel,
} from '../types/equipment';
import { deleteStoredFile } from '../lib/fileStorage';
import { isDirectPrintableImageUrl, isSafeEquipmentImageUrl } from '../utils/equipmentImageUtils';
import {
  buildEquipmentRegistryCustomHtml,
  buildEquipmentRegistryKpiCards,
  resolveEquipmentArabicDesignation,
  resolveEquipmentFrenchDesignation,
} from '../services/equipmentRegistryPrintService';
import {
  countEquipmentByStatus,
  filterEquipmentByStatus,
  getEquipmentStatusPrintMeta,
} from '../utils/equipmentStatusPrint';
import {
  classifyEquipmentType,
  countEquipmentByType,
  resolveEffectiveEquipmentType,
} from '../utils/equipmentCategory';
import { notifyGlobal, confirmGlobal } from '../context/FeedbackContext';
import {
  escapeEquipmentHtml,
  formatEquipmentPriceDzd,
  getPriceNumeric,
  getDateNumeric,
  getSerialNumeric,
  normalizeArabicForSort,
  sortEquipmentItems,
} from '../utils/equipmentSort';
import {
  buildEquipmentExportWorkbook,
  buildEquipmentStarterTemplateWorkbook,
  buildEquipmentTemplateWorkbook,
  parseEquipmentExcelBuffer,
} from '../utils/equipmentExcelService';
import {
  buildEquipmentLocalFallbackSuggestion,
  createEquipmentDiffPreviewItem,
  EquipmentDiffFieldKey,
  EquipmentDiffPreviewItem,
  EquipmentSmartPatch,
  EquipmentSmartSuggestion,
  EquipmentSmartUpdateOptions,
  isEquipmentMissingInfo,
  normalizeEquipmentSuggestion,
  selectEquipmentSmartUpdateTargets,
} from '../utils/equipmentSmartUpdateUtils';

export { getPriceNumeric, getDateNumeric, getSerialNumeric, normalizeArabicForSort };

export function useEquipmentLogic(_isNested = false) {
  const { schoolId, schoolName, directorate, commune, academicYear, jobTitle } = useSchool();
  const { openPrintPreview, settings: printSettings } = usePrintSettings();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [isStickerModalOpen, setIsStickerModalOpen] = useState(false);
  const [stickerModalItem, setStickerModalItem] = useState<Equipment | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>(searchParams.get('filter') || 'all');
  const [filterExitStatus, setFilterExitStatus] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState<Equipment | null>(null);
  const [isSmartUpdating, setIsSmartUpdating] = useState(false);
  const [isSmartUpdateConfirmOpen, setIsSmartUpdateConfirmOpen] = useState(false);
  const [bulkProgress, setBulkProgress] = useState({ current: 0, total: 0 });
  const [sortField, setSortField] = useState<keyof Equipment | 'none'>('serialNumber');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [qrCodeItem, setQrCodeItem] = useState<Equipment | null>(null);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isClassifyingTypes, setIsClassifyingTypes] = useState(false);

  const parentRef = useRef<HTMLDivElement>(null);
  const handledSearchTargetRef = useRef<string | null>(null);
  const autoClassifiedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const targetId = searchParams.get('id');
    if (targetId && equipment.length > 0 && handledSearchTargetRef.current !== targetId) {
      handledSearchTargetRef.current = targetId;
      let actualId = targetId;
      if (targetId.startsWith('APP_ID_')) {
        const parts = targetId.split('_');
        actualId = parts.slice(2, -1).join('_');
      }
      setSearchTerm(actualId);
      
      const item = equipment.find(e => e.id === targetId || e.id === actualId);
      if (item) {
        setEditingEquipment(item);
        setNewEquipment({
          ...buildEquipmentFormDraft(item),
          type: resolveEffectiveEquipmentType(item),
        });
        setIsAddModalOpen(true);
      }
    }
  }, [searchParams, equipment]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [selectedEquipHistory, setSelectedEquipHistory] = useState<MaintenanceLog[]>([]);
  const [currentEquipName, setCurrentEquipName] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isBulkUpdating, setIsBulkUpdating] = useState(false);
  const [suggestedUpdate, setSuggestedUpdate] = useState<EquipmentSmartSuggestion | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isBulkConfirmOpen, setIsBulkConfirmOpen] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [smartAiError, setSmartAiError] = useState<{ message: string; code?: string } | null>(null);
  const [isDiffPreviewOpen, setIsDiffPreviewOpen] = useState(false);
  const [diffPreviewItems, setDiffPreviewItems] = useState<EquipmentDiffPreviewItem[]>([]);
  const [diffOverwriteExisting, setDiffOverwriteExisting] = useState(false);
  const [isApplyingSmartUpdates, setIsApplyingSmartUpdates] = useState(false);
  const cancelSmartAnalysisRef = useRef(false);
  
  const [newEquipment, setNewEquipment] = useState<Partial<Equipment>>(
    () => createEmptyEquipmentDraft()
  );

  const { data: sqlEquipment, loading: sqlLoading } = useFirestoreCollection<Equipment>('equipment');

  useEffect(() => {
    if (sqlEquipment) {
      setEquipment(prev => {
        if (prev === sqlEquipment) return prev;
        if (prev.length === 0 && sqlEquipment.length === 0) return prev;
        return sqlEquipment;
      });
      setLoading(sqlLoading);
    }
  }, [sqlEquipment, sqlLoading]);

  // Automatic non-destructive classification pass for legacy items without a specific category
  useEffect(() => {
    if (loading || equipment.length === 0) return;

    const updates: Array<{ id: string; type: Equipment['type'] }> = [];
    for (const item of equipment) {
      if (!item.id || autoClassifiedIdsRef.current.has(item.id)) continue;
      if (item.typeManuallySet) continue;

      const currentType = item.type;
      if (currentType && currentType !== 'other') continue;

      const suggested = classifyEquipmentType({
        name: item.name,
        smartNameAr: item.smartNameAr,
        smartDescriptionAr: item.smartDescriptionAr,
        imageKeyword: item.imageKeyword,
        forceReclassify: true,
      });

      if (suggested !== 'other') {
        updates.push({ id: item.id, type: suggested });
      }
      autoClassifiedIdsRef.current.add(item.id);
    }

    if (updates.length === 0) return;

    const updateMap = new Map(updates.map((u) => [u.id, u.type]));
    setEquipment((prev) =>
      prev.map((item) => {
        const nextType = updateMap.get(item.id);
        return nextType ? { ...item, type: nextType } : item;
      })
    );

    if (!auth.currentUser || !schoolId) return;

    let cancelled = false;
    (async () => {
      try {
        const colRef = getUserCollection(schoolId, 'equipment');
        const CHUNK_SIZE = 400;
        for (let i = 0; i < updates.length; i += CHUNK_SIZE) {
          if (cancelled) return;
          const batch = writeBatch(db);
          for (const upd of updates.slice(i, i + CHUNK_SIZE)) {
            batch.update(doc(colRef, upd.id), {
              type: upd.type,
              updatedAt: serverTimestamp(),
            });
          }
          await batch.commit();
        }
      } catch (err) {
        console.warn('Background equipment category classification sync skipped:', err);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [equipment, loading, schoolId]);

  const handleAutoClassifyAll = async (reclassifyBroadTech = true) => {
    if (equipment.length === 0) {
      notifyGlobal('لا توجد تجهيزات لتصنيفها.', 'warning');
      return;
    }

    setIsClassifyingTypes(true);
    try {
      const updates: Array<{ id: string; type: Equipment['type'] }> = [];
      for (const item of equipment) {
        if (!item.id) continue;
        if (item.typeManuallySet) continue;

        const targetType = resolveEffectiveEquipmentType(item, reclassifyBroadTech);
        if (targetType && targetType !== item.type) {
          updates.push({ id: item.id, type: targetType });
        }
      }

      if (updates.length === 0) {
        notifyGlobal('جميع التجهيزات مصنفة بالفعل حسب نوعها بدقة.', 'info');
        return;
      }

      const updateMap = new Map(updates.map((u) => [u.id, u.type]));
      setEquipment((prev) =>
        prev.map((item) => {
          const nextType = updateMap.get(item.id);
          return nextType ? { ...item, type: nextType } : item;
        })
      );

      if (auth.currentUser && schoolId) {
        const colRef = getUserCollection(schoolId, 'equipment');
        const CHUNK_SIZE = 400;
        for (let i = 0; i < updates.length; i += CHUNK_SIZE) {
          const batch = writeBatch(db);
          for (const upd of updates.slice(i, i + CHUNK_SIZE)) {
            batch.update(doc(colRef, upd.id), {
              type: upd.type,
              updatedAt: serverTimestamp(),
            });
          }
          await batch.commit();
        }
      } else {
        const { updateEquipment } = await import('../lib/api/equipment');
        for (const upd of updates) {
          await updateEquipment(upd.id, { type: upd.type });
        }
      }

      await logActivity(
        schoolId,
        LogAction.UPDATE,
        LogModule.EQUIPMENT,
        `تصنيف تلقائي لـ ${updates.length} وسيلة وتجهيز حسب النوع`
      );
      notifyGlobal(`تم تصنيف ${updates.length} وسيلة وتجهيز حسب نوعها بنجاح!`, 'success');
    } catch (error) {
      console.error('Failed auto-classifying equipment types:', error);
      notifyGlobal('حدث خطأ أثناء التصنيف التلقائي للتجهيزات.', 'error');
    } finally {
      setIsClassifyingTypes(false);
    }
  };

  const handleAddEquipment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const resolvedType = newEquipment.typeManuallySet
        ? (newEquipment.type || 'other')
        : classifyEquipmentType({
            name: newEquipment.name,
            smartNameAr: newEquipment.smartNameAr,
            smartDescriptionAr: newEquipment.smartDescriptionAr,
            imageKeyword: newEquipment.imageKeyword,
            rawType: newEquipment.type,
          });

      const cleanImageUrl =
        newEquipment.imageUrl && isSafeEquipmentImageUrl(newEquipment.imageUrl)
          ? newEquipment.imageUrl.trim()
          : '';

      const payloadToSave: Partial<Equipment> = {
        ...newEquipment,
        name: (newEquipment.name || '').trim(),
        smartNameAr: (newEquipment.smartNameAr || '').trim(),
        smartDescriptionAr: (newEquipment.smartDescriptionAr || '').trim(),
        imageKeyword: (newEquipment.imageKeyword || '').trim(),
        serialNumber: (newEquipment.serialNumber || '').trim(),
        type: resolvedType,
        typeManuallySet: Boolean(newEquipment.typeManuallySet),
        status: newEquipment.status || 'functional',
        totalQuantity: Math.max(0, Number(newEquipment.totalQuantity) || 0),
        availableQuantity: Math.max(0, Number(newEquipment.availableQuantity) || 0),
        brokenQuantity: Math.max(0, Number(newEquipment.brokenQuantity) || 0),
        lastCalibration: (newEquipment.lastCalibration || '').trim(),
        nextCalibration: (newEquipment.nextCalibration || '').trim(),
        source: (newEquipment.source || '').trim(),
        supplier: (newEquipment.supplier || '').trim(),
        price: (newEquipment.price || '').trim(),
        location: (newEquipment.location || '').trim(),
        registrationDate: (newEquipment.registrationDate || '').trim(),
        foundationalInventory: (newEquipment.foundationalInventory || '').trim(),
        decennialReview: (newEquipment.decennialReview || '').trim(),
        exitDate: (newEquipment.exitDate || '').trim(),
        notes: (newEquipment.notes || '').trim(),
        imageUrl: cleanImageUrl,
      };

      if (editingEquipment) {
        const { id, imageUrl: previousImageUrl } = editingEquipment;
        const { updateEquipment } = await import('../lib/api/equipment');
        await updateEquipment(id, payloadToSave as Equipment);
        setEquipment((prev) =>
          prev.map((item) => (item.id === id ? ({ ...item, ...payloadToSave } as Equipment) : item))
        );
        if (
          previousImageUrl &&
          previousImageUrl !== cleanImageUrl &&
          !equipment.some((other) => other.id !== id && other.imageUrl === previousImageUrl)
        ) {
          void deleteStoredFile(previousImageUrl).catch(() => undefined);
        }
        await logActivity(schoolId, LogAction.UPDATE, LogModule.EQUIPMENT, `تعديل بيانات الجهاز: ${payloadToSave.name}`, id);
        notifyGlobal('تم حفظ تعديلات الوسيلة التعليمية بنجاح!', 'success');
      } else {
        const { createEquipment } = await import('../lib/api/equipment');
        const created = await createEquipment(payloadToSave as Equipment);
        if (created) {
          setEquipment((prev) => [created, ...prev.filter((item) => item.id !== created.id)]);
        }
        await logActivity(schoolId, LogAction.CREATE, LogModule.EQUIPMENT, `إضافة جهاز جديد: ${payloadToSave.name}`, created?.id);
        notifyGlobal('تمت إضافة الوسيلة التعليمية بنجاح!', 'success');
      }
      setIsAddModalOpen(false);
      setEditingEquipment(null);
      setNewEquipment(createEmptyEquipmentDraft());
    } catch (error) {
      console.error('Failed saving equipment:', error);
      notifyGlobal(editingEquipment ? 'تعذر تحديث بيانات العتاد.' : 'تعذر إضافة العتاد الجديد.', 'error');
    }
  };

  const handleDeleteEquipment = async (id: string, name: string) => {
    try {
      const targetItem = equipment.find((item) => item.id === id);
      const { deleteEquipment } = await import('../lib/api/equipment');
      await deleteEquipment(id);
      if (
        targetItem?.imageUrl &&
        !equipment.some((other) => other.id !== id && other.imageUrl === targetItem.imageUrl)
      ) {
        void deleteStoredFile(targetItem.imageUrl).catch(() => undefined);
      }
      await logActivity(schoolId, LogAction.DELETE, LogModule.EQUIPMENT, `حذف الجهاز: ${name}`, id);
      notifyGlobal(`تم حذف "${name}" من الجرد.`, 'success');
    } catch (error) {
      console.error('Failed deleting equipment:', error);
      notifyGlobal('تعذر حذف الجهاز.', 'error');
    }
  };

  const handleImportXLS = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    try {
      const buffer = await file.arrayBuffer();
      const itemsToCreate = parseEquipmentExcelBuffer(buffer);

      if (itemsToCreate.length === 0) {
        notifyGlobal(
          'لم يتم العثور على أي عتاد صالح للاستيراد في هذا الملف. يرجى التحقق من أعمدة النموذج الشامل أو سجل الجرد العام.',
          'warning'
        );
        return;
      }

      const existingIdSet = new Set(equipment.map((item) => item.id));
      const updatedCount = itemsToCreate.filter((it) => it.id && existingIdSet.has(it.id)).length;
      const createdCount = itemsToCreate.length - updatedCount;

      const { createEquipmentBulk } = await import('../lib/api/equipment');
      const savedItems = await createEquipmentBulk(itemsToCreate);

      // Immediately update local UI state (updates existing items in-place and appends new items)
      const returnedItems = (savedItems || itemsToCreate) as Equipment[];
      setEquipment((prev) => {
        const byId = new Map<string, Equipment>();
        prev.forEach((item) => byId.set(item.id, item));
        returnedItems.forEach((item) => {
          if (item.id && byId.has(item.id)) {
            byId.set(item.id, { ...byId.get(item.id)!, ...item });
          } else {
            byId.set(item.id, item);
          }
        });
        return Array.from(byId.values());
      });

      await logActivity(
        schoolId,
        LogAction.CREATE,
        LogModule.EQUIPMENT,
        `استيراد ملف Excel الشامل (${createdCount} إضافة جديدة، ${updatedCount} تحديث)`
      );

      notifyGlobal(
        updatedCount > 0 && createdCount > 0
          ? `تمت إضافة ${createdCount} صنف وتحديث ${updatedCount} صنف من سجل الجرد العام بنجاح!`
          : updatedCount > 0
          ? `تم تحديث ${updatedCount} صنف من سجل الجرد العام بنجاح دون تكرار!`
          : `تم استيراد ${createdCount} صنف بنجاح مع حفظ كافة البيانات والحقول!`,
        'success'
      );
    } catch (error) {
      console.error('Error importing XLS:', error);
      notifyGlobal(
        `حدث خطأ أثناء استيراد الملف: ${error instanceof Error ? error.message : 'يرجى التأكد من صيغة الملف وأعمدة النموذج المعتمد.'}`,
        'error'
      );
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDownloadGeneralInventoryTemplate = () => {
    const workbook = buildEquipmentTemplateWorkbook(
      {
        schoolName,
        directorate,
        commune,
        academicYear,
      },
      equipment
    );
    XLSX.writeFile(workbook, 'نموذج_سجل_الجرد_العام_الشامل.xlsx');
  };

  const handleDownloadStarterExcelTemplate = () => {
    const workbook = buildEquipmentStarterTemplateWorkbook({
      schoolName,
      directorate,
      commune,
      academicYear,
    });
    XLSX.writeFile(workbook, 'قالب_استيراد_وسائل_جديدة_الشامل.xlsx');
  };

  const handleExportGeneralInventoryXLS = () => {
    if (equipment.length === 0) {
      notifyGlobal('لا توجد بيانات لتصديرها.', 'warning');
      return;
    }

    const workbook = buildEquipmentExportWorkbook(equipment, {
      schoolName,
      directorate,
      commune,
      academicYear,
    });
    XLSX.writeFile(
      workbook,
      `سجل_الجرد_العام_الشامل_${new Date().toISOString().split('T')[0]}.xlsx`
    );
  };

  const handleUpdateStatus = async (id: string, currentStatus: string, newStatus: string) => {
    if (currentStatus === newStatus) return;
    try {
      const typedStatus = newStatus as EquipmentStatus;
      setEquipment(prev => prev.map(item => item.id === id ? { ...item, status: typedStatus } : item));
      const { updateEquipment } = await import('../lib/api/equipment');
      await updateEquipment(id, { status: typedStatus });
    } catch (error) {
      console.error('Failed to update status', error);
    }
  };

  const handleInlineUpdate = async (id: string, field: keyof Equipment, value: unknown) => {
    const existingItem = equipment.find((item) => item.id === id);
    let autoResolvedType: Equipment['type'] | undefined;
    if (
      field === 'name' &&
      existingItem &&
      !existingItem.typeManuallySet &&
      (!existingItem.type || existingItem.type === 'other')
    ) {
      const classified = classifyEquipmentType({ name: String(value || ''), forceReclassify: true });
      if (classified !== 'other') {
        autoResolvedType = classified;
      }
    }

    setEquipment(prev => prev.map(item => {
      if (item.id !== id) return item;
      const updated = { ...item, [field]: value } as Equipment;
      if (field === 'source') updated.supplier = String(value ?? '');
      if (field === 'supplier') updated.source = String(value ?? '');
      if (field === 'type') updated.typeManuallySet = true;
      if (autoResolvedType) updated.type = autoResolvedType;
      return updated;
    }));

    try {
      const { updateEquipment } = await import('../lib/api/equipment');
      const payload = { [field]: value } as Partial<Equipment>;
      if (field === 'source') payload.supplier = String(value ?? '');
      if (field === 'supplier') payload.source = String(value ?? '');
      if (field === 'type') payload.typeManuallySet = true;
      if (autoResolvedType) payload.type = autoResolvedType;
      await updateEquipment(id, payload);
    } catch (error) {
      console.error(`Failed to inline update equipment ${id} field ${String(field)}:`, error);
    }
  };

  const handleQuickAddRow = async (): Promise<Equipment | null> => {
    try {
      const numbers = equipment
        .map(e => parseInt(e.serialNumber || '0', 10))
        .filter(n => !isNaN(n) && n > 0);
      const nextNum = numbers.length > 0 ? Math.max(...numbers) + 1 : equipment.length + 1;
      const nextSerial = nextNum.toString().padStart(2, '0');

      const today = new Date();
      const dd = String(today.getDate()).padStart(2, '0');
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const yyyy = today.getFullYear();
      const todayFormatted = `${dd}/${mm}/${yyyy}`;

      const newItem: Partial<Equipment> = {
        name: 'صنف جديد في سجل الجرد',
        serialNumber: nextSerial,
        registrationDate: todayFormatted,
        foundationalInventory: todayFormatted,
        totalQuantity: 1,
        availableQuantity: 1,
        brokenQuantity: 0,
        source: 'ميزانية المؤسسة',
        supplier: 'ميزانية المؤسسة',
        price: '',
        location: 'مخبر العلوم',
        status: 'functional',
        type: 'glassware',
        notes: ''
      };

      const { createEquipment } = await import('../lib/api/equipment');
      const created = await createEquipment(newItem);
      if (created) {
        setEquipment(prev => [created, ...prev]);
        return created;
      }
      return null;
    } catch (error) {
      console.error('Failed to quick add row:', error);
      notifyGlobal('حدث خطأ أثناء إضافة السطر الجديد.', 'error');
      return null;
    }
  };

  const handleDuplicateEquipment = async (item: Equipment) => {
    try {
      const numbers = equipment
        .map(e => parseInt(e.serialNumber || '0', 10))
        .filter(n => !isNaN(n) && n > 0);
      const nextNum = numbers.length > 0 ? Math.max(...numbers) + 1 : equipment.length + 1;
      const nextSerial = nextNum.toString().padStart(2, '0');

      const duplicated: Partial<Equipment> = {
        name: `${item.name} (نسخة)`,
        smartNameAr: item.smartNameAr || '',
        smartDescriptionAr: item.smartDescriptionAr || '',
        imageKeyword: item.imageKeyword || '',
        imageUrl: item.imageUrl || '',
        serialNumber: nextSerial,
        registrationDate: item.registrationDate || '',
        foundationalInventory: item.foundationalInventory || '',
        decennialReview: item.decennialReview || '',
        lastCalibration: item.lastCalibration || '',
        nextCalibration: item.nextCalibration || '',
        totalQuantity: item.totalQuantity || 1,
        availableQuantity: item.availableQuantity || 1,
        brokenQuantity: item.brokenQuantity || 0,
        source: item.source || '',
        supplier: item.supplier || '',
        price: item.price || '',
        location: item.location || '',
        status: item.status || 'functional',
        type: resolveEffectiveEquipmentType(item),
        typeManuallySet: Boolean(item.typeManuallySet),
        exitDate: '',
        notes: item.notes || ''
      };

      const { createEquipment } = await import('../lib/api/equipment');
      const created = await createEquipment(duplicated);
      if (created) {
        setEquipment(prev => [created, ...prev]);
        notifyGlobal(`تم نسخ الصنف بنجاح برقم تسجيل جديد: ${nextSerial}`, 'success');
      }
    } catch (error) {
      console.error('Failed to duplicate equipment:', error);
      notifyGlobal('حدث خطأ أثناء نسخ الصنف.', 'error');
    }
  };

  const fetchHistory = async (id: string, name: string) => {
    setCurrentEquipName(name);
    try {
      const q = query(getUserCollection(schoolId, 'maintenance'), where('equipmentId', '==', id), limit(50));
      const snapshot = await getDocs(q);
      const logs = snapshot.docs
        .map(d => ({ id: d.id, ...d.data() } as MaintenanceLog))
        .sort((a, b) => {
          const dA = String((a as { startDate?: unknown; date?: unknown }).startDate ?? a.date ?? '');
          const dB = String((b as { startDate?: unknown; date?: unknown }).startDate ?? b.date ?? '');
          return dB.localeCompare(dA);
        });
      setSelectedEquipHistory(logs);
      setIsHistoryModalOpen(true);
    } catch (error) {
      console.error('Failed loading maintenance history:', error);
      notifyGlobal('تعذر تحميل سجل الصيانة الخاص بهذا الجهاز.', 'error');
    }
  };

  const handleExportXLS = () => {
    if (equipment.length === 0) {
      notifyGlobal('لا توجد بيانات لتصديرها.', 'warning');
      return;
    }

    const workbook = buildEquipmentExportWorkbook(equipment, {
      schoolName,
      directorate,
      commune,
      academicYear,
    });
    XLSX.writeFile(workbook, `جرد_العتاد_الشامل_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handlePrintList = (targetStatus?: EquipmentStatus) => {
    const today = new Date();
    const formattedDate = `${today.getDate()}/${today.getMonth() + 1}/${today.getFullYear()}`;
    const validFilteredStatus =
      filterStatus !== 'all' && filterStatus in EQUIPMENT_STATUS_LABELS
        ? (filterStatus as EquipmentStatus)
        : undefined;
    const effectiveStatusScope: EquipmentStatus | undefined =
      targetStatus || validFilteredStatus;
    const statusMeta = targetStatus ? getEquipmentStatusPrintMeta(targetStatus) : null;

    const targetItems = targetStatus
      ? sortEquipmentItems(filterEquipmentByStatus(equipment, targetStatus), sortField, sortDirection)
      : filteredEquipment;

    const filterParts: string[] = [];
    if (!targetStatus) {
      if (filterType !== 'all') {
        filterParts.push(
          filterType === 'smart'
            ? 'محدّث ذكياً'
            : `الصنف: ${getEquipmentTypeLabel(filterType)}`
        );
      }
      if (filterStatus !== 'all') {
        filterParts.push(`الحالة: ${getEquipmentStatusLabel(filterStatus)}`);
      }
      if (filterExitStatus === 'active') filterParts.push('العتاد النشط فقط');
      if (filterExitStatus === 'exited') filterParts.push('العتاد المخرج / المسقط');
    }
    const filterSummary = statusMeta
      ? statusMeta.filterSummary
      : filterParts.length > 0
      ? `نطاق العرض: ${filterParts.join(' · ')}`
      : undefined;

    const renderRegistryHtml = (activeSettings = printSettings) =>
      buildEquipmentRegistryCustomHtml({
        items: targetItems,
        settings: activeSettings,
        schoolInfo: {
          directorate,
          schoolName,
          commune,
          academicYear,
          jobTitle,
          laboratory: activeSettings.institution?.laboratory,
          logoUrl: activeSettings.institution?.customLogoUrl,
        },
        generatedDate: today,
        filterSummary,
        documentTitleAr: statusMeta?.titleAr,
        documentTitleFr: statusMeta?.titleFr,
        documentHeaderLabel: statusMeta?.headerDocLabel,
        targetStatus: effectiveStatusScope,
      });

    const headers = [
      '#',
      'رقم التسجيل',
      'تاريخ التسجيل',
      'تعيين الشيء (عربي)',
      'تعيين الشيء (FR · LETTRES CAPITALES)',
      'الكمية (صالح / تالف)',
      'المصدر / المورد',
      'سعر الوحدة',
      'التعيين (الموقع)',
      'الحالة',
      'خروجه',
      'المراجعة العشرية',
      'ملاحظات',
    ];
    const rows = targetItems.map((e, index) => {
      const qtyTotal = Math.max(0, Number(e.totalQuantity) || 0);
      const qtyBroken = Math.max(0, Number(e.brokenQuantity) || 0);
      const qtyAvail =
        e.availableQuantity !== undefined && e.availableQuantity !== null
          ? Math.max(0, Number(e.availableQuantity) || 0)
          : Math.max(0, qtyTotal - qtyBroken);
      return [
        (index + 1).toString().padStart(2, '0'),
        e.serialNumber || '-',
        e.registrationDate || e.foundationalInventory || '-',
        resolveEquipmentArabicDesignation(e),
        resolveEquipmentFrenchDesignation(e),
        `${qtyTotal} (${qtyAvail} / ${qtyBroken})`,
        e.source || e.supplier || '-',
        formatEquipmentPriceDzd(e.price),
        e.location || '-',
        getEquipmentStatusLabel(e.status),
        e.exitDate || '-',
        e.decennialReview || '-',
        e.notes || '-',
      ];
    });

    const totalQuantity = targetItems.reduce((acc, curr) => acc + (Number(curr.totalQuantity) || 0), 0);
    const functionalCount = targetItems.filter(e => e.status === 'functional').length;
    const statusSummaryCards = effectiveStatusScope
      ? buildEquipmentRegistryKpiCards(targetItems, effectiveStatusScope)
          .slice(0, 4)
          .map((card) => ({
            label: card.label,
            value: card.valueHtml.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(),
          }))
      : [
          { label: 'إجمالي البنود المسجلة', value: targetItems.length },
          { label: 'إجمالي القطع والتجهيزات', value: totalQuantity },
          { label: 'الأجهزة السليمة والجاهزة', value: functionalCount },
          { label: 'تحت الصيانة أو الإسقاط', value: targetItems.length - functionalCount }
        ];

    openPrintPreview({
      title: statusMeta ? statusMeta.titleAr : 'سجل الوسائل التعليمية للمؤسسة',
      subtitle: statusMeta
        ? `المؤسسة: ${schoolName} · الحالة: ${statusMeta.statusLabel} · عدد البنود: ${targetItems.length} · التاريخ: ${formattedDate}`
        : `المؤسسة: ${schoolName} · عدد البنود: ${targetItems.length} · التاريخ: ${formattedDate}`,
      type: 'table',
      suggestedOrientation: 'landscape',
      headers,
      rows,
      summaryCards: statusSummaryCards,
      customHtml: renderRegistryHtml(printSettings),
      renderCustomHtml: (activeSettings) => renderRegistryHtml(activeSettings),
    });
  };

  const handlePrintInventoryCards = (targetItem?: Equipment) => {
    if (targetItem) {
      setStickerModalItem(targetItem);
    } else {
      setStickerModalItem(null);
    }
    setIsStickerModalOpen(true);
  };

  const handleExportPDF = async () => {
    const headers = ['#', 'رقم التسجيل', 'تاريخ التكفل بالتسجيل', 'تعيين الشيء', 'الكمية', 'مصدره', 'قیمته', 'التعيين', 'الحالة', 'خروجه', 'ملاحظات'];
    const tableData = filteredEquipment.map((e, index) => [
      index + 1,
      e.serialNumber || '---',
      e.registrationDate || e.foundationalInventory || '---',
      e.name || e.smartNameAr || '---',
      e.totalQuantity,
      e.source || e.supplier || '---',
      e.price || '---',
      e.location || '---',
      getEquipmentStatusLabel(e.status),
      e.exitDate || '---',
      e.notes || '---'
    ]);

    await PDFService.generateTablePDF(
      'تقرير سجل الوسائل التعليمية — الجرد العام',
      headers,
      tableData,
      `educational_resources_registry_${new Date().toISOString().split('T')[0]}`,
      {
        subtitle: `سجل الوسائل التعليمية للمؤسسة - العدد الإجمالي: ${filteredEquipment.length}`,
        schoolInfo: {
          school: schoolName,
          directorate: directorate,
          laboratory: 'مخبر العلوم الفيزيائية و العلوم الطبيعية'
        },
        summaryCards: [
          { label: 'إجمالي أصناف الجرد', value: filteredEquipment.length },
          { label: 'أصناف سليمة ونشطة', value: filteredEquipment.filter(e => e.status === 'functional').length },
          { label: 'أصناف خارج الخدمة / شطب', value: filteredEquipment.filter(e => e.status === 'broken' || e.status === 'written_off' || e.status === 'missing' || (e.exitDate && e.exitDate !== '---')).length },
          { label: 'تاريخ التقرير', value: new Date().toLocaleDateString('ar-DZ') }
        ]
      }
    );
  };

  const handleExportWord = () => {
    const headers = ['#', 'رقم التسجيل', 'تاريخ التكفل بالتسجيل', 'تعيين الشيء', 'الكمية', 'مصدره', 'قیمته', 'التعيين', 'الحالة', 'خروجه', 'ملاحظات'];
    const tableData = filteredEquipment.map((e, index) => [
      index + 1,
      e.serialNumber || '---',
      e.registrationDate || e.foundationalInventory || '---',
      e.name || e.smartNameAr || '---',
      e.totalQuantity,
      e.source || e.supplier || '---',
      e.price || '---',
      e.location || '---',
      getEquipmentStatusLabel(e.status),
      e.exitDate || '---',
      e.notes || '---'
    ]);

    PDFService.downloadTableWord(
      'تقرير سجل الوسائل التعليمية — الجرد العام',
      headers,
      tableData,
      `educational_resources_registry_${new Date().toISOString().split('T')[0]}.docx`,
      {
        subtitle: `سجل الوسائل التعليمية للمؤسسة - العدد الإجمالي: ${filteredEquipment.length}`,
        schoolInfo: {
          school: schoolName,
          directorate: directorate,
          laboratory: 'مخبر العلوم الفيزيائية و العلوم الطبيعية'
        },
        summaryCards: [
          { label: 'إجمالي أصناف الجرد', value: filteredEquipment.length },
          { label: 'أصناف سليمة ونشطة', value: filteredEquipment.filter(e => e.status === 'functional').length },
          { label: 'أصناف خارج الخدمة / شطب', value: filteredEquipment.filter(e => e.status === 'broken' || e.status === 'written_off' || e.status === 'missing' || (e.exitDate && e.exitDate !== '---')).length },
          { label: 'تاريخ التقرير', value: new Date().toLocaleDateString('ar-DZ') }
        ]
      }
    );
  };

  const handleSmartUpdate = async () => {
    if (equipment.length === 0) {
      notifyGlobal('لا توجد بيانات لتحديثها.', 'warning');
      return;
    }

    setIsSmartUpdateConfirmOpen(false);

    const hasKey = await ensureApiKey();
    if (!hasKey) {
      notifyGlobal('يرجى التأكد من تفعيل مفتاح Gemini API لاستخدام ميزة التحديث الذكي.', 'warning');
      return;
    }

    setIsSmartUpdating(true);
    setBulkProgress({ current: 0, total: equipment.length });

    try {
      const CHUNK_SIZE = 10;
      for (let i = 0; i < equipment.length; i += CHUNK_SIZE) {
        const chunk = equipment.slice(i, i + CHUNK_SIZE);
        const itemsToProcess = chunk.map(item => ({ id: item.id, name: item.name }));
        
        const enrichedData = await getEquipmentIntelligence(itemsToProcess);
        
        if (!enrichedData) {
          throw new Error('فشل الحصول على بيانات الذكاء الاصطناعي.');
        }

        const { updateEquipment } = await import('../lib/api/equipment');
        await Promise.all(enrichedData.map(item => updateEquipment(item.id, {
          smartNameAr: item.smartNameAr,
          smartDescriptionAr: item.smartDescriptionAr,
          imageKeyword: item.imageKeyword,
        })));
        setBulkProgress({ current: Math.min(i + CHUNK_SIZE, equipment.length), total: equipment.length });
        
        if (i + CHUNK_SIZE < equipment.length) {
          await new Promise(r => setTimeout(r, 5000));
        }
      }

      notifyGlobal('تم التحديث الذكي لجميع التجهيزات بنجاح!', 'success');
    } catch (error: unknown) {
      console.error('Error in smart update:', error);
      const errorMsg = error instanceof Error ? error.message : String(error);
      if (errorMsg.includes('429') || errorMsg.includes('quota') || errorMsg.includes('RESOURCE_EXHAUSTED')) {
        notifyGlobal('تم تجاوز حد الاستخدام المسموح به للذكاء الاصطناعي (Quota Exceeded). يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.', 'error');
      } else {
        notifyGlobal('حدث خطأ أثناء التحديث الذكي. يرجى المحاولة لاحقاً.', 'error');
      }
    } finally {
      setIsSmartUpdating(false);
      setBulkProgress({ current: 0, total: 0 });
    }
  };

  const handlePrint = (e: Equipment) => {
    const safePrintablePhoto = isDirectPrintableImageUrl(e.imageUrl)
      ? `<div class="photo-wrap"><img src="${escapeEquipmentHtml(e.imageUrl!.trim())}" alt="${escapeEquipmentHtml(e.name)}" /></div>`
      : '';

    const html = `
      <html dir="rtl">
        <head>
          <title>بطاقة تقنية - ${escapeEquipmentHtml(e.name)}</title>
          <style>
            body { font-family: 'Cairo', sans-serif; padding: 36px; background: #fdfdfb; color: #1a2744; }
            .header { text-align: center; border-bottom: 3px solid #1a2744; padding-bottom: 24px; margin-bottom: 28px; }
            .title { font-size: 28px; font-weight: 900; color: #1a2744; margin-bottom: 8px; }
            .subtitle { font-size: 13px; color: #666; font-weight: bold; }
            .photo-wrap { text-align: center; margin: 0 auto 24px; }
            .photo-wrap img { max-width: 260px; max-height: 190px; object-fit: contain; border-radius: 12px; border: 1px solid #d7dce5; padding: 6px; background: #fff; }
            .details { display: grid; grid-template-columns: 1fr 1fr; gap: 18px 30px; }
            .item { border-bottom: 1px solid #eee; padding: 10px 0; display: flex; justify-content: space-between; gap: 12px; }
            .label { font-weight: 900; color: #1a2744; }
            .value { font-weight: bold; color: #444; text-align: end; }
            .notes-box { margin-top: 24px; padding: 14px; border: 1px solid #e5e7eb; border-radius: 10px; background: #f9fafb; font-size: 13px; line-height: 1.7; }
            .footer { margin-top: 48px; text-align: left; font-size: 12px; color: #888; border-top: 1px solid #eee; padding-top: 16px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="title">بطاقة تقنية للوسيلة التعليمية</div>
            <div class="subtitle">نظام تسيير المخابر المدرسية — سجل الوسائل التعليمية</div>
          </div>
          ${safePrintablePhoto}
          <div class="details">
            <div class="item"><span class="label">اسم الصنف:</span> <span class="value">${escapeEquipmentHtml(e.name)}</span></div>
            <div class="item"><span class="label">الصنف / التصنيف:</span> <span class="value">${escapeEquipmentHtml(getEquipmentTypeLabel(resolveEffectiveEquipmentType(e)))}</span></div>
            <div class="item"><span class="label">رقم التسجيل:</span> <span class="value">${escapeEquipmentHtml(e.serialNumber || '—')}</span></div>
            <div class="item"><span class="label">الحالة الحالية:</span> <span class="value">${escapeEquipmentHtml(getEquipmentStatusLabel(e.status))}</span></div>
            <div class="item"><span class="label">الكمية الإجمالية:</span> <span class="value">${escapeEquipmentHtml(e.totalQuantity)}</span></div>
            <div class="item"><span class="label">الكمية المتوفرة:</span> <span class="value">${escapeEquipmentHtml(e.availableQuantity)}</span></div>
            <div class="item"><span class="label">الكمية التالفة:</span> <span class="value">${escapeEquipmentHtml(e.brokenQuantity)}</span></div>
            <div class="item"><span class="label">مكان الحفظ:</span> <span class="value">${escapeEquipmentHtml(e.location || '—')}</span></div>
            <div class="item"><span class="label">المصدر / الممون:</span> <span class="value">${escapeEquipmentHtml(e.source || e.supplier || '—')}</span></div>
            <div class="item"><span class="label">القيمة:</span> <span class="value">${escapeEquipmentHtml(formatEquipmentPriceDzd(e.price))}</span></div>
            <div class="item"><span class="label">آخر معايرة:</span> <span class="value">${escapeEquipmentHtml(e.lastCalibration || '—')}</span></div>
            <div class="item"><span class="label">المعايرة القادمة:</span> <span class="value">${escapeEquipmentHtml(e.nextCalibration || '—')}</span></div>
          </div>
          ${(e.smartDescriptionAr || e.notes) ? `<div class="notes-box"><strong>المواصفات والملاحظات:</strong> ${escapeEquipmentHtml([e.smartDescriptionAr, e.notes].filter(Boolean).join(' — '))}</div>` : ''}
          <div class="footer">طبع بتاريخ: ${new Date().toLocaleString('ar-DZ')}</div>
        </body>
      </html>
    `;
    openPrintPreview({
      title: `بطاقة تقنية - ${e.name || e.smartNameAr || ''}`,
      subtitle: `رقم التسجيل: ${e.serialNumber || '—'} · المؤسسة: ${schoolName}`,
      type: 'cards',
      cards: [{
        title: e.name || e.smartNameAr || '',
        code: e.serialNumber,
        details: [
          { label: 'الصنف / التصنيف', value: getEquipmentTypeLabel(resolveEffectiveEquipmentType(e)) },
          { label: 'الرقم التسلسلي', value: e.serialNumber || '—' },
          { label: 'الحالة الحالية', value: e.status === 'functional' ? 'سليم وجاهز' : getEquipmentStatusLabel(e.status) },
          { label: 'الكمية الإجمالية', value: e.totalQuantity },
          { label: 'الكمية المتوفرة', value: e.availableQuantity },
          { label: 'الكمية التالفة', value: e.brokenQuantity },
          { label: 'مكان الحفظ', value: e.location || '—' },
          { label: 'المصدر / المورد', value: e.source || e.supplier || '—' },
          { label: 'آخر معايرة', value: e.lastCalibration || '—' },
          { label: 'المعايرة القادمة', value: e.nextCalibration || '—' },
        ]
      }],
      customHtml: html
    });
  };

  const handleSort = (field: keyof Equipment) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      // For price, dates, totalQuantity: default to 'desc' on first click ("من الأكبر إلى الأصغر" / "الأحدث أولاً")
      if (field === 'price' || field === 'totalQuantity' || field === 'registrationDate' || field === 'exitDate' || field === 'foundationalInventory') {
        setSortDirection('desc');
      } else {
        setSortDirection('asc');
      }
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === filteredEquipment.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredEquipment.map(e => e.id));
    }
  };

  const handleBulkDelete = async () => {
    const ok = await confirmGlobal({
      title: 'حذف جماعي للعتاد',
      message: `هل أنت متأكد من حذف ${selectedIds.length} صنف نهائياً من السجل؟`,
      confirmLabel: 'حذف المحدد',
    });
    if (!ok) return;
    try {
      const { deleteEquipmentBulk } = await import('../lib/api/equipment');
      await deleteEquipmentBulk(selectedIds);
      await logActivity(schoolId, LogAction.DELETE, LogModule.EQUIPMENT, `حذف جماعي لـ ${selectedIds.length} صنف`);
      setSelectedIds([]);
      notifyGlobal('تم حذف الأصناف المحددة بنجاح!', 'success');
    } catch (error) {
      console.error('Failed to bulk delete equipment', error);
      notifyGlobal('حدث خطأ أثناء الحذف الجماعي.', 'error');
    }
  };

  const handleBulkStatusUpdate = async (status: Equipment['status']) => {
    try {
      const { updateEquipment } = await import('../lib/api/equipment');
      await Promise.all(selectedIds.map(id => updateEquipment(id, { status })));
      await logActivity(schoolId, LogAction.UPDATE, LogModule.EQUIPMENT, `تحديث حالة جماعي (${status}) لـ ${selectedIds.length} صنف`);
      setSelectedIds([]);
      notifyGlobal('تم تحديث الحالة بنجاح!', 'success');
    } catch (error) {
      console.error('Failed to bulk update status', error);
      notifyGlobal('حدث خطأ أثناء تحديث الحالة.', 'error');
    }
  };

  const smartMissingCount = useMemo(
    () => equipment.filter((item) => isEquipmentMissingInfo(item)).length,
    [equipment]
  );

  const handleRequestSmartUpdate = async (item: Equipment) => {
    setSmartAiError(null);
    setIsAnalyzing(true);
    setSelectedEquipment(item);
    try {
      const result = await getEquipmentIntelligence([
        {
          id: item.id,
          name: item.name,
          type: item.type,
          location: item.location,
          notes: item.notes,
          smartNameAr: item.smartNameAr,
        },
      ]);
      const aiHit = result && result.length > 0 ? result[0] : null;
      const suggestion = normalizeEquipmentSuggestion(item, aiHit);
      const previewEntry = createEquipmentDiffPreviewItem(item, suggestion, true);
      setDiffOverwriteExisting(true);
      setDiffPreviewItems([previewEntry]);
      setIsDiffPreviewOpen(true);
    } catch (error: unknown) {
      if (error instanceof AiServiceError) {
        setSmartAiError({ message: error.message, code: error.code });
        notifyGlobal(error.message, 'error');
      } else {
        console.error(error);
        notifyGlobal('حدث خطأ أثناء تحليل الصنف.', 'error');
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleApproveUpdate = async () => {
    if (!suggestedUpdate || !selectedEquipment) return;
    try {
      const { updateEquipment } = await import('../lib/api/equipment');
      await updateEquipment(selectedEquipment.id, {
        smartNameAr: suggestedUpdate.smartNameAr,
        smartDescriptionAr: suggestedUpdate.smartDescriptionAr,
        imageKeyword: suggestedUpdate.imageKeyword,
      });
      setIsReviewModalOpen(false);
      setSuggestedUpdate(null);
      setSelectedEquipment(null);
      notifyGlobal('تم اعتماد تحديث بيانات الجهاز.', 'success');
    } catch (error) {
      console.error('Failed to approve equipment update', error);
      notifyGlobal('حدث خطأ أثناء تحديث بيانات الجهاز.', 'error');
    }
  };

  const handleCancelSmartAnalysis = () => {
    cancelSmartAnalysisRef.current = true;
  };

  const handleBulkSmartUpdate = async (
    options: EquipmentSmartUpdateOptions = {
      scope: selectedIds.length > 0 ? 'selected' : smartMissingCount > 0 ? 'missing' : 'all',
      overwriteExisting: false,
    }
  ) => {
    const targets = selectEquipmentSmartUpdateTargets(
      equipment,
      selectedIds,
      options.scope
    );

    if (targets.length === 0) {
      setIsBulkConfirmOpen(false);
      notifyGlobal('لا توجد وسائل مطابقة للنطاق المحدد للتحليل.', 'info');
      return;
    }

    setSmartAiError(null);
    setIsBulkConfirmOpen(false);
    setIsBulkUpdating(true);
    cancelSmartAnalysisRef.current = false;

    const CHUNK_SIZE = 8;
    const total = targets.length;
    setBulkProgress({ current: 0, total });

    const previewBuffer: EquipmentDiffPreviewItem[] = [];
    let abortedWithError: AiServiceError | null = null;
    let processed = 0;

    try {
      for (let i = 0; i < total; i += CHUNK_SIZE) {
        if (cancelSmartAnalysisRef.current) break;

        const chunk = targets.slice(i, i + CHUNK_SIZE);
        let chunkResults = null;

        try {
          chunkResults = await getEquipmentIntelligence(
            chunk.map((e) => ({
              id: e.id,
              name: e.name,
              type: e.type,
              location: e.location,
              notes: e.notes,
              smartNameAr: e.smartNameAr,
            }))
          );
        } catch (err: unknown) {
          if (err instanceof AiServiceError) {
            abortedWithError = err;
            break;
          }
          // Fall back cleanly to local deterministic enrichment on non-auth transient errors
          chunkResults = null;
        }

        const aiMap = new Map(
          (chunkResults || []).map((entry) => [entry.id, entry])
        );

        for (const item of chunk) {
          const aiHit = aiMap.get(item.id);
          const suggestion = aiHit
            ? normalizeEquipmentSuggestion(item, aiHit)
            : buildEquipmentLocalFallbackSuggestion(item);
          previewBuffer.push(
            createEquipmentDiffPreviewItem(item, suggestion, options.overwriteExisting)
          );
        }

        processed += chunk.length;
        setBulkProgress({ current: processed, total });
      }

      if (abortedWithError && previewBuffer.length === 0) {
        setSmartAiError({
          message: abortedWithError.message,
          code: abortedWithError.code,
        });
        setIsBulkConfirmOpen(true);
        return;
      }

      if (abortedWithError && previewBuffer.length > 0) {
        setSmartAiError({
          message: `${abortedWithError.message} — تم عرض ما جرى تحليله للمعاينة.`,
          code: abortedWithError.code,
        });
      }

      if (previewBuffer.length > 0) {
        setDiffOverwriteExisting(options.overwriteExisting);
        setDiffPreviewItems(previewBuffer);
        setIsDiffPreviewOpen(true);
      } else if (cancelSmartAnalysisRef.current) {
        notifyGlobal('تم إلغاء عملية التحليل قبل المعاينة.', 'info');
      }
    } catch (error: unknown) {
      console.error(error);
      notifyGlobal('حدث خطأ أثناء تحليل الوسائل التعليمية.', 'error');
    } finally {
      setIsBulkUpdating(false);
    }
  };

  const handleToggleDiffOverwriteMode = (nextOverwrite: boolean) => {
    setDiffOverwriteExisting(nextOverwrite);
    setDiffPreviewItems((prev) =>
      prev.map((entry) =>
        createEquipmentDiffPreviewItem(entry.item, entry.suggestion, nextOverwrite)
      )
    );
  };

  const handleToggleDiffItemApproved = (itemId: string) => {
    setDiffPreviewItems((prev) =>
      prev.map((entry) =>
        entry.item.id === itemId ? { ...entry, approved: !entry.approved } : entry
      )
    );
  };

  const handleSetAllDiffApproved = (approved: boolean) => {
    setDiffPreviewItems((prev) =>
      prev.map((entry) =>
        entry.hasAnyChange ? { ...entry, approved } : { ...entry, approved: false }
      )
    );
  };

  const handleUpdateDiffItemDraftPatch = (
    itemId: string,
    partial: Partial<EquipmentSmartPatch>
  ) => {
    setDiffPreviewItems((prev) =>
      prev.map((entry) => {
        if (entry.item.id !== itemId) return entry;
        const nextPatch: EquipmentSmartPatch = {
          ...entry.draftPatch,
          ...partial,
        };
        return createEquipmentDiffPreviewItem(
          entry.item,
          entry.suggestion,
          diffOverwriteExisting,
          nextPatch,
          true
        );
      })
    );
  };

  const handleKeepDiffFieldCurrentValue = (
    itemId: string,
    field: EquipmentDiffFieldKey
  ) => {
    setDiffPreviewItems((prev) =>
      prev.map((entry) => {
        if (entry.item.id !== itemId) return entry;
        const { item, draftPatch } = entry;
        const nextPatch: EquipmentSmartPatch = { ...draftPatch };

        if (field === 'name') {
          nextPatch.name = item.name || '';
        } else if (field === 'type') {
          nextPatch.type = resolveEffectiveEquipmentType(item);
          nextPatch.typeManuallySet = Boolean(item.typeManuallySet);
        } else if (field === 'location') {
          nextPatch.location = item.location || '';
        } else if (field === 'notes') {
          nextPatch.notes = item.notes || '';
          nextPatch.smartDescriptionAr = item.smartDescriptionAr || item.notes || '';
        } else if (field === 'smartNameAr') {
          nextPatch.smartNameAr = item.smartNameAr || '';
        }

        return createEquipmentDiffPreviewItem(
          item,
          entry.suggestion,
          diffOverwriteExisting,
          nextPatch,
          entry.approved
        );
      })
    );
  };

  const handleApplyApprovedSmartUpdates = async () => {
    const approvedEntries = diffPreviewItems.filter(
      (entry) => entry.approved && entry.hasAnyChange
    );
    if (approvedEntries.length === 0) {
      setIsDiffPreviewOpen(false);
      return;
    }

    setIsApplyingSmartUpdates(true);
    try {
      const { updateEquipment } = await import('../lib/api/equipment');
      const SAVE_CHUNK = 10;
      for (let i = 0; i < approvedEntries.length; i += SAVE_CHUNK) {
        const batch = approvedEntries.slice(i, i + SAVE_CHUNK);
        await Promise.all(
          batch.map((entry) =>
            updateEquipment(entry.item.id, {
              name: entry.draftPatch.name,
              smartNameAr: entry.draftPatch.smartNameAr,
              type: entry.draftPatch.type,
              typeManuallySet: entry.draftPatch.typeManuallySet,
              location: entry.draftPatch.location,
              notes: entry.draftPatch.notes,
              smartDescriptionAr: entry.draftPatch.smartDescriptionAr,
              imageKeyword: entry.draftPatch.imageKeyword,
            })
          )
        );
      }

      await logActivity(
        schoolId,
        LogAction.UPDATE,
        LogModule.EQUIPMENT,
        `تحديث ذكي معتمد بعد المعاينة لـ ${approvedEntries.length} وسيلة تعليمية`
      );

      setIsDiffPreviewOpen(false);
      setDiffPreviewItems([]);
      setSelectedEquipment(null);
      notifyGlobal(
        `تم اعتماد وحفظ التحديثات الذكية على ${approvedEntries.length} وسيلة بنجاح!`,
        'success'
      );
    } catch (error) {
      console.error('Failed to apply approved equipment smart updates', error);
      notifyGlobal('حدث خطأ أثناء حفظ التحديثات المعتمدة.', 'error');
    } finally {
      setIsApplyingSmartUpdates(false);
    }
  };

  const filteredEquipment = useMemo(() => {
    const filtered = equipment.filter(e => {
      const s = (searchTerm || '').toLowerCase().trim();
      const matchesSearch = !s ||
        e.name?.toLowerCase().includes(s) ||
        e.smartNameAr?.toLowerCase().includes(s) ||
        e.serialNumber?.toLowerCase().includes(s) ||
        e.source?.toLowerCase().includes(s) ||
        e.supplier?.toLowerCase().includes(s) ||
        e.location?.toLowerCase().includes(s) ||
        e.price?.toLowerCase().includes(s) ||
        e.registrationDate?.toLowerCase().includes(s) ||
        e.foundationalInventory?.toLowerCase().includes(s) ||
        e.exitDate?.toLowerCase().includes(s) ||
        e.notes?.toLowerCase().includes(s) ||
        getEquipmentStatusLabel(e.status).toLowerCase().includes(s);

      const matchesType = filterType === 'all' ||
        (filterType === 'smart'
          ? !!e.smartNameAr
          : resolveEffectiveEquipmentType(e) === filterType);

      const matchesStatus = filterStatus === 'all' || e.status === filterStatus;

      const matchesExit = filterExitStatus === 'all' ||
        (filterExitStatus === 'active' ? (!e.exitDate || e.exitDate === '---' || e.exitDate === '-') :
        (filterExitStatus === 'exited' ? (!!e.exitDate && e.exitDate !== '---' && e.exitDate !== '-') : true));

      return matchesSearch && matchesType && matchesStatus && matchesExit;
    });

    return sortEquipmentItems(filtered, sortField, sortDirection);
  }, [equipment, searchTerm, filterType, filterStatus, filterExitStatus, sortField, sortDirection]);

  const rowVirtualizer = useVirtualizer({
    count: filteredEquipment.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 58,
    overscan: 10,
  });

  const statusCounts = useMemo(() => countEquipmentByStatus(equipment), [equipment]);
  const typeCounts = useMemo(() => countEquipmentByType(equipment), [equipment]);
  const totalPieces = equipment.reduce((acc, curr) => acc + (Number(curr.totalQuantity) || 0), 0);
  const totalAvailable = equipment.reduce((acc, curr) => acc + (Number(curr.availableQuantity) || 0), 0);
  const totalBroken = equipment.reduce((acc, curr) => acc + (Number(curr.brokenQuantity) || 0), 0);
  const totalTypes = equipment.length;
  const totalEstimatedValue = equipment.reduce((acc, curr) => {
    const num = getPriceNumeric(curr.price);
    return num > 0 ? acc + num : acc;
  }, 0);

  return {
    schoolId,
    schoolName,
    directorate,
    commune,
    searchParams,
    navigate,
    equipment,
    setEquipment,
    loading,
    searchTerm, setSearchTerm,
    filterType, setFilterType,
    filterStatus, setFilterStatus,
    filterExitStatus, setFilterExitStatus,
    isAddModalOpen, setIsAddModalOpen,
    editingEquipment, setEditingEquipment,
    isSmartUpdating,
    isSmartUpdateConfirmOpen, setIsSmartUpdateConfirmOpen,
    bulkProgress,
    sortField,
    setSortField,
    sortDirection,
    setSortDirection,
    qrCodeItem, setQrCodeItem,
    isQRModalOpen, setIsQRModalOpen,
    isQRScannerOpen, setIsQRScannerOpen,
    selectedIds, setSelectedIds,
    fileInputRef,
    isImporting,
    isHistoryModalOpen, setIsHistoryModalOpen,
    selectedEquipHistory,
    currentEquipName,
    isAnalyzing,
    isBulkUpdating,
    suggestedUpdate, setSuggestedUpdate,
    isReviewModalOpen, setIsReviewModalOpen,
    isBulkConfirmOpen, setIsBulkConfirmOpen,
    selectedEquipment,
    newEquipment, setNewEquipment,
    handleAddEquipment,
    handleDeleteEquipment,
    handleImportXLS,
    handleDownloadGeneralInventoryTemplate,
    handleDownloadStarterExcelTemplate,
    handleExportGeneralInventoryXLS,
    handleUpdateStatus,
    handleInlineUpdate,
    handleQuickAddRow,
    handleDuplicateEquipment,
    fetchHistory,
    handleExportXLS,
    handlePrintList,
    handlePrintInventoryCards,
    isStickerModalOpen,
    setIsStickerModalOpen,
    stickerModalItem,
    setStickerModalItem,
    handleExportPDF,
    handleExportWord,
    handleSmartUpdate,
    handlePrint,
    handleSort,
    handleToggleSelect,
    handleSelectAll,
    handleBulkDelete,
    handleBulkStatusUpdate,
    handleRequestSmartUpdate,
    handleApproveUpdate,
    handleBulkSmartUpdate,
    handleCancelSmartAnalysis,
    smartMissingCount,
    smartAiError,
    setSmartAiError,
    isDiffPreviewOpen,
    setIsDiffPreviewOpen,
    diffPreviewItems,
    diffOverwriteExisting,
    isApplyingSmartUpdates,
    handleToggleDiffOverwriteMode,
    handleToggleDiffItemApproved,
    handleSetAllDiffApproved,
    handleUpdateDiffItemDraftPatch,
    handleKeepDiffFieldCurrentValue,
    handleApplyApprovedSmartUpdates,
    handleAutoClassifyAll,
    isClassifyingTypes,
    filteredEquipment,
    statusCounts,
    typeCounts,
    rowVirtualizer,
    parentRef,
    totalPieces,
    totalAvailable,
    totalBroken,
    totalTypes,
    totalEstimatedValue
  };
}
