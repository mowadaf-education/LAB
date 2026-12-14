import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BookOpen,
  Plus,
  Search,
  Download,
  Printer,
  FileSpreadsheet,
  Edit3,
  Trash2,
  RefreshCw,
  CheckCircle2,
  X,
  AlertTriangle,
  Eye,
  DatabaseBackup,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Copy,
  Upload,
  FileDown,
  ChevronRight,
  ChevronLeft,
  Calendar,
  Rows3,
  CheckSquare,
  FileText,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { cn, formatSchoolWithCommune } from '../lib/utils';
import { auth } from '../firebase';
import { queryClient } from '../lib/queryClient';
import { useSchool } from '../context/SchoolContext';
import { useFeedback } from '../context/FeedbackContext';
import { usePrintSettings } from '../context/PrintSettingsContext';
import { useRegisterPageActions } from '../context/PageActionsContext';
import { useRegisterPageAi } from '../context/PageAiContext';
import { PageActionsSlot } from '../components/layout/PageActionsSlot';
import { useFirestoreCollection } from '../hooks/useFirestoreCollection';
import { useTimeSlots } from '../hooks/useTimeSlots';
import OfficialRegisterEntryModal, {
  type TeacherOption,
} from '../components/official-registries/OfficialRegisterEntryModal';
import OfficialRegisterPrintModal from '../components/official-registries/OfficialRegisterPrintModal';
import {
  OFFICIAL_REGISTERS,
  getOfficialRegisterDef,
  type OfficialRegisterCode,
  type OfficialRegistryEntry,
} from '../types/officialRegistries';
import {
  buildDuplicateRegistryEntry,
  buildOfficialRegisterCsv,
  buildOfficialRegisterTemplateRows,
  computeNextRegistrationNumber,
  computeOfficialRegisterSummary,
  createEmptyRegistryEntry,
  filterOfficialRegistryEntries,
  formatEntryCellValue,
  mapEquipmentToOfficialInventoryEntries,
  mapInventoryToPerpetual25_2Entries,
  mapUsageLogsToRegister36_3Entries,
  paginateRegistryEntries,
  parseSpreadsheetRowsToRegistryEntries,
  sortOfficialRegistryEntries,
  type RegistrySortConfig,
  type RegistryStatusFilter,
} from '../utils/officialRegistriesUtils';
import {
  DEFAULT_OFFICIAL_REGISTER_PRINT_OPTIONS,
  buildOfficialRegisterPrintPreviewData,
} from '../services/officialRegistriesPrintService';
import {
  bulkUpdateOfficialRegistryEntries,
  createOfficialRegistryEntry,
  deleteOfficialRegistryEntriesBatch,
  deleteOfficialRegistryEntry,
  importOfficialRegistryEntriesBatch,
  listOfficialRegistryEntries,
  updateOfficialRegistryEntry,
} from '../lib/api/officialRegistries';
import type { Equipment } from '../types/equipment';
import type { Chemical } from '../types/chemicals';
import type { GlasswareItem } from '../lib/api/glassware';
import type { LabUsageLog } from '../lib/api/labUsageLogs';

const SUB_FILTERS_BY_REGISTER: Record<
  OfficialRegisterCode,
  Array<{ id: RegistryStatusFilter; label: string }>
> = {
  '24-2': [
    { id: 'all', label: 'الكل' },
    { id: 'active', label: 'قيد الخدمة' },
    { id: 'exited', label: 'مسجل الخروج' },
  ],
  '34-3': [
    { id: 'all', label: 'الكل' },
    { id: 'active', label: 'قيد الخدمة' },
    { id: 'exited', label: 'مسجل الخروج' },
  ],
  '25-2': [
    { id: 'all', label: 'الكل' },
    { id: 'in_stock', label: 'متوفر في المخزن' },
    { id: 'depleted', label: 'رصيد منعدم' },
  ],
  '36-3': [
    { id: 'all', label: 'الكل' },
    { id: 'pending_return', label: 'بانتظار الإرجاع' },
    { id: 'returned', label: 'تم الإرجاع' },
  ],
};

