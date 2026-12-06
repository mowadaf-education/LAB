import { useState, useMemo, useRef, useEffect } from 'react';
import {
  Trash2,
  Plus,
  Printer,
  ChevronLeft,
  Save,
  History,
  FileText,
  Loader2,
  CheckCircle2,
  Clock,
  Boxes,
  FileDown,
  ChevronUp,
  ChevronDown,
  Users,
  PenTool,
  X,
  FlaskConical,
  Copy,
  Eye,
  RotateCcw,
  FileSpreadsheet,
  Calendar,
  Check,
  Search,
  Filter,
  AlertCircle,
  CalendarOff,
  MessageSquare,
  MapPin,
  Building,
  SlidersHorizontal,
  Archive,
  RefreshCw
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { ROUTES } from '../config/routes';
import { useRegisterPageAi } from '../context/PageAiContext';
import { notifyGlobal } from '../context/FeedbackContext';
import { AnimatePresence, motion } from 'motion/react';
import {
  cn,
  formatOfficialRankTitle,
  getNextWorkingDay,
  resolveActiveLabRank,
} from '../lib/utils';
import TimeSlotManager from '../components/TimeSlotManager';
import ClassPicker from '../components/ClassPicker';
import ResourcePicker from '../components/ResourcePicker';
import ExperimentPresetModal from '../components/ExperimentPresetModal';
import { useDailyReport } from '../hooks/useDailyReport';
import { useEducationalMap } from '../hooks/useEducationalMap';
import { LAB_OBSERVATION_PRESETS } from '../data/labExperimentPresets';
import {
  filterDailyArchiveReports,
  isDailyReportSigned,
} from '../utils/reportsArchiveUtils';

const NO_ACTIVITY_PRESETS = [
  {
    shortLabel: 'صيانة وتنظيم',
    text: 'أعمال الصيانة الدورية وتنظيم وتصنيف عتاد المخبر وتحضير المحاليل والتجارب',
  },
  {
    shortLabel: 'فترة امتحانات',
    text: 'فترة اختبارات وفروض فصلية رسمية (توقف الأنشطة المخبرية مؤقتاً)',
  },
  {
    shortLabel: 'جرد ومراجعة',
    text: 'أعمال الجرد السنوي والمراجعة التقنية والوقائية للوسائل',
  },
  {
    shortLabel: 'تحضير تجارب',
    text: 'يوم مخصص للتحضير المسبق للتجارب المنهجية للأسبوع القادم',
  },
  {
    shortLabel: 'غياب أو عطلة',
    text: 'غياب مبرر لأساتذة المادة أو عطلة رسمية',
  },
];

export default function DailyReport() {
  const {
    navigate,
    timeSlots,
    isTimeManagerOpen,
    setIsTimeManagerOpen,
    pickerState,
    setPickerState,
    resourcePickerState,
    setResourcePickerState,
    isPresetModalOpen,
    setIsPresetModalOpen,
    presetTargetRowId,
    setPresetTargetRowId,
    teachers,
    activeTab,
    setActiveTab,
    date,
    setDate,
    reportNumber,
    setReportNumber,
    generateNextReportNumber,
    docDepartment,
    setDocDepartment,
    docAcademicYear,
    setDocAcademicYear,
    docLocation,
    setDocLocation,
    docSender,
    setDocSender,
    docSigners,
    rows,
    labNotes,
    setLabNotes,
    supervisorNotes,
    setSupervisorNotes,
    directorNotes,
    setDirectorNotes,
    institution,
    history,
    isSaving,
    signature,
    isSignatureModalOpen,
    setIsSignatureModalOpen,
    signatureCanvasRef,
    startDrawing,
    stopDrawing,
    draw,
    clearSignature,
    saveSignature,
    isDeleting,
    showDeleteConfirm,
    setShowDeleteConfirm,
    deleteTargetReportId,
    setDeleteTargetReportId,
    handleDeleteHistoryReport,
    saveSuccess,
    copySuccessMessage,
    stats,
    addRow,
    duplicateRow,
    clearAllRows,
    updateRow,
    removeRow,
    moveRow,
    copyFromPreviousReport,
    applyExperimentPreset,
    addPresetAsNewRow,
    appendLabNote,
    appendSupervisorNote,
    appendDirectorNote,
    goToToday,
    goToYesterday,
    goToTomorrow,
    handleSave,
    handleDelete,
    handlePrint,
    handlePreviewPdf,
    handleExportPDF,
    handleExportWord,
    downloadBlankPDF,
    downloadBlankWord,
    printBlankReport,
    printNoActivitiesReport,
    downloadNoActivitiesPDF,
    downloadNoActivitiesWord,
    noActivities,
    setNoActivities,
    noActivitiesReason,
    setNoActivitiesReason,
    loadReport,
    handlePreviewHistoryReport,
    handleExportHistoryWord,
    printHistoryReport,
    exportHistorySummaryExcel,
    getDayName,
    setRows,
    isLoadingHistory,
    isLoading,
  } = useDailyReport();

  const [isBlankMenuOpen, setIsBlankMenuOpen] = useState(false);
  const blankMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isBlankMenuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (blankMenuRef.current && !blankMenuRef.current.contains(event.target as Node)) {
        setIsBlankMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsBlankMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isBlankMenuOpen]);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showCopyConfirm, setShowCopyConfirm] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  const [showHeaderSettings, setShowHeaderSettings] = useState(false);

  // History search and filter state
  const [historySearch, setHistorySearch] = useState('');
  const [historyMonthFilter, setHistoryMonthFilter] = useState('all');
  const [historyStatusFilter, setHistoryStatusFilter] = useState<
    'all' | 'signed' | 'pending' | 'no_activities'
  >('all');

  const filteredHistory = useMemo(
    () =>
      filterDailyArchiveReports(history, {
        search: historySearch,
        month: historyMonthFilter,
        status: historyStatusFilter,
      }),
    [history, historySearch, historyMonthFilter, historyStatusFilter]
  );

  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    history.forEach((item) => {
      if (item.date) {
        months.add(item.date.substring(0, 7));
      }
    });
    return Array.from(months).sort().reverse();
  }, [history]);

  const { levels: educationalLevels } = useEducationalMap();
  const allClasses = useMemo(() => {
    const mapClasses = educationalLevels.flatMap((l) => l.groups);
    const commonClasses = [
      '1 ج م ع ت 1', '1 ج م ع ت 2', '1 ج م ع ت 3', '1 ج م ع ت 4',
      '1 ج م آ 1', '1 ج م آ 2',
      '2 ع ت 1', '2 ع ت 2', '2 ع ت 3',
      '2 ر 1', '2 ت ر (هـ م)', '2 ت ر (هـ ك)', '2 ت ر (هـ ط)', '2 ت ر (هـ مد)',
      '3 ع ت 1', '3 ع ت 2', '3 ع ت 3', '3 ع ت 4',
      '3 ر 1', '3 ت ر (هـ م)', '3 ت ر (هـ ك)', '3 ت ر (هـ ط)', '3 ت ر (هـ مد)',
      '1 م 1', '1 م 2', '1 م 3', '2 م 1', '2 م 2', '2 م 3', '3 م 1', '3 م 2', '3 م 3', '4 م 1', '4 م 2', '4 م 3',
    ];
    return Array.from(new Set([...mapClasses, ...commonClasses]));
  }, [educationalLevels]);

  const COMMON_SUBJECTS = useMemo(
    () => [
      'علوم الطبيعة والحياة',
      'العلوم الفيزيائية والتكنولوجيا',
      'العلوم الفيزيائية',
      'الكيمياء',
      'الفيزياء',
      'الرياضيات',
      'التكنولوجيا',
      'هندسة الطرائق',
      'الهندسة الميكانيكية',
      'الهندسة الكهربائية',
      'الهندسة المدنية',
      'الإعلام الآلي / المعلوماتية',
    ],
    []
  );

  const activeLabOfficerTitle = formatOfficialRankTitle(
    docSigners[0] || docSender || institution?.jobTitle
  );
  const nextWorkingReleaseDate = getNextWorkingDay(date);

  useRegisterPageAi({
    pageId: 'daily-report',
    titleAr: 'التقرير اليومي للمخبر',
    snapshotSummary: useMemo(
      () => ({
        date,
        dayName: getDayName(date),
        reportNumber,
        activeTab,
        noActivities,
        noActivitiesReason,
        sessionsCount: rows.length,
        rowsSample: rows.slice(0, 12).map((r) => ({
          time: r.time,
          teacher: r.teacher,
          subject: r.teacherSubject || '',
          class: r.class,
          activityTitle: r.activityTitle,
          activityType: r.activityType,
          equipment: r.equipment,
        })),
        labNotes,
        supervisorNotes,
        directorNotes,
        archiveCount: history.length,
        stats,
      }),
      [
        date,
        getDayName,
        reportNumber,
        activeTab,
        noActivities,
        noActivitiesReason,
        rows,
        labNotes,
        supervisorNotes,
        directorNotes,
        history.length,
        stats,
      ]
    ),
    editableFieldsHint: [
      { key: 'labNotes', label: 'ملاحظات مسؤول المخبر', currentValue: labNotes },
      { key: 'supervisorNotes', label: 'توجيهات وملاحظات المقتصد/الناظر', currentValue: supervisorNotes },
      { key: 'directorNotes', label: 'تأشيرة وملاحظات مدير المؤسسة', currentValue: directorNotes },
      { key: 'noActivitiesReason', label: 'مبرر عدم تسجيل حصص تطبيقية', currentValue: noActivitiesReason },
    ],
    onApplyProposal: (proposal, selectedKeys) => {
      const map = Object.fromEntries(
        proposal.fields.filter((f) => selectedKeys.includes(f.key)).map((f) => [f.key, f.proposedValue])
      );
      if (map.labNotes) setLabNotes(map.labNotes);
      else if (!map.supervisorNotes && !map.directorNotes && !map.noActivitiesReason && proposal.draftText) {
        setLabNotes(proposal.draftText);
      }
      if (map.supervisorNotes) setSupervisorNotes(map.supervisorNotes);
      if (map.directorNotes) setDirectorNotes(map.directorNotes);
      if (map.noActivitiesReason) {
        setNoActivities(true);
        setNoActivitiesReason(map.noActivitiesReason);
      }
      notifyGlobal('تم إدراج الصياغة المقترحة في التقرير اليومي. راجع الحقول ثم احفظ التقرير.', 'success');
    },
  });

  return (
    <div
      className="min-h-screen bg-surface-container-low/30 px-3 sm:px-6 py-4 md:py-6 rtl pb-24 font-sans"
      dir="rtl"
    >
      <Helmet>
        <title>التقرير اليومي للمخبر | الأرضية الرقمية للمخابر</title>
      </Helmet>

      {/* Supporting Pickers & Preset Modals */}
      <TimeSlotManager
        isOpen={isTimeManagerOpen}
        onClose={() => setIsTimeManagerOpen(false)}
      />

      <ClassPicker
        isOpen={pickerState.isOpen}
        onClose={() => setPickerState({ isOpen: false, rowId: null })}
        onSelect={(className) => {
          if (pickerState.rowId !== null) {
            updateRow(pickerState.rowId, 'class', className);
          }
        }}
        initialValue={
          pickerState.rowId !== null
            ? rows.find((r) => r.id === pickerState.rowId)?.class
            : ''
        }
      />

      <ResourcePicker
        isOpen={resourcePickerState.isOpen}
        onClose={() => setResourcePickerState({ isOpen: false, rowId: null })}
        onSelect={(resources) => {
          if (resourcePickerState.rowId !== null) {
            updateRow(resourcePickerState.rowId, 'equipment', resources);
          }
        }}
        initialValue={
          resourcePickerState.rowId !== null
            ? rows.find((r) => r.id === resourcePickerState.rowId)?.equipment
            : ''
        }
      />

      <ExperimentPresetModal
        isOpen={isPresetModalOpen}
        onClose={() => {
          setIsPresetModalOpen(false);
          setPresetTargetRowId(null);
        }}
        onSelect={(preset) => {
          if (presetTargetRowId !== null) {
            applyExperimentPreset(presetTargetRowId, preset);
          } else {
            addPresetAsNewRow(preset);
          }
        }}
        onAddNewRow={(preset) => addPresetAsNewRow(preset)}
        targetRowNumber={
          presetTargetRowId !== null
            ? rows.findIndex((r) => r.id === presetTargetRowId) + 1
            : null
        }
      />

      {/* Delete Confirmation Modal (Current Report) */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-current-report-title"
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs no-print"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              className="bg-surface rounded-2xl p-6 max-w-md w-full shadow-2xl border border-outline/15 text-center space-y-4"
            >
              <div className="w-12 h-12 bg-error/10 rounded-full flex items-center justify-center mx-auto">
                <Trash2 size={24} className="text-error" />
              </div>
              <div className="space-y-1">
                <h3 id="delete-current-report-title" className="text-lg font-black text-primary">
                  تأكيد حذف التقرير
                </h3>
                <p className="text-xs font-bold text-on-surface/70 leading-relaxed">
                  هل أنت متأكد من حذف هذا التقرير ليوم {getDayName(date)} (
                  <span dir="ltr" className="font-mono tabular-nums">
                    {date}
                  </span>
                  )؟ لا يمكن التراجع عن هذا الإجراء.
                </p>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 py-2.5 rounded-xl bg-surface-container-low text-on-surface font-bold text-xs hover:bg-surface-container transition-colors cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="flex-1 py-2.5 rounded-xl bg-error text-on-error font-bold text-xs hover:bg-error/90 transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isDeleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                  <span>تأكيد الحذف</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal (Archived History Report) */}
      <AnimatePresence>
        {deleteTargetReportId && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-history-report-title"
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs no-print"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              className="bg-surface rounded-2xl p-6 max-w-md w-full shadow-2xl border border-outline/15 text-center space-y-4"
            >
              <div className="w-12 h-12 bg-error/10 rounded-full flex items-center justify-center mx-auto">
                <Trash2 size={24} className="text-error" />
              </div>
              <div className="space-y-1">
                <h3 id="delete-history-report-title" className="text-lg font-black text-primary">
                  حذف التقرير من الأرشيف
                </h3>
                <p className="text-xs font-bold text-on-surface/70">
                  سيتم حذف هذا التقرير نهائياً من السجل الإلكتروني للمخبر.
                </p>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteTargetReportId(null)}
                  className="flex-1 py-2.5 rounded-xl bg-surface-container-low text-on-surface font-bold text-xs hover:bg-surface-container transition-colors cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteHistoryReport(deleteTargetReportId)}
                  className="flex-1 py-2.5 rounded-xl bg-error text-on-error font-bold text-xs hover:bg-error/90 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trash2 size={15} />
                  <span>حذف نهائي</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Clear Table Confirmation Modal */}
      <AnimatePresence>
        {showClearConfirm && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="clear-table-title"
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs no-print"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              className="bg-surface rounded-2xl p-6 max-w-md w-full shadow-2xl border border-outline/15 text-center space-y-4"
            >
              <div className="w-12 h-12 bg-amber-500/10 text-amber-600 rounded-full flex items-center justify-center mx-auto">
                <RotateCcw size={24} />
              </div>
              <div className="space-y-1">
                <h3 id="clear-table-title" className="text-lg font-black text-primary">
                  إعادة ضبط الجدول
                </h3>
                <p className="text-xs font-bold text-on-surface/70">
                  هل تريد مسح جميع أسطر الحصص وإعادة الجدول إلى وضعه الافتراضي؟
                </p>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowClearConfirm(false)}
                  className="flex-1 py-2.5 rounded-xl bg-surface-container-low text-on-surface font-bold text-xs hover:bg-surface-container transition-colors cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearAllRows();
                    setShowClearConfirm(false);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-amber-600 text-white font-bold text-xs hover:bg-amber-700 transition-colors cursor-pointer"
                >
                  مسح وإعادة ضبط
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Copy From Previous Confirmation Modal */}
      <AnimatePresence>
        {showCopyConfirm && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="copy-prev-title"
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs no-print"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              className="bg-surface rounded-2xl p-6 max-w-md w-full shadow-2xl border border-outline/15 text-center space-y-4"
            >
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto">
                <Copy size={24} />
              </div>
              <div className="space-y-1">
                <h3 id="copy-prev-title" className="text-lg font-black text-primary">
                  نسخ من آخر تقرير محفوظ
                </h3>
                <p className="text-xs font-bold text-on-surface/70">
                  سيتم استبدال أسطر الجدول والملاحظات الحالية ببيانات آخر تقرير مسجل في المخبر. هل تود المتابعة؟
                </p>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCopyConfirm(false)}
                  className="flex-1 py-2.5 rounded-xl bg-surface-container-low text-on-surface font-bold text-xs hover:bg-surface-container transition-colors cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setIsCopying(true);
                    await copyFromPreviousReport();
                    setIsCopying(false);
                    setShowCopyConfirm(false);
                  }}
                  disabled={isCopying}
                  className="flex-1 py-2.5 rounded-xl bg-primary text-on-primary font-bold text-xs hover:bg-primary/90 transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isCopying ? <Loader2 size={15} className="animate-spin" /> : <Copy size={15} />}
                  <span>تأكيد النسخ</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Copy Success Toast Notice */}
      <AnimatePresence>
        {copySuccessMessage && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.18 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[150] bg-primary text-on-primary px-5 py-3 rounded-xl shadow-xl font-bold text-xs flex items-center gap-2.5 border border-primary/20 no-print"
          >
            <CheckCircle2 size={18} className="text-emerald-300 shrink-0" />
            <span>{copySuccessMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Workspace Control Shell (Single-Elevation, Clean 3-Zone Layout) ── */}
      <div className="max-w-6xl mx-auto mb-6 no-print space-y-4">
        {/* Zone 1: Page Title + Segmented Mode Switcher + Primary Actions */}
        <header className="bg-surface-container-lowest rounded-2xl border border-outline/15 p-4 sm:p-5 space-y-4">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            {/* Title + Back + Tabs */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 min-w-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  aria-label="الرجوع للصفحة السابقة"
                  title="رجوع"
                  className="w-9 h-9 rounded-xl border border-outline/15 bg-surface-container-low text-primary hover:border-primary/40 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <ChevronLeft size={18} className="rotate-180" />
                </button>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-on-surface/60">
                    <span>السجل الرسمي للمخبر</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-primary" dir="ltr">
                      {date}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">محضر {reportNumber || '01'}</span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-black text-primary tracking-tight truncate">
                    التقرير اليومي للمخبر
                  </h1>
                </div>
              </div>

              {/* Segmented Tab Switcher */}
              <div
                role="tablist"
                aria-label="وضع عرض التقرير اليومي"
                className="inline-flex p-1 rounded-xl bg-surface-container-low border border-outline/10 self-start sm:self-auto shrink-0"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'new'}
                  onClick={() => setActiveTab('new')}
                  className={cn(
                    'px-3.5 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer',
                    activeTab === 'new'
                      ? 'bg-primary text-on-primary shadow-xs'
                      : 'text-on-surface/70 hover:text-primary'
                  )}
                >
                  <FileText size={14} />
                  <span>تحرير التقرير</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'history'}
                  onClick={() => setActiveTab('history')}
                  className={cn(
                    'px-3.5 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer',
                    activeTab === 'history'
                      ? 'bg-primary text-on-primary shadow-xs'
                      : 'text-on-surface/70 hover:text-primary'
                  )}
                >
                  <History size={14} />
                  <span>سجل اليومية</span>
                  <span className="font-mono tabular-nums opacity-85">({history.length})</span>
                </button>
              </div>
            </div>

            {/* Primary Actions Bar */}
            {activeTab === 'new' ? (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {/* Export & Preview Strip */}
                <div className="inline-flex items-center rounded-xl border border-outline/15 bg-surface-container-low p-0.5 gap-0.5">
                  <button
                    type="button"
                    onClick={handlePreviewPdf}
                    aria-label="معاينة PDF تفاعلية"
                    title="معاينة PDF"
                    className="px-2.5 py-1.5 rounded-lg text-xs font-bold text-primary hover:bg-surface-container-lowest transition-colors flex items-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    <Eye size={14} />
                    <span className="hidden sm:inline">معاينة</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportPDF}
                    aria-label="تحميل PDF مباشر"
                    title="تحميل PDF"
                    className="px-2.5 py-1.5 rounded-lg text-xs font-bold text-primary hover:bg-surface-container-lowest transition-colors flex items-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    <FileDown size={14} />
                    <span>PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportWord}
                    aria-label="تصدير مستند Word"
                    title="تصدير Word"
                    className="px-2.5 py-1.5 rounded-lg text-xs font-bold text-primary hover:bg-surface-container-lowest transition-colors flex items-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    <FileText size={14} />
                    <span>Word</span>
                  </button>
                </div>

                {/* Delete Current Report */}
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  disabled={isDeleting}
                  aria-label="حذف التقرير الحالي"
                  title="حذف التقرير الحالي"
                  className="w-9 h-9 rounded-xl border border-error/25 text-error hover:bg-error/10 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
                >
                  <Trash2 size={15} />
                </button>

                {/* Save Button */}
                <button
                  type="button"
                  onClick={() => handleSave()}
                  disabled={isSaving}
                  className={cn(
                    'px-4 py-2 rounded-xl flex items-center gap-2 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50',
                    saveSuccess
                      ? 'bg-emerald-600 text-white'
                      : 'bg-surface-container-low text-primary border border-primary/25 hover:bg-primary/10'
                  )}
                >
                  {isSaving ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : saveSuccess ? (
                    <Check size={15} />
                  ) : (
                    <Save size={15} />
                  )}
                  <span>{saveSuccess ? 'تم الحفظ' : 'حفظ التقرير'}</span>
                </button>

                {/* Primary Print CTA */}
                <button
                  type="button"
                  onClick={handlePrint}
                  className="bg-primary text-on-primary px-4 py-2 rounded-xl flex items-center gap-2 text-xs font-bold hover:bg-primary/90 transition-colors shadow-xs whitespace-nowrap cursor-pointer"
                >
                  <Printer size={15} />
                  <span>طباعة الاستمارة</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => navigate(`${ROUTES.ARCHIVE}?tab=periodic`)}
                  className="bg-surface-container-low text-primary border border-outline/15 hover:border-primary/35 px-4 py-2 rounded-xl flex items-center gap-2 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Archive size={15} />
                  <span>أرشيف التقارير الدورية</span>
                </button>
                <button
                  type="button"
                  onClick={exportHistorySummaryExcel}
                  disabled={history.length === 0}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 text-xs font-bold transition-colors disabled:opacity-45 whitespace-nowrap cursor-pointer"
                >
                  <FileSpreadsheet size={15} />
                  <span>تصدير إلى Excel</span>
                </button>
              </div>
            )}
          </div>

          {/* Zone 2 (Editor Mode): Date Navigation & Operational Utility Strip */}
          {activeTab === 'new' && (
            <div className="pt-3 border-t border-outline/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* Date Navigator */}
              <div className="flex flex-wrap items-center gap-1.5 bg-surface-container-low/70 px-2.5 py-1.5 rounded-xl border border-outline/10 self-start">
                <Calendar size={15} className="text-primary/70 ms-1" />
                <button
                  type="button"
                  onClick={goToYesterday}
                  className="px-2.5 py-1 text-xs font-bold text-on-surface/75 hover:text-primary hover:bg-surface rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  أمس
                </button>
                <button
                  type="button"
                  onClick={goToToday}
                  className="px-2.5 py-1 text-xs font-bold bg-primary/10 text-primary hover:bg-primary hover:text-on-primary rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  اليوم
                </button>
                <button
                  type="button"
                  onClick={goToTomorrow}
                  className="px-2.5 py-1 text-xs font-bold text-on-surface/75 hover:text-primary hover:bg-surface rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  غداً
                </button>
                <span className="w-px h-4 bg-outline/15 mx-1" aria-hidden="true" />
                <input
                  type="date"
                  aria-label="تاريخ التقرير اليومي"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="bg-transparent text-xs font-black font-mono tabular-nums text-primary outline-none cursor-pointer"
                />
                <span className="text-xs font-bold text-on-surface/65 ps-1">
                  · {getDayName(date)}
                </span>
              </div>

              {/* Editor Utility Actions */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPresetTargetRowId(null);
                    setIsPresetModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-on-primary text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <FlaskConical size={14} />
                  <span>بنك التجارب</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowCopyConfirm(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-container-low text-on-surface/80 hover:text-primary border border-outline/15 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Copy size={14} />
                  <span>نسخ السابق</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsTimeManagerOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-container-low text-on-surface/80 hover:text-primary border border-outline/15 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Clock size={14} />
                  <span>المواقيت</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowHeaderSettings(!showHeaderSettings)}
                  aria-expanded={showHeaderSettings}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap cursor-pointer',
                    showHeaderSettings
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-low text-on-surface/80 hover:text-primary border-outline/15'
                  )}
                >
                  <SlidersHorizontal size={14} />
                  <span>بيانات الترويسة</span>
                </button>

                {/* Blank & Special Forms Menu */}
                <div className="relative" ref={blankMenuRef}>
                  <button
                    type="button"
                    aria-expanded={isBlankMenuOpen}
                    onClick={() => setIsBlankMenuOpen(!isBlankMenuOpen)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-container-low text-on-surface/80 hover:text-primary border border-outline/15 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <FileText size={14} />
                    <span>استمارة فارغة</span>
                    <ChevronDown size={13} />
                  </button>
                  {isBlankMenuOpen && (
                    <div className="absolute start-0 sm:start-auto sm:end-0 top-full mt-2 w-64 bg-surface rounded-xl shadow-xl border border-outline/15 p-1.5 z-50 space-y-0.5">
                      <div className="px-3 py-1 text-[11px] font-bold text-on-surface/55">
                        استمارة بيضاء للتحرير اليدوي
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          printBlankReport();
                          setIsBlankMenuOpen(false);
                        }}
                        className="w-full text-right px-3 py-2 rounded-lg text-xs font-bold text-primary hover:bg-surface-container-low flex items-center gap-2 cursor-pointer"
                      >
                        <Printer size={14} />
                        <span>طباعة استمارة بيضاء</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          downloadBlankPDF();
                          setIsBlankMenuOpen(false);
                        }}
                        className="w-full text-right px-3 py-2 rounded-lg text-xs font-bold text-primary hover:bg-surface-container-low flex items-center gap-2 cursor-pointer"
                      >
                        <FileDown size={14} />
                        <span>تحميل استمارة بيضاء (PDF)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          downloadBlankWord();
                          setIsBlankMenuOpen(false);
                        }}
                        className="w-full text-right px-3 py-2 rounded-lg text-xs font-bold text-primary hover:bg-surface-container-low flex items-center gap-2 cursor-pointer"
                      >
                        <FileText size={14} />
                        <span>تحميل استمارة بيضاء (Word)</span>
                      </button>

                      <div className="border-t border-outline/10 my-1 pt-1.5 px-3 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                        <AlertCircle size={12} />
                        <span>نموذج خاص: بدون نشاطات</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          printNoActivitiesReport();
                          setIsBlankMenuOpen(false);
                        }}
                        className="w-full text-right px-3 py-2 rounded-lg text-xs font-bold text-amber-800 dark:text-amber-200 hover:bg-amber-500/10 flex items-center gap-2 cursor-pointer"
                      >
                        <Printer size={14} />
                        <span>طباعة نموذج بدون نشاطات</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          downloadNoActivitiesPDF();
                          setIsBlankMenuOpen(false);
                        }}
                        className="w-full text-right px-3 py-2 rounded-lg text-xs font-bold text-amber-800 dark:text-amber-200 hover:bg-amber-500/10 flex items-center gap-2 cursor-pointer"
                      >
                        <FileDown size={14} />
                        <span>تحميل نموذج بدون نشاطات (PDF)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          downloadNoActivitiesWord();
                          setIsBlankMenuOpen(false);
                        }}
                        className="w-full text-right px-3 py-2 rounded-lg text-xs font-bold text-amber-800 dark:text-amber-200 hover:bg-amber-500/10 flex items-center gap-2 cursor-pointer"
                      >
                        <FileText size={14} />
                        <span>تحميل نموذج بدون نشاطات (Word)</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* No Activities Toggle */}
                <button
                  type="button"
                  aria-pressed={noActivities}
                  onClick={() => setNoActivities(!noActivities)}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap cursor-pointer',
                    noActivities
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-surface-container-low text-on-surface/80 hover:text-primary border-outline/15'
                  )}
                >
                  <CalendarOff size={14} />
                  <span>{noActivities ? 'يوم بدون أنشطة (مفعل)' : 'يوم بدون أنشطة'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Contextual No-Activities Editor Panel */}
          {activeTab === 'new' && noActivities && (
            <div className="bg-amber-500/10 border border-amber-500/25 rounded-xl p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-black text-amber-900 dark:text-amber-100 flex items-center gap-1.5">
                  <AlertCircle size={15} className="text-amber-600 dark:text-amber-400" />
                  <span>سبب عدم برمجة نشاطات تطبيقية لهذا اليوم:</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={printNoActivitiesReport}
                    className="bg-primary text-on-primary px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-primary/90 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Printer size={13} />
                    <span>طباعة النموذج الخاص</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNoActivities(false)}
                    className="text-xs font-bold text-amber-900 dark:text-amber-200 hover:underline px-2 py-1 whitespace-nowrap cursor-pointer"
                  >
                    العودة للحصص
                  </button>
                </div>
              </div>

              <input
                type="text"
                aria-label="سبب عدم وجود نشاطات تطبيقية"
                value={noActivitiesReason}
                onChange={(e) => setNoActivitiesReason(e.target.value)}
                placeholder="اكتب سبب عدم وجود نشاطات تطبيقية..."
                className="w-full bg-surface border border-outline/20 rounded-xl px-3.5 py-2 text-xs font-bold text-primary outline-none focus:border-primary"
              />

              <div className="flex flex-wrap gap-1.5 items-center">
                <span className="text-[11px] font-bold text-amber-900/75 dark:text-amber-200/80 ml-1">
                  أسباب جاهزة:
                </span>
                {NO_ACTIVITY_PRESETS.map((preset) => (
                  <button
                    key={preset.shortLabel}
                    type="button"
                    onClick={() => setNoActivitiesReason(preset.text)}
                    className={cn(
                      'text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-colors whitespace-nowrap cursor-pointer',
                      noActivitiesReason === preset.text
                        ? 'bg-amber-600 text-white border-amber-600'
                        : 'bg-surface text-on-surface/80 hover:text-primary border-outline/15'
                    )}
                  >
                    {preset.shortLabel}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Collapsible Header Settings Panel */}
          {activeTab === 'new' && showHeaderSettings && (
            <div className="pt-4 border-t border-outline/10 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-black text-primary flex items-center gap-2">
                  <Building size={15} />
                  <span>تخصيص بيانات الترويسة الإدارية ومكان التحرير</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setShowHeaderSettings(false)}
                  className="text-xs font-bold text-on-surface/65 hover:text-primary cursor-pointer"
                >
                  إغلاق
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div>
                  <label htmlFor="doc-dept-input" className="font-bold text-on-surface/70 block mb-1">
                    المصلحة:
                  </label>
                  <input
                    id="doc-dept-input"
                    type="text"
                    value={docDepartment}
                    onChange={(e) => setDocDepartment(e.target.value)}
                    className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-3 py-2 font-bold text-primary outline-none focus:border-primary"
                    placeholder="مخبر العلوم الفيزيائية و العلوم الطبيعية"
                  />
                </div>

                <div>
                  <label htmlFor="doc-year-input" className="font-bold text-on-surface/70 block mb-1">
                    السنة الدراسية:
                  </label>
                  <input
                    id="doc-year-input"
                    type="text"
                    value={docAcademicYear}
                    onChange={(e) => setDocAcademicYear(e.target.value)}
                    className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-3 py-2 font-bold font-mono text-primary outline-none focus:border-primary text-center"
                    placeholder="2026 / 2027"
                  />
                </div>

                <div>
                  <label htmlFor="doc-location-input" className="font-bold text-on-surface/70 block mb-1">
                    مكان التحرير:
                  </label>
                  <input
                    id="doc-location-input"
                    type="text"
                    value={docLocation}
                    onChange={(e) => setDocLocation(e.target.value)}
                    className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-3 py-2 font-bold text-primary outline-none focus:border-primary"
                    placeholder="عين كرشة"
                  />
                </div>

                <div>
                  <label htmlFor="doc-sender-input" className="font-bold text-on-surface/70 block mb-1">
                    المحرر / الوظيفة:
                  </label>
                  <input
                    id="doc-sender-input"
                    type="text"
                    value={docSender}
                    onChange={(e) => setDocSender(e.target.value)}
                    className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-3 py-2 font-bold text-primary outline-none focus:border-primary"
                    placeholder={resolveActiveLabRank(docSender)}
                  />
                </div>
              </div>

              <div className="px-3 py-2 bg-surface-container-low/70 rounded-xl border border-outline/10 text-[11px] font-bold text-on-surface/70 flex flex-wrap items-center justify-between gap-2">
                <span>
                  صيغة التحرير المعتمدة: حرر بـ {docLocation || 'عين كرشة'} في{' '}
                  <span dir="ltr" className="font-mono tabular-nums text-primary">
                    {nextWorkingReleaseDate}
                  </span>
                </span>
                <span className="text-primary">جاهزة للطباعة والتصدير</span>
              </div>
            </div>
          )}
        </header>

        {/* Zone 3 (Editor Mode): Single-Elevation 4-Column Live Metrics Strip */}
        {activeTab === 'new' && (
          <section
            aria-label="ملخص حصص اليوم"
            className="bg-surface-container-lowest rounded-2xl border border-outline/15 grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-outline/10"
          >
            <div className="p-4 flex flex-col justify-between">
              <span className="text-[11px] font-bold text-on-surface/60">إجمالي الحصص المسجلة</span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-black text-primary font-mono tabular-nums">
                  {stats.totalSessions}
                </span>
                <span className="text-[11px] font-bold text-on-surface/55">
                  {stats.totalSessions > 0 ? 'نشاط مسجل' : 'لا توجد حصص'}
                </span>
              </div>
            </div>

            <div className="p-4 flex flex-col justify-between">
              <span className="text-[11px] font-bold text-on-surface/60">الأساتذة المؤطرون</span>
              <div className="mt-1 flex items-baseline gap-2 min-w-0">
                <span className="text-2xl font-black text-on-surface font-mono tabular-nums shrink-0">
                  {stats.distinctTeachersCount}
                </span>
                <span className="text-[11px] font-medium text-on-surface/60 truncate">
                  {stats.distinctTeachers.length > 0
                    ? stats.distinctTeachers.slice(0, 2).join('، ')
                    : '—'}
                </span>
              </div>
            </div>

            <div className="p-4 flex flex-col justify-between">
              <span className="text-[11px] font-bold text-on-surface/60">الأقسام المستفيدة</span>
              <div className="mt-1 flex items-baseline gap-2 min-w-0">
                <span className="text-2xl font-black text-emerald-700 dark:text-emerald-400 font-mono tabular-nums shrink-0">
                  {stats.distinctClassesCount}
                </span>
                <span className="text-[11px] font-medium text-on-surface/60 truncate">
                  {stats.distinctClasses.length > 0
                    ? stats.distinctClasses.join('، ')
                    : '—'}
                </span>
              </div>
            </div>

            <div className="p-4 flex flex-col justify-between">
              <span className="text-[11px] font-bold text-on-surface/60">توزيع أنماط النشاط</span>
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-black text-primary font-mono tabular-nums">
                <span>عملي: {stats.practicalCount}</span>
                <span className="text-outline/35" aria-hidden="true">·</span>
                <span>محاكاة: {stats.simulationCount}</span>
                <span className="text-outline/35" aria-hidden="true">·</span>
                <span>EXAO: {stats.exaoCount}</span>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* ── Main Content Area ─────────────────────────────────────────────── */}
      {activeTab === 'new' ? (
        <main className="max-w-5xl mx-auto bg-surface rounded-2xl border border-outline/15 shadow-sm p-5 sm:p-8 md:p-12 min-h-[29.7cm] font-report relative overflow-hidden print-container">
          {isLoading && (
            <div
              aria-live="polite"
              className="mb-4 px-3.5 py-2 rounded-xl bg-surface-container-low border border-outline/10 text-xs font-bold text-primary flex items-center gap-2 no-print"
            >
              <Loader2 size={14} className="animate-spin" />
              <span>جاري تحميل بيانات التقرير اليومي...</span>
            </div>
          )}
          {/* Official Algerian Ministry Letterhead */}
          <div className="flex flex-col md:flex-row justify-between items-center md:items-start gap-4 border-b-2 border-primary pb-6 mb-6 text-center md:text-start">
            <div className="text-xs font-bold space-y-1 text-primary md:w-1/3">
              <p className="font-black text-sm">
                {institution?.directorate || 'مديرية التربية لولاية أم البواقي'}
              </p>
              <p className="font-bold text-on-surface/80">
                {institution?.school || 'متوسطة قطاف الطاهر - عين كرشة'}
              </p>
            </div>

            <div className="text-center space-y-1 md:w-1/3">
              <p className="text-lg sm:text-xl font-black text-primary tracking-tight">
                الجمهورية الجزائرية الديمقراطية الشعبية
              </p>
              <p className="text-sm sm:text-base font-bold text-primary/85">
                وزارة التربية الوطنية
              </p>
            </div>

            <div className="text-xs font-bold space-y-1.5 text-primary md:w-1/3 md:text-end">
              <p>
                السنة الدراسية:{' '}
                <span dir="ltr" className="font-mono tabular-nums font-black border-b border-primary/40 px-1.5">
                  {docAcademicYear || '2026 / 2027'}
                </span>
              </p>
              <p>
                المصلحة:{' '}
                <span className="font-black border-b border-primary/40 px-1.5">
                  {docDepartment || 'مخبر العلوم الفيزيائية و العلوم الطبيعية'}
                </span>
              </p>
            </div>
          </div>

          {/* Document Title */}
          <div className="text-center mb-6 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-primary inline-block pb-2 border-b-2 border-primary/35">
              التقرير اليومي للمخبر
            </h2>
            {noActivities && (
              <p className="text-xs font-black text-amber-800 dark:text-amber-300 flex items-center justify-center gap-1.5">
                <AlertCircle size={14} />
                <span>نموذج خاص: يوم بدون أنشطة تطبيقية بالمخبر</span>
              </p>
            )}
          </div>

          {/* Structured 4-Cell Ledger Metadata Bar (Replaces floating boxes) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-primary/25 rounded-xl overflow-hidden divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-primary/20 bg-surface-container-low/30 mb-6 text-xs font-bold text-primary">
            <div className="px-4 py-3 flex items-center justify-between gap-2">
              <span className="text-on-surface/65 shrink-0">رقم التقرير:</span>
              <div className="inline-flex items-center gap-1.5" dir="ltr">
                <input
                  type="text"
                  dir="ltr"
                  aria-label="رقم التقرير"
                  value={reportNumber}
                  onChange={(e) => setReportNumber(e.target.value)}
                  className="bg-transparent outline-none text-center w-12 font-black font-mono tabular-nums text-primary text-sm border-b border-primary/35 focus:border-primary py-0.5"
                  placeholder="01"
                />
                <span className="flex flex-col">
                  <button
                    type="button"
                    aria-label="زيادة رقم التقرير"
                    onClick={() => {
                      const num = parseInt(reportNumber || '0', 10);
                      setReportNumber((num + 1).toString().padStart(2, '0'));
                    }}
                    className="p-0.5 hover:bg-primary/10 text-primary rounded transition-colors cursor-pointer"
                    title="زيادة رقم التقرير (+1)"
                  >
                    <ChevronUp size={12} />
                  </button>
                  <button
                    type="button"
                    aria-label="إنقاص رقم التقرير"
                    onClick={() => {
                      const num = parseInt(reportNumber || '1', 10);
                      if (num > 1) {
                        setReportNumber((num - 1).toString().padStart(2, '0'));
                      }
                    }}
                    className="p-0.5 hover:bg-primary/10 text-primary rounded transition-colors cursor-pointer"
                    title="إنقاص رقم التقرير (-1)"
                  >
                    <ChevronDown size={12} />
                  </button>
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    const next = await generateNextReportNumber();
                    setReportNumber(next);
                  }}
                  className="px-2 py-1 text-[11px] font-bold bg-primary/10 hover:bg-primary/20 text-primary rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
                  title="حساب الرقم التسلسلي التالي تلقائياً"
                >
                  <RefreshCw size={11} />
                  <span>تلقائي</span>
                </button>
              </div>
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-2">
              <span className="text-on-surface/65 shrink-0">التاريخ:</span>
              <input
                aria-label="تاريخ الوثيقة"
                className="bg-transparent outline-none text-center font-black font-mono tabular-nums border-b border-primary/25 focus:border-primary text-sm text-primary"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-2">
              <span className="text-on-surface/65 shrink-0">الموافق ليوم:</span>
              <span className="font-black text-primary text-sm">{getDayName(date)}</span>
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-2">
              <span className="text-on-surface/65 shrink-0">
                {noActivities ? 'الوضعية:' : 'الحصص المسجلة:'}
              </span>
              <span className="font-black text-primary font-mono tabular-nums text-sm">
                {noActivities ? 'بدون أنشطة تطبيقية' : `${rows.length} حصة`}
              </span>
            </div>
          </div>

          {/* Special Empty Template when No Practical Activities */}
          {noActivities ? (
            <div className="space-y-5">
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-6 text-center space-y-3">
                <p className="text-xs font-black text-amber-800 dark:text-amber-300 flex items-center justify-center gap-1.5">
                  <AlertCircle size={15} />
                  <span>نموذج رسمي خاص: يوم بدون أنشطة تطبيقية بالمخبر</span>
                </p>
                <h3 className="text-lg sm:text-xl font-black text-primary">
                  لم تُسجّل أيّ حصص أو أعمال تطبيقية بالمخبر خلال هذا اليوم
                </h3>
                <div className="bg-surface/90 border border-outline/15 rounded-xl p-4 max-w-2xl mx-auto space-y-1">
                  <p className="text-[11px] font-bold text-on-surface/60">
                    طبيعة المهام والأنشطة المنجزة في المخبر:
                  </p>
                  <p className="text-sm font-black text-primary leading-relaxed">
                    {noActivitiesReason ||
                      'أعمال الصيانة الدورية وتنظيم وتصنيف عتاد المخبر وتحضير المحاليل والتجارب'}
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={printNoActivitiesReport}
                    className="bg-primary text-on-primary px-4 py-2 rounded-xl inline-flex items-center gap-2 text-xs font-bold hover:bg-primary/90 transition-colors cursor-pointer"
                  >
                    <Printer size={15} />
                    <span>طباعة النموذج الخاص</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNoActivities(false)}
                    className="bg-surface text-on-surface/80 hover:text-primary border border-outline/20 px-4 py-2 rounded-xl inline-flex items-center gap-2 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <RotateCcw size={15} />
                    <span>العودة لتسجيل الحصص</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-primary/25">
                <table className="w-full border-collapse text-center">
                  <thead className="bg-primary/5">
                    <tr className="text-primary text-xs font-black">
                      <th className="border border-primary/25 p-2.5 w-12">#</th>
                      <th className="border border-primary/25 p-2.5 w-48">الأستاذ(ة) والمادة</th>
                      <th className="border border-primary/25 p-2.5 w-32">التوقيت</th>
                      <th className="border border-primary/25 p-2.5 w-28">القسم</th>
                      <th className="border border-primary/25 p-2.5">النشاط التطبيقي</th>
                      <th className="border border-primary/25 p-2.5 w-56">الأدوات والمواد المستعملة</th>
                      <th className="border border-primary/25 p-2.5 w-36">ملاحظات</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs font-bold text-on-surface/65">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <tr key={num} className="h-10 hover:bg-primary/5 transition-colors">
                        <td className="border border-primary/20 p-2 font-mono tabular-nums text-primary/70">
                          {num}
                        </td>
                        <td className="border border-primary/20 p-2 text-on-surface/35">---</td>
                        <td className="border border-primary/20 p-2 text-on-surface/35">---</td>
                        <td className="border border-primary/20 p-2 text-on-surface/35">---</td>
                        <td className="border border-primary/20 p-2 text-primary/75">
                          لا توجد حصة تطبيقية مبرمجة
                        </td>
                        <td className="border border-primary/20 p-2 text-on-surface/35">---</td>
                        <td className="border border-primary/20 p-2 text-on-surface/35">---</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* Main Interactive Sessions Ledger Table */
            <>
              <div className="mb-3 px-3.5 py-2.5 bg-surface-container-low/60 border border-outline/15 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-primary flex items-center gap-2">
                  <PenTool size={14} className="shrink-0" />
                  <span>
                    يمكنك الكتابة الحرة مباشرة في جميع الخانات أو الاختيار من القوائم والنوافذ المساعدة.
                  </span>
                </span>
                <span className="text-[11px] font-bold text-on-surface/55">
                  اسحب أفقياً على الشاشات الصغيرة عند الحاجة
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-primary/30">
                <table className="w-full border-collapse min-w-[920px]">
                  <thead className="bg-primary/5">
                    <tr className="text-primary text-xs font-black">
                      <th className="border-b border-e border-primary/25 p-2.5 w-12 text-center">ترتيب</th>
                      <th className="border-b border-e border-primary/25 p-2.5 w-10 text-center">#</th>
                      <th className="border-b border-e border-primary/25 p-2.5 w-48 text-center">
                        الأستاذ(ة) والمادة
                      </th>
                      <th className="border-b border-e border-primary/25 p-2.5 w-32 text-center">
                        التوقيت
                      </th>
                      <th className="border-b border-e border-primary/25 p-2.5 w-36 text-center">
                        القسم
                      </th>
                      <th className="border-b border-e border-primary/25 p-2.5 text-center">
                        النشاط التطبيقي
                      </th>
                      <th className="border-b border-e border-primary/25 p-2.5 w-60 text-center">
                        الأدوات والمواد المستعملة
                      </th>
                      <th className="border-b border-e border-primary/25 p-2.5 w-32 text-center">
                        ملاحظات
                      </th>
                      <th className="border-b border-primary/25 p-2.5 w-20 text-center">إجراء</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-primary/20">
                    {rows.map((row, index) => (
                      <tr key={row.id} className="hover:bg-primary/[0.03] transition-colors group">
                        {/* Ordering */}
                        <td className="border-e border-primary/20 p-1 text-center align-middle">
                          <div className="flex flex-col items-center">
                            <button
                              type="button"
                              aria-label={`تحريك السطر ${index + 1} للأعلى`}
                              onClick={() => moveRow(row.id, 'up')}
                              disabled={index === 0}
                              className="p-1 text-primary/45 hover:text-primary disabled:opacity-15 transition-colors cursor-pointer"
                              title="تحريك للأعلى"
                            >
                              <ChevronUp size={15} />
                            </button>
                            <button
                              type="button"
                              aria-label={`تحريك السطر ${index + 1} للأسفل`}
                              onClick={() => moveRow(row.id, 'down')}
                              disabled={index === rows.length - 1}
                              className="p-1 text-primary/45 hover:text-primary disabled:opacity-15 transition-colors cursor-pointer"
                              title="تحريك للأسفل"
                            >
                              <ChevronDown size={15} />
                            </button>
                          </div>
                        </td>

                        {/* Row Index */}
                        <td className="border-e border-primary/20 p-2 text-center text-xs font-black font-mono tabular-nums text-primary/75">
                          {index + 1}
                        </td>

                        {/* Teacher & Subject */}
                        <td className="border-e border-primary/20 p-2">
                          <div className="flex flex-col gap-1.5">
                            <input
                              type="text"
                              list="teachers-datalist"
                              aria-label={`اسم الأستاذ للسطر ${index + 1}`}
                              className="w-full border border-transparent focus:border-primary/35 bg-surface-container-low/40 focus:bg-surface-container-low text-center text-xs font-black outline-none rounded-lg py-1.5 px-2 transition-colors placeholder:text-on-surface/35 text-primary"
                              placeholder="اختر أو اكتب الأستاذ..."
                              value={row.teacher}
                              onChange={(e) => {
                                const val = e.target.value;
                                const matchedTeacher = teachers.find(
                                  (t) => t.name.trim() === val.trim()
                                );
                                setRows(
                                  rows.map((r) =>
                                    r.id === row.id
                                      ? {
                                          ...r,
                                          teacher: val,
                                          teacherSubject:
                                            matchedTeacher?.subject || r.teacherSubject,
                                        }
                                      : r
                                  )
                                );
                              }}
                            />
                            <input
                              type="text"
                              list="subjects-datalist"
                              aria-label={`مادة التدريس للسطر ${index + 1}`}
                              className="w-full text-center text-[11px] font-bold text-primary/85 bg-primary/5 hover:bg-primary/10 focus:bg-primary/10 px-2 py-1 rounded-md border border-primary/15 outline-none placeholder:text-primary/40 transition-colors"
                              placeholder="المادة..."
                              value={row.teacherSubject || ''}
                              onChange={(e) =>
                                updateRow(row.id, 'teacherSubject', e.target.value)
                              }
                            />
                          </div>
                        </td>

                        {/* Time Slot */}
                        <td className="border-e border-primary/20 p-2">
                          <input
                            aria-label={`التوقيت للسطر ${index + 1}`}
                            className="w-full border border-transparent focus:border-primary/35 bg-transparent focus:bg-surface-container-low text-center text-xs font-bold font-mono tabular-nums outline-none rounded-lg py-1.5 px-1 transition-colors text-primary placeholder:text-on-surface/35"
                            type="text"
                            list="time-slots"
                            value={row.time}
                            placeholder="08:00 - 09:00"
                            onChange={(e) => updateRow(row.id, 'time', e.target.value)}
                          />
                        </td>

                        {/* Class */}
                        <td className="border-e border-primary/20 p-2">
                          <div className="flex items-center gap-1 bg-surface-container-low/40 focus-within:bg-surface-container-low rounded-lg p-0.5 border border-transparent focus-within:border-primary/35 transition-colors">
                            <input
                              aria-label={`القسم للسطر ${index + 1}`}
                              className="flex-1 min-w-0 border-none bg-transparent text-center text-xs font-bold outline-none py-1 px-1 text-primary placeholder:text-on-surface/35"
                              type="text"
                              list="classes-datalist"
                              placeholder="القسم..."
                              value={row.class}
                              onChange={(e) => updateRow(row.id, 'class', e.target.value)}
                            />
                            <button
                              type="button"
                              aria-label={`اختيار القسم من الخريطة للسطر ${index + 1}`}
                              onClick={() => setPickerState({ isOpen: true, rowId: row.id })}
                              className="p-1.5 text-primary/60 hover:text-primary hover:bg-primary/10 rounded-md transition-colors shrink-0 cursor-pointer"
                              title="اختيار من الخريطة التربوية"
                            >
                              <Users size={14} />
                            </button>
                          </div>
                        </td>

                        {/* Activity Type + Title + Bank Launcher */}
                        <td className="border-e border-primary/20 p-2">
                          <div className="flex flex-col gap-1.5">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                list="activity-types-datalist"
                                aria-label={`نوع النشاط للسطر ${index + 1}`}
                                className="w-24 shrink-0 border border-primary/15 bg-surface-container-low/60 focus:bg-surface-container-low text-[11px] font-bold outline-none rounded-lg py-1 px-1.5 text-center text-primary transition-colors placeholder:text-on-surface/35"
                                value={row.activityType}
                                placeholder="النوع"
                                onChange={(e) =>
                                  updateRow(row.id, 'activityType', e.target.value)
                                }
                              />
                              <input
                                type="text"
                                aria-label={`عنوان التجربة للسطر ${index + 1}`}
                                className="flex-1 min-w-0 border border-transparent focus:border-primary/35 bg-transparent focus:bg-surface-container-low text-start text-xs font-bold outline-none rounded-lg py-1 px-2 transition-colors placeholder:text-on-surface/35 text-primary"
                                placeholder="عنوان التجربة أو النشاط..."
                                value={row.activityTitle}
                                onChange={(e) =>
                                  updateRow(row.id, 'activityTitle', e.target.value)
                                }
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setPresetTargetRowId(row.id);
                                setIsPresetModalOpen(true);
                              }}
                              className="self-start text-[11px] font-bold text-primary/70 hover:text-primary inline-flex items-center gap-1 hover:underline transition-colors cursor-pointer"
                            >
                              <FlaskConical size={11} />
                              <span>اختيار من بنك التجارب</span>
                            </button>
                          </div>
                        </td>

                        {/* Equipment & Materials */}
                        <td className="border-e border-primary/20 p-2">
                          <div className="flex flex-col gap-1">
                            <textarea
                              rows={2}
                              aria-label={`الأدوات والمواد للسطر ${index + 1}`}
                              className="w-full bg-surface-container-low/40 focus:bg-surface-container-low rounded-lg p-1.5 text-start text-xs font-bold border border-transparent focus:border-primary/35 outline-none transition-colors resize-none leading-relaxed text-primary placeholder:text-on-surface/35 placeholder:font-normal"
                              placeholder="اكتب الأدوات والمواد أو اخترها..."
                              value={row.equipment || ''}
                              onChange={(e) => updateRow(row.id, 'equipment', e.target.value)}
                            />
                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setResourcePickerState({ isOpen: true, rowId: row.id })
                                }
                                className="text-[11px] font-bold text-primary/75 hover:text-primary hover:bg-primary/10 px-1.5 py-0.5 rounded-md inline-flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <Boxes size={11} />
                                <span>من المخزن</span>
                              </button>
                              {row.equipment && (
                                <span className="text-[10px] text-on-surface/55 font-mono tabular-nums font-bold">
                                  {row.equipment.split(/[،,]/).filter(Boolean).length} عنصر
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Notes */}
                        <td className="border-e border-primary/20 p-2">
                          <input
                            aria-label={`ملاحظات السطر ${index + 1}`}
                            className="w-full border border-transparent focus:border-primary/35 bg-transparent focus:bg-surface-container-low text-center text-xs font-bold outline-none rounded-lg py-1.5 px-1 transition-colors text-primary placeholder:text-on-surface/35"
                            type="text"
                            placeholder="ملاحظات..."
                            value={row.notes}
                            onChange={(e) => updateRow(row.id, 'notes', e.target.value)}
                          />
                        </td>

                        {/* Row Actions */}
                        <td className="p-2 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              aria-label={`تكرار السطر ${index + 1}`}
                              onClick={() => duplicateRow(row.id)}
                              className="p-1.5 text-on-surface/55 hover:text-primary hover:bg-surface-container-low rounded-lg transition-colors cursor-pointer"
                              title="تكرار هذا السطر"
                            >
                              <Copy size={14} />
                            </button>
                            <button
                              type="button"
                              aria-label={`حذف السطر ${index + 1}`}
                              onClick={() => removeRow(row.id)}
                              className="p-1.5 text-error/55 hover:text-error hover:bg-error/10 rounded-lg transition-colors cursor-pointer"
                              title="حذف هذا السطر"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Datalists */}
                <datalist id="teachers-datalist">
                  {teachers
                    .filter((t) => {
                      const isTeacher =
                        t.subject && t.subject !== 'غير محدد' && t.subject.trim() !== '';
                      const isNotStaff =
                        !t.rank ||
                        (!t.rank.includes('مخبري') && !t.rank.includes('عامل'));
                      return isTeacher && isNotStaff;
                    })
                    .map((t) => (
                      <option key={t.id} value={t.name}>
                        {t.subject ? `${t.name} (${t.subject})` : t.name}
                      </option>
                    ))}
                </datalist>

                <datalist id="subjects-datalist">
                  {COMMON_SUBJECTS.map((subj) => (
                    <option key={subj} value={subj} />
                  ))}
                </datalist>

                <datalist id="classes-datalist">
                  {allClasses.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>

                <datalist id="time-slots">
                  {timeSlots.map((slot) => (
                    <option key={slot} value={slot} />
                  ))}
                </datalist>

                <datalist id="activity-types-datalist">
                  <option value="عملي">عملي (تجارب مخبرية)</option>
                  <option value="محاكاة">محاكاة حاسوبية</option>
                  <option value="EXAO">EXAO (تجريب مدعم بالحاسوب)</option>
                  <option value="افتراضي">افتراضي (Virtual Lab)</option>
                  <option value="عرض تجريبي">عرض تجريبي</option>
                  <option value="ورشة علمية">ورشة علمية تطبيقية</option>
                  <option value="تقويم تجريبي">تقويم تجريبي / فرض مخبري</option>
                  <option value="مشروع تطبيقي">مشروع تطبيقي بيداغوجي</option>
                  <option value="فحص مجهري">فحص مجهري وملاحظة</option>
                </datalist>
              </div>

              {/* Table Bottom Actions */}
              <div className="mt-4 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={addRow}
                    className="inline-flex items-center justify-center gap-1.5 text-primary font-bold text-xs hover:bg-primary/5 px-4 py-2.5 rounded-xl transition-colors border border-dashed border-primary/35 hover:border-primary/60 whitespace-nowrap cursor-pointer"
                  >
                    <Plus size={15} />
                    <span>إضافة سطر جديد</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPresetTargetRowId(null);
                      setIsPresetModalOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 text-primary font-bold text-xs bg-primary/10 hover:bg-primary/15 px-4 py-2.5 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <FlaskConical size={15} />
                    <span>إدراج من بنك التجارب</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowClearConfirm(true)}
                  className="text-xs font-bold text-on-surface/60 hover:text-error hover:underline inline-flex items-center justify-center gap-1.5 px-3 py-2 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw size={14} />
                  <span>إعادة ضبط الجدول</span>
                </button>
              </div>
            </>
          )}

          {/* Responsive 3-Column Observations & Visas Ledger Grid */}
          <section aria-label="الملاحظات والتوجيهات" className="mt-8 border border-primary/25 rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-primary/25">
            {/* Lab Officer Notes */}
            <div className="flex flex-col">
              <div className="bg-primary/5 border-b border-primary/20 px-3.5 py-2.5 text-xs font-black text-primary">
                ملاحظات {activeLabOfficerTitle}
              </div>
              <div className="p-3 space-y-2 flex-1 flex flex-col">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-on-surface/55 flex items-center gap-1">
                    <MessageSquare size={11} />
                    <span>عبارات مقترحة:</span>
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {LAB_OBSERVATION_PRESETS.labNotes.slice(0, 3).map((preset, idx) => (
                      <button
                        type="button"
                        key={idx}
                        onClick={() => appendLabNote(preset)}
                        className="text-[11px] bg-primary/5 hover:bg-primary/15 text-primary font-bold px-2 py-0.5 rounded-md transition-colors text-right line-clamp-1 max-w-full cursor-pointer"
                        title={preset}
                      >
                        + {preset.substring(0, 32)}...
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  aria-label={`ملاحظات ${activeLabOfficerTitle}`}
                  className="w-full flex-1 bg-transparent p-2 text-xs font-bold outline-none focus:bg-primary/[0.03] rounded-lg transition-colors min-h-[120px] resize-none leading-relaxed text-on-surface"
                  placeholder={`اكتب ملاحظات ${resolveActiveLabRank(docSender)} هنا...`}
                  value={labNotes}
                  onChange={(e) => setLabNotes(e.target.value)}
                />
              </div>
            </div>

            {/* Supervisor (الناظر) Notes */}
            <div className="flex flex-col">
              <div className="bg-primary/5 border-b border-primary/20 px-3.5 py-2.5 text-xs font-black text-primary">
                ملاحظات الناظر
              </div>
              <div className="p-3 space-y-2 flex-1 flex flex-col">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-on-surface/55 flex items-center gap-1">
                    <MessageSquare size={11} />
                    <span>عبارات التأشيرة:</span>
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {LAB_OBSERVATION_PRESETS.supervisorNotes.slice(0, 2).map((preset, idx) => (
                      <button
                        type="button"
                        key={idx}
                        onClick={() => appendSupervisorNote(preset)}
                        className="text-[11px] bg-primary/5 hover:bg-primary/15 text-primary font-bold px-2 py-0.5 rounded-md transition-colors text-right line-clamp-1 max-w-full cursor-pointer"
                        title={preset}
                      >
                        + {preset.substring(0, 32)}...
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  aria-label="ملاحظات الناظر"
                  className="w-full flex-1 bg-transparent p-2 text-xs font-bold outline-none focus:bg-primary/[0.03] rounded-lg transition-colors min-h-[120px] resize-none leading-relaxed text-on-surface"
                  placeholder="ملاحظات وتوجيهات الناظر..."
                  value={supervisorNotes}
                  onChange={(e) => setSupervisorNotes(e.target.value)}
                />
              </div>
            </div>

            {/* Director (المدير) Notes */}
            <div className="flex flex-col">
              <div className="bg-primary/5 border-b border-primary/20 px-3.5 py-2.5 text-xs font-black text-primary">
                ملاحظات السيد المدير
              </div>
              <div className="p-3 space-y-2 flex-1 flex flex-col">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-on-surface/55 flex items-center gap-1">
                    <MessageSquare size={11} />
                    <span>عبارات المصادقة:</span>
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {LAB_OBSERVATION_PRESETS.directorNotes.slice(0, 2).map((preset, idx) => (
                      <button
                        type="button"
                        key={idx}
                        onClick={() => appendDirectorNote(preset)}
                        className="text-[11px] bg-primary/5 hover:bg-primary/15 text-primary font-bold px-2 py-0.5 rounded-md transition-colors text-right line-clamp-1 max-w-full cursor-pointer"
                        title={preset}
                      >
                        + {preset.substring(0, 32)}...
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  aria-label="ملاحظات السيد المدير"
                  className="w-full flex-1 bg-transparent p-2 text-xs font-bold outline-none focus:bg-primary/[0.03] rounded-lg transition-colors min-h-[120px] resize-none leading-relaxed text-on-surface"
                  placeholder="ملاحظات السيد المدير..."
                  value={directorNotes}
                  onChange={(e) => setDirectorNotes(e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* Release Date Strip */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm font-bold text-primary mt-8 pt-4 border-t border-outline/15">
            <div className="flex items-center gap-2">
              <MapPin size={16} className="text-primary/65 shrink-0" />
              <span>
                حرر بـ : <strong>{docLocation || 'عين كرشة'}</strong> في :{' '}
                <strong dir="ltr" className="inline-block font-mono tabular-nums">
                  {nextWorkingReleaseDate}
                </strong>
              </span>
            </div>
            <span className="text-xs font-bold text-on-surface/65">
              الموافق ليوم: {getDayName(nextWorkingReleaseDate)}
            </span>
          </div>

          {/* Official Signatures Block */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-8 text-center">
            {/* Signer 1: Lab Officer */}
            <div className="space-y-3">
              <p className="text-sm font-black text-primary underline underline-offset-8">
                {activeLabOfficerTitle}
              </p>
              <button
                type="button"
                aria-label="إدراج التوقيع الرقمي"
                onClick={() => setIsSignatureModalOpen(true)}
                className="w-full h-24 border border-dashed border-primary/30 rounded-2xl flex items-center justify-center bg-surface-container-low/30 cursor-pointer hover:bg-primary/5 hover:border-primary/50 transition-colors overflow-hidden"
              >
                {signature ? (
                  <img
                    src={signature}
                    alt="التوقيع الرقمي للمخبر"
                    referrerPolicy="no-referrer"
                    className="h-full object-contain"
                  />
                ) : (
                  <span className="flex flex-col items-center gap-1 text-primary/45">
                    <PenTool size={18} />
                    <span className="text-[11px] font-bold">إدراج التوقيع الرقمي</span>
                  </span>
                )}
              </button>
            </div>

            {/* Signer 2: Middle Authority */}
            {docSigners.length > 2 && (
              <div className="space-y-3">
                <p className="text-sm font-black text-primary underline underline-offset-8">
                  الناظر
                </p>
                <div className="h-24 border border-dashed border-primary/20 rounded-2xl flex items-center justify-center bg-surface-container-low/15">
                  <span className="text-on-surface/35 text-xs font-bold">(الختم والإمضاء)</span>
                </div>
              </div>
            )}

            {/* Signer 3: Principal */}
            <div className="space-y-3">
              <p className="text-sm font-black text-primary underline underline-offset-8">
                {docSigners[docSigners.length - 1] || 'مدير المؤسسة'}
              </p>
              <div className="h-24 border border-dashed border-primary/20 rounded-2xl flex items-center justify-center bg-surface-container-low/15">
                <span className="text-on-surface/35 text-xs font-bold">(الختم والإمضاء)</span>
              </div>
            </div>
          </div>

          <footer className="mt-10 pt-4 border-t border-outline/10 text-center">
            <p className="text-[11px] font-bold text-on-surface/45">
              المنصة الرقمية لإدارة مخابر العلوم · الجمهورية الجزائرية الديمقراطية الشعبية
            </p>
          </footer>
        </main>
      ) : (
        /* ── Daily Report History / Archive Tab ───────────────────────────── */
        <main className="max-w-6xl mx-auto space-y-6">
          {/* Search & Filters */}
          <div className="bg-surface-container-lowest p-4 rounded-2xl border border-outline/15 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-6 relative">
              <label htmlFor="daily-history-search" className="sr-only">
                البحث في سجل التقارير اليومية
              </label>
              <Search
                size={16}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-on-surface/40"
              />
              <input
                id="daily-history-search"
                type="text"
                placeholder="ابحث بالتاريخ، رقم المحضر، الأستاذ، القسم، أو النشاط..."
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                className="w-full bg-surface-container-low border border-outline/15 rounded-xl pr-10 pl-9 py-2.5 text-xs font-bold outline-none focus:border-primary transition-colors text-on-surface"
              />
              {historySearch && (
                <button
                  type="button"
                  aria-label="مسح البحث"
                  onClick={() => setHistorySearch('')}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface/50 hover:text-primary cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="md:col-span-3 flex items-center gap-2">
              <label
                htmlFor="daily-history-month"
                className="text-xs font-bold text-on-surface/65 flex items-center gap-1 shrink-0"
              >
                <Filter size={14} />
                <span>الشهر:</span>
              </label>
              <select
                id="daily-history-month"
                value={historyMonthFilter}
                onChange={(e) => setHistoryMonthFilter(e.target.value)}
                className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-3 py-2.5 text-xs font-bold text-on-surface outline-none focus:border-primary"
              >
                <option value="all">كل الأشهر ({history.length})</option>
                {availableMonths.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label htmlFor="daily-history-status" className="sr-only">
                حالة التأشيرة
              </label>
              <select
                id="daily-history-status"
                value={historyStatusFilter}
                onChange={(e) =>
                  setHistoryStatusFilter(
                    e.target.value as 'all' | 'signed' | 'pending' | 'no_activities'
                  )
                }
                className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-3 py-2.5 text-xs font-bold text-on-surface outline-none focus:border-primary"
              >
                <option value="all">جميع الحالات</option>
                <option value="signed">مؤشر ومعتمد</option>
                <option value="pending">قيد المراجعة</option>
                <option value="no_activities">أيام بدون أنشطة</option>
              </select>
            </div>
          </div>

          {/* Archive Results */}
          {isLoadingHistory ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-56 rounded-2xl bg-surface-container-lowest border border-outline/10 p-5 animate-pulse flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="h-4 w-28 bg-surface-container-low rounded" />
                    <div className="h-6 w-2/3 bg-surface-container-low rounded" />
                  </div>
                  <div className="h-16 bg-surface-container-low rounded-xl" />
                  <div className="h-8 bg-surface-container-low rounded-xl" />
                </div>
              ))}
            </div>
          ) : filteredHistory.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-2xl p-12 text-center border border-dashed border-outline/20 space-y-4">
              <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto">
                <FileText size={28} />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h2 className="text-lg font-black text-primary">
                  {history.length === 0
                    ? 'لا توجد تقارير يومية مؤرشفة بعد'
                    : 'لا توجد نتائج تطابق التصفية'}
                </h2>
                <p className="text-xs font-bold text-on-surface/65">
                  {history.length === 0
                    ? 'قم بتحرير أول تقرير يومي وحفظه ليظهر هنا تلقائياً في السجل الرقمي الرسمي.'
                    : 'جرّب تغيير كلمات البحث أو اختيار شهر وحالة أخرى.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (history.length === 0) {
                    setActiveTab('new');
                  } else {
                    setHistorySearch('');
                    setHistoryMonthFilter('all');
                    setHistoryStatusFilter('all');
                  }
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 transition-colors cursor-pointer"
              >
                <Plus size={15} />
                <span>
                  {history.length === 0 ? 'تحرير أول تقرير يومي' : 'إعادة ضبط الفلاتر'}
                </span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredHistory.map((report) => {
                const validRows = Array.isArray(report.rows)
                  ? report.rows.filter(
                      (r) => r.teacher || r.class || r.activityTitle
                    )
                  : [];
                const teachersInReport = Array.from(
                  new Set(validRows.map((r) => r.teacher).filter(Boolean))
                );
                const classesInReport = Array.from(
                  new Set(validRows.map((r) => r.class).filter(Boolean))
                );
                const signed = isDailyReportSigned(report);

                return (
                  <article
                    key={report.id}
                    className="bg-surface-container-lowest rounded-2xl p-5 border border-outline/15 hover:border-primary/35 transition-colors flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                        <span className="font-mono tabular-nums text-primary">
                          {report.reportNumber
                            ? `محضر رقم ${report.reportNumber}`
                            : 'تقرير يومي'}
                          {' · '}
                          {report.dayName || getDayName(report.date)}
                        </span>
                        <span
                          className={cn(
                            'inline-flex items-center gap-1',
                            signed
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-amber-700 dark:text-amber-400'
                          )}
                        >
                          {signed ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                          <span>{signed ? 'مؤشر' : 'قيد المراجعة'}</span>
                        </span>
                      </div>

                      <div>
                        <h3 className="text-base font-black text-primary font-mono tabular-nums flex items-center gap-2">
                          <Calendar size={15} />
                          <span dir="ltr">{report.date}</span>
                        </h3>
                        <p className="text-xs text-on-surface/65 mt-1">
                          {report.noActivities
                            ? 'يوم بدون أنشطة تطبيقية'
                            : `${validRows.length} حصة مخبرية مسجلة`}
                        </p>
                      </div>

                      {report.noActivities ? (
                        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                          <CalendarOff size={14} className="shrink-0 mt-0.5" />
                          <span className="line-clamp-2">
                            {report.noActivitiesReason ||
                              'لا توجد أنشطة تطبيقية مبرمجة لهذا اليوم.'}
                          </span>
                        </div>
                      ) : (
                        <div className="space-y-1 text-xs text-on-surface/75 pt-2 border-t border-outline/10">
                          <p className="truncate">
                            <span className="font-bold text-on-surface/55">الأساتذة: </span>
                            {teachersInReport.length > 0
                              ? teachersInReport.join('، ')
                              : '—'}
                          </p>
                          <p className="truncate">
                            <span className="font-bold text-on-surface/55">الأقسام: </span>
                            {classesInReport.length > 0
                              ? classesInReport.join('، ')
                              : '—'}
                          </p>
                        </div>
                      )}

                      {report.labNotes && (
                        <p className="text-xs text-on-surface/65 line-clamp-2">
                          {report.labNotes}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-outline/10 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`معاينة PDF لتقرير ${report.date}`}
                          onClick={() => handlePreviewHistoryReport(report)}
                          className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer"
                          title="معاينة PDF"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          aria-label={`طباعة تقرير ${report.date}`}
                          onClick={() => printHistoryReport(report)}
                          className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer"
                          title="طباعة فورية"
                        >
                          <Printer size={15} />
                        </button>
                        <button
                          type="button"
                          aria-label={`تصدير Word لتقرير ${report.date}`}
                          onClick={() => handleExportHistoryWord(report)}
                          className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer"
                          title="تصدير Word"
                        >
                          <FileText size={15} />
                        </button>
                        <button
                          type="button"
                          aria-label={`حذف تقرير ${report.date}`}
                          onClick={() => setDeleteTargetReportId(report.id)}
                          className="p-2 text-error/65 hover:text-error hover:bg-error/10 rounded-lg transition-colors cursor-pointer"
                          title="حذف من الأرشيف"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => loadReport(report)}
                        className="py-1.5 px-3.5 bg-primary text-on-primary rounded-lg text-xs font-bold hover:bg-primary/90 transition-colors inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                      >
                        <span>فتح وتعديل</span>
                        <ChevronLeft size={14} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>
      )}

      {/* Signature Modal */}
      <AnimatePresence>
        {isSignatureModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="signature-modal-title"
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 no-print"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setIsSignatureModalOpen(false)}
              className="absolute inset-0 bg-black/55 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              className="relative bg-surface w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl border border-outline/15"
            >
              <div className="p-5 flex justify-between items-center border-b border-outline/10">
                <h3
                  id="signature-modal-title"
                  className="text-lg font-black text-primary flex items-center gap-2"
                >
                  <PenTool size={18} />
                  <span>اعتماد التوقيع الرقمي للمخبر</span>
                </h3>
                <button
                  type="button"
                  aria-label="إغلاق نافذة التوقيع"
                  onClick={() => setIsSignatureModalOpen(false)}
                  className="p-1.5 hover:bg-surface-container-low rounded-lg cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <p className="text-xs font-bold text-on-surface/70">
                  ارسم توقيعك في المساحة أدناه لاعتماده تلقائياً على التقارير اليومية واستخراجها موقعة:
                </p>
                <div className="bg-surface-container-low rounded-xl border border-outline/20 overflow-hidden touch-none">
                  <canvas
                    ref={signatureCanvasRef}
                    width={450}
                    height={200}
                    onMouseDown={startDrawing}
                    onMouseUp={stopDrawing}
                    onMouseMove={draw}
                    onMouseOut={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchEnd={stopDrawing}
                    onTouchMove={draw}
                    className="w-full cursor-crosshair bg-white"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={clearSignature}
                    className="flex-1 py-2.5 rounded-xl border border-outline/20 font-bold text-on-surface/75 hover:bg-surface-container-low transition-colors text-xs cursor-pointer"
                  >
                    مسح
                  </button>
                  <button
                    type="button"
                    onClick={saveSignature}
                    className="flex-[2] py-2.5 rounded-xl bg-primary text-on-primary font-bold hover:bg-primary/90 transition-colors text-xs cursor-pointer"
                  >
                    اعتماد التوقيع
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
