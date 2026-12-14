import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Printer,
  Download,
  FileSpreadsheet,
  X,
  FileText,
  Edit3,
  Maximize2,
  Minimize2,
  Layers,
  SlidersHorizontal,
  Check,
  ExternalLink,
} from 'lucide-react';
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
  printInventoryCards,
  openInventoryCardsInNewTab,
  downloadInventoryCardsHtml,
} from '../services/inventoryCardPrintService';
import { usePrintSettings } from '../context/PrintSettingsContext';
import { useSchool } from '../context/SchoolContext';
import { formatSchoolWithCommune, resolveActiveLabRank } from '../lib/utils';
import InventoryPrintSettingsDrawer, {
  DidacticOverridesState,
  SettingsTabId,
} from './inventory-print/InventoryPrintSettingsDrawer';
import InventoryPrintPreviewPane from './inventory-print/InventoryPrintPreviewPane';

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
    registryName?: string;
    designationAr?: string;
    designationFr?: string;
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

  const [mode, setMode] = useState<'filled' | 'blank'>(initialMode);
  const cardTemplate: InventoryCardTemplate = 'bilingual_didactic';
  const [printScope, setPrintScope] = useState<PrintScope>(initialScope);
  const [paperFormat, setPaperFormat] = useState<PaperFormat>(initialPaperFormat);
  const [printSides, setPrintSides] = useState<PrintSides>(initialPrintSides);
  const [activeSide, setActiveSide] = useState<'front' | 'back'>('front');
  const [tablePreviewSide, setTablePreviewSide] = useState<'front' | 'back'>('front');
  const effectivePreviewSide: 'front' | 'back' = printScope === 'table' ? tablePreviewSide : activeSide;
  const [activeSettingsTab, setActiveSettingsTab] = useState<SettingsTabId>('page');

  const [didacticOverrides, setDidacticOverrides] = useState<DidacticOverridesState>({
    registryName: '',
    designationAr: '',
    designationFr: '',
    fichier: '',
    section: '',
    characteristics: '',
    accessories: '',
    entryDate: '',
    affectation: '',
  });

  const [selectedIndex, setSelectedIndex] = useState<number>(0);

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

  const [orientation, setOrientation] = useState<PrintOrientationOption>('auto');
  const [gutterMm, setGutterMm] = useState<number>(globalSettings.layout.gutterMm ?? 0);
  const [fontFamily, setFontFamily] = useState<PrintFontFamilyOption>(globalSettings.layout.fontFamily || 'Cairo');
  const [customScalePercent, setCustomScalePercent] = useState<number>(globalSettings.layout.customScalePercent ?? 100);
  const [lineHeight, setLineHeight] = useState<PrintLineHeightOption>(globalSettings.layout.lineHeight || 'normal');

  const [tableStriped, setTableStriped] = useState<boolean>(globalSettings.appearance.tableStriped ?? false);
  const [compactRows, setCompactRows] = useState<boolean>(globalSettings.appearance.compactRows ?? false);
  const [highContrastBorders, setHighContrastBorders] = useState<boolean>(globalSettings.appearance.highContrastBorders ?? false);
  const [printBackgrounds, setPrintBackgrounds] = useState<boolean>(globalSettings.appearance.printBackgrounds ?? true);

  const [watermark, setWatermark] = useState<PrintWatermarkOption>(globalSettings.appearance.watermark || 'none');
  const [customWatermarkText, setCustomWatermarkText] = useState<string>(globalSettings.appearance.customWatermarkText || '');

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

  const [showPrintDateTime, setShowPrintDateTime] = useState<boolean>(globalSettings.appearance.showPrintDateTime ?? true);
  const [customDisclaimer, setCustomDisclaimer] = useState<string>('');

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

  const [isPrinting, setIsPrinting] = useState<boolean>(false);
  const [isExportingExcel, setIsExportingExcel] = useState<boolean>(false);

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
        registryName: initialDidacticOverrides?.registryName || '',
        designationAr: initialDidacticOverrides?.designationAr || '',
        designationFr: initialDidacticOverrides?.designationFr || '',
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

  const buildPrintPayload = useCallback(() => {
    const mergeDidactic = (it: InventoryItemForPrint): InventoryItemForPrint => ({
      ...it,
      registryName: didacticOverrides.registryName?.trim() || it.registryName,
      designationAr: didacticOverrides.designationAr?.trim() || it.designationAr,
      designationFr: didacticOverrides.designationFr?.trim() || it.designationFr,
      fichier: didacticOverrides.fichier.trim() || it.fichier,
      section: didacticOverrides.section.trim() || it.section,
      characteristics: didacticOverrides.characteristics.trim() || it.characteristics,
      accessories: didacticOverrides.accessories.trim() || it.accessories,
      entryDate: didacticOverrides.entryDate.trim() || it.entryDate,
      affectation: didacticOverrides.affectation.trim() || it.affectation,
    });

    let targetItems: InventoryItemForPrint[];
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
        registryName: '',
        designationAr: '',
        designationFr: '',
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
      XLSX.utils.book_append_sheet(wb, ws, 'بطاقات الجرد');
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
  const defaultLabRankLabel = resolveActiveLabRank(jobTitle, globalSettings.signatures.labManagerTitle);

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
          {/* 1. Top Modal Header & Primary Actions */}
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

            <div className="flex items-center gap-1.5 sm:gap-2">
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

              <button
                type="button"
                onClick={handleDownloadHtml}
                className="px-3 py-2 rounded-xl text-xs font-black bg-surface text-primary border border-primary/25 hover:bg-primary/5 flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
                title="تنزيل ملف HTML جاهز للطباعة (A4 / A5)"
              >
                <FileText size={14} />
                <span className="hidden md:inline">تصدير HTML</span>
              </button>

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

              <button
                type="button"
                onClick={() => setIsFullscreen(prev => !prev)}
                className="p-2 text-on-surface/60 hover:text-primary hover:bg-surface-container rounded-xl transition-colors cursor-pointer border border-outline/10"
                title={isFullscreen ? 'إنهاء ملء الشاشة' : 'ملء الشاشة'}
              >
                {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>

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

          {/* 2. Modal Center Area: Sidebar Settings & Live Canvas */}
          <div className="flex-1 flex overflow-hidden relative">
            <InventoryPrintSettingsDrawer
              showSettingsDrawer={showSettingsDrawer}
              formatCaps={formatCaps}
              resolvedOrientation={resolvedOrientation}
              activeSettingsTab={activeSettingsTab}
              setActiveSettingsTab={setActiveSettingsTab}
              paperFormat={paperFormat}
              setPaperFormat={setPaperFormat}
              handlePrintInNewTab={handlePrintInNewTab}
              isPrinting={isPrinting}
              printMetrics={printMetrics}
              applySmartPreset={applySmartPreset}
              printScope={printScope}
              isBlank={isBlank}
              selectedIndex={selectedIndex}
              setSelectedIndex={setSelectedIndex}
              items={items}
              currentItem={currentItem}
              orientation={orientation}
              setOrientation={setOrientation}
              paperMargins={paperMargins}
              setPaperMargins={setPaperMargins}
              gutterMm={gutterMm}
              setGutterMm={setGutterMm}
              printSides={printSides}
              setPrintSides={setPrintSides}
              duplexOrder={duplexOrder}
              setDuplexOrder={setDuplexOrder}
              showDualCutLine={showDualCutLine}
              setShowDualCutLine={setShowDualCutLine}
              copies={copies}
              setCopies={setCopies}
              fontFamily={fontFamily}
              setFontFamily={setFontFamily}
              printFontScale={printFontScale}
              setPrintFontScale={setPrintFontScale}
              customScalePercent={customScalePercent}
              setCustomScalePercent={setCustomScalePercent}
              colorMode={colorMode}
              setColorMode={setColorMode}
              setIsEconomical={setIsEconomical}
              cardBorderStyle={cardBorderStyle}
              setCardBorderStyle={setCardBorderStyle}
              lineHeight={lineHeight}
              setLineHeight={setLineHeight}
              highContrastBorders={highContrastBorders}
              setHighContrastBorders={setHighContrastBorders}
              tableStriped={tableStriped}
              setTableStriped={setTableStriped}
              compactRows={compactRows}
              setCompactRows={setCompactRows}
              printBackgrounds={printBackgrounds}
              setPrintBackgrounds={setPrintBackgrounds}
              financialTableHeight={financialTableHeight}
              setFinancialTableHeight={setFinancialTableHeight}
              versoRowDensity={versoRowDensity}
              setVersoRowDensity={setVersoRowDensity}
              lineStyle={lineStyle}
              setLineStyle={setLineStyle}
              watermark={watermark}
              setWatermark={setWatermark}
              customWatermarkText={customWatermarkText}
              setCustomWatermarkText={setCustomWatermarkText}
              headerStyle={headerStyle}
              setHeaderStyle={setHeaderStyle}
              includeOfficialHeader={includeOfficialHeader}
              setIncludeOfficialHeader={setIncludeOfficialHeader}
              showRepublicHeader={showRepublicHeader}
              setShowRepublicHeader={setShowRepublicHeader}
              showMinistry={showMinistry}
              setShowMinistry={setShowMinistry}
              showInstitutionDetails={showInstitutionDetails}
              setShowInstitutionDetails={setShowInstitutionDetails}
              showLogo={showLogo}
              setShowLogo={setShowLogo}
              showDate={showDate}
              setShowDate={setShowDate}
              countryOverride={countryOverride}
              setCountryOverride={setCountryOverride}
              ministryOverride={ministryOverride}
              setMinistryOverride={setMinistryOverride}
              directorateOverride={directorateOverride}
              setDirectorateOverride={setDirectorateOverride}
              schoolNameOverride={schoolNameOverride}
              setSchoolNameOverride={setSchoolNameOverride}
              communeOverride={communeOverride}
              setCommuneOverride={setCommuneOverride}
              laboratoryOverride={laboratoryOverride}
              setLaboratoryOverride={setLaboratoryOverride}
              academicYearOverride={academicYearOverride}
              setAcademicYearOverride={setAcademicYearOverride}
              customLogoUrl={customLogoUrl}
              setCustomLogoUrl={setCustomLogoUrl}
              includeStampBox={includeStampBox}
              setIncludeStampBox={setIncludeStampBox}
              includeQrCode={includeQrCode}
              setIncludeQrCode={setIncludeQrCode}
              qrPayloadMode={qrPayloadMode}
              setQrPayloadMode={setQrPayloadMode}
              includePageFooter={includePageFooter}
              setIncludePageFooter={setIncludePageFooter}
              showPrintDateTime={showPrintDateTime}
              setShowPrintDateTime={setShowPrintDateTime}
              customDisclaimer={customDisclaimer}
              setCustomDisclaimer={setCustomDisclaimer}
              showSignatures={showSignatures}
              setShowSignatures={setShowSignatures}
              includeCardSignatures={includeCardSignatures}
              setIncludeCardSignatures={setIncludeCardSignatures}
              reserveStampSpace={reserveStampSpace}
              setReserveStampSpace={setReserveStampSpace}
              showEconomist={showEconomist}
              setShowEconomist={setShowEconomist}
              economistTitle={economistTitle}
              setEconomistTitle={setEconomistTitle}
              showLabManager={showLabManager}
              setShowLabManager={setShowLabManager}
              labManagerTitle={labManagerTitle}
              setLabManagerTitle={setLabManagerTitle}
              defaultLabRankLabel={defaultLabRankLabel}
              includeSupervisorStamp={includeSupervisorStamp}
              setIncludeSupervisorStamp={setIncludeSupervisorStamp}
              nazirTitle={nazirTitle}
              setNazirTitle={setNazirTitle}
              showTeacher={showTeacher}
              setShowTeacher={setShowTeacher}
              teacherTitle={teacherTitle}
              setTeacherTitle={setTeacherTitle}
              showInspector={showInspector}
              setShowInspector={setShowInspector}
              inspectorTitle={inspectorTitle}
              setInspectorTitle={setInspectorTitle}
              showPrincipal={showPrincipal}
              setShowPrincipal={setShowPrincipal}
              principalTitle={principalTitle}
              setPrincipalTitle={setPrincipalTitle}
              showPrintTips={showPrintTips}
              setShowPrintTips={setShowPrintTips}
              didacticOverrides={didacticOverrides}
              setDidacticOverrides={setDidacticOverrides}
              saveFeedback={saveFeedback}
              handleSaveAsDefaults={handleSaveAsDefaults}
              isSaving={isSaving}
              handleResetOptions={handleResetOptions}
            />

            <InventoryPrintPreviewPane
              printScope={printScope}
              activeSide={activeSide}
              setActiveSide={setActiveSide}
              gutterMm={gutterMm}
              tablePreviewSide={tablePreviewSide}
              setTablePreviewSide={setTablePreviewSide}
              printMetrics={printMetrics}
              items={items}
              selectedIndex={selectedIndex}
              isBlank={isBlank}
              copies={copies}
              currentItem={currentItem}
              zoom={zoom}
              setZoom={setZoom}
              previewScrollRef={previewScrollRef}
              effectivePreviewSide={effectivePreviewSide}
              simDim={simDim}
              formatCaps={formatCaps}
              paperMargins={paperMargins}
              highContrastBorders={highContrastBorders}
              colorMode={colorMode}
              previewFontFamilyCss={previewFontFamilyCss}
              previewLineHeightValue={previewLineHeightValue}
              sp={sp}
              resolvedWatermarkLabel={resolvedWatermarkLabel}
              includeOfficialHeader={includeOfficialHeader}
              headerStyle={headerStyle}
              showInstitutionDetails={showInstitutionDetails}
              activeDirectorate={activeDirectorate}
              formattedSchool={formattedSchool}
              laboratoryOverride={laboratoryOverride}
              showLogo={showLogo}
              logoSrc={logoSrc}
              showRepublicHeader={showRepublicHeader}
              countryOverride={countryOverride}
              showMinistry={showMinistry}
              ministryOverride={ministryOverride}
              showDate={showDate}
              activeAcademicYear={activeAcademicYear}
              printBackgrounds={printBackgrounds}
              compactRows={compactRows}
              tableStriped={tableStriped}
              previewSigners={previewSigners}
              reserveStampSpace={reserveStampSpace}
              includePageFooter={includePageFooter}
              customDisclaimer={customDisclaimer}
              currentPrintStamp={currentPrintStamp}
              paperFormat={paperFormat}
              cardBorderStyle={cardBorderStyle}
              financialTableHeight={financialTableHeight}
              versoRowDensity={versoRowDensity}
              qrPayloadMode={qrPayloadMode}
              activeSchoolName={activeSchoolName}
              lineStyle={lineStyle}
              includeQrCode={includeQrCode}
              includeStampBox={includeStampBox}
              didacticOverrides={didacticOverrides}
              includeCardSignatures={includeCardSignatures}
              showDualCutLine={showDualCutLine}
            />
          </div>

          {/* 3. Modal Footer Bar */}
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
