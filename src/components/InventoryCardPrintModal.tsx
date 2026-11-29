import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Printer, 
  Download, 
  FileSpreadsheet, 
  X, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  FileText, 
  Edit3,
  Maximize2, 
  Minimize2, 
  Layers, 
  SlidersHorizontal, 
  ChevronRight, 
  ChevronLeft,
  Check,
  Info,
  Sliders,
  QrCode,
  ShieldCheck,
  Eye,
  Search,
  ArrowRight,
  ArrowLeft,
  Building2,
  Calendar,
  Package,
  Sparkles,
  ExternalLink,
  Save,
  Palette,
  PenTool
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import * as XLSX from 'xlsx';
import { 
  InventoryItemForPrint, 
  PaperFormat, 
  PrintSides, 
  PrintScope,
  PrintColorMode,
  InventoryCardTemplate,
  FinancialTableHeight,
  DuplexOrder,
  QrPayloadMode,
  PrintFontScale,
  PaperMargins,
  CardBorderStyle,
  VersoRowDensity,
  PrintOrientationOption,
  PrintFontFamilyOption,
  PrintLineHeightOption,
  PrintWatermarkOption,
  PrintHeaderStyleOption,
  getPaperFormatCapabilities,
  calculatePrintMetrics,
  getItemCategoryBilingual,
  printInventoryCards,
  openInventoryCardsInNewTab,
  downloadInventoryCardsHtml,
} from '../services/inventoryCardPrintService';
import { usePrintSettings } from '../context/PrintSettingsContext';
import { useSchool } from '../context/SchoolContext';
import { formatSchoolWithCommune, resolveActiveLabRank } from '../lib/utils';

interface InventoryCardPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: InventoryItemForPrint[];
  initialItem?: InventoryItemForPrint | null;
  initialScope?: PrintScope;
  initialMode?: 'filled' | 'blank';
  initialPaperFormat?: PaperFormat;
  initialPrintSides?: PrintSides;
  initialColorMode?: PrintColorMode;
  initialIncludeHeader?: boolean;
  initialIncludeQr?: boolean;
  initialIncludeSupervisorStamp?: boolean;
  initialCopies?: number;
  initialLineStyle?: 'dotted' | 'solid';
  initialFinancialTableHeight?: FinancialTableHeight;
  initialDuplexOrder?: DuplexOrder;
  initialQrPayloadMode?: QrPayloadMode;
  initialIncludePageFooter?: boolean;
  initialPrintFontScale?: PrintFontScale;
  initialPaperMargins?: PaperMargins;
  initialShowDualCutLine?: boolean;
  initialCardBorderStyle?: CardBorderStyle;
  initialVersoRowDensity?: VersoRowDensity;
  initialDidacticOverrides?: {
    fichier?: string;
    section?: string;
    characteristics?: string;
    accessories?: string;
    entryDate?: string;
    affectation?: string;
  };
  schoolInfo: {
    directorate: string;
    schoolName: string;
    commune: string;
    academicYear?: string;
  };
}

