import { useState, useEffect, useRef, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { useRegisterPageAi } from '../context/PageAiContext';
import {
  Beaker,
  Plus,
  Search,
  Filter,
  Download,
  FileUp,
  History,
  AlertTriangle,
  CheckCircle,
  Monitor,
  Trash2,
  Edit,
  X,
  Printer,
  Package,
  Sparkles,
  FileText,
  RefreshCw,
  FileDown,
  FileSpreadsheet,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  QrCode,
  Layers,
  Check,
  CheckCircle2,
  Copy,
  SlidersHorizontal,
  Table as TableIcon,
  Coins,
  Tag,
  ShieldCheck,
  ChevronDown,
  Eye,
  Gauge,
  Cpu,
  Wrench,
  Dna,
  Sofa
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { cn, formatSchoolWithCommune, resolveActiveLabRank } from '../lib/utils';
import QRScanner from '../components/QRScanner';
import EquipmentStickerModal from '../components/EquipmentStickerModal';
import { EquipmentSmartConfirmModal } from '../components/EquipmentSmartConfirmModal';
import { EquipmentSmartDiffPreviewModal } from '../components/EquipmentSmartDiffPreviewModal';
import UserAiKeyQuickPrompt from '../components/UserAiKeyQuickPrompt';
import {
  createGlasswarePrintPreviewData,
  resolveGlasswareCardSchoolInfo,
} from '../services/glasswareStockCardPrintService';
import { findGlasswareCatalogMatch } from '../data/glasswareCatalog';
import {
  EQUIPMENT_STATUS_OPTIONS,
  EQUIPMENT_TYPE_OPTIONS,
  EquipmentType as EquipmentCategory,
  getEquipmentStatusLabel,
  getEquipmentTypeLabel,
} from '../types/equipment';
import type { Equipment } from '../types/equipment';
import { useEquipmentLogic } from '../hooks/useEquipmentLogic';
import { usePrintSettings } from '../context/PrintSettingsContext';
import { useSchool } from '../context/SchoolContext';
import { useUserRole } from '../context/UserRoleContext';
import { useTranslation } from 'react-i18next';
import { notifyGlobal } from '../context/FeedbackContext';
import { formatMaintenanceTimestamp } from '../utils/equipmentSort';
import { EQUIPMENT_STATUS_PRINT_META } from '../utils/equipmentStatusPrint';
import {
  classifyEquipmentType,
  getEquipmentCategoryBadgeStyle,
  resolveEffectiveEquipmentType,
} from '../utils/equipmentCategory';
import * as XLSX from 'xlsx';
import { buildEquipmentExportWorkbook } from '../utils/equipmentExcelService';

function renderCategoryIcon(type: EquipmentCategory) {
  switch (type) {
    case 'glassware':
      return <Beaker size={14} />;
    case 'tech':
      return <Monitor size={14} />;
    case 'optics':
      return <Eye size={14} />;
    case 'measurement':
      return <Gauge size={14} />;
    case 'biology':
      return <Dna size={14} />;
    case 'tools':
      return <Wrench size={14} />;
    case 'it_exao':
      return <Cpu size={14} />;
    case 'safety':
      return <ShieldCheck size={14} />;
    case 'furniture':
      return <Sofa size={14} />;
    default:
      return <Package size={14} />;
  }
}

type HeaderMenuKind = 'print' | 'export' | null;

export default function Equipment({ isNested = false }: { isNested?: boolean }) {
  const { t, i18n } = useTranslation();
  const {
    schoolName,
    directorate,
    commune,
    equipment,
    loading,
    searchTerm,
    setSearchTerm,
    filterType,
    setFilterType,
    filterStatus,
    setFilterStatus,
    filterExitStatus,
    setFilterExitStatus,
    isAddModalOpen,
    setIsAddModalOpen,
    editingEquipment,
    setEditingEquipment,
    bulkProgress,
    sortField,
    setSortField,
    sortDirection,
    setSortDirection,
    qrCodeItem,
    setQrCodeItem,
    isQRModalOpen,
    setIsQRModalOpen,
    isQRScannerOpen,
    setIsQRScannerOpen,
    selectedIds,
    setSelectedIds,
    fileInputRef,
    isImporting,
    isHistoryModalOpen,
    setIsHistoryModalOpen,
    selectedEquipHistory,
    currentEquipName,
    isAnalyzing,
    isBulkUpdating,
    isBulkConfirmOpen,
    setIsBulkConfirmOpen,
    newEquipment,
    setNewEquipment,
    handleAddEquipment,
    handleDeleteEquipment,
    handleImportXLS,
    handleDownloadGeneralInventoryTemplate,
    handleDownloadStarterExcelTemplate,
    handleExportGeneralInventoryXLS,
    handleInlineUpdate,
    handleQuickAddRow,
    handleDuplicateEquipment,
    fetchHistory,
    handlePrintList,
    handlePrintInventoryCards,
    isStickerModalOpen,
    setIsStickerModalOpen,
    stickerModalItem,
    handleExportPDF,
    handleExportWord,
    handlePrint,
    handleSort,
    handleToggleSelect,
    handleSelectAll,
    handleBulkDelete,
    handleBulkStatusUpdate,
    handleRequestSmartUpdate,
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
    totalEstimatedValue,
  } = useEquipmentLogic(isNested);

  const { academicYear, jobTitle, educationLevel } = useSchool();
  const { userProfile } = useUserRole();
  const { openPrintPreview } = usePrintSettings();

  const [isInlineEditMode, setIsInlineEditMode] = useState<boolean>(true);
  const [saveIndicator, setSaveIndicator] = useState<{ [key: string]: boolean }>({});
  const [isOfficialRegistryModalOpen, setIsOfficialRegistryModalOpen] = useState<boolean>(false);
  const [isFitScreen, setIsFitScreen] = useState<boolean>(true);
  const [openMenu, setOpenMenu] = useState<HeaderMenuKind>(null);
  const menusRef = useRef<HTMLDivElement>(null);
  const isTypeManuallyChosenRef = useRef<boolean>(false);

  useEffect(() => {
    if (!openMenu) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (menusRef.current && !menusRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu]);

  const resetEquipmentForm = () => {
    isTypeManuallyChosenRef.current = false;
    setIsAddModalOpen(false);
    setEditingEquipment(null);
    setNewEquipment({
      name: '',
      type: 'glassware',
      typeManuallySet: false,
      serialNumber: '',
      status: 'functional',
      totalQuantity: 0,
      availableQuantity: 0,
      brokenQuantity: 0,
      supplier: '',
      location: '',
      notes: '',
      source: '',
      price: '',
      registrationDate: '',
      exitDate: '',
      foundationalInventory: '',
      decennialReview: '',
    });
  };

  const triggerInlineEdit = (id: string, field: keyof Equipment, val: unknown) => {
    handleInlineUpdate(id, field, val);
    const key = `${id}_${String(field)}`;
    setSaveIndicator((prev) => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setSaveIndicator((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }, 1400);
  };

  const openEditModal = (item: Equipment) => {
    isTypeManuallyChosenRef.current = Boolean(item.typeManuallySet);
    setEditingEquipment(item);
    setNewEquipment({
      name: item.name,
      type: resolveEffectiveEquipmentType(item),
      typeManuallySet: Boolean(item.typeManuallySet),
      serialNumber: item.serialNumber,
      status: item.status,
      totalQuantity: item.totalQuantity,
      availableQuantity: item.availableQuantity,
      brokenQuantity: item.brokenQuantity,
      supplier: item.source || item.supplier || '',
      location: item.location || '',
      notes: item.notes || '',
      source: item.source || item.supplier || '',
      price: item.price || '',
      registrationDate: item.registrationDate || item.foundationalInventory || '',
      exitDate: item.exitDate || '',
      foundationalInventory: item.foundationalInventory || '',
      decennialReview: item.decennialReview || '',
    });
    setIsAddModalOpen(true);
  };

  const activeOfficerRank = resolveActiveLabRank(jobTitle, userProfile?.grade);

  useRegisterPageAi({
    pageId: 'equipment-inventory',
    titleAr: 'سجل الوسائل التعليمية والعتاد',
    supportsCamera: true,
    snapshotSummary: useMemo(
      () => ({
        totalTypes,
        totalPieces,
        totalAvailable,
        totalBroken,
        totalEstimatedValue,
        filteredCount: filteredEquipment.length,
        statusCounts,
        typeCounts,
        sampleItems: filteredEquipment.slice(0, 10).map((e) => ({
          name: e.name,
          type: getEquipmentTypeLabel(resolveEffectiveEquipmentType(e)),
          status: getEquipmentStatusLabel(e.status),
          qty: e.totalQuantity,
          available: e.availableQuantity,
          location: e.location,
        })),
      }),
      [
        totalTypes,
        totalPieces,
        totalAvailable,
        totalBroken,
        totalEstimatedValue,
        filteredEquipment,
        statusCounts,
        typeCounts,
      ]
    ),
    editableFieldsHint: [
      { key: 'nameAr', label: 'التسمية بالعربية', currentValue: newEquipment.name || '' },
      { key: 'status', label: 'الحالة (functional/maintenance/broken)', currentValue: newEquipment.status || 'functional' },
      { key: 'quantity', label: 'الكمية الإجمالية', currentValue: String(newEquipment.totalQuantity || 1) },
      { key: 'location', label: 'موقع التخزين', currentValue: newEquipment.location || '' },
      { key: 'notes', label: 'ملاحظات إضافية', currentValue: newEquipment.notes || '' },
    ],
    onApplyImageInspection: (inspection, editedFields) => {
      const nameVal = (editedFields.nameAr || inspection.detectedNameAr || '').trim();
      const qtyRaw = parseInt(editedFields.quantity || inspection.suggestedQuantity || '1', 10);
      const safeQty = Number.isFinite(qtyRaw) && qtyRaw > 0 ? qtyRaw : 1;
      const statusText = (editedFields.status || inspection.conditionStatus || '').toLowerCase();
      const mappedStatus =
        statusText.includes('عطل') || statusText.includes('تالف') || statusText.includes('broken')
          ? 'broken'
          : statusText.includes('صيانة') || statusText.includes('maintenance')
          ? 'maintenance'
          : 'functional';
      const inferredType = classifyEquipmentType({
        name: nameVal || inspection.detectedNameFr || '',
      });

      setEditingEquipment(null);
      setNewEquipment((prev) => ({
        ...prev,
        name: nameVal || prev.name || '',
        type: inferredType,
        status: mappedStatus,
        totalQuantity: safeQty,
        availableQuantity: mappedStatus === 'broken' ? 0 : safeQty,
        brokenQuantity: mappedStatus === 'broken' ? safeQty : 0,
        location: editedFields.location || inspection.suggestedLocation || prev.location || '',
        notes: editedFields.notes || inspection.hazardNotes || prev.notes || '',
      }));
      setIsAddModalOpen(true);
      notifyGlobal('تمت تعبئة نموذج الوسيلة التعليمية من الفحص البصري. راجعها واضغط حفظ.', 'success');
    },
    onApplyProposal: (proposal, selectedKeys) => {
      const map = Object.fromEntries(
        proposal.fields.filter((f) => selectedKeys.includes(f.key)).map((f) => [f.key, f.proposedValue])
      );
      const qtyRaw = map.quantity ? parseInt(map.quantity, 10) : NaN;
      setEditingEquipment(null);
      setNewEquipment((prev) => ({
        ...prev,
        name: map.nameAr || map.name || prev.name || '',
        location: map.location || prev.location || '',
        notes: map.notes || proposal.draftText || prev.notes || '',
        ...(Number.isFinite(qtyRaw) && qtyRaw > 0
          ? { totalQuantity: qtyRaw, availableQuantity: qtyRaw }
          : {}),
      }));
      setIsAddModalOpen(true);
      notifyGlobal('تم تمرير الاقتراح إلى استمارة إضافة العتاد للمراجعة والحفظ.', 'success');
    },
  });

  return (
    <div
      className={cn('space-y-6 max-w-7xl mx-auto pb-24 font-sans', !isNested && 'px-4 sm:px-6')}
      dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}
    >
      {!isNested && (
        <Helmet>
          <title>سجل الوسائل التعليمية — نظام تسيير المخابر</title>
        </Helmet>
      )}

      {/* Hidden Excel File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImportXLS}
        className="hidden"
        accept=".xls,.xlsx"
      />

      {/* Print-Only Header */}
      <div className="hidden print:block mb-8 border-b-2 border-black pb-6">
        <div className="flex justify-between items-start mb-4">
          <div className="text-right text-sm font-bold">
            <p>مديرية التربية لولاية: {directorate || 'أم البواقي'}</p>
            <p>{formatSchoolWithCommune(schoolName, commune) || 'المؤسسة التربوية'}</p>
          </div>
          <div className="text-center">
            <p className="font-black text-base">الجمهورية الجزائرية الديمقراطية الشعبية</p>
            <p className="font-bold text-sm">وزارة التربية الوطنية</p>
          </div>
          <div className="text-left text-sm font-bold">
            <p>
              السنة الدراسية: <span dir="ltr">{academicYear || '2026/2027'}</span>
            </p>
          </div>
        </div>
        <h2 className="text-center text-2xl font-black underline mt-6">
          {t('equipment.title', 'سجل الوسائل التعليمية')}
        </h2>
      </div>

      {/* Workspace Header & Grouped Action Menus */}
      {!isNested && (
        <header className="bg-surface-container-lowest rounded-2xl border border-outline/15 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-bold text-primary/75">
              {t('equipment.badge', 'الجرد والمخزون · مخبر الوسائل التعليمية')}
            </p>
            <h1 className="text-2xl sm:text-3xl font-black text-primary tracking-tight">
              {t('equipment.title', 'سجل الوسائل التعليمية')}
            </h1>
            <p className="text-xs sm:text-sm font-medium text-on-surface/65 max-w-2xl">
              {t(
                'equipment.subtitle',
                'إدارة وتتبع الوسائل التعليمية والأجهزة التقنية والزجاجيات وفق سجل الجرد العام'
              )}
            </p>
          </div>

          <div ref={menusRef} className="flex flex-wrap items-center gap-2.5 shrink-0">
            {/* Grouped Menu 1: Print & Official Preview */}
            <div className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={openMenu === 'print'}
                onClick={() => setOpenMenu((prev) => (prev === 'print' ? null : 'print'))}
                className={cn(
                  'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                  openMenu === 'print'
                    ? 'bg-primary/10 border-primary/40 text-primary'
                    : 'bg-surface border-outline/20 text-primary hover:bg-surface-container-low'
                )}
              >
                <Printer size={16} />
                <span>الطباعة والمعاينة</span>
                <ChevronDown
                  size={14}
                  className={cn('transition-transform duration-150', openMenu === 'print' && 'rotate-180')}
                />
              </button>

              {openMenu === 'print' && (
                <div
                  role="menu"
                  aria-label="خيارات الطباعة والمعاينة"
                  className="absolute end-0 mt-2 w-72 sm:w-80 max-h-[75vh] overflow-y-auto rounded-xl bg-surface border border-outline/15 shadow-xl p-1.5 z-40"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpenMenu(null);
                      setIsOfficialRegistryModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer"
                  >
                    <FileText size={15} className="text-primary shrink-0" />
                    <span>معاينة السجل الرسمي (8 أعمدة)</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpenMenu(null);
                      handlePrintList();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer"
                  >
                    <Printer size={15} className="text-primary shrink-0" />
                    <span>{t('equipment.btn_print_list', 'طباعة القائمة')}</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpenMenu(null);
                      handlePrintInventoryCards();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer"
                  >
                    <Tag size={15} className="text-primary shrink-0" />
                    <span>{t('equipment.btn_print_cards', 'طباعة بطاقات / ملصقات الجرد')}</span>
                  </button>

                  <div className="my-1.5 border-t border-outline/10" />
                  <p className="px-3 py-1.5 text-[11px] font-bold text-on-surface/55">
                    قوائم خاصة حسب الحالة
                  </p>

                  {EQUIPMENT_STATUS_PRINT_META.map((meta) => (
                    <button
                      key={meta.status}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setOpenMenu(null);
                        handlePrintList(meta.status);
                      }}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className={cn('w-2 h-2 rounded-full shrink-0', meta.dotClass)}
                          aria-hidden="true"
                        />
                        <span className="truncate">{meta.menuLabel}</span>
                      </span>
                      <span className="px-1.5 py-0.5 rounded-md bg-surface-container text-[11px] font-mono tabular-nums text-on-surface/75 shrink-0">
                        {statusCounts[meta.status] || 0}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Grouped Menu 2: Export & Import */}
            <div className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={openMenu === 'export'}
                onClick={() => setOpenMenu((prev) => (prev === 'export' ? null : 'export'))}
                className={cn(
                  'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                  openMenu === 'export'
                    ? 'bg-primary/10 border-primary/40 text-primary'
                    : 'bg-surface border-outline/20 text-primary hover:bg-surface-container-low'
                )}
              >
                <FileSpreadsheet size={16} />
                <span>تصدير واستيراد</span>
                <ChevronDown
                  size={14}
                  className={cn('transition-transform duration-150', openMenu === 'export' && 'rotate-180')}
                />
              </button>

              {openMenu === 'export' && (
                <div
                  role="menu"
                  aria-label="خيارات التصدير والاستيراد"
                  className="absolute end-0 mt-2 w-68 rounded-xl bg-surface border border-outline/15 shadow-xl p-1.5 z-40"
                >
                  <p className="px-3 py-1.5 text-[11px] font-bold text-on-surface/50">
                    تصدير السجل
                  </p>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpenMenu(null);
                      handleExportGeneralInventoryXLS();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors text-start cursor-pointer"
                  >
                    <FileSpreadsheet size={15} className="text-emerald-600 shrink-0" />
                    <span>تصدير السجل الشامل (Excel)</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpenMenu(null);
                      handleExportPDF();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer"
                  >
                    <FileText size={15} className="text-primary shrink-0" />
                    <span>{t('common.export_pdf', 'تصدير PDF')}</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpenMenu(null);
                      handleExportWord();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-sky-500/10 hover:text-sky-700 dark:hover:text-sky-300 transition-colors text-start cursor-pointer"
                  >
                    <FileDown size={15} className="text-sky-600 shrink-0" />
                    <span>{t('common.export_word', 'تصدير Word')}</span>
                  </button>

                  <div className="my-1.5 border-t border-outline/10" />
                  <p className="px-3 py-1.5 text-[11px] font-bold text-on-surface/50">
                    الاستيراد والقوالب
                  </p>
                  <button
                    type="button"
                    role="menuitem"
                    disabled={isImporting}
                    onClick={() => {
                      setOpenMenu(null);
                      fileInputRef.current?.click();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start disabled:opacity-50 cursor-pointer"
                  >
                    <FileUp size={15} className="text-primary shrink-0" />
                    <span>
                      {isImporting ? 'جاري الاستيراد...' : t('common.import_xls', 'استيراد سجل الجرد (Excel)')}
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpenMenu(null);
                      handleDownloadGeneralInventoryTemplate();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer"
                  >
                    <Download size={15} className="text-primary shrink-0" />
                    <span>تحميل نموذج Excel الشامل (كافة البيانات)</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpenMenu(null);
                      handleDownloadStarterExcelTemplate();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-on-surface/80 hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer"
                  >
                    <FileSpreadsheet size={15} className="text-on-surface/60 shrink-0" />
                    <span>تحميل قالب فارغ لإضافة وسائل جديدة</span>
                  </button>
                </div>
              )}
            </div>

            {/* Utility Segmented Actions: QR & Smart Update */}
            <div className="inline-flex items-center rounded-xl border border-outline/20 bg-surface p-0.5">
              <button
                type="button"
                onClick={() => setIsQRScannerOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-primary hover:bg-surface-container-low transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <QrCode size={15} />
                <span>{t('common.scan_qr', 'مسح QR')}</span>
              </button>
              <span className="h-4 w-px bg-outline/15" aria-hidden="true" />
              <button
                type="button"
                onClick={() => setIsBulkConfirmOpen(true)}
                disabled={isBulkUpdating || equipment.length === 0}
                title="فتح نافذة التحديث الذكي ومقارنة البيانات"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-primary hover:bg-surface-container-low transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isBulkUpdating ? (
                  <RefreshCw size={15} className="animate-spin" />
                ) : (
                  <Sparkles size={15} />
                )}
                <span>تحديث ذكي</span>
                {smartMissingCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-md bg-primary/10 text-primary text-[10px] font-mono tabular-nums font-black">
                    {smartMissingCount}
                  </span>
                )}
              </button>
              <span className="h-4 w-px bg-outline/15" aria-hidden="true" />
              <button
                type="button"
                onClick={() => handleAutoClassifyAll(true)}
                disabled={isClassifyingTypes || equipment.length === 0}
                title="تصنيف جميع التجهيزات والوسائل تلقائياً حسب نوع كل جهاز"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-primary hover:bg-surface-container-low transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isClassifyingTypes ? (
                  <RefreshCw size={15} className="animate-spin" />
                ) : (
                  <Layers size={15} />
                )}
                <span>تصنيف تلقائي</span>
              </button>
            </div>

            {/* Primary CTA */}
            <button
              type="button"
              onClick={() => {
                isTypeManuallyChosenRef.current = false;
                setEditingEquipment(null);
                setNewEquipment({
                  name: '',
                  type: 'glassware',
                  typeManuallySet: false,
                  serialNumber: '',
                  status: 'functional',
                  totalQuantity: 0,
                  availableQuantity: 0,
                  brokenQuantity: 0,
                  supplier: '',
                  location: '',
                  notes: '',
                  source: '',
                  price: '',
                  registrationDate: '',
                  exitDate: '',
                  foundationalInventory: '',
                  decennialReview: '',
                });
                setIsAddModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-black hover:bg-primary/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus size={16} />
              <span>{t('equipment.btn_add', 'إضافة وسيلة')}</span>
            </button>
          </div>
        </header>
      )}

      {/* Inline AI Key / Error Prompt Banner */}
      {smartAiError && !isBulkConfirmOpen && (
        <section
          aria-label="تنبيه التحليل الذكي"
          className="rounded-2xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/25 p-4 space-y-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs font-bold text-rose-800 dark:text-rose-200 leading-relaxed">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              <span>{smartAiError.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setSmartAiError(null)}
              aria-label="إغلاق التنبيه"
              className="p-1 text-rose-700 dark:text-rose-300 hover:opacity-75 cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>
          <UserAiKeyQuickPrompt
            errorCode={smartAiError.code}
            onKeyReady={() => setSmartAiError(null)}
          />
        </section>
      )}

      {/* 5-Column KPI Summary Strip (Tabular Numerals, Single Elevation) */}
      {!isNested && (
        <section aria-label="إحصائيات سجل الوسائل التعليمية" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <button
            type="button"
            onClick={() => setFilterStatus('all')}
            className={cn(
              'p-4 rounded-2xl border bg-surface-container-lowest text-start transition-colors cursor-pointer',
              filterStatus === 'all' ? 'border-primary/35' : 'border-outline/15 hover:border-primary/30'
            )}
          >
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-on-surface/60">
              <span>{t('equipment.stat_types', 'أصناف الوسائل')}</span>
              <Layers size={15} className="text-primary" />
            </div>
            <p className="text-2xl font-black text-primary font-mono tabular-nums mt-2">
              {totalTypes}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setFilterStatus('all')}
            className="p-4 rounded-2xl border border-outline/15 hover:border-primary/30 bg-surface-container-lowest text-start transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-on-surface/60">
              <span>{t('equipment.stat_total_pieces', 'إجمالي الكميات')}</span>
              <Package size={15} className="text-primary" />
            </div>
            <p className="text-2xl font-black text-primary font-mono tabular-nums mt-2">
              {totalPieces}
            </p>
          </button>

          <div className="p-4 rounded-2xl border border-outline/15 bg-surface-container-lowest">
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-on-surface/60">
              <span>القيمة التقديرية</span>
              <Coins size={15} className="text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-emerald-700 dark:text-emerald-300 font-mono tabular-nums mt-2 truncate">
              {totalEstimatedValue > 0 ? `${totalEstimatedValue.toLocaleString('fr-DZ')} دج` : 'قيد التسعير'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setFilterStatus(filterStatus === 'functional' ? 'all' : 'functional')}
            className={cn(
              'p-4 rounded-2xl border bg-surface-container-lowest text-start transition-colors cursor-pointer',
              filterStatus === 'functional'
                ? 'border-emerald-500/45 bg-emerald-500/[0.04]'
                : 'border-outline/15 hover:border-emerald-500/35'
            )}
          >
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-on-surface/60">
              <span>{t('equipment.stat_functional', 'سليمة / جاهزة')}</span>
              <CheckCircle size={15} className="text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className="text-2xl font-black text-emerald-700 dark:text-emerald-300 font-mono tabular-nums mt-2">
              {totalAvailable}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setFilterStatus(filterStatus === 'broken' ? 'all' : 'broken')}
            className={cn(
              'p-4 rounded-2xl border bg-surface-container-lowest text-start transition-colors cursor-pointer',
              filterStatus === 'broken'
                ? 'border-error/45 bg-error/[0.04]'
                : 'border-outline/15 hover:border-error/35'
            )}
          >
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-on-surface/60">
              <span>{t('equipment.stat_broken', 'صيانة / مشطوبة')}</span>
              <AlertTriangle size={15} className="text-error" />
            </div>
            <p className="text-2xl font-black text-error font-mono tabular-nums mt-2">
              {totalBroken}
            </p>
          </button>
        </section>
      )}

      {/* Main Registry Table Container */}
      <div className="bg-surface-container-lowest rounded-2xl overflow-hidden border border-outline/15">
        {/* Filter & Table Utility Bar */}
        <div className="p-4 flex flex-col xl:flex-row justify-between items-stretch xl:items-center gap-3 bg-surface-container-low/50 border-b border-outline/10">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative min-w-[230px] flex-1 max-w-md group">
              <Search
                className="absolute start-3.5 top-1/2 -translate-y-1/2 text-primary/45 group-focus-within:text-primary transition-colors"
                size={16}
              />
              <input
                type="text"
                aria-label="بحث في سجل الوسائل التعليمية"
                className="w-full bg-surface border border-outline/15 rounded-xl ps-10 pe-8 py-2 text-xs font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start"
                placeholder="بحث بالتسمية، رقم التسجيل، المصدر، القيمة، الملاحظات..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  type="button"
                  aria-label="مسح البحث"
                  onClick={() => setSearchTerm('')}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 text-on-surface/45 hover:text-primary p-1 cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Type Filter */}
            <div className="flex items-center gap-1.5 bg-surface px-2.5 py-1.5 rounded-xl border border-outline/15">
              <Filter size={14} className="text-primary/55 shrink-0" />
              <select
                aria-label="تصفية حسب الصنف / التصنيف"
                className="bg-transparent border-none text-xs font-bold text-primary focus:ring-0 cursor-pointer py-0.5 outline-none"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="all">كل الأصناف والتصنيفات</option>
                {EQUIPMENT_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label} ({typeCounts[opt.value] || 0})
                  </option>
                ))}
                <option value="smart">محدّث ذكياً</option>
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1.5 bg-surface px-2.5 py-1.5 rounded-xl border border-outline/15">
              <CheckCircle2 size={14} className="text-primary/55 shrink-0" />
              <select
                aria-label="تصفية حسب الحالة"
                className="bg-transparent border-none text-xs font-bold text-primary focus:ring-0 cursor-pointer py-0.5 outline-none"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">كل الحالات</option>
                {EQUIPMENT_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Exit / Active Filter */}
            <div className="flex items-center gap-1.5 bg-surface px-2.5 py-1.5 rounded-xl border border-outline/15">
              <SlidersHorizontal size={14} className="text-primary/55 shrink-0" />
              <select
                aria-label="تصفية حسب وضعية التواجد"
                className="bg-transparent border-none text-xs font-bold text-primary focus:ring-0 cursor-pointer py-0.5 outline-none"
                value={filterExitStatus}
                onChange={(e) => setFilterExitStatus(e.target.value)}
              >
                <option value="all">الكل (الحالية + المشطوبة)</option>
                <option value="active">المتواجدة حالياً فقط</option>
                <option value="exited">المشطوبة / الخارجة</option>
              </select>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 bg-surface px-2.5 py-1.5 rounded-xl border border-primary/20">
              <ArrowUpDown size={14} className="text-primary shrink-0" />
              <select
                aria-label="ترتيب الجدول"
                className="bg-transparent border-none text-xs font-bold text-primary focus:ring-0 cursor-pointer py-0.5 outline-none"
                value={`${sortField}_${sortDirection}`}
                onChange={(e) => {
                  const val = e.target.value;
                  const [field, dir] = val.split('_') as [keyof Equipment | 'none', 'asc' | 'desc'];
                  setSortField(field);
                  setSortDirection(dir);
                }}
              >
                <option value="serialNumber_asc">رقم التسجيل (1 ← 99)</option>
                <option value="serialNumber_desc">رقم التسجيل (99 ← 1)</option>
                <option value="price_desc">القيمة (الأعلى أولاً)</option>
                <option value="price_asc">القيمة (الأدنى أولاً)</option>
                <option value="name_asc">التسمية (أ ← ي)</option>
                <option value="name_desc">التسمية (ي ← أ)</option>
                <option value="registrationDate_desc">تاريخ التكفل (الأحدث)</option>
                <option value="registrationDate_asc">تاريخ التكفل (الأقدم)</option>
                <option value="totalQuantity_desc">الكمية (الأكبر أولاً)</option>
                <option value="totalQuantity_asc">الكمية (الأقل أولاً)</option>
                <option value="exitDate_desc">تاريخ الخروج (الأحدث)</option>
              </select>
            </div>
          </div>

          {/* Table Mode Actions (Inline Edit, Quick Row, Fit Screen) */}
          <div className="flex flex-wrap items-center gap-2 justify-end shrink-0">
            <button
              type="button"
              onClick={handleQuickAddRow}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-on-primary text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="إضافة سطر جديد فارغ مباشرة في الجدول"
            >
              <Plus size={14} />
              <span>سطر سريع</span>
            </button>

            <button
              type="button"
              aria-pressed={isInlineEditMode}
              onClick={() => setIsInlineEditMode(!isInlineEditMode)}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                isInlineEditMode
                  ? 'bg-amber-500/12 border-amber-500/35 text-amber-800 dark:text-amber-300'
                  : 'bg-surface border-outline/15 text-on-surface/65 hover:text-primary'
              )}
              title="تفعيل أو تعطيل التعديل المباشر داخل خلايا الجدول"
            >
              <Edit size={14} />
              <span>{isInlineEditMode ? 'تعديل مباشر: مفعل' : 'تعديل مباشر: معطل'}</span>
            </button>

            <button
              type="button"
              aria-pressed={isFitScreen}
              onClick={() => setIsFitScreen(!isFitScreen)}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                isFitScreen
                  ? 'bg-primary/10 border-primary/25 text-primary'
                  : 'bg-surface border-outline/15 text-on-surface/65 hover:text-primary'
              )}
            >
              <TableIcon size={14} />
              <span>{isFitScreen ? 'ملائم للشاشة' : 'عرض موسّع'}</span>
            </button>
          </div>
        </div>

        {/* Virtualized Registry Table */}
        <div
          className={cn(
            'overflow-y-auto max-h-[700px] custom-scrollbar',
            isFitScreen ? 'overflow-x-hidden w-full' : 'overflow-x-auto'
          )}
          ref={parentRef}
        >
          <table
            className={cn(
              'w-full text-right border-collapse',
              isFitScreen ? 'table-fixed text-xs' : 'min-w-[1250px] text-xs'
            )}
          >
            <thead className="sticky top-0 z-20">
              <tr className="bg-surface-container-low text-on-surface/70 text-[11px] font-black border-b border-outline/15">
                <th className={cn('py-3 text-center', isFitScreen ? 'w-9' : 'w-10')}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={
                      selectedIds.length === filteredEquipment.length && filteredEquipment.length > 0
                    }
                    aria-label="تحديد كل الصفوف"
                    onClick={handleSelectAll}
                    className={cn(
                      'w-4 h-4 rounded border-2 cursor-pointer flex items-center justify-center transition-colors mx-auto',
                      selectedIds.length === filteredEquipment.length && filteredEquipment.length > 0
                        ? 'bg-primary border-primary text-on-primary'
                        : 'border-outline/35 hover:border-primary/60'
                    )}
                  >
                    {selectedIds.length === filteredEquipment.length && filteredEquipment.length > 0 && (
                      <Check size={10} strokeWidth={3} />
                    )}
                  </button>
                </th>
                <th
                  className={cn(
                    'py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1',
                    isFitScreen ? 'w-20' : 'w-24',
                    sortField === 'serialNumber' && 'text-primary'
                  )}
                  onClick={() => handleSort('serialNumber')}
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>رقم التسجيل</span>
                    {sortField === 'serialNumber' ? (
                      sortDirection === 'asc' ? (
                        <ArrowUp size={13} className="text-primary" />
                      ) : (
                        <ArrowDown size={13} className="text-primary" />
                      )
                    ) : (
                      <ArrowUpDown size={12} className="opacity-30" />
                    )}
                  </div>
                </th>
                <th
                  className={cn(
                    'py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1',
                    isFitScreen ? 'w-24' : 'w-28',
                    sortField === 'registrationDate' && 'text-primary'
                  )}
                  onClick={() => handleSort('registrationDate')}
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>تاريخ التكفل</span>
                    {sortField === 'registrationDate' ? (
                      sortDirection === 'asc' ? (
                        <ArrowUp size={13} className="text-primary" />
                      ) : (
                        <ArrowDown size={13} className="text-primary" />
                      )
                    ) : (
                      <ArrowUpDown size={12} className="opacity-30" />
                    )}
                  </div>
                </th>
                <th
                  className={cn(
                    'py-3 cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-2 text-start',
                    isFitScreen ? 'w-[21%]' : 'w-64',
                    sortField === 'name' && 'text-primary'
                  )}
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center gap-1">
                    <span>تعيين الشيء</span>
                    {sortField === 'name' ? (
                      sortDirection === 'asc' ? (
                        <ArrowUp size={13} className="text-primary" />
                      ) : (
                        <ArrowDown size={13} className="text-primary" />
                      )
                    ) : (
                      <ArrowUpDown size={12} className="opacity-30" />
                    )}
                  </div>
                </th>
                <th
                  className={cn(
                    'py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1',
                    isFitScreen ? 'w-14' : 'w-16',
                    sortField === 'totalQuantity' && 'text-primary'
                  )}
                  onClick={() => handleSort('totalQuantity')}
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>الكمية</span>
                    {sortField === 'totalQuantity' ? (
                      sortDirection === 'asc' ? (
                        <ArrowUp size={13} className="text-primary" />
                      ) : (
                        <ArrowDown size={13} className="text-primary" />
                      )
                    ) : (
                      <ArrowUpDown size={12} className="opacity-30" />
                    )}
                  </div>
                </th>
                <th
                  className={cn(
                    'py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1',
                    isFitScreen ? 'w-[10%]' : 'w-28',
                    (sortField === 'source' || sortField === 'supplier') && 'text-primary'
                  )}
                  onClick={() => handleSort('source')}
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>مصدره</span>
                    {sortField === 'source' || sortField === 'supplier' ? (
                      sortDirection === 'asc' ? (
                        <ArrowUp size={13} className="text-primary" />
                      ) : (
                        <ArrowDown size={13} className="text-primary" />
                      )
                    ) : (
                      <ArrowUpDown size={12} className="opacity-30" />
                    )}
                  </div>
                </th>
                <th
                  className={cn(
                    'py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1',
                    isFitScreen ? 'w-20' : 'w-24',
                    sortField === 'price' && 'text-primary'
                  )}
                  onClick={() => handleSort('price')}
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>قیمته</span>
                    {sortField === 'price' ? (
                      sortDirection === 'asc' ? (
                        <ArrowUp size={13} className="text-primary" />
                      ) : (
                        <ArrowDown size={13} className="text-primary" />
                      )
                    ) : (
                      <ArrowUpDown size={12} className="opacity-30" />
                    )}
                  </div>
                </th>
                <th
                  className={cn(
                    'py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1',
                    isFitScreen ? 'w-[10%]' : 'w-28',
                    sortField === 'location' && 'text-primary'
                  )}
                  onClick={() => handleSort('location')}
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>التعيين</span>
                    {sortField === 'location' ? (
                      sortDirection === 'asc' ? (
                        <ArrowUp size={13} className="text-primary" />
                      ) : (
                        <ArrowDown size={13} className="text-primary" />
                      )
                    ) : (
                      <ArrowUpDown size={12} className="opacity-30" />
                    )}
                  </div>
                </th>
                <th
                  className={cn(
                    'py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1',
                    isFitScreen ? 'w-28' : 'w-32',
                    sortField === 'status' && 'text-primary'
                  )}
                  onClick={() => handleSort('status')}
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>الحالة</span>
                    {sortField === 'status' ? (
                      sortDirection === 'asc' ? (
                        <ArrowUp size={13} className="text-primary" />
                      ) : (
                        <ArrowDown size={13} className="text-primary" />
                      )
                    ) : (
                      <ArrowUpDown size={12} className="opacity-30" />
                    )}
                  </div>
                </th>
                <th
                  className={cn(
                    'py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1',
                    isFitScreen ? 'w-20' : 'w-24',
                    sortField === 'exitDate' && 'text-primary'
                  )}
                  onClick={() => handleSort('exitDate')}
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>خروجه</span>
                    {sortField === 'exitDate' ? (
                      sortDirection === 'asc' ? (
                        <ArrowUp size={13} className="text-primary" />
                      ) : (
                        <ArrowDown size={13} className="text-primary" />
                      )
                    ) : (
                      <ArrowUpDown size={12} className="opacity-30" />
                    )}
                  </div>
                </th>
                <th className={cn('py-3 text-center whitespace-nowrap px-1', isFitScreen ? 'w-[10%]' : 'w-32')}>
                  ملاحظات
                </th>
                <th className={cn('py-3 text-center whitespace-nowrap px-1', isFitScreen ? 'w-28' : 'w-32')}>
                  إجراءات
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline/10 relative w-full">
              {loading ? (
                <tr>
                  <td colSpan={12} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-8 h-8 border-2 border-primary/15 border-t-primary rounded-full animate-spin" />
                      <p className="text-on-surface/55 font-bold text-xs">
                        {t('common.loading', 'جاري تحميل البيانات...')}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : filteredEquipment.length === 0 ? (
                <tr>
                  <td colSpan={12} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <Package size={44} className="text-on-surface/25" />
                      <p className="text-sm font-black text-on-surface/70">
                        {t('common.empty', 'لا توجد وسائل تعليمية مطابقة للبحث')}
                      </p>
                      <button
                        type="button"
                        onClick={handleQuickAddRow}
                        className="mt-1 bg-primary text-on-primary text-xs px-4 py-2 rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus size={14} />
                        <span>إضافة أول وسيلة الآن</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                <>
                  {rowVirtualizer.getVirtualItems().length > 0 &&
                    rowVirtualizer.getVirtualItems()[0].start > 0 && (
                      <tr>
                        <td
                          style={{ height: `${rowVirtualizer.getVirtualItems()[0].start}px` }}
                          colSpan={12}
                        />
                      </tr>
                    )}
                  {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                    const e = filteredEquipment[virtualRow.index];
                    const isSelected = selectedIds.includes(e.id);
                    const displayName = e.name || e.smartNameAr || '';
                    const displayDate = e.registrationDate || e.foundationalInventory || '';
                    const displaySource = e.source || e.supplier || '';

                    return (
                      <tr
                        key={e.id}
                        ref={rowVirtualizer.measureElement}
                        data-index={virtualRow.index}
                        className={cn(
                          'hover:bg-primary/[0.03] transition-colors group text-xs',
                          isSelected && 'bg-primary/[0.05]'
                        )}
                      >
                        {/* Checkbox */}
                        <td className="py-2 px-1 text-center">
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={isSelected}
                            aria-label={`تحديد ${displayName}`}
                            onClick={(evt) => {
                              evt.stopPropagation();
                              handleToggleSelect(e.id);
                            }}
                            className={cn(
                              'w-4 h-4 rounded border cursor-pointer flex items-center justify-center transition-colors mx-auto',
                              isSelected
                                ? 'bg-primary border-primary text-on-primary'
                                : 'border-outline/35 group-hover:border-primary/60'
                            )}
                          >
                            {isSelected && <Check size={10} strokeWidth={3} />}
                          </button>
                        </td>

                        {/* رقم التسجيل */}
                        <td className="py-2 px-1 text-center relative">
                          {isInlineEditMode ? (
                            <input
                              key={`${e.id}_serial_${e.serialNumber || ''}`}
                              type="text"
                              dir="ltr"
                              aria-label="رقم التسجيل"
                              className="w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-mono tabular-nums font-bold text-primary/85 text-xs transition-colors"
                              defaultValue={e.serialNumber || ''}
                              placeholder="---"
                              onBlur={(ev) =>
                                triggerInlineEdit(e.id, 'serialNumber', ev.target.value)
                              }
                              onKeyDown={(ev) => {
                                if (ev.key === 'Enter') ev.currentTarget.blur();
                              }}
                            />
                          ) : (
                            <span
                              dir="ltr"
                              className="font-mono tabular-nums font-bold text-primary/85"
                            >
                              {e.serialNumber || '---'}
                            </span>
                          )}
                          {saveIndicator[`${e.id}_serialNumber`] && (
                            <Check
                              size={11}
                              className="absolute top-1 end-1 text-emerald-600 pointer-events-none"
                            />
                          )}
                        </td>

                        {/* تاريخ التكفل بالتسجيل */}
                        <td className="py-2 px-1 text-center relative">
                          {isInlineEditMode ? (
                            <input
                              key={`${e.id}_reg_${displayDate}`}
                              type="text"
                              dir="ltr"
                              aria-label="تاريخ التكفل"
                              className="w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-mono tabular-nums font-semibold text-primary/80 text-[11px] transition-colors"
                              defaultValue={displayDate}
                              placeholder="DD/MM/YYYY"
                              onBlur={(ev) =>
                                triggerInlineEdit(e.id, 'registrationDate', ev.target.value)
                              }
                              onKeyDown={(ev) => {
                                if (ev.key === 'Enter') ev.currentTarget.blur();
                              }}
                            />
                          ) : (
                            <span
                              dir="ltr"
                              className="text-[11px] font-mono tabular-nums font-semibold text-primary/80"
                            >
                              {displayDate || '---'}
                            </span>
                          )}
                          {saveIndicator[`${e.id}_registrationDate`] && (
                            <Check
                              size={11}
                              className="absolute top-1 end-1 text-emerald-600 pointer-events-none"
                            />
                          )}
                        </td>

                        {/* تعيين الشيء */}
                        <td className="py-2 px-2 text-start relative">
                          {(() => {
                            const effectiveType = resolveEffectiveEquipmentType(e);
                            const categoryLabel = getEquipmentTypeLabel(effectiveType);
                            const badgeStyle = getEquipmentCategoryBadgeStyle(effectiveType);

                            if (isInlineEditMode) {
                              return (
                                <div className="flex flex-col gap-1 w-full">
                                  <div className="flex items-center gap-1.5 w-full">
                                    <span
                                      className="text-primary/60 shrink-0"
                                      title={categoryLabel}
                                    >
                                      {renderCategoryIcon(effectiveType)}
                                    </span>
                                    <input
                                      key={`${e.id}_name_${displayName}`}
                                      type="text"
                                      aria-label="تعيين الشيء"
                                      className="w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1.5 py-0.5 font-bold text-primary text-xs transition-colors truncate focus:truncate-none"
                                      defaultValue={displayName}
                                      placeholder="اسم الوسيلة..."
                                      onBlur={(ev) => triggerInlineEdit(e.id, 'name', ev.target.value)}
                                      onKeyDown={(ev) => {
                                        if (ev.key === 'Enter') ev.currentTarget.blur();
                                      }}
                                    />
                                  </div>
                                  <div className="flex items-center gap-1 ps-5">
                                    <select
                                      aria-label="الصنف / التصنيف"
                                      value={effectiveType}
                                      onChange={(ev) => triggerInlineEdit(e.id, 'type', ev.target.value)}
                                      className={cn(
                                        'max-w-full rounded-md border px-1.5 py-0.5 text-[10px] font-bold outline-none cursor-pointer transition-colors',
                                        badgeStyle
                                      )}
                                    >
                                      {EQUIPMENT_TYPE_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value} className="bg-surface text-on-surface">
                                          {opt.label}
                                        </option>
                                      ))}
                                    </select>
                                    {saveIndicator[`${e.id}_type`] && (
                                      <Check size={10} className="text-emerald-600 shrink-0" />
                                    )}
                                  </div>
                                </div>
                              );
                            }

                            return (
                              <div className="flex flex-col gap-0.5 min-w-0">
                                <div className="flex items-center gap-1.5 truncate">
                                  <span className="text-primary/60 shrink-0" title={categoryLabel}>
                                    {renderCategoryIcon(effectiveType)}
                                  </span>
                                  <span className="font-bold text-primary truncate" title={displayName}>
                                    {displayName}
                                  </span>
                                </div>
                                <div className="ps-5">
                                  <span
                                    className={cn(
                                      'inline-block rounded-md border px-1.5 py-0.5 text-[10px] font-bold',
                                      badgeStyle
                                    )}
                                  >
                                    {categoryLabel}
                                  </span>
                                </div>
                              </div>
                            );
                          })()}
                          {saveIndicator[`${e.id}_name`] && (
                            <Check
                              size={11}
                              className="absolute top-1 end-1 text-emerald-600 pointer-events-none"
                            />
                          )}
                        </td>

                        {/* الكمية */}
                        <td className="py-2 px-1 text-center relative">
                          {isInlineEditMode ? (
                            <input
                              key={`${e.id}_qty_${e.totalQuantity}`}
                              type="number"
                              min="0"
                              aria-label="الكمية"
                              className="w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-mono tabular-nums font-bold text-primary text-xs transition-colors"
                              defaultValue={e.totalQuantity}
                              onBlur={(ev) =>
                                triggerInlineEdit(
                                  e.id,
                                  'totalQuantity',
                                  Number(ev.target.value) || 0
                                )
                              }
                              onKeyDown={(ev) => {
                                if (ev.key === 'Enter') ev.currentTarget.blur();
                              }}
                            />
                          ) : (
                            <span className="font-mono tabular-nums font-bold text-primary text-xs">
                              {e.totalQuantity}
                            </span>
                          )}
                          {saveIndicator[`${e.id}_totalQuantity`] && (
                            <Check
                              size={11}
                              className="absolute top-1 end-1 text-emerald-600 pointer-events-none"
                            />
                          )}
                        </td>

                        {/* مصدره */}
                        <td className="py-2 px-1 text-center relative">
                          {isInlineEditMode ? (
                            <input
                              key={`${e.id}_src_${displaySource}`}
                              type="text"
                              aria-label="مصدره"
                              className="w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-medium text-on-surface/80 text-[11px] transition-colors truncate"
                              defaultValue={displaySource}
                              placeholder="المصدر..."
                              onBlur={(ev) => triggerInlineEdit(e.id, 'source', ev.target.value)}
                              onKeyDown={(ev) => {
                                if (ev.key === 'Enter') ev.currentTarget.blur();
                              }}
                            />
                          ) : (
                            <span
                              className="font-medium text-on-surface/75 text-[11px] truncate block"
                              title={displaySource || '---'}
                            >
                              {displaySource || '---'}
                            </span>
                          )}
                          {saveIndicator[`${e.id}_source`] && (
                            <Check
                              size={11}
                              className="absolute top-1 end-1 text-emerald-600 pointer-events-none"
                            />
                          )}
                        </td>

                        {/* قیمته */}
                        <td className="py-2 px-1 text-center relative">
                          {isInlineEditMode ? (
                            <input
                              key={`${e.id}_price_${e.price || ''}`}
                              type="text"
                              dir="ltr"
                              aria-label="القيمة"
                              className="w-full bg-emerald-500/5 hover:bg-emerald-500/10 focus:bg-surface border border-emerald-500/15 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-500 rounded px-1 py-1 text-center font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-300 text-[11px] transition-colors truncate"
                              defaultValue={e.price || ''}
                              placeholder="القيمة..."
                              onBlur={(ev) => triggerInlineEdit(e.id, 'price', ev.target.value)}
                              onKeyDown={(ev) => {
                                if (ev.key === 'Enter') ev.currentTarget.blur();
                              }}
                            />
                          ) : (
                            <span
                              dir="ltr"
                              className="text-[11px] font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-300 truncate block"
                            >
                              {e.price || '---'}
                            </span>
                          )}
                          {saveIndicator[`${e.id}_price`] && (
                            <Check
                              size={11}
                              className="absolute top-1 end-1 text-emerald-600 pointer-events-none"
                            />
                          )}
                        </td>

                        {/* التعيين */}
                        <td className="py-2 px-1 text-center relative">
                          {isInlineEditMode ? (
                            <input
                              key={`${e.id}_loc_${e.location || ''}`}
                              type="text"
                              aria-label="التعيين"
                              className="w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-medium text-on-surface/80 text-[11px] transition-colors truncate"
                              defaultValue={e.location || ''}
                              placeholder="الموقع..."
                              onBlur={(ev) => triggerInlineEdit(e.id, 'location', ev.target.value)}
                              onKeyDown={(ev) => {
                                if (ev.key === 'Enter') ev.currentTarget.blur();
                              }}
                            />
                          ) : (
                            <span
                              className="font-medium text-on-surface/75 text-[11px] truncate block"
                              title={e.location || '---'}
                            >
                              {e.location || '---'}
                            </span>
                          )}
                          {saveIndicator[`${e.id}_location`] && (
                            <Check
                              size={11}
                              className="absolute top-1 end-1 text-emerald-600 pointer-events-none"
                            />
                          )}
                        </td>

                        {/* الحالة */}
                        <td className="py-2 px-1 text-center relative">
                          <select
                            aria-label={`حالة ${displayName}`}
                            className={cn(
                              'w-full rounded-lg px-1 py-1 text-[11px] font-bold border transition-colors cursor-pointer text-center',
                              e.status === 'maintenance'
                                ? 'bg-amber-500/10 border-amber-500/25 text-amber-800 dark:text-amber-300'
                                : e.status === 'needs_inspection'
                                ? 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300'
                                : e.status === 'reserved'
                                ? 'bg-sky-500/10 border-sky-500/30 text-sky-700 dark:text-sky-300'
                                : e.status === 'in_storage'
                                ? 'bg-slate-500/10 border-slate-500/25 text-slate-700 dark:text-slate-300'
                                : e.status === 'missing'
                                ? 'bg-orange-500/10 border-orange-500/30 text-orange-700 dark:text-orange-300'
                                : e.status === 'written_off'
                                ? 'bg-zinc-500/10 border-zinc-500/30 text-zinc-700 dark:text-zinc-300'
                                : e.status === 'broken'
                                ? 'bg-error/10 border-error/25 text-error'
                                : 'bg-primary/5 border-primary/15 text-primary'
                            )}
                            value={e.status || 'functional'}
                            onChange={(ev) => triggerInlineEdit(e.id, 'status', ev.target.value)}
                          >
                            <option value="functional">سليم</option>
                            <option value="maintenance">صيانة</option>
                            <option value="needs_inspection">يحتاج فحص</option>
                            <option value="reserved">محجوز / قيد الاستخدام</option>
                            <option value="in_storage">في المخزن</option>
                            <option value="broken">تالف / مقترح للإسقاط</option>
                            <option value="missing">مفقود</option>
                            <option value="written_off">إسقاط</option>
                          </select>
                          {saveIndicator[`${e.id}_status`] && (
                            <Check
                              size={11}
                              className="absolute top-1 end-1 text-emerald-600 pointer-events-none"
                            />
                          )}
                        </td>

                        {/* خروجه */}
                        <td className="py-2 px-1 text-center relative">
                          {isInlineEditMode ? (
                            <input
                              key={`${e.id}_exit_${e.exitDate || ''}`}
                              type="text"
                              dir="ltr"
                              aria-label="خروجه"
                              className={cn(
                                'w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-mono tabular-nums font-semibold text-[11px] transition-colors truncate',
                                e.exitDate && e.exitDate !== '---' && e.exitDate !== '-'
                                  ? 'text-error font-bold bg-error/5'
                                  : 'text-on-surface/60'
                              )}
                              defaultValue={e.exitDate || ''}
                              placeholder="---"
                              onBlur={(ev) =>
                                triggerInlineEdit(e.id, 'exitDate', ev.target.value)
                              }
                              onKeyDown={(ev) => {
                                if (ev.key === 'Enter') ev.currentTarget.blur();
                              }}
                            />
                          ) : (
                            <span
                              dir="ltr"
                              className={cn(
                                'text-[11px] font-mono tabular-nums font-semibold block truncate',
                                e.exitDate && e.exitDate !== '---' && e.exitDate !== '-'
                                  ? 'text-error font-bold'
                                  : 'text-on-surface/45'
                              )}
                            >
                              {e.exitDate || '---'}
                            </span>
                          )}
                          {saveIndicator[`${e.id}_exitDate`] && (
                            <Check
                              size={11}
                              className="absolute top-1 end-1 text-emerald-600 pointer-events-none"
                            />
                          )}
                        </td>

                        {/* ملاحظات */}
                        <td className="py-2 px-1.5 text-start relative">
                          {isInlineEditMode ? (
                            <input
                              key={`${e.id}_notes_${e.notes || ''}`}
                              type="text"
                              aria-label="ملاحظات"
                              className="w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-[11px] text-on-surface/75 transition-colors truncate focus:truncate-none"
                              defaultValue={e.notes || ''}
                              placeholder="ملاحظات..."
                              onBlur={(ev) => triggerInlineEdit(e.id, 'notes', ev.target.value)}
                              onKeyDown={(ev) => {
                                if (ev.key === 'Enter') ev.currentTarget.blur();
                              }}
                            />
                          ) : (
                            <span
                              className="text-[11px] text-on-surface/60 truncate block"
                              title={e.notes || '---'}
                            >
                              {e.notes || '---'}
                            </span>
                          )}
                          {saveIndicator[`${e.id}_notes`] && (
                            <Check
                              size={11}
                              className="absolute top-1 end-1 text-emerald-600 pointer-events-none"
                            />
                          )}
                        </td>

                        {/* إجراءات الصف */}
                        <td className="py-2 px-1 text-center">
                          <div className="flex items-center justify-center gap-0.5 opacity-85 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={() => handleRequestSmartUpdate(e)}
                              disabled={isAnalyzing}
                              aria-label={`تحديث ذكي ومقارنة ${displayName}`}
                              title="تحديث ذكي ومقارنة الفرق قبل الحفظ"
                              className="p-1.5 text-primary/80 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer disabled:opacity-40"
                            >
                              <Sparkles size={13} />
                            </button>

                            <button
                              type="button"
                              onClick={() => openEditModal(e)}
                              aria-label={`تعديل ${displayName}`}
                              title="تعديل تفصيلي"
                              className="p-1.5 text-primary/70 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer"
                            >
                              <Edit size={13} />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDuplicateEquipment(e)}
                              aria-label={`نسخ ${displayName}`}
                              title="نسخ برقم تسجيل جديد"
                              className="p-1.5 text-primary/70 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer"
                            >
                              <Copy size={13} />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setQrCodeItem(e);
                                setIsQRModalOpen(true);
                              }}
                              aria-label={`رمز QR لـ ${displayName}`}
                              title="رمز الاستجابة السريعة QR"
                              className="p-1.5 text-primary/70 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer"
                            >
                              <QrCode size={13} />
                            </button>

                            {e.type === 'glassware' ? (
                              <button
                                type="button"
                                onClick={async () => {
                                  const matched = findGlasswareCatalogMatch(
                                    e.name || e.smartNameAr || '',
                                    e.smartNameAr || e.name
                                  );
                                  const cardSchoolInfo = await resolveGlasswareCardSchoolInfo({
                                    schoolName,
                                    directorate,
                                    commune,
                                    academicYear,
                                    jobTitle,
                                    userGrade: userProfile?.grade,
                                    educationLevel: userProfile?.educationLevel || educationLevel,
                                  });
                                  openPrintPreview(
                                    createGlasswarePrintPreviewData({
                                      items: [
                                        {
                                          id: e.id,
                                          nameAr: e.name || e.smartNameAr || '',
                                          designationFr: matched.designationFr,
                                          type: matched.type,
                                          unit: 'قطعة',
                                          quantity: Number(e.totalQuantity) || 1,
                                          status:
                                            e.status === 'broken' || e.status === 'written_off'
                                              ? 'مكسورة'
                                              : e.status === 'missing'
                                              ? 'مفقودة'
                                              : e.status === 'maintenance' ||
                                                e.status === 'needs_inspection'
                                              ? 'تحتاج إصلاح'
                                              : 'جيدة',
                                          location: e.location || matched.defaultLocation,
                                          notes: e.notes || matched.careAndSafety,
                                        },
                                      ],
                                      schoolInfo: cardSchoolInfo,
                                      title: `بطاقة مخزون زجاجية — ${e.name || e.smartNameAr || ''}`,
                                    })
                                  );
                                }}
                                aria-label={`بطاقة مخزون لـ ${displayName}`}
                                title="طباعة بطاقة مخزون الزجاجية"
                                className="p-1.5 text-sky-600 hover:text-sky-700 hover:bg-sky-500/10 rounded-lg transition-colors cursor-pointer"
                              >
                                <Beaker size={13} />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handlePrintInventoryCards(e)}
                                aria-label={`ملصق جرد لـ ${displayName}`}
                                title="طباعة ملصق الجرد والتعريف"
                                className="p-1.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-500/10 rounded-lg transition-colors cursor-pointer"
                              >
                                <Tag size={13} />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handlePrint(e)}
                              aria-label={`طباعة بطاقة ${displayName}`}
                              title="طباعة بطاقة تقنية فردية"
                              className="p-1.5 text-primary/70 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer"
                            >
                              <Printer size={13} />
                            </button>

                            <button
                              type="button"
                              onClick={() => fetchHistory(e.id, displayName)}
                              aria-label={`سجل صيانة ${displayName}`}
                              title="سجل الصيانة والحركات"
                              className="p-1.5 text-primary/70 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer"
                            >
                              <History size={13} />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteEquipment(e.id, e.name)}
                              aria-label={`حذف ${displayName}`}
                              title="حذف الصنف"
                              className="p-1.5 text-error/70 hover:text-error hover:bg-error/10 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {rowVirtualizer.getVirtualItems().length > 0 &&
                    rowVirtualizer.getTotalSize() -
                      (rowVirtualizer.getVirtualItems()?.at(-1)?.end || 0) >
                      0 && (
                      <tr>
                        <td
                          style={{
                            height: `${
                              rowVirtualizer.getTotalSize() -
                              (rowVirtualizer.getVirtualItems()?.at(-1)?.end || 0)
                            }px`,
                          }}
                          colSpan={12}
                        />
                      </tr>
                    )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Floating Bulk Action Bar */}
      <AnimatePresence>
        {selectedIds.length > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-secondary text-white px-5 py-3 rounded-2xl shadow-xl flex flex-wrap items-center justify-between gap-3 w-[calc(100vw-2rem)] max-w-2xl border border-white/15"
          >
            <span className="text-xs font-black font-mono tabular-nums">
              {selectedIds.length} صنف محدد
            </span>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => handleBulkStatusUpdate('functional')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-100 hover:bg-emerald-600 hover:text-white transition-colors font-bold text-xs cursor-pointer"
              >
                <CheckCircle size={13} />
                <span>سليم</span>
              </button>
              <button
                type="button"
                onClick={() => handleBulkStatusUpdate('broken')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-error/25 text-red-100 hover:bg-error hover:text-white transition-colors font-bold text-xs cursor-pointer"
              >
                <AlertTriangle size={13} />
                <span>تالف</span>
              </button>
              <select
                aria-label="تغيير الحالة الجماعية"
                className="px-2.5 py-1.5 rounded-lg bg-white/15 text-white border border-white/20 text-xs font-bold cursor-pointer focus:outline-none"
                value=""
                onChange={(ev) => {
                  if (ev.target.value) {
                    handleBulkStatusUpdate(ev.target.value as Equipment['status']);
                  }
                }}
              >
                <option value="" className="text-zinc-900">
                  تغيير الحالة إلى...
                </option>
                {EQUIPMENT_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="text-zinc-900">
                    {opt.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setIsBulkConfirmOpen(true)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-on-primary hover:bg-primary/90 transition-colors font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles size={13} />
                <span>تحديث ذكي للمحدد</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const items = equipment.filter((item) => selectedIds.includes(item.id));
                  if (items.length === 0) return;
                  const workbook = buildEquipmentExportWorkbook(items, {
                    schoolName,
                    directorate,
                    commune,
                    academicYear,
                  });
                  XLSX.writeFile(workbook, `وسائل_تعليمية_محددة_${Date.now()}.xlsx`);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 transition-colors font-bold text-xs cursor-pointer"
              >
                <Download size={13} />
                <span>تصدير Excel</span>
              </button>
              <button
                type="button"
                onClick={handleBulkDelete}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-error/25 text-red-100 hover:bg-error hover:text-white transition-colors font-bold text-xs cursor-pointer"
              >
                <Trash2 size={13} />
                <span>حذف</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                aria-label="إلغاء التحديد"
                className="p-1.5 hover:bg-white/15 rounded-lg transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="equip-modal-title"
            className="fixed inset-0 z-[90] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={resetEquipmentForm}
              className="absolute inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              className="relative bg-surface w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden border border-outline/15"
            >
              <div className="px-6 py-4 flex justify-between items-center bg-surface-container-low border-b border-outline/10">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-primary rounded-xl text-on-primary">
                    {editingEquipment ? <Edit size={20} /> : <Plus size={20} />}
                  </div>
                  <div>
                    <h2 id="equip-modal-title" className="text-lg font-black text-primary">
                      {editingEquipment
                        ? t('equipment.modal_edit_title', 'تعديل بيانات الوسيلة')
                        : t('equipment.modal_add_title', 'إضافة وسيلة تعليمية جديدة')}
                    </h2>
                    <p className="text-on-surface/60 text-xs font-medium">
                      {editingEquipment
                        ? 'تحديث بيانات الوسيلة التعليمية أو الجهاز المخبري'
                        : 'أدخل بيانات الوسيلة التعليمية الجديدة لإدراجها في سجل الجرد'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="إغلاق النافذة"
                  onClick={resetEquipmentForm}
                  className="p-2 hover:bg-surface-container rounded-xl text-on-surface/60 hover:text-primary transition-colors cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="max-h-[75vh] overflow-y-auto custom-scrollbar">
                <form onSubmit={handleAddEquipment} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-on-surface/75">
                      تعيين الشيء / اسم الوسيلة
                    </label>
                    <input
                      required
                      className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                      placeholder="مثال: مجهر ضوئي، بيشر 250مل..."
                      value={newEquipment.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (!editingEquipment && !isTypeManuallyChosenRef.current) {
                          const autoType = classifyEquipmentType({ name: val });
                          setNewEquipment({
                            ...newEquipment,
                            name: val,
                            type: autoType,
                            typeManuallySet: false,
                          });
                        } else {
                          setNewEquipment({ ...newEquipment, name: val });
                        }
                      }}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-on-surface/75">
                      {t('equipment.field_type', 'الصنف / التصنيف')}
                    </label>
                    <select
                      aria-label="الصنف / التصنيف"
                      className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                      value={newEquipment.type || 'other'}
                      onChange={(e) => {
                        isTypeManuallyChosenRef.current = true;
                        setNewEquipment({
                          ...newEquipment,
                          type: e.target.value as Equipment['type'],
                          typeManuallySet: true,
                        });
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
                      رقم التسجيل / رقم الجرد
                    </label>
                    <input
                      dir="ltr"
                      className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start"
                      placeholder="رقم القيد في سجل الجرد العام"
                      value={newEquipment.serialNumber}
                      onChange={(e) =>
                        setNewEquipment({ ...newEquipment, serialNumber: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-on-surface/75">
                      تاريخ التكفل بالتسجيل
                    </label>
                    <input
                      dir="ltr"
                      className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start"
                      placeholder="DD/MM/YYYY"
                      value={newEquipment.registrationDate || newEquipment.foundationalInventory || ''}
                      onChange={(e) =>
                        setNewEquipment({
                          ...newEquipment,
                          registrationDate: e.target.value,
                          foundationalInventory: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-on-surface/75">
                      مصدره / الممون
                    </label>
                    <input
                      className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                      placeholder="ميزانية المؤسسة، وزارة التربية، هبة..."
                      value={newEquipment.source || newEquipment.supplier || ''}
                      onChange={(e) =>
                        setNewEquipment({
                          ...newEquipment,
                          source: e.target.value,
                          supplier: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-on-surface/75">قیمته (دج)</label>
                    <input
                      dir="ltr"
                      className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start"
                      placeholder="45000.00 دج"
                      value={newEquipment.price || ''}
                      onChange={(e) => setNewEquipment({ ...newEquipment, price: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-on-surface/75">
                      التعيين / مكان التواجد
                    </label>
                    <input
                      className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                      placeholder="مخبر العلوم الطبيعية، مخبر الفيزياء..."
                      value={newEquipment.location}
                      onChange={(e) =>
                        setNewEquipment({ ...newEquipment, location: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-on-surface/75">
                      {t('equipment.field_status', 'الحالة التشغيلية')}
                    </label>
                    <select
                      className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                      value={newEquipment.status || 'functional'}
                      onChange={(e) =>
                        setNewEquipment({
                          ...newEquipment,
                          status: e.target.value as Equipment['status'],
                        })
                      }
                    >
                      <option value="functional">سليم / نشط</option>
                      <option value="maintenance">قيد الصيانة</option>
                      <option value="needs_inspection">يحتاج فحص</option>
                      <option value="reserved">محجوز / قيد الاستخدام</option>
                      <option value="in_storage">في المخزن</option>
                      <option value="broken">تالف / مقترح للإسقاط</option>
                      <option value="missing">مفقود</option>
                      <option value="written_off">إسقاط</option>
                    </select>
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
                        setNewEquipment({ ...newEquipment, exitDate: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-on-surface/75">
                      {t('equipment.field_quantity', 'إجمالي الكمية')}
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                      value={newEquipment.totalQuantity}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        setNewEquipment({
                          ...newEquipment,
                          totalQuantity: val,
                          availableQuantity: Math.max(0, val - (newEquipment.brokenQuantity || 0)),
                        });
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
                      className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                      value={newEquipment.brokenQuantity}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        setNewEquipment({
                          ...newEquipment,
                          brokenQuantity: val,
                          availableQuantity: Math.max(0, (newEquipment.totalQuantity || 0) - val),
                        });
                      }}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-on-surface/75">
                      {t('inventory_cards.col_decennial', 'المراجعة العشرية')}
                    </label>
                    <input
                      className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                      placeholder="بيانات المراجعة العشرية"
                      value={newEquipment.decennialReview}
                      onChange={(e) =>
                        setNewEquipment({ ...newEquipment, decennialReview: e.target.value })
                      }
                    />
                  </div>
                  <div className="col-span-full space-y-1.5">
                    <label className="block text-xs font-bold text-on-surface/75">
                      {t('equipment.field_notes', 'ملاحظات')}
                    </label>
                    <textarea
                      rows={3}
                      className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none"
                      placeholder="أي ملاحظات إضافية..."
                      value={newEquipment.notes}
                      onChange={(e) => setNewEquipment({ ...newEquipment, notes: e.target.value })}
                    />
                  </div>
                  <div className="md:col-span-2 flex items-center justify-end gap-2.5 pt-2 border-t border-outline/10">
                    <button
                      type="button"
                      onClick={resetEquipmentForm}
                      className="px-5 py-2.5 rounded-xl bg-surface-container-low text-on-surface/70 text-xs font-bold hover:bg-surface-container transition-colors cursor-pointer"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-black hover:bg-primary/90 transition-colors cursor-pointer"
                    >
                      {editingEquipment ? t('common.save', 'حفظ التعديلات') : 'تأكيد إضافة الوسيلة'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Maintenance History Modal */}
      <AnimatePresence>
        {isHistoryModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="history-modal-title"
            className="fixed inset-0 z-[90] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsHistoryModalOpen(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              className="relative bg-surface w-full max-w-2xl rounded-2xl shadow-2xl p-6 max-h-[85vh] overflow-hidden flex flex-col border border-outline/15"
            >
              <div className="flex justify-between items-center pb-4 border-b border-outline/10">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-primary/10 rounded-xl text-primary">
                    <History size={20} />
                  </div>
                  <div>
                    <h2 id="history-modal-title" className="text-lg font-black text-primary">
                      سجل الصيانة والحركات
                    </h2>
                    <p className="text-on-surface/60 text-xs font-bold">{currentEquipName}</p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="إغلاق سجل الحركات"
                  onClick={() => setIsHistoryModalOpen(false)}
                  className="p-2 hover:bg-surface-container rounded-xl text-on-surface/60 hover:text-primary transition-colors cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto pt-4 space-y-3 custom-scrollbar">
                {selectedEquipHistory.length === 0 ? (
                  <div className="flex flex-col items-center gap-3 py-16 text-on-surface/35">
                    <History size={48} />
                    <p className="text-sm font-bold">لا يوجد سجل حركات أو صيانة لهذه الوسيلة</p>
                  </div>
                ) : (
                  selectedEquipHistory.map((log) => (
                    <div
                      key={log.id}
                      className="p-4 rounded-xl bg-surface-container-low/60 border border-outline/10 space-y-2"
                    >
                      <div className="flex justify-between items-center gap-2 text-xs">
                        <span className="font-black text-primary">
                          {getEquipmentStatusLabel(log.newStatus)}
                        </span>
                        <span dir="ltr" className="text-[11px] font-mono tabular-nums text-on-surface/55">
                          {formatMaintenanceTimestamp(log.date)}
                        </span>
                      </div>
                      <p className="text-xs text-on-surface/80 font-medium leading-relaxed">
                        {log.note}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* QR Code Modal (Local Offline Vector Rendering) */}
      <AnimatePresence>
        {isQRModalOpen && qrCodeItem && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="qr-modal-title"
            className="fixed inset-0 z-[95] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsQRModalOpen(false)}
              className="absolute inset-0 bg-black/55 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              className="relative bg-surface w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl border border-outline/15 p-6 flex flex-col items-center gap-5"
            >
              <div className="text-center space-y-1">
                <h2 id="qr-modal-title" className="text-lg font-black text-primary">
                  {qrCodeItem.name || qrCodeItem.smartNameAr}
                </h2>
                <p dir="ltr" className="text-xs font-mono tabular-nums text-on-surface/60 font-bold">
                  {qrCodeItem.serialNumber || 'بدون رقم تسجيل'}
                </p>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-outline/15">
                <QRCodeSVG
                  value={JSON.stringify({
                    id: qrCodeItem.id,
                    type: 'equipment',
                    name: qrCodeItem.name,
                  })}
                  size={184}
                  level="M"
                />
              </div>

              <div className="w-full space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    handlePrintInventoryCards(qrCodeItem);
                    setIsQRModalOpen(false);
                  }}
                  className="w-full bg-primary text-on-primary py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors cursor-pointer"
                >
                  <Tag size={15} />
                  <span>معاينة وطباعة ملصق الجرد</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsQRModalOpen(false)}
                  className="w-full py-2.5 rounded-xl border border-outline/20 text-xs font-bold text-on-surface/75 hover:bg-surface-container-low transition-colors cursor-pointer"
                >
                  إغلاق
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Smart Update Configuration Modal */}
      <EquipmentSmartConfirmModal
        isOpen={isBulkConfirmOpen}
        totalCount={equipment.length}
        missingCount={smartMissingCount}
        selectedCount={selectedIds.length}
        aiErrorMessage={smartAiError?.message}
        aiErrorCode={smartAiError?.code}
        onDismissError={() => setSmartAiError(null)}
        onClose={() => setIsBulkConfirmOpen(false)}
        onConfirm={(options) => handleBulkSmartUpdate(options)}
      />

      {/* Smart Update Side-by-Side Diff Preview Modal */}
      <EquipmentSmartDiffPreviewModal
        isOpen={isDiffPreviewOpen}
        items={diffPreviewItems}
        overwriteExisting={diffOverwriteExisting}
        isSaving={isApplyingSmartUpdates}
        onToggleOverwriteMode={handleToggleDiffOverwriteMode}
        onToggleItemApproved={handleToggleDiffItemApproved}
        onSetAllApproved={handleSetAllDiffApproved}
        onUpdateItemDraftPatch={handleUpdateDiffItemDraftPatch}
        onKeepFieldCurrentValue={handleKeepDiffFieldCurrentValue}
        onClose={() => {
          setIsDiffPreviewOpen(false);
        }}
        onApplyApproved={handleApplyApprovedSmartUpdates}
      />

      {/* Progress Overlay */}
      <AnimatePresence>
        {(isBulkUpdating || isAnalyzing) && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="تقدم التحليل الذكي"
            className="fixed inset-0 z-[105] flex items-center justify-center p-4"
          >
            <div className="absolute inset-0 bg-black/45 backdrop-blur-xs" />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative bg-surface p-8 rounded-2xl border border-outline/15 shadow-2xl text-center max-w-sm w-full space-y-4"
            >
              <RefreshCw className="w-10 h-10 text-primary mx-auto animate-spin" />
              <div>
                <h2 className="text-lg font-black text-primary">
                  {isAnalyzing
                    ? 'جاري تحليل الوسيلة وإعداد المقارنة'
                    : 'جاري تحليل البيانات وإعداد المعاينة'}
                </h2>
                <p className="text-on-surface/65 text-xs font-medium mt-1">
                  لن يتم تعديل أو استبدال أي بيانات إلا بعد معاينة الفروقات واعتمادها
                </p>
              </div>
              {isBulkUpdating && (
                <>
                  <div className="h-2.5 bg-surface-container-low rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-300"
                      style={{
                        width: `${
                          bulkProgress.total > 0
                            ? (bulkProgress.current / bulkProgress.total) * 100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                  <p className="text-xs font-mono tabular-nums font-bold text-primary">
                    {bulkProgress.current} / {bulkProgress.total}
                  </p>
                  <button
                    type="button"
                    onClick={handleCancelSmartAnalysis}
                    className="px-4 py-2 rounded-xl border border-outline/20 bg-surface-container-low text-xs font-bold text-secondary hover:text-primary transition-colors cursor-pointer"
                  >
                    إيقاف التحليل
                  </button>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* QR Scanner Modal */}
      <AnimatePresence>
        {isQRScannerOpen && (
          <QRScanner
            onClose={() => setIsQRScannerOpen(false)}
            onScan={(data) => {
              setIsQRScannerOpen(false);
              let actualId = data;
              try {
                const parsed = JSON.parse(data);
                if (parsed.id) actualId = parsed.id;
                else if (parsed.inv) {
                  const bySerial = equipment.find((item) => item.serialNumber === parsed.inv);
                  if (bySerial) actualId = bySerial.id;
                }
              } catch {
                if (data.startsWith('APP_ID_')) {
                  const parts = data.split('_');
                  actualId = parts.slice(2, -1).join('_');
                }
              }
              setSearchTerm(actualId);
              const item = equipment.find((eq) => eq.id === actualId || eq.id === data);
              if (item) {
                openEditModal(item);
              } else {
                notifyGlobal('عذراً، لم يتم العثور على الوسيلة بهذه الشيفرة.', 'warning');
              }
            }}
          />
        )}
      </AnimatePresence>

      {/* Official Algerian General Inventory Registry Modal */}
      <AnimatePresence>
        {isOfficialRegistryModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="official-registry-title"
            className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOfficialRegistryModalOpen(false)}
              className="absolute inset-0 bg-black/55 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              className="relative bg-surface w-full max-w-6xl max-h-[92vh] rounded-2xl shadow-2xl overflow-hidden border border-outline/15 flex flex-col"
            >
              {/* Modal Header */}
              <div className="px-5 py-4 bg-surface-container-low border-b border-outline/10 flex flex-wrap justify-between items-center gap-3 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-primary text-on-primary rounded-xl">
                    <FileText size={18} />
                  </div>
                  <div>
                    <h2 id="official-registry-title" className="text-base sm:text-lg font-black text-primary">
                      سجل الوسائل التعليمية — الجرد العام الرسمي
                    </h2>
                    <p className="text-xs text-on-surface/60 font-medium">
                      النموذج الوزاري المعتمد وفق التشريع المدرسي الجزائري (8 أعمدة رسمية)
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportGeneralInventoryXLS}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <FileSpreadsheet size={14} />
                    <span>تصدير Excel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsOfficialRegistryModalOpen(false);
                      handlePrintList();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary hover:bg-primary/90 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Printer size={14} />
                    <span>معاينة وطباعة السجل</span>
                  </button>
                  <button
                    type="button"
                    aria-label="إغلاق المعاينة الرسمية"
                    onClick={() => setIsOfficialRegistryModalOpen(false)}
                    className="p-2 hover:bg-surface-container rounded-xl text-on-surface/60 hover:text-primary transition-colors cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Printable Sheet Body */}
              <div className="p-5 sm:p-8 overflow-y-auto flex-1 custom-scrollbar bg-surface">
                <div className="border-b-2 border-primary pb-5 mb-6">
                  <div className="flex flex-col md:flex-row justify-between items-center md:items-start gap-3 text-xs font-bold text-on-surface">
                    <div className="text-right space-y-1">
                      <p>وزارة التربية الوطنية</p>
                      <p>مديرية التربية لولاية: {directorate || 'أم البواقي'}</p>
                      <p>{formatSchoolWithCommune(schoolName, commune) || 'المؤسسة التربوية'}</p>
                    </div>
                    <div className="text-center space-y-1">
                      <p className="font-black text-sm text-primary">
                        الجمهورية الجزائرية الديمقراطية الشعبية
                      </p>
                      <p className="text-xs text-on-surface/60">نظام رقمنة سجلات المخابر المدرسية</p>
                    </div>
                    <div className="text-left text-xs space-y-1">
                      <p>
                        التاريخ:{' '}
                        <span dir="ltr" className="font-mono tabular-nums">
                          {new Date().toLocaleDateString('ar-DZ')}
                        </span>
                      </p>
                      <p>
                        عدد الأصناف:{' '}
                        <span className="font-mono tabular-nums font-black text-primary">
                          {filteredEquipment.length}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="text-center mt-5">
                    <h3 className="text-lg sm:text-xl font-black text-primary underline underline-offset-8">
                      سجل الوسائل التعليمية — الجرد العام للمؤسسة
                    </h3>
                  </div>
                </div>

                {/* Official 8-Column Table */}
                <div className="overflow-x-auto rounded-xl border border-outline/25">
                  <table className="w-full text-center border-collapse text-xs">
                    <thead>
                      <tr className="bg-surface-container-low border-b border-outline/25 font-black text-primary">
                        <th className="border-e border-outline/20 py-3 px-2 w-16">رقم التسجيل</th>
                        <th className="border-e border-outline/20 py-3 px-2 w-24">
                          تاريخ التكفل بالتسجيل
                        </th>
                        <th className="border-e border-outline/20 py-3 px-3 text-start w-72">
                          تعيين الشيء
                        </th>
                        <th className="border-e border-outline/20 py-3 px-2 w-36">مصدره</th>
                        <th className="border-e border-outline/20 py-3 px-2 w-24">قیمته</th>
                        <th className="border-e border-outline/20 py-3 px-2 w-32">التعيين</th>
                        <th className="border-e border-outline/20 py-3 px-2 w-24">خروجه</th>
                        <th className="py-3 px-3 text-start">ملاحظات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline/15">
                      {filteredEquipment.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-12 text-center text-on-surface/50 font-bold">
                            لا توجد بيانات مسجلة حالياً
                          </td>
                        </tr>
                      ) : (
                        filteredEquipment.map((e, idx) => (
                          <tr key={e.id} className="hover:bg-primary/[0.02]">
                            <td
                              dir="ltr"
                              className="border-e border-outline/15 py-2.5 px-2 font-mono tabular-nums font-bold text-primary"
                            >
                              {e.serialNumber || (idx + 1).toString().padStart(2, '0')}
                            </td>
                            <td
                              dir="ltr"
                              className="border-e border-outline/15 py-2.5 px-2 font-mono tabular-nums text-[11px] font-semibold"
                            >
                              {e.registrationDate || e.foundationalInventory || '---'}
                            </td>
                            <td className="border-e border-outline/15 py-2.5 px-3 text-start font-bold text-on-surface">
                              {e.name || e.smartNameAr}{' '}
                              {e.totalQuantity > 1 ? `(الكمية: ${e.totalQuantity})` : ''}
                            </td>
                            <td className="border-e border-outline/15 py-2.5 px-2 text-[11px]">
                              {e.source || e.supplier || '---'}
                            </td>
                            <td
                              dir="ltr"
                              className="border-e border-outline/15 py-2.5 px-2 font-mono tabular-nums font-bold text-[11px]"
                            >
                              {e.price || '---'}
                            </td>
                            <td className="border-e border-outline/15 py-2.5 px-2 text-[11px]">
                              {e.location || 'مخبر العلوم'}
                            </td>
                            <td className="border-e border-outline/15 py-2.5 px-2 text-[11px] font-bold text-error">
                              {e.exitDate || '---'}
                            </td>
                            <td className="py-2.5 px-3 text-start text-[11px] text-on-surface/70">
                              {e.notes || '---'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Official Signatures Footer */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center text-xs font-black pt-8 pb-2 text-on-surface">
                  <div className="border border-outline/25 rounded-xl p-4">
                    <p className="mb-10">المقتصد / مسير المصالح الاقتصادية</p>
                    <p className="text-[11px] text-on-surface/50 font-medium">الختم والتوقيع</p>
                  </div>
                  <div className="border border-outline/25 rounded-xl p-4">
                    <p className="mb-10">{activeOfficerRank} / الأستاذ المشرف</p>
                    <p className="text-[11px] text-on-surface/50 font-medium">الختم والتوقيع</p>
                  </div>
                  <div className="border border-outline/25 rounded-xl p-4">
                    <p className="mb-10">مدير المؤسسة التربوية</p>
                    <p className="text-[11px] text-on-surface/50 font-medium">الختم والتوقيع</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Equipment Identification & Inventory Sticker Printing Modal (Excludes Glassware) */}
      {isStickerModalOpen && (
        <EquipmentStickerModal
          isOpen={isStickerModalOpen}
          onClose={() => setIsStickerModalOpen(false)}
          equipment={filteredEquipment.filter(
            (item) => resolveEffectiveEquipmentType(item) !== 'glassware'
          )}
          selectedItem={
            stickerModalItem && resolveEffectiveEquipmentType(stickerModalItem) !== 'glassware'
              ? stickerModalItem
              : null
          }
          selectedIds={selectedIds}
          schoolInfo={{
            schoolName,
            commune,
            directorate,
          }}
        />
      )}
    </div>
  );
}
