export type DocCategory = 'all' | 'stamps' | 'requests' | 'reports' | 'minutes' | 'forms' | 'saved';
export type RoutingType = 'direct' | 'hierarchical_nazir' | 'hierarchical_cpe' | 'financial';
export type DocFormatType = 'correspondence' | 'voucher_form' | 'minutes_pv' | 'report' | 'certificate' | 'circular_memo';

export type PaperOrientationOption = 'portrait' | 'landscape';
export type PaperMarginOption = 'compact' | 'standard' | 'spacious';
export type PaperSizeOption = 'A4' | 'A3' | 'A5' | 'Letter';
export type FontFamilyOption = 'amiri' | 'cairo' | 'manara' | 'ManaraDocs' | 'traditional' | 'system';
export type FontSizeScaleOption = 'compact' | 'standard' | 'large';
export type LineSpacingOption = '1.4' | '1.6' | '1.8';
export type BorderStyleOption = 'none' | 'subtle' | 'official_double';
export type AccentColorOption = 'emerald' | 'slate' | 'navy' | 'monochrome';

export interface AdminTableRow {
  col1: string;
  col2: string;
  col3: string;
  col4: string;
  col5?: string;
}

export interface AdminTemplateItem {
  id: string;
  category: 'requests' | 'reports' | 'minutes' | 'forms';
  formatType?: DocFormatType;
  title: string;
  subTitle: string;
  tag: string;
  isStamp?: boolean;
  keywords?: string[];
  routingType?: RoutingType;
  recipientDefault: string;
  senderDefault: string;
  departmentDefault?: string;
  academicYearDefault?: string;
  locationDefault?: string;
  subjectDefault: string;
  contentDefault: string;
  notesDefault?: string;
  closingFormulaDefault?: string;
  hasTable?: boolean;
  tableHeaders?: string[];
  defaultRows?: AdminTableRow[];
  signers: string[];
  showCorrespondenceMeta?: boolean;
  showSubject?: boolean;
  showReference?: boolean;
  showApprovalBox?: boolean;
  showStampSpace?: boolean;
  orientationDefault?: PaperOrientationOption;
}

export interface SavedAdminDoc {
  id: string;
  templateId: string;
  title: string;
  category: string;
  formatType?: DocFormatType;
  date: string;
  reference: string;
  sender: string;
  recipient: string;
  department?: string;
  academicYear?: string;
  location?: string;
  routing?: RoutingType;
  subject: string;
  content: string;
  notes?: string;
  closingFormula?: string;
  rows?: AdminTableRow[];
  tableHeaders?: string[];
  signers: string[];
  showCorrespondenceMeta?: boolean;
  showSubject?: boolean;
  showReference?: boolean;
  showApprovalBox?: boolean;
  showStampSpace?: boolean;
  paperOrientation?: PaperOrientationOption;
  paperMargins?: PaperMarginOption;
  paperSize?: PaperSizeOption;
  fontFamily?: FontFamilyOption;
  fontSizeScale?: FontSizeScaleOption;
  lineSpacing?: LineSpacingOption;
  borderStyle?: BorderStyleOption;
  accentColor?: AccentColorOption;
  showBottomReleaseDate?: boolean;
  showTopHeaderDate?: boolean;
  createdAt: any;
}
