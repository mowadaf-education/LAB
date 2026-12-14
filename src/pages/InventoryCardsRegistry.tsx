import React, { useState, useEffect } from 'react';
import { useSchool } from '../context/SchoolContext';
import { 
  Printer, 
  Search, 
  Plus, 
  Database, 
  FileText,
  QrCode,
  Trash2,
  Package,
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  Eye,
  SlidersHorizontal,
  X,
  Check,
  Layers,
  FileSpreadsheet,
  Edit3,
  Settings,
  Droplet,
  Stamp,
  ArrowUpDown,
  MapPin,
  Building2,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import * as XLSX from 'xlsx';
import { cn, formatSchoolWithCommune, resolveActiveLabRank } from '../lib/utils';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../config/routes';
import logo from '/ministry-logo.png';
import { useTranslation } from 'react-i18next';
import { useFirestoreCollection } from '../hooks/useFirestoreCollection';
import { createEquipment, updateEquipment } from '../lib/api/equipment';
import { Equipment } from '../types/equipment';
import {
  printInventoryCards,
  openInventoryCardsInNewTab,
  downloadInventoryCardsHtml,
  PrintColorMode,
  InventoryCardTemplate,
  FinancialTableHeight,
  DuplexOrder,
  QrPayloadMode,
  PrintFontScale,
  PaperMargins,
  CardBorderStyle,
  VersoRowDensity,
  getPaperFormatCapabilities,
  calculatePrintMetrics,
  INVENTORY_CATEGORIES_1963,
  CATEGORY_C_SECTIONS_1963,
  CATEGORY_A_SECTIONS_1963,
  SPECIAL_CATEGORY_SECTIONS_1963,
  resolveInventoryCardClassification,
  resolveInventoryCardDesignations,
} from '../services/inventoryCardPrintService';
import InventoryCardPrintModal from '../components/InventoryCardPrintModal';
import { usePrintSettings } from '../context/PrintSettingsContext';
import { useFeedback } from '../context/FeedbackContext';
import { useRegisterPageActions } from '../context/PageActionsContext';
import { PageActionsSlot } from '../components/layout/PageActionsSlot';
import { 
  getDateNumeric, 
  getSerialNumeric, 
  normalizeArabicForSort, 
  getPriceNumeric 
} from '../hooks/useEquipmentLogic';
import {
  buildInventoryCardsCsv,
  computeInventoryCardStats,
  extractUniqueFieldOptions,
  isInventoryCardIncomplete,
  normalizeInventoryStatusCategory,
} from '../utils/inventoryRegistryUtils';

interface InventoryItem {
  id: string;
  serialNumber: string;
  name: string;
  registryName?: string;
  designationAr?: string;
  type?: Equipment['type'];
  smartNameAr?: string;
  smartDescriptionAr?: string;
  imageKeyword?: string;
  designationFr?: string;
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
  const { schoolName, directorate, commune, academicYear, schoolLogo, jobTitle } = useSchool();
  const [headerLogoSrc, setHeaderLogoSrc] = useState<string>(() => (schoolLogo || '').trim() || logo);
  useEffect(() => {
    setHeaderLogoSrc((schoolLogo || '').trim() || logo);
  }, [schoolLogo]);
  const { settings: globalSettings, openPrintSettingsModal, openPrintPreview } = usePrintSettings();
  const { notify } = useFeedback();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [supplierFilter, setSupplierFilter] = useState<string>('all');
  const [locationFilter, setLocationFilter] = useState<string>('all');

  // Quick-Add Card Modal State
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isSavingNewCard, setIsSavingNewCard] = useState(false);
  const [newCardForm, setNewCardForm] = useState({
    serialNumber: '',
    name: '',
    type: 'other' as 'other' | 'tech',
    foundationalInventory: '',
    decennialReview: '',
    totalQuantity: 1,
    price: '',
    supplier: '',
    location: 'مخبر الوسائل التعليمية',
    status: 'functional' as 'functional' | 'maintenance' | 'broken',
    notes: '',
  });
  
  // Printing and Formatting State
  const [printingItem, setPrintingItem] = useState<InventoryItem | null>(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [printModalMode, setPrintModalMode] = useState<'filled' | 'blank'>('filled');
  const [selectedPreviewIndex, setSelectedPreviewIndex] = useState(0);
  const [paperFormat, setPaperFormat] = useState<PaperFormat>('A5');
  const [printSides, setPrintSides] = useState<PrintSides>('both');
  const [printScope, setPrintScope] = useState<PrintScope>('all');
  const [includeQrCode, setIncludeQrCode] = useState(true);
  const [includeSupervisorStamp, setIncludeSupervisorStamp] = useState(true);
  const [includeOfficialHeader, setIncludeOfficialHeader] = useState(true);
  const [colorMode, setColorMode] = useState<PrintColorMode>('color');
  const cardTemplate: InventoryCardTemplate = 'bilingual_didactic';
  const [lineStyle, setLineStyle] = useState<'dotted' | 'solid'>('dotted');
  const [didacticDefaults, setDidacticDefaults] = useState({
    registryName: '',
    designationAr: '',
    designationFr: '',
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
  const [paperMargins, setPaperMargins] = useState<PaperMargins>('standard');
  const [showDualCutLine, setShowDualCutLine] = useState<boolean>(true);
  const [cardBorderStyle, setCardBorderStyle] = useState<CardBorderStyle>('classic');
  const [versoRowDensity, setVersoRowDensity] = useState<VersoRowDensity>('standard');
  const [activePrintTab, setActivePrintTab] = useState<'scope_paper' | 'appearance' | 'auth' | 'fields'>('scope_paper');
  const [isBulkUpdating, setIsBulkUpdating] = useState<boolean>(false);
  const [isPrinting, setIsPrinting] = useState(false);

  // Sorting
  const [sortField, setSortField] = useState<SortField>('serialNumber');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const navigate = useNavigate();

  // Load equipment directly from the centralized equipment SQL database
  const { data: sqlEquipment, loading: sqlLoading } = useFirestoreCollection<Equipment>('equipment');

  useEffect(() => {
    const handleAfterPrint = () => {
      // Keep state intact
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsQuickAddOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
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
          registryName: data.name || '',
          type: data.type,
          smartNameAr: data.smartNameAr,
          smartDescriptionAr: data.smartDescriptionAr,
          imageKeyword: data.imageKeyword,
          designationFr: (data as Equipment & { designationFr?: string }).designationFr,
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
      const finalField = field;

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

  const supplierOptions = React.useMemo(() => extractUniqueFieldOptions(items, 'supplier'), [items]);
  const locationOptions = React.useMemo(() => extractUniqueFieldOptions(items, 'location'), [items]);

  const filteredItems = React.useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return sortedItems.filter(item => {
      if (supplierFilter !== 'all' && (item.supplier || '').trim() !== supplierFilter) return false;
      if (locationFilter !== 'all' && (item.location || '').trim() !== locationFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.serialNumber.toLowerCase().includes(q) ||
        (item.supplier && item.supplier.toLowerCase().includes(q)) ||
        (item.location && item.location.toLowerCase().includes(q)) ||
        (item.notes && item.notes.toLowerCase().includes(q))
      );
    });
  }, [sortedItems, searchTerm, supplierFilter, locationFilter]);

  const isItemIncomplete = React.useCallback((item: InventoryItem) => isInventoryCardIncomplete(item), []);

  const stats = React.useMemo(() => computeInventoryCardStats(items), [items]);

  // Filtered items based on search and optional status/readiness filter
  const printableItems = React.useMemo(() => {
    let result = filteredItems;
    if (statusFilter === 'functional' || statusFilter === 'maintenance' || statusFilter === 'broken') {
      result = result.filter(i => normalizeInventoryStatusCategory(i.status) === statusFilter);
    } else if (statusFilter === 'incomplete') {
      result = result.filter(isItemIncomplete);
    }
    return result;
  }, [filteredItems, statusFilter, isItemIncomplete]);

  const hasActiveFilters = Boolean(searchTerm.trim() || statusFilter !== 'all' || supplierFilter !== 'all' || locationFilter !== 'all');
  const resetAllFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setSupplierFilter('all');
    setLocationFilter('all');
  };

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

  const activeFormatCaps = React.useMemo(
    () => getPaperFormatCapabilities(paperFormat, printModalMode === 'blank' ? 'single' : printScope),
    [paperFormat, printScope, printModalMode]
  );

  const applySmartPreset = (preset: 'official_a5' | 'eco_dual' | 'front_audit' | 'blank_batch') => {
    if (preset === 'official_a5') {
      setPrintModalMode('filled');
      setPaperFormat('A5');
      setPrintSides('both');
      setColorMode('color');
      setFinancialTableHeight('compact');
      setIncludeOfficialHeader(true);
      setIncludeQrCode(true);
      setPaperMargins('standard');
      setCardBorderStyle('classic');
      setVersoRowDensity('standard');
      setCopies(1);
    } else if (preset === 'eco_dual') {
      setPrintModalMode('filled');
      setPaperFormat('A4_DUAL');
      setPrintSides('both');
      setColorMode('grayscale');
      setFinancialTableHeight('compact');
      setDuplexOrder('front_then_back');
      setShowDualCutLine(true);
      setPaperMargins('narrow');
      setVersoRowDensity('compact');
    } else if (preset === 'front_audit') {
      setPrintModalMode('filled');
      setPaperFormat('A4');
      setPrintSides('front');
      setColorMode('color');
      setIncludeQrCode(true);
      setQrPayloadMode('full');
      setIncludePageFooter(true);
      setPaperMargins('standard');
      setCardBorderStyle('double');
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
      notify(`تم إسناد المراجعة العشرية (${targetYear}) لـ ${targets.length} بطاقة جرد`, 'success');
    } catch (err) {
      console.error('Bulk decennial review update failed:', err);
      notify('تعذر تحديث المراجعة العشرية جماعياً', 'error');
    } finally {
      setIsBulkUpdating(false);
    }
  };

  const handleBulkStatusUpdate = async (newStatus: 'functional' | 'maintenance' | 'broken') => {
    if (selectedIds.size === 0) return;
    const label = newStatus === 'functional' ? 'جيدة' : newStatus === 'maintenance' ? 'تحتاج صيانة' : 'عاطلة';
    const targets = effectivePrintableItems;
    if (targets.length === 0) return;
    setIsBulkUpdating(true);
    try {
      await Promise.all(targets.map(it => updateEquipment(it.id, { status: newStatus })));
      const targetIds = new Set(targets.map(t => t.id));
      setItems(prev => prev.map(it => targetIds.has(it.id) ? { ...it, status: label } : it));
      notify(`تم تحديث حالة ${targets.length} بطاقة إلى «${label}»`, 'success');
    } catch (err) {
      console.error('Bulk status update failed:', err);
      notify('تعذر تحديث حالة البطاقات المحددة', 'error');
    } finally {
      setIsBulkUpdating(false);
    }
  };

  const openQuickAddModal = () => {
    const numericSerials = items
      .map(it => getSerialNumeric(it.serialNumber))
      .filter(n => n > 0 && n < 99999999);
    const nextNum = numericSerials.length > 0 ? Math.max(...numericSerials) + 1 : items.length + 1;
    setNewCardForm({
      serialNumber: String(nextNum).padStart(3, '0'),
      name: '',
      type: 'other',
      foundationalInventory: new Date().getFullYear().toString(),
      decennialReview: academicYear || '2026/2027',
      totalQuantity: 1,
      price: '',
      supplier: '',
      location: 'مخبر الوسائل التعليمية',
      status: 'functional',
      notes: '',
    });
    setIsQuickAddOpen(true);
  };

  const handleSaveQuickAddCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCardForm.name.trim() || !newCardForm.serialNumber.trim()) {
      notify('يرجى إدخال رقم الجرد العام وتعيين الشيء', 'warning');
      return;
    }
    setIsSavingNewCard(true);
    try {
      const qty = Math.max(0, Number(newCardForm.totalQuantity) || 1);
      const created = await createEquipment({
        serialNumber: newCardForm.serialNumber.trim(),
        name: newCardForm.name.trim(),
        type: newCardForm.type,
        status: newCardForm.status,
        totalQuantity: qty,
        availableQuantity: newCardForm.status === 'functional' ? qty : 0,
        brokenQuantity: newCardForm.status === 'broken' ? qty : 0,
        registrationDate: newCardForm.foundationalInventory.trim(),
        foundationalInventory: newCardForm.foundationalInventory.trim(),
        decennialReview: newCardForm.decennialReview.trim(),
        price: newCardForm.price.trim(),
        source: newCardForm.supplier.trim(),
        supplier: newCardForm.supplier.trim(),
        location: newCardForm.location.trim(),
        notes: newCardForm.notes.trim(),
      });
      const statusLabel = newCardForm.status === 'functional' ? 'جيدة' : newCardForm.status === 'maintenance' ? 'تحتاج صيانة' : 'عاطلة';
      setItems(prev => [
        {
          id: created.id,
          serialNumber: created.serialNumber || newCardForm.serialNumber.trim(),
          name: created.smartNameAr || created.name || newCardForm.name.trim(),
          type: created.type || newCardForm.type,
          foundationalInventory: created.registrationDate || created.foundationalInventory || newCardForm.foundationalInventory.trim(),
          decennialReview: created.decennialReview || newCardForm.decennialReview.trim(),
          totalQuantity: created.totalQuantity ?? qty,
          supplier: created.source || created.supplier || newCardForm.supplier.trim(),
          price: created.price || newCardForm.price.trim(),
          location: created.location || newCardForm.location.trim(),
          exitDate: created.exitDate || '',
          status: statusLabel,
          notes: created.notes || newCardForm.notes.trim(),
        },
        ...prev.filter(p => p.id !== created.id),
      ]);
      setIsQuickAddOpen(false);
      notify(`تمت إضافة بطاقة الجرد «${newCardForm.name.trim()}» بنجاح`, 'success');
    } catch (err) {
      console.error('Quick add inventory card failed:', err);
      notify('تعذر حفظ بطاقة الجرد الجديدة', 'error');
    } finally {
      setIsSavingNewCard(false);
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
      title: 'بطاقات الجرد العام للوسائل والتجهيزات التعليمية',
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
        'سعر الوحدة': item.price || '—',
        'المصدر / الممون': item.supplier || '—',
        'مكان الحفظ والموقع': item.location || '—',
        'الحالة الوظيفية': item.status,
        'ملاحظات': item.notes || '—'
      }));

      const ws = XLSX.utils.json_to_sheet(dataToExport);
      ws['!cols'] = [
        { wch: 8 }, { wch: 16 }, { wch: 32 }, { wch: 16 }, 
        { wch: 16 }, { wch: 10 }, { wch: 14 }, { wch: 26 }, { wch: 22 }, 
        { wch: 16 }, { wch: 28 }
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'بطاقات الجرد');
      XLSX.writeFile(wb, `سجل_بطاقات_الجرد_${schoolName || 'المؤسسة'}_${new Date().toISOString().split('T')[0]}.xlsx`);
      notify(`تم تصدير ${effectivePrintableItems.length} بطاقة إلى Excel بنجاح`, 'success');
    } catch (e) {
      console.error('Excel export error:', e);
      notify('تعذر تصدير ملف Excel', 'error');
    }
  };

  // Export to CSV (UTF-8 BOM)
  const handleExportCsv = () => {
    try {
      const csv = buildInventoryCardsCsv(effectivePrintableItems);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `سجل_بطاقات_الجرد_${schoolName || 'المؤسسة'}_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      notify(`تم تصدير ${effectivePrintableItems.length} بطاقة بصيغة CSV`, 'success');
    } catch (e) {
      console.error('CSV export error:', e);
      notify('تعذر تصدير ملف CSV', 'error');
    }
  };

  const applyDidacticDefaultsToItem = (it: InventoryItem) => ({
    ...it,
    registryName: didacticDefaults.registryName.trim() || it.registryName || undefined,
    designationAr: didacticDefaults.designationAr.trim() || it.designationAr || undefined,
    designationFr: didacticDefaults.designationFr.trim() || it.designationFr || undefined,
    fichier: didacticDefaults.fichier.trim() || undefined,
    section: didacticDefaults.section.trim() || undefined,
    affectation: didacticDefaults.affectation.trim() || undefined,
  });

  // Export Standalone HTML Print Package
  const handleExportHtmlCards = () => {
    try {
      const effectiveScope: PrintScope = printModalMode === 'blank' ? 'single' : printScope;
      const isTableOut = effectiveScope === 'table';
      const exportItems = printModalMode === 'blank'
        ? [{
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
          }]
        : effectivePrintableItems.map(applyDidacticDefaultsToItem);
      downloadInventoryCardsHtml(
        {
          items: exportItems,
          paperFormat,
          printSides,
          printScope: effectiveScope,
          cardTemplate,
          directorate: directorate || globalSettings.institution.directorate,
          schoolName: schoolName || globalSettings.institution.school,
          commune: commune || globalSettings.institution.commune || '',
          academicYear: academicYear || globalSettings.institution.academicYear || '2026/2027',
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
          paperMargins,
          showDualCutLine,
          cardBorderStyle,
          versoRowDensity,
          orientation: globalSettings.layout.orientation,
          gutterMm: globalSettings.layout.gutterMm ?? 0,
          fontFamily: globalSettings.layout.fontFamily || 'Cairo',
          customScalePercent: globalSettings.layout.customScalePercent ?? 100,
          lineHeight: globalSettings.layout.lineHeight || 'normal',
          tableStriped: isTableOut ? (globalSettings.appearance.tableStriped ?? false) : false,
          compactRows: globalSettings.appearance.compactRows ?? false,
          highContrastBorders: globalSettings.appearance.highContrastBorders ?? false,
          printBackgrounds: globalSettings.appearance.printBackgrounds ?? true,
          watermark: globalSettings.appearance.watermark || 'none',
          customWatermarkText: globalSettings.appearance.customWatermarkText || '',
          headerStyle: globalSettings.institution.headerStyle || 'official',
          country: globalSettings.institution.country || 'الجمهورية الجزائرية الديمقراطية الشعبية',
          ministry: globalSettings.institution.ministry || 'وزارة التربية الوطنية',
          laboratory: globalSettings.institution.laboratory || 'مخبر العلوم الفيزيائية و العلوم الطبيعية',
          logoUrl: globalSettings.institution.customLogoUrl || '',
          showRepublicHeader: isTableOut ? (globalSettings.institution.showRepublicHeader ?? true) : false,
          showMinistry: isTableOut ? (globalSettings.institution.showMinistry ?? true) : false,
          showInstitutionDetails: globalSettings.institution.showInstitutionDetails !== false,
          showLogo: isTableOut ? Boolean(globalSettings.institution.showLogo) : false,
          showDate: isTableOut ? (globalSettings.institution.showDate ?? true) : false,
          showPrintDateTime: globalSettings.appearance.showPrintDateTime ?? true,
          customDisclaimer: '',
          showSignatures: globalSettings.signatures.showSignatures ?? true,
          showEconomist: true,
          economistTitle: 'المقتصد / مسير المصالح الاقتصادية',
          showLabManager: globalSettings.signatures.showLabManager ?? true,
          labManagerTitle: resolveActiveLabRank(jobTitle, globalSettings.signatures.labManagerTitle),
          nazirTitle: globalSettings.signatures.nazirTitle || 'الناظر (الختم والإمضاء)',
          showTeacher: globalSettings.signatures.showTeacher ?? false,
          teacherTitle: globalSettings.signatures.teacherTitle || 'الأستاذ المؤطر',
          showInspector: globalSettings.signatures.showInspector ?? false,
          inspectorTitle: globalSettings.signatures.inspectorTitle || 'مفتش المادة',
          showPrincipal: globalSettings.signatures.showPrincipal ?? true,
          principalTitle: globalSettings.signatures.principalTitle || 'مدير المؤسسة',
          reserveStampSpace: globalSettings.signatures.reserveStampSpace ?? false,
          includeCardSignatures: false,
        },
        `بطاقات_الجرد_${schoolName || 'المؤسسة'}_${paperFormat}.html`
      );
      notify('تم تنزيل ملف بطاقات الجرد الجاهز للطباعة (HTML)', 'success');
    } catch (e) {
      console.error('HTML export error:', e);
      notify('تعذر تنزيل بطاقات الجرد بصيغة HTML', 'error');
    }
  };

  // Build complete print options payload from current registry filters & settings
  const buildInventoryPrintOptions = (scope: PrintScope = printScope, item?: InventoryItem) => {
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

    let targetItems: InventoryItem[];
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
      targetItems = effectivePrintableItems.map(applyDidacticDefaultsToItem);
    } else {
      const found = selectedSingleItemId ? effectivePrintableItems.find(i => i.id === selectedSingleItemId) : null;
      const single = item || found || (effectivePrintableItems[selectedPreviewIndex] ? effectivePrintableItems[selectedPreviewIndex] : printingItem || effectivePrintableItems[0]);
      targetItems = single ? [applyDidacticDefaultsToItem(single)] : [];
    }

    const effectiveScope: PrintScope = printModalMode === 'blank' ? 'single' : scope;
    const isTableOut = effectiveScope === 'table';
    return {
      items: targetItems,
      paperFormat,
      printSides,
      printScope: effectiveScope,
      cardTemplate,
      directorate: directorate || globalSettings.institution.directorate,
      schoolName: schoolName || globalSettings.institution.school,
      commune: commune || globalSettings.institution.commune || '',
      academicYear: academicYear || globalSettings.institution.academicYear || '2026/2027',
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
      paperMargins,
      showDualCutLine,
      cardBorderStyle,
      versoRowDensity,
      orientation: globalSettings.layout.orientation,
      gutterMm: globalSettings.layout.gutterMm ?? 0,
      fontFamily: globalSettings.layout.fontFamily || 'Cairo',
      customScalePercent: globalSettings.layout.customScalePercent ?? 100,
      lineHeight: globalSettings.layout.lineHeight || 'normal',
      tableStriped: isTableOut ? (globalSettings.appearance.tableStriped ?? false) : false,
      compactRows: globalSettings.appearance.compactRows ?? false,
      highContrastBorders: globalSettings.appearance.highContrastBorders ?? false,
      printBackgrounds: globalSettings.appearance.printBackgrounds ?? true,
      watermark: globalSettings.appearance.watermark || 'none',
      customWatermarkText: globalSettings.appearance.customWatermarkText || '',
      headerStyle: globalSettings.institution.headerStyle || 'official',
      country: globalSettings.institution.country || 'الجمهورية الجزائرية الديمقراطية الشعبية',
      ministry: globalSettings.institution.ministry || 'وزارة التربية الوطنية',
      laboratory: globalSettings.institution.laboratory || 'مخبر العلوم الفيزيائية و العلوم الطبيعية',
      logoUrl: globalSettings.institution.customLogoUrl || '',
      showRepublicHeader: isTableOut ? (globalSettings.institution.showRepublicHeader ?? true) : false,
      showMinistry: isTableOut ? (globalSettings.institution.showMinistry ?? true) : false,
      showInstitutionDetails: globalSettings.institution.showInstitutionDetails !== false,
      showLogo: isTableOut ? Boolean(globalSettings.institution.showLogo) : false,
      showDate: isTableOut ? (globalSettings.institution.showDate ?? true) : false,
      showPrintDateTime: globalSettings.appearance.showPrintDateTime ?? true,
      customDisclaimer: '',
      showSignatures: globalSettings.signatures.showSignatures ?? true,
      showEconomist: true,
      economistTitle: 'المقتصد / مسير المصالح الاقتصادية',
      showLabManager: globalSettings.signatures.showLabManager ?? true,
      labManagerTitle: resolveActiveLabRank(jobTitle, globalSettings.signatures.labManagerTitle),
      nazirTitle: globalSettings.signatures.nazirTitle || 'الناظر (الختم والإمضاء)',
      showTeacher: globalSettings.signatures.showTeacher ?? false,
      teacherTitle: globalSettings.signatures.teacherTitle || 'الأستاذ المؤطر',
      showInspector: globalSettings.signatures.showInspector ?? false,
      inspectorTitle: globalSettings.signatures.inspectorTitle || 'مفتش المادة',
      showPrincipal: globalSettings.signatures.showPrincipal ?? true,
      principalTitle: globalSettings.signatures.principalTitle || 'مدير المؤسسة',
      reserveStampSpace: globalSettings.signatures.reserveStampSpace ?? false,
      includeCardSignatures: false,
    };
  };

  // Direct print trigger with specific scope
  const triggerPrint = async (scope: PrintScope = printScope, item?: InventoryItem) => {
    const printOpts = buildInventoryPrintOptions(scope, item);
    setIsPrinting(true);
    try {
      await printInventoryCards(printOpts);
    } catch (err) {
      console.warn('Iframe print error, falling back to window.print():', err);
      setTimeout(() => {
        window.print();
      }, 100);
    } finally {
      setIsPrinting(false);
    }
  };

  // Open & print in standalone browser tab
  const triggerPrintInNewTab = async (scope: PrintScope = printScope, item?: InventoryItem) => {
    const printOpts = buildInventoryPrintOptions(scope, item);
    setIsPrinting(true);
    try {
      await openInventoryCardsInNewTab({
        ...printOpts,
        standaloneToolbar: true,
        autoPrint: true,
      });
    } catch (err) {
      console.warn('Standalone tab print error:', err);
      notify('تعذر فتح التبويب المستقل للطباعة', 'error');
    } finally {
      setIsPrinting(false);
    }
  };

  const currentPreviewItem = filteredItems[selectedPreviewIndex] || filteredItems[0] || printingItem;

  useRegisterPageActions({
    pageId: 'inventory-cards',
    title: 'بطاقات الجرد',
    subtitle: `${effectivePrintableItems.length} بطاقة جاهزة • ${paperFormat}`,
    onPrintPreview: openBatchPreview,
    printPreviewLabel: 'معاينة البطاقات (النافذة المخصصة)',
    onDirectPrint: () => triggerPrint(printScope),
    directPrintLabel: 'طباعة مباشرة بالإعدادات المحددة',
    extraPrintItems: [
      {
        id: 'cards-new-tab',
        label: 'فتح في تبويب مستقل للطباعة',
        icon: 'print',
        tone: 'emerald',
        onClick: () => triggerPrintInNewTab(printScope),
      },
      {
        id: 'cards-official-262',
        label: 'بطاقة الجرد الرسمية (نموذج 2.6.2)',
        icon: 'cards',
        tone: 'primary',
        onClick: openDidacticCardPreview,
      },
      {
        id: 'cards-blank-form',
        label: 'استمارة بطاقة جرد فارغة للملء اليدوي',
        icon: 'template',
        tone: 'amber',
        onClick: openBlankPreview,
      },
      {
        id: 'cards-unified-table',
        label: 'معاينة السجل العام (A4 أفقي)',
        icon: 'preview',
        onClick: handleOpenUnifiedPreview,
      },
      {
        id: 'cards-table-modal',
        label: 'معاينة جدول السجل داخل نافذة البطاقات',
        icon: 'list',
        onClick: openTablePreview,
      },
      {
        id: 'cards-qr-center',
        label: 'مركز طباعة ملصقات QR',
        icon: 'sparkle',
        onClick: () => navigate(ROUTES.QR_PRINT_CENTER),
      },
    ],
    onExportExcel: handleExportExcel,
    exportExcelLabel: `تصدير Excel (${effectivePrintableItems.length} بطاقة)`,
    extraExportItems: [
      {
        id: 'cards-csv',
        label: 'تصدير CSV (UTF-8)',
        icon: 'download',
        onClick: handleExportCsv,
      },
      {
        id: 'cards-html',
        label: `تنزيل بطاقات الطباعة HTML (${paperFormat})`,
        icon: 'word',
        tone: 'amber',
        onClick: handleExportHtmlCards,
      },
    ],
  });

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
              ${printScope === 'table' && (globalSettings.layout.gutterMm ?? 0) > 0 ? `
              @page :left {
                margin-right: ${8 + (globalSettings.layout.gutterMm ?? 0)}mm;
                margin-left: 8mm;
              }
              @page :right {
                margin-left: ${8 + (globalSettings.layout.gutterMm ?? 0)}mm;
                margin-right: 8mm;
              }
              ` : ''}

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

              .pcard-front-wrap {
                padding-right: ${globalSettings.layout.gutterMm ?? 0}mm;
                padding-left: 0;
              }
              .pcard-back-wrap {
                padding-left: ${globalSettings.layout.gutterMm ?? 0}mm;
                padding-right: 0;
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
                  مخبر العلوم الفيزيائية و العلوم الطبيعية
                </div>
                <div className="text-center">
                  <div className="text-sm font-black whitespace-nowrap">الجمهورية الجزائرية الديمقراطية الشعبية</div>
                  <div className="text-xs font-bold">وزارة التربية الوطنية</div>
                  <div className="text-base font-black mt-1 underline decoration-double">بطاقات الجرد العام للوسائل التعليمية</div>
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
                <p className="mb-14">{resolveActiveLabRank(jobTitle, globalSettings.signatures.labManagerTitle)}</p>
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
              const isBlankFallback = printModalMode === 'blank' || (!item.name?.trim() && !item.registryName?.trim() && !item.serialNumber?.trim());
              const classification = !isBlankFallback
                ? resolveInventoryCardClassification(item, didacticDefaults)
                : null;
              const affectationVal = didacticDefaults.affectation.trim() || item.location || '';
              const lineBorderStyle = lineStyle === 'solid' ? 'border-solid' : 'border-dotted';

              return (
                <React.Fragment key={item.id}>
                  {/* --- RECTO (الوجه الأمامي) --- */}
                  {(printSides === 'both' || printSides === 'front') && (
                    <div className={`${paperFormat === 'A5' ? 'pcard-a5' : 'pcard-a4'} pcard-front-wrap`}>
                      <div className="flex flex-col h-full justify-between gap-1.5">
                        {includeOfficialHeader && (
                          <div className="border-b-2 border-[#2b3d22] pb-1 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 text-[6.8pt] font-bold">
                            <div className="text-right truncate">{formatSchoolWithCommune(schoolName, commune)}</div>
                            <div className="text-center font-black text-[#2b3d22] whitespace-nowrap">{globalSettings.institution.laboratory || 'مخبر العلوم الفيزيائية و العلوم الطبيعية'}</div>
                            <div className="text-left truncate">2.6.2</div>
                          </div>
                        )}

                        <div className="border border-black bg-[#f4f6f2] px-2.5 py-1 flex items-center justify-between">
                          <div className="text-[9.5pt] font-black">بطاقة جرد الوسائل التعليمية</div>
                          <div className="text-[7.5pt] font-extrabold" dir="ltr">FICHE D'INVENTAIRE</div>
                        </div>

                        {/* أ. الترويسة العلوية — En-tête supérieur (QR on left side in RTL) */}
                        <div className="border border-black px-2.5 py-2 text-[7.5pt] font-bold bg-white flex items-center justify-between gap-2.5">
                          <div className="flex-1 space-y-1.5">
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
                          {includeQrCode && !isBlankFallback && (
                            <div className="pr-2 flex flex-col items-center justify-center shrink-0" style={{ borderRight: '1.5px solid #000000' }}>
                              <QRCodeSVG value={`DZ-EDU-DIDACTIC:${item.serialNumber}:${item.name}`} size={28} />
                              <span className="text-[4.8pt] font-mono font-extrabold">QR</span>
                            </div>
                          )}
                        </div>

                        {/* ب. شريط الترقيم والختم — Identification et Cachet */}
                        <table className="w-full border-collapse border border-black text-center table-fixed">
                          <thead>
                            <tr>
                              <th className="bg-[#eef1ec] border border-black py-1 px-1 text-[6.5pt] font-extrabold w-[26%]">
                                الفهرس<span className="block text-[5.5pt] text-gray-700" dir="ltr">Fichier</span>
                              </th>
                              <th className="bg-[#eef1ec] border border-black py-1 px-1 text-[6.5pt] font-extrabold w-[28%]">
                                الفرع<span className="block text-[5.5pt] text-gray-700" dir="ltr">Section</span>
                              </th>
                              <th className="bg-[#eef1ec] border border-black py-1 px-1 text-[6.5pt] font-extrabold w-[21%]">
                                رقم الجرد<span className="block text-[5.5pt] text-gray-700" dir="ltr">N° d'inventaire</span>
                              </th>
                              <th className="bg-[#eef1ec] border border-black py-1 px-1 text-[6.5pt] font-extrabold w-[25%]">
                                ختم المؤسسة<span className="block text-[5.5pt] text-gray-700" dir="ltr">Cachet de l'établissement</span>
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td className="border border-black p-1 text-[6.5pt] font-black h-[38px] align-middle leading-tight">
                                {classification ? (
                                  <div className="flex flex-col items-center justify-center gap-0.5">
                                    <span>{classification.fichierAr}</span>
                                    <span className="text-[5.2pt] text-slate-700 font-bold">{classification.sectionsScopeAr}</span>
                                    {classification.fichierFr && (
                                      <span className="text-[5.2pt] text-gray-700 font-bold" dir="ltr">{classification.fichierFr}</span>
                                    )}
                                  </div>
                                ) : '............'}
                              </td>
                              <td className="border border-black p-1 text-[6.5pt] font-black h-[38px] align-middle leading-tight">
                                {classification ? (
                                  <div className="flex flex-col items-center justify-center gap-0.5">
                                    <span>{classification.sectionAr}</span>
                                    {classification.sectionFr && (
                                      <span className="text-[5.2pt] text-gray-700 font-bold" dir="ltr">{classification.sectionFr}</span>
                                    )}
                                  </div>
                                ) : '............'}
                              </td>
                              <td className="border border-black p-1 text-[9pt] font-black font-mono h-[38px] align-middle">
                                {isBlankFallback ? '............' : item.serialNumber}
                              </td>
                              <td className="border border-black p-1 h-[38px] align-middle text-center" />
                            </tr>
                          </tbody>
                        </table>

                        <div className="border border-black bg-white flex-1 flex flex-col">
                          <div className="bg-[#eef1ec] border-b border-black px-2 py-0.5 flex items-center justify-between text-[7pt] font-black">
                            <span>التعيين / DÉSIGNATION</span>
                            <span className="text-[5.8pt] font-bold text-gray-700">(أحرف طباعية كبيرة / Lettres Capitales d'Imprimerie)</span>
                          </div>
                          <div className="p-2 flex-1 flex flex-col justify-center">
                            {isBlankFallback ? (
                              <div className="w-full space-y-1.5">
                                <div className="flex items-baseline gap-1.5">
                                  <span className="text-[5.5pt] font-bold text-slate-600 whitespace-nowrap">التسمية حسب سجل الجرد العام (تعيين الشيء):</span>
                                  <div className={`flex-1 border-b ${lineBorderStyle} border-gray-600 h-3`} />
                                </div>
                                <div className="flex items-baseline gap-1.5">
                                  <span className="text-[5.5pt] font-bold text-slate-600 whitespace-nowrap">التسمية المعتمدة (عربي):</span>
                                  <div className={`flex-1 border-b ${lineBorderStyle} border-gray-600 h-3`} />
                                </div>
                                <div className="flex items-baseline gap-1.5">
                                  <span className="text-[5.5pt] font-bold text-slate-600 whitespace-nowrap">التسمية بالفرنسية:</span>
                                  <div className={`flex-1 border-b ${lineBorderStyle} border-gray-600 h-3`} />
                                </div>
                              </div>
                            ) : (() => {
                              const desig = resolveInventoryCardDesignations({
                                ...item,
                                registryName: didacticDefaults.registryName.trim() || item.registryName,
                                designationAr: didacticDefaults.designationAr.trim() || item.designationAr,
                                designationFr: didacticDefaults.designationFr.trim() || item.designationFr,
                              });
                              return (
                                <div className="w-full flex flex-col gap-0.5">
                                  <div className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-1.5">
                                    <span className="text-[5.5pt] font-bold text-slate-600 whitespace-nowrap">التسمية حسب سجل الجرد العام (تعيين الشيء):</span>
                                    <div dir="auto" className="font-bold text-[7.5pt] text-slate-800 text-right leading-tight">
                                      {desig.registryName}
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-1.5 border-t border-dotted border-slate-300 pt-0.5">
                                    <span className="text-[5.5pt] font-bold text-slate-600 whitespace-nowrap">التسمية المعتمدة (عربي):</span>
                                    <div dir="rtl" className="font-black text-[8.5pt] text-right leading-tight">
                                      {desig.approvedAr}
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-1.5 border-t border-dotted border-slate-300 pt-0.5">
                                    <span className="text-[5.5pt] font-bold text-slate-600 whitespace-nowrap">التسمية بالفرنسية:</span>
                                    <div dir="ltr" className="font-extrabold uppercase text-[7.5pt] text-gray-800 text-left leading-tight">
                                      {desig.fr}
                                    </div>
                                  </div>
                                </div>
                              );
                            })()}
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
                    <div className={`${paperFormat === 'A5' ? 'pcard-a5' : 'pcard-a4'} pcard-back-wrap`}>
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
              <p className="text-xs font-bold text-secondary">مخبر العلوم الفيزيائية و العلوم الطبيعية</p>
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
              {t('inventory_cards.registry_title', 'بطاقات الجرد - مخبر الوسائل التعليمية')}
            </h2>
          </div>
        </header>

        {/* Grouped Action Toolbar + Search & Filters */}
        <div className="space-y-3 mb-6 no-print">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Primary CTA: Quick Add Card */}
              <button
                type="button"
                onClick={openQuickAddModal}
                className="group flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-xl font-black shadow-sm hover:bg-primary/90 transition-colors text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus size={17} className="group-hover:rotate-90 transition-transform duration-300" />
                <span>بطاقة جرد جديدة</span>
              </button>

              <button
                type="button"
                onClick={() => setIsPrintOptionsOpen(prev => !prev)}
                aria-expanded={isPrintOptionsOpen}
                className={cn(
                  "flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border font-black text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0",
                  isPrintOptionsOpen
                    ? "bg-amber-600 text-white border-amber-600"
                    : "bg-surface-container-low text-on-surface/85 border-outline/15 hover:bg-surface hover:text-primary"
                )}
                title="فتح وإغلاق لوحة خيارات وإعدادات البطاقات (الصيغة والوجهين)"
              >
                <SlidersHorizontal size={15} />
                <span>خيارات البطاقة والورق</span>
                <span className={cn("text-[10px] font-mono opacity-75", isPrintOptionsOpen ? "text-white" : "text-primary")}>
                  ({paperFormat})
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate(ROUTES.EQUIPMENT)}
                className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface/75 hover:text-primary border border-outline/15 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="الانتقال إلى سجل الوسائل التعليمية الشامل لإدارة التجهيزات والصيانة"
              >
                <ExternalLink size={14} />
                <span>سجل الوسائل التعليمية</span>
              </button>

              <PageActionsSlot
                buttonClassName="px-3.5 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface text-primary border border-outline/15 font-black text-xs"
              />
            </div>
          </div>

          {/* Search, Sort & Metadata Filters Row */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
            <div className="relative md:col-span-5 group">
              <Search className={cn("absolute top-1/2 -translate-y-1/2 text-primary/45 group-focus-within:text-primary transition-colors", i18n.language === 'ar' ? 'right-3.5' : 'left-3.5')} size={16} />
              <input
                type="text"
                placeholder={t('inventory_cards.search_placeholder', 'بحث بالرقم، التعيين، الممون أو الموقع...')}
                className={cn(
                  "w-full py-2.5 bg-surface-container-low border border-outline/15 focus:border-primary/40 focus:bg-surface rounded-xl font-bold text-xs transition-all outline-none",
                  i18n.language === 'ar' ? "pr-10 pl-3" : "pl-10 pr-3"
                )}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="md:col-span-3 flex items-center gap-1.5 bg-surface-container-low px-3 py-2 rounded-xl border border-outline/15">
              <ArrowUpDown size={14} className="text-primary shrink-0" />
              <select
                aria-label="فرز السجل"
                className="w-full bg-transparent border-none text-xs font-bold text-on-surface focus:ring-0 cursor-pointer outline-none"
                value={`${sortField}_${sortDirection}`}
                onChange={(e) => {
                  const val = e.target.value;
                  const [field, dir] = val.split('_') as [SortField, SortDirection];
                  setSortField(field);
                  setSortDirection(dir);
                }}
              >
                <option value="serialNumber_asc">ترتيب: رقم الجرد (1 ← 99)</option>
                <option value="serialNumber_desc">ترتيب: رقم الجرد (99 ← 1)</option>
                <option value="name_asc">ترتيب: التسمية (أ ← ي)</option>
                <option value="name_desc">ترتيب: التسمية (ي ← أ)</option>
                <option value="foundationalInventory_desc">ترتيب: الجرد التأسيسي (الأحدث)</option>
                <option value="foundationalInventory_asc">ترتيب: الجرد التأسيسي (الأقدم)</option>
                <option value="totalQuantity_desc">ترتيب: الكمية (الأكبر)</option>
                <option value="totalQuantity_asc">ترتيب: الكمية (الأصغر)</option>
                <option value="supplier_asc">ترتيب: الممون</option>
                <option value="status_asc">ترتيب: الحالة</option>
              </select>
            </div>

            <div className="md:col-span-2 flex items-center gap-1.5 bg-surface-container-low px-3 py-2 rounded-xl border border-outline/15">
              <Building2 size={14} className="text-primary/70 shrink-0" />
              <select
                aria-label="تصفية حسب الممون"
                className="w-full bg-transparent border-none text-xs font-bold text-on-surface focus:ring-0 cursor-pointer outline-none"
                value={supplierFilter}
                onChange={(e) => setSupplierFilter(e.target.value)}
              >
                <option value="all">كل الممونين</option>
                {supplierOptions.map(sup => (
                  <option key={sup} value={sup}>{sup}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 flex items-center gap-1.5">
              <div className="flex-1 flex items-center gap-1.5 bg-surface-container-low px-3 py-2 rounded-xl border border-outline/15">
                <MapPin size={14} className="text-primary/70 shrink-0" />
                <select
                  aria-label="تصفية حسب الموقع"
                  className="w-full bg-transparent border-none text-xs font-bold text-on-surface focus:ring-0 cursor-pointer outline-none"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                >
                  <option value="all">كل المواقع</option>
                  {locationOptions.map(loc => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-2.5 py-2 rounded-xl bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 text-xs font-black cursor-pointer whitespace-nowrap shrink-0"
                  title="مسح جميع الفلاتر"
                >
                  مسح
                </button>
              )}
            </div>
          </div>
        </div>

        {/* =========================================================================
            EXPANDABLE PRINT OPTIONS PANEL (لوحة خيارات الطباعة الرسمية — تبويبات مستقلة)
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
              <div className="bg-gradient-to-br from-surface-container-low to-surface-container p-5 md:p-6 rounded-3xl border-2 border-amber-500/30 shadow-xl space-y-5">
                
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
                        {activeFormatCaps.paperLabel} ({activeFormatCaps.dimensionsMm})
                        {' · '}
                        {selectedIds.size > 0
                          ? `نطاق مخصص: ${effectivePrintableItems.length} تجهيز`
                          : `${effectivePrintableItems.length} تجهيز جاهز`}
                        {' · '}
                        {printMetrics.pagesCount} صفحة ({printMetrics.sheetsNeeded} ورقة)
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

                {/* Independent Tab Bar (تبويب مستقل لخيارات الطباعة) */}
                <div
                  role="tablist"
                  aria-label="تبويبات خيارات الطباعة"
                  className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-surface p-1.5 rounded-2xl border border-outline/15"
                >
                  {[
                    { id: 'scope_paper', label: '1. النطاق ومقاس الورق', sub: `${activeFormatCaps.dimensionsMm}`, icon: Layers },
                    { id: 'appearance', label: '2. المظهر والحبر والخطوط', sub: `${colorMode === 'color' ? 'ملون' : colorMode === 'grayscale' ? 'رمادي' : 'أبيض/أسود'} · ${activeFormatCaps.financeRowHeightPx[financialTableHeight]}px`, icon: Droplet },
                    { id: 'auth', label: '3. التوثيق والختم والترقيم', sub: includeQrCode ? `QR ${activeFormatCaps.qrSizePx}px` : 'بدون QR', icon: Stamp },
                    { id: 'fields', label: '4. تخصيص حقول البطاقة', sub: didacticDefaults.fichier || didacticDefaults.section || didacticDefaults.affectation ? 'مخصص' : 'تلقائي', icon: Edit3 },
                  ].map((tab) => {
                    const TabIcon = tab.icon;
                    const active = activePrintTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActivePrintTab(tab.id as typeof activePrintTab)}
                        className={cn(
                          "px-3 py-2.5 rounded-xl text-right transition-all flex items-center justify-between gap-2 cursor-pointer border",
                          active
                            ? "bg-primary text-white border-primary shadow-sm"
                            : "bg-surface-container-low hover:bg-surface-container text-on-surface/80 border-transparent"
                        )}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <TabIcon size={15} className="shrink-0" />
                          <div className="min-w-0">
                            <div className="text-xs font-black truncate">{tab.label}</div>
                            <div className={cn("text-[10px] font-mono truncate", active ? "text-white/80" : "text-on-surface/55")}>
                              {tab.sub}
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Tab Panel 1: النطاق ومقاس الورق */}
                {activePrintTab === 'scope_paper' && (
                  <div role="tabpanel" className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-surface rounded-2xl border border-outline/10 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-primary flex items-center gap-1.5">
                          <Layers size={14} />
                          <span>نطاق الطباعة وتصفية التجهيزات:</span>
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

                      <div className="pt-2 border-t border-outline/10 space-y-1.5">
                        <span className="text-[11px] font-black text-on-surface/70 block">تصفية التجهيزات حسب الحالة:</span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 text-[10px]">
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

                    <div className="p-4 bg-surface rounded-2xl border border-outline/10 space-y-3">
                      {!activeFormatCaps.supportsCardOptions ? (
                        <>
                          <span className="text-xs font-black text-primary flex items-center gap-1.5">
                            <FileSpreadsheet size={14} />
                            <span>تخطيط جدول السجل العام ({activeFormatCaps.dimensionsMm}):</span>
                          </span>
                          <div className="p-3 rounded-xl bg-primary/5 border border-primary/15 space-y-1.5 text-[11px]">
                            <div className="font-black text-primary">مقاس A4 أفقي (Landscape)</div>
                            <p className="text-on-surface/70 leading-relaxed">
                              يطبع الأعمدة التسعة الظاهرة في سجل الصفحة وفق الترتيب والبحث الحالي.
                            </p>
                            <div className="pt-1 font-bold text-on-surface/80">
                              عدد السطور الجاهزة: <span className="font-mono text-primary">{printableItems.length}</span> سطر
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="pb-1 border-b border-outline/10 flex items-center justify-between">
                            <span className="text-xs font-black text-primary flex items-center gap-1.5">
                              <FileText size={14} />
                              <span>مقاس الورق والوجهين:</span>
                            </span>
                            <span className="text-[10px] font-mono font-bold text-primary">{activeFormatCaps.dimensionsMm}</span>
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

                          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-outline/10">
                            <div className="space-y-1">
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
                                      "py-1.5 px-1 rounded-lg text-[10.5px] font-bold border transition-all text-center cursor-pointer",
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

                            <div className="space-y-1">
                              <span className="text-[11px] font-black text-on-surface/70 block">عدد النسخ:</span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setCopies(prev => Math.max(1, prev - 1))}
                                  className="w-8 h-8 rounded-lg bg-surface-container-low hover:bg-surface-container border border-outline/15 font-black text-xs cursor-pointer flex items-center justify-center"
                                >
                                  -
                                </button>
                                <span className="flex-1 text-center font-mono font-black text-xs">{copies}</span>
                                <button
                                  type="button"
                                  onClick={() => setCopies(prev => Math.min(99, prev + 1))}
                                  className="w-8 h-8 rounded-lg bg-surface-container-low hover:bg-surface-container border border-outline/15 font-black text-xs cursor-pointer flex items-center justify-center"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          </div>
                        </>
                      )}

                      {/* Paper Margins (compatible with all formats) */}
                      <div className="pt-2 border-t border-outline/10 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-black text-on-surface/75">هوامش الورقة (نسبة لـ {activeFormatCaps.paperLabel}):</span>
                          <span className="text-[10px] font-mono font-bold text-primary">{activeFormatCaps.marginMm[paperMargins]}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { id: 'narrow', label: 'ضيق' },
                            { id: 'standard', label: 'قياسي' },
                            { id: 'wide', label: 'واسع' },
                          ].map(m => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => setPaperMargins(m.id as PaperMargins)}
                              className={cn(
                                "py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer transition-colors",
                                paperMargins === m.id
                                  ? "bg-primary text-white border-primary"
                                  : "bg-surface-container-low border-outline/15 text-on-surface/75"
                              )}
                            >
                              {m.label} ({activeFormatCaps.marginMm[m.id as PaperMargins]})
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Dual cut line toggle only when A4_DUAL */}
                      {activeFormatCaps.supportsCutLine && (
                        <label className="flex items-center justify-between p-2 rounded-xl bg-primary/5 border border-primary/20 text-xs font-bold text-primary cursor-pointer">
                          <span>إظهار خط القص الفاصل بين البطاقتين (A5)</span>
                          <input
                            type="checkbox"
                            checked={showDualCutLine}
                            onChange={(e) => setShowDualCutLine(e.target.checked)}
                            className="rounded text-primary focus:ring-primary h-4 w-4"
                          />
                        </label>
                      )}
                    </div>
                  </div>
                )}

                {/* Tab Panel 2: المظهر والحبر والخطوط */}
                {activePrintTab === 'appearance' && (
                  <div role="tabpanel" className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-surface rounded-2xl border border-outline/10 space-y-3">
                      <span className="text-xs font-black text-primary flex items-center gap-1.5">
                        <Droplet size={14} />
                        <span>نمط التعبئة والألوان:</span>
                      </span>

                      {activeFormatCaps.supportsCardOptions && (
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

                      {activeFormatCaps.supportsCardOptions && printModalMode === 'blank' && (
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
                    </div>

                    <div className="p-4 bg-surface rounded-2xl border border-outline/10 space-y-3">
                      <span className="text-xs font-black text-primary block">
                        الأحجام والخطوط المتناسبة مع ({activeFormatCaps.paperLabel}):
                      </span>

                      {activeFormatCaps.supportsCardOptions ? (
                        <>
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-[11px] font-bold">
                              <span>نمط الإطار الخارجي للبطاقة:</span>
                            </div>
                            <div className="grid grid-cols-3 gap-1.5">
                              {[
                                { id: 'classic', label: 'كلاسيكي' },
                                { id: 'double', label: 'مزدوج رسمي' },
                                { id: 'minimal', label: 'خفيف 1px' },
                              ].map(bs => (
                                <button
                                  key={bs.id}
                                  type="button"
                                  onClick={() => setCardBorderStyle(bs.id as CardBorderStyle)}
                                  className={cn(
                                    "py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer transition-colors",
                                    cardBorderStyle === bs.id ? "bg-primary text-white border-primary" : "bg-surface-container-low border-outline/15 text-on-surface/75"
                                  )}
                                >
                                  {bs.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-1.5 pt-2 border-t border-outline/10">
                            <div className="flex items-center justify-between text-[11px] font-bold">
                              <span>مقياس خط البطاقة:</span>
                              <span className="font-mono text-primary">
                                {(activeFormatCaps.baseFontPt * (printFontScale === 'compact' ? 0.93 : printFontScale === 'large' ? 1.08 : 1)).toFixed(1)}pt
                              </span>
                            </div>
                            <div className="grid grid-cols-3 gap-1.5">
                              {[
                                { id: 'compact', label: 'مضغوط' },
                                { id: 'normal', label: 'قياسي' },
                                { id: 'large', label: 'واضح +' }
                              ].map(fs => (
                                <button
                                  key={fs.id}
                                  type="button"
                                  onClick={() => setPrintFontScale(fs.id as PrintFontScale)}
                                  className={cn(
                                    "py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer transition-colors",
                                    printFontScale === fs.id ? "bg-primary text-white border-primary" : "bg-surface-container-low border-outline/15 text-on-surface/75"
                                  )}
                                >
                                  {fs.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-1.5 pt-2 border-t border-outline/10">
                            <div className="flex items-center justify-between text-[11px] font-bold">
                              <span>ارتفاع صفوف القيد المالي (5 صفوف):</span>
                              <span className="font-mono text-primary">{activeFormatCaps.financeRowHeightPx[financialTableHeight]}px</span>
                            </div>
                            <div className="grid grid-cols-3 gap-1.5">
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
                                    "py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer transition-colors",
                                    financialTableHeight === h.id
                                      ? "bg-primary text-white border-primary"
                                      : "bg-surface-container-low border-outline/15 text-on-surface/75"
                                  )}
                                >
                                  {h.label} ({activeFormatCaps.financeRowHeightPx[h.id as FinancialTableHeight]}px)
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-1.5 pt-2 border-t border-outline/10">
                            <div className="flex items-center justify-between text-[11px] font-bold">
                              <span>كثافة أسطر الظهر الخلفي (Verso):</span>
                              <span className="font-mono text-primary">
                                {activeFormatCaps.versoRows[versoRowDensity].priseEnCharge}+{activeFormatCaps.versoRows[versoRowDensity].affectation}+{activeFormatCaps.versoRows[versoRowDensity].reforme} سطر
                              </span>
                            </div>
                            <div className="grid grid-cols-3 gap-1.5">
                              {[
                                { id: 'compact', label: 'مكثف' },
                                { id: 'standard', label: 'قياسي' },
                                { id: 'spacious', label: 'مريح' },
                              ].map(vd => (
                                <button
                                  key={vd.id}
                                  type="button"
                                  onClick={() => setVersoRowDensity(vd.id as VersoRowDensity)}
                                  className={cn(
                                    "py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer transition-colors",
                                    versoRowDensity === vd.id ? "bg-primary text-white border-primary" : "bg-surface-container-low border-outline/15 text-on-surface/75"
                                  )}
                                >
                                  {vd.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="p-3 rounded-xl bg-primary/5 border border-primary/15 text-xs text-on-surface/75 leading-relaxed">
                          في وضع <b>جدول السجل العام</b> يتم ضبط عرض الأعمدة وارتفاع الصفوف تلقائياً على صفحة A4 أفقية مع إمكانية تغيير نمط الألوان والهوامش.
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Tab Panel 3: التوثيق والختم والترقيم */}
                {activePrintTab === 'auth' && (
                  <div role="tabpanel" className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-surface rounded-2xl border border-outline/10 space-y-2.5 text-xs font-bold text-on-surface/80">
                      <span className="text-xs font-black text-primary flex items-center gap-1.5">
                        <Stamp size={14} />
                        <span>عناصر التوثيق والرمز المربع:</span>
                      </span>

                      {activeFormatCaps.supportsCardOptions ? (
                        <>
                          <label className="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer">
                            <span>الترويسة الرسمية للمؤسسة</span>
                            <input
                              type="checkbox"
                              checked={includeOfficialHeader}
                              onChange={(e) => setIncludeOfficialHeader(e.target.checked)}
                              className="rounded text-primary focus:ring-primary h-4 w-4"
                            />
                          </label>

                          <label className="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer">
                            <span className="flex items-center gap-1.5">
                              <QrCode size={14} className="text-primary" />
                              <span>رمز QR (يسار الترويسة العلوية) · {activeFormatCaps.qrSizePx}px</span>
                            </span>
                            <input
                              type="checkbox"
                              checked={includeQrCode}
                              onChange={(e) => setIncludeQrCode(e.target.checked)}
                              className="rounded text-primary focus:ring-primary h-4 w-4"
                            />
                          </label>

                          {includeQrCode && (
                            <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-surface-container-low">
                              <span className="text-[11px] font-bold text-on-surface/75">تفاصيل بيانات QR:</span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setQrPayloadMode('short')}
                                  className={cn(
                                    "px-2.5 py-1 rounded-lg text-[10.5px] font-black border cursor-pointer",
                                    qrPayloadMode === 'short' ? "bg-primary text-white border-primary" : "bg-surface border-outline/15"
                                  )}
                                >
                                  مختصر
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setQrPayloadMode('full')}
                                  className={cn(
                                    "px-2.5 py-1 rounded-lg text-[10.5px] font-black border cursor-pointer",
                                    qrPayloadMode === 'full' ? "bg-primary text-white border-primary" : "bg-surface border-outline/15"
                                  )}
                                >
                                  شامل
                                </button>
                              </div>
                            </div>
                          )}
                        </>
                      ) : (
                        <label className="flex items-center justify-between p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary transition-colors cursor-pointer">
                          <span>تضمين خانة الناظر (الختم والإمضاء)</span>
                          <input
                            type="checkbox"
                            checked={includeSupervisorStamp}
                            onChange={(e) => setIncludeSupervisorStamp(e.target.checked)}
                            className="rounded text-primary focus:ring-primary h-4 w-4"
                          />
                        </label>
                      )}
                    </div>

                    <div className="p-4 bg-surface rounded-2xl border border-outline/10 space-y-2.5 text-xs font-bold text-on-surface/80">
                      <span className="text-xs font-black text-primary block">الترقيم وترتيب الوجهين:</span>

                      {activeFormatCaps.supportsDuplexOrdering && printSides === 'both' && (
                        <div className="p-2.5 rounded-xl bg-surface-container-low space-y-1.5">
                          <span className="text-[11px] font-bold text-on-surface/75 block">ترتيب الوجهين (للطباعة اليدوية أو الآلية):</span>
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => setDuplexOrder('interleaved')}
                              className={cn(
                                "py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer",
                                duplexOrder === 'interleaved' ? "bg-primary text-white border-primary" : "bg-surface border-outline/15"
                              )}
                            >
                              متسلسل (أمام / خلف)
                            </button>
                            <button
                              type="button"
                              onClick={() => setDuplexOrder('front_then_back')}
                              className={cn(
                                "py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer",
                                duplexOrder === 'front_then_back' ? "bg-primary text-white border-primary" : "bg-surface border-outline/15"
                              )}
                            >
                              يدوي (أمام ← خلف)
                            </button>
                          </div>
                        </div>
                      )}

                      <label className="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer">
                        <span>ترقيم الصفحات وتاريخ الطباعة أسفل الورقة</span>
                        <input
                          type="checkbox"
                          checked={includePageFooter}
                          onChange={(e) => setIncludePageFooter(e.target.checked)}
                          className="rounded text-primary focus:ring-primary h-4 w-4"
                        />
                      </label>
                    </div>
                  </div>
                )}

                {/* Tab Panel 4: تخصيص حقول البطاقة */}
                {activePrintTab === 'fields' && (
                  <div role="tabpanel" className="p-4 bg-surface rounded-2xl border border-outline/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-primary">
                        تعبئة افتراضية للتعيين والفهرس والفرع (منشور 13 ديسمبر 1963 — TE SD 10 N 2145):
                      </span>
                      <button
                        type="button"
                        onClick={() => setDidacticDefaults({ registryName: '', designationAr: '', designationFr: '', fichier: '', section: '', affectation: '' })}
                        className="text-xs font-bold text-on-surface/60 hover:text-error cursor-pointer"
                      >
                        إعادة ضبط الحقول
                      </button>
                    </div>
                    {printScope === 'table' ? (
                      <p className="text-xs text-on-surface/65">
                        هذه الحقول مخصصة لنماذج بطاقات الوسائل التعليمية الفردية والمزدوجة (A5 / A4 / A4 مزدوج).
                      </p>
                    ) : (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <input
                            type="text"
                            placeholder="التسمية حسب سجل الجرد العام (تعيين الشيء)"
                            value={didacticDefaults.registryName}
                            onChange={(e) => setDidacticDefaults(prev => ({ ...prev, registryName: e.target.value }))}
                            className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs font-bold outline-none focus:border-primary"
                          />
                          <input
                            type="text"
                            dir="rtl"
                            placeholder="التسمية المعتمدة (عربي)"
                            value={didacticDefaults.designationAr}
                            onChange={(e) => setDidacticDefaults(prev => ({ ...prev, designationAr: e.target.value }))}
                            className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs font-bold outline-none focus:border-primary"
                          />
                          <input
                            type="text"
                            dir="ltr"
                            placeholder="DÉSIGNATION EN FRANÇAIS (CAPITALES)"
                            value={didacticDefaults.designationFr}
                            onChange={(e) => setDidacticDefaults(prev => ({ ...prev, designationFr: e.target.value }))}
                            className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs font-bold uppercase text-left outline-none focus:border-primary"
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <select
                            aria-label="الفهرس / Fichier"
                            value={
                              !didacticDefaults.fichier
                                ? ''
                                : Object.values(INVENTORY_CATEGORIES_1963).some((c) => c.displayBilingual === didacticDefaults.fichier)
                                  ? didacticDefaults.fichier
                                  : '__custom__'
                            }
                            onChange={(e) => {
                              const v = e.target.value;
                              if (v === '__custom__') return;
                              setDidacticDefaults(prev => {
                                const next = { ...prev, fichier: v };
                                if (v === INVENTORY_CATEGORIES_1963.B.displayBilingual) {
                                  next.section = SPECIAL_CATEGORY_SECTIONS_1963[0].displayBilingual;
                                } else if (v === INVENTORY_CATEGORIES_1963.D.displayBilingual && !prev.section) {
                                  next.section = SPECIAL_CATEGORY_SECTIONS_1963[1].displayBilingual;
                                }
                                return next;
                              });
                            }}
                            className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs font-bold outline-none focus:border-primary cursor-pointer"
                          >
                            <option value="">الفهرس / Fichier: تلقائي (الفئة جـ — C1 إلى C11+)</option>
                            {(['C', 'A', 'B', 'D'] as const).map((code) => {
                              const cat = INVENTORY_CATEGORIES_1963[code];
                              return (
                                <option key={cat.code} value={cat.displayBilingual}>
                                  {cat.dropdownLabel}
                                </option>
                              );
                            })}
                          </select>
                          <select
                            aria-label="الفرع / Section"
                            value={
                              !didacticDefaults.section
                                ? ''
                                : [
                                    ...CATEGORY_C_SECTIONS_1963,
                                    ...CATEGORY_A_SECTIONS_1963,
                                    ...SPECIAL_CATEGORY_SECTIONS_1963,
                                  ].some((s) => s.displayBilingual === didacticDefaults.section)
                                  ? didacticDefaults.section
                                  : '__custom__'
                            }
                            onChange={(e) => {
                              const v = e.target.value;
                              if (v === '__custom__') return;
                              setDidacticDefaults(prev => ({ ...prev, section: v }));
                            }}
                            className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs font-bold outline-none focus:border-primary cursor-pointer"
                          >
                            <option value="">الفرع / Section: تلقائي حسب التجهيز</option>
                            <optgroup label="الفئة (جـ) — الوسائل التعليمية (الأقسام C1 إلى C11+)">
                              {CATEGORY_C_SECTIONS_1963.map((sec) => (
                                <option key={sec.code} value={sec.displayBilingual}>
                                  {sec.dropdownLabel}
                                </option>
                              ))}
                            </optgroup>
                            <optgroup label="الفئة (أ) — الأثاث المعتاد (الأقسام A1 إلى A14)">
                              {CATEGORY_A_SECTIONS_1963.map((sec) => (
                                <option key={sec.code} value={sec.displayBilingual}>
                                  {sec.dropdownLabel}
                                </option>
                              ))}
                            </optgroup>
                            <optgroup label="الفئة (ب) والفئة (د) — المكتبة والورشات">
                              {SPECIAL_CATEGORY_SECTIONS_1963.map((sec) => (
                                <option key={sec.code} value={sec.displayBilingual}>
                                  {sec.dropdownLabel}
                                </option>
                              ))}
                            </optgroup>
                          </select>
                          <input
                            type="text"
                            placeholder="التخصيص / Affectation (اختياري)"
                            value={didacticDefaults.affectation}
                            onChange={(e) => setDidacticDefaults(prev => ({ ...prev, affectation: e.target.value }))}
                            className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs font-bold outline-none focus:border-primary"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Footer Action Buttons in Panel (Print & Format Actions Grouped) */}
                <div className="pt-4 border-t border-outline/10 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPreviewIndex(0);
                        setIsPreviewModalOpen(true);
                      }}
                      className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-black text-xs shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Eye size={14} />
                      <span>معاينة وتنسيق نموذج الطباعة</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => triggerPrint(printScope)}
                      disabled={isPrinting}
                      className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-white font-black text-xs shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                    >
                      {isPrinting ? (
                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <Printer size={14} />
                      )}
                      <span>طباعة فورية بالإعدادات الحالية</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => triggerPrintInNewTab(printScope)}
                      disabled={isPrinting}
                      className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                    >
                      <ExternalLink size={14} />
                      <span>الطباعة في تبويب مستقل</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => applySmartPreset('official_a5')}
                      className="px-3 py-2 rounded-xl bg-surface hover:bg-surface-container text-on-surface/75 border border-outline/15 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      إعادة ضبط الافتراضي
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

        {/* Interactive Single-Elevation KPI Filter Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6 no-print">
          {[
            {
              id: 'all' as const,
              label: t('inventory_cards.stat_total', 'إجمالي بطاقات الجرد'),
              sub: <>اكتمال البيانات: <span dir="ltr" className="font-mono">{stats.completionRate}%</span></>,
              value: stats.total,
              tone: 'text-primary',
              icon: Database,
            },
            {
              id: 'functional' as const,
              label: t('inventory_cards.stat_good', 'في حالة جيدة'),
              sub: 'تجهيزات صالحة للاستعمال',
              value: stats.good,
              tone: 'text-emerald-600 dark:text-emerald-400',
              icon: Package,
            },
            {
              id: 'maintenance' as const,
              label: t('inventory_cards.stat_maintenance', 'تحتاج صيانة'),
              sub: 'تتطلب فحصاً أو تصليحاً',
              value: stats.maintenance,
              tone: 'text-amber-600 dark:text-amber-400',
              icon: Package,
            },
            {
              id: 'broken' as const,
              label: t('inventory_cards.stat_broken', 'عاطلة / مفقودة'),
              sub: `${stats.incomplete} بطاقة ناقصة البيانات`,
              value: stats.broken,
              tone: 'text-rose-600 dark:text-rose-400',
              icon: Trash2,
            },
          ].map((stat) => {
            const active = statusFilter === stat.id;
            return (
              <button
                key={stat.id}
                type="button"
                onClick={() => setStatusFilter(stat.id)}
                className={cn(
                  "text-right p-4 rounded-2xl border transition-all cursor-pointer",
                  active
                    ? "bg-primary/[0.06] border-primary shadow-sm"
                    : "bg-surface-container-low border-outline/15 hover:border-primary/35"
                )}
              >
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-black text-on-surface/70">{stat.label}</span>
                  <stat.icon size={17} className={cn("shrink-0", stat.tone)} />
                </div>
                <div className={cn("text-2xl font-black tabular-nums", stat.tone)}>{stat.value}</div>
                <div className="text-[11px] font-bold text-on-surface/55 mt-1 tabular-nums">{stat.sub}</div>
              </button>
            );
          })}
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
            <div className="flex flex-wrap items-center gap-3 text-xs text-on-surface/75 font-bold tabular-nums">
              <span>الوحدات: <strong className="text-primary font-mono">{stats.totalUnits}</strong></span>
              <span aria-hidden="true" className="text-outline/30">·</span>
              <span>القيمة: <strong className="text-primary font-mono">{stats.totalValue > 0 ? `${Math.round(stats.totalValue).toLocaleString('ar-DZ')} دج` : '—'}</strong></span>
              <span aria-hidden="true" className="text-outline/30">·</span>
              <span>الطباعة: <strong className="text-primary font-mono">{printMetrics.pagesCount} ص / {printMetrics.sheetsNeeded} ورقة</strong></span>

              <div className="flex items-center gap-1 bg-surface p-0.5 rounded-lg border border-outline/10 shrink-0">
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
                  ? `تم تحديد ${selectedIds.size} تجهيز`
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
                  <div className="flex items-center gap-1 bg-surface-container-low p-0.5 rounded-lg border border-outline/15">
                    <span className="px-2 text-[11px] font-bold text-on-surface/60">تعيين الحالة:</span>
                    <button
                      type="button"
                      disabled={isBulkUpdating}
                      onClick={() => handleBulkStatusUpdate('functional')}
                      className="px-2 py-1 rounded-md text-[11px] font-black text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/15 cursor-pointer disabled:opacity-50"
                    >
                      جيدة
                    </button>
                    <button
                      type="button"
                      disabled={isBulkUpdating}
                      onClick={() => handleBulkStatusUpdate('maintenance')}
                      className="px-2 py-1 rounded-md text-[11px] font-black text-amber-700 dark:text-amber-400 hover:bg-amber-500/15 cursor-pointer disabled:opacity-50"
                    >
                      صيانة
                    </button>
                    <button
                      type="button"
                      disabled={isBulkUpdating}
                      onClick={() => handleBulkStatusUpdate('broken')}
                      className="px-2 py-1 rounded-md text-[11px] font-black text-rose-700 dark:text-rose-400 hover:bg-rose-500/15 cursor-pointer disabled:opacity-50"
                    >
                      عاطلة
                    </button>
                  </div>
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
                <th className={cn("text-center font-black text-xs uppercase tracking-wider no-print w-[112px]", tableDensity === 'compact' ? "py-2 px-1.5" : "p-3")}>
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
                          <button 
                            type="button"
                            onClick={() => triggerPrintInNewTab('single', item)}
                            title={`طباعة بطاقة «${item.name || item.serialNumber}» في تبويب مستقل`}
                            aria-label={`طباعة بطاقة «${item.name || item.serialNumber}» في تبويب مستقل`}
                            className="p-1 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 rounded-lg transition-colors border border-emerald-300/60 hover:border-emerald-500 cursor-pointer"
                          >
                            <ExternalLink size={14} />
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
        initialPaperMargins={paperMargins}
        initialShowDualCutLine={showDualCutLine}
        initialCardBorderStyle={cardBorderStyle}
        initialVersoRowDensity={versoRowDensity}
        initialDidacticOverrides={didacticDefaults}
        schoolInfo={{
          directorate: directorate || "",
          schoolName: schoolName || "",
          commune: commune || "",
          academicYear: academicYear || "2026/2027"
        }}
      />

      {/* Quick-Add Inventory Card Modal */}
      <AnimatePresence>
        {isQuickAddOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 rtl" dir="rtl" role="dialog" aria-modal="true" aria-labelledby="quick-add-card-title">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsQuickAddOpen(false)}
              className="absolute inset-0 bg-on-surface/35 backdrop-blur-sm"
            />
            <motion.form
              onSubmit={handleSaveQuickAddCard}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative bg-surface w-full max-w-2xl rounded-3xl shadow-2xl border border-outline/15 overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-outline/10 flex items-center justify-between bg-surface-container-low">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <Plus size={18} />
                  </div>
                  <div>
                    <h3 id="quick-add-card-title" className="text-base font-black text-primary">
                      إضافة بطاقة جرد جديدة
                    </h3>
                    <p className="text-[11px] font-bold text-on-surface/60">
                      يُحفظ التجهيز مباشرة في قاعدة بيانات العتاد وبطاقات الجرد
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsQuickAddOpen(false)}
                  className="p-2 rounded-xl text-on-surface/60 hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
                  aria-label="إغلاق النافذة"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <label className="space-y-1.5 block">
                  <span className="font-black text-on-surface/80">رقم الجرد العام *</span>
                  <input
                    type="text"
                    required
                    value={newCardForm.serialNumber}
                    onChange={(e) => setNewCardForm(prev => ({ ...prev, serialNumber: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-mono font-bold"
                    placeholder="مثال: 045"
                  />
                </label>

                <label className="space-y-1.5 block">
                  <span className="font-black text-on-surface/80">تعيين الشيء / التجهيز *</span>
                  <input
                    type="text"
                    required
                    value={newCardForm.name}
                    onChange={(e) => setNewCardForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold"
                    placeholder="مثال: راسم الاهتزاز المهبطي"
                  />
                </label>

                <label className="space-y-1.5 block">
                  <span className="font-black text-on-surface/80">الجرد التأسيسي</span>
                  <input
                    type="text"
                    value={newCardForm.foundationalInventory}
                    onChange={(e) => setNewCardForm(prev => ({ ...prev, foundationalInventory: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-mono font-bold"
                    placeholder="مثال: 2024"
                  />
                </label>

                <label className="space-y-1.5 block">
                  <span className="font-black text-on-surface/80">المراجعة العشرية</span>
                  <input
                    type="text"
                    value={newCardForm.decennialReview}
                    onChange={(e) => setNewCardForm(prev => ({ ...prev, decennialReview: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-mono font-bold"
                    placeholder="مثال: 2026/2027"
                  />
                </label>

                <label className="space-y-1.5 block">
                  <span className="font-black text-on-surface/80">الكمية</span>
                  <input
                    type="number"
                    min={1}
                    value={newCardForm.totalQuantity}
                    onChange={(e) => setNewCardForm(prev => ({ ...prev, totalQuantity: Math.max(1, Number(e.target.value) || 1) }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-mono font-bold"
                  />
                </label>

                <label className="space-y-1.5 block">
                  <span className="font-black text-on-surface/80">سعر الوحدة (دج)</span>
                  <input
                    type="text"
                    value={newCardForm.price}
                    onChange={(e) => setNewCardForm(prev => ({ ...prev, price: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-mono font-bold"
                    placeholder="مثال: 18500"
                  />
                </label>

                <label className="space-y-1.5 block">
                  <span className="font-black text-on-surface/80">المصدر / الممون</span>
                  <input
                    type="text"
                    value={newCardForm.supplier}
                    onChange={(e) => setNewCardForm(prev => ({ ...prev, supplier: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold"
                    placeholder="الديوان الوطني / مديرية التربية..."
                  />
                </label>

                <label className="space-y-1.5 block">
                  <span className="font-black text-on-surface/80">الموقع / التخصيص</span>
                  <input
                    type="text"
                    value={newCardForm.location}
                    onChange={(e) => setNewCardForm(prev => ({ ...prev, location: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold"
                  />
                </label>

                <label className="space-y-1.5 block">
                  <span className="font-black text-on-surface/80">الحالة الوظيفية</span>
                  <select
                    value={newCardForm.status}
                    onChange={(e) => setNewCardForm(prev => ({ ...prev, status: e.target.value as any }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold cursor-pointer"
                  >
                    <option value="functional">جيدة</option>
                    <option value="maintenance">تحتاج صيانة</option>
                    <option value="broken">عاطلة</option>
                  </select>
                </label>

                <label className="space-y-1.5 block">
                  <span className="font-black text-on-surface/80">تصنيف التجهيز</span>
                  <select
                    value={newCardForm.type}
                    onChange={(e) => setNewCardForm(prev => ({ ...prev, type: e.target.value as any }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold cursor-pointer"
                  >
                    <option value="other">عتاد ووسائل تعليمية</option>
                    <option value="tech">جهاز تقني / إلكتروني</option>
                  </select>
                </label>

                <label className="space-y-1.5 block sm:col-span-2">
                  <span className="font-black text-on-surface/80">ملاحظات</span>
                  <input
                    type="text"
                    value={newCardForm.notes}
                    onChange={(e) => setNewCardForm(prev => ({ ...prev, notes: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold"
                    placeholder="خصائص إضافية أو ملحقات التجهيز"
                  />
                </label>
              </div>

              <div className="px-6 py-4 border-t border-outline/10 bg-surface-container-low flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsQuickAddOpen(false);
                    navigate(ROUTES.EQUIPMENT);
                  }}
                  className="text-xs font-bold text-primary hover:underline cursor-pointer"
                >
                  فتح نموذج العتاد التفصيلي
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsQuickAddOpen(false)}
                    className="px-4 py-2 rounded-xl bg-surface border border-outline/15 text-xs font-black text-on-surface/75 hover:bg-surface-container cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingNewCard}
                    className="px-5 py-2 rounded-xl bg-primary text-white text-xs font-black shadow-sm hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
                  >
                    {isSavingNewCard ? 'جاري الحفظ...' : 'حفظ البطاقة'}
                  </button>
                </div>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

