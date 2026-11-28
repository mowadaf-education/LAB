import React, { useState, useEffect } from 'react';
import { useSchool } from '../context/SchoolContext';
import { 
  Printer, 
  Search, 
  Plus, 
  Database, 
  ArrowRight,
  FileText,
  QrCode,
  Trash2,
  Package,
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  Eye,
  Sliders,
  SlidersHorizontal,
  X,
  Check,
  RotateCcw,
  Layers,
  FileSpreadsheet,
  Calendar,
  Building,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Settings,
  Droplet,
  Stamp,
  Copy,
  Sparkles,
  Download,
  ArrowUpDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import * as XLSX from 'xlsx';
import { cn, formatSchoolWithCommune } from '../lib/utils';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../config/routes';
import logo from '/ministry-logo.png';
import { useTranslation } from 'react-i18next';
import { useSqlCollection } from '../hooks/useSqlCollection';
import { updateEquipment } from '../lib/api/equipment';
import { Equipment } from '../types/equipment';
import {
  printInventoryCards,
  PrintColorMode,
  InventoryCardTemplate,
  FinancialTableHeight,
  DuplexOrder,
  QrPayloadMode,
  PrintFontScale,
  calculatePrintMetrics,
  getItemCategoryBilingual,
} from '../services/inventoryCardPrintService';
import InventoryCardPrintModal from '../components/InventoryCardPrintModal';
import { usePrintSettings } from '../context/PrintSettingsContext';
import { 
  getDateNumeric, 
  getSerialNumeric, 
  normalizeArabicForSort, 
  getPriceNumeric 
} from '../hooks/useEquipmentLogic';

interface InventoryItem {
  id: string;
  serialNumber: string;
  name: string;
  foundationalInventory: string;
  decennialReview: string;
  totalQuantity: number;
  supplier: string;
  price?: string;
  location?: string;
  exitDate?: string;
  status: string;
  notes: string;
}

type SortField = keyof InventoryItem | 'index';
type SortDirection = 'asc' | 'desc' | null;
type PaperFormat = 'A4' | 'A5' | 'A4_DUAL';
type PrintSides = 'both' | 'front' | 'back';
type PrintScope = 'single' | 'all' | 'table';

export default function InventoryCardsRegistry() {
  const { t, i18n } = useTranslation();
  const { schoolId, schoolName, directorate, commune, academicYear, schoolLogo } = useSchool();
  const [headerLogoSrc, setHeaderLogoSrc] = useState<string>(() => (schoolLogo || '').trim() || logo);
  useEffect(() => {
    setHeaderLogoSrc((schoolLogo || '').trim() || logo);
  }, [schoolLogo]);
  const { openPrintSettingsModal, openPrintPreview } = usePrintSettings();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Printing and Formatting State
  const [printingItem, setPrintingItem] = useState<InventoryItem | null>(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [printModalMode, setPrintModalMode] = useState<'filled' | 'blank'>('filled');
  const [selectedPreviewIndex, setSelectedPreviewIndex] = useState(0);
  const [paperFormat, setPaperFormat] = useState<PaperFormat>('A5');
  const [printSides, setPrintSides] = useState<PrintSides>('both');
  const [printScope, setPrintScope] = useState<PrintScope>('all');
  const [previewCardSide, setPreviewCardSide] = useState<'front' | 'back'>('front');
  const [includeQrCode, setIncludeQrCode] = useState(true);
  const [includeSupervisorStamp, setIncludeSupervisorStamp] = useState(true);
  const [includeOfficialHeader, setIncludeOfficialHeader] = useState(true);
  const [colorMode, setColorMode] = useState<PrintColorMode>('color');
  const cardTemplate: InventoryCardTemplate = 'bilingual_didactic';
  const [lineStyle, setLineStyle] = useState<'dotted' | 'solid'>('dotted');
  const [didacticDefaults, setDidacticDefaults] = useState({
    fichier: '',
    section: '',
    affectation: '',
  });
  const [copies, setCopies] = useState(1);
  const [isPrintOptionsOpen, setIsPrintOptionsOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'functional' | 'maintenance' | 'broken' | 'incomplete'>('all');
  const [selectedSingleItemId, setSelectedSingleItemId] = useState<string>('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [tableDensity, setTableDensity] = useState<'compact' | 'comfortable'>('compact');
  const [financialTableHeight, setFinancialTableHeight] = useState<FinancialTableHeight>('compact');
  const [duplexOrder, setDuplexOrder] = useState<DuplexOrder>('interleaved');
  const [qrPayloadMode, setQrPayloadMode] = useState<QrPayloadMode>('short');
  const [includePageFooter, setIncludePageFooter] = useState<boolean>(false);
  const [printFontScale, setPrintFontScale] = useState<PrintFontScale>('normal');
  const [isBulkUpdating, setIsBulkUpdating] = useState<boolean>(false);
  const [isPrinting, setIsPrinting] = useState(false);

  // Sorting
  const [sortField, setSortField] = useState<SortField>('serialNumber');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const navigate = useNavigate();

  // Load equipment directly from the centralized equipment SQL database
  const { data: sqlEquipment, loading: sqlLoading } = useSqlCollection<Equipment>('equipment', '/api/db/equipment');

  useEffect(() => {
    const handleAfterPrint = () => {
      // Keep state intact or reset temporary printing item if needed
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, []);

  useEffect(() => {
    if (sqlEquipment) {
      setItems(prev => {
        if (prev.length === sqlEquipment.length && prev.length === 0) {
          return prev;
        }
        const equipmentItems = sqlEquipment
          .filter(data => data.type !== 'glassware')
          .map(data => ({
          id: data.id,
          serialNumber: data.serialNumber || '',
          name: data.smartNameAr || data.name || '',
          foundationalInventory: data.registrationDate || data.foundationalInventory || '',
          decennialReview: data.decennialReview || '',
          totalQuantity: data.totalQuantity || 1,
          supplier: data.source || data.supplier || '',
          price: data.price || '',
          location: data.location || '',
          exitDate: data.exitDate || '',
          status: data.status === 'functional' ? 'جيدة' : 
                  data.status === 'maintenance' ? 'تحتاج صيانة' : 
                  data.status === 'broken' ? 'عاطلة' : data.status || 'جيدة',
          notes: data.notes || ''
        }));
        return equipmentItems;
      });
      setLoading(sqlLoading);
    }
  }, [sqlEquipment, sqlLoading]);

  const handleUpdateItem = async (id: string, field: string, value: any) => {
    try {
      let finalValue = value;
      let finalField = field;

      // Map back status labels if needed
      if (field === 'status') {
        if (value === 'جيدة') finalValue = 'functional';
        else if (value === 'تحتاج صيانة' || value === 'في الإصلاح') finalValue = 'maintenance';
        else if (value === 'عاطلة' || value === 'مفقودة') finalValue = 'broken';
      }

      await updateEquipment(id, { [finalField]: finalValue });
      setItems(prev => prev.map(item => item.id === id ? { ...item, [field]: value } : item));
    } catch (error) {
      console.error('Failed to update equipment card:', error);
    }
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      // For quantity, dates, and price: default to 'desc' on first click ("من الأكبر إلى الأصغر" / "الأحدث أولاً")
      if (field === 'totalQuantity' || field === 'foundationalInventory' || field === 'decennialReview' || field === 'price' || field === 'exitDate') {
        setSortDirection('desc');
      } else {
        setSortDirection('asc');
      }
    }
  };

  const sortedItems = React.useMemo(() => {
    return [...items].sort((a, b) => {
      if (!sortDirection) return 0;

      // 1. Natural index / serialNumber sorting (1, 2, 3... 10, 11)
      if (sortField === 'index' || sortField === 'serialNumber') {
        const aSerial = getSerialNumeric(a.serialNumber);
        const bSerial = getSerialNumeric(b.serialNumber);
        if (aSerial !== bSerial) {
          return sortDirection === 'asc' ? aSerial - bSerial : bSerial - aSerial;
        }
        return sortDirection === 'asc'
          ? (a.serialNumber || '').localeCompare(b.serialNumber || '', undefined, { numeric: true })
          : (b.serialNumber || '').localeCompare(a.serialNumber || '', undefined, { numeric: true });
      }

      // 2. Quantity (from largest to smallest or vice versa)
      if (sortField === 'totalQuantity') {
        const aQty = Number(a.totalQuantity) || 0;
        const bQty = Number(b.totalQuantity) || 0;
        return sortDirection === 'desc' ? bQty - aQty : aQty - bQty;
      }

      // 3. Dates (foundationalInventory, decennialReview, exitDate)
      if (sortField === 'foundationalInventory' || sortField === 'decennialReview' || sortField === 'exitDate') {
        const aDate = getDateNumeric(a[sortField as keyof InventoryItem]);
        const bDate = getDateNumeric(b[sortField as keyof InventoryItem]);
        if (aDate < 0 && bDate < 0) return 0;
        if (aDate < 0) return 1;
        if (bDate < 0) return -1;
        return sortDirection === 'desc' ? bDate - aDate : aDate - bDate;
      }

      // 4. Price (numeric extraction from largest to smallest)
      if (sortField === 'price') {
        const aPrice = getPriceNumeric(a.price);
        const bPrice = getPriceNumeric(b.price);
        if (aPrice < 0 && bPrice < 0) return 0;
        if (aPrice < 0) return 1;
        if (bPrice < 0) return -1;
        return sortDirection === 'desc' ? bPrice - aPrice : aPrice - bPrice;
      }

      // 5. Name (normalized Arabic sorting)
      if (sortField === 'name') {
        const aName = normalizeArabicForSort(a.name);
        const bName = normalizeArabicForSort(b.name);
        const comp = aName.localeCompare(bName, 'ar', { numeric: true, sensitivity: 'base' });
        return sortDirection === 'asc' ? comp : -comp;
      }

      // 6. Generic string comparison (supplier, status, location, notes)
      const aVal = String(a[sortField as keyof InventoryItem] || '').trim();
      const bVal = String(b[sortField as keyof InventoryItem] || '').trim();
      if (!aVal && !bVal) return 0;
      if (!aVal) return 1;
      if (!bVal) return -1;
      const comp = aVal.localeCompare(bVal, 'ar', { numeric: true, sensitivity: 'base' });
      return sortDirection === 'asc' ? comp : -comp;
    });
  }, [items, sortDirection, sortField]);

  const filteredItems = React.useMemo(() => {
    return sortedItems.filter(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.supplier && item.supplier.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.location && item.location.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.notes && item.notes.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [sortedItems, searchTerm]);

  const isItemIncomplete = React.useCallback((item: InventoryItem) => {
    return (
      !item.foundationalInventory?.trim() ||
      !item.decennialReview?.trim() ||
      !item.supplier?.trim() ||
      !item.location?.trim()
    );
  }, []);

  const stats = React.useMemo(() => ({
    total: items.length,
    good: items.filter(i => i.status === 'جيدة' || i.status === 'functional').length,
    maintenance: items.filter(i => i.status === 'تحتاج صيانة' || i.status === 'maintenance' || i.status === 'في الإصلاح').length,
    broken: items.filter(i => i.status === 'عاطلة' || i.status === 'broken' || i.status === 'مفقودة').length,
    incomplete: items.filter(isItemIncomplete).length,
    totalUnits: items.reduce((acc, it) => acc + (Number(it.totalQuantity) || 0), 0),
    totalValue: items.reduce((acc, it) => {
      const p = getPriceNumeric(it.price);
      return p > 0 ? acc + p * (Number(it.totalQuantity) || 0) : acc;
    }, 0),
  }), [items, isItemIncomplete]);

  // Filtered items based on search and optional status/readiness filter
  const printableItems = React.useMemo(() => {
    let result = filteredItems;
    if (statusFilter === 'functional') {
      result = result.filter(i => i.status === 'جيدة' || i.status === 'functional');
    } else if (statusFilter === 'maintenance') {
      result = result.filter(i => i.status === 'تحتاج صيانة' || i.status === 'maintenance' || i.status === 'في الإصلاح');
    } else if (statusFilter === 'broken') {
      result = result.filter(i => i.status === 'عاطلة' || i.status === 'broken' || i.status === 'مفقودة');
    } else if (statusFilter === 'incomplete') {
      result = result.filter(isItemIncomplete);
    }
    return result;
  }, [filteredItems, statusFilter, isItemIncomplete]);

  const effectivePrintableItems = React.useMemo(() => {
    if (selectedIds.size === 0) return printableItems;
    const selected = printableItems.filter(i => selectedIds.has(i.id));
    return selected.length > 0 ? selected : printableItems;
  }, [printableItems, selectedIds]);

  const printMetrics = React.useMemo(() => calculatePrintMetrics({
    itemCount: effectivePrintableItems.length,
    paperFormat,
    printSides,
    printScope,
    copies,
    isBlank: printModalMode === 'blank',
  }), [effectivePrintableItems.length, paperFormat, printSides, printScope, copies, printModalMode]);

  const toggleSelectId = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAllVisible = () => {
    const visibleIds = printableItems.map(i => i.id);
    const allSelected = visibleIds.length > 0 && visibleIds.every(id => selectedIds.has(id));
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(visibleIds));
    }
  };

  const applySmartSelection = (mode: 'functional' | 'attention' | 'incomplete' | 'clear') => {
    if (mode === 'clear') {
      setSelectedIds(new Set());
      return;
    }
    const matched = printableItems.filter(it => {
      if (mode === 'functional') return it.status === 'جيدة' || it.status === 'functional';
      if (mode === 'attention') return it.status !== 'جيدة' && it.status !== 'functional';
      return isItemIncomplete(it);
    });
    setSelectedIds(new Set(matched.map(m => m.id)));
  };

  const applySmartPreset = (preset: 'official_a5' | 'eco_dual' | 'front_audit' | 'blank_batch') => {
    if (preset === 'official_a5') {
      setPrintModalMode('filled');
      setPaperFormat('A5');
      setPrintSides('both');
      setColorMode('color');
      setFinancialTableHeight('compact');
      setIncludeOfficialHeader(true);
      setIncludeQrCode(true);
      setCopies(1);
    } else if (preset === 'eco_dual') {
      setPrintModalMode('filled');
      setPaperFormat('A4_DUAL');
      setPrintSides('both');
      setColorMode('grayscale');
      setFinancialTableHeight('compact');
      setDuplexOrder('front_then_back');
    } else if (preset === 'front_audit') {
      setPrintModalMode('filled');
      setPaperFormat('A4');
      setPrintSides('front');
      setColorMode('color');
      setIncludeQrCode(true);
      setQrPayloadMode('full');
      setIncludePageFooter(true);
    } else if (preset === 'blank_batch') {
      setPrintModalMode('blank');
      setPrintScope('single');
      setPaperFormat('A5');
      setPrintSides('both');
      setLineStyle('dotted');
      setFinancialTableHeight('compact');
      setCopies(10);
    }
  };

  const handleBulkAssignDecennialReview = async () => {
    const targetYear = academicYear || '2026/2027';
    const targets = selectedIds.size > 0
      ? effectivePrintableItems
      : printableItems.filter(i => !i.decennialReview?.trim());
    if (targets.length === 0) return;
    setIsBulkUpdating(true);
    try {
      await Promise.all(targets.map(it => updateEquipment(it.id, { decennialReview: targetYear })));
      const targetIds = new Set(targets.map(t => t.id));
      setItems(prev => prev.map(it => targetIds.has(it.id) ? { ...it, decennialReview: targetYear } : it));
    } catch (err) {
      console.error('Bulk decennial review update failed:', err);
    } finally {
      setIsBulkUpdating(false);
    }
  };

  // Open the formatter & preview modal for a specific item
  const openPreviewForCard = (item: InventoryItem) => {
    const idx = effectivePrintableItems.findIndex(i => i.id === item.id);
    setSelectedPreviewIndex(idx >= 0 ? idx : 0);
    setSelectedSingleItemId(item.id);
    setPrintingItem(item);
    setPrintScope('single');
    setPrintModalMode('filled');
    setIsPreviewModalOpen(true);
  };

  // Open modal for batch cards
  const openBatchPreview = () => {
    setPrintingItem(null);
    setPrintScope('all');
    setPrintModalMode('filled');
    setSelectedPreviewIndex(0);
    setIsPreviewModalOpen(true);
  };

  // Open modal for blank card template (manual fill)
  const openBlankPreview = () => {
    setPrintingItem(null);
    setPrintScope('single');
    setPrintModalMode('blank');
    setSelectedPreviewIndex(0);
    setIsPreviewModalOpen(true);
  };

  // Open modal specifically for the Bilingual Didactic Material Inventory Card (عربي / فرنسي)
  const openDidacticCardPreview = () => {
    setPrintingItem(null);
    setPrintScope('single');
    setPrintModalMode(printableItems.length > 0 ? 'filled' : 'blank');
    setSelectedPreviewIndex(0);
    setIsPreviewModalOpen(true);
  };

  // Open modal for table
  const openTablePreview = () => {
    setPrintingItem(null);
    setPrintScope('table');
    setPrintModalMode('filled');
    setSelectedPreviewIndex(0);
    setIsPreviewModalOpen(true);
  };

  // Open unified Algerian official print preview modal
  const handleOpenUnifiedPreview = () => {
    openPrintPreview({
      title: 'سجل بطاقات الجرد العام للوسائل والتجهيزات التعليمية',
      subtitle: `${directorate} • ${formatSchoolWithCommune(schoolName, commune)} • السنة الدراسية: ${academicYear || '2026/2027'}`,
      type: 'table',
      headers: [
        '#',
        'رقم الجرد العام',
        'تعيين الشيء / التجهيز',
        'الجرد التأسيسي',
        'المراجعة العشرية',
        'الكمية',
        'المصدر / الممون',
        'الموقع والمقر',
        'الحالة الوظيفية',
        'ملاحظات'
      ],
      rows: printableItems.map((item, idx) => [
        idx + 1,
        item.serialNumber,
        item.name,
        item.foundationalInventory || '—',
        item.decennialReview || '—',
        item.totalQuantity,
        item.supplier || '—',
        item.location || 'مخبر الوسائل',
        item.status,
        item.notes || '—'
      ]),
      suggestedOrientation: 'landscape'
    });
  };

  // Export to Excel
  const handleExportExcel = () => {
    try {
      const dataToExport = effectivePrintableItems.map((item, idx) => ({
        'الرقم': idx + 1,
        'رقم الجرد العام': item.serialNumber,
        'تعيين الشيء': item.name,
        'الجرد التأسيسي': item.foundationalInventory || '—',
        'المراجعة العشرية': item.decennialReview || '—',
        'الكمية': item.totalQuantity,
        'المصدر / الممون': item.supplier || '—',
        'مكان الحفظ والموقع': item.location || '—',
        'الحالة الوظيفية': item.status,
        'ملاحظات': item.notes || '—'
      }));

      const ws = XLSX.utils.json_to_sheet(dataToExport);
      ws['!cols'] = [
        { wch: 8 }, { wch: 16 }, { wch: 32 }, { wch: 16 }, 
        { wch: 16 }, { wch: 10 }, { wch: 26 }, { wch: 22 }, 
        { wch: 16 }, { wch: 28 }
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'سجل بطاقات الجرد');
      XLSX.writeFile(wb, `سجل_بطاقات_الجرد_${schoolName || 'المؤسسة'}_${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch (e) {
      console.error('Excel export error:', e);
    }
  };

  // Direct print trigger with specific scope
  const triggerPrint = async (scope: PrintScope = printScope, item?: InventoryItem) => {
    setPrintScope(scope);
    if (item) {
      setPrintingItem(item);
    } else if (scope === 'single' && selectedSingleItemId) {
      const found = effectivePrintableItems.find(i => i.id === selectedSingleItemId);
      if (found) setPrintingItem(found);
    } else if (scope === 'single' && effectivePrintableItems[selectedPreviewIndex]) {
      setPrintingItem(effectivePrintableItems[selectedPreviewIndex]);
    } else {
      setPrintingItem(null);
    }

    setIsPrinting(true);
    try {
      const applyDidacticDefaults = (it: InventoryItem) => ({
        ...it,
        fichier: didacticDefaults.fichier.trim() || undefined,
        section: didacticDefaults.section.trim() || undefined,
        affectation: didacticDefaults.affectation.trim() || undefined,
      });

      let targetItems: InventoryItem[] = [];
      if (printModalMode === 'blank') {
        targetItems = [{
          id: 'blank',
          serialNumber: '',
          name: '',
          foundationalInventory: '',
          decennialReview: '',
          totalQuantity: 0,
          supplier: '',
          price: '',
          location: '',
          status: '',
          notes: '',
          ...(didacticDefaults.fichier.trim() ? { fichier: didacticDefaults.fichier.trim() } : {}),
          ...(didacticDefaults.section.trim() ? { section: didacticDefaults.section.trim() } : {}),
          ...(didacticDefaults.affectation.trim() ? { affectation: didacticDefaults.affectation.trim() } : {}),
        }];
      } else if (scope === 'table' || scope === 'all') {
        targetItems = effectivePrintableItems.map(applyDidacticDefaults);
      } else {
        const found = selectedSingleItemId ? effectivePrintableItems.find(i => i.id === selectedSingleItemId) : null;
        const single = item || found || (effectivePrintableItems[selectedPreviewIndex] ? effectivePrintableItems[selectedPreviewIndex] : printingItem || effectivePrintableItems[0]);
        targetItems = single ? [applyDidacticDefaults(single)] : [];
      }

      await printInventoryCards({
        items: targetItems,
        paperFormat,
        printSides,
        printScope: printModalMode === 'blank' ? 'single' : scope,
        cardTemplate,
        directorate,
        schoolName,
        commune,
        academicYear,
        includeOfficialHeader,
        includeQrCode,
        includeSupervisorStamp,
        colorMode,
        isEconomical: colorMode === 'grayscale',
        copies,
        lineStyle,
        financialTableHeight,
        duplexOrder,
        qrPayloadMode,
        includePageFooter,
        printFontScale,
      });
    } catch (err) {
      console.warn('Iframe print error, falling back to window.print():', err);
      setTimeout(() => {
        window.print();
      }, 100);
    } finally {
      setIsPrinting(false);
    }
  };

  const currentPreviewItem = filteredItems[selectedPreviewIndex] || filteredItems[0] || printingItem;

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ChevronsUpDown size={14} className="opacity-30 group-hover:opacity-100 transition-opacity" />;
    return sortDirection === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Items to print based on scope
  const itemsToPrint = printScope === 'single' 
    ? (printingItem ? [printingItem] : (currentPreviewItem ? [currentPreviewItem] : []))
    : filteredItems;

  return (
    <>
      {/* =========================================================================
          PRINT STYLES & LAYOUT (PRINT ONLY)
          ========================================================================= */}
      <div className="hidden print:block font-sans rtl" dir="rtl">
        <style>
          {`
            @media print {
              @page {
                ${paperFormat === 'A5' 
                  ? 'size: A5 portrait; margin: 4mm;' 
                  : printScope === 'table' 
                    ? 'size: A4 landscape; margin: 8mm;' 
                    : 'size: A4 portrait; margin: 6mm;'
                }
              }

              *, *::before, *::after {
                box-sizing: border-box !important;
                overflow: visible !important;
                scrollbar-width: none !important;
              }

              html, body {
                background: white !important;
                color: #000 !important;
                margin: 0 !important;
                padding: 0 !important;
                overflow: visible !important;
                scrollbar-width: none !important;
                -ms-overflow-style: none !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
                font-family: 'Cairo', 'Amiri', system-ui, -apple-system, sans-serif !important;
              }

              ::-webkit-scrollbar {
                display: none !important;
                width: 0 !important;
                height: 0 !important;
              }

              .no-print, .no-print * {
                display: none !important;
              }

              /* A4 Full Card Styling */
              .pcard-a4 {
                background: white;
                border: 2px solid #000;
                padding: 5.5mm 6.5mm;
                width: 100%;
                box-sizing: border-box;
                min-height: 276mm;
                max-height: 280mm;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                overflow: visible !important;
                margin: 0 auto;
                page-break-after: always;
                break-after: page;
                page-break-inside: avoid;
                break-inside: avoid;
              }

              /* A5 Official Standard Card */
              .pcard-a5 {
                background: white;
                border: 1.5px solid #000;
                padding: 3.5mm 4.5mm;
                width: 100%;
                box-sizing: border-box;
                min-height: 198mm;
                max-height: 200mm;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                overflow: visible !important;
                margin: 0 auto;
                page-break-after: always;
                break-after: page;
                page-break-inside: avoid;
                break-inside: avoid;
              }

              /* A4 Dual Cards (2 cards on A4 with cut line) */
              .pcard-dual-wrapper {
                height: 280mm;
                max-height: 282mm;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                page-break-after: always;
                break-after: page;
                page-break-inside: avoid;
                break-inside: avoid;
                box-sizing: border-box;
                overflow: visible !important;
              }

              .pcard-dual {
                background: white;
                border: 1.5px solid #000;
                padding: 3mm 4mm;
                width: 100%;
                box-sizing: border-box;
                height: 135mm;
                max-height: 136mm;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                overflow: visible !important;
              }

              .dual-cut-line {
                text-align: center;
                font-size: 8pt;
                color: #555;
                border-top: 1px dashed #777;
                margin: 2mm 0;
                padding-top: 1mm;
              }

              .pcard:last-child, .pcard-a4:last-child, .pcard-a5:last-child, .pcard-dual-wrapper:last-child {
                page-break-after: avoid !important;
                break-after: avoid !important;
              }

              /* Common Official Card Components */
              .official-table {
                width: 100%;
                border-collapse: collapse;
                border: 1.5px solid #000;
                table-layout: fixed;
              }

              .official-table th {
                background: #f1f3f0 !important;
                color: #000 !important;
                border: 1px solid #000;
                font-weight: 800;
                text-align: center;
                padding: 2px 4px;
              }

              .official-table td {
                border: 1px solid #000;
                padding: 2px 4px;
                text-align: center;
              }

              .underlined-field {
                border-bottom: 1px dotted #444;
                display: inline-block;
                padding: 0 4px;
                font-weight: 700;
              }
            }
          `}
        </style>

        {/* -----------------------------------------------------------
            SCENARIO 1: FULL REGISTRY SUMMARY TABLE (A4 Landscape)
            ----------------------------------------------------------- */}
        {printScope === 'table' ? (
          <div className="w-full text-black">
            {/* Algerian Official Header */}
            <div className="border-b-2 border-black pb-3 mb-4">
              <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 text-xs font-bold leading-tight">
                <div className="text-right">
                  {directorate}<br />
                  {formatSchoolWithCommune(schoolName, commune)}<br />
                  مخبر العلوم الفيزيائية والعلوم الطبيعية
                </div>
                <div className="text-center">
                  <div className="text-sm font-black whitespace-nowrap">الجمهورية الجزائرية الديمقراطية الشعبية</div>
                  <div className="text-xs font-bold">وزارة التربية الوطنية</div>
                  <div className="text-base font-black mt-1 underline decoration-double">سجل بطاقات الجرد العام للوسائل التعليمية</div>
                </div>
                <div className="text-left text-xs font-bold">
                  السنة الدراسية: {academicYear || '2026/2027'}<br />
                  تاريخ الطباعة: {new Date().toLocaleDateString('ar-DZ')}<br />
                  عدد التجهيزات: {filteredItems.length}
                </div>
              </div>
            </div>

            {/* Registry Table */}
            <table className="w-full border-collapse border-2 border-black text-[9pt]">
              <thead>
                <tr className="bg-gray-100 font-bold border-b-2 border-black">
                  <th className="border border-black p-1 text-center w-8">رقم</th>
                  <th className="border border-black p-1 text-center w-24">رقم الجرد</th>
                  <th className="border border-black p-1 text-right">تعيين الجهاز / المادة</th>
                  <th className="border border-black p-1 text-center w-24">الجرد التأسيسي</th>
                  <th className="border border-black p-1 text-center w-24">المراجعة العشرية</th>
                  <th className="border border-black p-1 text-center w-12">الكمية</th>
                  <th className="border border-black p-1 text-center w-28">الممون / المصدر</th>
                  <th className="border border-black p-1 text-center w-20">الحالة</th>
                  <th className="border border-black p-1 text-right w-40">ملاحظات</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item, idx) => (
                  <tr key={item.id} className="border-b border-black">
                    <td className="border border-black p-1 text-center font-bold">{idx + 1}</td>
                    <td className="border border-black p-1 text-center font-black">{item.serialNumber}</td>
                    <td className="border border-black p-1 text-right font-bold">{item.name}</td>
                    <td className="border border-black p-1 text-center">{item.foundationalInventory || '—'}</td>
                    <td className="border border-black p-1 text-center">{item.decennialReview || '—'}</td>
                    <td className="border border-black p-1 text-center font-bold">{item.totalQuantity}</td>
                    <td className="border border-black p-1 text-center">{item.supplier || '—'}</td>
                    <td className="border border-black p-1 text-center font-semibold">{item.status}</td>
                    <td className="border border-black p-1 text-right text-[8pt]">{item.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Official Signatures Footer */}
            <div className="grid grid-cols-3 gap-6 text-center text-xs font-bold mt-8 pt-4 border-t-2 border-black">
              <div>
                <p className="mb-14">المقتصد / مسير المصالح الاقتصادية</p>
                <div className="w-36 border-b border-black mx-auto"></div>
              </div>
              <div>
                <p className="mb-14">مسؤول المخبر الرئيسي</p>
                <div className="w-36 border-b border-black mx-auto"></div>
              </div>
              <div>
                <p className="mb-14">مدير المؤسسة :</p>
                <div className="w-36 border-b border-black mx-auto"></div>
              </div>
            </div>
          </div>
        ) : (
          /* -----------------------------------------------------------
             SCENARIO 2: BILINGUAL DIDACTIC INVENTORY CARDS (A4, A5)
             ----------------------------------------------------------- */
          <div>
            {itemsToPrint.map((item) => {
              const isBlankFallback = printModalMode === 'blank' || (!item.name?.trim() && !item.serialNumber?.trim());
              const fichierVal = didacticDefaults.fichier.trim() || (isBlankFallback ? '' : getItemCategoryBilingual(item.name));
              const sectionVal = didacticDefaults.section.trim() || (isBlankFallback ? '' : 'مخبر العلوم / Labo Sciences');
              const affectationVal = didacticDefaults.affectation.trim() || item.location || '';
              const unitPriceNum = item.price ? Number(String(item.price).replace(/[^\d.]/g, '')) : NaN;
              const amountVal =
                !isBlankFallback && !Number.isNaN(unitPriceNum) && unitPriceNum > 0 && item.totalQuantity > 0
                  ? `${Math.round(unitPriceNum * item.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} دج`
                  : '—';
              const lineBorderStyle = lineStyle === 'solid' ? 'border-solid' : 'border-dotted';

              return (
                <React.Fragment key={item.id}>
                  {/* --- RECTO (الوجه الأمامي) --- */}
                  {(printSides === 'both' || printSides === 'front') && (
                    <div className={paperFormat === 'A5' ? 'pcard-a5' : 'pcard-a4'}>
                      <div className="flex flex-col h-full justify-between gap-1.5">
                        {includeOfficialHeader && (
                          <div className="border-b-2 border-[#2b3d22] pb-1 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 text-[6.8pt] font-bold">
                            <div className="text-right truncate">{formatSchoolWithCommune(schoolName, commune)}</div>
                            <div className="text-left truncate">مخبر العلوم الفيزيائية والعلوم الطبيعية</div>
                          </div>
                        )}

                        <div className="border border-black bg-[#f4f6f2] px-2.5 py-1 flex items-center justify-between">
                          <div className="text-[9.5pt] font-black">بطاقة جرد الوسائل التعليمية</div>
                          <div className="text-[7.5pt] font-extrabold" dir="ltr">FICHE D'INVENTAIRE</div>
                        </div>

                        <div className="border border-black px-2.5 py-2 text-[7.5pt] font-bold bg-white space-y-1.5">
                          <div className="flex items-baseline gap-2">
                            <span className="whitespace-nowrap font-extrabold">الجرد التأسيسي لسنة / Inventaire Constitutif de :</span>
                            <span className={`flex-1 border-b ${lineBorderStyle} border-gray-600 text-center font-mono font-black`}>
                              {isBlankFallback ? '' : (item.foundationalInventory || '')}
                            </span>
                          </div>
                          <div className="flex items-baseline gap-2">
                            <span className="whitespace-nowrap font-extrabold">المراجعة العشرية لسنة / Réception Décennale :</span>
                            <span className={`flex-1 border-b ${lineBorderStyle} border-gray-600 text-center font-mono font-black`}>
                              {isBlankFallback ? '' : (item.decennialReview || '')}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-4 border border-black text-center divide-x divide-x-reverse divide-black">
                          <div className="flex flex-col">
                            <div className="bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold">
                              الفهرس<span className="block text-[5.5pt] text-gray-700" dir="ltr">Fichier</span>
                            </div>
                            <div className="min-h-[38px] flex items-center justify-center p-1 text-[7pt] font-black">
                              {fichierVal || '............'}
                            </div>
                          </div>
                          <div className="flex flex-col">
                            <div className="bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold">
                              الفرع<span className="block text-[5.5pt] text-gray-700" dir="ltr">Section</span>
                            </div>
                            <div className="min-h-[38px] flex items-center justify-center p-1 text-[7pt] font-black">
                              {sectionVal || '............'}
                            </div>
                          </div>
                          <div className="flex flex-col">
                            <div className="bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold">
                              رقم الجرد<span className="block text-[5.5pt] text-gray-700" dir="ltr">N° d'inventaire</span>
                            </div>
                            <div className="min-h-[38px] flex items-center justify-center p-1 text-[9pt] font-black font-mono">
                              {isBlankFallback ? '............' : item.serialNumber}
                            </div>
                          </div>
                          <div className="flex flex-col">
                            <div className="bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold">
                              ختم المؤسسة<span className="block text-[5.5pt] text-gray-700" dir="ltr">Cachet de l'établissement</span>
                            </div>
                            <div className="min-h-[38px] flex items-center justify-center p-1">
                              {includeQrCode && !isBlankFallback ? (
                                <QRCodeSVG value={`DZ-EDU-DIDACTIC:${item.serialNumber}:${item.name}`} size={28} />
                              ) : (
                                <span className="text-[6pt] text-gray-500">الختم الرسمي / Cachet</span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="border border-black bg-white flex-1 flex flex-col">
                          <div className="bg-[#eef1ec] border-b border-black px-2 py-0.5 flex items-center justify-between text-[7pt] font-black">
                            <span>التعيين / DÉSIGNATION</span>
                            <span className="text-[5.8pt] font-bold text-gray-700">(أحرف طباعية كبيرة / Lettres Capitales d'Imprimerie)</span>
                          </div>
                          <div className="p-2 flex-1 flex items-center font-black text-[9.5pt]">
                            {isBlankFallback ? <div className={`w-full border-b ${lineBorderStyle} border-gray-600 h-4`} /> : item.name}
                          </div>
                        </div>

                        <div className="border border-black bg-white flex-1 flex flex-col">
                          <div className="bg-[#eef1ec] border-b border-black px-2 py-0.5 flex items-center justify-between text-[7pt] font-black">
                            <span>الخصائص / CARACTÉRISTIQUES</span>
                            <span className="text-[5.8pt] font-bold text-gray-700">Spécifications techniques</span>
                          </div>
                          <div className="p-2 flex-1 flex items-center text-[7.5pt] font-semibold">
                            {isBlankFallback ? <div className={`w-full border-b ${lineBorderStyle} border-gray-600 h-4`} /> : (item.notes || '')}
                          </div>
                        </div>

                        <table className="w-full border-collapse border border-black text-[6.8pt] text-center table-fixed">
                          <thead>
                            <tr className="bg-[#eef1ec] font-extrabold border-b border-black">
                              <th className="border border-black p-1 w-[15%]">تاريخ الدخول<span className="block text-[5.5pt]" dir="ltr">Date d'entrée</span></th>
                              <th className="border border-black p-1 w-[9%]">الكمية<span className="block text-[5.5pt]" dir="ltr">Qté</span></th>
                              <th className="border border-black p-1 w-[15%]">سعر الوحدة<span className="block text-[5.5pt]" dir="ltr">P.U.</span></th>
                              <th className="border border-black p-1 w-[16%]">المبلغ<span className="block text-[5.5pt]" dir="ltr">Montant</span></th>
                              <th className="border border-black p-1 w-[23%]">الممون<span className="block text-[5.5pt]" dir="ltr">Fournisseur</span></th>
                              <th className="border border-black p-1 w-[22%]">التخصيص<span className="block text-[5.5pt]" dir="ltr">Affectation</span></th>
                            </tr>
                          </thead>
                          <tbody>
                            {!isBlankFallback && (
                              <tr className="border-b border-black font-bold tabular-nums h-6">
                                <td className="border border-black p-1">{item.foundationalInventory || '—'}</td>
                                <td className="border border-black p-1 font-black">{item.totalQuantity}</td>
                                <td className="border border-black p-1" dir="ltr">
                                  {(() => {
                                    const rawP = String(item.price || '').trim();
                                    const cleanP = rawP ? (rawP.includes('دج') ? rawP.replace(/دج/g, '').trim() : rawP) : '';
                                    return cleanP ? `${cleanP} دج` : '—';
                                  })()}
                                </td>
                                <td className="border border-black p-1 font-black" dir="ltr">
                                  {(() => {
                                    const rawP = String(item.price || '').trim();
                                    const cleanP = rawP ? (rawP.includes('دج') ? rawP.replace(/دج/g, '').trim() : rawP) : '';
                                    const n = cleanP ? Number(cleanP.replace(/[^\d.]/g, '')) : NaN;
                                    return !Number.isNaN(n) && n > 0 && item.totalQuantity > 0
                                      ? `${Math.round(n * item.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} دج`
                                      : '—';
                                  })()}
                                </td>
                                <td className="border border-black p-1">{item.supplier || '—'}</td>
                                <td className="border border-black p-1">{affectationVal || 'مخبر الوسائل التعليمية'}</td>
                              </tr>
                            )}
                            {[...Array(isBlankFallback ? 5 : 4)].map((_, rIdx) => (
                              <tr key={rIdx} className="border-b border-black h-6">
                                <td className="border border-black" /><td className="border border-black" /><td className="border border-black" /><td className="border border-black" /><td className="border border-black" /><td className="border border-black" />
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* --- VERSO (الظهر الخلفي) --- */}
                  {(printSides === 'both' || printSides === 'back') && (
                    <div className={paperFormat === 'A5' ? 'pcard-a5' : 'pcard-a4'}>
                      <div className="flex flex-col h-full justify-between gap-1.5">
                        <div className="border border-black bg-[#f4f6f2] px-2.5 py-1 flex items-center justify-between">
                          <div className="text-[9.5pt] font-black">
                            بطاقة جرد الوسائل التعليمية {!isBlankFallback && `(${item.serialNumber})`}
                          </div>
                          <div className="text-[7.5pt] font-extrabold" dir="ltr">FICHE D'INVENTAIRE</div>
                        </div>

                        <div className="flex-1 flex flex-col">
                          <div className="bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex justify-between text-[7pt] font-black">
                            <span>أ. التكفل المستمر</span>
                            <span dir="ltr">Prise en charge continue</span>
                          </div>
                          <table className="w-full flex-1 border-collapse border border-black text-[6.8pt] text-center table-fixed">
                            <thead>
                              <tr className="bg-[#eef1ec] font-extrabold border-b border-black">
                                <th className="border border-black p-1 w-[22%]">التاريخ / Date</th>
                                <th className="border border-black p-1 w-[50%]">اسم الموظف المسؤول / Nom de l'agent responsable</th>
                                <th className="border border-black p-1 w-[28%]">الإمضاء / Signature</th>
                              </tr>
                            </thead>
                            <tbody>
                              {[...Array(paperFormat === 'A4' ? 8 : 6)].map((_, i) => (
                                <tr key={i} className="border-b border-black">
                                  <td className="border border-black" /><td className="border border-black" /><td className="border border-black" />
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        <div className="flex-1 flex flex-col">
                          <div className="bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex justify-between text-[7pt] font-black">
                            <span>ب. تغيير التعيين</span>
                            <span dir="ltr">Changement d'affectation</span>
                          </div>
                          <table className="w-full flex-1 border-collapse border border-black text-[6.5pt] text-center table-fixed">
                            <thead>
                              <tr className="bg-[#eef1ec] font-extrabold border-b border-black">
                                <th className="border border-black p-1 w-[15%]" rowSpan={2}>تاريخ القرار<span className="block text-[5pt]" dir="ltr">Date de décision</span></th>
                                <th className="border border-black p-1 w-[8%]" rowSpan={2}>الكمية<span className="block text-[5pt]" dir="ltr">Qté</span></th>
                                <th className="border border-black p-0.5 w-[32%]" colSpan={2}>الإمضاء / Signature</th>
                                <th className="border border-black p-1 w-[18%]" rowSpan={2}>رقم الجرد<span className="block text-[5pt]" dir="ltr">N° d'inventaire</span></th>
                                <th className="border border-black p-1 w-[27%]" rowSpan={2}>التعيين الجديد<span className="block text-[5pt]" dir="ltr">Nouvelle affectation</span></th>
                              </tr>
                              <tr className="bg-[#eef1ec] font-extrabold border-b border-black">
                                <th className="border border-black p-0.5 w-[16%]">المقتصد / Économe</th>
                                <th className="border border-black p-0.5 w-[16%]">العون / Agent</th>
                              </tr>
                            </thead>
                            <tbody>
                              {[...Array(paperFormat === 'A4' ? 6 : 5)].map((_, i) => (
                                <tr key={i} className="border-b border-black">
                                  <td className="border border-black" /><td className="border border-black" /><td className="border border-black" /><td className="border border-black" /><td className="border border-black" /><td className="border border-black" />
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        <div className="flex-1 flex flex-col">
                          <div className="bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex justify-between text-[7pt] font-black">
                            <span>ج. الإتلاف</span>
                            <span dir="ltr">Réforme / Mise au rebut</span>
                          </div>
                          <table className="w-full flex-1 border-collapse border border-black text-[6.5pt] text-center table-fixed">
                            <thead>
                              <tr className="bg-[#eef1ec] font-extrabold border-b border-black">
                                <th className="border border-black p-1 w-[15%]" rowSpan={2}>تاريخ القرار<span className="block text-[5pt]" dir="ltr">Date de décision</span></th>
                                <th className="border border-black p-1 w-[8%]" rowSpan={2}>الكمية<span className="block text-[5pt]" dir="ltr">Qté</span></th>
                                <th className="border border-black p-0.5 w-[32%]" colSpan={2}>الإمضاء / Signature</th>
                                <th className="border border-black p-1 w-[18%]" rowSpan={2}>رقم الجرد<span className="block text-[5pt]" dir="ltr">N° d'inventaire</span></th>
                                <th className="border border-black p-1 w-[27%]" rowSpan={2}>ملاحظة (التعيين)<span className="block text-[5pt]" dir="ltr">Observation</span></th>
                              </tr>
                              <tr className="bg-[#eef1ec] font-extrabold border-b border-black">
                                <th className="border border-black p-0.5 w-[16%]">المقتصد / Économe</th>
                                <th className="border border-black p-0.5 w-[16%]">العون / Agent</th>
                              </tr>
                            </thead>
                            <tbody>
                              {[...Array(paperFormat === 'A4' ? 6 : 5)].map((_, i) => (
                                <tr key={i} className="border-b border-black">
                                  <td className="border border-black" /><td className="border border-black" /><td className="border border-black" /><td className="border border-black" /><td className="border border-black" /><td className="border border-black" />
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        <div className="text-[6pt] text-gray-700 border-t border-black pt-1 text-center">
                          بطاقة جرد فردية مزدوجة اللغة (عربي / فرنسي) — Fiche d'inventaire bilingue du matériel didactique
                        </div>
                      </div>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}
      </div>

      {/* =========================================================================
          SCREEN UI (MAIN PAGE)
          ========================================================================= */}
      <div className="max-w-7xl mx-auto p-4 md:p-8 bg-surface shadow-2xl rounded-[40px] my-8 font-sans transition-all duration-500 no-print" dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
        {/* Official Algeria Header */}
        <header className="border-b-4 border-double border-primary/20 pb-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-6 text-sm font-bold text-on-surface/85">
            <div className="space-y-1 text-center md:text-start leading-relaxed">
              <p className="font-black text-on-surface">
                {directorate?.trim().startsWith('مديرية')
                  ? directorate.trim()
                  : `${t('inventory_cards.directorate_label', 'مديرية التربية لولاية:')} ${directorate || ''}`.trim()}
              </p>
              <p className="font-bold text-on-surface/80">{formatSchoolWithCommune(schoolName, commune)}</p>
              <p className="text-xs font-bold text-secondary">مخبر العلوم الفيزيائية والعلوم الطبيعية</p>
            </div>

            <div className="flex flex-col items-center justify-center text-center order-first md:order-none">
              <p className="text-lg sm:text-xl font-black text-primary tracking-tight whitespace-nowrap">
                الجمهورية الجزائرية الديمقراطية الشعبية
              </p>
              <p className="text-sm sm:text-base font-bold text-on-surface/90 mt-0.5">
                وزارة التربية الوطنية
              </p>
              <div className="mt-3 flex items-center justify-center">
                <img
                  src={headerLogoSrc}
                  alt="شعار المؤسسة"
                  referrerPolicy="no-referrer"
                  onError={() => setHeaderLogoSrc(logo)}
                  className="h-16 w-16 object-contain"
                />
              </div>
            </div>

            <div className="space-y-1 text-center md:text-end leading-relaxed">
              <p className="text-on-surface/80">
                {t('inventory_cards.academic_year', 'السنة الدراسية:')}{' '}
                <span className="font-black text-primary tabular-nums">{academicYear || '2026/2027'}</span>
              </p>
              <p className="text-xs text-secondary">
                إجمالي التجهيزات المسجلة:{' '}
                <span className="font-black text-primary tabular-nums">{items.length}</span>
              </p>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-primary/15 text-center">
            <h2 className="text-2xl sm:text-3xl font-black text-primary tracking-tight">
              {t('inventory_cards.registry_title', 'سجل بطاقات الجرد - مخبر الوسائل التعليمية')}
            </h2>
          </div>
        </header>

        {/* Regulatory Note: Glassware uses Stock Cards instead of Inventory Cards */}
        <div className="mb-6 no-print rounded-2xl border border-sky-200 dark:border-sky-800/50 bg-sky-50/70 dark:bg-sky-950/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs sm:text-sm font-bold text-sky-950 dark:text-sky-100">
            تنبيه تنظيمي: الزجاجيات المخبرية لا تخضع لبطاقات الجرد الدائم (تم استبعادها تلقائياً من هذا السجل)، ولديها بطاقات مخزون خاصة مثل المواد الكيميائية.
          </div>
          <button
            type="button"
            onClick={() => navigate(ROUTES.GLASSWARE_STORE)}
            className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-black hover:bg-primary/90 transition-colors cursor-pointer"
          >
            فتح مخزن الزجاجيات وبطاقات المخزون
          </button>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6 no-print">
          <div className="flex flex-wrap items-center gap-3">
            <button 
              onClick={() => navigate(ROUTES.EQUIPMENT)}
              className="group flex items-center gap-2 px-5 py-3.5 bg-primary text-white rounded-2xl font-black shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all text-sm cursor-pointer"
            >
              <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" />
              {t('inventory_cards.btn_add_equipment', 'إضافة تجهيز')}
            </button>

            {/* DEDICATED PRINT OPTIONS BUTTON (PROMINENT TOGGLE) */}
            <button 
              onClick={() => setIsPrintOptionsOpen(prev => !prev)}
              className={cn(
                "group flex items-center gap-2.5 px-5 py-3.5 rounded-2xl font-black shadow-lg transition-all text-sm cursor-pointer border-2",
                isPrintOptionsOpen 
                  ? "bg-amber-600 text-white border-amber-500 shadow-amber-600/30 scale-[1.02]" 
                  : "bg-surface-container-high hover:bg-surface-container-highest text-primary border-primary/20 hover:border-primary/40 shadow-sm"
              )}
              title="فتح وإغلاق لوحة خيارات وإعدادات الطباعة الرسمية"
            >
              <SlidersHorizontal size={18} className={cn("transition-transform duration-300", isPrintOptionsOpen && "rotate-90")} />
              <span>خيارات الطباعة</span>
              <span className={cn(
                "text-[10px] px-2 py-0.5 rounded-full font-bold",
                isPrintOptionsOpen ? "bg-white/25 text-white" : "bg-primary/10 text-primary"
              )}>
                {paperFormat} • {colorMode === 'color' ? 'ملون' : colorMode === 'grayscale' ? 'رمادي' : 'أبيض/أسود'}
              </span>
              <ChevronDown size={14} className={cn("transition-transform duration-300", isPrintOptionsOpen && "rotate-180")} />
            </button>

            {/* PREVIEW & FORMAT BUTTON */}
            <button 
              onClick={openBatchPreview}
              className="flex items-center gap-2 px-5 py-3.5 bg-amber-600 hover:bg-amber-700 text-white rounded-2xl font-black shadow-lg shadow-amber-600/25 hover:scale-[1.02] active:scale-[0.98] transition-all text-sm cursor-pointer"
              title="معاينة نموذج البطاقة وتنسيقها في نافذة مخصصة"
            >
              <Eye size={18} />
              <span>معاينة نموذج الطباعة</span>
            </button>

            {/* DIRECT PRINT CARDS BUTTON */}
            <button 
              onClick={() => triggerPrint(printScope)}
              disabled={isPrinting}
              className="flex items-center gap-2 px-5 py-3.5 bg-secondary hover:bg-secondary-dim text-white rounded-2xl font-black shadow-lg shadow-secondary/20 hover:scale-[1.02] active:scale-[0.98] transition-all text-sm cursor-pointer disabled:opacity-50"
              title="طباعة بطاقات الجرد مباشرة بالإعدادات المحددة"
            >
              {isPrinting ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Printer size={18} />
              )}
              <span>{t('inventory_cards.btn_print_cards', 'طباعة بطاقات الجرد')}</span>
            </button>

            {/* BLANK FORM TEMPLATE BUTTON */}
            <button 
              onClick={openBlankPreview}
              className="flex items-center gap-2 px-4 py-3.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 rounded-2xl font-black shadow-sm transition-all text-xs cursor-pointer whitespace-nowrap shrink-0"
              title="طباعة استمارة بطاقة جرد فارغة للملء اليدوي"
            >
              <Edit3 size={16} />
              <span>استمارة فارغة</span>
            </button>

            {/* BILINGUAL DIDACTIC INVENTORY CARD TEMPLATE BUTTON */}
            <button
              type="button"
              onClick={openDidacticCardPreview}
              className="flex items-center gap-2 px-4 py-3.5 bg-primary/10 hover:bg-primary/15 text-primary border border-primary/25 rounded-2xl font-black shadow-xs transition-all text-xs cursor-pointer whitespace-nowrap shrink-0"
              title="فتح نموذج بطاقة جرد الوسائل التعليمية المزدوج اللغة (عربي / فرنسي - Recto/Verso)"
            >
              <FileText size={16} />
              <span>بطاقة جرد الوسائل التعليمية (عربي/فرنسي)</span>
            </button>

            {/* PRINT REGISTRY TABLE BUTTON */}
            <button 
              onClick={handleOpenUnifiedPreview}
              className="flex items-center gap-2 px-4 py-3.5 bg-surface-container-high hover:bg-surface-container-highest text-on-surface rounded-2xl font-black shadow transition-all text-xs cursor-pointer"
              title="معاينة وطباعة السجل الإجمالي كجدول رسمي A4 أفقي"
            >
              <FileSpreadsheet size={16} />
              <span>السجل كجدول</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 flex-1 max-w-xl justify-end">
            {/* Quick Sort Dropdown (زر الفرز السريع) */}
            <div className="flex items-center gap-1.5 bg-surface-container-low px-3 py-2 rounded-2xl border border-primary/20 shadow-inner" title="فرز وتنسيق سجل بطاقات الجرد حسب رقم الجرد، التسمية، الجرد التأسيسي، أو الكمية">
              <ArrowUpDown size={16} className="text-primary shrink-0" />
              <select 
                className="bg-transparent border-none text-xs font-black text-primary focus:ring-0 cursor-pointer py-1"
                value={`${sortField}_${sortDirection}`}
                onChange={(e) => {
                  const val = e.target.value;
                  const [field, dir] = val.split('_') as [SortField, SortDirection];
                  setSortField(field);
                  setSortDirection(dir);
                }}
              >
                <option value="serialNumber_asc">الترتيب: رقم الجرد (تصاعدي 1 ← 99)</option>
                <option value="serialNumber_desc">الترتيب: رقم الجرد (تنازلي 99 ← 1)</option>
                <option value="name_asc">الترتيب: التسمية (أبجدياً أ ← ي)</option>
                <option value="name_desc">الترتيب: التسمية (أبجدياً ي ← أ)</option>
                <option value="foundationalInventory_desc">الترتيب: الجرد التأسيسي (الأحدث أولاً)</option>
                <option value="foundationalInventory_asc">الترتيب: الجرد التأسيسي (الأقدم أولاً)</option>
                <option value="totalQuantity_desc">الترتيب: الكمية (من الأكبر إلى الأصغر)</option>
                <option value="totalQuantity_asc">الترتيب: الكمية (من الأصغر إلى الأكبر)</option>
                <option value="supplier_asc">الترتيب: الممون</option>
                <option value="status_asc">الترتيب: الحالة الوظيفية</option>
              </select>
            </div>

            <div className="relative flex-1 min-w-[220px] max-w-sm group">
              <Search className={cn("absolute top-1/2 -translate-y-1/2 text-primary/40 group-focus-within:text-primary transition-colors", i18n.language === 'ar' ? 'right-5' : 'left-5')} size={18} />
              <input
                type="text"
                placeholder={t('inventory_cards.search_placeholder', 'بحث في السجل بالرقم أو التعيين أو الممون...')}
                className={cn(
                  "w-full py-3.5 bg-surface-container-low border-2 border-transparent focus:border-primary/20 focus:bg-surface rounded-2xl font-bold text-xs md:text-sm shadow-inner transition-all outline-none",
                  i18n.language === 'ar' ? "pr-12 pl-4" : "pl-12 pr-4"
                )}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* =========================================================================
            EXPANDABLE PRINT OPTIONS PANEL (لوحة خيارات الطباعة الرسمية)
            ========================================================================= */}
        <AnimatePresence>
          {isPrintOptionsOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -10 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden mb-8 no-print"
            >
              <div className="bg-gradient-to-br from-surface-container-low to-surface-container p-5 md:p-6 rounded-3xl border-2 border-amber-500/30 shadow-xl space-y-6">
                
                {/* Header of Options Panel */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-outline/10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center border border-amber-500/25">
                      <SlidersHorizontal size={20} />
                    </div>
                    <div>
                      <h3 className="text-base font-black text-primary">
                        لوحة خيارات وإعدادات الطباعة الذكية
                      </h3>
                      <p className="text-xs text-on-surface/65 font-medium mt-0.5 tabular-nums">
                        {selectedIds.size > 0
                          ? `نطاق مخصص: ${effectivePrintableItems.length} تجهيز محدد`
                          : searchTerm.trim()
                            ? `تصفية نشطة: "${searchTerm}" · ${effectivePrintableItems.length} من ${items.length}`
                            : `${effectivePrintableItems.length} تجهيز جاهز من أصل ${items.length}`}
                        {' · '}
                        {printMetrics.pagesCount} صفحة ({printMetrics.sheetsNeeded} ورقة طباعة)
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => applySmartPreset('official_a5')}
                      className="px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-primary/10 hover:text-primary border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      A5 رسمي
                    </button>
                    <button
                      type="button"
                      onClick={() => applySmartPreset('eco_dual')}
                      className="px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-primary/10 hover:text-primary border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      A4 مزدوج اقتصادي
                    </button>
                    <button
                      type="button"
                      onClick={() => applySmartPreset('front_audit')}
                      className="px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-primary/10 hover:text-primary border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      مراجعة أمامية + QR شامل
                    </button>
                    <button
                      type="button"
                      onClick={() => applySmartPreset('blank_batch')}
                      className="px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-amber-500/15 hover:text-amber-800 border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      10 استمارات فارغة
                    </button>
                    <button
                      type="button"
                      onClick={openPrintSettingsModal}
                      className="px-3 py-1.5 rounded-lg text-xs font-black bg-surface hover:bg-surface-container text-primary border border-primary/20 flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
                      title="فتح إعدادات الطباعة العامة للمؤسسة والشعار"
                    >
                      <Settings size={14} />
                      <span>إعدادات المؤسسة</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsPrintOptionsOpen(false)}
                      className="p-2 rounded-xl text-on-surface/50 hover:text-on-surface hover:bg-surface transition-colors cursor-pointer"
                      title="إخفاء لوحة خيارات الطباعة"
                    >
                      <X size={18} />
                    </button>
                  </div>
                </div>

                {/* Grid of Options Controls */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  
                  {/* Column 1: Scope & Active Page Filter */}
                  <div className="p-4 bg-surface rounded-2xl border border-outline/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-primary flex items-center gap-1.5">
                        <Layers size={14} />
                        <span>1. نطاق الطباعة من الصفحة:</span>
                      </span>
                      <span className="text-[10px] font-mono font-bold text-on-surface/60">
                        {printableItems.length} تجهيز
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {[
                        { id: 'all', label: `البطاقات المعروضة (${printableItems.length})`, icon: Database },
                        { id: 'single', label: 'بطاقة تجهيز محددة', icon: FileText },
                        { id: 'table', label: 'جدول السجل العام (A4 أفقي)', icon: FileSpreadsheet }
                      ].map((sc) => (
                        <button
                          key={sc.id}
                          type="button"
                          onClick={() => {
                            setPrintScope(sc.id as PrintScope);
                            if (sc.id === 'table') {
                              setPrintModalMode('filled');
                              setPaperFormat('A4');
                            }
                            if (sc.id === 'single' && !selectedSingleItemId && printableItems[0]) {
                              setSelectedSingleItemId(printableItems[0].id);
                            }
                          }}
                          className={cn(
                            "w-full p-2.5 rounded-xl text-right text-xs font-black border transition-all flex items-center justify-between cursor-pointer",
                            printScope === sc.id
                              ? "bg-primary text-white border-primary shadow-xs"
                              : "bg-surface-container-low hover:bg-surface-container text-on-surface/80 border-transparent"
                          )}
                        >
                          <div className="flex items-center gap-2">
                            <sc.icon size={14} />
                            <span>{sc.label}</span>
                          </div>
                          {printScope === sc.id && <Check size={14} />}
                        </button>
                      ))}
                    </div>

                    {/* Single card item selector dropdown */}
                    {printScope === 'single' && printModalMode === 'filled' && (
                      <div className="pt-2 border-t border-outline/10 space-y-1">
                        <label className="text-[11px] font-bold text-on-surface/70 block">اختر التجهيز من القائمة:</label>
                        <select
                          value={selectedSingleItemId || (printableItems[0]?.id || '')}
                          onChange={(e) => {
                            setSelectedSingleItemId(e.target.value);
                            const found = printableItems.find(i => i.id === e.target.value);
                            if (found) setPrintingItem(found);
                          }}
                          className="w-full p-2 bg-surface-container-low rounded-xl border border-outline/15 text-xs font-bold outline-none focus:border-primary cursor-pointer"
                        >
                          {printableItems.map((it, idx) => (
                            <option key={it.id || idx} value={it.id}>
                              {it.serialNumber} — {it.name} ({it.totalQuantity})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Filter by status matching page stats */}
                    <div className="pt-2 border-t border-outline/10 space-y-1.5">
                      <span className="text-[11px] font-black text-on-surface/70 block">تصفية التجهيزات حسب الحالة:</span>
                      <div className="grid grid-cols-2 gap-1 text-[10px]">
                        {[
                          { id: 'all', label: `الكل (${items.length})` },
                          { id: 'functional', label: `جيدة (${stats.good})` },
                          { id: 'maintenance', label: `صيانة (${stats.maintenance})` },
                          { id: 'broken', label: `عاطلة (${stats.broken})` }
                        ].map(st => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => setStatusFilter(st.id as any)}
                            className={cn(
                              "py-1.5 px-2 rounded-lg font-bold border transition-all text-center cursor-pointer",
                              statusFilter === st.id
                                ? "bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/40"
                                : "bg-surface-container-low hover:bg-surface-container border-transparent text-on-surface/60"
                            )}
                          >
                            {st.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Column 2: Template, Mode & Paper Format (or Table Info) */}
                  <div className="p-4 bg-surface rounded-2xl border border-outline/10 space-y-3">
                    {printScope === 'table' ? (
                      <>
                        <span className="text-xs font-black text-primary flex items-center gap-1.5">
                          <FileSpreadsheet size={14} />
                          <span>2. تخطيط جدول السجل العام:</span>
                        </span>
                        <div className="p-3 rounded-xl bg-primary/5 border border-primary/15 space-y-1.5 text-[11px]">
                          <div className="font-black text-primary">مقاس A4 أفقي (Landscape)</div>
                          <p className="text-on-surface/70 leading-relaxed">
                            يطبع الأعمدة التسعة الظاهرة في سجل الصفحة (رقم التسجيل، تاريخ التكفل، التعيين، الممون، القيمة، الموقع، الخروج، الملاحظات) وفق الترتيب والبحث الحالي.
                          </p>
                          <div className="pt-1 font-bold text-on-surface/80">
                            عدد السطور الجاهزة: <span className="font-mono text-primary">{printableItems.length}</span> سطر
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="pb-1 border-b border-outline/10">
                          <span className="text-xs font-black text-primary flex items-center gap-1.5">
                            <FileText size={14} />
                            <span>2. مقاس الورق (بطاقة الوسائل التعليمية):</span>
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          {[
                            { id: 'A5', label: 'A5 قياسي (148×210 mm)', desc: 'المقاس الرسمي المعتمد للبطاقة الفردية' },
                            { id: 'A4', label: 'A4 كامل (210×297 mm)', desc: 'صفحة كاملة بخط وجداول موسعة' },
                            { id: 'A4_DUAL', label: 'A4 مزدوج (بطاقتان/ورقة)', desc: 'بطاقتان A5 في الورقة مع خط قص' }
                          ].map((fmt) => (
                            <button
                              key={fmt.id}
                              type="button"
                              onClick={() => setPaperFormat(fmt.id as PaperFormat)}
                              className={cn(
                                "w-full p-2 rounded-xl text-right border transition-all cursor-pointer",
                                paperFormat === fmt.id
                                  ? "bg-primary/10 border-primary text-primary shadow-xs"
                                  : "bg-surface-container-low hover:bg-surface-container border-transparent text-on-surface/80"
                              )}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-black">{fmt.label}</span>
                                {paperFormat === fmt.id && <Check size={14} />}
                              </div>
                              <p className="text-[10px] text-on-surface/50 font-medium mt-0.5">{fmt.desc}</p>
                            </button>
                          ))}
                        </div>

                        {/* Sides selector */}
                        <div className="pt-2 border-t border-outline/10 space-y-1.5">
                          <span className="text-[11px] font-black text-on-surface/70 block">أوجه الطباعة:</span>
                          <div className="grid grid-cols-3 gap-1">
                            {[
                              { id: 'both', label: 'الوجهان' },
                              { id: 'front', label: 'الأمامي' },
                              { id: 'back', label: 'الخلفي' }
                            ].map(sd => (
                              <button
                                key={sd.id}
                                type="button"
                                onClick={() => setPrintSides(sd.id as PrintSides)}
                                className={cn(
                                  "py-1.5 px-2 rounded-lg text-xs font-bold border transition-all text-center cursor-pointer",
                                  printSides === sd.id
                                    ? "bg-primary text-white border-primary"
                                    : "bg-surface-container-low border-transparent text-on-surface/70 hover:bg-surface-container"
                                )}
                              >
                                {sd.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Column 3: Color Mode, Fill Mode & Copies */}
                  <div className="p-4 bg-surface rounded-2xl border border-outline/10 space-y-3">
                    <span className="text-xs font-black text-primary flex items-center gap-1.5">
                      <Droplet size={14} />
                      <span>3. نمط التعبئة والألوان والنسخ:</span>
                    </span>

                    {printScope !== 'table' && (
                      <div className="grid grid-cols-2 gap-1.5 pb-2 border-b border-outline/10">
                        <button
                          type="button"
                          onClick={() => setPrintModalMode('filled')}
                          className={cn(
                            "py-1.5 px-2 rounded-lg text-[11px] font-black border transition-all text-center cursor-pointer",
                            printModalMode === 'filled'
                              ? "bg-primary text-white border-primary"
                              : "bg-surface-container-low border-transparent text-on-surface/70 hover:bg-surface-container"
                          )}
                        >
                          معبأة من السجل
                        </button>
                        <button
                          type="button"
                          onClick={() => setPrintModalMode('blank')}
                          className={cn(
                            "py-1.5 px-2 rounded-lg text-[11px] font-black border transition-all text-center cursor-pointer",
                            printModalMode === 'blank'
                              ? "bg-amber-600 text-white border-amber-600"
                              : "bg-surface-container-low border-transparent text-on-surface/70 hover:bg-surface-container"
                          )}
                        >
                          استمارة فارغة
                        </button>
                      </div>
                    )}

                    {printScope !== 'table' && printModalMode === 'blank' && (
                      <div className="grid grid-cols-2 gap-1.5 pb-2 border-b border-outline/10">
                        <button
                          type="button"
                          onClick={() => setLineStyle('dotted')}
                          className={cn(
                            "py-1.5 px-2 rounded-lg text-[10.5px] font-bold border transition-all text-center cursor-pointer",
                            lineStyle === 'dotted'
                              ? "bg-amber-500/20 text-amber-800 border-amber-500/40"
                              : "bg-surface-container-low border-transparent text-on-surface/70"
                          )}
                        >
                          أسطر منقطة (...)
                        </button>
                        <button
                          type="button"
                          onClick={() => setLineStyle('solid')}
                          className={cn(
                            "py-1.5 px-2 rounded-lg text-[10.5px] font-bold border transition-all text-center cursor-pointer",
                            lineStyle === 'solid'
                              ? "bg-amber-500/20 text-amber-800 border-amber-500/40"
                              : "bg-surface-container-low border-transparent text-on-surface/70"
                          )}
                        >
                          أسطر متصلة (___)
                        </button>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      {[
                        { id: 'color', label: 'ملون رسمي', badge: 'عالي الجودة' },
                        { id: 'grayscale', label: 'تدرج رمادي (اقتصادي)', badge: 'Eco' },
                        { id: 'bw', label: 'أبيض وأسود للنسخ', badge: 'نسخ سريع' }
                      ].map((cm) => (
                        <button
                          key={cm.id}
                          type="button"
                          onClick={() => setColorMode(cm.id as PrintColorMode)}
                          className={cn(
                            "w-full p-2 rounded-xl text-right border transition-all cursor-pointer",
                            colorMode === cm.id
                              ? "bg-amber-500/15 border-amber-600 text-amber-900 dark:text-amber-200 shadow-xs"
                              : "bg-surface-container-low hover:bg-surface-container border-transparent text-on-surface/80"
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black">{cm.label}</span>
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-surface border border-outline/10 font-bold">{cm.badge}</span>
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Copies Counter */}
                    <div className="pt-2 border-t border-outline/10 flex items-center justify-between">
                      <span className="text-[11px] font-black text-on-surface/70">عدد النسخ:</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setCopies(prev => Math.max(1, prev - 1))}
                          className="w-7 h-7 rounded-lg bg-surface-container-low hover:bg-surface-container border border-outline/15 font-black text-xs cursor-pointer flex items-center justify-center"
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-mono font-black text-xs">{copies}</span>
                        <button
                          type="button"
                          onClick={() => setCopies(prev => prev + 1)}
                          className="w-7 h-7 rounded-lg bg-surface-container-low hover:bg-surface-container border border-outline/15 font-black text-xs cursor-pointer flex items-center justify-center"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Column 4: Context-Specific Elements for Selected Template/Scope */}
                  <div className="p-4 bg-surface rounded-2xl border border-outline/10 space-y-3">
                    <span className="text-xs font-black text-primary flex items-center gap-1.5">
                      <Stamp size={14} />
                      <span>
                        {printScope === 'table'
                          ? '4. توثيق السجل الإجمالي:'
                          : '4. حقول وتوثيق البطاقة المزدوجة:'}
                      </span>
                    </span>

                    <div className="space-y-2 text-xs font-bold text-on-surface/80">
                      {printScope !== 'table' && (
                        <>
                          <label className="flex items-center justify-between p-2 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer">
                            <span>الترويسة الرسمية للجمهورية</span>
                            <input
                              type="checkbox"
                              checked={includeOfficialHeader}
                              onChange={(e) => setIncludeOfficialHeader(e.target.checked)}
                              className="rounded text-primary focus:ring-primary h-4 w-4"
                            />
                          </label>

                          <label className="flex items-center justify-between p-2 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer">
                            <span className="flex items-center gap-1.5">
                              <QrCode size={13} className="text-primary" />
                              <span>رمز QR في خانة ختم المؤسسة</span>
                            </span>
                            <input
                              type="checkbox"
                              checked={includeQrCode}
                              onChange={(e) => setIncludeQrCode(e.target.checked)}
                              className="rounded text-primary focus:ring-primary h-4 w-4"
                            />
                          </label>
                        </>
                      )}

                      {printScope !== 'table' && (
                        <div className="pt-1 space-y-1.5 border-t border-outline/10">
                          <div className="flex items-center justify-between">
                            <span className="text-[10.5px] font-black text-primary">ارتفاع جدول القيد المالي:</span>
                            <div className="flex items-center gap-1">
                              {[
                                { id: 'compact', label: 'منخفض' },
                                { id: 'standard', label: 'قياسي' },
                                { id: 'expanded', label: 'موسع' }
                              ].map(h => (
                                <button
                                  key={h.id}
                                  type="button"
                                  onClick={() => setFinancialTableHeight(h.id as FinancialTableHeight)}
                                  className={cn(
                                    "px-2 py-0.5 rounded text-[10px] font-black border cursor-pointer transition-colors",
                                    financialTableHeight === h.id
                                      ? "bg-primary text-white border-primary"
                                      : "bg-surface-container-low border-outline/15 text-on-surface/70"
                                  )}
                                >
                                  {h.label}
                                </button>
                              ))}
                            </div>
                          </div>
                          <span className="text-[10.5px] font-black text-primary block pt-1">
                            تعبئة افتراضية لشريط الترقيم والتخصيص:
                          </span>
                          <input
                            type="text"
                            placeholder="الفهرس / Fichier (اختياري)"
                            value={didacticDefaults.fichier}
                            onChange={(e) => setDidacticDefaults(prev => ({ ...prev, fichier: e.target.value }))}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-surface-container-low border border-outline/15 text-[11px] font-bold outline-none focus:border-primary"
                          />
                          <input
                            type="text"
                            placeholder="الفرع / Section (اختياري)"
                            value={didacticDefaults.section}
                            onChange={(e) => setDidacticDefaults(prev => ({ ...prev, section: e.target.value }))}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-surface-container-low border border-outline/15 text-[11px] font-bold outline-none focus:border-primary"
                          />
                          <input
                            type="text"
                            placeholder="التخصيص / Affectation (اختياري)"
                            value={didacticDefaults.affectation}
                            onChange={(e) => setDidacticDefaults(prev => ({ ...prev, affectation: e.target.value }))}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-surface-container-low border border-outline/15 text-[11px] font-bold outline-none focus:border-primary"
                          />
                        </div>
                      )}

                      {printScope !== 'table' && (
                        <div className="pt-1.5 space-y-1.5 border-t border-outline/10">
                          {printSides === 'both' && (
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10.5px] font-bold text-on-surface/75">ترتيب الوجهين:</span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setDuplexOrder('interleaved')}
                                  className={cn(
                                    "px-2 py-0.5 rounded text-[10px] font-black border cursor-pointer",
                                    duplexOrder === 'interleaved' ? "bg-primary text-white border-primary" : "bg-surface-container-low border-outline/15"
                                  )}
                                >
                                  متسلسل
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDuplexOrder('front_then_back')}
                                  className={cn(
                                    "px-2 py-0.5 rounded text-[10px] font-black border cursor-pointer",
                                    duplexOrder === 'front_then_back' ? "bg-primary text-white border-primary" : "bg-surface-container-low border-outline/15"
                                  )}
                                  title="الأوجه الأمامية أولاً ثم الخلفية للطباعة اليدوية على وجهين"
                                >
                                  يدوي (أمام ← خلف)
                                </button>
                              </div>
                            </div>
                          )}

                          {includeQrCode && (
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10.5px] font-bold text-on-surface/75">تفاصيل QR:</span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setQrPayloadMode('short')}
                                  className={cn(
                                    "px-2 py-0.5 rounded text-[10px] font-black border cursor-pointer",
                                    qrPayloadMode === 'short' ? "bg-primary text-white border-primary" : "bg-surface-container-low border-outline/15"
                                  )}
                                >
                                  مختصر
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setQrPayloadMode('full')}
                                  className={cn(
                                    "px-2 py-0.5 rounded text-[10px] font-black border cursor-pointer",
                                    qrPayloadMode === 'full' ? "bg-primary text-white border-primary" : "bg-surface-container-low border-outline/15"
                                  )}
                                >
                                  شامل
                                </button>
                              </div>
                            </div>
                          )}

                          <label className="flex items-center justify-between p-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer text-[11px]">
                            <span>ترقيم الصفحات وتاريخ الطباعة</span>
                            <input
                              type="checkbox"
                              checked={includePageFooter}
                              onChange={(e) => setIncludePageFooter(e.target.checked)}
                              className="rounded text-primary focus:ring-primary h-3.5 w-3.5"
                            />
                          </label>
                        </div>
                      )}

                      {printScope === 'table' && (
                        <label className="flex items-center justify-between p-2 rounded-xl bg-primary/10 border border-primary/20 text-primary transition-colors cursor-pointer">
                          <span>خانة الناظر (التوقيع والختم)</span>
                          <input
                            type="checkbox"
                            checked={includeSupervisorStamp}
                            onChange={(e) => setIncludeSupervisorStamp(e.target.checked)}
                            className="rounded text-primary focus:ring-primary h-4 w-4"
                          />
                        </label>
                      )}
                    </div>
                  </div>

                </div>

                {/* Footer Action Buttons in Panel */}
                <div className="pt-4 border-t border-outline/10 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {/* Open interactive modal with current choices */}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPreviewIndex(0);
                        setIsPreviewModalOpen(true);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-black text-xs shadow-md shadow-amber-600/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <Eye size={15} />
                      <span>معاينة وتنسيق نموذج الطباعة</span>
                    </button>

                    {/* Direct print now */}
                    <button
                      type="button"
                      onClick={() => triggerPrint(printScope)}
                      disabled={isPrinting}
                      className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white font-black text-xs shadow-md shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {isPrinting ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <Printer size={15} />
                      )}
                      <span>طباعة فورية بالإعدادات الحالية</span>
                    </button>

                    {/* Open unified Algerian table preview */}
                    <button
                      type="button"
                      onClick={handleOpenUnifiedPreview}
                      className="px-4 py-2.5 rounded-xl bg-surface text-on-surface border border-outline/20 font-black text-xs hover:bg-surface-container hover:text-primary transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                      title="معاينة وطباعة السجل كجدول رسمي A4 أفقي"
                    >
                      <FileSpreadsheet size={15} />
                      <span>معاينة السجل الموحدة</span>
                    </button>

                    {/* Excel export */}
                    <button
                      type="button"
                      onClick={handleExportExcel}
                      className="px-4 py-2.5 rounded-xl bg-surface text-emerald-700 dark:text-emerald-400 border border-emerald-300/40 font-black text-xs hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                      title="تصدير بيانات السجل إلى ملف Excel"
                    >
                      <Download size={15} />
                      <span>تصدير Excel</span>
                    </button>
                  </div>

                  <div className="text-xs font-bold text-on-surface/60 tabular-nums">
                    {printModalMode === 'blank' ? 'استمارة فارغة' : `${effectivePrintableItems.length} تجهيز`} · {printMetrics.pagesCount} صفحة ({printMetrics.sheetsNeeded} ورقة) · {printScope === 'table' ? 'جدول A4 أفقي' : `بطاقة الوسائل (${paperFormat})`}
                  </div>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 no-print">
          {[
            { label: t('inventory_cards.stat_total', 'إجمالي بطاقات الجرد'), value: stats.total, color: 'border-primary', icon: Database },
            { label: t('inventory_cards.stat_good', 'في حالة جيدة'), value: stats.good, color: 'border-success', icon: Package },
            { label: t('inventory_cards.stat_maintenance', 'تحتاج صيانة'), value: stats.maintenance, color: 'border-warning', icon: Package },
            { label: t('inventory_cards.stat_broken', 'عاطلة / مفقودة'), value: stats.broken, color: 'border-error', icon: Trash2 }
          ].map((stat, i) => (
            <div key={i} className={cn("p-5 bg-surface-container-low rounded-3xl border-t-4 shadow-sm hover:shadow transition-all", stat.color)}>
              <div className="flex justify-between items-center mb-2">
                <stat.icon size={20} className="text-on-surface/40" />
                <div className="text-2xl font-black text-on-surface">{stat.value}</div>
              </div>
              <div className="text-xs font-black text-on-surface/60">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Smart Registry Toolbar: Filter Tabs, Metrics, Density & Bulk Actions */}
        <div className="mb-4 space-y-3 no-print">
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-surface-container-low rounded-2xl border border-outline/10">
            {/* Segmented Filter Controls */}
            <div className="flex flex-wrap items-center gap-1 bg-surface p-1 rounded-xl border border-outline/10">
              {[
                { id: 'all', label: `الكل (${stats.total})` },
                { id: 'functional', label: `جيدة (${stats.good})` },
                { id: 'maintenance', label: `صيانة (${stats.maintenance})` },
                { id: 'broken', label: `عاطلة (${stats.broken})` },
                { id: 'incomplete', label: `بيانات ناقصة (${stats.incomplete})` }
              ].map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id as any)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-black transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums",
                    statusFilter === tab.id
                      ? "bg-primary text-white shadow-xs"
                      : "text-on-surface/70 hover:text-primary hover:bg-surface-container-low"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Clean Typographic Inventory Metrics & Density Toggle */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-on-surface/75 font-bold tabular-nums">
              <span>الوحدات: <strong className="text-primary font-mono">{stats.totalUnits}</strong></span>
              <span aria-hidden="true" className="text-outline/30">·</span>
              <span>القيمة: <strong className="text-primary font-mono">{stats.totalValue > 0 ? `${Math.round(stats.totalValue).toLocaleString('ar-DZ')} دج` : '—'}</strong></span>
              <span aria-hidden="true" className="text-outline/30">·</span>
              <span>الطباعة: <strong className="text-primary font-mono">{printMetrics.pagesCount} ص / {printMetrics.sheetsNeeded} ورقة</strong></span>

              <div className="flex items-center gap-1 bg-surface p-0.5 rounded-lg border border-outline/10">
                <button
                  type="button"
                  onClick={() => setTableDensity('compact')}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-[11px] font-black transition-colors cursor-pointer whitespace-nowrap shrink-0",
                    tableDensity === 'compact' ? "bg-primary text-white" : "text-on-surface/65 hover:text-primary"
                  )}
                >
                  جدول مضغوط
                </button>
                <button
                  type="button"
                  onClick={() => setTableDensity('comfortable')}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-[11px] font-black transition-colors cursor-pointer whitespace-nowrap shrink-0",
                    tableDensity === 'comfortable' ? "bg-primary text-white" : "text-on-surface/65 hover:text-primary"
                  )}
                >
                  مريح
                </button>
              </div>
            </div>
          </div>

          {/* Contextual Selection & Smart Batch Actions Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-surface rounded-2xl border border-outline/10 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-black text-primary tabular-nums">
                {selectedIds.size > 0
                  ? `تم تحديد ${selectedIds.size} تجهيز للطباعة`
                  : 'تحديد ذكي للطباعة السريعة:'}
              </span>
              <button
                type="button"
                onClick={() => applySmartSelection('functional')}
                className="px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-primary/10 text-on-surface/80 hover:text-primary font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                الصالحة فقط
              </button>
              <button
                type="button"
                onClick={() => applySmartSelection('attention')}
                className="px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-amber-500/15 text-on-surface/80 hover:text-amber-800 font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                تحتاج صيانة / عاطلة
              </button>
              <button
                type="button"
                onClick={() => applySmartSelection('incomplete')}
                className="px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-rose-500/10 text-on-surface/80 hover:text-rose-700 font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                ناقصة البيانات ({stats.incomplete})
              </button>
              {selectedIds.size > 0 && (
                <button
                  type="button"
                  onClick={() => applySmartSelection('clear')}
                  className="px-2.5 py-1 rounded-lg text-on-surface/60 hover:text-error font-bold cursor-pointer whitespace-nowrap shrink-0"
                >
                  إلغاء التحديد
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {stats.incomplete > 0 && (
                <button
                  type="button"
                  onClick={handleBulkAssignDecennialReview}
                  disabled={isBulkUpdating}
                  className="px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-primary/10 text-primary border border-primary/20 font-black transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                  title="إسناد سنة المراجعة العشرية الحالية للتجهيزات المحددة أو التي ينقصها تاريخ المراجعة"
                >
                  {isBulkUpdating ? 'جاري التحديث...' : `إسناد المراجعة العشرية (${academicYear || '2026/2027'})`}
                </button>
              )}
              {selectedIds.size > 0 && (
                <>
                  <button
                    type="button"
                    onClick={openBatchPreview}
                    className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-black transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Eye size={13} />
                    <span>معاينة المحدد ({effectivePrintableItems.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerPrint('all')}
                    disabled={isPrinting}
                    className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary-container text-white font-black transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50"
                  >
                    <Printer size={13} />
                    <span>طباعة المحدد ({effectivePrintableItems.length})</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Table Section (Reduced Compact Height + Sticky Header Scroll) */}
        <div className={cn(
          "overflow-auto rounded-2xl border border-primary/15 shadow-sm bg-surface",
          tableDensity === 'compact' ? "max-h-[440px]" : "max-h-[600px]"
        )}>
          <table className="w-full border-collapse">
            <thead className="sticky top-0 z-10 shadow-xs">
              <tr className="bg-primary text-white">
                <th className={cn("text-center border-l border-white/10 w-[40px]", tableDensity === 'compact' ? "py-2 px-1.5" : "p-3")}>
                  <input
                    type="checkbox"
                    checked={printableItems.length > 0 && printableItems.every(it => selectedIds.has(it.id))}
                    onChange={toggleSelectAllVisible}
                    className="rounded border-white/40 text-amber-500 focus:ring-0 h-3.5 w-3.5 cursor-pointer"
                    title="تحديد / إلغاء تحديد جميع العناصر الظاهرة"
                  />
                </th>
                <th 
                  className={cn("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 w-[44px] cursor-pointer group transition-colors", tableDensity === 'compact' ? "py-2 px-1.5" : "p-3", sortField === 'index' ? "bg-white/15 text-amber-200" : "hover:bg-white/10")}
                  onClick={() => handleSort('index')}
                  title="الترتيب حسب الرقم التسلسلي"
                >
                  <div className="flex items-center justify-center gap-1">
                    {t('inventory_cards.col_index', 'رقم')}
                    <SortIcon field="index" />
                  </div>
                </th>
                <th 
                  className={cn("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group w-[115px] transition-colors", tableDensity === 'compact' ? "py-2 px-2" : "p-3", sortField === 'serialNumber' ? "bg-white/15 text-amber-200" : "hover:bg-white/10")}
                  onClick={() => handleSort('serialNumber')}
                  title="انقر للترتيب حسب رقم الجرد (1 ← 99 / 99 ← 1)"
                >
                  <div className="flex items-center justify-center gap-1">
                    {t('inventory_cards.col_serial', 'رقم الجرد')}
                    <SortIcon field="serialNumber" />
                  </div>
                </th>
                <th 
                  className={cn("font-black text-xs uppercase tracking-wider border-l border-white/10 w-[23%] text-center cursor-pointer group transition-colors", tableDensity === 'compact' ? "py-2 px-2" : "p-3", sortField === 'name' ? "bg-white/15 text-amber-200" : "hover:bg-white/10")}
                  onClick={() => handleSort('name')}
                  title="انقر للترتيب أبجدياً حسب تعيين الشيء (أ ← ي / ي ← أ)"
                >
                  <div className="flex items-center justify-center gap-1">
                    {t('inventory_cards.col_name', 'تعيين الشيء')}
                    <SortIcon field="name" />
                  </div>
                </th>
                <th 
                  className={cn("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group transition-colors", tableDensity === 'compact' ? "py-2 px-2" : "p-3", sortField === 'foundationalInventory' ? "bg-white/15 text-amber-200" : "hover:bg-white/10")}
                  onClick={() => handleSort('foundationalInventory')}
                  title="انقر للترتيب حسب تاريخ الجرد التأسيسي (الأحدث أولاً / الأقدم)"
                >
                  <div className="flex items-center justify-center gap-1">
                    {t('inventory_cards.col_foundational', 'الجرد التأسيسي')}
                    <SortIcon field="foundationalInventory" />
                  </div>
                </th>
                <th 
                  className={cn("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group transition-colors", tableDensity === 'compact' ? "py-2 px-2" : "p-3", sortField === 'decennialReview' ? "bg-white/15 text-amber-200" : "hover:bg-white/10")}
                  onClick={() => handleSort('decennialReview')}
                  title="انقر للترتيب حسب المراجعة العشرية"
                >
                  <div className="flex items-center justify-center gap-1">
                    {t('inventory_cards.col_decennial', 'المراجعة العشرية')}
                    <SortIcon field="decennialReview" />
                  </div>
                </th>
                <th 
                  className={cn("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group w-16 transition-colors", tableDensity === 'compact' ? "py-2 px-1.5" : "p-3", sortField === 'totalQuantity' ? "bg-white/15 text-amber-200" : "hover:bg-white/10")}
                  onClick={() => handleSort('totalQuantity')}
                  title="انقر للترتيب حسب الكمية (من الأكبر إلى الأصغر / من الأصغر إلى الأكبر)"
                >
                  <div className="flex items-center justify-center gap-1">
                    {t('inventory_cards.col_quantity', 'الكمية')}
                    <SortIcon field="totalQuantity" />
                  </div>
                </th>
                <th 
                  className={cn("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group transition-colors", tableDensity === 'compact' ? "py-2 px-2" : "p-3", sortField === 'supplier' ? "bg-white/15 text-amber-200" : "hover:bg-white/10")}
                  onClick={() => handleSort('supplier')}
                  title="انقر للترتيب حسب الممون"
                >
                  <div className="flex items-center justify-center gap-1">
                    {t('inventory_cards.col_supplier', 'الممون')}
                    <SortIcon field="supplier" />
                  </div>
                </th>
                <th 
                  className={cn("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group w-24 transition-colors", tableDensity === 'compact' ? "py-2 px-1.5" : "p-3", sortField === 'status' ? "bg-white/15 text-amber-200" : "hover:bg-white/10")}
                  onClick={() => handleSort('status')}
                  title="انقر للترتيب حسب الحالة الوظيفية"
                >
                  <div className="flex items-center justify-center gap-1">
                    {t('inventory_cards.col_status', 'الحالة')}
                    <SortIcon field="status" />
                  </div>
                </th>
                <th 
                  className={cn("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 w-[13%] cursor-pointer group transition-colors", tableDensity === 'compact' ? "py-2 px-2" : "p-3", sortField === 'notes' ? "bg-white/15 text-amber-200" : "hover:bg-white/10")}
                  onClick={() => handleSort('notes')}
                  title="انقر للترتيب حسب الملاحظات"
                >
                  <div className="flex items-center justify-center gap-1">
                    {t('inventory_cards.col_notes', 'ملاحظات')}
                    <SortIcon field="notes" />
                  </div>
                </th>
                <th className={cn("text-center font-black text-xs uppercase tracking-wider no-print w-[96px]", tableDensity === 'compact' ? "py-2 px-1.5" : "p-3")}>
                  {t('common.actions', 'الطباعة')}
                </th>
              </tr>
            </thead>
            <tbody>
              {printableItems.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-10 text-center text-sm font-bold text-on-surface/55">
                    لا توجد تجهيزات مطابقة للتصفية الحالية. جرّب مسح البحث أو اختيار «الكل».
                  </td>
                </tr>
              ) : (
                printableItems.map((item, index) => {
                  const isSelected = selectedIds.has(item.id);
                  const incomplete = isItemIncomplete(item);
                  const cellPad = tableDensity === 'compact' ? "py-1.5 px-1.5" : "p-2.5";
                  return (
                    <tr
                      key={item.id}
                      className={cn(
                        "border-b border-primary/5 hover:bg-primary/[0.03] transition-colors group",
                        isSelected && "bg-primary/[0.06]"
                      )}
                    >
                      <td className={cn(cellPad, "text-center border-l border-primary/5")}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectId(item.id)}
                          className="rounded border-outline/40 text-primary focus:ring-0 h-3.5 w-3.5 cursor-pointer"
                        />
                      </td>
                      <td className={cn(cellPad, "text-center font-bold text-xs text-on-surface/45 border-l border-primary/5 font-mono tabular-nums")}>
                        {index + 1}
                      </td>
                      <td className={cn(cellPad, "border-l border-primary/5")}>
                        <input 
                          type="text" 
                          className="w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold font-mono tabular-nums text-xs text-center transition-all"
                          value={item.serialNumber}
                          onChange={(e) => handleUpdateItem(item.id, 'serialNumber', e.target.value)}
                        />
                      </td>
                      <td className={cn(cellPad, "border-l border-primary/5")}>
                        <div className="flex items-center gap-1">
                          <input 
                            type="text" 
                            className="w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold text-xs transition-all"
                            value={item.name}
                            onChange={(e) => handleUpdateItem(item.id, 'name', e.target.value)}
                          />
                          {incomplete && (
                            <span
                              className="text-[9px] font-black text-amber-700 shrink-0"
                              title="تنقصه بيانات (الجرد التأسيسي / المراجعة / الممون / الموقع)"
                            >
                              ناقص
                            </span>
                          )}
                        </div>
                      </td>
                      <td className={cn(cellPad, "text-center text-xs font-bold border-l border-primary/5 whitespace-nowrap")}>
                        <input 
                          type="text" 
                          className="w-full bg-transparent border-none focus:outline-none text-center font-bold font-mono tabular-nums text-xs"
                          placeholder="الجرد التأسيسي"
                          value={item.foundationalInventory}
                          onChange={(e) => handleUpdateItem(item.id, 'foundationalInventory', e.target.value)}
                        />
                      </td>
                      <td className={cn(cellPad, "text-center text-xs font-bold border-l border-primary/5 whitespace-nowrap")}>
                        <input 
                          type="text" 
                          className="w-full bg-transparent border-none focus:outline-none text-center font-bold font-mono tabular-nums text-xs"
                          placeholder="المراجعة العشرية"
                          value={item.decennialReview}
                          onChange={(e) => handleUpdateItem(item.id, 'decennialReview', e.target.value)}
                        />
                      </td>
                      <td className={cn(cellPad, "border-l border-primary/5")}>
                        <input 
                          type="number" 
                          className="w-12 bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold font-mono tabular-nums text-xs text-center transition-all"
                          value={item.totalQuantity}
                          onChange={(e) => handleUpdateItem(item.id, 'totalQuantity', parseInt(e.target.value) || 0)}
                        />
                      </td>
                      <td className={cn(cellPad, "border-l border-primary/5")}>
                        <input 
                          type="text" 
                          className="w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold text-xs text-center transition-all"
                          placeholder="الممون"
                          value={item.supplier}
                          onChange={(e) => handleUpdateItem(item.id, 'supplier', e.target.value)}
                        />
                      </td>
                      <td className={cn(cellPad, "border-l border-primary/5")}>
                        <select 
                          className="bg-transparent border-none focus:outline-none font-bold text-xs p-0.5 rounded-lg cursor-pointer w-full text-center"
                          value={item.status}
                          onChange={(e) => handleUpdateItem(item.id, 'status', e.target.value)}
                        >
                          <option value="جيدة">{t('equipment.status_functional', 'جيدة')}</option>
                          <option value="تحتاج صيانة">{t('equipment.status_maintenance', 'تحتاج صيانة')}</option>
                          <option value="عاطلة">{t('equipment.status_broken', 'عاطلة')}</option>
                          <option value="في الإصلاح">{t('equipment.status_repair', 'في الإصلاح')}</option>
                          <option value="مفقودة">{t('equipment.status_missing', 'مفقودة')}</option>
                        </select>
                      </td>
                      <td className={cn(cellPad, "border-l border-primary/5")}>
                        <input 
                          type="text" 
                          className="w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold text-xs transition-all"
                          value={item.notes}
                          onChange={(e) => handleUpdateItem(item.id, 'notes', e.target.value)}
                        />
                      </td>
                      <td className={cn(cellPad, "text-center no-print")}>
                        <div className="flex items-center justify-center gap-1">
                          <button 
                            type="button"
                            onClick={() => openPreviewForCard(item)}
                            title="معاينة وتنسيق نموذج هذه البطاقة"
                            className="p-1 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors border border-amber-200 hover:border-amber-400 cursor-pointer"
                          >
                            <Eye size={14} />
                          </button>
                          <button 
                            type="button"
                            onClick={() => triggerPrint('single', item)}
                            title={t('inventory_cards.print_individual', 'طباعة فورية لبطاقة هذا التجهيز')}
                            className="p-1 text-primary hover:bg-primary/10 rounded-lg transition-colors border border-primary/20 hover:border-primary/40 cursor-pointer"
                          >
                            <Printer size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Info */}
        <div className="mt-6 flex flex-wrap justify-between items-center text-xs font-black text-on-surface/45 no-print gap-4 tabular-nums">
          <div className="flex items-center gap-2">
            <Database size={15} />
            {t('inventory_cards.item_count', 'عدد التجهيزات في السجل: {{count}} من أصل {{total}}', { count: printableItems.length, total: items.length })}
          </div>
          <div className="italic text-xs text-gray-500">
            {t('inventory_cards.official_notice', 'هذا السجل ونماذج بطاقات الجرد تعتبر وثائق رسمية لجرد الوسائل التعليمية المعتمدة')}
          </div>
        </div>
      </div>

      {/* Pop-up In-App Print & Preview Modal (Matching ActivityRequestPrintModal) */}
      <InventoryCardPrintModal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        items={effectivePrintableItems}
        initialItem={selectedSingleItemId ? effectivePrintableItems.find(i => i.id === selectedSingleItemId) || printingItem : printingItem}
        initialScope={printScope}
        initialMode={printModalMode}
        initialPaperFormat={paperFormat}
        initialPrintSides={printSides}
        initialColorMode={colorMode}
        initialIncludeHeader={includeOfficialHeader}
        initialIncludeQr={includeQrCode}
        initialIncludeSupervisorStamp={includeSupervisorStamp}
        initialCopies={copies}
        initialLineStyle={lineStyle}
        initialFinancialTableHeight={financialTableHeight}
        initialDuplexOrder={duplexOrder}
        initialQrPayloadMode={qrPayloadMode}
        initialIncludePageFooter={includePageFooter}
        initialPrintFontScale={printFontScale}
        initialDidacticOverrides={didacticDefaults}
        schoolInfo={{
          directorate: directorate || "مديرية التربية لولاية أم البواقي",
          schoolName: schoolName || "متوسطة قطاف الطاهر",
          commune: commune || "عين كرشة",
          academicYear: academicYear || "2026/2027"
        }}
      />
    </>
  );
}

