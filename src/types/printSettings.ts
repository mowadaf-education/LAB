import { getCurrentAcademicYear, getCurrentFiscalYear } from '../lib/utils';

export type PrintPaperSize = 'a4' | 'a3' | 'a5' | 'letter';
export type PrintOrientation = 'portrait' | 'landscape' | 'auto';
export type PrintMargins = 'compact' | 'standard' | 'spacious';
export type PrintScale = 'small' | 'normal' | 'large';
export type PrintColorMode = 'color' | 'grayscale' | 'blackAndWhite';
export type PrintHeaderStyle = 'official' | 'compact' | 'modern' | 'minimal';
export type QRStickerPreset = '2x4' | '3x7' | '4x8' | 'custom';
export type PrintWatermark = 'none' | 'official' | 'draft' | 'confidential' | 'certified' | 'lab_copy' | 'custom';
export type PrintBorderStyle = 'standard' | 'high_contrast' | 'double_official' | 'minimal';
export type PrintLineHeight = 'compact' | 'normal' | 'relaxed';

export interface InstitutionPrintSettings {
  country: string;
  ministry: string;
  directorate: string;
  school: string;
  commune?: string;
  laboratory: string;
  academicYear: string;
  fiscalYear?: string;
  headerStyle: PrintHeaderStyle;
  showRepublicHeader: boolean;
  showMinistry: boolean;
  showLogo: boolean;
  showDate: boolean;
  showInstitutionDetails?: boolean;
  customLogoUrl?: string;
}

export interface LayoutPrintSettings {
  paperSize: PrintPaperSize;
  orientation: PrintOrientation;
  margins: PrintMargins;
  fontSizeScale: PrintScale;
  fontFamily: 'Amiri' | 'Cairo' | 'ManaraDocs' | 'system';
  copies?: number;
  gutterMm?: number;
  customScalePercent?: number;
  lineHeight?: PrintLineHeight;
}

export interface AppearancePrintSettings {
  colorMode: PrintColorMode;
  tableStriped: boolean;
  compactRows: boolean;
  printBackgrounds: boolean;
  highContrastBorders: boolean;
  watermark?: PrintWatermark;
  customWatermarkText?: string;
  borderStyle?: PrintBorderStyle;
  showPageNumbers?: boolean;
  showPrintDateTime?: boolean;
}

export interface SignaturesPrintSettings {
  showSignatures: boolean;
  showLabManager: boolean;
  labManagerTitle: string;
  showPrincipal: boolean;
  principalTitle: string;
  showTeacher: boolean;
  teacherTitle: string;
  showInspector: boolean;
  inspectorTitle: string;
  showNazir?: boolean;
  nazirTitle?: string;
  showEconomist?: boolean;
  economistTitle?: string;
  signersCount?: number;
  reserveStampSpace: boolean;
  customDisclaimer: string;
}

export interface QRStickerPrintSettings {
  preset: QRStickerPreset;
  gridColumns: number;
  gridRows: number;
  stickerWidthMm: number;
  stickerHeightMm: number;
  showLogo: boolean;
  showSchoolName: boolean;
  showItemCode: boolean;
  showCategory: boolean;
  showStorageLocation: boolean;
  qrSize: number;
}

export interface PrintSettings {
  institution: InstitutionPrintSettings;
  layout: LayoutPrintSettings;
  appearance: AppearancePrintSettings;
  signatures: SignaturesPrintSettings;
  qrSticker: QRStickerPrintSettings;
  defaultOutput: 'dialog' | 'instant_print' | 'pdf';
  lastUpdated?: string;
}

export const DEFAULT_PRINT_SETTINGS: PrintSettings = {
  institution: {
    country: 'الجمهورية الجزائرية الديمقراطية الشعبية',
    ministry: 'وزارة التربية الوطنية',
    directorate: 'مديرية التربية لولاية الجزائر',
    school: 'مؤسسة التعليم الثانوي والتقني',
    commune: '',
    laboratory: 'مخبر العلوم الفيزيائية و العلوم الطبيعية',
    academicYear: getCurrentAcademicYear(),
    fiscalYear: getCurrentFiscalYear(),
    headerStyle: 'official',
    showRepublicHeader: true,
    showMinistry: true,
    showLogo: true,
    showDate: true,
    showInstitutionDetails: true,
    customLogoUrl: ''
  },
  layout: {
    paperSize: 'a4',
    orientation: 'portrait',
    margins: 'standard',
    fontSizeScale: 'normal',
    fontFamily: 'Cairo',
    copies: 1,
    gutterMm: 0,
    customScalePercent: 100,
    lineHeight: 'normal'
  },
  appearance: {
    colorMode: 'color',
    tableStriped: true,
    compactRows: false,
    printBackgrounds: true,
    highContrastBorders: false,
    watermark: 'none',
    customWatermarkText: '',
    borderStyle: 'standard',
    showPageNumbers: false,
    showPrintDateTime: false
  },
  signatures: {
    showSignatures: true,
    showLabManager: true,
    labManagerTitle: 'الملحق الرئيس بالمخابر',
    showPrincipal: true,
    principalTitle: 'مدير(ة) المؤسسة',
    showTeacher: false,
    teacherTitle: 'الأستاذ المؤطر',
    showInspector: false,
    inspectorTitle: 'مفتش المادة',
    showNazir: true,
    nazirTitle: 'الناظر',
    showEconomist: false,
    economistTitle: 'المقتصد / المسير المالي',
    signersCount: 3,
    reserveStampSpace: true,
    customDisclaimer: 'وثيقة رسمية مصادق عليها صادرة عن النظام الرقمي للمخابر المدرسية'
  },
  qrSticker: {
    preset: '3x7',
    gridColumns: 3,
    gridRows: 7,
    stickerWidthMm: 63.5,
    stickerHeightMm: 38.1,
    showLogo: true,
    showSchoolName: true,
    showItemCode: true,
    showCategory: true,
    showStorageLocation: true,
    qrSize: 80
  },
  defaultOutput: 'dialog'
};