export default function InventoryCardPrintModal({
  isOpen,
  onClose,
  items,
  initialItem,
  initialScope = 'all',
  initialMode = 'filled',
  initialPaperFormat = 'A5',
  initialPrintSides = 'both',
  initialColorMode = 'color',
  initialIncludeHeader = true,
  initialIncludeQr = true,
  initialIncludeSupervisorStamp = true,
  initialCopies = 1,
  initialLineStyle = 'dotted',
  initialFinancialTableHeight = 'compact',
  initialDuplexOrder = 'interleaved',
  initialQrPayloadMode = 'short',
  initialIncludePageFooter = false,
  initialPrintFontScale = 'normal',
  initialPaperMargins = 'standard',
  initialShowDualCutLine = true,
  initialCardBorderStyle = 'classic',
  initialVersoRowDensity = 'standard',
  initialDidacticOverrides,
  schoolInfo
}: InventoryCardPrintModalProps) {
  const { settings: globalSettings, updateSettings, saveSettingsToCloud, isSaving } = usePrintSettings();
  const { jobTitle } = useSchool();

  // Modal display modes
  const [mode, setMode] = useState<'filled' | 'blank'>(initialMode);
  const cardTemplate: InventoryCardTemplate = 'bilingual_didactic';
  const [printScope, setPrintScope] = useState<PrintScope>(initialScope);
  const [paperFormat, setPaperFormat] = useState<PaperFormat>(initialPaperFormat);
  const [printSides, setPrintSides] = useState<PrintSides>(initialPrintSides);
  const [activeSide, setActiveSide] = useState<'front' | 'back'>('front');
  const [tablePreviewSide, setTablePreviewSide] = useState<'front' | 'back'>('front');
  const effectivePreviewSide: 'front' | 'back' = printScope === 'table' ? tablePreviewSide : activeSide;
  const [activeSettingsTab, setActiveSettingsTab] = useState<'page' | 'appearance' | 'watermark' | 'header' | 'signatures' | 'fields'>('page');

  // Optional custom bilingual card fields
  const [didacticOverrides, setDidacticOverrides] = useState<{
    fichier: string;
    section: string;
    characteristics: string;
    accessories: string;
    entryDate: string;
    affectation: string;
  }>({
    fichier: '',
    section: '',
    characteristics: '',
    accessories: '',
    entryDate: '',
    affectation: '',
  });

  // Selected item index for single card preview / navigation
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [itemSearchQuery, setItemSearchQuery] = useState('');

  // Viewport & Zoom controls
  const previewScrollRef = useRef<HTMLDivElement | null>(null);
  const [zoom, setZoom] = useState<number>(() => (initialScope === 'table' ? 78 : 100));
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showSettingsDrawer, setShowSettingsDrawer] = useState<boolean>(true);
  const [showPrintTips, setShowPrintTips] = useState<boolean>(false);
  const [saveFeedback, setSaveFeedback] = useState<string>('');

  useEffect(() => {
    setZoom(printScope === 'table' ? 78 : 100);
  }, [printScope]);

  useEffect(() => {
    if (previewScrollRef.current) {
      previewScrollRef.current.scrollTop = 0;
      previewScrollRef.current.scrollLeft = 0;
    }
  }, [printScope, paperFormat, activeSide, mode]);

  // Advanced print preferences (existing + ALL global Print Options Panel settings)
  const [copies, setCopies] = useState<number>(initialCopies);
  const [colorMode, setColorMode] = useState<PrintColorMode>(initialColorMode);
  const [isEconomical, setIsEconomical] = useState<boolean>(initialColorMode === 'grayscale');
  const [includeOfficialHeader, setIncludeOfficialHeader] = useState<boolean>(initialIncludeHeader);
  const [includeQrCode, setIncludeQrCode] = useState<boolean>(initialIncludeQr);
  const [includeStampBox, setIncludeStampBox] = useState<boolean>(true);
  const [includeSupervisorStamp, setIncludeSupervisorStamp] = useState<boolean>(initialIncludeSupervisorStamp);
  const [lineStyle, setLineStyle] = useState<'dotted' | 'solid'>(initialLineStyle);
  const [financialTableHeight, setFinancialTableHeight] = useState<FinancialTableHeight>(initialFinancialTableHeight);
  const [duplexOrder, setDuplexOrder] = useState<DuplexOrder>(initialDuplexOrder);
  const [qrPayloadMode, setQrPayloadMode] = useState<QrPayloadMode>(initialQrPayloadMode);
  const [includePageFooter, setIncludePageFooter] = useState<boolean>(initialIncludePageFooter);
  const [printFontScale, setPrintFontScale] = useState<PrintFontScale>(initialPrintFontScale);
  const [paperMargins, setPaperMargins] = useState<PaperMargins>(initialPaperMargins);
  const [showDualCutLine, setShowDualCutLine] = useState<boolean>(initialShowDualCutLine);
  const [cardBorderStyle, setCardBorderStyle] = useState<CardBorderStyle>(initialCardBorderStyle);
  const [versoRowDensity, setVersoRowDensity] = useState<VersoRowDensity>(initialVersoRowDensity);

  // Extended Layout, Gutter & Typography
  const [orientation, setOrientation] = useState<PrintOrientationOption>('auto');
  const [gutterMm, setGutterMm] = useState<number>(globalSettings.layout.gutterMm ?? 0);
  const [fontFamily, setFontFamily] = useState<PrintFontFamilyOption>(globalSettings.layout.fontFamily || 'Cairo');
  const [customScalePercent, setCustomScalePercent] = useState<number>(globalSettings.layout.customScalePercent ?? 100);
  const [lineHeight, setLineHeight] = useState<PrintLineHeightOption>(globalSettings.layout.lineHeight || 'normal');

  // Extended Appearance & Table Styling
  const [tableStriped, setTableStriped] = useState<boolean>(globalSettings.appearance.tableStriped ?? false);
  const [compactRows, setCompactRows] = useState<boolean>(globalSettings.appearance.compactRows ?? false);
  const [highContrastBorders, setHighContrastBorders] = useState<boolean>(globalSettings.appearance.highContrastBorders ?? false);
  const [printBackgrounds, setPrintBackgrounds] = useState<boolean>(globalSettings.appearance.printBackgrounds ?? true);

  // Watermark
  const [watermark, setWatermark] = useState<PrintWatermarkOption>(globalSettings.appearance.watermark || 'none');
  const [customWatermarkText, setCustomWatermarkText] = useState<string>(globalSettings.appearance.customWatermarkText || '');

  // Header & Institution Details
  const [headerStyle, setHeaderStyle] = useState<PrintHeaderStyleOption>(globalSettings.institution.headerStyle || 'official');
  const [showRepublicHeader, setShowRepublicHeader] = useState<boolean>(false);
  const [showMinistry, setShowMinistry] = useState<boolean>(false);
  const [showInstitutionDetails, setShowInstitutionDetails] = useState<boolean>(globalSettings.institution.showInstitutionDetails !== false);
  const [showLogo, setShowLogo] = useState<boolean>(false);
  const [showDate, setShowDate] = useState<boolean>(false);
  const [countryOverride, setCountryOverride] = useState<string>(globalSettings.institution.country || 'الجمهورية الجزائرية الديمقراطية الشعبية');
  const [ministryOverride, setMinistryOverride] = useState<string>(globalSettings.institution.ministry || 'وزارة التربية الوطنية');
  const [directorateOverride, setDirectorateOverride] = useState<string>(schoolInfo.directorate);
  const [schoolNameOverride, setSchoolNameOverride] = useState<string>(schoolInfo.schoolName);
  const [communeOverride, setCommuneOverride] = useState<string>(schoolInfo.commune);
  const [laboratoryOverride, setLaboratoryOverride] = useState<string>(globalSettings.institution.laboratory || 'مخبر العلوم الفيزيائية و العلوم الطبيعية');
  const [academicYearOverride, setAcademicYearOverride] = useState<string>(schoolInfo.academicYear || globalSettings.institution.academicYear || '2026/2027');
  const [customLogoUrl, setCustomLogoUrl] = useState<string>(globalSettings.institution.customLogoUrl || '');

  // Footer Extras
  const [showPrintDateTime, setShowPrintDateTime] = useState<boolean>(globalSettings.appearance.showPrintDateTime ?? true);
  const [customDisclaimer, setCustomDisclaimer] = useState<string>('');

  // Signatures & Stamps
  const [showSignatures, setShowSignatures] = useState<boolean>(globalSettings.signatures.showSignatures ?? true);
  const [includeCardSignatures, setIncludeCardSignatures] = useState<boolean>(false);
  const [showEconomist, setShowEconomist] = useState<boolean>(true);
  const [economistTitle, setEconomistTitle] = useState<string>('المقتصد / مسير المصالح الاقتصادية');
  const [showLabManager, setShowLabManager] = useState<boolean>(globalSettings.signatures.showLabManager ?? true);
  const [labManagerTitle, setLabManagerTitle] = useState<string>(resolveActiveLabRank(jobTitle, globalSettings.signatures.labManagerTitle));
  const [nazirTitle, setNazirTitle] = useState<string>(globalSettings.signatures.nazirTitle || 'الناظر (الختم والإمضاء)');
  const [showTeacher, setShowTeacher] = useState<boolean>(globalSettings.signatures.showTeacher ?? false);
  const [teacherTitle, setTeacherTitle] = useState<string>(globalSettings.signatures.teacherTitle || 'الأستاذ المؤطر');
  const [showInspector, setShowInspector] = useState<boolean>(globalSettings.signatures.showInspector ?? false);
  const [inspectorTitle, setInspectorTitle] = useState<string>(globalSettings.signatures.inspectorTitle || 'مفتش المادة');
  const [showPrincipal, setShowPrincipal] = useState<boolean>(globalSettings.signatures.showPrincipal ?? true);
  const [principalTitle, setPrincipalTitle] = useState<string>(globalSettings.signatures.principalTitle || 'مدير المؤسسة');
  const [reserveStampSpace, setReserveStampSpace] = useState<boolean>(globalSettings.signatures.reserveStampSpace ?? false);

  // Status
  const [isPrinting, setIsPrinting] = useState<boolean>(false);
  const [isExportingExcel, setIsExportingExcel] = useState<boolean>(false);

  // Initialize state when modal opens
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setPrintScope(initialScope);
      setPaperFormat(initialPaperFormat);
      setPrintSides(initialPrintSides);
      setColorMode(initialColorMode);
      setIsEconomical(initialColorMode === 'grayscale');
      setIncludeOfficialHeader(initialIncludeHeader);
      setIncludeQrCode(initialIncludeQr);
      setIncludeStampBox(true);
      setIncludeSupervisorStamp(initialIncludeSupervisorStamp);
      setCopies(initialCopies);
      setLineStyle(initialLineStyle);
      setFinancialTableHeight(initialFinancialTableHeight);
      setDuplexOrder(initialDuplexOrder);
      setQrPayloadMode(initialQrPayloadMode);
      setIncludePageFooter(initialIncludePageFooter || Boolean(globalSettings.appearance.showPageNumbers));
      setPrintFontScale(initialPrintFontScale);
      setPaperMargins(initialPaperMargins);
      setShowDualCutLine(initialShowDualCutLine);
      setCardBorderStyle(initialCardBorderStyle);
      setVersoRowDensity(initialVersoRowDensity);
      setOrientation('auto');
      setGutterMm(globalSettings.layout.gutterMm ?? 0);
      setTablePreviewSide('front');
      setFontFamily(globalSettings.layout.fontFamily || 'Cairo');
      setCustomScalePercent(globalSettings.layout.customScalePercent ?? 100);
      setLineHeight(globalSettings.layout.lineHeight || 'normal');
      setTableStriped(false);
      setCompactRows(globalSettings.appearance.compactRows ?? false);
      setHighContrastBorders(globalSettings.appearance.highContrastBorders ?? false);
      setPrintBackgrounds(globalSettings.appearance.printBackgrounds ?? true);
      setWatermark(globalSettings.appearance.watermark || 'none');
      setCustomWatermarkText(globalSettings.appearance.customWatermarkText || '');
      setHeaderStyle(globalSettings.institution.headerStyle || 'official');
      setShowRepublicHeader(initialScope === 'table' ? (globalSettings.institution.showRepublicHeader ?? true) : false);
      setShowMinistry(initialScope === 'table' ? (globalSettings.institution.showMinistry ?? true) : false);
      setShowInstitutionDetails(globalSettings.institution.showInstitutionDetails !== false);
      setShowLogo(initialScope === 'table' ? Boolean(globalSettings.institution.showLogo) : false);
      setShowDate(initialScope === 'table' ? (globalSettings.institution.showDate ?? true) : false);
      setCountryOverride(globalSettings.institution.country || 'الجمهورية الجزائرية الديمقراطية الشعبية');
      setMinistryOverride(globalSettings.institution.ministry || 'وزارة التربية الوطنية');
      setDirectorateOverride(schoolInfo.directorate || globalSettings.institution.directorate);
      setSchoolNameOverride(schoolInfo.schoolName || globalSettings.institution.school);
      setCommuneOverride(schoolInfo.commune || globalSettings.institution.commune || '');
      setLaboratoryOverride(globalSettings.institution.laboratory || 'مخبر العلوم الفيزيائية و العلوم الطبيعية');
      setAcademicYearOverride(schoolInfo.academicYear || globalSettings.institution.academicYear || '2026/2027');
      setCustomLogoUrl(globalSettings.institution.customLogoUrl || '');
      setShowPrintDateTime(globalSettings.appearance.showPrintDateTime ?? true);
      setCustomDisclaimer('');
      setShowSignatures(globalSettings.signatures.showSignatures ?? true);
      setIncludeCardSignatures(false);
      setShowLabManager(globalSettings.signatures.showLabManager ?? true);
      setLabManagerTitle(resolveActiveLabRank(jobTitle, globalSettings.signatures.labManagerTitle));
      setNazirTitle(globalSettings.signatures.nazirTitle || 'الناظر (الختم والإمضاء)');
      setShowTeacher(globalSettings.signatures.showTeacher ?? false);
      setTeacherTitle(globalSettings.signatures.teacherTitle || 'الأستاذ المؤطر');
      setShowInspector(globalSettings.signatures.showInspector ?? false);
      setInspectorTitle(globalSettings.signatures.inspectorTitle || 'مفتش المادة');
      setShowPrincipal(globalSettings.signatures.showPrincipal ?? true);
      setPrincipalTitle(globalSettings.signatures.principalTitle || 'مدير المؤسسة');
      setReserveStampSpace(globalSettings.signatures.reserveStampSpace ?? false);
      setDidacticOverrides({
        fichier: initialDidacticOverrides?.fichier || '',
        section: initialDidacticOverrides?.section || '',
        characteristics: initialDidacticOverrides?.characteristics || '',
        accessories: initialDidacticOverrides?.accessories || '',
        entryDate: initialDidacticOverrides?.entryDate || '',
        affectation: initialDidacticOverrides?.affectation || '',
      });
      if (initialItem && items.length > 0) {
        const found = items.findIndex(i => i.id === initialItem.id || i.serialNumber === initialItem.serialNumber);
        setSelectedIndex(found >= 0 ? found : 0);
      } else {
        setSelectedIndex(0);
      }
    }
  }, [
    isOpen, 
    initialItem, 
    initialScope, 
    initialMode,
    initialPaperFormat, 
    initialPrintSides, 
    initialColorMode, 
    initialIncludeHeader, 
    initialIncludeQr, 
    initialIncludeSupervisorStamp, 
    initialCopies,
    initialLineStyle,
    initialFinancialTableHeight,
    initialDuplexOrder,
    initialQrPayloadMode,
    initialIncludePageFooter,
    initialPrintFontScale,
    initialPaperMargins,
    initialShowDualCutLine,
    initialCardBorderStyle,
    initialVersoRowDensity,
    initialDidacticOverrides,
    items.length
  ]);

  // Current active item
  const currentItem: InventoryItemForPrint = useMemo(() => {
    if (items.length === 0) {
      return {
        id: 'dummy',
        serialNumber: '001/2026',
        name: 'مجهر ضوئي ثنائي العينية',
        foundationalInventory: 'تأسيسي 2024',
        decennialReview: 'عشرية 2025',
        totalQuantity: 4,
        supplier: 'الديوان الوطني للمطبوعات المدرسية',
        price: '45000.00 دج',
        location: 'مخبر العلوم الفيزيائية و العلوم الطبيعية - خزانة 02',
        status: 'جيدة',
        notes: 'معدات بصرية كاملة الملحقات'
      };
    }
    return items[selectedIndex] || items[0];
  }, [items, selectedIndex]);

  // Filtered items list for quick dropdown selection
  const filteredSearchItems = useMemo(() => {
    if (!itemSearchQuery.trim()) return items;
    const q = itemSearchQuery.toLowerCase();
    return items.filter(i => 
      i.name.toLowerCase().includes(q) || 
      i.serialNumber.toLowerCase().includes(q) ||
      (i.supplier && i.supplier.toLowerCase().includes(q))
    );
  }, [items, itemSearchQuery]);

  const isBlank = mode === 'blank';

  const formatCaps = useMemo(
    () => getPaperFormatCapabilities(paperFormat, isBlank ? 'single' : printScope),
    [paperFormat, printScope, isBlank]
  );

  const printMetrics = useMemo(() => calculatePrintMetrics({
    itemCount: items.length,
    paperFormat,
    printSides,
    printScope: isBlank ? 'single' : printScope,
    copies,
    isBlank,
  }), [items.length, paperFormat, printSides, printScope, copies, isBlank]);

  const applySmartPreset = (preset: 'official_a5' | 'eco_dual' | 'front_audit' | 'blank_batch') => {
    if (preset === 'official_a5') {
      setMode('filled');
      setPaperFormat('A5');
      setPrintSides('both');
      setColorMode('color');
      setIsEconomical(false);
      setIncludeOfficialHeader(true);
      setIncludeQrCode(true);
      setFinancialTableHeight('compact');
      setPaperMargins('standard');
      setCardBorderStyle('classic');
      setVersoRowDensity('standard');
      setCopies(1);
    } else if (preset === 'eco_dual') {
      setMode('filled');
      setPaperFormat('A4_DUAL');
      setPrintSides('both');
      setColorMode('grayscale');
      setIsEconomical(true);
      setFinancialTableHeight('compact');
      setDuplexOrder('front_then_back');
      setShowDualCutLine(true);
      setPaperMargins('narrow');
      setVersoRowDensity('compact');
    } else if (preset === 'front_audit') {
      setMode('filled');
      setPaperFormat('A4');
      setPrintSides('front');
      setColorMode('color');
      setIsEconomical(false);
      setIncludeQrCode(true);
      setQrPayloadMode('full');
      setIncludePageFooter(true);
      setPaperMargins('standard');
      setCardBorderStyle('double');
    } else if (preset === 'blank_batch') {
      setMode('blank');
      setPrintScope('single');
      setPaperFormat('A5');
      setPrintSides('both');
      setLineStyle('dotted');
      setFinancialTableHeight('compact');
      setCopies(10);
    }
  };

  // Build print payload honoring template, Print Options Panel settings & didactic overrides
  const buildPrintPayload = useCallback(() => {
    const mergeDidactic = (it: InventoryItemForPrint): InventoryItemForPrint => ({
      ...it,
      fichier: didacticOverrides.fichier.trim() || it.fichier,
      section: didacticOverrides.section.trim() || it.section,
      characteristics: didacticOverrides.characteristics.trim() || it.characteristics,
      accessories: didacticOverrides.accessories.trim() || it.accessories,
      entryDate: didacticOverrides.entryDate.trim() || it.entryDate,
      affectation: didacticOverrides.affectation.trim() || it.affectation,
    });

    let targetItems: InventoryItemForPrint[] = [];
    if (isBlank) {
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
        ...didacticOverrides,
      }];
    } else if (printScope === 'table' || printScope === 'all') {
      targetItems = items.map(mergeDidactic);
    } else {
      targetItems = [mergeDidactic(currentItem)];
    }

    return {
      items: targetItems,
      paperFormat,
      printSides,
      printScope: isBlank ? ('single' as PrintScope) : printScope,
      cardTemplate,
      directorate: directorateOverride || schoolInfo.directorate,
      schoolName: schoolNameOverride || schoolInfo.schoolName,
      commune: communeOverride || schoolInfo.commune,
      academicYear: academicYearOverride || schoolInfo.academicYear || '2026/2027',
      includeOfficialHeader,
      includeQrCode,
      includeStampBox,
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
      orientation,
      gutterMm,
      fontFamily,
      customScalePercent,
      lineHeight,
      tableStriped,
      compactRows,
      highContrastBorders,
      printBackgrounds,
      watermark,
      customWatermarkText,
      headerStyle,
      country: countryOverride,
      ministry: ministryOverride,
      laboratory: laboratoryOverride,
      logoUrl: customLogoUrl,
      showRepublicHeader,
      showMinistry,
      showInstitutionDetails,
      showLogo,
      showDate,
      showPrintDateTime,
      customDisclaimer,
      showSignatures,
      showEconomist,
      economistTitle,
      showLabManager,
      labManagerTitle,
      nazirTitle,
      showTeacher,
      teacherTitle,
      showInspector,
      inspectorTitle,
      showPrincipal,
      principalTitle,
      reserveStampSpace,
      includeCardSignatures,
    };
  }, [
    isBlank,
    printScope,
    items,
    currentItem,
    paperFormat,
    printSides,
    schoolInfo,
    directorateOverride,
    schoolNameOverride,
    communeOverride,
    academicYearOverride,
    includeOfficialHeader,
    includeQrCode,
    includeStampBox,
    includeSupervisorStamp,
    colorMode,
    isEconomical,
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
    didacticOverrides,
    orientation,
    gutterMm,
    fontFamily,
    customScalePercent,
    lineHeight,
    tableStriped,
    compactRows,
    highContrastBorders,
    printBackgrounds,
    watermark,
    customWatermarkText,
    headerStyle,
    countryOverride,
    ministryOverride,
    laboratoryOverride,
    customLogoUrl,
    showRepublicHeader,
    showMinistry,
    showInstitutionDetails,
    showLogo,
    showDate,
    showPrintDateTime,
    customDisclaimer,
    showSignatures,
    showEconomist,
    economistTitle,
    showLabManager,
    labManagerTitle,
    nazirTitle,
    showTeacher,
    teacherTitle,
    showInspector,
    inspectorTitle,
    showPrincipal,
    principalTitle,
    reserveStampSpace,
    includeCardSignatures,
  ]);

  const handleSaveAsDefaults = useCallback(async () => {
    updateSettings({
      institution: {
        ...globalSettings.institution,
        country: countryOverride,
        ministry: ministryOverride,
        directorate: directorateOverride,
        school: schoolNameOverride,
        commune: communeOverride,
        laboratory: laboratoryOverride,
        academicYear: academicYearOverride,
        headerStyle,
        showRepublicHeader,
        showMinistry,
        showLogo,
        showDate,
        showInstitutionDetails,
        customLogoUrl,
      },
      layout: {
        ...globalSettings.layout,
        paperSize: paperFormat === 'A5' ? 'a5' : 'a4',
        orientation: orientation === 'auto' ? globalSettings.layout.orientation : orientation,
        margins: paperMargins === 'narrow' ? 'compact' : paperMargins === 'wide' ? 'spacious' : 'standard',
        fontSizeScale: printFontScale === 'compact' ? 'small' : printFontScale === 'large' ? 'large' : 'normal',
        fontFamily,
        copies,
        gutterMm,
        customScalePercent,
        lineHeight,
      },
      appearance: {
        ...globalSettings.appearance,
        colorMode: colorMode === 'bw' ? 'blackAndWhite' : colorMode,
        tableStriped,
        compactRows,
        printBackgrounds,
        highContrastBorders,
        watermark,
        customWatermarkText,
        borderStyle:
          cardBorderStyle === 'double'
            ? 'double_official'
            : cardBorderStyle === 'minimal'
              ? 'minimal'
              : cardBorderStyle === 'high_contrast'
                ? 'high_contrast'
                : 'standard',
        showPageNumbers: includePageFooter,
        showPrintDateTime,
      },
      signatures: {
        ...globalSettings.signatures,
        showSignatures,
        showLabManager,
        labManagerTitle,
        showPrincipal,
        principalTitle,
        showNazir: includeSupervisorStamp,
        nazirTitle,
        showTeacher,
        teacherTitle,
        showInspector,
        inspectorTitle,
        reserveStampSpace,
        customDisclaimer,
      },
    });
    const ok = await saveSettingsToCloud();
    setSaveFeedback(ok ? 'تم حفظ الإعدادات كافتراضية' : 'تم الحفظ محلياً');
    setTimeout(() => setSaveFeedback(''), 2800);
  }, [
    updateSettings,
    saveSettingsToCloud,
    globalSettings,
    countryOverride,
    ministryOverride,
    directorateOverride,
    schoolNameOverride,
    communeOverride,
    laboratoryOverride,
    academicYearOverride,
    headerStyle,
    showRepublicHeader,
    showMinistry,
    showLogo,
    showDate,
    showInstitutionDetails,
    customLogoUrl,
    paperFormat,
    orientation,
    paperMargins,
    printFontScale,
    fontFamily,
    copies,
    gutterMm,
    customScalePercent,
    lineHeight,
    colorMode,
    tableStriped,
    compactRows,
    printBackgrounds,
    highContrastBorders,
    watermark,
    customWatermarkText,
    cardBorderStyle,
    includePageFooter,
    showPrintDateTime,
    showSignatures,
    showLabManager,
    labManagerTitle,
    showPrincipal,
    principalTitle,
    includeSupervisorStamp,
    nazirTitle,
    showTeacher,
    teacherTitle,
    showInspector,
    inspectorTitle,
    reserveStampSpace,
    customDisclaimer,
  ]);

  const handleResetOptions = useCallback(() => {
    setOrientation('auto');
    setGutterMm(0);
    setFontFamily('Cairo');
    setCustomScalePercent(100);
    setLineHeight('normal');
    setPrintFontScale('normal');
    setPaperMargins('standard');
    setCopies(1);
    setColorMode('color');
    setIsEconomical(false);
    setCardBorderStyle('classic');
    setTableStriped(false);
    setCompactRows(false);
    setHighContrastBorders(false);
    setPrintBackgrounds(true);
    setWatermark('none');
    setCustomWatermarkText('');
    setHeaderStyle('official');
    setIncludeOfficialHeader(true);
    setShowRepublicHeader(printScope === 'table');
    setShowMinistry(printScope === 'table');
    setShowInstitutionDetails(true);
    setShowLogo(false);
    setShowDate(printScope === 'table');
    setIncludeStampBox(true);
    setIncludeQrCode(true);
    setQrPayloadMode('short');
    setIncludePageFooter(false);
    setShowPrintDateTime(true);
    setCustomDisclaimer('');
    setShowSignatures(true);
    setIncludeCardSignatures(false);
    setReserveStampSpace(false);
    setSaveFeedback('تمت استعادة الإعدادات الافتراضية');
    setTimeout(() => setSaveFeedback(''), 2500);
  }, [printScope]);

  // Print Trigger Handler
  const handlePrint = useCallback(async () => {
    setIsPrinting(true);
    try {
      await printInventoryCards(buildPrintPayload());
    } catch (e) {
      console.error('Print cards error:', e);
    } finally {
      setIsPrinting(false);
    }
  }, [buildPrintPayload]);

  const handlePrintInNewTab = useCallback(async () => {
    setIsPrinting(true);
    try {
      await openInventoryCardsInNewTab({
        ...buildPrintPayload(),
        standaloneToolbar: true,
        autoPrint: true,
      });
    } catch (e) {
      console.error('Standalone tab print error:', e);
    } finally {
      setIsPrinting(false);
    }
  }, [buildPrintPayload]);

  const handleDownloadHtml = useCallback(() => {
    downloadInventoryCardsHtml(buildPrintPayload());
  }, [buildPrintPayload]);

  // Global Ctrl+P keyboard shortcut
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        handlePrint();
      } else if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && printScope === 'single' && !isBlank) {
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : items.length - 1));
      } else if (e.key === 'ArrowLeft' && printScope === 'single' && !isBlank) {
        setSelectedIndex(prev => (prev < items.length - 1 ? prev + 1 : 0));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handlePrint, onClose, printScope, isBlank, items.length]);

  // Export to Excel / CSV
  const handleExportExcel = () => {
    setIsExportingExcel(true);
    try {
      const dataToExport = items.map((item, idx) => ({
        'الرقم الترتيبي': idx + 1,
        'رقم الجرد العام': item.serialNumber,
        'تعيين الشيء / التجهيز': item.name,
        'الجرد التأسيسي': item.foundationalInventory || '---',
        'المراجعة العشرية': item.decennialReview || '---',
        'الكمية الإجمالية': item.totalQuantity,
        'المصدر والممون': item.supplier || '---',
        'مكان الحفظ والتواجد': item.location || '---',
        'الحالة الوظيفية': item.status || 'جيدة',
        'تاريخ الخروج': item.exitDate || '---',
        'ملاحظات': item.notes || '---'
      }));

      const ws = XLSX.utils.json_to_sheet(dataToExport);
      ws['!cols'] = [
        { wch: 10 }, { wch: 15 }, { wch: 30 }, { wch: 15 }, 
        { wch: 15 }, { wch: 10 }, { wch: 25 }, { wch: 25 }, 
        { wch: 15 }, { wch: 15 }, { wch: 30 }
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'سجل بطاقات الجرد');
      XLSX.writeFile(wb, `سجل_بطاقات_الجرد_${schoolInfo.schoolName}_${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch (err) {
      console.error('Excel export error:', err);
    } finally {
      setIsExportingExcel(false);
    }
  };

  if (!isOpen) return null;

  const activeDirectorate = directorateOverride || schoolInfo.directorate;
  const activeSchoolName = schoolNameOverride || schoolInfo.schoolName;
  const activeCommune = communeOverride || schoolInfo.commune;
  const activeAcademicYear = academicYearOverride || schoolInfo.academicYear || '2026/2027';
  const formattedSchool = formatSchoolWithCommune(activeSchoolName, activeCommune);
  const resolvedOrientation = orientation === 'auto' ? formatCaps.orientation : orientation;

  // Paper Dimensions for live canvas
  const getSimulatedDimensions = () => {
    if (printScope === 'table') {
      return resolvedOrientation === 'portrait'
        ? { w: '210mm', h: '297mm', isLandscape: false }
        : { w: '297mm', h: '210mm', isLandscape: true };
    }
    if (paperFormat === 'A5') {
      return resolvedOrientation === 'landscape'
        ? { w: '210mm', h: '148mm', isLandscape: true }
        : { w: '148mm', h: '210mm', isLandscape: false };
    }
    return resolvedOrientation === 'landscape'
      ? { w: '297mm', h: '210mm', isLandscape: true }
      : { w: '210mm', h: '297mm', isLandscape: false };
  };

  const simDim = getSimulatedDimensions();

  const resolvedWatermarkLabel =
    watermark === 'official'
      ? 'رسمي — OFFICIAL'
      : watermark === 'draft'
        ? 'مسودة عمل — DRAFT'
        : watermark === 'confidential'
          ? 'سري للغاية — CONFIDENTIAL'
          : watermark === 'certified'
            ? 'نسخة للمصادقة — CERTIFIED'
            : watermark === 'lab_copy'
              ? 'خاص بالمخبر — LAB COPY'
              : watermark === 'custom'
                ? customWatermarkText.trim()
                : '';

  const previewFontFamilyCss =
    fontFamily === 'Amiri'
      ? "'Amiri', 'Cairo', 'Times New Roman', serif"
      : fontFamily === 'ManaraDocs'
        ? "'ManaraDocs', 'ManaraDocsAmatti', 'Cairo', 'Amiri', sans-serif"
        : fontFamily === 'system'
          ? "system-ui, -apple-system, 'Segoe UI', Tahoma, Arial, sans-serif"
          : "'Cairo', 'Amiri', 'Segoe UI', Tahoma, Arial, sans-serif";

  const previewLineHeightValue = lineHeight === 'compact' ? 1.15 : lineHeight === 'relaxed' ? 1.45 : 1.25;
  const safeCustomScale = Math.max(60, Math.min(140, Number(customScalePercent) || 100));
  const previewScaleFactor =
    (printFontScale === 'compact' ? 0.93 : printFontScale === 'large' ? 1.08 : 1) *
    (safeCustomScale / 100);
  const sp = (pt: number) => `${(pt * previewScaleFactor).toFixed(2)}pt`;
  const previewSigners = showSignatures
    ? [
        ...(showEconomist ? [{ title: economistTitle.trim() || 'المقتصد / مسير المصالح الاقتصادية' }] : []),
        ...(showLabManager ? [{ title: resolveActiveLabRank(labManagerTitle, jobTitle, globalSettings.signatures.labManagerTitle) }] : []),
        ...(includeSupervisorStamp ? [{ title: nazirTitle.trim() || 'الناظر (الختم والإمضاء)' }] : []),
        ...(showTeacher ? [{ title: teacherTitle.trim() || 'الأستاذ المؤطر' }] : []),
        ...(showInspector ? [{ title: inspectorTitle.trim() || 'مفتش المادة' }] : []),
        ...(showPrincipal ? [{ title: principalTitle.trim() || 'مدير المؤسسة' }] : []),
      ]
    : [];
  const logoSrc = customLogoUrl.trim() || '/ministry-logo.png';
  const currentPrintStamp = showPrintDateTime
    ? new Date().toLocaleString('ar-DZ', { dateStyle: 'short', timeStyle: 'short' })
    : new Date().toLocaleDateString('ar-DZ');

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-1 sm:p-3 md:p-4 bg-black/75 backdrop-blur-sm rtl font-sans no-print select-none" dir="rtl">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          className={`relative w-full bg-surface rounded-3xl shadow-2xl border border-outline/15 flex flex-col overflow-hidden transition-all duration-300 ${
            isFullscreen 
              ? 'max-w-[99vw] h-[98vh] max-h-[99vh] rounded-xl' 
              : 'max-w-7xl h-[95vh] max-h-[980px]'
          }`}
        >
          {/* ══════════════════════════════════════════════════════════════════ */}
          {/* ── 1. Top Modal Header & Primary Actions ─────────────────────── */}
          {/* ══════════════════════════════════════════════════════════════════ */}
          <div className="px-4 sm:px-5 py-3 bg-surface-container-low border-b border-outline/10 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center border border-amber-500/25 shrink-0">
                <Printer size={20} />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-primary leading-tight">
                  معاينة وإعدادات طباعة بطاقات الجرد الرسمية
                </h3>
                <p className="text-[11px] text-on-surface/60 font-medium tabular-nums">
                  {formattedSchool} · {activeDirectorate} · {items.length} تجهيز · {printMetrics.pagesCount} صفحة ({printMetrics.sheetsNeeded} ورقة)
                </p>
              </div>
            </div>

            {/* Mode Switcher Tabs */}
            <div className="flex items-center bg-surface p-1 rounded-2xl border border-outline/10 shadow-xs">
              <button
                type="button"
                onClick={() => { setMode('filled'); setPrintScope('single'); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                  !isBlank && printScope === 'single'
                    ? 'bg-primary text-on-primary shadow-xs' 
                    : 'text-on-surface/70 hover:text-primary'
                }`}
              >
                <FileText size={13} />
                بطاقة مفردة
              </button>
              <button
                type="button"
                onClick={() => { setMode('filled'); setPrintScope('all'); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                  !isBlank && printScope === 'all'
                    ? 'bg-primary text-on-primary shadow-xs' 
                    : 'text-on-surface/70 hover:text-primary'
                }`}
              >
                <Layers size={13} />
                جميع البطاقات ({items.length})
              </button>
              <button
                type="button"
                onClick={() => { setMode('blank'); setPrintScope('single'); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                  isBlank 
                    ? 'bg-amber-600 text-white shadow-xs' 
                    : 'text-on-surface/70 hover:text-amber-700'
                }`}
              >
                <Edit3 size={13} />
                استمارة فارغة (للملء اليدوي)
              </button>
              <button
                type="button"
                onClick={() => { setMode('filled'); setPrintScope('table'); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                  !isBlank && printScope === 'table'
                    ? 'bg-primary text-on-primary shadow-xs' 
                    : 'text-on-surface/70 hover:text-primary'
                }`}
              >
                <FileSpreadsheet size={13} />
                السجل كجدول
              </button>
            </div>

            {/* Primary Action Buttons */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Toggle Settings Drawer */}
              <button
                type="button"
                onClick={() => setShowSettingsDrawer(prev => !prev)}
                className={`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all border cursor-pointer ${
                  showSettingsDrawer
                    ? 'bg-primary/15 text-primary border-primary/30 shadow-xs'
                    : 'bg-surface text-on-surface/70 border-outline/10 hover:text-primary hover:bg-surface-container'
                }`}
                title="إظهار / إخفاء لوحة خيارات وتنسيق الطباعة"
              >
                <SlidersHorizontal size={14} />
                <span className="hidden sm:inline">خيارات الطباعة</span>
              </button>

              {/* Excel Export */}
              <button
                type="button"
                onClick={handleExportExcel}
                disabled={isExportingExcel}
                className="px-3 py-2 rounded-xl text-xs font-black bg-surface text-emerald-700 dark:text-emerald-400 border border-emerald-300/40 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                title="تصدير السجل إلى ملف Excel"
              >
                <FileSpreadsheet size={14} />
                <span className="hidden md:inline">تصدير Excel</span>
              </button>

              {/* HTML Standalone Printable Download */}
              <button
                type="button"
                onClick={handleDownloadHtml}
                className="px-3 py-2 rounded-xl text-xs font-black bg-surface text-primary border border-primary/25 hover:bg-primary/5 flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
                title="تنزيل ملف HTML جاهز للطباعة (A4 / A5)"
              >
                <FileText size={14} />
                <span className="hidden md:inline">تصدير HTML</span>
              </button>

              {/* PDF Download / Save Button */}
              <button
                type="button"
                onClick={handlePrint}
                disabled={isPrinting}
                className="px-3 py-2 rounded-xl text-xs font-black bg-surface text-rose-700 dark:text-rose-400 border border-rose-300/40 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                title="حفظ أو تحميل كملف PDF (عبر نافذة الطباعة الرسمية)"
              >
                <Download size={14} />
                <span className="hidden md:inline">تحميل PDF</span>
              </button>

              {/* Standalone Browser Tab Print Button */}
              <button
                type="button"
                onClick={handlePrintInNewTab}
                disabled={isPrinting}
                className="px-3 py-2 rounded-xl text-xs font-black bg-emerald-600/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 hover:bg-emerald-600 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                title="فتح وطباعة بطاقة الوسائل التعليمية في تبويب متصفح مستقل"
              >
                <ExternalLink size={14} />
                <span>تبويب مستقل</span>
              </button>

              {/* Fullscreen Toggle */}
              <button
                type="button"
                onClick={() => setIsFullscreen(prev => !prev)}
                className="p-2 text-on-surface/60 hover:text-primary hover:bg-surface-container rounded-xl transition-colors cursor-pointer border border-outline/10"
                title={isFullscreen ? 'إنهاء ملء الشاشة' : 'ملء الشاشة'}
              >
                {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>

              {/* Main Print Button */}
              <button
                type="button"
                onClick={handlePrint}
                disabled={isPrinting}
                className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-black shadow-lg shadow-primary/25 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isPrinting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>جاري الطباعة...</span>
                  </>
                ) : (
                  <>
                    <Printer size={16} />
                    <span>طباعة الآن (Ctrl+P)</span>
                  </>
                )}
              </button>

              {/* Close Modal Button */}
              <button
                type="button"
                onClick={onClose}
                className="p-2 text-on-surface/60 hover:text-error hover:bg-error/10 rounded-xl transition-colors cursor-pointer border border-outline/10"
                title="إغلاق النافذة (Esc)"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* ══════════════════════════════════════════════════════════════════ */}
          {/* ── 2. Modal Center Area: Sidebar Settings & Live Canvas ───────── */}
          {/* ══════════════════════════════════════════════════════════════════ */}
          <div className="flex-1 flex overflow-hidden relative">

            {/* ── Left/Side Drawer: Complete Print Options Panel (All Settings) ── */}
            <AnimatePresence initial={false}>
              {showSettingsDrawer && (
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 376, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="bg-surface-container-low border-e border-outline/10 flex flex-col shrink-0 overflow-hidden z-10"
                >
                  {/* Top Fixed Summary + 6 Independent Tabs */}
                  <div className="p-3 pb-2 border-b border-outline/10 space-y-2.5 shrink-0 bg-surface-container-low">
                    {/* Active Paper Format Context Strip */}
                    <div className="px-2.5 py-2 rounded-xl bg-surface border border-primary/15 flex items-center justify-between gap-2 text-[10.5px]">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                        <span className="font-black text-primary truncate">{formatCaps.paperLabel}</span>
                      </div>
                      <span className="font-mono font-bold text-on-surface/65 shrink-0 tabular-nums">
                        {formatCaps.dimensionsMm} · {resolvedOrientation === 'landscape' ? 'أفقي' : 'عمودي'}
                      </span>
                    </div>

                    {/* 6 Independent Settings Tabs */}
                    <div
                      role="tablist"
                      aria-label="أقسام خيارات الطباعة"
                      className="grid grid-cols-3 gap-1 bg-surface p-1 rounded-xl border border-outline/15"
                    >
                      {[
                        { id: 'page', label: 'الصفحة', icon: Layers },
                        { id: 'appearance', label: 'المظهر', icon: Palette },
                        { id: 'watermark', label: 'العلامة', icon: Sparkles },
                        { id: 'header', label: 'الترويسة', icon: Building2 },
                        { id: 'signatures', label: 'التوقيعات', icon: PenTool },
                        { id: 'fields', label: 'الحقول', icon: Edit3 },
                      ].map((tab) => {
                        const TabIcon = tab.icon;
                        const active = activeSettingsTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setActiveSettingsTab(tab.id as typeof activeSettingsTab)}
                            className={`py-1.5 px-1.5 rounded-lg text-[10.5px] font-black transition-all flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-primary text-white shadow-xs'
                                : 'text-on-surface/70 hover:text-primary hover:bg-surface-container-low'
                            }`}
                          >
                            <TabIcon size={12} className="shrink-0" />
                            <span className="truncate">{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Tab Panels Body */}
                  <div className="flex-1 overflow-y-auto no-scrollbar p-3.5 space-y-3.5 text-right">
                    {/* ══ TAB 1: الصفحة والتخطيط والخط ══════════════════════ */}
                    {activeSettingsTab === 'page' && (
                      <div role="tabpanel" className="space-y-3.5">
                        {/* Quick Standalone Tab Print Action */}
                        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-black text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-1.5 whitespace-nowrap">
                              <ExternalLink size={14} className="shrink-0" />
                              <span>الطباعة في تبويب مستقل</span>
                            </span>
                            <span className="text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-300 tabular-nums whitespace-nowrap shrink-0">
                              {paperFormat === 'A4_DUAL' ? 'A4 مزدوج' : paperFormat}
                            </span>
                          </div>
                          <p className="text-[10.5px] text-on-surface/70 leading-relaxed">
                            يفتح بطاقة الوسائل التعليمية (عربي/فرنسي) في تبويب متصفح مستقل بكامل العرض للطباعة المباشرة.
                          </p>
                          <button
                            type="button"
                            onClick={handlePrintInNewTab}
                            disabled={isPrinting}
                            className="w-full py-2 px-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-black text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                          >
                            <ExternalLink size={13} />
                            <span>فتح وطباعة البطاقة في تبويب مستقل</span>
                          </button>
                        </div>

                        {/* Smart Print Presets */}
                        <div className="p-3 bg-surface rounded-2xl border border-outline/15 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black text-primary flex items-center gap-1.5">
                              <Sparkles size={13} />
                              <span>أوضاع طباعة ذكية سريعة</span>
                            </span>
                            <span className="text-[10px] font-mono font-bold text-on-surface/60 tabular-nums">
                              {printMetrics.pagesCount} ص / {printMetrics.sheetsNeeded} ورقة
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => applySmartPreset('official_a5')}
                              className="py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-primary/10 hover:text-primary border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate"
                            >
                              A5 رسمي (الوجهان)
                            </button>
                            <button
                              type="button"
                              onClick={() => applySmartPreset('eco_dual')}
                              className="py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-primary/10 hover:text-primary border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate"
                            >
                              A4 مزدوج اقتصادي
                            </button>
                            <button
                              type="button"
                              onClick={() => applySmartPreset('front_audit')}
                              className="py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-primary/10 hover:text-primary border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate"
                            >
                              مراجعة أمامية + QR
                            </button>
                            <button
                              type="button"
                              onClick={() => applySmartPreset('blank_batch')}
                              className="py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-amber-500/15 hover:text-amber-800 border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate"
                            >
                              10 استمارات فارغة
                            </button>
                          </div>
                        </div>

                        {/* Item Navigation Selector (if single card) */}
                        {printScope === 'single' && !isBlank && (
                          <div className="p-3 bg-surface rounded-2xl border border-primary/15 shadow-xs space-y-2">
                            <div className="flex items-center justify-between">
                              <label className="text-xs font-black text-primary flex items-center gap-1.5">
                                <Package size={14} />
                                <span>التجهيز المحدد للمعاينة</span>
                              </label>
                              <span className="text-[10px] font-mono font-bold text-on-surface/60 bg-surface-container px-2 py-0.5 rounded-full">
                                {selectedIndex + 1} / {items.length}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedIndex(prev => (prev > 0 ? prev - 1 : items.length - 1))}
                                className="p-1.5 rounded-xl bg-surface-container hover:bg-primary hover:text-white transition-all text-xs font-bold border border-outline/10 flex items-center gap-1 cursor-pointer"
                              >
                                <ChevronRight size={14} />
                                <span>السابق</span>
                              </button>
                              <div className="text-[11px] font-black text-primary truncate max-w-[140px] text-center">
                                {currentItem.name}
                              </div>
                              <button
                                type="button"
                                onClick={() => setSelectedIndex(prev => (prev < items.length - 1 ? prev + 1 : 0))}
                                className="p-1.5 rounded-xl bg-surface-container hover:bg-primary hover:text-white transition-all text-xs font-bold border border-outline/10 flex items-center gap-1 cursor-pointer"
                              >
                                <span>التالي</span>
                                <ChevronLeft size={14} />
                              </button>
                            </div>
                            <select
                              value={selectedIndex}
                              onChange={(e) => setSelectedIndex(Number(e.target.value))}
                              className="w-full px-2.5 py-1.5 rounded-xl border border-outline/15 bg-surface text-xs font-bold focus:border-primary outline-none cursor-pointer"
                            >
                              {items.map((it, idx) => (
                                <option key={it.id || idx} value={idx}>
                                  {idx + 1}. {it.serialNumber} — {it.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        {/* Paper Format (مقاس الورق) */}
                        {formatCaps.supportsCardOptions ? (
                          <div className="space-y-1.5">
                            <label className="text-xs font-black text-on-surface/80 flex items-center justify-between">
                              <span>مقاس الورق (Format):</span>
                              <span className="text-[10px] text-primary font-mono font-bold">{formatCaps.dimensionsMm}</span>
                            </label>
                            <div className="grid grid-cols-3 gap-1.5">
                              {[
                                { id: 'A5', label: 'A5 قياسي', desc: '148×210 mm' },
                                { id: 'A4', label: 'A4 كامل', desc: '210×297 mm' },
                                { id: 'A4_DUAL', label: 'A4 مزدوج', desc: 'بطاقتان/ورقة' }
                              ].map((fmt) => (
                                <button
                                  key={fmt.id}
                                  type="button"
                                  onClick={() => setPaperFormat(fmt.id as PaperFormat)}
                                  className={`p-2 rounded-xl text-center border-2 transition-all cursor-pointer ${
                                    paperFormat === fmt.id
                                      ? 'border-primary bg-primary/10 text-primary shadow-xs'
                                      : 'border-outline/15 hover:border-outline/30 bg-surface text-on-surface/70'
                                  }`}
                                >
                                  <div className="text-xs font-black">{fmt.label}</div>
                                  <div className="text-[9px] text-on-surface/50 font-mono mt-0.5">{fmt.desc}</div>
                                </button>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="p-2.5 rounded-xl bg-primary/5 border border-primary/20 space-y-1 text-xs">
                            <div className="font-black text-primary">تنسيق جدول السجل العام</div>
                            <p className="text-[10.5px] text-on-surface/70 leading-relaxed">
                              وضع الجدول يطبع افتراضياً على مقاس <b>A4 أفقي (297×210 mm)</b> ويمكنك تغيير الاتجاه أدناه.
                            </p>
                          </div>
                        )}

                        {/* Orientation (اتجاه الورقة) */}
                        <div className="p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5">
                          <span className="text-[11px] font-black text-on-surface/80 block">اتجاه الورقة (Orientation):</span>
                          <div className="grid grid-cols-3 gap-1">
                            {[
                              { id: 'auto', label: 'تلقائي' },
                              { id: 'portrait', label: 'عمودي' },
                              { id: 'landscape', label: 'أفقي' },
                            ].map(o => (
                              <button
                                key={o.id}
                                type="button"
                                onClick={() => setOrientation(o.id as PrintOrientationOption)}
                                className={`py-1.5 px-1 rounded-lg text-[10.5px] font-black border transition-all cursor-pointer text-center ${
                                  orientation === o.id
                                    ? 'bg-primary text-white border-primary shadow-xs'
                                    : 'bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container'
                                }`}
                              >
                                {o.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Paper Margins (هوامش الصفحة) */}
                        <div className="p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-black text-on-surface/80">هوامش الصفحة:</span>
                            <span className="text-[10px] font-mono font-bold text-primary">{formatCaps.marginMm[paperMargins]}</span>
                          </div>
                          <div className="grid grid-cols-3 gap-1">
                            {[
                              { id: 'narrow', label: 'ضيق' },
                              { id: 'standard', label: 'قياسي' },
                              { id: 'wide', label: 'واسع' },
                            ].map(m => (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => setPaperMargins(m.id as PaperMargins)}
                                className={`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${
                                  paperMargins === m.id
                                    ? 'bg-primary text-white border-primary shadow-xs'
                                    : 'bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container'
                                }`}
                              >
                                {m.label} ({formatCaps.marginMm[m.id as PaperMargins]})
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Binding Gutter (هامش التثقيب والتجليد) */}
                        <div className="p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-black text-on-surface/80">هامش التثقيب والتجليد (Binding Gutter):</span>
                            <span className="text-[10px] font-mono font-black text-primary bg-primary/10 px-1.5 py-0.5 rounded tabular-nums">
                              {gutterMm} mm
                            </span>
                          </div>
                          <div className="grid grid-cols-4 gap-1">
                            {[0, 5, 10, 15].map(mm => (
                              <button
                                key={mm}
                                type="button"
                                onClick={() => setGutterMm(mm)}
                                className={`py-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer tabular-nums ${
                                  gutterMm === mm
                                    ? 'bg-primary text-white border-primary shadow-xs'
                                    : 'bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container'
                                }`}
                              >
                                {mm === 0 ? 'بدون' : `${mm} مم`}
                              </button>
                            ))}
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={20}
                            step={1}
                            value={gutterMm}
                            onChange={(e) => setGutterMm(Number(e.target.value))}
                            className="w-full accent-primary cursor-pointer"
                            aria-label="هامش التثقيب والتجليد بالمليمتر"
                          />
                          {gutterMm > 0 && (
                            <p className="text-[10px] font-bold text-on-surface/65 leading-relaxed">
                              تلقائي على الوجهين: <span className="text-primary">اليمين</span> في وجه الصفحة و<span className="text-primary">اليسار</span> في الصفحة الخلفية للورقة.
                            </p>
                          )}
                        </div>

                        {/* Card Sides + Duplex Ordering + Dual Cut Line */}
                        {formatCaps.supportsCardOptions && (
                          <div className="space-y-2">
                            <label className="text-xs font-black text-on-surface/80 flex items-center justify-between">
                              <span>أوجه الطباعة (Recto / Verso):</span>
                            </label>
                            <div className="grid grid-cols-3 gap-1.5">
                              {[
                                { id: 'both', label: 'الوجهان معاً' },
                                { id: 'front', label: 'أمامي فقط' },
                                { id: 'back', label: 'خلفي فقط' }
                              ].map((side) => (
                                <button
                                  key={side.id}
                                  type="button"
                                  onClick={() => setPrintSides(side.id as PrintSides)}
                                  className={`py-2 px-1 rounded-xl text-center border-2 transition-all cursor-pointer text-xs font-black ${
                                    printSides === side.id
                                      ? 'border-primary bg-primary/10 text-primary shadow-xs'
                                      : 'border-outline/15 hover:border-outline/30 bg-surface text-on-surface/70'
                                  }`}
                                >
                                  {side.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {formatCaps.supportsDuplexOrdering && printSides === 'both' && (
                          <div className="p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5">
                            <span className="text-[11px] font-black text-on-surface/80 block">
                              ترتيب الوجهين ({paperFormat === 'A4_DUAL' ? 'لكل ورقة مزدوجة' : 'لكل بطاقة'}):
                            </span>
                            <div className="grid grid-cols-2 gap-1">
                              <button
                                type="button"
                                onClick={() => setDuplexOrder('interleaved')}
                                className={`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${
                                  duplexOrder === 'interleaved'
                                    ? 'bg-primary text-white border-primary shadow-xs'
                                    : 'bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container'
                                }`}
                              >
                                متسلسل (أمام / خلف)
                              </button>
                              <button
                                type="button"
                                onClick={() => setDuplexOrder('front_then_back')}
                                className={`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${
                                  duplexOrder === 'front_then_back'
                                    ? 'bg-primary text-white border-primary shadow-xs'
                                    : 'bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container'
                                }`}
                                title="يطبع جميع الأوجه الأمامية أولاً ثم الخلفية لتسهيل قلب الورق يدوياً"
                              >
                                يدوي (الأمام ثم الخلف)
                              </button>
                            </div>
                          </div>
                        )}

                        {formatCaps.supportsCutLine && (
                          <label className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-primary/20 cursor-pointer text-xs font-bold text-primary hover:bg-primary/5 transition-colors">
                            <span>إظهار خط القص الفاصل بين البطاقتين</span>
                            <input
                              type="checkbox"
                              checked={showDualCutLine}
                              onChange={(e) => setShowDualCutLine(e.target.checked)}
                              className="rounded text-primary focus:ring-primary h-4 w-4"
                            />
                          </label>
                        )}

                        {/* Copies Counter */}
                        {formatCaps.supportsCardOptions && (
                          <div className="p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-black text-on-surface/80">عدد النسخ للطباعة:</span>
                              <span className="text-[10.5px] font-mono font-bold text-primary tabular-nums">{copies} نسخة</span>
                            </div>
                            <div className="grid grid-cols-4 gap-1">
                              {[1, 2, 3, 5].map(c => (
                                <button
                                  key={c}
                                  type="button"
                                  onClick={() => setCopies(c)}
                                  className={`py-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer tabular-nums ${
                                    copies === c
                                      ? 'bg-primary text-white border-primary shadow-xs'
                                      : 'bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container'
                                  }`}
                                >
                                  {c}×
                                </button>
                              ))}
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setCopies(prev => Math.max(1, prev - 1))}
                                className="w-8 h-8 rounded-xl bg-surface-container-low border border-outline/15 flex items-center justify-center font-black text-sm hover:bg-surface-container cursor-pointer"
                              >
                                -
                              </button>
                              <input
                                type="number"
                                min="1"
                                max="99"
                                value={copies}
                                onChange={(e) => setCopies(Math.max(1, Math.min(99, parseInt(e.target.value) || 1)))}
                                className="flex-1 py-1.5 bg-surface-container-low text-center rounded-xl border border-outline/15 font-bold font-mono text-xs outline-none focus:border-primary"
                              />
                              <button
                                type="button"
                                onClick={() => setCopies(prev => Math.min(99, prev + 1))}
                                className="w-8 h-8 rounded-xl bg-surface-container-low border border-outline/15 flex items-center justify-center font-black text-sm hover:bg-surface-container cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Font Family (الخط العربي) */}
                        <div className="p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2">
                          <span className="text-[11px] font-black text-on-surface/80 block">الخط العربي المعتمد (Font Family):</span>
                          <div className="grid grid-cols-2 gap-1.5">
                            {[
                              { id: 'Cairo', label: 'Cairo (عصري إداري)' },
                              { id: 'Amiri', label: 'Amiri (أميري رسمي)' },
                              { id: 'ManaraDocs', label: 'ManaraDocs (ديواني/أماتي)' },
                              { id: 'system', label: 'خط النظام الافتراضي' },
                            ].map(f => (
                              <button
                                key={f.id}
                                type="button"
                                onClick={() => setFontFamily(f.id as PrintFontFamilyOption)}
                                className={`py-1.5 px-2 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-start truncate ${
                                  fontFamily === f.id
                                    ? 'bg-primary text-white border-primary shadow-xs'
                                    : 'bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container'
                                }`}
                              >
                                {f.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Base Font Scale */}
                        <div className="p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-black text-on-surface/80">حجم الخط الأساسي:</span>
                            <span className="text-[10px] font-mono font-bold text-primary">
                              {(formatCaps.baseFontPt * (printFontScale === 'compact' ? 0.93 : printFontScale === 'large' ? 1.08 : 1)).toFixed(1)}pt
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-1">
                            {[
                              { id: 'compact', label: 'مضغوط' },
                              { id: 'normal', label: 'قياسي' },
                              { id: 'large', label: 'واضح +' }
                            ].map(fs => (
                              <button
                                key={fs.id}
                                type="button"
                                onClick={() => setPrintFontScale(fs.id as PrintFontScale)}
                                className={`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${
                                  printFontScale === fs.id ? 'bg-primary text-white border-primary' : 'bg-surface-container-low border-outline/15 text-on-surface/70'
                                }`}
                              >
                                {fs.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Custom Scale Percent (نسبة ملاءمة النصوص) */}
                        <div className="p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-black text-on-surface/80">نسبة ملاءمة النصوص (Scale %):</span>
                            <span className="text-[10px] font-mono font-black text-primary bg-primary/10 px-1.5 py-0.5 rounded tabular-nums">
                              {customScalePercent}%
                            </span>
                          </div>
                          <div className="grid grid-cols-5 gap-1">
                            {[75, 90, 100, 110, 125].map(pct => (
                              <button
                                key={pct}
                                type="button"
                                onClick={() => setCustomScalePercent(pct)}
                                className={`py-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer tabular-nums ${
                                  customScalePercent === pct
                                    ? 'bg-primary text-white border-primary shadow-xs'
                                    : 'bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container'
                                }`}
                              >
                                {pct}%
                              </button>
                            ))}
                          </div>
                          <input
                            type="range"
                            min={60}
                            max={140}
                            step={2}
                            value={customScalePercent}
                            onChange={(e) => setCustomScalePercent(Number(e.target.value))}
                            className="w-full accent-primary cursor-pointer"
                            aria-label="نسبة ملاءمة النصوص بالمئة"
                          />
                        </div>
                      </div>
                    )}

                    {/* ══ TAB 2: المظهر والألوان والحدود ═════════════════════ */}
                    {activeSettingsTab === 'appearance' && (
                      <div role="tabpanel" className="space-y-3">
                        {/* Color Mode Selector */}
                        <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2">
                          <span className="text-xs font-black text-primary block">
                            نمط الألوان واستهلاك الحبر:
                          </span>
                          <div className="grid grid-cols-3 gap-1">
                            <button
                              type="button"
                              onClick={() => { setColorMode('color'); setIsEconomical(false); }}
                              className={`py-2 px-1 rounded-lg text-[10.5px] font-black border transition-all cursor-pointer text-center ${
                                colorMode === 'color'
                                  ? 'bg-primary text-white border-primary shadow-xs'
                                  : 'bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container'
                              }`}
                            >
                              ملون رسمي
                            </button>
                            <button
                              type="button"
                              onClick={() => { setColorMode('grayscale'); setIsEconomical(true); }}
                              className={`py-2 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${
                                colorMode === 'grayscale'
                                  ? 'bg-zinc-800 text-white border-zinc-900 shadow-xs'
                                  : 'bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container'
                              }`}
                            >
                              تدرج رمادي
                            </button>
                            <button
                              type="button"
                              onClick={() => { setColorMode('bw'); setIsEconomical(true); }}
                              className={`py-2 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${
                                colorMode === 'bw'
                                  ? 'bg-black text-white border-black shadow-xs'
                                  : 'bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container'
                              }`}
                            >
                              أبيض وأسود
                            </button>
                          </div>
                        </div>

                        {/* Card Border Style */}
                        {formatCaps.supportsCardOptions && (
                          <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2">
                            <span className="text-[11px] font-black text-on-surface/80 block">
                              نمط الإطار الخارجي للبطاقة ({paperFormat}):
                            </span>
                            <div className="grid grid-cols-2 gap-1.5">
                              {[
                                { id: 'classic', label: 'كلاسيكي قياسي' },
                                { id: 'double', label: 'إطار مزدوج رسمي' },
                                { id: 'minimal', label: 'خط خفيف 1px' },
                                { id: 'high_contrast', label: 'تباين عالٍ 2.5px' },
                              ].map(bs => (
                                <button
                                  key={bs.id}
                                  type="button"
                                  onClick={() => setCardBorderStyle(bs.id as CardBorderStyle)}
                                  className={`py-1.5 px-2 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${
                                    cardBorderStyle === bs.id
                                      ? 'bg-primary text-white border-primary shadow-xs'
                                      : 'bg-surface-container-low border-outline/15 text-on-surface/70'
                                  }`}
                                >
                                  {bs.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Line Height */}
                        <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2">
                          <span className="text-[11px] font-black text-on-surface/80 block">تباعد الأسطر (Line Height):</span>
                          <div className="grid grid-cols-3 gap-1">
                            {[
                              { id: 'compact', label: 'مضغوط (1.15)' },
                              { id: 'normal', label: 'قياسي (1.25)' },
                              { id: 'relaxed', label: 'مريح (1.45)' },
                            ].map(lh => (
                              <button
                                key={lh.id}
                                type="button"
                                onClick={() => setLineHeight(lh.id as PrintLineHeightOption)}
                                className={`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${
                                  lineHeight === lh.id
                                    ? 'bg-primary text-white border-primary shadow-xs'
                                    : 'bg-surface-container-low border-outline/15 text-on-surface/70'
                                }`}
                              >
                                {lh.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Table & Background Toggles */}
                        <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2">
                          <span className="text-[11px] font-black text-primary block">خيارات الجداول والخلفيات:</span>
                          <label className="flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80">
                            <span>حدود بارزة عالية التباين (High Contrast)</span>
                            <input
                              type="checkbox"
                              checked={highContrastBorders}
                              onChange={(e) => setHighContrastBorders(e.target.checked)}
                              className="rounded text-primary focus:ring-primary h-4 w-4"
                            />
                          </label>
                          <label className="flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2">
                            <span>تظليل الصفوف المتناوبة في الجداول (Striped)</span>
                            <input
                              type="checkbox"
                              checked={tableStriped}
                              onChange={(e) => setTableStriped(e.target.checked)}
                              className="rounded text-primary focus:ring-primary h-4 w-4"
                            />
                          </label>
                          <label className="flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2">
                            <span>ضغط ارتفاع صفوف الجداول (Compact Rows)</span>
                            <input
                              type="checkbox"
                              checked={compactRows}
                              onChange={(e) => setCompactRows(e.target.checked)}
                              className="rounded text-primary focus:ring-primary h-4 w-4"
                            />
                          </label>
                          <label className="flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2">
                            <span>طباعة الخلفيات والتظليل الملون (Backgrounds)</span>
                            <input
                              type="checkbox"
                              checked={printBackgrounds}
                              onChange={(e) => setPrintBackgrounds(e.target.checked)}
                              className="rounded text-primary focus:ring-primary h-4 w-4"
                            />
                          </label>
                        </div>

                        {formatCaps.supportsCardOptions && (
                          <>
                            {/* Financial Table Height */}
                            <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-black text-on-surface/80">ارتفاع جدول القيد المالي (5 صفوف):</span>
                                <span className="text-[10px] font-mono font-bold text-primary">
                                  {formatCaps.financeRowHeightPx[financialTableHeight]}px
                                </span>
                              </div>
                              <div className="grid grid-cols-3 gap-1">
                                {[
                                  { id: 'compact', label: 'منخفض' },
                                  { id: 'standard', label: 'قياسي' },
                                  { id: 'expanded', label: 'موسع' }
                                ].map(h => (
                                  <button
                                    key={h.id}
                                    type="button"
                                    onClick={() => setFinancialTableHeight(h.id as FinancialTableHeight)}
                                    className={`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${
                                      financialTableHeight === h.id
                                        ? 'bg-primary text-white border-primary shadow-xs'
                                        : 'bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container'
                                    }`}
                                  >
                                    {h.label} ({formatCaps.financeRowHeightPx[h.id as FinancialTableHeight]}px)
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Verso Row Density */}
                            <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-black text-on-surface/80">كثافة أسطر الظهر الخلفي (Verso):</span>
                                <span className="text-[10px] font-mono font-bold text-primary">
                                  {formatCaps.versoRows[versoRowDensity].priseEnCharge}+{formatCaps.versoRows[versoRowDensity].affectation}+{formatCaps.versoRows[versoRowDensity].reforme} سطر
                                </span>
                              </div>
                              <div className="grid grid-cols-3 gap-1">
                                {[
                                  { id: 'compact', label: 'مكثف' },
                                  { id: 'standard', label: 'قياسي' },
                                  { id: 'spacious', label: 'مريح' },
                                ].map(vd => (
                                  <button
                                    key={vd.id}
                                    type="button"
                                    onClick={() => setVersoRowDensity(vd.id as VersoRowDensity)}
                                    className={`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${
                                      versoRowDensity === vd.id
                                        ? 'bg-primary text-white border-primary shadow-xs'
                                        : 'bg-surface-container-low border-outline/15 text-on-surface/70'
                                    }`}
                                  >
                                    {vd.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </>
                        )}

                        {/* Writing line style */}
                        <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 space-y-2">
                          <span className="text-xs font-black text-amber-800 dark:text-amber-300 block">
                            تنسيق أسطر الكتابة والحقول الفارغة:
                          </span>
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => setLineStyle('dotted')}
                              className={`py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                lineStyle === 'dotted' ? 'bg-amber-600 text-white border-amber-600' : 'bg-surface border-outline/15'
                              }`}
                            >
                              أسطر منقطة (...)
                            </button>
                            <button
                              type="button"
                              onClick={() => setLineStyle('solid')}
                              className={`py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                lineStyle === 'solid' ? 'bg-amber-600 text-white border-amber-600' : 'bg-surface border-outline/15'
                              }`}
                            >
                              أسطر متصلة (___)
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ══ TAB 3: العلامة المائية ═════════════════════════════ */}
                    {activeSettingsTab === 'watermark' && (
                      <div role="tabpanel" className="space-y-3">
                        <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2.5">
                          <span className="text-xs font-black text-primary block">
                            العلامة المائية للوثيقة (Watermark):
                          </span>
                          <p className="text-[10.5px] text-on-surface/65 leading-relaxed">
                            تُطبع بشكل مائل وخفيف في خلفية كل صفحة أو بطاقة دون التأثير على وضوح البيانات.
                          </p>
                          <div className="grid grid-cols-2 gap-1.5">
                            {[
                              { id: 'none', label: 'بدون علامة' },
                              { id: 'official', label: 'رسمي — OFFICIAL' },
                              { id: 'draft', label: 'مسودة عمل — DRAFT' },
                              { id: 'confidential', label: 'سري للغاية — CONF' },
                              { id: 'certified', label: 'للمصادقة — CERTIFIED' },
                              { id: 'lab_copy', label: 'خاص بالمخبر — LAB' },
                              { id: 'custom', label: 'نص مخصص...' },
                            ].map(wm => (
                              <button
                                key={wm.id}
                                type="button"
                                onClick={() => setWatermark(wm.id as PrintWatermarkOption)}
                                className={`py-2 px-2 rounded-xl text-[10.5px] font-black border transition-all cursor-pointer text-start truncate ${
                                  watermark === wm.id
                                    ? 'bg-primary text-white border-primary shadow-xs'
                                    : 'bg-surface-container-low border-outline/15 text-on-surface/75 hover:bg-surface-container'
                                }`}
                              >
                                {wm.label}
                              </button>
                            ))}
                          </div>

                          {watermark === 'custom' && (
                            <div className="pt-2 border-t border-outline/10 space-y-1.5">
                              <label className="text-[11px] font-black text-on-surface/80 block">
                                نص العلامة المائية المخصصة:
                              </label>
                              <input
                                type="text"
                                placeholder="مثال: نسخة أرشيف المخبر 2026"
                                value={customWatermarkText}
                                onChange={(e) => setCustomWatermarkText(e.target.value)}
                                className="w-full px-2.5 py-2 rounded-xl border border-outline/15 bg-surface-container-low text-xs font-bold outline-none focus:border-primary"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* ══ TAB 4: الترويسة والشعار و QR والتذييل ═══════════════ */}
                    {activeSettingsTab === 'header' && (
                      <div role="tabpanel" className="space-y-3">
                        {/* Top Header Style */}
                        <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2">
                          <span className="text-xs font-black text-primary block">طراز الترويسة (Header Style):</span>
                          <div className="grid grid-cols-2 gap-1.5">
                            {[
                              { id: 'official', label: 'رسمي مزدوج (الجمهورية)' },
                              { id: 'compact', label: 'مختصر أفقي' },
                              { id: 'modern', label: 'عصري بفاصل' },
                              { id: 'minimal', label: 'بسيط نظيف' },
                            ].map(hs => (
                              <button
                                key={hs.id}
                                type="button"
                                onClick={() => setHeaderStyle(hs.id as PrintHeaderStyleOption)}
                                className={`py-1.5 px-2 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${
                                  headerStyle === hs.id
                                    ? 'bg-primary text-white border-primary shadow-xs'
                                    : 'bg-surface-container-low border-outline/15 text-on-surface/70'
                                }`}
                              >
                                {hs.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Visibility Toggles */}
                        <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2">
                          <span className="text-[11px] font-black text-primary block">عناصر الترويسة الظاهرة:</span>
                          {formatCaps.supportsCardOptions && (
                            <label className="flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80">
                              <span>شريط الترويسة العلوي للبطاقة</span>
                              <input
                                type="checkbox"
                                checked={includeOfficialHeader}
                                onChange={(e) => setIncludeOfficialHeader(e.target.checked)}
                                className="rounded text-primary focus:ring-primary h-4 w-4"
                              />
                            </label>
                          )}
                          <label className="flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2">
                            <span>شعار الجمهورية الجزائرية</span>
                            <input
                              type="checkbox"
                              checked={showRepublicHeader}
                              onChange={(e) => setShowRepublicHeader(e.target.checked)}
                              className="rounded text-primary focus:ring-primary h-4 w-4"
                            />
                          </label>
                          <label className="flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2">
                            <span>اسم الوزارة الوصية</span>
                            <input
                              type="checkbox"
                              checked={showMinistry}
                              onChange={(e) => setShowMinistry(e.target.checked)}
                              className="rounded text-primary focus:ring-primary h-4 w-4"
                            />
                          </label>
                          <label className="flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2">
                            <span>تفاصيل المديرية والمؤسسة والمخبر</span>
                            <input
                              type="checkbox"
                              checked={showInstitutionDetails}
                              onChange={(e) => setShowInstitutionDetails(e.target.checked)}
                              className="rounded text-primary focus:ring-primary h-4 w-4"
                            />
                          </label>
                          <label className="flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2">
                            <span>شعار الوزارة / المؤسسة (Logo)</span>
                            <input
                              type="checkbox"
                              checked={showLogo}
                              onChange={(e) => setShowLogo(e.target.checked)}
                              className="rounded text-primary focus:ring-primary h-4 w-4"
                            />
                          </label>
                          <label className="flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2">
                            <span>السنة الدراسية والتاريخ في الترويسة</span>
                            <input
                              type="checkbox"
                              checked={showDate}
                              onChange={(e) => setShowDate(e.target.checked)}
                              className="rounded text-primary focus:ring-primary h-4 w-4"
                            />
                          </label>
                        </div>

                        {/* Institution & Logo Overrides */}
                        <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2">
                          <span className="text-[11px] font-black text-on-surface/80 block">تحرير نصوص الترويسة والشعار:</span>
                          <input
                            type="text"
                            placeholder="الدولة (الجمهورية...)"
                            value={countryOverride}
                            onChange={(e) => setCountryOverride(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                          />
                          <input
                            type="text"
                            placeholder="الوزارة الوصية"
                            value={ministryOverride}
                            onChange={(e) => setMinistryOverride(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                          />
                          <input
                            type="text"
                            placeholder="مديرية التربية"
                            value={directorateOverride}
                            onChange={(e) => setDirectorateOverride(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                          />
                          <div className="grid grid-cols-2 gap-1.5">
                            <input
                              type="text"
                              placeholder="اسم المؤسسة"
                              value={schoolNameOverride}
                              onChange={(e) => setSchoolNameOverride(e.target.value)}
                              className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                            />
                            <input
                              type="text"
                              placeholder="البلدية"
                              value={communeOverride}
                              onChange={(e) => setCommuneOverride(e.target.value)}
                              className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            <input
                              type="text"
                              placeholder="اسم المخبر"
                              value={laboratoryOverride}
                              onChange={(e) => setLaboratoryOverride(e.target.value)}
                              className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                            />
                            <input
                              type="text"
                              placeholder="السنة الدراسية"
                              value={academicYearOverride}
                              onChange={(e) => setAcademicYearOverride(e.target.value)}
                              className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                            />
                          </div>
                          <input
                            type="text"
                            placeholder="رابط شعار مخصص (اختياري — الافتراضي شعار الوزارة)"
                            value={customLogoUrl}
                            onChange={(e) => setCustomLogoUrl(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                            dir="ltr"
                          />
                        </div>

                        {/* Stamp Box & QR */}
                        {formatCaps.supportsCardOptions && (
                          <div className="p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2">
                            <label className="flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80 pb-2 border-b border-outline/10">
                              <span>إظهار نص ختم المؤسسة داخل العمود (Cachet)</span>
                              <input
                                type="checkbox"
                                checked={includeStampBox}
                                onChange={(e) => setIncludeStampBox(e.target.checked)}
                                className="rounded text-primary focus:ring-primary h-4 w-4"
                              />
                            </label>

                            <label className="flex items-center justify-between cursor-pointer text-xs font-bold text-on-surface/80">
                              <span className="flex items-center gap-1.5">
                                <QrCode size={14} className="text-primary" />
                                <span>رمز QR (يسار الترويسة العلوية)</span>
                                <span className="text-[9.5px] font-mono text-primary bg-primary/10 px-1.5 py-0.5 rounded">
                                  {formatCaps.qrSizePx}px
                                </span>
                              </span>
                              <input
                                type="checkbox"
                                checked={includeQrCode}
                                onChange={(e) => setIncludeQrCode(e.target.checked)}
                                className="rounded text-primary focus:ring-primary h-4 w-4"
                              />
                            </label>

                            {includeQrCode && (
                              <div className="pt-2 border-t border-outline/10 space-y-1.5">
                                <span className="text-[11px] font-black text-on-surface/75 block">محتوى بيانات رمز QR:</span>
                                <div className="grid grid-cols-2 gap-1">
                                  <button
                                    type="button"
                                    onClick={() => setQrPayloadMode('short')}
                                    className={`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${
                                      qrPayloadMode === 'short' ? 'bg-primary text-white border-primary' : 'bg-surface-container-low border-outline/15 text-on-surface/70'
                                    }`}
                                  >
                                    مختصر (الرقم + الاسم)
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setQrPayloadMode('full')}
                                    className={`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${
                                      qrPayloadMode === 'full' ? 'bg-primary text-white border-primary' : 'bg-surface-container-low border-outline/15 text-on-surface/70'
                                    }`}
                                  >
                                    شامل (الموقع + السعر)
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Page Footer & Disclaimer */}
                        <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2">
                          <label className="flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80">
                            <span>ترقيم الصفحات وتاريخ الطباعة أسفل الورقة</span>
                            <input
                              type="checkbox"
                              checked={includePageFooter}
                              onChange={(e) => setIncludePageFooter(e.target.checked)}
                              className="rounded text-primary focus:ring-primary h-4 w-4"
                            />
                          </label>
                          <label className="flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2">
                            <span>إظهار وقت الطباعة الدقيق مع التاريخ</span>
                            <input
                              type="checkbox"
                              checked={showPrintDateTime}
                              onChange={(e) => setShowPrintDateTime(e.target.checked)}
                              className="rounded text-primary focus:ring-primary h-4 w-4"
                            />
                          </label>
                          <div className="pt-2 border-t border-outline/10 space-y-1">
                            <span className="text-[10.5px] font-black text-on-surface/75 block">ملاحظة أو تنبيه إداري أسفل الورقة:</span>
                            <input
                              type="text"
                              placeholder="مثال: وثيقة أصلية معتمدة لجرد المخبر"
                              value={customDisclaimer}
                              onChange={(e) => setCustomDisclaimer(e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ══ TAB 5: التوقيعات والتأشيرات ══════════════════════ */}
                    {activeSettingsTab === 'signatures' && (
                      <div role="tabpanel" className="space-y-3">
                        <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2.5">
                          <label className="flex items-center justify-between cursor-pointer text-xs font-black text-primary">
                            <span>تفعيل شريط التأشيرات والتوقيعات</span>
                            <input
                              type="checkbox"
                              checked={showSignatures}
                              onChange={(e) => setShowSignatures(e.target.checked)}
                              className="rounded text-primary focus:ring-primary h-4 w-4"
                            />
                          </label>

                          {formatCaps.supportsCardOptions && (
                            <label className="flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2">
                              <span>إظهار شريط التوقيعات أسفل البطاقة الفردية أيضاً</span>
                              <input
                                type="checkbox"
                                checked={includeCardSignatures}
                                onChange={(e) => setIncludeCardSignatures(e.target.checked)}
                                disabled={!showSignatures}
                                className="rounded text-primary focus:ring-primary h-4 w-4 disabled:opacity-40"
                              />
                            </label>
                          )}

                          <label className="flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2">
                            <span>حجز مساحة دائرية للختم الرسمي (Stamp Space)</span>
                            <input
                              type="checkbox"
                              checked={reserveStampSpace}
                              onChange={(e) => setReserveStampSpace(e.target.checked)}
                              disabled={!showSignatures}
                              className="rounded text-primary focus:ring-primary h-4 w-4 disabled:opacity-40"
                            />
                          </label>
                        </div>

                        {showSignatures && (
                          <div className="p-3 rounded-2xl bg-surface border border-outline/10 space-y-2.5">
                            <span className="text-[11px] font-black text-on-surface/80 block">الموقعون وتخصيص صفاتهم:</span>

                            {[
                              { checked: showEconomist, setChecked: setShowEconomist, title: economistTitle, setTitle: setEconomistTitle, label: 'المقتصد' },
                              { checked: showLabManager, setChecked: setShowLabManager, title: labManagerTitle, setTitle: setLabManagerTitle, label: resolveActiveLabRank(jobTitle, globalSettings.signatures.labManagerTitle) },
                              { checked: includeSupervisorStamp, setChecked: setIncludeSupervisorStamp, title: nazirTitle, setTitle: setNazirTitle, label: 'الناظر' },
                              { checked: showTeacher, setChecked: setShowTeacher, title: teacherTitle, setTitle: setTeacherTitle, label: 'الأستاذ المؤطر' },
                              { checked: showInspector, setChecked: setShowInspector, title: inspectorTitle, setTitle: setInspectorTitle, label: 'مفتش المادة' },
                              { checked: showPrincipal, setChecked: setShowPrincipal, title: principalTitle, setTitle: setPrincipalTitle, label: 'مدير المؤسسة' },
                            ].map((signer, idx) => (
                              <div key={signer.label} className={`space-y-1.5 ${idx > 0 ? 'pt-2 border-t border-outline/10' : ''}`}>
                                <label className="flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/85">
                                  <span>{signer.label}</span>
                                  <input
                                    type="checkbox"
                                    checked={signer.checked}
                                    onChange={(e) => signer.setChecked(e.target.checked)}
                                    className="rounded text-primary focus:ring-primary h-4 w-4"
                                  />
                                </label>
                                {signer.checked && (
                                  <input
                                    type="text"
                                    value={signer.title}
                                    onChange={(e) => signer.setTitle(e.target.value)}
                                    className="w-full px-2.5 py-1 rounded-lg border border-outline/15 bg-surface-container-low text-[10.5px] font-bold outline-none focus:border-primary"
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Official Tips Dropdown */}
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => setShowPrintTips(prev => !prev)}
                            className="w-full text-right text-[11px] font-bold text-primary hover:underline flex items-center justify-between cursor-pointer"
                          >
                            <span className="flex items-center gap-1">
                              <Info size={13} />
                              <span>إرشادات طباعة الوجهين (Recto-Verso)</span>
                            </span>
                            <span>{showPrintTips ? '▲' : '▼'}</span>
                          </button>

                          {showPrintTips && (
                            <div className="mt-2 p-3 rounded-xl bg-primary/5 border border-primary/15 text-[10px] text-on-surface/80 leading-relaxed space-y-1">
                              <p>• <b>مقاس A5:</b> هو المقاس الرسمي المعتمد لبطاقات جرد الوسائل التعليمية بالجزائر.</p>
                              <p>• <b>الطباعة على وجهين:</b> اختر (الوجهان معاً) واضبط الطابعة على Flip on short edge.</p>
                              <p>• <b>A4 مزدوج:</b> بطاقتان A5 في ورقة واحدة مع ترقيم موحد أسفل الورقة وخط قص اختياري.</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* ══ TAB 6: تخصيص الحقول ═══════════════════════════════ */}
                    {activeSettingsTab === 'fields' && (
                      <div role="tabpanel" className="space-y-3">
                        {printScope === 'table' ? (
                          <div className="p-3 rounded-2xl bg-surface border border-outline/15 text-xs text-on-surface/70 leading-relaxed">
                            حقول التخصيص (الفهرس، الفرع، الخصائص، اللواحق) خاصة بنماذج البطاقات الفردية والمزدوجة (A5 / A4 / A4 مزدوج).
                          </div>
                        ) : (
                          <div className="p-3 bg-surface rounded-2xl border border-primary/15 space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-black text-primary">
                                تخصيص حقول البطاقة (اختياري)
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const suggested = getItemCategoryBilingual(currentItem.name) || 'وسائل تعليمية / Matériel didactique';
                                    setDidacticOverrides(prev => ({
                                      ...prev,
                                      fichier: prev.fichier || suggested,
                                      section: prev.section || 'مخبر العلوم / Labo Sciences',
                                      affectation: prev.affectation || currentItem.location || 'مخبر الوسائل التعليمية',
                                    }));
                                  }}
                                  className="text-[10px] font-black text-primary hover:underline cursor-pointer whitespace-nowrap"
                                >
                                  اقتراح تلقائي
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDidacticOverrides({
                                    fichier: '',
                                    section: '',
                                    characteristics: '',
                                    accessories: '',
                                    entryDate: '',
                                    affectation: '',
                                  })}
                                  className="text-[10px] font-bold text-on-surface/55 hover:text-error cursor-pointer whitespace-nowrap"
                                >
                                  مسح
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-1.5">
                              <input
                                type="text"
                                placeholder="الفهرس / Fichier"
                                value={didacticOverrides.fichier}
                                onChange={(e) => setDidacticOverrides(prev => ({ ...prev, fichier: e.target.value }))}
                                className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                              />
                              <input
                                type="text"
                                placeholder="الفرع / Section"
                                value={didacticOverrides.section}
                                onChange={(e) => setDidacticOverrides(prev => ({ ...prev, section: e.target.value }))}
                                className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                              />
                            </div>
                            <input
                              type="text"
                              placeholder="تاريخ الدخول / Date d'entrée"
                              value={didacticOverrides.entryDate}
                              onChange={(e) => setDidacticOverrides(prev => ({ ...prev, entryDate: e.target.value }))}
                              className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                            />
                            <input
                              type="text"
                              placeholder="الخصائص / Caractéristiques"
                              value={didacticOverrides.characteristics}
                              onChange={(e) => setDidacticOverrides(prev => ({ ...prev, characteristics: e.target.value }))}
                              className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                            />
                            <input
                              type="text"
                              placeholder="اللواحق / Accessoires Éventuels"
                              value={didacticOverrides.accessories}
                              onChange={(e) => setDidacticOverrides(prev => ({ ...prev, accessories: e.target.value }))}
                              className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                            />
                            <input
                              type="text"
                              placeholder="التخصيص / Affectation"
                              value={didacticOverrides.affectation}
                              onChange={(e) => setDidacticOverrides(prev => ({ ...prev, affectation: e.target.value }))}
                              className="w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Sticky Drawer Footer: Save Defaults & Reset */}
                  <div className="p-3 border-t border-outline/10 bg-surface space-y-2 shrink-0">
                    {saveFeedback && (
                      <div className="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-800 dark:text-emerald-300 text-[11px] font-black text-center">
                        {saveFeedback}
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={handleSaveAsDefaults}
                        disabled={isSaving}
                        className="py-2 px-2.5 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary border border-primary/25 font-black text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                      >
                        <Save size={13} />
                        <span>{isSaving ? 'جاري الحفظ...' : 'حفظ كافتراضي'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleResetOptions}
                        className="py-2 px-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface/75 border border-outline/15 font-black text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <RotateCcw size={13} />
                        <span>استعادة الافتراضي</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Right/Center Panel: Interactive Live Visual Canvas ──────── */}
            <div className="flex-1 min-w-0 bg-zinc-200/70 dark:bg-zinc-950 flex flex-col overflow-hidden relative">
              
              {/* Fixed Non-Overlapping Top Bar: Side Toggler, Pagination & Zoom Controls */}
              <div className="shrink-0 w-full flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-surface/95 backdrop-blur-md border-b border-outline/15 shadow-xs z-20">
                
                {/* Recto / Verso Selector */}
                {printScope !== 'table' && (
                  <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline/10 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setActiveSide('front')}
                      className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                        activeSide === 'front'
                          ? 'bg-primary text-white shadow-xs'
                          : 'text-on-surface/70 hover:text-primary'
                      }`}
                    >
                      الوجه الأمامي (Recto)
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSide('back')}
                      className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                        activeSide === 'back'
                          ? 'bg-primary text-white shadow-xs'
                          : 'text-on-surface/70 hover:text-primary'
                      }`}
                    >
                      الوجه الخلفي (Verso)
                    </button>
                  </div>
                )}

                {printScope === 'table' && gutterMm > 0 && (
                  <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline/10 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setTablePreviewSide('front')}
                      className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                        tablePreviewSide === 'front'
                          ? 'bg-primary text-white shadow-xs'
                          : 'text-on-surface/70 hover:text-primary'
                      }`}
                    >
                      وجه الصفحة (يمين)
                    </button>
                    <button
                      type="button"
                      onClick={() => setTablePreviewSide('back')}
                      className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                        tablePreviewSide === 'back'
                          ? 'bg-primary text-white shadow-xs'
                          : 'text-on-surface/70 hover:text-primary'
                      }`}
                    >
                      الصفحة الخلفية (يسار)
                    </button>
                  </div>
                )}

                {/* Card Scope Label */}
                <div className="text-xs font-bold text-on-surface/75 tabular-nums">
                  {printScope === 'table'
                    ? `معاينة السجل كجدول · ${printMetrics.pagesCount} صفحة`
                    : printScope === 'all'
                      ? `البطاقة ${selectedIndex + 1} من ${items.length} · ${printMetrics.sheetsNeeded} ورقة`
                      : isBlank
                        ? `استمارة فارغة · ${copies} نسخة`
                        : `بطاقة رقم: ${currentItem.serialNumber}`}
                </div>

                {/* Zoom Controls */}
                <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline/10">
                  <button
                    type="button"
                    onClick={() => setZoom(prev => Math.max(50, prev - 10))}
                    className="p-1 rounded-lg hover:bg-surface text-on-surface/70 hover:text-primary transition-colors cursor-pointer"
                    title="تصغير"
                  >
                    <ZoomOut size={15} />
                  </button>
                  <span className="text-[11px] font-mono font-bold px-1.5 text-on-surface/80 tabular-nums">
                    {zoom}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoom(prev => Math.min(180, prev + 10))}
                    className="p-1 rounded-lg hover:bg-surface text-on-surface/70 hover:text-primary transition-colors cursor-pointer"
                    title="تكبير"
                  >
                    <ZoomIn size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom(printScope === 'table' ? 78 : 100)}
                    className="p-1 rounded-lg hover:bg-surface text-on-surface/50 hover:text-primary transition-colors cursor-pointer"
                    title="إعادة ضبط الملاءمة"
                  >
                    <RotateCcw size={13} />
                  </button>
                </div>
              </div>

              {/* Scrollable Canvas Viewport */}
              <div ref={previewScrollRef} className="flex-1 overflow-auto p-4 md:p-6">
                <style>{`
                  @font-face {
                    font-family: 'ManaraDocs';
                    src: url('/ManaraDocs_Amatti.ttf') format('truetype');
                    font-weight: 400 900;
                    font-style: normal;
                    font-display: swap;
                  }
                  @font-face {
                    font-family: 'ManaraDocsAmatti';
                    src: url('/ManaraDocs_Amatti.ttf') format('truetype');
                    font-weight: 400 900;
                    font-style: normal;
                    font-display: swap;
                  }
                `}</style>
                <div className="min-w-fit w-full flex justify-center pb-4">
                  {/* ── Simulated Paper Sheet ───────────────────────────────── */}
                  <div 
                    data-testid="inventory-preview-paper-sheet"
                    data-gutter-side={gutterMm > 0 ? (effectivePreviewSide === 'back' ? 'left' : 'right') : 'none'}
                    className="relative overflow-hidden transition-all duration-200 shadow-2xl rounded-sm flex flex-col shrink-0"
                    style={{
                      zoom: zoom / 100,
                      width: simDim.w,
                      height: printScope === 'table' ? 'auto' : simDim.h,
                      minHeight: simDim.h,
                      padding: formatCaps.marginMm[paperMargins],
                      paddingRight: gutterMm > 0 && effectivePreviewSide === 'front'
                        ? `calc(${formatCaps.marginMm[paperMargins]} + ${gutterMm}mm)`
                        : formatCaps.marginMm[paperMargins],
                      paddingLeft: gutterMm > 0 && effectivePreviewSide === 'back'
                        ? `calc(${formatCaps.marginMm[paperMargins]} + ${gutterMm}mm)`
                        : formatCaps.marginMm[paperMargins],
                      backgroundColor: '#ffffff',
                      color: '#000000',
                      boxShadow: '0 20px 40px -15px rgba(0,0,0,0.3)',
                      border: highContrastBorders ? '2px solid #000000' : '1px solid #d4d4d8',
                      filter: colorMode === 'grayscale' ? 'grayscale(100%)' : 'none',
                      fontFamily: previewFontFamilyCss,
                      lineHeight: previewLineHeightValue,
                      fontSize: sp(printScope === 'table' ? 8.5 : formatCaps.baseFontPt),
                    }}
                  >
                    {/* Visual Binding Gutter Indicator (Right on front / Left on back) */}
                    {gutterMm > 0 && (
                      <div
                        data-testid="binding-gutter-guide"
                        className={`absolute inset-y-0 border-dashed border-rose-500/75 bg-rose-500/[0.06] pointer-events-none flex flex-col justify-around items-center z-20 ${
                          effectivePreviewSide === 'back' ? 'left-0 border-r-2' : 'right-0 border-l-2'
                        }`}
                        style={{ width: `${gutterMm}mm` }}
                      >
                        {[0, 1, 2].map(h => (
                          <div key={h} className="w-2.5 h-2.5 rounded-full border border-rose-500/70 bg-white/90" />
                        ))}
                      </div>
                    )}

                    {/* Diagonal Watermark Overlay */}
                    {resolvedWatermarkLabel && (
                      <div
                        data-testid="preview-watermark"
                        className="pointer-events-none fixed inset-0 flex items-center justify-center z-10 overflow-hidden"
                        style={{ position: 'absolute' }}
                      >
                        <div
                          className="font-black uppercase tracking-widest text-center select-none whitespace-nowrap"
                          style={{
                            transform: 'rotate(-35deg)',
                            fontSize: printScope === 'table' || paperFormat !== 'A5' ? '36pt' : '24pt',
                            color: 'rgba(15, 23, 42, 0.08)',
                          }}
                        >
                          {resolvedWatermarkLabel}
                        </div>
                      </div>
                    )}

                {/* ── Scope A: TABLE REGISTRY VIEW ───────────────────────── */}
                {printScope === 'table' ? (
                  <div
                    className="relative z-[1] flex-1 flex flex-col justify-between text-right text-black"
                    dir="rtl"
                    style={{ fontFamily: previewFontFamilyCss, lineHeight: previewLineHeightValue }}
                  >
                    <div>
                      {/* Header */}
                      {includeOfficialHeader && (
                        <div
                          className={`${
                            headerStyle === 'minimal'
                              ? 'border-b border-gray-400 pb-2 mb-3'
                              : headerStyle === 'modern'
                                ? 'border-b-4 border-double border-emerald-800 pb-3 mb-4'
                                : 'border-b-2 border-black pb-3 mb-4'
                          } ${headerStyle === 'compact' ? 'flex flex-wrap items-center justify-between gap-3' : 'grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4'}`}
                        >
                          <div className="text-right">
                            {showInstitutionDetails && (
                              <>
                                <div className="font-bold text-xs">{activeDirectorate}</div>
                                <div className="font-bold text-xs">{formattedSchool}</div>
                                <div className="font-bold text-[10px] text-gray-700">{laboratoryOverride}</div>
                              </>
                            )}
                          </div>
                          <div className="text-center flex flex-col items-center">
                            {showLogo && (
                              <img src={logoSrc} alt="شعار" className="h-9 w-auto object-contain mb-1" />
                            )}
                            {showRepublicHeader && (
                              <div className="font-black text-sm whitespace-nowrap">{countryOverride}</div>
                            )}
                            {showMinistry && (
                              <div className="font-bold text-xs">{ministryOverride}</div>
                            )}
                            <h2 className="text-base font-black mt-1 underline">سجل بطاقات الجرد العام للوسائل والتجهيزات</h2>
                          </div>
                          <div className="text-left font-bold text-xs">
                            {showDate && <div>السنة الدراسية: {activeAcademicYear}</div>}
                            <div>العدد الإجمالي: {items.length}</div>
                          </div>
                        </div>
                      )}

                      {/* Table */}
                      <table
                        className={`w-full border-collapse ${highContrastBorders ? 'border-2 border-black' : 'border border-black'} text-center`}
                        style={{ fontSize: sp(8.5) }}
                      >
                        <thead>
                          <tr className={`${printBackgrounds ? 'bg-gray-100' : 'bg-white'} font-bold border-b ${highContrastBorders ? 'border-b-2 border-black' : 'border-black'}`}>
                            <th className={`border border-black ${compactRows ? 'p-0.5' : 'p-1.5'} w-8`}>#</th>
                            <th className={`border border-black ${compactRows ? 'p-0.5' : 'p-1.5'} w-24`}>رقم الجرد</th>
                            <th className={`border border-black ${compactRows ? 'p-0.5' : 'p-1.5'} text-right`}>تعيين الشيء ومواصفاته</th>
                            <th className={`border border-black ${compactRows ? 'p-0.5' : 'p-1.5'} w-20`}>الجرد التأسيسي</th>
                            <th className={`border border-black ${compactRows ? 'p-0.5' : 'p-1.5'} w-20`}>المراجعة العشرية</th>
                            <th className={`border border-black ${compactRows ? 'p-0.5' : 'p-1.5'} w-12`}>الكمية</th>
                            <th className={`border border-black ${compactRows ? 'p-0.5' : 'p-1.5'} w-28`}>الممون / المصدر</th>
                            <th className={`border border-black ${compactRows ? 'p-0.5' : 'p-1.5'} w-16`}>الحالة</th>
                            <th className={`border border-black ${compactRows ? 'p-0.5' : 'p-1.5'} w-24`}>ملاحظات</th>
                          </tr>
                        </thead>
                        <tbody>
                          {items.slice(0, 15).map((it, idx) => (
                            <tr
                              key={it.id || idx}
                              className={`border-b border-black ${compactRows ? 'h-4' : 'h-6'} ${
                                tableStriped && printBackgrounds && idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'
                              }`}
                            >
                              <td className={`border border-black ${compactRows ? 'p-0.5' : 'p-1'} font-bold`}>{idx + 1}</td>
                              <td className={`border border-black ${compactRows ? 'p-0.5' : 'p-1'} font-mono font-bold`}>{it.serialNumber}</td>
                              <td className={`border border-black ${compactRows ? 'p-0.5' : 'p-1'} text-right font-bold`}>{it.name}</td>
                              <td className={`border border-black ${compactRows ? 'p-0.5' : 'p-1'}`}>{it.foundationalInventory || '---'}</td>
                              <td className={`border border-black ${compactRows ? 'p-0.5' : 'p-1'}`}>{it.decennialReview || '---'}</td>
                              <td className={`border border-black ${compactRows ? 'p-0.5' : 'p-1'} font-bold`}>{it.totalQuantity}</td>
                              <td className={`border border-black ${compactRows ? 'p-0.5' : 'p-1'}`}>{it.supplier || '---'}</td>
                              <td className={`border border-black ${compactRows ? 'p-0.5' : 'p-1'}`}>{it.status || 'جيدة'}</td>
                              <td className={`border border-black ${compactRows ? 'p-0.5' : 'p-1'}`}>{it.notes || '---'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {items.length > 15 && (
                        <div className="text-center text-[8px] text-gray-500 mt-2 italic">
                          (يتم طباعة كافة التجهيزات الـ {items.length} موزعة على صفحات السجل تلقائياً)
                        </div>
                      )}
                    </div>

                    {/* Dynamic Signers & Stamp Space */}
                    {previewSigners.length > 0 && (
                      <div className="mt-5 pt-2 flex items-start justify-around gap-3 text-center">
                        {previewSigners.map((s, idx) => (
                          <div key={idx} className="min-w-[85px] flex flex-col items-center">
                            <div className="text-[8.5pt] font-black underline mb-2">{s.title}</div>
                            {reserveStampSpace ? (
                              <div className="w-16 h-11 rounded-full border border-dashed border-gray-400 flex items-center justify-center text-[6pt] text-gray-400">
                                ختم رسمي
                              </div>
                            ) : (
                              <div className="h-9" />
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {(includePageFooter || customDisclaimer.trim()) && (
                      <div className="border-t border-dotted border-gray-400 pt-1 mt-3 flex flex-wrap items-center justify-between gap-2 text-[7pt] text-gray-600 tabular-nums shrink-0">
                        <span>{formattedSchool} · {activeAcademicYear}</span>
                        {customDisclaimer.trim() && <span className="font-bold text-gray-800">{customDisclaimer}</span>}
                        {includePageFooter && <span>سجل بطاقات الجرد العام · صفحة 1 من {printMetrics.pagesCount} · {currentPrintStamp}</span>}
                      </div>
                    )}
                  </div>
                ) : (
                  /* ── Scope B: BILINGUAL DIDACTIC INVENTORY CARD (عربي / فرنسي) ── */
                  (() => {
                    const isBwMode = colorMode === 'bw';
                    const isDual = paperFormat === 'A4_DUAL';
                    const hdrBg = !printBackgrounds ? 'bg-white' : isBwMode ? 'bg-[#f3f4f6]' : 'bg-[#eef1ec]';
                    const subHdrBg = !printBackgrounds ? 'bg-white' : isBwMode ? 'bg-white' : 'bg-[#f4f6f2]';
                    const versoSecBg = !printBackgrounds
                      ? 'bg-white text-black'
                      : isBwMode
                        ? 'bg-[#f3f4f6] text-black'
                        : 'bg-[#2b3d22] text-white';
                    const cardOuterBorderStyle =
                      cardBorderStyle === 'double'
                        ? '3px double #000000'
                        : cardBorderStyle === 'high_contrast' || highContrastBorders
                          ? '2.5px solid #000000'
                          : cardBorderStyle === 'minimal'
                            ? '1px solid #000000'
                            : `${paperFormat === 'A5' || isDual ? '1.5px' : '2px'} solid #000000`;
                    const cellBorderClass = highContrastBorders ? 'border-[1.5px] border-black' : 'border border-black';
                    const financeRowH = compactRows
                      ? Math.max(14, Math.round(formatCaps.financeRowHeightPx[financialTableHeight] * 0.8))
                      : formatCaps.financeRowHeightPx[financialTableHeight];
                    const versoCounts = formatCaps.versoRows[versoRowDensity];

                    const buildQrValue = (it: InventoryItemForPrint) =>
                      qrPayloadMode === 'full'
                        ? [
                            `DZ-EDU-DIDACTIC:${it.serialNumber}`,
                            `NOM:${it.name}`,
                            `ETAB:${activeSchoolName}`,
                            `QTE:${it.totalQuantity}`,
                            it.location ? `LOC:${it.location}` : '',
                            it.price ? `PU:${it.price}` : '',
                          ].filter(Boolean).join(' | ')
                        : `DZ-EDU-DIDACTIC:${it.serialNumber}:${it.name}`;

                    const renderSingleCardPreview = (cardItem: InventoryItemForPrint, compactDual: boolean) => {
                      const cardBlank = isBlank || (!cardItem.name?.trim() && !cardItem.serialNumber?.trim());
                      const padClass = compactDual ? 'p-2' : 'p-3.5 sm:p-4';
                      const idCellHeight = compactDual ? 'min-h-[26px]' : paperFormat === 'A4' ? 'min-h-[54px]' : 'min-h-[40px]';

                      return (
                        <div
                          className={`${padClass} relative z-[1] flex-1 min-h-0 flex flex-col text-black bg-transparent`}
                          dir="rtl"
                          style={{
                            border: cardOuterBorderStyle,
                            fontFamily: previewFontFamilyCss,
                            lineHeight: previewLineHeightValue,
                          }}
                        >
                          {activeSide === 'front' ? (
                            <div className="flex-1 min-h-0 flex flex-col gap-1">
                              <div className="flex-1 min-h-0 flex flex-col">
                                {(showRepublicHeader || showMinistry || showLogo || showDate) && (
                                  <div
                                    className="border-b border-black pb-0.5 mb-1 flex items-center justify-between gap-2 font-bold shrink-0"
                                    style={{ fontSize: sp(compactDual ? 5.2 : 6) }}
                                  >
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      {showLogo && <img src={logoSrc} alt="شعار" className="h-5 w-auto object-contain shrink-0" />}
                                      <div className="truncate">
                                        {showRepublicHeader && <span className="font-black me-1.5">{countryOverride}</span>}
                                        {showMinistry && <span className="text-gray-700">· {ministryOverride}</span>}
                                      </div>
                                    </div>
                                    {showDate && <span className="font-mono shrink-0">{activeAcademicYear}</span>}
                                  </div>
                                )}

                                {includeOfficialHeader && (
                                  <div
                                    className={`${
                                      headerStyle === 'minimal'
                                        ? 'border-b border-gray-400'
                                        : headerStyle === 'modern'
                                          ? `border-b-4 border-double ${isBwMode ? 'border-black' : 'border-[#2b3d22]'}`
                                          : `border-b-2 ${isBwMode ? 'border-black' : 'border-[#2b3d22]'}`
                                    } pb-0.5 mb-1 ${headerStyle === 'compact' ? 'flex items-center justify-between' : 'grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center'} gap-2 font-bold shrink-0`}
                                    style={{ fontSize: sp(compactDual ? 5.5 : 6.5) }}
                                  >
                                    <div className="text-right truncate">{showInstitutionDetails ? formattedSchool : activeDirectorate}</div>
                                    <div className={`text-center font-black ${isBwMode ? 'text-black' : 'text-[#2b3d22]'} whitespace-nowrap`}>
                                      {laboratoryOverride}
                                    </div>
                                    <div className="text-left truncate">2.6.2</div>
                                  </div>
                                )}

                                <div className={`${cellBorderClass} ${subHdrBg} px-2.5 ${compactDual ? 'py-0.5 mb-1' : 'py-1 mb-1.5'} flex items-center justify-between shrink-0`}>
                                  <div className="font-black" style={{ fontSize: sp(compactDual ? 8 : paperFormat === 'A4' ? 11 : 9.5) }}>بطاقة جرد الوسائل التعليمية</div>
                                  <div className="font-extrabold tracking-wide text-gray-800" style={{ fontSize: sp(compactDual ? 6.5 : paperFormat === 'A4' ? 8.5 : 7.5) }} dir="ltr">FICHE D'INVENTAIRE</div>
                                </div>

                                {/* أ. الترويسة العلوية — En-tête supérieur (QR on left side in RTL) */}
                                <div
                                  className={`${cellBorderClass} px-2.5 ${compactDual ? 'py-1 mb-1' : paperFormat === 'A4' ? 'py-2 mb-1.5' : 'py-1.5 mb-1.5'} font-bold bg-white shrink-0 flex items-center justify-between gap-2.5`}
                                  style={{ fontSize: sp(compactDual ? 5.8 : paperFormat === 'A4' ? 7.8 : 6.8) }}
                                >
                                  <div className={`flex-1 flex flex-col ${compactDual ? 'gap-1' : 'gap-1.5'}`}>
                                    <div className="flex items-baseline gap-2">
                                      <span className="whitespace-nowrap font-extrabold">الجرد التأسيسي لسنة / Inventaire Constitutif de :</span>
                                      <span className={`flex-1 border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-600 text-center font-mono font-black`}>
                                        {cardBlank ? '' : (cardItem.foundationalInventory || '')}
                                      </span>
                                    </div>
                                    <div className="flex items-baseline gap-2">
                                      <span className="whitespace-nowrap font-extrabold">المراجعة العشرية لسنة / Réception Décennale :</span>
                                      <span className={`flex-1 border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-600 text-center font-mono font-black`}>
                                        {cardBlank ? '' : (cardItem.decennialReview || '')}
                                      </span>
                                    </div>
                                  </div>
                                  {includeQrCode && !cardBlank && (
                                    <div
                                      className="pr-2.5 flex flex-col items-center justify-center shrink-0 text-center"
                                      style={{ borderRight: '1.5px solid #000000' }}
                                    >
                                      <QRCodeSVG
                                        value={buildQrValue(cardItem)}
                                        size={formatCaps.qrSizePx}
                                        level="M"
                                      />
                                      <span className="font-mono font-extrabold mt-0.5" style={{ fontSize: sp(4.8) }}>QR</span>
                                    </div>
                                  )}
                                </div>

                                {/* ب. شريط الترقيم والختم — Identification et Cachet */}
                                <table
                                  className={`w-full border-collapse ${cellBorderClass} text-center table-fixed mb-1.5 shrink-0`}
                                  style={{ fontSize: sp(compactDual ? 5.8 : paperFormat === 'A5' ? 6.4 : 7.4) }}
                                >
                                  <thead>
                                    <tr>
                                      <th
                                        className={`${hdrBg} ${cellBorderClass} py-1 px-1 font-extrabold leading-tight ${includeStampBox ? 'w-[22%]' : 'w-[30%]'}`}
                                        style={{ fontSize: sp(compactDual ? 5.6 : paperFormat === 'A5' ? 6.2 : 7.2) }}
                                      >
                                        <div>الفهرس</div>
                                        <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Fichier</div>
                                      </th>
                                      <th
                                        className={`${hdrBg} ${cellBorderClass} py-1 px-1 font-extrabold leading-tight ${includeStampBox ? 'w-[24%]' : 'w-[35%]'}`}
                                        style={{ fontSize: sp(compactDual ? 5.6 : paperFormat === 'A5' ? 6.2 : 7.2) }}
                                      >
                                        <div>الفرع</div>
                                        <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Section</div>
                                      </th>
                                      <th
                                        className={`${hdrBg} ${cellBorderClass} py-1 px-1 font-extrabold leading-tight ${includeStampBox ? 'w-[26%]' : 'w-[35%]'}`}
                                        style={{ fontSize: sp(compactDual ? 5.6 : paperFormat === 'A5' ? 6.2 : 7.2) }}
                                      >
                                        <div>رقم الجرد</div>
                                        <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">N° d'inventaire</div>
                                      </th>
                                      {includeStampBox && (
                                        <th
                                          className={`${hdrBg} ${cellBorderClass} py-1 px-1 font-extrabold leading-tight w-[28%]`}
                                          style={{ fontSize: sp(compactDual ? 5.6 : paperFormat === 'A5' ? 6.2 : 7.2) }}
                                        >
                                          <div>ختم المؤسسة</div>
                                          <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Cachet de l'établissement</div>
                                        </th>
                                      )}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    <tr>
                                      <td className={`${cellBorderClass} p-1 align-middle`}>
                                        <div
                                          className={`${idCellHeight} flex items-center justify-center font-black`}
                                          style={{ fontSize: sp(compactDual ? 6 : paperFormat === 'A5' ? 7 : 8) }}
                                        >
                                          {cardBlank ? <span className="text-gray-400">............</span> : (didacticOverrides.fichier.trim() || cardItem.fichier || getItemCategoryBilingual(cardItem.name) || 'وسائل تعليمية / Matériel didactique')}
                                        </div>
                                      </td>
                                      <td className={`${cellBorderClass} p-1 align-middle`}>
                                        <div
                                          className={`${idCellHeight} flex items-center justify-center font-black`}
                                          style={{ fontSize: sp(compactDual ? 6 : paperFormat === 'A5' ? 7 : 8) }}
                                        >
                                          {cardBlank ? <span className="text-gray-400">............</span> : (didacticOverrides.section.trim() || cardItem.section || 'مخبر العلوم / Labo Sciences')}
                                        </div>
                                      </td>
                                      <td className={`${cellBorderClass} p-1 align-middle`}>
                                        <div
                                          className={`${idCellHeight} flex items-center justify-center font-black font-mono tabular-nums`}
                                          style={{ fontSize: sp(compactDual ? 7 : paperFormat === 'A5' ? 8 : 9.5) }}
                                        >
                                          {cardBlank ? <span className="text-gray-400">............</span> : cardItem.serialNumber}
                                        </div>
                                      </td>
                                      {includeStampBox && (
                                        <td className={`${cellBorderClass} p-1 align-middle`}>
                                          <div className={idCellHeight} />
                                        </td>
                                      )}
                                    </tr>
                                  </tbody>
                                </table>

                                {/* ج. التعيين — DÉSIGNATION */}
                                <div className={`${cellBorderClass} mb-1 bg-white flex-[0.9] min-h-0 flex flex-col`}>
                                  <div
                                    className={`${hdrBg} border-b border-black px-2 py-0.5 flex items-center justify-between font-black shrink-0`}
                                    style={{ fontSize: sp(compactDual ? 6 : paperFormat === 'A5' ? 6.8 : 7.8) }}
                                  >
                                    <span>التعيين / DÉSIGNATION</span>
                                    <span className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5.2 : paperFormat === 'A5' ? 6 : 6.8) }}>(أحرف طباعية كبيرة / Lettres Capitales d'Imprimerie)</span>
                                  </div>
                                  <div className={`${compactDual ? 'p-1.5 min-h-[26px]' : paperFormat === 'A4' ? 'p-2.5 min-h-[72px]' : 'p-2 min-h-[46px]'} flex-1 flex flex-col justify-center`}>
                                    {!cardBlank ? (
                                      <div
                                        className="font-black uppercase tracking-wide"
                                        style={{ fontSize: sp(compactDual ? 8 : paperFormat === 'A5' ? 9.5 : 11) }}
                                      >
                                        {cardItem.name}
                                      </div>
                                    ) : (
                                      <div className="space-y-2 pt-0.5">
                                        <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-2.5`} />
                                        <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-2.5`} />
                                        {!compactDual && <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-2.5`} />}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* د. الخصائص — CARACTÉRISTIQUES */}
                                <div className={`${cellBorderClass} mb-1 bg-white flex-[1.2] min-h-0 flex flex-col`}>
                                  <div
                                    className={`${hdrBg} border-b border-black px-2 py-0.5 flex items-center justify-between font-black shrink-0`}
                                    style={{ fontSize: sp(compactDual ? 6 : paperFormat === 'A5' ? 6.8 : 7.8) }}
                                  >
                                    <span>الخصائص / CARACTÉRISTIQUES</span>
                                    <span className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5.2 : paperFormat === 'A5' ? 6 : 6.8) }}>Spécifications techniques</span>
                                  </div>
                                  <div className={`${compactDual ? 'p-1.5 min-h-[30px]' : paperFormat === 'A4' ? 'p-2.5 min-h-[92px]' : 'p-2 min-h-[56px]'} flex-1 flex flex-col justify-center`}>
                                    {!cardBlank && (didacticOverrides.characteristics.trim() || cardItem.characteristics || cardItem.notes) ? (
                                      <div
                                        className="font-semibold leading-snug"
                                        style={{ fontSize: sp(compactDual ? 6.5 : paperFormat === 'A5' ? 7.4 : 8.4) }}
                                      >
                                        {didacticOverrides.characteristics.trim() || cardItem.characteristics || cardItem.notes}
                                      </div>
                                    ) : (
                                      <div className="space-y-2 pt-0.5">
                                        <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-2.5`} />
                                        <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-2.5`} />
                                        {!compactDual && <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-2.5`} />}
                                        {paperFormat === 'A4' && <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-2.5`} />}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* هـ. اللواحق وتاريخ الدخول — Accessoires Éventuels & Date d'entrée */}
                                <div className={`grid grid-cols-12 ${cellBorderClass} bg-white flex-[0.9] min-h-0`}>
                                  <div className="col-span-4 border-l border-black flex flex-col min-h-0">
                                    <div
                                      className={`${hdrBg} border-b border-black py-0.5 px-1.5 text-center font-extrabold leading-tight shrink-0`}
                                      style={{ fontSize: sp(compactDual ? 5.8 : paperFormat === 'A5' ? 6.4 : 7.4) }}
                                    >
                                      <div>تاريخ الدخول</div>
                                      <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5.2 : paperFormat === 'A5' ? 5.8 : 6.6) }} dir="ltr">Date d'entrée</div>
                                    </div>
                                    <div
                                      className={`flex-1 flex items-center justify-center p-1.5 font-mono font-bold ${compactDual ? 'min-h-[26px]' : paperFormat === 'A4' ? 'min-h-[68px]' : 'min-h-[46px]'}`}
                                      style={{ fontSize: sp(compactDual ? 6.5 : paperFormat === 'A5' ? 7.4 : 8.4) }}
                                    >
                                      {!cardBlank && (didacticOverrides.entryDate.trim() || cardItem.entryDate || cardItem.foundationalInventory)
                                        ? (didacticOverrides.entryDate.trim() || cardItem.entryDate || cardItem.foundationalInventory)
                                        : <div className={`w-full border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-3`} />}
                                    </div>
                                  </div>
                                  <div className="col-span-8 flex flex-col min-h-0">
                                    <div
                                      className={`${hdrBg} border-b border-black py-0.5 px-1.5 text-center font-extrabold leading-tight shrink-0`}
                                      style={{ fontSize: sp(compactDual ? 5.8 : paperFormat === 'A5' ? 6.4 : 7.4) }}
                                    >
                                      <div>اللواحق</div>
                                      <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5.2 : paperFormat === 'A5' ? 5.8 : 6.6) }} dir="ltr">Accessoires Éventuels</div>
                                    </div>
                                    <div className={`p-1.5 flex-1 flex flex-col justify-center ${compactDual ? 'min-h-[26px]' : paperFormat === 'A4' ? 'min-h-[68px]' : 'min-h-[46px]'}`}>
                                      {!cardBlank && (didacticOverrides.accessories.trim() || cardItem.accessories) ? (
                                        <div
                                          className="font-semibold leading-snug"
                                          style={{ fontSize: sp(compactDual ? 6.5 : paperFormat === 'A5' ? 7.4 : 8.4) }}
                                        >
                                          {didacticOverrides.accessories.trim() || cardItem.accessories}
                                        </div>
                                      ) : (
                                        <div className="space-y-2 pt-0.5">
                                          <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-2.5`} />
                                          <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-2.5`} />
                                          {!compactDual && <div className={`border-b ${lineStyle === 'solid' ? 'border-solid' : 'border-dotted'} border-gray-500 h-2.5`} />}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* و. جدول القيد المالي والتخصيص — Suivi Financier et Affectation */}
                              <div className="shrink-0">
                                <table
                                  className={`w-full border-collapse ${cellBorderClass} text-center table-fixed`}
                                  style={{ fontSize: sp(compactDual ? 5.8 : paperFormat === 'A5' ? 6.4 : 7.4) }}
                                >
                                  <thead>
                                    <tr className={`${hdrBg} font-extrabold border-b border-black`}>
                                      <th className={`${cellBorderClass} p-0.5 w-[15%]`}>
                                        <div>تاريخ الدخول</div>
                                        <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Date d'entrée</div>
                                      </th>
                                      <th className={`${cellBorderClass} p-0.5 w-[9%]`}>
                                        <div>الكمية</div>
                                        <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Qté</div>
                                      </th>
                                      <th className={`${cellBorderClass} p-0.5 w-[15%]`}>
                                        <div>سعر الوحدة</div>
                                        <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Prix Unitaire (P.U.)</div>
                                      </th>
                                      <th className={`${cellBorderClass} p-0.5 w-[16%]`}>
                                        <div>المبلغ</div>
                                        <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Montant</div>
                                      </th>
                                      <th className={`${cellBorderClass} p-0.5 w-[23%]`}>
                                        <div>الممون</div>
                                        <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Fournisseur</div>
                                      </th>
                                      <th className={`${cellBorderClass} p-0.5 w-[22%]`}>
                                        <div>التخصيص</div>
                                        <div className="font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Affectation</div>
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {!cardBlank && (
                                      <tr style={{ height: `${financeRowH}px` }} className="border-b border-black font-bold tabular-nums leading-tight bg-white">
                                        <td className={`${cellBorderClass} px-1 py-0.5 align-middle`}>{didacticOverrides.entryDate.trim() || cardItem.entryDate || cardItem.foundationalInventory || '—'}</td>
                                        <td className={`${cellBorderClass} px-1 py-0.5 align-middle font-black`}>{cardItem.totalQuantity}</td>
                                        <td className={`${cellBorderClass} px-1 py-0.5 align-middle`} dir="ltr">
                                          {(() => {
                                            const rawP = String(cardItem.price || '').trim();
                                            const cleanP = rawP ? (rawP.includes('دج') ? rawP.replace(/دج/g, '').trim() : rawP) : '';
                                            return cleanP ? `${cleanP} دج` : '—';
                                          })()}
                                        </td>
                                        <td className={`${cellBorderClass} px-1 py-0.5 align-middle font-black`} dir="ltr">
                                          {(() => {
                                            const rawP = String(cardItem.price || '').trim();
                                            const cleanP = rawP ? (rawP.includes('دج') ? rawP.replace(/دج/g, '').trim() : rawP) : '';
                                            const n = cleanP ? Number(cleanP.replace(/[^\d.]/g, '')) : NaN;
                                            return !Number.isNaN(n) && n > 0 && cardItem.totalQuantity > 0
                                              ? `${Math.round(n * cardItem.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} دج`
                                              : '—';
                                          })()}
                                        </td>
                                        <td className={`${cellBorderClass} px-1 py-0.5 align-middle truncate`}>{cardItem.supplier || '—'}</td>
                                        <td className={`${cellBorderClass} px-1 py-0.5 align-middle truncate`}>{didacticOverrides.affectation.trim() || cardItem.affectation || cardItem.location || 'مخبر الوسائل التعليمية'}</td>
                                      </tr>
                                    )}
                                    {[...Array(cardBlank ? 5 : 4)].map((_, idx) => (
                                      <tr
                                        key={idx}
                                        style={{ height: `${financeRowH}px` }}
                                        className={`border-b border-black ${tableStriped && printBackgrounds && (cardBlank ? idx % 2 === 1 : idx % 2 === 0) ? 'bg-[#f8faf8]' : 'bg-white'}`}
                                      >
                                        <td className={`${cellBorderClass} px-1 py-0.5`}>&nbsp;</td>
                                        <td className={`${cellBorderClass} px-1 py-0.5`}>&nbsp;</td>
                                        <td className={`${cellBorderClass} px-1 py-0.5`}>&nbsp;</td>
                                        <td className={`${cellBorderClass} px-1 py-0.5`}>&nbsp;</td>
                                        <td className={`${cellBorderClass} px-1 py-0.5`}>&nbsp;</td>
                                        <td className={`${cellBorderClass} px-1 py-0.5`}>&nbsp;</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          ) : (
                            /* ── BILINGUAL CARD BACK ── */
                            <div className="flex-1 min-h-0 flex flex-col gap-1">
                              <div className={`${cellBorderClass} ${subHdrBg} px-2.5 py-0.5 flex items-center justify-between shrink-0`}>
                                <div className="font-black" style={{ fontSize: sp(compactDual ? 8 : paperFormat === 'A4' ? 11 : 9.5) }}>
                                  بطاقة جرد الوسائل التعليمية
                                  {!cardBlank && <span className="font-mono ms-1.5" style={{ fontSize: sp(compactDual ? 7 : 8) }}>({cardItem.serialNumber})</span>}
                                </div>
                                <div className="font-extrabold tracking-wide text-gray-800" style={{ fontSize: sp(compactDual ? 6.5 : paperFormat === 'A4' ? 8.5 : 7.5) }} dir="ltr">FICHE D'INVENTAIRE</div>
                              </div>

                              <div className="flex-1 min-h-0 flex flex-col gap-1">
                                {/* أ. التكفل المستمر */}
                                <div className="flex-[1.15] min-h-0 flex flex-col">
                                  <div
                                    className={`${versoSecBg} ${cellBorderClass} border-b-0 px-2 py-0.5 flex items-center justify-between font-black shrink-0`}
                                    style={{ fontSize: sp(compactDual ? 6.2 : paperFormat === 'A5' ? 7 : 8) }}
                                  >
                                    <span>أ. التكفل المستمر</span>
                                    <span style={{ fontSize: sp(compactDual ? 5.6 : paperFormat === 'A5' ? 6.4 : 7.4) }} dir="ltr">Prise en charge continue</span>
                                  </div>
                                  <table
                                    className={`w-full h-full flex-1 border-collapse ${cellBorderClass} text-center table-fixed`}
                                    style={{ fontSize: sp(compactDual ? 5.8 : paperFormat === 'A5' ? 6.4 : 7.4) }}
                                  >
                                    <thead>
                                      <tr className={`${hdrBg} font-extrabold border-b border-black h-5`}>
                                        <th className={`${cellBorderClass} p-0.5 w-[22%]`}>التاريخ<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Date</span></th>
                                        <th className={`${cellBorderClass} p-0.5 w-[50%]`}>اسم الموظف المسؤول<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Nom de l'agent responsable</span></th>
                                        <th className={`${cellBorderClass} p-0.5 w-[28%]`}>الإمضاء<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Signature</span></th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {[...Array(versoCounts.priseEnCharge)].map((_, idx) => (
                                        <tr key={idx} className={`border-b border-black ${tableStriped && printBackgrounds && idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}`}>
                                          <td className={cellBorderClass} /><td className={cellBorderClass} /><td className={cellBorderClass} />
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>

                                {/* ب. تغيير التعيين */}
                                <div className="flex-1 min-h-0 flex flex-col">
                                  <div
                                    className={`${versoSecBg} ${cellBorderClass} border-b-0 px-2 py-0.5 flex items-center justify-between font-black shrink-0`}
                                    style={{ fontSize: sp(compactDual ? 6.2 : paperFormat === 'A5' ? 7 : 8) }}
                                  >
                                    <span>ب. تغيير التعيين</span>
                                    <span style={{ fontSize: sp(compactDual ? 5.6 : paperFormat === 'A5' ? 6.4 : 7.4) }} dir="ltr">Changement d'affectation</span>
                                  </div>
                                  <table
                                    className={`w-full h-full flex-1 border-collapse ${cellBorderClass} text-center table-fixed`}
                                    style={{ fontSize: sp(compactDual ? 5.8 : paperFormat === 'A5' ? 6.4 : 7.4) }}
                                  >
                                    <thead>
                                      <tr className={`${hdrBg} font-extrabold border-b border-black`}>
                                        <th rowSpan={2} className={`${cellBorderClass} p-0.5 w-[15%]`}>تاريخ القرار<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Date de décision</span></th>
                                        <th rowSpan={2} className={`${cellBorderClass} p-0.5 w-[8%]`}>الكمية<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Qté</span></th>
                                        <th colSpan={2} className={`${cellBorderClass} p-0.5 w-[32%]`}>الإمضاء<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Signature</span></th>
                                        <th rowSpan={2} className={`${cellBorderClass} p-0.5 w-[18%]`}>رقم الجرد<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">N° d'inventaire</span></th>
                                        <th rowSpan={2} className={`${cellBorderClass} p-0.5 w-[27%]`}>التعيين الجديد<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Nouvelle affectation</span></th>
                                      </tr>
                                      <tr className={`${hdrBg} font-extrabold border-b border-black`}>
                                        <th className={`${cellBorderClass} p-0.5 w-[16%]`}>المقتصد<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Économe</span></th>
                                        <th className={`${cellBorderClass} p-0.5 w-[16%]`}>العون المسؤول<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Agent responsable</span></th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {[...Array(versoCounts.affectation)].map((_, idx) => (
                                        <tr key={idx} className={`border-b border-black ${tableStriped && printBackgrounds && idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}`}>
                                          <td className={cellBorderClass} /><td className={cellBorderClass} /><td className={cellBorderClass} /><td className={cellBorderClass} /><td className={cellBorderClass} /><td className={cellBorderClass} />
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>

                                {/* ج. الإتلاف */}
                                <div className="flex-1 min-h-0 flex flex-col">
                                  <div
                                    className={`${versoSecBg} ${cellBorderClass} border-b-0 px-2 py-0.5 flex items-center justify-between font-black shrink-0`}
                                    style={{ fontSize: sp(compactDual ? 6.2 : paperFormat === 'A5' ? 7 : 8) }}
                                  >
                                    <span>ج. الإتلاف</span>
                                    <span style={{ fontSize: sp(compactDual ? 5.6 : paperFormat === 'A5' ? 6.4 : 7.4) }} dir="ltr">Réforme / Mise au rebut</span>
                                  </div>
                                  <table
                                    className={`w-full h-full flex-1 border-collapse ${cellBorderClass} text-center table-fixed`}
                                    style={{ fontSize: sp(compactDual ? 5.8 : paperFormat === 'A5' ? 6.4 : 7.4) }}
                                  >
                                    <thead>
                                      <tr className={`${hdrBg} font-extrabold border-b border-black`}>
                                        <th rowSpan={2} className={`${cellBorderClass} p-0.5 w-[15%]`}>تاريخ القرار<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Date de décision</span></th>
                                        <th rowSpan={2} className={`${cellBorderClass} p-0.5 w-[8%]`}>الكمية<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Qté</span></th>
                                        <th colSpan={2} className={`${cellBorderClass} p-0.5 w-[32%]`}>الإمضاء<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Signature</span></th>
                                        <th rowSpan={2} className={`${cellBorderClass} p-0.5 w-[18%]`}>رقم الجرد<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">N° d'inventaire</span></th>
                                        <th rowSpan={2} className={`${cellBorderClass} p-0.5 w-[27%]`}>ملاحظة (التعيين)<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Observation (Affectation)</span></th>
                                      </tr>
                                      <tr className={`${hdrBg} font-extrabold border-b border-black`}>
                                        <th className={`${cellBorderClass} p-0.5 w-[16%]`}>المقتصد<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Économe</span></th>
                                        <th className={`${cellBorderClass} p-0.5 w-[16%]`}>العون المسؤول<span className="block font-bold text-gray-700" style={{ fontSize: sp(compactDual ? 5 : paperFormat === 'A5' ? 5.6 : 6.4) }} dir="ltr">Agent responsable</span></th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {[...Array(versoCounts.reforme)].map((_, idx) => (
                                        <tr key={idx} className={`border-b border-black ${tableStriped && printBackgrounds && idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}`}>
                                          <td className={cellBorderClass} /><td className={cellBorderClass} /><td className={cellBorderClass} /><td className={cellBorderClass} /><td className={cellBorderClass} /><td className={cellBorderClass} />
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>

                              {/* Optional Signatures Row on Card Verso */}
                              {includeCardSignatures && previewSigners.length > 0 && (
                                <div
                                  className="grid gap-1.5 border border-black px-1.5 py-1 shrink-0 text-center font-extrabold"
                                  style={{
                                    gridTemplateColumns: `repeat(${Math.max(1, previewSigners.length)}, minmax(0, 1fr))`,
                                    fontSize: sp(compactDual ? 5 : 6),
                                  }}
                                >
                                  {previewSigners.map((s, idx) => (
                                    <div key={idx}>
                                      <div className="underline">{s.title}</div>
                                      <div className={`${compactDual ? 'h-4' : 'h-[22px]'} flex items-center justify-center`}>
                                        {reserveStampSpace && (
                                          <span className="inline-flex items-center justify-center min-w-[36px] h-[18px] rounded-full border border-dashed border-gray-400 px-1.5 text-[4.5pt] text-gray-500">
                                            الختم
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    };

                    const secondDualItem: InventoryItemForPrint | null = isDual
                      ? isBlank
                        ? (copies > 1 ? currentItem : null)
                        : printScope === 'all'
                          ? (items[selectedIndex + 1] || (copies > 1 ? currentItem : null))
                          : (copies > 1 ? currentItem : null)
                      : null;

                    return (
                      <div className="relative z-[1] flex-1 min-h-0 flex flex-col justify-between">
                        {isDual ? (
                          <div className="flex-1 min-h-0 flex flex-col justify-between gap-1">
                            {renderSingleCardPreview(currentItem, true)}
                            {showDualCutLine ? (
                              <div className="border-t border-dashed border-gray-500 text-center text-[6.8pt] font-bold text-gray-600 pt-0.5 shrink-0">
                                ✂ خط القطع والفصل المعتمد للبطاقات (A5) ✂
                              </div>
                            ) : (
                              <div className="h-1.5 shrink-0" />
                            )}
                            {secondDualItem ? (
                              renderSingleCardPreview(secondDualItem, true)
                            ) : (
                              <div className="flex-1 min-h-0 border border-dashed border-gray-400 flex items-center justify-center text-xs font-bold text-gray-400">
                                بطاقة فارغة (نهاية القائمة)
                              </div>
                            )}
                          </div>
                        ) : (
                          renderSingleCardPreview(currentItem, false)
                        )}

                        {(includePageFooter || customDisclaimer.trim()) && (
                          <div
                            className="border-t border-dotted border-gray-400 pt-1 mt-1 flex flex-wrap items-center justify-between gap-2 text-gray-600 tabular-nums shrink-0"
                            style={{ fontSize: sp(isDual ? 5 : 6) }}
                          >
                            <span>{formattedSchool} · {activeAcademicYear}</span>
                            {customDisclaimer.trim() && <span className="font-bold text-gray-800">{customDisclaimer}</span>}
                            {includePageFooter && <span>{activeSide === 'front' ? 'الوجه الأمامي' : 'الوجه الخلفي'} · صفحة {activeSide === 'front' ? 1 : 2} من {printMetrics.pagesCount} · {currentPrintStamp}</span>}
                          </div>
                        )}
                      </div>
                    );
                  })()
                )}
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* ══════════════════════════════════════════════════════════════════ */}
          {/* ── 3. Modal Footer Bar ───────────────────────────────────────── */}
          {/* ══════════════════════════════════════════════════════════════════ */}
          <div className="px-5 py-3 bg-surface-container-low border-t border-outline/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="text-xs font-bold text-on-surface/70 flex items-center gap-2">
              <span className="p-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                <Check size={14} />
              </span>
              <span>
                النموذج جاهز للطباعة بالتنسيق المعتمد (
                {printScope === 'table'
                  ? `${formatCaps.paperLabel} • ${formatCaps.dimensionsMm} • السجل كجدول`
                  : `${formatCaps.paperLabel} • ${printSides === 'both' ? 'الوجهان معاً' : printSides === 'front' ? 'وجه أمامي' : 'وجه خلفي'} • ${
                      isBlank ? `استمارة فارغة (${copies})` : printScope === 'all' ? `جميع البطاقات (${items.length})` : 'بطاقة مفردة'
                    }`
                }
                )
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-surface text-on-surface/70 hover:text-on-surface hover:bg-surface-container rounded-xl text-xs font-bold transition-all border border-outline/10 cursor-pointer whitespace-nowrap"
              >
                إغلاق
              </button>
              <button
                type="button"
                onClick={handlePrintInNewTab}
                disabled={isPrinting}
                className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-black text-xs shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <ExternalLink size={14} />
                <span>الطباعة في تبويب مستقل</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                disabled={isPrinting}
                className="px-6 py-2.5 bg-primary hover:bg-primary-container text-white rounded-xl font-black text-xs shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                {isPrinting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>جاري الطباعة...</span>
                  </>
                ) : (
                  <>
                    <Printer size={15} />
                    <span>{printScope === 'table' ? 'طباعة السجل الآن' : 'طباعة البطاقات الآن'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
}