export default function OfficialRegistries() {
  const { schoolId, schoolName, commune, directorate, academicYear, jobTitle, loadedUid } =
    useSchool();
  const { notify, confirm } = useFeedback();
  const { settings, openPrintPreview, directPrint } = usePrintSettings();
  const { timeSlots } = useTimeSlots();

  const authUid = auth.currentUser?.uid || null;
  const effectiveSchoolId =
    schoolId && schoolId !== 'school_001' ? schoolId : authUid;

  const [activeCode, setActiveCode] = useState<OfficialRegisterCode>('24-2');
  const [searchTerm, setSearchTerm] = useState('');
  const [subFilter, setSubFilter] = useState<RegistryStatusFilter>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortConfig, setSortConfig] = useState<RegistrySortConfig | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(15);
  const [tableDensity, setTableDensity] = useState<'comfortable' | 'compact'>('comfortable');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Modal & Operation States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<OfficialRegistryEntry | null>(null);
  const [formState, setFormState] = useState<Partial<OfficialRegistryEntry>>(() =>
    createEmptyRegistryEntry('24-2')
  );
  const [balanceLockedManual, setBalanceLockedManual] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isImportingSource, setIsImportingSource] = useState(false);
  const [isBulkOperating, setIsBulkOperating] = useState(false);
  const spreadsheetInputRef = useRef<HTMLInputElement>(null);

  // Main Query for Official Registries
  const {
    data: entries = [],
    isLoading,
    isError,
    refetch,
  } = useQuery<OfficialRegistryEntry[]>({
    queryKey: ['official_registries', authUid, effectiveSchoolId],
    enabled: Boolean(authUid) && Boolean(effectiveSchoolId) && loadedUid === authUid,
    queryFn: () => listOfficialRegistryEntries(effectiveSchoolId),
    staleTime: 1000 * 60 * 3,
  });

  // Related School Collections for 1-click Institutional Import & Autocomplete
  const { data: equipmentList = [] } = useFirestoreCollection<Equipment>('equipment');
  const { data: chemicalsList = [] } = useFirestoreCollection<Chemical>('chemicals');
  const { data: glasswareList = [] } = useFirestoreCollection<GlasswareItem>('glassware_inventory');
  const { data: labUsageLogs = [] } = useFirestoreCollection<LabUsageLog>('lab_usage_logs');
  const { data: teachersList = [] } = useFirestoreCollection<TeacherOption>('teachers');

  const activeDef = useMemo(() => getOfficialRegisterDef(activeCode), [activeCode]);

  const countsByCode = useMemo(() => {
    const map: Record<OfficialRegisterCode, number> = {
      '24-2': 0,
      '25-2': 0,
      '34-3': 0,
      '36-3': 0,
    };
    for (const entry of entries) {
      if (entry.registerCode in map) {
        map[entry.registerCode] += 1;
      }
    }
    return map;
  }, [entries]);

  const activeEntriesAll = useMemo(
    () => entries.filter((e) => e.registerCode === activeCode),
    [entries, activeCode]
  );

  const filteredEntries = useMemo(
    () =>
      filterOfficialRegistryEntries(
        entries,
        activeCode,
        searchTerm,
        subFilter,
        dateFrom,
        dateTo
      ),
    [entries, activeCode, searchTerm, subFilter, dateFrom, dateTo]
  );

  const sortedEntries = useMemo(
    () => sortOfficialRegistryEntries(filteredEntries, sortConfig),
    [filteredEntries, sortConfig]
  );

  const pagination = useMemo(
    () => paginateRegistryEntries(sortedEntries, currentPage, pageSize),
    [sortedEntries, currentPage, pageSize]
  );

  const filteredSummary = useMemo(
    () => computeOfficialRegisterSummary(sortedEntries, activeCode),
    [sortedEntries, activeCode]
  );

  const allRegisterSummary = useMemo(
    () => computeOfficialRegisterSummary(activeEntriesAll, activeCode),
    [activeEntriesAll, activeCode]
  );

  // Reset pagination when filters/sorting change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCode, searchTerm, subFilter, dateFrom, dateTo, pageSize, sortConfig]);

  // Keep selectedIds pruned to valid filtered entries
  useEffect(() => {
    const validSet = new Set(sortedEntries.map((e) => e.id));
    setSelectedIds((prev) => {
      const next = prev.filter((id) => validSet.has(id));
      return next.length === prev.length ? prev : next;
    });
  }, [sortedEntries]);

  const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const selectedEntries = useMemo(
    () => sortedEntries.filter((e) => selectedIdSet.has(e.id)),
    [sortedEntries, selectedIdSet]
  );

  const pageVisibleIds = useMemo(
    () => pagination.items.map((item) => item.id),
    [pagination.items]
  );
  const areAllPageRowsSelected =
    pageVisibleIds.length > 0 && pageVisibleIds.every((id) => selectedIdSet.has(id));

  const existingSourceIds = useMemo(() => {
    const set = new Set<string>();
    for (const item of entries) {
      if (item.sourceRecordId) set.add(item.sourceRecordId);
    }
    return set;
  }, [entries]);

  const existingIds = useMemo(() => {
    const set = new Set<string>();
    for (const item of entries) set.add(item.id);
    return set;
  }, [entries]);

  // Compute pending importable records for active register
  const pendingImportCandidates = useMemo(() => {
    if (activeCode === '24-2' || activeCode === '34-3') {
      return mapEquipmentToOfficialInventoryEntries(
        equipmentList,
        activeCode,
        existingSourceIds
      ).filter((item) => !existingIds.has(item.id));
    }
    if (activeCode === '25-2') {
      return mapInventoryToPerpetual25_2Entries(
        chemicalsList,
        glasswareList,
        existingSourceIds
      ).filter((item) => !existingIds.has(item.id));
    }
    return mapUsageLogsToRegister36_3Entries(labUsageLogs, existingSourceIds).filter(
      (item) => !existingIds.has(item.id)
    );
  }, [
    activeCode,
    equipmentList,
    chemicalsList,
    glasswareList,
    labUsageLogs,
    existingSourceIds,
    existingIds,
  ]);

  // KPI Metrics for Active Register
  const kpis = useMemo(() => {
    const s = allRegisterSummary;
    if (activeCode === '24-2' || activeCode === '34-3') {
      return [
        { label: 'إجمالي المقيدات', value: s.totalEntries },
        { label: 'قيد الخدمة بالمؤسسة', value: s.activeCount },
        { label: 'مسجلة الخروج / الإسقاط', value: s.exitedCount },
        {
          label: 'القيمة الإجمالية المقدرة',
          value: `${s.totalValueNumeric.toLocaleString('fr-DZ')} دج`,
        },
      ];
    }
    if (activeCode === '25-2') {
      const inStock = activeEntriesAll.filter((e) => Number(e.balance ?? 0) > 0).length;
      const depleted = s.totalEntries - inStock;
      return [
        { label: 'إجمالي المواد المقيدة', value: s.totalEntries },
        { label: 'أرصدة متوفرة', value: inStock },
        { label: 'أرصدة منعدمة', value: depleted },
        { label: 'مجموع الأرصدة الباقية', value: s.totalBalance },
      ];
    }
    return [
      { label: 'إجمالي حصص الاستعمال', value: s.totalEntries },
      { label: 'مؤشر على الاستلام', value: s.signedPickupCount },
      { label: 'بانتظار الإرجاع', value: s.pendingReturnCount },
      { label: 'مؤشر على الإرجاع', value: s.signedReturnCount },
    ];
  }, [allRegisterSummary, activeEntriesAll, activeCode]);

  const handleSelectRegister = (code: OfficialRegisterCode) => {
    setActiveCode(code);
    setSubFilter('all');
    setSearchTerm('');
    setDateFrom('');
    setDateTo('');
    setSortConfig(null);
    setSelectedIds([]);
    setCurrentPage(1);
  };

  const handleToggleSort = (columnKey: string) => {
    setSortConfig((prev) => {
      if (!prev || prev.key !== columnKey) return { key: columnKey, direction: 'asc' };
      if (prev.direction === 'asc') return { key: columnKey, direction: 'desc' };
      return null;
    });
  };

  const handleToggleSelectAllPage = () => {
    if (areAllPageRowsSelected) {
      const pageSet = new Set(pageVisibleIds);
      setSelectedIds((prev) => prev.filter((id) => !pageSet.has(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageVisibleIds])));
    }
  };

  const handleToggleRowSelection = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const invalidateRegistryQuery = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['official_registries'] });
  }, []);

  const handleOpenAddModal = () => {
    const nextRegNum = computeNextRegistrationNumber(entries, activeCode);
    setEditingEntry(null);
    setBalanceLockedManual(false);
    setFormState(createEmptyRegistryEntry(activeCode, nextRegNum));
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (entry: OfficialRegistryEntry) => {
    setEditingEntry(entry);
    setBalanceLockedManual(true);
    setFormState({ ...entry });
    setIsModalOpen(true);
  };

  const handleDuplicateEntry = (entry: OfficialRegistryEntry) => {
    const nextRegNum = computeNextRegistrationNumber(entries, activeCode);
    setEditingEntry(null);
    setBalanceLockedManual(activeCode === '25-2');
    setFormState(buildDuplicateRegistryEntry(entry, nextRegNum));
    setIsModalOpen(true);
  };

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    if (activeCode === '36-3') {
      if (
        !formState.teacherName?.trim() &&
        !formState.lessonTitle?.trim() &&
        !formState.requestedTools?.trim()
      ) {
        notify('يرجى إدخال اسم الأستاذ أو عنوان الدرس أو الوسائل المطلوبة على الأقل.', 'warning');
        return;
      }
    } else if (!formState.designation?.trim()) {
      notify('يرجى إدخال تعيين الشيء أو المادة قبل الحفظ.', 'warning');
      return;
    }

    setIsSaving(true);
    try {
      if (editingEntry) {
        await updateOfficialRegistryEntry(effectiveSchoolId, editingEntry.id, formState);
        notify('تم تحديث القيد في السجل الرسمي بنجاح.', 'success');
      } else {
        await createOfficialRegistryEntry(effectiveSchoolId, {
          ...formState,
          registerCode: activeCode,
        });
        notify('تم تسجيل القيد الجديد في السجل الرسمي.', 'success');
      }
      await invalidateRegistryQuery();
      setIsModalOpen(false);
      setEditingEntry(null);
    } catch (err) {
      console.error('Error saving official registry entry:', err);
      notify('تعذر حفظ القيد في السجل الرسمي. تأكد من الصلاحيات والاتصال بالإنترنت.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteEntry = async (entry: OfficialRegistryEntry) => {
    const label =
      entry.designation || entry.lessonTitle || entry.registrationNumber || entry.date || entry.id;
    const confirmed = await confirm({
      title: 'حذف قيد من السجل الرسمي',
      message: `هل تريد حذف القيد "${label}" من ${activeDef.title}؟ لا يمكن التراجع عن هذا الإجراء.`,
      confirmLabel: 'حذف نهائي',
      cancelLabel: 'إلغاء',
      tone: 'danger',
    });
    if (!confirmed) return;

    try {
      await deleteOfficialRegistryEntry(effectiveSchoolId, entry.id);
      await invalidateRegistryQuery();
      notify('تم حذف القيد من السجل الرسمي.', 'success');
    } catch (err) {
      console.error('Error deleting official registry entry:', err);
      notify('تعذر حذف القيد من السجل الرسمي.', 'error');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0 || isBulkOperating) return;
    const confirmed = await confirm({
      title: `حذف ${selectedIds.length} قيد محدد`,
      message: `هل تريد حذف ${selectedIds.length} قيداً من ${activeDef.title}؟ لا يمكن التراجع عن هذه العملية.`,
      confirmLabel: `حذف (${selectedIds.length})`,
      cancelLabel: 'إلغاء',
      tone: 'danger',
    });
    if (!confirmed) return;

    setIsBulkOperating(true);
    try {
      const removed = await deleteOfficialRegistryEntriesBatch(effectiveSchoolId, selectedIds);
      setSelectedIds([]);
      await invalidateRegistryQuery();
      notify(`تم حذف ${removed} قيد من ${activeDef.title}.`, 'success');
    } catch (err) {
      console.error('Error bulk deleting official registry entries:', err);
      notify('تعذر حذف القيود المحددة.', 'error');
    } finally {
      setIsBulkOperating(false);
    }
  };

  const handleBulkSign36_3 = async (field: 'pickupSignature' | 'returnSignature') => {
    if (selectedIds.length === 0 || activeCode !== '36-3' || isBulkOperating) return;
    const value = field === 'pickupSignature' ? 'تم التوقيع' : 'تم الإرجاع';
    setIsBulkOperating(true);
    try {
      const count = await bulkUpdateOfficialRegistryEntries(effectiveSchoolId, selectedIds, {
        [field]: value,
      });
      await invalidateRegistryQuery();
      notify(
        field === 'pickupSignature'
          ? `تمت تأشيرة الاستلام لـ ${count} حصة بنجاح.`
          : `تمت تأشيرة الإرجاع لـ ${count} حصة بنجاح.`,
        'success'
      );
    } catch (err) {
      console.error('Error bulk signing 36-3 entries:', err);
      notify('تعذر تطبيق التأشيرة الجماعية.', 'error');
    } finally {
      setIsBulkOperating(false);
    }
  };

  const handleQuickSign36_3 = async (
    entry: OfficialRegistryEntry,
    field: 'pickupSignature' | 'returnSignature'
  ) => {
    const value = field === 'pickupSignature' ? 'تم التوقيع' : 'تم الإرجاع';
    try {
      await updateOfficialRegistryEntry(effectiveSchoolId, entry.id, {
        [field]: value,
      });
      await invalidateRegistryQuery();
      notify(
        field === 'pickupSignature' ? 'تم تسجيل تأشيرة الاستلام.' : 'تم تسجيل تأشيرة الإرجاع.',
        'success'
      );
    } catch (err) {
      console.error('Error signing 36-3 entry:', err);
      notify('تعذر تسجيل التوقيع.', 'error');
    }
  };

  const handleImportFromSchoolSources = async () => {
    if (isImportingSource) return;
    if (pendingImportCandidates.length === 0) {
      notify('جميع البيانات المتاحة من سجلات المؤسسة مستوردة ومحدثة بالفعل في هذا السجل.', 'info');
      return;
    }

    const sourceNames: Record<OfficialRegisterCode, string> = {
      '24-2': 'سجل الوسائل والتجهيزات',
      '34-3': 'سجل العتاد المخبري',
      '25-2': 'المخزن الكيميائي ومخزن الزجاجيات',
      '36-3': 'سجل استعمال الوسائل المخبرية',
    };

    const accepted = await confirm({
      title: `استيراد بيانات ${activeDef.title}`,
      message: `سيتم استيراد ${pendingImportCandidates.length} قيد جديد من (${sourceNames[activeCode]}) دون تكرار القيود المستوردة سابقاً. هل تريد المتابعة؟`,
      confirmLabel: `استيراد (${pendingImportCandidates.length})`,
      cancelLabel: 'إلغاء',
      tone: 'primary',
    });
    if (!accepted) return;

    setIsImportingSource(true);
    try {
      const created = await importOfficialRegistryEntriesBatch(
        effectiveSchoolId,
        pendingImportCandidates
      );
      await invalidateRegistryQuery();
      notify(`تم استيراد ${created.length} قيد جديد إلى ${activeDef.title}.`, 'success');
    } catch (err) {
      console.error('Error importing official registry entries:', err);
      notify('حدث خطأ أثناء استيراد البيانات إلى السجل الرسمي.', 'error');
    } finally {
      setIsImportingSource(false);
    }
  };

  const handleSpreadsheetFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) {
        notify('الملف المحدد لا يحتوي على أي ورقة بيانات صالحة.', 'warning');
        return;
      }
      const sheet = workbook.Sheets[firstSheetName];
      const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
      const parsedEntries = parseSpreadsheetRowsToRegistryEntries(activeCode, rawRows);
      if (parsedEntries.length === 0) {
        notify(
          `لم يتم العثور على صفوف مطابقة لأعمدة ${activeDef.title}. يمكنك تحميل نموذج Excel المخصص أولاً.`,
          'warning'
        );
        return;
      }

      const accepted = await confirm({
        title: `استيراد ملف جدول إلى ${activeDef.title}`,
        message: `تم تحليل ${parsedEntries.length} قيد جاهز للاستيراد من الملف "${file.name}". هل تريد حفظها في السجل الرسمي؟`,
        confirmLabel: `استيراد (${parsedEntries.length})`,
        cancelLabel: 'إلغاء',
        tone: 'primary',
      });
      if (!accepted) return;

      setIsImportingSource(true);
      const saved = await importOfficialRegistryEntriesBatch(effectiveSchoolId, parsedEntries);
      await invalidateRegistryQuery();
      notify(`تم استيراد ${saved.length} قيد من الملف بنجاح.`, 'success');
    } catch (err) {
      console.error('Error parsing spreadsheet import:', err);
      notify('تعذر قراءة ملف Excel / CSV. تأكد من سلامة التنسيق.', 'error');
    } finally {
      setIsImportingSource(false);
    }
  };

  const handleDownloadStarterTemplate = useCallback(() => {
    try {
      const rows = buildOfficialRegisterTemplateRows(activeCode);
      const ws = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, `نموذج_${activeCode}`);
      XLSX.writeFile(wb, `template_official_register_${activeCode}.xlsx`);
      notify(`تم تنزيل نموذج Excel الجاهز لـ ${activeDef.title}.`, 'success');
    } catch (err) {
      console.error('Error building template workbook:', err);
      notify('تعذر إنشاء نموذج Excel.', 'error');
    }
  }, [activeCode, activeDef.title, notify]);

  const schoolMeta = useMemo(
    () => ({
      country: settings.institution.country,
      ministry: settings.institution.ministry,
      directorate,
      schoolName,
      commune,
      laboratory: settings.institution.laboratory,
      academicYear,
      labManagerTitle: jobTitle || settings.signatures.labManagerTitle,
    }),
    [settings, directorate, schoolName, commune, academicYear, jobTitle]
  );

  const activeFilterLabel = useMemo(() => {
    const parts: string[] = [];
    const subLabel = SUB_FILTERS_BY_REGISTER[activeCode].find((f) => f.id === subFilter)?.label;
    if (subFilter !== 'all' && subLabel) parts.push(subLabel);
    if (dateFrom || dateTo) parts.push(`الفترة: ${dateFrom || '...'} ← ${dateTo || '...'}`);
    if (searchTerm.trim()) parts.push(`بحث: ${searchTerm.trim()}`);
    return parts.join(' | ') || undefined;
  }, [activeCode, subFilter, dateFrom, dateTo, searchTerm]);

  const getOfficialPreviewData = useCallback(
    (blankMode = false, targetList?: OfficialRegistryEntry[]) => {
      const list = targetList || sortedEntries;
      return buildOfficialRegisterPrintPreviewData(activeCode, list, schoolMeta, {
        ...DEFAULT_OFFICIAL_REGISTER_PRINT_OPTIONS,
        mode: blankMode ? 'blank' : 'filled',
        scope: blankMode ? 'blank_form' : targetList ? 'selected' : 'filtered',
        blankRowsCount: blankMode ? 16 : 4,
        filterLabel: blankMode ? 'نموذج سجل رسمي فارغ' : activeFilterLabel,
      });
    },
    [activeCode, sortedEntries, schoolMeta, activeFilterLabel]
  );

  const handlePrintPreview = useCallback(() => {
    if (sortedEntries.length === 0) {
      setIsPrintModalOpen(true);
      return;
    }
    openPrintPreview(getOfficialPreviewData(false));
  }, [sortedEntries.length, getOfficialPreviewData, openPrintPreview]);

  const handlePrintBlankOfficialForm = useCallback(() => {
    openPrintPreview(getOfficialPreviewData(true, []));
  }, [getOfficialPreviewData, openPrintPreview]);

  const handleDirectPrint = useCallback(() => {
    if (sortedEntries.length === 0) {
      setIsPrintModalOpen(true);
      return;
    }
    void directPrint(getOfficialPreviewData(false), {
      layout: { ...settings.layout, orientation: 'landscape', paperSize: 'a4' },
    });
  }, [sortedEntries.length, getOfficialPreviewData, directPrint, settings.layout]);

  const handleExportExcel = useCallback(
    (overrideList?: OfficialRegistryEntry[]) => {
      const target = overrideList && overrideList.length > 0 ? overrideList : sortedEntries;
      if (target.length === 0) {
        notify('لا توجد بيانات للتصدير إلى Excel.', 'warning');
        return;
      }
      try {
        const rows = target.map((entry) => {
          const rowObj: Record<string, string | number> = {};
          for (const col of activeDef.columns) {
            const val = (entry as unknown as Record<string, unknown>)[col.key];
            rowObj[col.label] =
              val === null || val === undefined || val === '' ? '' : (val as string | number);
          }
          return rowObj;
        });
        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, `سجل_${activeCode}`);
        const dateStr = new Date().toISOString().split('T')[0];
        XLSX.writeFile(wb, `official_register_${activeCode}_${dateStr}.xlsx`);
        notify(`تم تصدير ${target.length} قيد بصيغة Excel بنجاح.`, 'success');
      } catch (err) {
        console.error('Error exporting Excel:', err);
        notify('تعذر إنشاء ملف Excel.', 'error');
      }
    },
    [sortedEntries, activeDef, activeCode, notify]
  );

  const handleExportCsv = useCallback(() => {
    if (sortedEntries.length === 0) {
      notify('لا توجد بيانات للتصدير إلى CSV.', 'warning');
      return;
    }
    const csvContent = buildOfficialRegisterCsv(activeCode, sortedEntries);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `official_register_${activeCode}_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    notify(`تم تصدير ${activeDef.title} بصيغة CSV.`, 'success');
  }, [activeCode, activeDef.title, sortedEntries, notify]);

  useRegisterPageActions({
    pageId: 'official-registries',
    title: `${activeDef.title} (${activeDef.classificationLabel})`,
    subtitle: activeDef.categoryLabel,
    onPrintPreview: handlePrintPreview,
    printPreviewLabel: `معاينة النموذج الرسمي (${activeCode})`,
    onDirectPrint: handleDirectPrint,
    directPrintLabel: `طباعة ${activeDef.title}`,
    onExportExcel: () => handleExportExcel(),
    exportExcelLabel: `تصدير Excel (${activeCode})`,
    extraPrintItems: [
      {
        id: 'official-print-configurator',
        label: 'خيارات النموذج الرسمي للطباعة',
        description: 'ضبط رقم الصفحة، الأسطر الفارغة، الترويسة والإمضاءات',
        icon: 'settings',
        onClick: () => setIsPrintModalOpen(true),
      },
      {
        id: 'print-blank-official-form',
        label: `نموذج سجل فارغ (${activeCode})`,
        description: 'مطبوعة رسمية مسطرة للترقيم والتدوين اليدوي',
        icon: 'print',
        onClick: handlePrintBlankOfficialForm,
      },
    ],
    extraExportItems: [
      {
        id: 'export-csv',
        label: `تصدير CSV (${activeCode})`,
        description: 'ملف نصي مفصول بفواصل متوافق مع Excel',
        icon: 'download',
        onClick: handleExportCsv,
      },
      {
        id: 'download-excel-template',
        label: `تنزيل نموذج Excel (${activeCode})`,
        description: 'قالب فارغ بالأعمدة الرسمية للاستيراد الجماعي',
        icon: 'excel',
        onClick: handleDownloadStarterTemplate,
      },
    ],
  });

  useRegisterPageAi({
    pageId: 'official-registries',
    titleAr: `${activeDef.title} (${activeDef.classificationLabel})`,
    snapshotSummary: {
      activeRegisterCode: activeCode,
      activeRegisterTitle: activeDef.title,
      classificationLabel: activeDef.classificationLabel,
      totalEntriesInRegister: activeEntriesAll.length,
      filteredEntriesCount: sortedEntries.length,
      selectedEntriesCount: selectedEntries.length,
      summary: filteredSummary,
      countsAcrossRegisters: countsByCode,
    },
  });

  const importLabel =
    activeCode === '24-2' || activeCode === '34-3'
      ? 'استيراد من العتاد'
      : activeCode === '25-2'
      ? 'استيراد من المخزن'
      : 'استيراد من سجل الوسائل';

  const schoolDisplay = formatSchoolWithCommune(schoolName, commune);
  const hasActiveFilters = Boolean(
    searchTerm.trim() || subFilter !== 'all' || dateFrom || dateTo || sortConfig
  );

  const cellPadClass =
    tableDensity === 'compact' ? 'px-2 py-1.5 text-xs' : 'px-2.5 py-2.5 text-xs sm:text-sm';

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 pb-20 space-y-5 rtl" dir="rtl">
      <input
        ref={spreadsheetInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        onChange={handleSpreadsheetFileSelected}
        className="hidden"
        aria-hidden="true"
      />

      {/* Header */}
      <header className="bg-surface border border-outline/15 rounded-2xl p-6 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
        <div className="space-y-2 text-start">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-on-surface/60">
            <span className="inline-flex items-center gap-1.5 text-primary font-bold">
              <BookOpen className="w-4 h-4 shrink-0" />
              السجلات الرسمية المعتمدة
            </span>
            {directorate ? (
              <>
                <span aria-hidden="true">·</span>
                <span>{directorate}</span>
              </>
            ) : null}
            {schoolDisplay ? (
              <>
                <span aria-hidden="true">·</span>
                <span>{schoolDisplay}</span>
              </>
            ) : null}
            {academicYear ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{academicYear}</span>
              </>
            ) : null}
          </div>

          <h1 className="text-2xl md:text-3xl font-black text-on-surface tracking-tight">
            السجلات الرسمية
          </h1>
          <p className="text-sm text-on-surface/70 max-w-3xl leading-relaxed">
            التوثيق النظامي لعمليات الجرد العام والدائم وجرد المخابر وسجل استعمال الوسائل المخبرية
            وفق التصنيفات الإدارية الرسمية (24-2، 25-2، 34-3، 36-3).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleImportFromSchoolSources}
            disabled={isImportingSource}
            className="px-3.5 py-2.5 rounded-xl border border-outline/20 bg-surface-container-low hover:bg-surface-container text-on-surface text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <DatabaseBackup
              className={cn('w-4 h-4 text-primary shrink-0', isImportingSource && 'animate-pulse')}
            />
            <span>{importLabel}</span>
            {pendingImportCandidates.length > 0 ? (
              <span className="text-xs font-black text-primary tabular-nums">
                ({pendingImportCandidates.length})
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={() => setIsPrintModalOpen(true)}
            className="px-3.5 py-2.5 rounded-xl border border-primary/30 bg-primary/10 hover:bg-primary/15 text-primary text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span>نموذج الطباعة الرسمي</span>
          </button>

          <PageActionsSlot buttonClassName="px-3.5 py-2.5 rounded-xl border border-outline/20 bg-surface-container-low hover:bg-surface-container text-on-surface text-xs sm:text-sm font-bold" />

          <button
            type="button"
            onClick={handleOpenAddModal}
            className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-on-primary text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>إضافة قيد جديد</span>
          </button>
        </div>
      </header>

      {/* 4 Official Registers Navigation Tabs */}
      <nav
        aria-label="تصنيفات السجلات الرسمية"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3"
      >
        {OFFICIAL_REGISTERS.map((reg) => {
          const isActive = reg.code === activeCode;
          const count = countsByCode[reg.code];
          return (
            <button
              key={reg.code}
              type="button"
              onClick={() => handleSelectRegister(reg.code)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'text-start rounded-2xl border p-4 transition-colors flex flex-col justify-between gap-2',
                isActive
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface border-outline/15 text-on-surface hover:bg-surface-container-low'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-0.5 min-w-0">
                  <div className="text-sm font-black leading-snug">{reg.title}</div>
                  <div
                    className={cn(
                      'text-xs font-semibold tabular-nums',
                      isActive ? 'text-on-primary/80' : 'text-on-surface/60'
                    )}
                  >
                    {reg.classificationLabel}
                  </div>
                </div>
                <span
                  className={cn(
                    'text-lg font-black tabular-nums shrink-0',
                    isActive ? 'text-on-primary' : 'text-primary'
                  )}
                >
                  {count}
                </span>
              </div>
              <div
                className={cn(
                  'text-xs truncate',
                  isActive ? 'text-on-primary/75' : 'text-on-surface/55'
                )}
              >
                {reg.categoryLabel}
              </div>
            </button>
          );
        })}
      </nav>

      {/* KPI Metrics Row */}
      <section aria-label="ملخص السجل المحدد" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="bg-surface border border-outline/15 rounded-2xl p-4 flex flex-col gap-1"
          >
            <span className="text-xs font-semibold text-on-surface/60">{kpi.label}</span>
            <span className="text-xl sm:text-2xl font-black text-on-surface tabular-nums">
              {kpi.value}
            </span>
          </div>
        ))}
      </section>

      {/* Search, Date Range, Filter & Import/Export Toolbar */}
      <section className="bg-surface border border-outline/15 rounded-2xl p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 min-w-0">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-on-surface/45 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={`البحث في ${activeDef.title}...`}
                aria-label={`البحث في ${activeDef.title}`}
                className="w-full bg-surface-container-low border border-outline/15 rounded-xl pr-10 pl-9 py-2.5 text-sm text-on-surface placeholder:text-on-surface/45 focus:outline-none focus:border-primary"
              />
              {searchTerm ? (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label="مسح البحث"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1 text-on-surface/50 hover:text-on-surface"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : null}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto">
              {SUB_FILTERS_BY_REGISTER[activeCode].map((f) => {
                const selected = subFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSubFilter(f.id)}
                    className={cn(
                      'px-3 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0',
                      selected
                        ? 'bg-primary/10 text-primary border-primary/30'
                        : 'bg-surface-container-low text-on-surface/70 border-outline/15 hover:text-on-surface'
                    )}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => spreadsheetInputRef.current?.click()}
              disabled={isImportingSource}
              className="px-3 py-2 rounded-xl border border-outline/20 bg-surface-container-low hover:bg-surface-container text-on-surface text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              <Upload className="w-4 h-4 text-primary shrink-0" />
              <span>استيراد Excel/CSV</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadStarterTemplate}
              title="تنزيل قالب Excel بالأعمدة الرسمية"
              className="px-3 py-2 rounded-xl border border-outline/20 bg-surface-container-low hover:bg-surface-container text-on-surface text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <FileDown className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>قالب Excel</span>
            </button>

            <button
              type="button"
              onClick={() => handleExportExcel()}
              className="px-3 py-2 rounded-xl border border-outline/20 bg-surface-container-low hover:bg-surface-container text-on-surface text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Excel</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3 py-2 rounded-xl border border-outline/20 bg-surface-container-low hover:bg-surface-container text-on-surface text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
              <span>CSV</span>
            </button>

            <button
              type="button"
              onClick={handlePrintPreview}
              className="px-3 py-2 rounded-xl border border-outline/20 bg-surface-container-low hover:bg-surface-container text-on-surface text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Eye className="w-4 h-4 text-primary shrink-0" />
              <span>معاينة</span>
            </button>

            <button
              type="button"
              onClick={handleDirectPrint}
              className="px-3 py-2 rounded-xl border border-outline/20 bg-surface-container-low hover:bg-surface-container text-on-surface text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4 text-primary shrink-0" />
              <span>طباعة</span>
            </button>
          </div>
        </div>

        {/* Date Range, Density & View Controls Bar */}
        <div className="pt-2.5 border-t border-outline/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-on-surface/70">
              <Calendar className="w-3.5 h-3.5 text-primary" />
              <span>نطاق التاريخ:</span>
            </span>
            <label className="inline-flex items-center gap-1.5">
              <span className="text-on-surface/60">من</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                aria-label="من تاريخ"
                className="rounded-lg border border-outline/20 bg-surface-container-low px-2.5 py-1.5 text-xs text-on-surface tabular-nums focus:outline-none focus:border-primary"
              />
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span className="text-on-surface/60">إلى</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                aria-label="إلى تاريخ"
                className="rounded-lg border border-outline/20 bg-surface-container-low px-2.5 py-1.5 text-xs text-on-surface tabular-nums focus:outline-none focus:border-primary"
              />
            </label>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setSubFilter('all');
                  setDateFrom('');
                  setDateTo('');
                  setSortConfig(null);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-outline/20 text-xs font-bold text-on-surface/75 hover:text-on-surface hover:bg-surface-container-low"
              >
                مسح التصفية والترتيب
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() =>
                setTableDensity((d) => (d === 'comfortable' ? 'compact' : 'comfortable'))
              }
              className="px-2.5 py-1.5 rounded-lg border border-outline/20 bg-surface-container-low hover:bg-surface-container text-on-surface/80 font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Rows3 className="w-3.5 h-3.5 text-primary" />
              <span>{tableDensity === 'compact' ? 'عرض مضغوط' : 'عرض مريح'}</span>
            </button>

            <label className="inline-flex items-center gap-1.5 font-bold text-on-surface/75">
              <span>صفوف الصفحة:</span>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                aria-label="عدد الصفوف في الصفحة"
                className="rounded-lg border border-outline/20 bg-surface-container-low px-2.5 py-1.5 text-xs font-bold text-on-surface tabular-nums focus:outline-none focus:border-primary"
              >
                <option value={15}>15</option>
                <option value={30}>30</option>
                <option value={50}>50</option>
                <option value={0}>الكل</option>
              </select>
            </label>
          </div>
        </div>
      </section>

      {/* Bulk Selection Bar */}
      {selectedEntries.length > 0 ? (
        <section
          aria-label="شريط الإجراءات الجماعية"
          className="bg-primary/5 border border-primary/25 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 text-xs sm:text-sm font-black text-primary">
            <CheckSquare className="w-4 h-4 shrink-0" />
            <span className="tabular-nums">تم تحديد {selectedEntries.length} قيد</span>
            {selectedEntries.length < sortedEntries.length ? (
              <button
                type="button"
                onClick={() => setSelectedIds(sortedEntries.map((e) => e.id))}
                className="text-xs font-bold underline hover:opacity-80"
              >
                تحديد كل النتائج ({sortedEntries.length})
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-xs font-bold text-on-surface/70 hover:text-on-surface"
            >
              إلغاء التحديد
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeCode === '36-3' ? (
              <>
                <button
                  type="button"
                  disabled={isBulkOperating}
                  onClick={() => void handleBulkSign36_3('pickupSignature')}
                  className="px-3 py-1.5 rounded-xl border border-primary/30 bg-surface hover:bg-primary/10 text-primary text-xs font-bold whitespace-nowrap disabled:opacity-50"
                >
                  تأشيرة الاستلام للمحدد
                </button>
                <button
                  type="button"
                  disabled={isBulkOperating}
                  onClick={() => void handleBulkSign36_3('returnSignature')}
                  className="px-3 py-1.5 rounded-xl border border-emerald-600/30 bg-surface hover:bg-emerald-600/10 text-emerald-700 dark:text-emerald-300 text-xs font-bold whitespace-nowrap disabled:opacity-50"
                >
                  تأشيرة الإرجاع للمحدد
                </button>
              </>
            ) : null}

            <button
              type="button"
              onClick={() => setIsPrintModalOpen(true)}
              className="px-3 py-1.5 rounded-xl border border-outline/20 bg-surface hover:bg-surface-container text-on-surface text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5 text-primary" />
              <span>طباعة المحدد</span>
            </button>

            <button
              type="button"
              onClick={() => handleExportExcel(selectedEntries)}
              className="px-3 py-1.5 rounded-xl border border-outline/20 bg-surface hover:bg-surface-container text-on-surface text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Excel للمحدد</span>
            </button>

            <button
              type="button"
              disabled={isBulkOperating}
              onClick={() => void handleBulkDelete()}
              className="px-3 py-1.5 rounded-xl border border-error/30 bg-error/10 hover:bg-error/15 text-error text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>حذف المحدد</span>
            </button>
          </div>
        </section>
      ) : null}

      {/* Main Register Ledger Table */}
      <section className="bg-surface border border-outline/15 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-outline/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-black text-on-surface">{activeDef.title}</h2>
              <span className="text-xs font-bold text-primary tabular-nums">
                · {activeDef.classificationLabel}
              </span>
            </div>
            <p className="text-xs text-on-surface/65">{activeDef.description}</p>
          </div>
          <div className="text-xs font-bold text-on-surface/60 tabular-nums shrink-0">
            {pagination.totalItems > 0
              ? `عرض ${pagination.startIndex}–${pagination.endIndex} من أصل ${sortedEntries.length} (الإجمالي ${activeEntriesAll.length})`
              : `عرض 0 من أصل ${activeEntriesAll.length} قيد`}
          </div>
        </div>

        {/* Loading State */}
        {isLoading && entries.length === 0 ? (
          <div className="p-6 space-y-3" aria-busy="true">
            {[1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="h-12 rounded-xl bg-surface-container-low animate-pulse"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="p-10 text-center space-y-3">
            <AlertTriangle className="w-8 h-8 text-error mx-auto" />
            <p className="text-sm font-bold text-on-surface">
              تعذر تحميل بيانات السجلات الرسمية من قاعدة البيانات.
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold inline-flex items-center gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>إعادة المحاولة</span>
            </button>
          </div>
        ) : activeEntriesAll.length === 0 ? (
          <div className="p-12 text-center space-y-4">
            <BookOpen className="w-10 h-10 text-on-surface/35 mx-auto" />
            <div className="space-y-1">
              <h3 className="text-base font-black text-on-surface">
                {activeDef.title} ({activeDef.classificationLabel}) فارغ حالياً
              </h3>
              <p className="text-xs text-on-surface/65 max-w-lg mx-auto leading-relaxed">
                يمكنك إضافة قيد جديد يدوياً، استيراد ملف Excel، أو سحب السجلات الموجودة مسبقاً في
                قاعدة بيانات المؤسسة بضغطة زر — أو طباعة نموذج سجل رسمي فارغ.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleOpenAddModal}
                className="px-4 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة أول قيد</span>
              </button>
              <button
                type="button"
                onClick={() => spreadsheetInputRef.current?.click()}
                className="px-4 py-2.5 rounded-xl border border-outline/20 bg-surface-container-low hover:bg-surface-container text-on-surface text-xs font-bold inline-flex items-center gap-2"
              >
                <Upload className="w-4 h-4 text-primary" />
                <span>استيراد Excel / CSV</span>
              </button>
              <button
                type="button"
                onClick={() => setIsPrintModalOpen(true)}
                className="px-4 py-2.5 rounded-xl border border-primary/30 bg-primary/10 hover:bg-primary/15 text-primary text-xs font-bold inline-flex items-center gap-2"
              >
                <FileText className="w-4 h-4" />
                <span>طباعة نموذج سجل فارغ</span>
              </button>
              {pendingImportCandidates.length > 0 ? (
                <button
                  type="button"
                  onClick={handleImportFromSchoolSources}
                  disabled={isImportingSource}
                  className="px-4 py-2.5 rounded-xl border border-outline/20 bg-surface-container-low hover:bg-surface-container text-on-surface text-xs font-bold inline-flex items-center gap-2"
                >
                  <DatabaseBackup className="w-4 h-4 text-primary" />
                  <span>
                    {importLabel} ({pendingImportCandidates.length})
                  </span>
                </button>
              ) : null}
            </div>
          </div>
        ) : sortedEntries.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <Search className="w-8 h-8 text-on-surface/35 mx-auto" />
            <p className="text-sm font-bold text-on-surface">
              لا توجد قيود مطابقة لعبارة البحث أو التصفية الحالية.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSubFilter('all');
                setDateFrom('');
                setDateTo('');
              }}
              className="px-4 py-2 rounded-xl border border-outline/20 bg-surface-container-low hover:bg-surface-container text-xs font-bold text-on-surface"
            >
              إعادة ضبط البحث والتصفية
            </button>
          </div>
        ) : (
          <>
            {/* Mobile Responsive Card View (< md) */}
            <div className="md:hidden divide-y divide-outline/10">
              {pagination.items.map((entry, idx) => {
                const rowNumber = pagination.startIndex + idx;
                const isSelected = selectedIdSet.has(entry.id);
                return (
                  <div
                    key={entry.id}
                    className={cn(
                      'p-4 space-y-3 transition-colors',
                      isSelected && 'bg-primary/5'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <label className="flex items-center gap-2.5 min-w-0 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleRowSelection(entry.id)}
                          aria-label={`تحديد القيد ${rowNumber}`}
                          className="w-4 h-4 rounded accent-primary shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-black text-on-surface truncate">
                            {entry.designation || entry.lessonTitle || entry.teacherName || 'قيد مسجل'}
                          </div>
                          <div className="text-xs text-on-surface/60 tabular-nums">
                            #{rowNumber}
                            {entry.registrationNumber ? ` · رقم ${entry.registrationNumber}` : ''}
                            {entry.registrationDate || entry.date
                              ? ` · ${entry.registrationDate || entry.date}`
                              : ''}
                          </div>
                        </div>
                      </label>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleDuplicateEntry(entry)}
                          aria-label="نسخ القيد"
                          className="p-1.5 rounded-lg text-on-surface/65 hover:text-primary hover:bg-primary/10"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(entry)}
                          aria-label="تعديل القيد"
                          className="p-1.5 rounded-lg text-on-surface/65 hover:text-primary hover:bg-primary/10"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteEntry(entry)}
                          aria-label="حذف القيد"
                          className="p-1.5 rounded-lg text-on-surface/65 hover:text-error hover:bg-error/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                      {activeDef.columns.map((col) => {
                        if (
                          activeCode === '36-3' &&
                          (col.key === 'pickupSignature' || col.key === 'returnSignature')
                        ) {
                          const rawSig = (entry[col.key] || '').trim();
                          return (
                            <div key={col.key} className="col-span-1 flex items-center justify-between gap-1">
                              <span className="text-on-surface/55">{col.label}:</span>
                              {rawSig ? (
                                <span className="font-bold text-emerald-700 dark:text-emerald-300">
                                  {rawSig}
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleQuickSign36_3(
                                      entry,
                                      col.key as 'pickupSignature' | 'returnSignature'
                                    )
                                  }
                                  className="px-2 py-0.5 rounded-md border border-primary/30 bg-primary/5 text-primary font-bold"
                                >
                                  تأشيرة
                                </button>
                              )}
                            </div>
                          );
                        }
                        const val = formatEntryCellValue(entry, col.key);
                        if (val === '—') return null;
                        return (
                          <div key={col.key} className="truncate">
                            <span className="text-on-surface/55">{col.label}: </span>
                            <span className={cn('font-semibold text-on-surface', col.numeric && 'tabular-nums')}>
                              {val}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Full Sortable Selectable Official Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm text-start border-collapse">
                <thead>
                  <tr className="bg-surface-container-low border-b border-outline/15 text-on-surface/80">
                    <th className="px-2.5 py-2.5 w-9 text-center">
                      <input
                        type="checkbox"
                        checked={areAllPageRowsSelected}
                        onChange={handleToggleSelectAllPage}
                        aria-label="تحديد كل صفوف الصفحة"
                        className="w-4 h-4 rounded accent-primary cursor-pointer"
                      />
                    </th>
                    <th className="px-2 py-2.5 text-xs font-black text-center w-9">#</th>
                    {activeDef.columns.map((col) => {
                      const isSorted = sortConfig?.key === col.key;
                      return (
                        <th
                          key={col.key}
                          className="px-2.5 py-2.5 text-xs font-black whitespace-nowrap text-start"
                        >
                          <button
                            type="button"
                            onClick={() => handleToggleSort(col.key)}
                            className="inline-flex items-center gap-1 hover:text-primary transition-colors group"
                            title={`ترتيب حسب ${col.label}`}
                          >
                            <span>{col.label}</span>
                            {isSorted ? (
                              sortConfig?.direction === 'asc' ? (
                                <ArrowUp className="w-3.5 h-3.5 text-primary shrink-0" />
                              ) : (
                                <ArrowDown className="w-3.5 h-3.5 text-primary shrink-0" />
                              )
                            ) : (
                              <ArrowUpDown className="w-3 h-3 text-on-surface/35 group-hover:text-primary shrink-0" />
                            )}
                          </button>
                        </th>
                      );
                    })}
                    <th className="sticky left-0 z-10 bg-surface-container-low border-r border-outline/15 px-2.5 py-2.5 text-xs font-black whitespace-nowrap text-center">
                      الإجراءات
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline/10">
                  {pagination.items.map((entry, idx) => {
                    const rowNumber = pagination.startIndex + idx;
                    const isSelected = selectedIdSet.has(entry.id);
                    return (
                      <tr
                        key={entry.id}
                        className={cn(
                          'transition-colors align-top',
                          isSelected
                            ? 'bg-primary/5 hover:bg-primary/10'
                            : 'hover:bg-surface-container-low/60'
                        )}
                      >
                        <td className={cn(cellPadClass, 'text-center')}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleRowSelection(entry.id)}
                            aria-label={`تحديد القيد ${rowNumber}`}
                            className="w-4 h-4 rounded accent-primary cursor-pointer"
                          />
                        </td>
                        <td
                          className={cn(
                            cellPadClass,
                            'text-xs text-on-surface/50 text-center tabular-nums'
                          )}
                        >
                          {rowNumber}
                        </td>

                        {activeDef.columns.map((col) => {
                          if (
                            activeCode === '36-3' &&
                            (col.key === 'pickupSignature' || col.key === 'returnSignature')
                          ) {
                            const rawSig = (entry[col.key] || '').trim();
                            return (
                              <td key={col.key} className={cn(cellPadClass, 'whitespace-nowrap')}>
                                {rawSig ? (
                                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                    <span>{rawSig}</span>
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleQuickSign36_3(
                                        entry,
                                        col.key as 'pickupSignature' | 'returnSignature'
                                      )
                                    }
                                    className="px-2.5 py-1 rounded-lg border border-primary/30 bg-primary/5 hover:bg-primary/15 text-primary text-xs font-bold whitespace-nowrap transition-colors"
                                  >
                                    {col.key === 'pickupSignature'
                                      ? 'تأشيرة الاستلام'
                                      : 'تأشيرة الإرجاع'}
                                  </button>
                                )}
                              </td>
                            );
                          }

                          const formatted = formatEntryCellValue(entry, col.key);
                          const isLongText =
                            col.key === 'notes' ||
                            col.key === 'requestedTools' ||
                            col.key === 'designation' ||
                            col.key === 'lessonTitle';

                          return (
                            <td
                              key={col.key}
                                className={cn(
                                  cellPadClass,
                                  'text-on-surface',
                                  col.numeric && 'tabular-nums font-semibold whitespace-nowrap',
                                  isLongText ? 'min-w-[140px] max-w-[220px]' : 'whitespace-nowrap'
                                )}
                              >
                                <span className={cn(formatted === '—' && 'text-on-surface/35')}>
                                  {formatted}
                                </span>
                              </td>
                            );
                          })}

                          <td
                            className={cn(
                              cellPadClass,
                              'sticky left-0 z-10 border-r border-outline/10 whitespace-nowrap text-center',
                              isSelected ? 'bg-surface-container-low' : 'bg-surface'
                            )}
                          >
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDuplicateEntry(entry)}
                              aria-label="نسخ القيد"
                              title="تكرار القيد"
                              className="p-1.5 rounded-lg text-on-surface/65 hover:text-primary hover:bg-primary/10 transition-colors"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEditModal(entry)}
                              aria-label="تعديل القيد"
                              title="تعديل"
                              className="p-1.5 rounded-lg text-on-surface/65 hover:text-primary hover:bg-primary/10 transition-colors"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteEntry(entry)}
                              aria-label="حذف القيد"
                              title="حذف"
                              className="p-1.5 rounded-lg text-on-surface/65 hover:text-error hover:bg-error/10 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Responsive Summary Totals Bar (never clipped by horizontal table scroll, visible on desktop & mobile) */}
            <div className="px-5 py-3 border-t border-outline/15 bg-surface-container-low/80 text-xs font-black text-on-surface flex flex-wrap items-center justify-between gap-3">
              <span>حصيلة النتائج المعروضة ({sortedEntries.length} قيد):</span>
              {activeCode === '25-2' ? (
                <div className="flex flex-wrap items-center gap-4 tabular-nums">
                  <span>مجموع المداخل: {filteredSummary.totalIn}</span>
                  <span>مجموع المخارج: {filteredSummary.totalOut}</span>
                  <span className="text-primary">
                    الرصيد الباقي الإجمالي: {filteredSummary.totalBalance}
                  </span>
                  {filteredSummary.totalValueNumeric > 0 ? (
                    <span>
                      القيمة: {filteredSummary.totalValueNumeric.toLocaleString('fr-DZ')} دج
                    </span>
                  ) : null}
                </div>
              ) : activeCode === '36-3' ? (
                <div className="flex flex-wrap items-center gap-4 tabular-nums">
                  <span>مؤشرة الاستلام: {filteredSummary.signedPickupCount}</span>
                  <span className="text-emerald-700 dark:text-emerald-300">
                    مؤشرة الإرجاع: {filteredSummary.signedReturnCount}
                  </span>
                  <span className="text-amber-700 dark:text-amber-300">
                    بانتظار الإرجاع: {filteredSummary.pendingReturnCount}
                  </span>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-4 tabular-nums">
                  <span>قيد الخدمة: {filteredSummary.activeCount}</span>
                  <span>مسجل الخروج: {filteredSummary.exitedCount}</span>
                  <span className="text-primary">
                    إجمالي القيم المقدرة:{' '}
                    {filteredSummary.totalValueNumeric.toLocaleString('fr-DZ')} دج
                  </span>
                </div>
              )}
            </div>

            {/* Pagination Footer */}
            {pagination.totalPages > 1 ? (
              <div className="px-5 py-3 border-t border-outline/10 bg-surface-container-low/40 flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="font-bold text-on-surface/70 tabular-nums">
                  الصفحة {pagination.currentPage} من {pagination.totalPages}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={pagination.currentPage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 rounded-lg border border-outline/20 bg-surface hover:bg-surface-container text-on-surface font-bold inline-flex items-center gap-1 disabled:opacity-40"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span>السابق</span>
                  </button>
                  <button
                    type="button"
                    disabled={pagination.currentPage >= pagination.totalPages}
                    onClick={() =>
                      setCurrentPage((p) => Math.min(pagination.totalPages, p + 1))
                    }
                    className="px-3 py-1.5 rounded-lg border border-outline/20 bg-surface hover:bg-surface-container text-on-surface font-bold inline-flex items-center gap-1 disabled:opacity-40"
                  >
                    <span>التالي</span>
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </section>

      {/* Add / Edit / Duplicate Entry Modal */}
      <OfficialRegisterEntryModal
        isOpen={isModalOpen}
        activeCode={activeCode}
        editingEntry={editingEntry}
        formState={formState}
        setFormState={setFormState}
        balanceLockedManual={balanceLockedManual}
        setBalanceLockedManual={setBalanceLockedManual}
        isSaving={isSaving}
        timeSlots={timeSlots}
        teachersList={teachersList}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSaveEntry}
      />

      {/* Official Ministerial Printing Form Configurator Modal */}
      <OfficialRegisterPrintModal
        isOpen={isPrintModalOpen}
        activeCode={activeCode}
        filteredEntries={sortedEntries}
        selectedEntries={selectedEntries}
        schoolMeta={schoolMeta}
        filterLabel={activeFilterLabel}
        onClose={() => setIsPrintModalOpen(false)}
      />
    </div>
  );
}