export type StockCardSides = 'both' | 'front' | 'back';
export type StockCardSignersMode = 'both' | 'officer_only' | 'director_only' | 'none';
export type StockCardAccentTheme = 'chemical_blue' | 'ministry_green' | 'slate_dark';

export interface StockCardPrintOptions {
  sides: StockCardSides;
  showHeader: boolean;
  showLogo: boolean;
  showQrCode: boolean;
  showStampBox: boolean;
  showGhs: boolean;
  showCatalogImage: boolean;
  showSafetyStrip: boolean;
  showSafetyRules: boolean;
  showFiscalClose: boolean;
  showInitialStockRow: boolean;
  signersMode: StockCardSignersMode;
  accentTheme: StockCardAccentTheme;
  officerTitleOverride?: string;
  directorTitleOverride?: string;
}

export const DEFAULT_STOCK_CARD_PRINT_OPTIONS: StockCardPrintOptions = {
  sides: 'both',
  showHeader: true,
  showLogo: true,
  showQrCode: true,
  showStampBox: true,
  showGhs: true,
  showCatalogImage: true,
  showSafetyStrip: true,
  showSafetyRules: true,
  showFiscalClose: true,
  showInitialStockRow: true,
  signersMode: 'both',
  accentTheme: 'chemical_blue',
  officerTitleOverride: '',
  directorTitleOverride: ''
};

export type OfficialRegisterPrintMode = 'filled' | 'blank';
export type OfficialRegisterPrintScope = 'filtered' | 'selected' | 'blank_form';

export interface OfficialRegisterPrintOptions {
  mode: OfficialRegisterPrintMode;
  scope: OfficialRegisterPrintScope;
  blankRowsCount: number;
  startPageNumber: number;
  registerFolioNumber: string;
  includeHeader: boolean;
  includeSummary: boolean;
  includeSignatures: boolean;
  includeOpeningClause: boolean;
  includeClosingClause?: boolean;
  showLogo?: boolean;
  customSigners?: string[];
  filterLabel?: string;
}

export const DEFAULT_OFFICIAL_REGISTER_PRINT_OPTIONS: OfficialRegisterPrintOptions = {
  mode: 'filled',
  scope: 'filtered',
  blankRowsCount: 6,
  startPageNumber: 1,
  registerFolioNumber: '',
  includeHeader: true,
  includeSummary: true,
  includeSignatures: true,
  includeOpeningClause: true,
  includeClosingClause: true,
  showLogo: true
};

export interface PrintPreviewData {
  title: string;
  subtitle?: string;
  type?: 'table' | 'cards' | 'stickers' | 'custom';
  headers?: string[];
  rows?: (string | number | null | undefined)[][];
  cards?: Array<{
    title: string;
    code?: string;
    details: Array<{ label: string; value: string | number }>;
    qrValue?: string;
    badges?: string[];
  }>;
  stickers?: Array<{
    id: string;
    name: string;
    qrValue: string;
    category?: string;
    location?: string;
    code?: string;
  }>;
  summaryCards?: Array<{ label: string; value: string | number }>;
  notes?: string;
  customHtml?: string;
  suggestedOrientation?: PrintOrientation;
  suggestedPaperSize?: PrintPaperSize;
  stockCardKind?: 'chemical' | 'glassware';
  defaultStockCardOptions?: Partial<StockCardPrintOptions>;
  officialRegisterKind?: '24-2' | '25-2' | '34-3' | '36-3';
  officialRegisterTitle?: string;
  officialRegisterEntriesCount?: number;
  defaultOfficialRegisterOptions?: Partial<OfficialRegisterPrintOptions>;
  renderCustomHtml?: (
    settings: PrintSettings,
    stockCardOptions: StockCardPrintOptions,
    officialRegisterOptions?: OfficialRegisterPrintOptions
  ) => string;
}

