import React from 'react';
import {
  FileText,
  Printer,
  Download,
  Plus,
  Trash2,
  Eye,
  Calendar,
  UserCheck,
  CheckCircle2,
  X,
  Sparkles,
  FileSpreadsheet,
  Save,
  FileCheck2,
  ScrollText,
  BadgeCheck,
  Scale,
  FileDown,
  SlidersHorizontal,
  Palette,
  ShieldCheck,
  CheckSquare,
  Stamp,
  RefreshCw,
  LayoutTemplate,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AccentColorOption,
  AdminTableRow,
  AdminTemplateItem,
  BorderStyleOption,
  DocFormatType,
  FontFamilyOption,
  FontSizeScaleOption,
  LineSpacingOption,
  PaperMarginOption,
  PaperOrientationOption,
  PaperSizeOption,
  RoutingType,
} from './types';

export interface AdminDocEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedTemplate: AdminTemplateItem | null;
  activeLabRank: string;
  country: string;
  ministry: string;
  directorate: string;
  formattedSchool: string;
  docFormatType: DocFormatType;
  onSelectFormatType: (fmt: DocFormatType) => void;
  docRouting: RoutingType;
  onSetRouting: (type: RoutingType) => void;
  docDepartment: string;
  setDocDepartment: (v: string) => void;
  docAcademicYear: string;
  setDocAcademicYear: (v: string) => void;
  docLocation: string;
  setDocLocation: (v: string) => void;
  docDate: string;
  setDocDate: (v: string) => void;
  docRef: string;
  setDocRef: (v: string) => void;
  docSender: string;
  setDocSender: (v: string) => void;
  docRecipient: string;
  setDocRecipient: (v: string) => void;
  docSubject: string;
  setDocSubject: (v: string) => void;
  docContent: string;
  setDocContent: (v: string) => void;
  docNotes: string;
  setDocNotes: (v: string) => void;
  docRows: AdminTableRow[];
  setDocRows: (rows: AdminTableRow[]) => void;
  docTableHeaders: string[];
  setDocTableHeaders: (hdrs: string[]) => void;
  docSigners: string[];
  setDocSigners: (sigs: string[]) => void;
  onAddRow: () => void;
  onRemoveRow: (idx: number) => void;
  onUpdateRow: (idx: number, field: 'col1' | 'col2' | 'col3' | 'col4' | 'col5', val: string) => void;
  showBottomReleaseDate: boolean;
  setShowBottomReleaseDate: (v: boolean) => void;
  showCorrespondenceMeta: boolean;
  setShowCorrespondenceMeta: (v: boolean) => void;
  showSubject: boolean;
  setShowSubject: (v: boolean) => void;
  showReference: boolean;
  setShowReference: (v: boolean) => void;
  showApprovalBox: boolean;
  setShowApprovalBox: (v: boolean) => void;
  showStampSpace: boolean;
  setShowStampSpace: (v: boolean) => void;
  paperOrientation: PaperOrientationOption;
  setPaperOrientation: (v: PaperOrientationOption) => void;
  paperMargins: PaperMarginOption;
  setPaperMargins: (v: PaperMarginOption) => void;
  paperSize: PaperSizeOption;
  setPaperSize: (v: PaperSizeOption) => void;
  fontFamily: FontFamilyOption;
  setFontFamily: (v: FontFamilyOption) => void;
  fontSizeScale: FontSizeScaleOption;
  setFontSizeScale: (v: FontSizeScaleOption) => void;
  lineSpacing: LineSpacingOption;
  setLineSpacing: (v: LineSpacingOption) => void;
  borderStyle: BorderStyleOption;
  setBorderStyle: (v: BorderStyleOption) => void;
  accentColor: AccentColorOption;
  setAccentColor: (v: AccentColorOption) => void;
  closingFormula: string;
  setClosingFormula: (v: string) => void;
  stampGriffeGrade: string;
  setStampGriffeGrade: (v: string) => void;
  stampGriffeName: string;
  setStampGriffeName: (v: string) => void;
  stampServiceSchool: string;
  setStampServiceSchool: (v: string) => void;
  stampServiceDept: string;
  setStampServiceDept: (v: string) => void;
  includeStampVisualDiagram: boolean;
  setIncludeStampVisualDiagram: (v: boolean) => void;
  editorActiveTab: 'edit' | 'paper_details' | 'preview';
  setEditorActiveTab: (v: 'edit' | 'paper_details' | 'preview') => void;
  showSplitPreview: boolean;
  setShowSplitPreview: (v: boolean) => void;
  previewZoom: number;
  setPreviewZoom: React.Dispatch<React.SetStateAction<number>>;
  isSaving: boolean;
  onSaveDocument: () => void;
  onPreviewPdf: () => void;
  onDownloadPdf: () => void;
  onDownloadWord: () => void;
  onPrint: () => void;
  generateOfficialHtml: () => string;
  onNotify: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export default function AdminDocEditorModal({
  isOpen,
  onClose,
  selectedTemplate,
  activeLabRank,
  country,
  ministry,
  directorate,
  formattedSchool,
  docFormatType,
  onSelectFormatType,
  docRouting,
  onSetRouting,
  docDepartment,
  setDocDepartment,
  docAcademicYear,
  setDocAcademicYear,
  docLocation,
  setDocLocation,
  docDate,
  setDocDate,
  docRef,
  setDocRef,
  docSender,
  setDocSender,
  docRecipient,
  setDocRecipient,
  docSubject,
  setDocSubject,
  docContent,
  setDocContent,
  docNotes,
  setDocNotes,
  docRows,
  setDocRows,
  docTableHeaders,
  setDocTableHeaders,
  docSigners,
  setDocSigners,
  onAddRow,
  onRemoveRow,
  onUpdateRow,
  showBottomReleaseDate,
  setShowBottomReleaseDate,
  showCorrespondenceMeta,
  setShowCorrespondenceMeta,
  showSubject,
  setShowSubject,
  showReference,
  setShowReference,
  showApprovalBox,
  setShowApprovalBox,
  showStampSpace,
  setShowStampSpace,
  paperOrientation,
  setPaperOrientation,
  paperMargins,
  setPaperMargins,
  paperSize,
  setPaperSize,
  fontFamily,
  setFontFamily,
  fontSizeScale,
  setFontSizeScale,
  lineSpacing,
  setLineSpacing,
  borderStyle,
  setBorderStyle,
  accentColor,
  setAccentColor,
  closingFormula,
  setClosingFormula,
  stampGriffeGrade,
  setStampGriffeGrade,
  stampGriffeName,
  setStampGriffeName,
  stampServiceSchool,
  setStampServiceSchool,
  stampServiceDept,
  setStampServiceDept,
  includeStampVisualDiagram,
  setIncludeStampVisualDiagram,
  editorActiveTab,
  setEditorActiveTab,
  showSplitPreview,
  setShowSplitPreview,
  previewZoom,
  setPreviewZoom,
  isSaving,
  onSaveDocument,
  onPreviewPdf,
  onDownloadPdf,
  onDownloadWord,
  onPrint,
  generateOfficialHtml,
  onNotify,
}: AdminDocEditorModalProps) {
  return (
    <AnimatePresence>
      {isOpen && selectedTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-scrim/60 backdrop-blur-md overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className={`bg-surface w-full ${showSplitPreview && editorActiveTab !== 'preview' ? 'max-w-7xl' : 'max-w-5xl'} transition-all duration-300 rounded-[32px] overflow-hidden shadow-2xl border border-outline-variant flex flex-col max-h-[94vh]`}
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 bg-surface-container-low border-b border-outline-variant/50 flex flex-col gap-3 shrink-0">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <FileText size={22} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg sm:text-xl font-black text-primary leading-tight">
                        {selectedTemplate.title}
                      </h3>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-bold">
                        {docFormatType === 'voucher_form' ? 'سند / استمارة' :
                         docFormatType === 'minutes_pv' ? 'محضر رسمي' :
                         docFormatType === 'report' ? 'تقرير إداري' :
                         docFormatType === 'circular_memo' ? 'مذكرة مصلحة' :
                         docFormatType === 'certificate' ? 'شهادة إدارية' : 'مراسلة رسمية'}
                      </span>
                    </div>
                    <p className="text-[11px] text-secondary">
                      تحرير البيانات، تخصيص تفاصيل وهوية الورقة، ومعاينة حية ومطابقة للطباعة بحجم A4.
                    </p>
                  </div>
                </div>

                {/* Header Actions */}
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={onSaveDocument}
                    disabled={isSaving}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all disabled:opacity-50"
                    title="حفظ في أرشيفي"
                  >
                    <Save size={14} />
                    <span className="hidden sm:inline">حفظ بالأرشيف</span>
                  </button>

                  <button
                    onClick={onPreviewPdf}
                    className="px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all"
                    title="معاينة PDF داخلية"
                  >
                    <Eye size={14} />
                    <span className="hidden sm:inline">نافذة PDF</span>
                  </button>

                  <button
                    onClick={onDownloadPdf}
                    className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all"
                    title="تحميل كملف PDF"
                  >
                    <Download size={14} />
                    <span className="hidden sm:inline">تحميل PDF</span>
                  </button>

                  <button
                    onClick={onDownloadWord}
                    className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all"
                    title="تحميل مستند Word بنفس تفاصيل وهيئة الـ PDF (.doc)"
                  >
                    <FileDown size={14} />
                    <span className="hidden sm:inline">تحميل Word</span>
                  </button>

                  <button
                    onClick={onPrint}
                    className="px-4 py-2 bg-primary text-on-primary hover:opacity-90 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all"
                  >
                    <Printer size={15} />
                    <span>طباعة</span>
                  </button>

                  <button
                    onClick={onClose}
                    className="p-2 hover:bg-surface-container rounded-full text-secondary transition-colors"
                    title="إغلاق"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* Sub-Header: Mode Navigation Tabs + Split-view toggle */}
              <div className="flex items-center justify-between flex-wrap gap-2 pt-1 border-t border-outline-variant/40">
                <div className="flex items-center gap-1.5 bg-surface-container p-1 rounded-2xl border border-outline-variant/60">
                  <button
                    type="button"
                    onClick={() => setEditorActiveTab('edit')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
                      editorActiveTab === 'edit'
                        ? 'bg-primary text-on-primary shadow-xs'
                        : 'text-secondary hover:text-on-surface hover:bg-surface'
                    }`}
                  >
                    <FileText size={14} />
                    <span>1. التحرير والمعطيات</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditorActiveTab('paper_details')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
                      editorActiveTab === 'paper_details'
                        ? 'bg-primary text-on-primary shadow-xs'
                        : 'text-secondary hover:text-on-surface hover:bg-surface'
                    }`}
                  >
                    <SlidersHorizontal size={14} />
                    <span>2. ضبط تفاصيل الورقة والصيغة</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditorActiveTab('preview')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
                      editorActiveTab === 'preview'
                        ? 'bg-primary text-on-primary shadow-xs'
                        : 'text-secondary hover:text-on-surface hover:bg-surface'
                    }`}
                  >
                    <Eye size={14} />
                    <span>3. معاينة مباشرة A4 كاملة</span>
                  </button>
                </div>

                <div className="hidden lg:flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowSplitPreview(!showSplitPreview)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                      showSplitPreview
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-800 dark:text-emerald-300'
                        : 'bg-surface border-outline-variant/60 text-secondary hover:bg-surface-container'
                    }`}
                    title={showSplitPreview ? 'إغلاق الشاشة المقسمة' : 'تفعيل الشاشة المقسمة لمشاهدة التغييرات فورياً أثناء التحرير'}
                  >
                    <LayoutTemplate size={14} />
                    <span>{showSplitPreview ? 'شاشة مقسمة فورية (نشطة)' : 'تفعيل الشاشة المقسمة'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-hidden flex flex-col">
              {editorActiveTab === 'preview' ? (
                <div className="flex flex-col h-full overflow-hidden bg-slate-100 dark:bg-slate-900/80">
                  <div className="p-3 bg-surface border-b border-outline-variant/50 flex items-center justify-between gap-3 shrink-0">
                    <div className="flex items-center gap-2">
                      <Eye size={18} className="text-primary" />
                      <div>
                        <span className="text-xs font-black text-primary block leading-none">معاينة ورقة {paperSize} الرسمية المطابقة للطباعة</span>
                        <span className="text-[10px] text-secondary">
                          الحجم: {paperSize} | الاتجاه: {paperOrientation === 'landscape' ? 'أفقي (Landscape)' : 'عمودي (Portrait)'} | الهوامش: {paperMargins === 'compact' ? 'مضغوطة (10 مم)' : paperMargins === 'spacious' ? 'واسعة (20 مم)' : 'قياسية (15 مم)'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPreviewZoom(prev => Math.max(0.5, +(prev - 0.1).toFixed(2)))}
                        className="w-7 h-7 flex items-center justify-center hover:bg-surface-container rounded-lg text-secondary text-sm font-bold border border-outline-variant/40"
                        title="تصغير"
                      >
                        -
                      </button>
                      <span className="text-xs font-black text-secondary min-w-[42px] text-center">
                        {Math.round(previewZoom * 100)}%
                      </span>
                      <button
                        type="button"
                        onClick={() => setPreviewZoom(prev => Math.min(1.4, +(prev + 0.1).toFixed(2)))}
                        className="w-7 h-7 flex items-center justify-center hover:bg-surface-container rounded-lg text-secondary text-sm font-bold border border-outline-variant/40"
                        title="تكبير"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewZoom(0.9)}
                        className="p-1.5 hover:bg-surface-container rounded-lg text-secondary border border-outline-variant/40"
                        title="إعادة ضبط المقياس"
                      >
                        <RefreshCw size={13} />
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 overflow-auto p-4 sm:p-6 flex justify-center items-start">
                    <div
                      style={{
                        transform: `scale(${previewZoom})`,
                        transformOrigin: 'top center',
                        transition: 'transform 0.1s ease',
                        width: paperSize === 'A3'
                          ? (paperOrientation === 'landscape' ? '1380px' : '980px')
                          : paperSize === 'A5'
                          ? (paperOrientation === 'landscape' ? '760px' : '540px')
                          : paperSize === 'Letter'
                          ? (paperOrientation === 'landscape' ? '1040px' : '800px')
                          : (paperOrientation === 'landscape' ? '1060px' : '780px'),
                        minHeight: paperSize === 'A3'
                          ? (paperOrientation === 'landscape' ? '980px' : '1380px')
                          : paperSize === 'A5'
                          ? (paperOrientation === 'landscape' ? '540px' : '760px')
                          : paperSize === 'Letter'
                          ? (paperOrientation === 'landscape' ? '780px' : '1020px')
                          : (paperOrientation === 'landscape' ? '750px' : '1050px')
                      }}
                      className="bg-white text-slate-900 shadow-2xl rounded-sm border border-slate-300 overflow-hidden flex flex-col shrink-0 mb-12"
                    >
                      <iframe
                        srcDoc={generateOfficialHtml()}
                        title="معاينة الوثيقة الإدارية كاملة"
                        className="w-full flex-1 border-0"
                        style={{
                          minHeight: paperSize === 'A3'
                            ? (paperOrientation === 'landscape' ? '980px' : '1380px')
                            : paperSize === 'A5'
                            ? (paperOrientation === 'landscape' ? '540px' : '760px')
                            : paperSize === 'Letter'
                            ? (paperOrientation === 'landscape' ? '780px' : '1020px')
                            : (paperOrientation === 'landscape' ? '750px' : '1050px')
                        }}
                        sandbox="allow-same-origin"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 overflow-hidden">
                  <div className={`${showSplitPreview ? 'lg:col-span-7 xl:col-span-7 border-l border-outline-variant/40' : 'col-span-12'} overflow-y-auto p-4 sm:p-6 space-y-6 flex-1`}>
                    {editorActiveTab === 'edit' && (
                      <div className="space-y-6">
                        <div className="bg-surface-container-low p-4 rounded-2xl border border-outline-variant/40 text-center space-y-1">
                          <div className="text-xs font-black text-primary">
                            {country || 'الجمهورية الجزائرية الديمقراطية الشعبية'}
                          </div>
                          <div className="text-[11px] text-secondary font-bold">
                            {ministry || 'وزارة التربية الوطنية'}
                          </div>
                          <div className="text-[11px] text-secondary font-medium">
                            {[directorate, formattedSchool].filter(Boolean).join(' — ')}
                          </div>
                        </div>

                        <div className="p-3 bg-surface-container-low rounded-2xl border border-outline-variant/50 flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-primary">طبيعة الوثيقة الحالية:</span>
                            <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-primary/10 text-primary border border-primary/20">
                              {docFormatType === 'voucher_form' ? 'سند / استمارة إدارية' :
                               docFormatType === 'minutes_pv' ? 'محضر رسمي / معاينة' :
                               docFormatType === 'report' ? 'تقرير فني / إداري' :
                               docFormatType === 'circular_memo' ? 'مذكرة مصلحة / تعليمة' :
                               docFormatType === 'certificate' ? 'شهادة إدارية' : 'مراسلة إرسالية رسمية'}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => setEditorActiveTab('paper_details')}
                            className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
                          >
                            <SlidersHorizontal size={13} />
                            <span>تغيير صيغة الورقة وتفاصيلها</span>
                          </button>
                        </div>

                        <div className="bg-surface-container-low p-4 rounded-2xl border border-outline-variant/60 space-y-3">
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <div className="flex items-center gap-2">
                              <Scale size={18} className="text-primary" />
                              <span className="text-xs font-black text-primary">
                                مسار التوجيه الإداري (السلم الوظيفي):
                              </span>
                            </div>
                            <span className="text-[11px] text-secondary font-medium">
                              يحدد صيغة "المرسل إليه" والتوقيعات الرسمية تلقائياً
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                            <button
                              type="button"
                              onClick={() => onSetRouting('direct')}
                              className={`p-3 rounded-xl border text-right transition-all flex flex-col justify-between ${
                                docRouting === 'direct'
                                  ? 'bg-primary/10 border-primary text-primary font-bold shadow-xs'
                                  : 'bg-surface border-outline-variant/50 hover:bg-surface-container text-on-surface'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-xs font-black flex items-center gap-1.5">
                                  <span>🏢</span> المسؤول المباشر (المدير)
                                </span>
                                {docRouting === 'direct' && <CheckCircle2 size={16} className="text-primary" />}
                              </div>
                              <p className="text-[10px] text-secondary leading-relaxed">
                                موجهة مباشرة للمدير: [الملحق بالمخبر ↔ مدير المؤسسة]
                              </p>
                            </button>

                            <button
                              type="button"
                              onClick={() => onSetRouting('hierarchical_nazir')}
                              className={`p-3 rounded-xl border text-right transition-all flex flex-col justify-between ${
                                docRouting === 'hierarchical_nazir'
                                  ? 'bg-emerald-500/10 border-emerald-600 text-emerald-800 dark:text-emerald-300 font-bold shadow-xs'
                                  : 'bg-surface border-outline-variant/50 hover:bg-surface-container text-on-surface'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-xs font-black flex items-center gap-1.5">
                                  <span>🪜</span> السلم الإداري (تحت إشراف الناظر)
                                </span>
                                {docRouting === 'hierarchical_nazir' && <CheckCircle2 size={16} className="text-emerald-600" />}
                              </div>
                              <p className="text-[10px] text-secondary leading-relaxed">
                                تحت إشراف الناظر مع تأشيرة الناظر في التوقيعات
                              </p>
                            </button>

                            <button
                              type="button"
                              onClick={() => onSetRouting('hierarchical_cpe')}
                              className={`p-3 rounded-xl border text-right transition-all flex flex-col justify-between ${
                                docRouting === 'hierarchical_cpe'
                                  ? 'bg-amber-500/10 border-amber-600 text-amber-800 dark:text-amber-300 font-bold shadow-xs'
                                  : 'bg-surface border-outline-variant/50 hover:bg-surface-container text-on-surface'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-xs font-black flex items-center gap-1.5">
                                  <span>📋</span> تحت إشراف مستشار التربية
                                </span>
                                {docRouting === 'hierarchical_cpe' && <CheckCircle2 size={16} className="text-amber-600" />}
                              </div>
                              <p className="text-[10px] text-secondary leading-relaxed">
                                تحت إشراف المستشار الرئيسي للتربية (CPE)
                              </p>
                            </button>

                            <button
                              type="button"
                              onClick={() => onSetRouting('financial')}
                              className={`p-3 rounded-xl border text-right transition-all flex flex-col justify-between ${
                                docRouting === 'financial'
                                  ? 'bg-blue-500/10 border-blue-600 text-blue-800 dark:text-blue-300 font-bold shadow-xs'
                                  : 'bg-surface border-outline-variant/50 hover:bg-surface-container text-on-surface'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-xs font-black flex items-center gap-1.5">
                                  <span>💰</span> المصالح الاقتصادية (المقتصد)
                                </span>
                                {docRouting === 'financial' && <CheckCircle2 size={16} className="text-blue-600" />}
                              </div>
                              <p className="text-[10px] text-secondary leading-relaxed">
                                عن طريق المقتصد (المسير المالي) للوسائل أو الصيانة
                              </p>
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-surface-container-low p-3.5 rounded-2xl border border-outline-variant/40">
                          <div>
                            <label className="block text-[11px] font-black text-primary mb-1">
                              المصلحة الطالبة
                            </label>
                            <input
                              type="text"
                              value={docDepartment}
                              onChange={(e) => setDocDepartment(e.target.value)}
                              placeholder="مخبر العلوم الفيزيائية و العلوم الطبيعية"
                              className="w-full bg-surface px-3 py-2 rounded-xl border border-outline-variant text-xs font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-black text-primary mb-1">
                              السنة الدراسية
                            </label>
                            <input
                              type="text"
                              value={docAcademicYear}
                              onChange={(e) => setDocAcademicYear(e.target.value)}
                              placeholder="2026 / 2027"
                              className="w-full bg-surface px-3 py-2 rounded-xl border border-outline-variant text-xs font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-black text-primary mb-1">
                              مكان التحرير
                            </label>
                            <input
                              type="text"
                              value={docLocation}
                              onChange={(e) => setDocLocation(e.target.value)}
                              placeholder="مكان التحرير (البلدية)"
                              className="w-full bg-surface px-3 py-2 rounded-xl border border-outline-variant text-xs font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-black text-primary mb-1">
                              تاريخ تحرير الوثيقة
                            </label>
                            <input
                              type="date"
                              value={docDate}
                              onChange={(e) => setDocDate(e.target.value)}
                              className="w-full bg-surface px-3 py-2 rounded-xl border border-outline-variant text-xs font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-black text-primary mb-1">
                              الرقم المرجعي أو رقم السند (اختياري)
                            </label>
                            <input
                              type="text"
                              placeholder="مثال: مخ/2026/14 أو سند رقم 03"
                              value={docRef}
                              onChange={(e) => setDocRef(e.target.value)}
                              className="w-full bg-surface px-3 py-2 rounded-xl border border-outline-variant text-xs font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                            />
                          </div>
                        </div>

                        <div className="bg-surface-container-low p-3.5 rounded-2xl border border-outline-variant/50 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                              <Calendar size={16} />
                            </div>
                            <div>
                              <div className="text-xs font-black text-primary flex items-center gap-2 flex-wrap">
                                <span>صيغة مكان وتاريخ التحرير بالأسفل: {docLocation.trim() ? `حرر بـ : ${docLocation.trim()} في : ${docDate}` : `حرر في : ${docDate}`}</span>
                                {showBottomReleaseDate && (
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-500/20">
                                    تم إلغاء كتابة التاريخ في الرويسة العلوية منعاً للتكرار
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-secondary mt-0.5">
                                {showBottomReleaseDate
                                  ? 'المعلومة تظهر بأسفل الوثيقة فقط عند التوقيع، وتلقائياً تم حذف التاريخ من الرويسة العلوية لتفادي تكرار المعلومات.'
                                  : 'الصيغة السفلية معطلة؛ سيتم إظهار التاريخ في الرويسة العلوية.'}
                              </p>
                            </div>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer shrink-0">
                            <input
                              type="checkbox"
                              checked={showBottomReleaseDate}
                              onChange={(e) => setShowBottomReleaseDate(e.target.checked)}
                              className="w-5 h-5 text-primary rounded-lg focus:ring-primary"
                            />
                          </label>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-black text-primary mb-1">
                              المرسِل / المحرر (صفة {activeLabRank})
                            </label>
                            <input
                              type="text"
                              value={docSender}
                              onChange={(e) => setDocSender(e.target.value)}
                              className="w-full bg-surface px-3 py-2 rounded-xl border border-outline-variant text-xs font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-black text-primary mb-1">
                              المرسَل إليه / الجهة المعنية
                            </label>
                            <input
                              type="text"
                              value={docRecipient}
                              onChange={(e) => setDocRecipient(e.target.value)}
                              className="w-full bg-surface px-3 py-2 rounded-xl border border-outline-variant text-xs font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-black text-primary mb-1">
                            موضوع أو عنوان الوثيقة
                          </label>
                          <input
                            type="text"
                            value={docSubject}
                            onChange={(e) => setDocSubject(e.target.value)}
                            className="w-full bg-surface px-3 py-2 rounded-xl border border-outline-variant text-xs font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-black text-primary mb-1">
                            نص الوثيقة / العرض الإداري أو الديباجة
                          </label>
                          <textarea
                            rows={5}
                            value={docContent}
                            onChange={(e) => setDocContent(e.target.value)}
                            className="w-full bg-surface p-3 rounded-xl border border-outline-variant text-xs font-medium focus:border-primary focus:ring-1 focus:ring-primary outline-none leading-relaxed"
                          />
                        </div>

                        {Boolean(
                          selectedTemplate.id.includes('stamp') ||
                          selectedTemplate.id.includes('griffe') ||
                          docSubject.includes('ختم') ||
                          docSubject.includes('أختام') ||
                          selectedTemplate.tag.includes('ختم')
                        ) && (
                          <div className="bg-gradient-to-l from-blue-50/80 via-indigo-50/50 to-sky-50/80 dark:from-blue-950/40 dark:via-indigo-950/20 dark:to-sky-950/40 border-2 border-blue-500/40 rounded-3xl p-4 sm:p-5 shadow-xs space-y-4">
                            <div className="flex items-center justify-between flex-wrap gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md">
                                  <Stamp size={20} />
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h4 className="text-sm font-black text-blue-950 dark:text-blue-200">
                                      محاكي ومصمم الأختام الإدارية (معاينة حية لشكل الختمين)
                                    </h4>
                                    <span className="px-2 py-0.5 rounded-full bg-blue-600/15 text-blue-800 dark:text-blue-300 text-[10px] font-black border border-blue-600/30">
                                      نموذج للمطبعة
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-blue-800/80 dark:text-blue-300/80">
                                    تخصيص أسطر ختم الإمضاء الشخصي وختم المصلحة المستطيل ومعاينتها باللون والقياس الإداري المعتمد.
                                  </p>
                                </div>
                              </div>

                              <label className="flex items-center gap-2 cursor-pointer bg-white dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-blue-300 dark:border-blue-700 text-xs font-bold text-blue-950 dark:text-blue-200 shadow-2xs">
                                <input
                                  type="checkbox"
                                  checked={includeStampVisualDiagram}
                                  onChange={(e) => setIncludeStampVisualDiagram(e.target.checked)}
                                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                />
                                <span>تضمين المخطط البصري للختمين في المطبوعة</span>
                              </label>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white/90 dark:bg-slate-900/90 p-4 rounded-2xl border border-blue-200 dark:border-blue-900 shadow-inner">
                              <div className="flex flex-col items-center justify-center p-3 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/30">
                                <span className="text-[11px] font-black text-blue-950 dark:text-blue-300 mb-2.5 flex items-center gap-1.5">
                                  <span>🔏</span>
                                  <span>1. ختم الإمضاء الشخصي (Griffe de signature) — 38×14 مم</span>
                                </span>
                                <div className="w-56 h-18 rounded border-2 border-blue-700 p-2 flex flex-col justify-center items-center text-blue-800 dark:text-blue-300 bg-blue-50/70 dark:bg-blue-950/50 shadow-xs select-none gap-0.5">
                                  <span className="font-bold text-xs text-blue-700 dark:text-blue-400">{stampGriffeGrade || activeLabRank}</span>
                                  <span className="font-black text-sm leading-none text-blue-950 dark:text-blue-100">{stampGriffeName || 'الاسم واللقب'}</span>
                                </div>
                                <span className="text-[10px] text-slate-500 mt-1.5 font-mono">الرتبة والاسم فقط (38×14 مم — محبر ذاتياً)</span>
                              </div>

                              <div className="flex flex-col items-center justify-center p-3 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/30">
                                <span className="text-[11px] font-black text-blue-950 dark:text-blue-300 mb-2.5 flex items-center gap-1.5">
                                  <span>🏛️</span>
                                  <span>2. ختم المصلحة المستطيل (Cachet rectangulaire) — 47×18 مم</span>
                                </span>
                                <div className="w-64 h-20 rounded border-[3px] border-double border-blue-700 p-2 flex flex-col justify-center items-center text-blue-800 dark:text-blue-300 bg-blue-50/70 dark:bg-blue-950/50 shadow-xs select-none gap-1">
                                  <span className="font-black text-xs text-blue-950 dark:text-blue-100">{stampServiceSchool || formattedSchool || 'اسم المؤسسة - البلدية'}</span>
                                  <span className="font-bold text-[11px] border-t border-blue-600 w-full text-center pt-1 text-blue-700 dark:text-blue-300">{stampServiceDept || docDepartment || 'مخبر العلوم الفيزيائية و العلوم الطبيعية'}</span>
                                </div>
                                <span className="text-[10px] text-slate-500 mt-1.5 font-mono">المؤسسة والبلدية + المصلحة/المخبر (47×18 مم)</span>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                              <div>
                                <label className="block text-[11px] font-black text-blue-950 dark:text-blue-200 mb-1">
                                  رتبة صاحب الختم (السطر 1)
                                </label>
                                <input
                                  type="text"
                                  value={stampGriffeGrade}
                                  onChange={(e) => setStampGriffeGrade(e.target.value)}
                                  placeholder={activeLabRank}
                                  className="w-full bg-white dark:bg-slate-800 px-3 py-2 rounded-xl border border-blue-200 dark:border-blue-800 text-xs font-bold text-blue-950 dark:text-blue-100 focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-black text-blue-950 dark:text-blue-200 mb-1">
                                  اسم صاحب ختم الإمضاء (السطر 2)
                                </label>
                                <input
                                  type="text"
                                  value={stampGriffeName}
                                  onChange={(e) => setStampGriffeName(e.target.value)}
                                  placeholder="الاسم واللقب"
                                  className="w-full bg-white dark:bg-slate-800 px-3 py-2 rounded-xl border border-blue-200 dark:border-blue-800 text-xs font-bold text-blue-950 dark:text-blue-100 focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-black text-blue-950 dark:text-blue-200 mb-1">
                                  اسم المؤسسة والبلدية فقط (السطر 1)
                                </label>
                                <input
                                  type="text"
                                  value={stampServiceSchool}
                                  onChange={(e) => setStampServiceSchool(e.target.value)}
                                  placeholder={formattedSchool || 'اسم المؤسسة - البلدية'}
                                  className="w-full bg-white dark:bg-slate-800 px-3 py-2 rounded-xl border border-blue-200 dark:border-blue-800 text-xs font-bold text-blue-950 dark:text-blue-100 focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-black text-blue-950 dark:text-blue-200 mb-1">
                                  اسم المصلحة / المخبر (السطر 2)
                                </label>
                                <input
                                  type="text"
                                  value={stampServiceDept}
                                  onChange={(e) => setStampServiceDept(e.target.value)}
                                  placeholder={docDepartment || 'مخبر العلوم الفيزيائية و العلوم الطبيعية'}
                                  className="w-full bg-white dark:bg-slate-800 px-3 py-2 rounded-xl border border-blue-200 dark:border-blue-800 text-xs font-bold text-blue-950 dark:text-blue-100 focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                              </div>
                            </div>

                            <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-blue-200/60 dark:border-blue-900/60">
                              <span className="text-[11px] text-blue-700 dark:text-blue-300">
                                💡 يمكنك مزامنة هذه البيانات فورياً مع جدول الوثيقة الإدارية لنقل النصوص بدقة إلى جدول المطبوعة.
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  const newRows = [...docRows];
                                  if (newRows.length >= 2) {
                                    newRows[0] = {
                                      ...newRows[0],
                                      col3: `السطر 1: ${stampGriffeGrade || activeLabRank}\nالسطر 2: ${stampGriffeName || 'الاسم واللقب'}`,
                                    };
                                    newRows[1] = {
                                      ...newRows[1],
                                      col3: `السطر 1: ${stampServiceSchool || formattedSchool || 'اسم المؤسسة - البلدية'}\nالسطر 2: ${stampServiceDept || docDepartment || 'مخبر العلوم الفيزيائية و العلوم الطبيعية'}`,
                                    };
                                    setDocRows(newRows);
                                    onNotify('تم تحديث نصوص الأختام في جدول الوثيقة بنجاح!', 'success');
                                  }
                                }}
                                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all"
                              >
                                <RefreshCw size={13} />
                                <span>تطبيق النصوص على جدول الطلب</span>
                              </button>
                            </div>
                          </div>
                        )}

                        {selectedTemplate.hasTable && (
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between">
                              <label className="block text-xs font-black text-primary">
                                جدول التعيينات والوسائل ({docRows.length} عناصر)
                              </label>
                              <button
                                type="button"
                                onClick={onAddRow}
                                className="px-3 py-1 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                              >
                                <Plus size={13} />
                                <span>إضافة سطر</span>
                              </button>
                            </div>

                            <div className="border border-outline-variant rounded-2xl overflow-hidden shadow-xs">
                              {(() => {
                                const tableHeaders = (docTableHeaders && docTableHeaders.length > 0)
                                  ? docTableHeaders
                                  : (selectedTemplate.tableHeaders || ['الرقم', 'البيان', 'المرجع / الرمز', 'الكمية', 'ملاحظات / مواصفات']);
                                const hasCol5 = (tableHeaders.length >= 5) || docRows.some(r => r.col5 !== undefined);

                                return (
                                  <table className="w-full text-xs text-right border-collapse">
                                    <thead className="bg-surface-container-high text-primary font-black">
                                      <tr>
                                        <th className="p-2.5 border-b border-outline-variant w-14 text-center">{tableHeaders[0] || 'الرقم'}</th>
                                        <th className="p-2.5 border-b border-outline-variant">{tableHeaders[1] || 'السجل / البيان'}</th>
                                        <th className="p-2.5 border-b border-outline-variant w-32">{tableHeaders[2] || 'المرجع / الرمز'}</th>
                                        <th className="p-2.5 border-b border-outline-variant w-24">{tableHeaders[3] || 'الكمية'}</th>
                                        {hasCol5 && (
                                          <th className="p-2.5 border-b border-outline-variant w-40">{tableHeaders[4] || 'ملاحظات / مواصفات'}</th>
                                        )}
                                        <th className="p-2.5 border-b border-outline-variant w-10 text-center"></th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-outline-variant/40 bg-surface">
                                      {docRows.map((row, rIdx) => (
                                        <tr key={rIdx} className="hover:bg-surface-container-low/50">
                                          <td className="p-2 text-center">
                                            <input
                                              type="text"
                                              value={row.col1}
                                              onChange={(e) => onUpdateRow(rIdx, 'col1', e.target.value)}
                                              className="w-full text-center bg-transparent border-0 font-bold focus:ring-0 outline-none"
                                            />
                                          </td>
                                          <td className="p-2">
                                            <input
                                              type="text"
                                              placeholder="اسم السجل أو الوسيلة..."
                                              value={row.col2}
                                              onChange={(e) => onUpdateRow(rIdx, 'col2', e.target.value)}
                                              className="w-full bg-transparent border-0 font-bold focus:ring-0 outline-none"
                                            />
                                          </td>
                                          <td className="p-2">
                                            <input
                                              type="text"
                                              placeholder="المرجع / الرمز..."
                                              value={row.col3}
                                              onChange={(e) => onUpdateRow(rIdx, 'col3', e.target.value)}
                                              className="w-full bg-transparent border-0 font-bold focus:ring-0 outline-none"
                                            />
                                          </td>
                                          <td className="p-2">
                                            <input
                                              type="text"
                                              placeholder="الكمية..."
                                              value={row.col4}
                                              onChange={(e) => onUpdateRow(rIdx, 'col4', e.target.value)}
                                              className="w-full bg-transparent border-0 focus:ring-0 outline-none"
                                            />
                                          </td>
                                          {hasCol5 && (
                                            <td className="p-2">
                                              <input
                                                type="text"
                                                placeholder="المواصفات / الملاحظات..."
                                                value={row.col5 || ''}
                                                onChange={(e) => onUpdateRow(rIdx, 'col5', e.target.value)}
                                                className="w-full bg-transparent border-0 focus:ring-0 outline-none"
                                              />
                                            </td>
                                          )}
                                          <td className="p-2 text-center">
                                            <button
                                              type="button"
                                              onClick={() => onRemoveRow(rIdx)}
                                              className="p-1 text-error/60 hover:text-error rounded-lg"
                                              title="حذف السطر"
                                            >
                                              <Trash2 size={14} />
                                            </button>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                );
                              })()}
                            </div>
                          </div>
                        )}

                        <div>
                          <label className="block text-xs font-black text-primary mb-1">
                            ملاحظات أو توصيات إضافية (اختياري)
                          </label>
                          <input
                            type="text"
                            value={docNotes}
                            onChange={(e) => setDocNotes(e.target.value)}
                            placeholder="ملاحظات تظهر أسفل الوثيقة..."
                            className="w-full bg-surface px-3 py-2 rounded-xl border border-outline-variant text-xs focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                          />
                        </div>

                        <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/40 flex items-center justify-between flex-wrap gap-2 text-xs text-primary font-bold">
                          <span className="flex items-center gap-1.5">
                            <Calendar size={14} className="text-secondary" />
                            <span>صيغة مكان وتاريخ التحرير:</span>
                          </span>
                          <span className="bg-surface px-2.5 py-1 rounded-lg border border-outline-variant/40 font-black text-primary">
                            {docLocation.trim() ? `حرر بـ : ${docLocation.trim()} في : ${docDate}` : `حرر في : ${docDate}`}
                          </span>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <label className="block text-xs font-black text-primary">
                              الموقعون والمصادقون على الوثيقة ({docSigners.length})
                            </label>
                            <button
                              type="button"
                              onClick={() => setDocSigners([...docSigners, 'موقع إضافي'])}
                              className="px-2.5 py-1 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                            >
                              <Plus size={13} />
                              <span>إضافة موقع</span>
                            </button>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            {docSigners.map((sig, sIdx) => (
                              <div key={sIdx} className="bg-surface-container-low p-2.5 rounded-xl border border-outline-variant/40 flex items-center gap-2">
                                <UserCheck size={16} className="text-primary shrink-0" />
                                <input
                                  type="text"
                                  value={sig}
                                  onChange={(e) => {
                                    const newSigs = [...docSigners];
                                    newSigs[sIdx] = e.target.value;
                                    setDocSigners(newSigs);
                                  }}
                                  className="bg-transparent border-0 text-xs font-bold focus:ring-0 outline-none w-full"
                                />
                                {docSigners.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => setDocSigners(docSigners.filter((_, i) => i !== sIdx))}
                                    className="text-error/60 hover:text-error p-1"
                                    title="حذف هذا الموقع"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {editorActiveTab === 'paper_details' && (
                      <div className="space-y-6">
                        <div className="p-4 bg-primary/5 rounded-2xl border border-primary/20 flex items-start gap-3">
                          <Sparkles size={20} className="text-primary shrink-0 mt-0.5" />
                          <div className="text-xs text-primary leading-relaxed">
                            <strong className="font-black block mb-0.5">مرونة تحرير كاملة وتكييف إداري لكافة الوثائق:</strong>
                            ليست كل طلبات المخبر عبارة عن مراسلات. يمكنك هنا تحويل الوثيقة إلى "سند طلب داخلي" أو "محضر إتلاف/استلام" أو "تقرير حادث" أو "مذكرة مصلحة"، وإخفاء أو إظهار جدول المراسلة (من/إلى)، وإضافة جدول تأشيرة المدير وقرار المصالح الاقتصادية، وضبط الهوامش والاتجاه بدقة متناهية.
                          </div>
                        </div>

                        <div className="bg-surface-container-low p-4 sm:p-5 rounded-3xl border border-outline-variant/60 space-y-3.5">
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <div className="flex items-center gap-2">
                              <LayoutTemplate size={18} className="text-primary" />
                              <h4 className="text-xs sm:text-sm font-black text-primary">
                                1. صيغة التحرير والهيكل الإداري للوثيقة
                              </h4>
                            </div>
                            <span className="text-[11px] text-secondary font-medium">
                              اختر الصيغة المناسبة لتطبيق المعايير التوثيقية المعتمدة
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            <button
                              type="button"
                              onClick={() => onSelectFormatType('correspondence')}
                              className={`p-3.5 rounded-2xl border text-right transition-all flex flex-col justify-between ${
                                docFormatType === 'correspondence'
                                  ? 'bg-primary/10 border-primary shadow-xs ring-1 ring-primary'
                                  : 'bg-surface border-outline-variant/50 hover:bg-surface-container'
                              }`}
                            >
                              <div>
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-xs font-black text-primary flex items-center gap-1.5">
                                    <FileText size={16} />
                                    <span>مراسلة / إرسالية رسمية</span>
                                  </span>
                                  {docFormatType === 'correspondence' && <CheckCircle2 size={16} className="text-primary" />}
                                </div>
                                <p className="text-[11px] text-secondary leading-relaxed">
                                  مراسلة موجهة عبر السلم الإداري مع جدول المراسلة الرسمي (من: ... / إلى: ... والموضوع والمرجع).
                                </p>
                              </div>
                              <span className="text-[10px] font-bold text-primary/70 mt-2 block">
                                نموذج: طلبات تدخل، إرساليات، تقارير موجهة
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onSelectFormatType('voucher_form')}
                              className={`p-3.5 rounded-2xl border text-right transition-all flex flex-col justify-between ${
                                docFormatType === 'voucher_form'
                                  ? 'bg-emerald-500/10 border-emerald-600 shadow-xs ring-1 ring-emerald-600'
                                  : 'bg-surface border-outline-variant/50 hover:bg-surface-container'
                              }`}
                            >
                              <div>
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-xs font-black text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                                    <FileSpreadsheet size={16} />
                                    <span>سند / استمارة إدارية</span>
                                  </span>
                                  {docFormatType === 'voucher_form' && <CheckCircle2 size={16} className="text-emerald-600" />}
                                </div>
                                <p className="text-[11px] text-secondary leading-relaxed">
                                  سند طلب داخلي، إعارة تجهيزات، تسليم عتاد. بطاقة تعريف النموذج دون جدول المراسلة، مع جدول تأشيرة واعتماد الإدارة.
                                </p>
                              </div>
                              <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 mt-2 block">
                                نموذج: سند طلب مواد، استمارة إعارة، تسليم
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onSelectFormatType('minutes_pv')}
                              className={`p-3.5 rounded-2xl border text-right transition-all flex flex-col justify-between ${
                                docFormatType === 'minutes_pv'
                                  ? 'bg-amber-500/10 border-amber-600 shadow-xs ring-1 ring-amber-600'
                                  : 'bg-surface border-outline-variant/50 hover:bg-surface-container'
                              }`}
                            >
                              <div>
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-xs font-black text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                                    <ScrollText size={16} />
                                    <span>محضر رسمي / معاينة (P.V)</span>
                                  </span>
                                  {docFormatType === 'minutes_pv' && <CheckCircle2 size={16} className="text-amber-600" />}
                                </div>
                                <p className="text-[11px] text-secondary leading-relaxed">
                                  محضر إتلاف، استلام عتاد، جلسة تنسيق. ديباجة قانونية "في يوم... بمقر المؤسسة..." وجدول المواد وإمضاءات الأعضاء.
                                </p>
                              </div>
                              <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 mt-2 block">
                                نموذج: محضر إسقاط عتاد، معاينة كسر، جرد
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onSelectFormatType('report')}
                              className={`p-3.5 rounded-2xl border text-right transition-all flex flex-col justify-between ${
                                docFormatType === 'report'
                                  ? 'bg-blue-500/10 border-blue-600 shadow-xs ring-1 ring-blue-600'
                                  : 'bg-surface border-outline-variant/50 hover:bg-surface-container'
                              }`}
                            >
                              <div>
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-xs font-black text-blue-800 dark:text-blue-300 flex items-center gap-1.5">
                                    <FileCheck2 size={16} />
                                    <span>تقرير فني / إداري</span>
                                  </span>
                                  {docFormatType === 'report' && <CheckCircle2 size={16} className="text-blue-600" />}
                                </div>
                                <p className="text-[11px] text-secondary leading-relaxed">
                                  تقرير حادث، معاينة حالة المخبر، أو تقرير تقييمي دوري. منظم بعرض حال، الأسباب، والحلول والتوصيات المقترحة.
                                </p>
                              </div>
                              <span className="text-[10px] font-bold text-blue-700 dark:text-blue-400 mt-2 block">
                                نموذج: تقرير حادث مخبري، تقرير حالة العتاد
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onSelectFormatType('circular_memo')}
                              className={`p-3.5 rounded-2xl border text-right transition-all flex flex-col justify-between ${
                                docFormatType === 'circular_memo'
                                  ? 'bg-purple-500/10 border-purple-600 shadow-xs ring-1 ring-purple-600'
                                  : 'bg-surface border-outline-variant/50 hover:bg-surface-container'
                              }`}
                            >
                              <div>
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-xs font-black text-purple-800 dark:text-purple-300 flex items-center gap-1.5">
                                    <BadgeCheck size={16} />
                                    <span>مذكرة مصلحة / تعليمة</span>
                                  </span>
                                  {docFormatType === 'circular_memo' && <CheckCircle2 size={16} className="text-purple-600" />}
                                </div>
                                <p className="text-[11px] text-secondary leading-relaxed">
                                  مذكرة تنظيمية داخلية موجهة لأساتذة المواد ومستعملي المخبر، مع حيز التأشير بالعلم والمتابعة.
                                </p>
                              </div>
                              <span className="text-[10px] font-bold text-purple-700 dark:text-purple-400 mt-2 block">
                                نموذج: تعليمات السلامة، تنظيم الاستعمال
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onSelectFormatType('certificate')}
                              className={`p-3.5 rounded-2xl border text-right transition-all flex flex-col justify-between ${
                                docFormatType === 'certificate'
                                  ? 'bg-rose-500/10 border-rose-600 shadow-xs ring-1 ring-rose-600'
                                  : 'bg-surface border-outline-variant/50 hover:bg-surface-container'
                              }`}
                            >
                              <div>
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-xs font-black text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
                                    <ShieldCheck size={16} />
                                    <span>شهادة / إفادة إدارية</span>
                                  </span>
                                  {docFormatType === 'certificate' && <CheckCircle2 size={16} className="text-rose-600" />}
                                </div>
                                <p className="text-[11px] text-secondary leading-relaxed">
                                  إفادة عمل مخبري، إبراء ذمة، شهادة استلام نهائي، مصممة بهيكل الشهادات الرسمية المعتمدة.
                                </p>
                              </div>
                              <span className="text-[10px] font-bold text-rose-700 dark:text-rose-400 mt-2 block">
                                نموذج: إبراء ذمة أستاذ، إفادة استلام
                              </span>
                            </button>
                          </div>
                        </div>

                        <div className="bg-surface-container-low p-4 sm:p-5 rounded-3xl border border-outline-variant/60 space-y-3.5">
                          <div className="flex items-center gap-2">
                            <CheckSquare size={18} className="text-primary" />
                            <h4 className="text-xs sm:text-sm font-black text-primary">
                              2. عناصر وهوية الورقة المطبوعة (إظهار / إخفاء)
                            </h4>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <label className="flex items-center justify-between p-3.5 bg-surface rounded-2xl border border-outline-variant/50 cursor-pointer hover:bg-surface-container transition-colors">
                              <div className="space-y-0.5">
                                <div className="text-xs font-black text-primary">
                                  جدول التوجيه الرسمي (من: ... / إلى: ...)
                                </div>
                                <div className="text-[11px] text-secondary">
                                  مستطيل المراسلة التقليدي. أوقفه للسندات والمحاضر والاستمارات.
                                </div>
                              </div>
                              <input
                                type="checkbox"
                                checked={showCorrespondenceMeta}
                                onChange={(e) => setShowCorrespondenceMeta(e.target.checked)}
                                className="w-5 h-5 text-primary rounded-lg focus:ring-primary"
                              />
                            </label>

                            <label className="flex items-center justify-between p-3.5 bg-surface rounded-2xl border border-outline-variant/50 cursor-pointer hover:bg-surface-container transition-colors">
                              <div className="space-y-0.5">
                                <div className="text-xs font-black text-primary">
                                  حيز الموضوع والهدف
                                </div>
                                <div className="text-[11px] text-secondary">
                                  إظهار سطر الموضوع بوضوح في رأس الوثيقة.
                                </div>
                              </div>
                              <input
                                type="checkbox"
                                checked={showSubject}
                                onChange={(e) => setShowSubject(e.target.checked)}
                                className="w-5 h-5 text-primary rounded-lg focus:ring-primary"
                              />
                            </label>

                            <label className="flex items-center justify-between p-3.5 bg-surface rounded-2xl border border-outline-variant/50 cursor-pointer hover:bg-surface-container transition-colors">
                              <div className="space-y-0.5">
                                <div className="text-xs font-black text-primary">
                                  الرقم المرجعي والتسجيل الإداري
                                </div>
                                <div className="text-[11px] text-secondary">
                                  إظهار "المرجع: مخ/2026/..." أو رقم القيد الإداري.
                                </div>
                              </div>
                              <input
                                type="checkbox"
                                checked={showReference}
                                onChange={(e) => setShowReference(e.target.checked)}
                                className="w-5 h-5 text-primary rounded-lg focus:ring-primary"
                              />
                            </label>

                            <label className="flex items-center justify-between p-3.5 bg-surface rounded-2xl border border-outline-variant/50 cursor-pointer hover:bg-surface-container transition-colors">
                              <div className="space-y-0.5">
                                <div className="text-xs font-black text-primary">
                                  جدول تأشيرة وقرار الإدارة والمصالح المالية
                                </div>
                                <div className="text-[11px] text-secondary">
                                  خانة رسمية لموافقة المدير، رأي المقتصد، والتحفظات الإدارية.
                                </div>
                              </div>
                              <input
                                type="checkbox"
                                checked={showApprovalBox}
                                onChange={(e) => setShowApprovalBox(e.target.checked)}
                                className="w-5 h-5 text-primary rounded-lg focus:ring-primary"
                              />
                            </label>

                            <label className="flex items-center justify-between p-3.5 bg-surface rounded-2xl border border-outline-variant/50 cursor-pointer hover:bg-surface-container transition-colors">
                              <div className="space-y-0.5">
                                <div className="text-xs font-black text-primary flex items-center gap-1.5">
                                  <Stamp size={15} />
                                  <span>حيز الختم الدائري الإداري الرسمي</span>
                                </div>
                                <div className="text-[11px] text-secondary">
                                  إطار دائري مخصص ودقيق للختم الرطب للمؤسسة والمخبر بجانب التوقيعات.
                                </div>
                              </div>
                              <input
                                type="checkbox"
                                checked={showStampSpace}
                                onChange={(e) => setShowStampSpace(e.target.checked)}
                                className="w-5 h-5 text-primary rounded-lg focus:ring-primary"
                              />
                            </label>

                            <label className="flex items-center justify-between p-3.5 bg-surface rounded-2xl border border-outline-variant/50 cursor-pointer hover:bg-surface-container transition-colors">
                              <div className="space-y-0.5">
                                <div className="text-xs font-black text-primary flex items-center gap-1.5">
                                  <Calendar size={15} />
                                  <span>صيغة مكان وتاريخ التحرير بالأسفل (حرر بـ : ... في : ...)</span>
                                </div>
                                <div className="text-[11px] text-secondary">
                                  عند التفعيل، تظهر الصيغة بأسفل الوثيقة ويُلغى تلقائياً التاريخ من الرويسة العلوية منعاً لتكرار المعلومة.
                                </div>
                              </div>
                              <input
                                type="checkbox"
                                checked={showBottomReleaseDate}
                                onChange={(e) => setShowBottomReleaseDate(e.target.checked)}
                                className="w-5 h-5 text-primary rounded-lg focus:ring-primary"
                              />
                            </label>
                          </div>
                        </div>

                        <div className="bg-surface-container-low p-4 sm:p-5 rounded-3xl border border-outline-variant/60 space-y-4">
                          <div className="flex items-center gap-2">
                            <SlidersHorizontal size={18} className="text-primary" />
                            <h4 className="text-xs sm:text-sm font-black text-primary">
                              3. إعدادات الورقة، الاتجاه، والهوامش
                            </h4>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                              <label className="block text-xs font-black text-primary mb-1.5">
                                اتجاه الورقة (Orientation)
                              </label>
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  type="button"
                                  onClick={() => setPaperOrientation('portrait')}
                                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                                    paperOrientation === 'portrait'
                                      ? 'bg-primary text-on-primary border-primary shadow-xs'
                                      : 'bg-surface border-outline-variant/50 text-secondary hover:bg-surface-container'
                                  }`}
                                >
                                  <span>📄 عمودي (Portrait)</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPaperOrientation('landscape')}
                                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                                    paperOrientation === 'landscape'
                                      ? 'bg-primary text-on-primary border-primary shadow-xs'
                                      : 'bg-surface border-outline-variant/50 text-secondary hover:bg-surface-container'
                                  }`}
                                >
                                  <span>📑 أفقي (Landscape)</span>
                                </button>
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs font-black text-primary mb-1.5">
                                هوامش الصفحة
                              </label>
                              <div className="grid grid-cols-3 gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setPaperMargins('compact')}
                                  className={`py-2 px-2 rounded-xl border text-xs font-bold transition-all text-center ${
                                    paperMargins === 'compact'
                                      ? 'bg-primary text-on-primary border-primary shadow-xs'
                                      : 'bg-surface border-outline-variant/50 text-secondary hover:bg-surface-container'
                                  }`}
                                  title="10 مم - للجداول الطويلة"
                                >
                                  مضغوطة
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPaperMargins('standard')}
                                  className={`py-2 px-2 rounded-xl border text-xs font-bold transition-all text-center ${
                                    paperMargins === 'standard'
                                      ? 'bg-primary text-on-primary border-primary shadow-xs'
                                      : 'bg-surface border-outline-variant/50 text-secondary hover:bg-surface-container'
                                  }`}
                                  title="15 مم - قياسي معتمد"
                                >
                                  قياسية
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPaperMargins('spacious')}
                                  className={`py-2 px-2 rounded-xl border text-xs font-bold transition-all text-center ${
                                    paperMargins === 'spacious'
                                      ? 'bg-primary text-on-primary border-primary shadow-xs'
                                      : 'bg-surface border-outline-variant/50 text-secondary hover:bg-surface-container'
                                  }`}
                                  title="20 مم - للمراسلات الفخمة"
                                >
                                  واسعة
                                </button>
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs font-black text-primary mb-1.5 flex items-center justify-between">
                                <span>قياس الورقة (Paper Size)</span>
                                <span className="text-[10px] text-emerald-800 dark:text-emerald-300 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                                  إجبار الطباعة المباشرة @page
                                </span>
                              </label>
                              <select
                                value={paperSize}
                                onChange={(e) => setPaperSize(e.target.value as PaperSizeOption)}
                                className="w-full bg-surface px-3 py-2 rounded-xl border border-outline-variant text-xs font-bold focus:border-primary outline-none"
                              >
                                <option value="A4">A4 قياسي معتمد (210 × 297 مم)</option>
                                <option value="A3">A3 قياس كبير (297 × 420 مم)</option>
                                <option value="A5">A5 قياس نصفي (148 × 210 مم)</option>
                                <option value="Letter">Letter أمريكي (216 × 279 مم)</option>
                              </select>
                              <p className="text-[10px] text-secondary mt-1">
                                يتم ضبط أبعاد الصفحة والطابعة تلقائياً على هذا القياس بدقة.
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="bg-surface-container-low p-4 sm:p-5 rounded-3xl border border-outline-variant/60 space-y-4">
                          <div className="flex items-center gap-2">
                            <Palette size={18} className="text-primary" />
                            <h4 className="text-xs sm:text-sm font-black text-primary">
                              4. الخط العربي، التنسيق، وتأطير الصفحة
                            </h4>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                            <div>
                              <label className="block text-xs font-black text-primary mb-1.5">
                                الخط العربي (Font)
                              </label>
                              <select
                                value={fontFamily}
                                onChange={(e) => setFontFamily(e.target.value as FontFamilyOption)}
                                className="w-full bg-surface px-3 py-2 rounded-xl border border-outline-variant text-xs font-bold focus:border-primary outline-none"
                              >
                                <option value="amiri">Amiri (أميري رسمي فخم)</option>
                                <option value="cairo">Cairo (كايرو حديث وأنيق)</option>
                                <option value="manara">خط وثائق المنارة المدمج (ManaraDocs)</option>
                                <option value="traditional">Traditional Arabic (عربي تقليدي إداري)</option>
                                <option value="system">System UI (خط النظام)</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-xs font-black text-primary mb-1.5">
                                حجم الخط (Scale)
                              </label>
                              <select
                                value={fontSizeScale}
                                onChange={(e) => setFontSizeScale(e.target.value as FontSizeScaleOption)}
                                className="w-full bg-surface px-3 py-2 rounded-xl border border-outline-variant text-xs font-bold focus:border-primary outline-none"
                              >
                                <option value="compact">مدمج (12.5px / 10pt)</option>
                                <option value="standard">قياسي معتمد (14px / 11pt)</option>
                                <option value="large">مكبّر وواضح (15.5px / 12.5pt)</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-xs font-black text-primary mb-1.5">
                                تباعد الأسطر (Line Spacing)
                              </label>
                              <select
                                value={lineSpacing}
                                onChange={(e) => setLineSpacing(e.target.value as LineSpacingOption)}
                                className="w-full bg-surface px-3 py-2 rounded-xl border border-outline-variant text-xs font-bold focus:border-primary outline-none"
                              >
                                <option value="1.4">ضيق (1.4) - للوثائق الكثيفة</option>
                                <option value="1.6">عادي (1.6) - قياسي مريح</option>
                                <option value="1.8">مريح (1.8) - للمراسلات الملكية</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-xs font-black text-primary mb-1.5">
                                إطار الورقة (Border)
                              </label>
                              <select
                                value={borderStyle}
                                onChange={(e) => setBorderStyle(e.target.value as BorderStyleOption)}
                                className="w-full bg-surface px-3 py-2 rounded-xl border border-outline-variant text-xs font-bold focus:border-primary outline-none"
                              >
                                <option value="none">بدون إطار خارجي (None)</option>
                                <option value="subtle">إطار إداري رفيع (Subtle Line)</option>
                                <option value="official_double">إطار رسمي مزدوج (Official Double)</option>
                              </select>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-outline-variant/40">
                            <label className="block text-xs font-black text-primary mb-1.5">
                              لون الترويسة والتمييز الإداري
                            </label>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                              <button
                                type="button"
                                onClick={() => setAccentColor('emerald')}
                                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 ${
                                  accentColor === 'emerald'
                                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                    : 'bg-surface border-outline-variant/50 text-secondary hover:bg-surface-container'
                                }`}
                              >
                                <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>
                                <span>زمردي إداري</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setAccentColor('slate')}
                                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 ${
                                  accentColor === 'slate'
                                    ? 'bg-slate-700 text-white border-slate-700 shadow-xs'
                                    : 'bg-surface border-outline-variant/50 text-secondary hover:bg-surface-container'
                                }`}
                              >
                                <span className="w-3 h-3 rounded-full bg-slate-600 inline-block"></span>
                                <span>رمادي كلاسيكي</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setAccentColor('navy')}
                                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 ${
                                  accentColor === 'navy'
                                    ? 'bg-blue-900 text-white border-blue-900 shadow-xs'
                                    : 'bg-surface border-outline-variant/50 text-secondary hover:bg-surface-container'
                                }`}
                              >
                                <span className="w-3 h-3 rounded-full bg-blue-900 inline-block"></span>
                                <span>كحلي ملكي</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setAccentColor('monochrome')}
                                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 ${
                                  accentColor === 'monochrome'
                                    ? 'bg-black text-white border-black shadow-xs'
                                    : 'bg-surface border-outline-variant/50 text-secondary hover:bg-surface-container'
                                }`}
                              >
                                <span className="w-3 h-3 rounded-full bg-black inline-block"></span>
                                <span>أبيض وأسود (B&W)</span>
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="bg-surface-container-low p-4 sm:p-5 rounded-3xl border border-outline-variant/60 space-y-3">
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <div className="flex items-center gap-2">
                              <ScrollText size={18} className="text-primary" />
                              <h4 className="text-xs sm:text-sm font-black text-primary">
                                5. العبارة الختامية الرسمية
                              </h4>
                            </div>
                            <span className="text-[11px] text-secondary">
                              اختر عبارة جاهزة أو اكتب صيغة مخصصة
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {[
                              'تفضلوا بقبول أسمى عبارات التقدير والاحترام',
                              'وتقبلوا منا فائق عبارات الاحترام والتقدير',
                              'وفي انتظار ردكم الكريم، تقبلوا منا أصدق التحيات',
                              'لأجل الإعلام والمتابعة وحسن التنفيذ',
                              'بدون عبارة ختامية'
                            ].map((formula, fIdx) => (
                              <button
                                key={fIdx}
                                type="button"
                                onClick={() => setClosingFormula(formula)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                                  closingFormula === formula
                                    ? 'bg-primary text-on-primary border-primary shadow-xs'
                                    : 'bg-surface border-outline-variant/50 text-secondary hover:bg-surface-container'
                                }`}
                              >
                                {formula}
                              </button>
                            ))}
                          </div>

                          <input
                            type="text"
                            value={closingFormula}
                            onChange={(e) => setClosingFormula(e.target.value)}
                            placeholder="أو اكتب العبارة الختامية المخصصة هنا..."
                            className="w-full bg-surface px-3 py-2 rounded-xl border border-outline-variant text-xs font-bold focus:border-primary outline-none"
                          />
                        </div>

                        {selectedTemplate.hasTable && (
                          <div className="bg-surface-container-low p-4 sm:p-5 rounded-3xl border border-outline-variant/60 space-y-3">
                            <div className="flex items-center justify-between flex-wrap gap-2">
                              <div className="flex items-center gap-2">
                                <FileSpreadsheet size={18} className="text-primary" />
                                <h4 className="text-xs sm:text-sm font-black text-primary">
                                  6. تخصيص مسميات أعمدة جدول التعيينات
                                </h4>
                              </div>
                              <span className="text-[11px] text-secondary">
                                يمكنك إعادة تسمية أي عمود ليلائم خصوصية المحضر أو السند
                              </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2.5">
                              {(docTableHeaders.length > 0 ? docTableHeaders : ['الرقم', 'البيان والتسمية', 'المرجع / الرمز', 'الكمية', 'ملاحظات']).map((hdr, hIdx) => (
                                <div key={hIdx}>
                                  <label className="block text-[10px] font-black text-secondary mb-1">
                                    العمود {hIdx + 1}
                                  </label>
                                  <input
                                    type="text"
                                    value={hdr}
                                    onChange={(e) => {
                                      const updated = [...(docTableHeaders.length > 0 ? docTableHeaders : ['الرقم', 'البيان والتسمية', 'المرجع / الرمز', 'الكمية', 'ملاحظات'])];
                                      updated[hIdx] = e.target.value;
                                      setDocTableHeaders(updated);
                                    }}
                                    className="w-full bg-surface px-2.5 py-1.5 rounded-xl border border-outline-variant text-xs font-bold focus:border-primary outline-none"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {showSplitPreview && (
                    <div className="hidden lg:flex lg:col-span-5 xl:col-span-5 flex-col bg-slate-100 dark:bg-slate-900/80 overflow-hidden">
                      <div className="p-3 bg-surface border-b border-outline-variant/50 flex items-center justify-between gap-2 shrink-0">
                        <div className="flex items-center gap-2">
                          <Eye size={16} className="text-primary" />
                          <span className="text-xs font-black text-primary">محاكاة فورية (A4)</span>
                          <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold">
                            {paperOrientation === 'landscape' ? 'أفقي' : 'عمودي'}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setPreviewZoom(prev => Math.max(0.4, +(prev - 0.05).toFixed(2)))}
                            className="w-6 h-6 flex items-center justify-center hover:bg-surface-container rounded text-secondary text-xs font-bold border border-outline-variant/40"
                            title="تصغير"
                          >
                            -
                          </button>
                          <span className="text-[11px] font-black text-secondary min-w-[36px] text-center">
                            {Math.round(previewZoom * 100)}%
                          </span>
                          <button
                            type="button"
                            onClick={() => setPreviewZoom(prev => Math.min(1.2, +(prev + 0.05).toFixed(2)))}
                            className="w-6 h-6 flex items-center justify-center hover:bg-surface-container rounded text-secondary text-xs font-bold border border-outline-variant/40"
                            title="تكبير"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreviewZoom(0.75)}
                            className="p-1 hover:bg-surface-container rounded text-secondary border border-outline-variant/40"
                            title="ضبط الحجم"
                          >
                            <RefreshCw size={11} />
                          </button>
                        </div>
                      </div>

                      <div className="flex-1 overflow-auto p-3 flex justify-center items-start">
                        <div
                          style={{
                            transform: `scale(${previewZoom})`,
                            transformOrigin: 'top center',
                            transition: 'transform 0.1s ease',
                            width: paperSize === 'A3'
                              ? (paperOrientation === 'landscape' ? '1280px' : '900px')
                              : paperSize === 'A5'
                              ? (paperOrientation === 'landscape' ? '700px' : '500px')
                              : paperSize === 'Letter'
                              ? (paperOrientation === 'landscape' ? '980px' : '740px')
                              : (paperOrientation === 'landscape' ? '1000px' : '720px'),
                            minHeight: paperSize === 'A3'
                              ? (paperOrientation === 'landscape' ? '900px' : '1280px')
                              : paperSize === 'A5'
                              ? (paperOrientation === 'landscape' ? '500px' : '700px')
                              : paperSize === 'Letter'
                              ? (paperOrientation === 'landscape' ? '740px' : '960px')
                              : (paperOrientation === 'landscape' ? '700px' : '980px')
                          }}
                          className="bg-white text-slate-900 shadow-xl rounded-sm border border-slate-300 overflow-hidden flex flex-col shrink-0 mb-8"
                        >
                          <iframe
                            srcDoc={generateOfficialHtml()}
                            title="معاينة فورية مطابقة"
                            className="w-full flex-1 border-0"
                            style={{
                              minHeight: paperSize === 'A3'
                                ? (paperOrientation === 'landscape' ? '900px' : '1280px')
                                : paperSize === 'A5'
                                ? (paperOrientation === 'landscape' ? '500px' : '700px')
                                : paperSize === 'Letter'
                                ? (paperOrientation === 'landscape' ? '740px' : '960px')
                                : (paperOrientation === 'landscape' ? '700px' : '980px')
                            }}
                            sandbox="allow-same-origin"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:p-5 bg-surface-container-low border-t border-outline-variant/50 flex items-center justify-between shrink-0">
              <span className="text-xs text-secondary font-medium">
                جاهزة للطباعة بحجم {paperSize} ({paperOrientation === 'landscape' ? 'أفقي' : 'عمودي'}) وتطبيق قواعد التحرير الإداري بدقة.
              </span>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={onClose}
                  className="px-4 py-2.5 bg-surface hover:bg-surface-container text-secondary rounded-xl text-xs font-bold border border-outline-variant/60 transition-colors"
                >
                  إغلاق
                </button>

                <button
                  onClick={onDownloadPdf}
                  className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all"
                  title="تحميل كملف PDF"
                >
                  <Download size={15} />
                  <span>تحميل PDF</span>
                </button>

                <button
                  onClick={onDownloadWord}
                  className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all"
                  title="تحميل كملف Word بنفس تفاصيل وهيئة الـ PDF"
                >
                  <FileDown size={15} />
                  <span>تحميل ملف Word (.doc)</span>
                </button>

                <button
                  onClick={onPrint}
                  className="px-5 py-2.5 bg-primary text-on-primary hover:opacity-95 rounded-xl text-xs font-black flex items-center gap-2 shadow-xs transition-all"
                >
                  <Printer size={15} />
                  <span>طباعة الوثيقة الآن</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
