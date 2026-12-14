import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSchool } from '../context/SchoolContext';
import { useUserRole } from '../context/UserRoleContext';
import { usePrintSettings } from '../context/PrintSettingsContext';
import { usePdfPreview } from '../context/PdfPreviewContext';
import { useFeedback } from '../context/FeedbackContext';
import { useRegisterPageActions } from '../context/PageActionsContext';
import { PageActionsSlot } from '../components/layout/PageActionsSlot';
import { PDFService } from '../services/pdfService';
import {
  onSnapshot,
  query,
  orderBy,
  addDoc,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import {
  auth,
  handleFirestoreError,
  OperationType,
  getUserCollection,
} from '../firebase';
import {
  Archive as ArchiveIcon,
  Search,
  FileText,
  Calendar,
  Eye,
  Printer,
  Trash2,
  Plus,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  ChevronRight,
  ChevronLeft,
  BarChart3,
  X,
  AlertCircle,
  Loader2,
  CalendarOff,
  PenTool,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { Helmet } from 'react-helmet-async';
import { cn, formatSchoolWithCommune, getNextWorkingDay, normalizeLabSignersList, resolveActiveLabRank } from '../lib/utils';
import { ROUTES } from '../config/routes';
import { SavedReport } from '../types/reports';
import {
  PeriodicReportRecord,
  PeriodicReportType,
  buildDailyReportArchiveHtml,
  buildPeriodicReportHtml,
  buildPeriodicReportTitle,
  computeSubjectBreakdownFromLogs,
  extractTimestampSeconds,
  filterDailyArchiveReports,
  filterPeriodicReports,
  formatReportDateLabel,
  getPeriodicTypeLabel,
  inferPeriodicType,
  isDailyReportSigned,
  normalizeDailyReportRows,
  summarizeDailyReports,
  summarizePeriodicReports,
} from '../utils/reportsArchiveUtils';

const ITEMS_PER_PAGE = 12;

const ARABIC_MONTH_OPTIONS = [
  { value: 1, label: 'جانفي' },
  { value: 2, label: 'فيفري' },
  { value: 3, label: 'مارس' },
  { value: 4, label: 'أفريل' },
  { value: 5, label: 'ماي' },
  { value: 6, label: 'جوان' },
  { value: 7, label: 'جويلية' },
  { value: 8, label: 'أوت' },
  { value: 9, label: 'سبتمبر' },
  { value: 10, label: 'أكتوبر' },
  { value: 11, label: 'نوفمبر' },
  { value: 12, label: 'ديسمبر' },
];

export default function ArchivePage() {
  const { schoolId, schoolName, commune, directorate, academicYear, jobTitle } = useSchool();
  const { userProfile } = useUserRole();
  const { openPrintPreview } = usePrintSettings();
  const { openPdfPreview } = usePdfPreview();
  const { notify } = useFeedback();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeLabRank = resolveActiveLabRank(userProfile?.grade, jobTitle);

  const [activeTab, setActiveTab] = useState<'periodic' | 'daily'>(() =>
    searchParams.get('tab') === 'daily' ? 'daily' : 'periodic'
  );

  // Sync tab with URL search param
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'daily' || tabParam === 'periodic') {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const switchTab = (tab: 'periodic' | 'daily') => {
    setActiveTab(tab);
    setPage(1);
    setSearchParams({ tab }, { replace: true });
  };

  // Data state
  const [periodicReports, setPeriodicReports] = useState<PeriodicReportRecord[]>([]);
  const [dailyReports, setDailyReports] = useState<SavedReport[]>([]);
  const [loadingPeriodic, setLoadingPeriodic] = useState(true);
  const [loadingDaily, setLoadingDaily] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedYear, setSelectedYear] = useState<number | 'all'>('all');
  const [periodTypeFilter, setPeriodTypeFilter] = useState<'all' | PeriodicReportType>('all');
  const [dailyMonthFilter, setDailyMonthFilter] = useState<string>('all');
  const [dailyStatusFilter, setDailyStatusFilter] = useState<'all' | 'signed' | 'pending' | 'no_activities'>('all');
  const [page, setPage] = useState(1);

  // Modals
  const [previewPeriodic, setPreviewPeriodic] = useState<PeriodicReportRecord | null>(null);
  const [previewDaily, setPreviewDaily] = useState<SavedReport | null>(null);
  const [isExportingDailyPdf, setIsExportingDailyPdf] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string; collection: 'reports' | 'daily_reports' } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Create Periodic Report Modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newPeriodType, setNewPeriodType] = useState<PeriodicReportType>('monthly');
  const [newMonth, setNewMonth] = useState<number>(new Date().getMonth() + 1);
  const [newTerm, setNewTerm] = useState<number>(1);
  const [newYear, setNewYear] = useState<number>(new Date().getFullYear());
  const [newNotes, setNewNotes] = useState('');

  // Firestore real-time listeners
  useEffect(() => {
    if (!auth.currentUser || !schoolId || schoolId === 'school_001') {
      setLoadingPeriodic(false);
      setLoadingDaily(false);
      return;
    }

    setLoadingPeriodic(true);
    const periodicQuery = query(
      getUserCollection(schoolId, 'reports'),
      orderBy('generatedAt', 'desc')
    );

    const unsubPeriodic = onSnapshot(
      periodicQuery,
      (snapshot) => {
        const items = snapshot.docs.map((d) => {
          const data = d.data() as Record<string, any>;
          return {
            id: d.id,
            ...data,
            dateStr: formatReportDateLabel(data.generatedAt || data.createdAt),
          } as PeriodicReportRecord;
        });
        items.sort(
          (a, b) =>
            extractTimestampSeconds(b.generatedAt || b.createdAt) -
            extractTimestampSeconds(a.generatedAt || a.createdAt)
        );
        setPeriodicReports(items);
        setLoadingPeriodic(false);
      },
      (error) => {
        console.warn('Archive periodic reports listener notice:', error?.code || error?.message);
        setLoadingPeriodic(false);
      }
    );

    setLoadingDaily(true);
    const dailyQuery = query(
      getUserCollection(schoolId, 'daily_reports'),
      orderBy('date', 'desc')
    );

    const unsubDaily = onSnapshot(
      dailyQuery,
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as SavedReport[];
        setDailyReports(items);
        setLoadingDaily(false);
      },
      (error) => {
        console.warn('Archive daily reports listener notice:', error?.code || error?.message);
        setLoadingDaily(false);
      }
    );

    return () => {
      unsubPeriodic();
      unsubDaily();
    };
  }, [schoolId]);

  const periodicSummary = useMemo(
    () => summarizePeriodicReports(periodicReports),
    [periodicReports]
  );

  const dailySummary = useMemo(
    () => summarizeDailyReports(dailyReports),
    [dailyReports]
  );

  const availableYears = useMemo(() => {
    const years = new Set<number>([new Date().getFullYear()]);
    periodicReports.forEach((r) => {
      if (r.year && !Number.isNaN(Number(r.year))) {
        years.add(Number(r.year));
      }
    });
    return Array.from(years).sort((a, b) => b - a);
  }, [periodicReports]);

  const availableDailyMonths = useMemo(() => {
    const months = new Set<string>();
    dailyReports.forEach((r) => {
      if (r.date && r.date.length >= 7) {
        months.add(r.date.slice(0, 7));
      }
    });
    return Array.from(months).sort().reverse();
  }, [dailyReports]);

  const filteredPeriodic = useMemo(
    () =>
      filterPeriodicReports(periodicReports, {
        search: searchTerm,
        year: selectedYear,
        periodType: periodTypeFilter,
      }),
    [periodicReports, searchTerm, selectedYear, periodTypeFilter]
  );

  const filteredDaily = useMemo(
    () =>
      filterDailyArchiveReports(dailyReports, {
        search: searchTerm,
        month: dailyMonthFilter,
        status: dailyStatusFilter,
      }),
    [dailyReports, searchTerm, dailyMonthFilter, dailyStatusFilter]
  );

  const totalItems = activeTab === 'periodic' ? filteredPeriodic.length : filteredDaily.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);

  const pagedPeriodic = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredPeriodic.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredPeriodic, currentPage]);

  const pagedDaily = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredDaily.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredDaily, currentPage]);

  // Create and archive a real periodic report from live school collections
  const handleCreatePeriodicReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !schoolId) {
      notify('يرجى تسجيل الدخول لحفظ التقرير في الأرشيف.', 'error');
      return;
    }

    setIsCreating(true);
    try {
      const [chemSnap, equipSnap, teachSnap, incSnap, expSnap] = await Promise.all([
        getDocs(getUserCollection(schoolId, 'chemicals')),
        getDocs(getUserCollection(schoolId, 'equipment')),
        getDocs(getUserCollection(schoolId, 'teachers')),
        getDocs(getUserCollection(schoolId, 'safety_incidents')),
        getDocs(getUserCollection(schoolId, 'experiment_logs')),
      ]);

      const equipItems = equipSnap.docs.map((d) => d.data() as { status?: string });
      const brokenEquip = equipItems.filter((item) =>
        ['broken', 'maintenance'].includes(item.status || '')
      ).length;
      const functionalEquip = Math.max(0, equipSnap.size - brokenEquip);
      const lowStock = chemSnap.docs.filter((d) => Number(d.data().quantity || 0) < 10).length;
      const expLogs = expSnap.docs.map((d) => d.data() as { subject?: string; category?: string });
      const subjectBreakdown = computeSubjectBreakdownFromLogs(expLogs, dailyReports);

      const title = buildPeriodicReportTitle({
        periodType: newPeriodType,
        month: newMonth,
        term: newTerm,
        year: newYear,
      });

      await addDoc(getUserCollection(schoolId, 'reports'), {
        title,
        periodType: newPeriodType,
        month: newPeriodType === 'monthly' || newPeriodType === 'inventory' ? newMonth : null,
        term: newPeriodType === 'quarterly' ? newTerm : null,
        year: newYear,
        notes: newNotes.trim(),
        generatedBy: activeLabRank,
        stats: {
          chemicals: chemSnap.size,
          equipment: equipSnap.size,
          functionalEquip,
          brokenEquip,
          lowStock,
          teachers: teachSnap.size,
          incidents: incSnap.size,
          experiments: expSnap.size,
          dailyReports: dailySummary.totalCount,
          sessionsCount: dailySummary.totalSessions,
        },
        subjectBreakdown,
        generatedAt: serverTimestamp(),
      });

      notify('تم توليد وأرشفة التقرير الدوري بنجاح.', 'success');
      setNewNotes('');
      setIsCreateOpen(false);
      setActiveTab('periodic');
      setPage(1);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'reports');
      notify('تعذر حفظ التقرير الدوري في الأرشيف.', 'error');
    } finally {
      setIsCreating(false);
    }
  };

  const handlePrintPeriodic = (report: PeriodicReportRecord) => {
    const html = buildPeriodicReportHtml({
      report,
      schoolName: schoolName || 'المؤسسة التعليمية',
      commune,
      directorate: directorate || 'مديرية التربية الوطنية',
      academicYear: academicYear || '2026/2027',
      labRank: activeLabRank,
    });
    openPrintPreview({
      title: report.title || getPeriodicTypeLabel(inferPeriodicType(report)),
      subtitle: `${getPeriodicTypeLabel(inferPeriodicType(report))} · ${report.year || ''}`,
      type: 'custom',
      suggestedOrientation: 'portrait',
      customHtml: html,
      headers: ['المؤشر', 'القيمة'],
      rows: [
        ['التقارير اليومية', report.stats?.dailyReports ?? '—'],
        ['الحصص التطبيقية', report.stats?.sessionsCount ?? '—'],
        ['التجارب المخبرية', report.stats?.experiments ?? '—'],
        ['الكواشف الكيميائية', report.stats?.chemicals ?? 0],
        ['الأجهزة والعتاد', report.stats?.equipment ?? 0],
        ['الأساتذة المؤطرون', report.stats?.teachers ?? 0],
        ['حوادث السلامة', report.stats?.incidents ?? 0],
      ],
    });
  };

  const handleExportPeriodicExcel = (reportsToExport: PeriodicReportRecord[], filename: string) => {
    if (reportsToExport.length === 0) return;
    const rows = reportsToExport.map((r, idx) => ({
      'الرقم': idx + 1,
      'المرجع': r.id.slice(0, 8).toUpperCase(),
      'عنوان التقرير': r.title || getPeriodicTypeLabel(inferPeriodicType(r)),
      'التصنيف': getPeriodicTypeLabel(inferPeriodicType(r)),
      'السنة': r.year || '',
      'تاريخ الأرشفة': r.dateStr || formatReportDateLabel(r.generatedAt || r.createdAt),
      'التقارير اليومية': r.stats?.dailyReports ?? '—',
      'الحصص التطبيقية': r.stats?.sessionsCount ?? '—',
      'التجارب المخبرية': r.stats?.experiments ?? '—',
      'المواد الكيميائية': r.stats?.chemicals ?? 0,
      'التجهيزات': r.stats?.equipment ?? 0,
      'الأساتذة': r.stats?.teachers ?? 0,
      'الحوادث': r.stats?.incidents ?? 0,
      'الملاحظات': r.notes || '—',
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'أرشيف التقارير الدورية');
    XLSX.writeFile(wb, filename);
    notify('تم تصدير سجل التقارير الدورية إلى Excel.', 'success');
  };

  const handleExportDailyExcel = () => {
    if (filteredDaily.length === 0) return;
    const rows = filteredDaily.map((r, idx) => {
      const validRows = Array.isArray(r.rows)
        ? r.rows.filter((x) => x.teacher || x.class || x.activityTitle)
        : [];
      return {
        'الرقم': idx + 1,
        'رقم المحضر': r.reportNumber || '—',
        'التاريخ': r.date,
        'اليوم': r.dayName || '—',
        'الوضعية': r.noActivities ? 'يوم بدون أنشطة تطبيقية' : 'أنشطة منجزة',
        'التأشيرة': isDailyReportSigned(r) ? 'مؤشر ومعتمد' : 'قيد المراجعة',
        'عدد الحصص': r.noActivities ? 0 : validRows.length,
        'ملاحظات المخبر': r.labNotes || r.noActivitiesReason || '—',
        'تأشيرة الناظر': r.supervisorNotes || '—',
        'تأشيرة المدير': r.directorNotes || '—',
      };
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'أرشيف التقارير اليومية');
    XLSX.writeFile(wb, `أرشيف_التقارير_اليومية_${new Date().toISOString().split('T')[0]}.xlsx`);
    notify('تم تصدير سجل التقارير اليومية إلى Excel.', 'success');
  };

  const handlePrintDaily = (report: SavedReport) => {
    const normalizedRows = normalizeDailyReportRows(report.rows);
    const html = buildDailyReportArchiveHtml({
      report,
      directorate: directorate || 'مديرية التربية الوطنية',
      schoolName: schoolName || 'المؤسسة التعليمية',
      commune,
      academicYear: report.academicYear || academicYear || '2026 / 2027',
      jobTitle: activeLabRank,
    });
    openPrintPreview({
      title: `التقرير اليومي للمخبر - ${report.date}`,
      subtitle: `رقم المحضر: ${report.reportNumber || '—'} · المصلحة: ${report.department || 'مخبر العلوم الفيزيائية و العلوم الطبيعية'}`,
      type: 'custom',
      suggestedOrientation: 'portrait',
      customHtml: html,
      headers: ['#', 'الأستاذ(ة) والمادة', 'التوقيت', 'القسم', 'عنوان النشاط والنوع', 'الأدوات والمواد المستعملة', 'ملاحظات'],
      rows: (report.noActivities ? [] : normalizedRows).map((r, i) => [
        i + 1,
        `${r.teacher || '—'}${r.teacherSubject ? ` (${r.teacherSubject})` : ''}`,
        r.time || '—',
        r.class || '—',
        `${r.activityTitle || '—'}${r.activityType ? ` [${r.activityType}]` : ''}`,
        r.equipment || '—',
        r.notes || '—',
      ]),
      summaryCards: [
        { label: 'رقم التقرير', value: report.reportNumber || '—' },
        { label: 'الحصص المنجزة', value: report.noActivities ? '0' : String(normalizedRows.length) },
        { label: 'تاريخ النشاط', value: report.date },
      ],
      notes: report.labNotes || undefined,
    });
  };

  const handlePreviewDailyPdf = async (report: SavedReport) => {
    setIsExportingDailyPdf(true);
    try {
      const resolvedSender = resolveActiveLabRank(activeLabRank, report.sender);
      const resolvedSigners = normalizeLabSignersList(
        report.signers || [resolvedSender, 'الناظر', 'مدير المؤسسة'],
        resolvedSender
      );
      const pdfDoc = await PDFService.generateDailyReportPDF({
        date: report.date,
        reportNumber: report.reportNumber,
        department: report.department || 'مخبر العلوم الفيزيائية و العلوم الطبيعية',
        academicYear: report.academicYear || academicYear || '2026 / 2027',
        location: report.location || commune || '',
        routing: report.routing || 'hierarchical_nazir',
        recipient: report.recipient || 'السيد: مدير المؤسسة — تحت إشراف السيد: الناظر',
        sender: resolvedSender,
        signers: resolvedSigners,
        noActivities: report.noActivities,
        noActivitiesReason: report.noActivitiesReason,
        schoolInfo: {
          school: schoolName || 'المؤسسة التعليمية',
          commune: commune || report.location || '',
          directorate: directorate || 'مديرية التربية الوطنية',
          laboratory: report.department || 'مخبر العلوم الفيزيائية و العلوم الطبيعية',
        },
        observations: {
          labNotes: report.labNotes,
          supervisorNotes: report.supervisorNotes,
          directorNotes: report.directorNotes,
        },
        rows: normalizeDailyReportRows(report.rows),
        save: false,
      });
      const blob = pdfDoc.output('blob');
      openPdfPreview({
        file: new File([blob], `التقرير_اليومي_${report.date}.pdf`, { type: 'application/pdf' }),
        title: `التقرير اليومي للمخبر - ${report.date}`,
        fileName: `daily_report_${report.date}.pdf`,
        category: 'أرشيف التقارير اليومية',
        date: report.date,
        reference: report.reportNumber ? `رقم ${report.reportNumber}` : undefined,
        description: `أرشيف التقرير اليومي للمخبر - ${schoolName || ''}`,
      });
    } catch (error) {
      console.error('Daily PDF preview error:', error);
      notify('تعذر تحضير معاينة PDF للتقرير اليومي.', 'error');
    } finally {
      setIsExportingDailyPdf(false);
    }
  };

  const handleExportDailyWord = (report: SavedReport) => {
    const resolvedSender = resolveActiveLabRank(activeLabRank, report.sender);
    const resolvedSigners = normalizeLabSignersList(
      report.signers || [resolvedSender, 'الناظر', 'مدير المؤسسة'],
      resolvedSender
    );
    PDFService.generateDailyReportWord({
      date: report.date,
      reportNumber: report.reportNumber,
      department: report.department || 'مخبر العلوم الفيزيائية و العلوم الطبيعية',
      academicYear: report.academicYear || academicYear || '2026 / 2027',
      location: report.location || commune || '',
      routing: report.routing || 'hierarchical_nazir',
      recipient: report.recipient || 'السيد: مدير المؤسسة — تحت إشراف السيد: الناظر',
      sender: resolvedSender,
      signers: resolvedSigners,
      noActivities: report.noActivities,
      noActivitiesReason: report.noActivitiesReason,
      schoolInfo: {
        school: schoolName || 'المؤسسة التعليمية',
        commune: commune || report.location || '',
        directorate: directorate || 'مديرية التربية الوطنية',
        laboratory: report.department || 'مخبر العلوم الفيزيائية و العلوم الطبيعية',
      },
      observations: {
        labNotes: report.labNotes,
        supervisorNotes: report.supervisorNotes,
        directorNotes: report.directorNotes,
      },
      rows: normalizeDailyReportRows(report.rows),
    });
  };

  const openDailyInEditor = (report: SavedReport) => {
    setPreviewDaily(null);
    navigate(
      `${ROUTES.DAILY_REPORT}?date=${encodeURIComponent(report.date)}&id=${encodeURIComponent(report.id)}`,
      { state: { reportData: report } }
    );
  };

  const confirmDeleteReport = async () => {
    if (!deleteTarget || !schoolId) return;
    setIsDeleting(true);
    try {
      await deleteDoc(doc(getUserCollection(schoolId, deleteTarget.collection), deleteTarget.id));
      notify('تم حذف التقرير من الأرشيف بنجاح.', 'success');
      if (previewPeriodic?.id === deleteTarget.id) {
        setPreviewPeriodic(null);
      }
      if (previewDaily?.id === deleteTarget.id) {
        setPreviewDaily(null);
      }
      setDeleteTarget(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, deleteTarget.collection);
      notify('تعذر حذف التقرير من الأرشيف.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const isLoading = activeTab === 'periodic' ? loadingPeriodic : loadingDaily;

  useRegisterPageActions({
    pageId: 'archive',
    title: activeTab === 'periodic' ? 'أرشيف التقارير الدورية' : 'أرشيف التقارير اليومية',
    subtitle:
      activeTab === 'periodic'
        ? `${filteredPeriodic.length} تقرير دوري`
        : `${filteredDaily.length} تقرير يومي`,
    onExportExcel: () => {
      if (activeTab === 'periodic') {
        handleExportPeriodicExcel(
          filteredPeriodic,
          `أرشيف_التقارير_الدورية_${new Date().toISOString().split('T')[0]}.xlsx`
        );
      } else {
        handleExportDailyExcel();
      }
    },
    exportExcelLabel:
      activeTab === 'periodic'
        ? 'تصدير التقارير الدورية (Excel)'
        : 'تصدير التقارير اليومية (Excel)',
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 pb-24 rtl font-sans" dir="rtl">
      <Helmet>
        <title>أرشيف التقارير الدورية واليومية | الأرضية الرقمية للمخابر</title>
      </Helmet>

      {/* ── Top Workspace Header ───────────────────────────────────────────── */}
      <header className="pt-2 pb-6 border-b border-outline/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-primary">
            <ArchiveIcon size={15} />
            <span>السجل الرسمي للمخبر</span>
            <span aria-hidden="true">·</span>
            <span className="text-on-surface/60">الأرشيف الدوري واليومي</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-primary tracking-tight">
            أرشيف التقارير الدورية واليومية
          </h1>
          <p className="text-sm font-medium text-on-surface/70 max-w-2xl">
            أرشفة وتوثيق التقارير الإحصائية الشهرية والفصلية والسنوية، مع تتبع سجل التقارير اليومية وحالة تأشيرة الإدارة.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate(ROUTES.REPORTS)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-low text-primary text-xs font-bold border border-outline/15 hover:border-primary/35 transition-colors whitespace-nowrap cursor-pointer"
          >
            <BarChart3 size={15} />
            <span>التقارير الإحصائية الحية</span>
          </button>

          <button
            type="button"
            onClick={() => navigate(ROUTES.DAILY_REPORT)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-low text-primary text-xs font-bold border border-outline/15 hover:border-primary/35 transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileText size={15} />
            <span>تحرير تقرير يومي</span>
          </button>

          <PageActionsSlot
            buttonClassName="px-4 py-2.5 rounded-xl bg-surface-container-low text-primary text-xs font-bold border border-outline/15 hover:border-primary/35"
          />

          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 transition-colors shadow-sm whitespace-nowrap cursor-pointer"
          >
            <Plus size={15} />
            <span>أرشفة تقرير دوري جديد</span>
          </button>
        </div>
      </header>

      {/* ── Summary Metrics Strip (Single-Elevation, Tabular Numerals) ────── */}
      <section aria-label="إحصائيات الأرشيف" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline/10">
          <p className="text-xs font-bold text-on-surface/60">التقارير الدورية المؤرشفة</p>
          <p className="text-2xl font-black text-primary font-mono tabular-nums mt-1">
            {periodicSummary.totalCount}
          </p>
          <p className="text-[11px] text-on-surface/60 font-mono tabular-nums mt-1">
            {periodicSummary.monthlyCount} شهري · {periodicSummary.quarterlyCount} فصلي · {periodicSummary.annualCount} سنوي
          </p>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline/10">
          <p className="text-xs font-bold text-on-surface/60">التقارير اليومية المسجلة</p>
          <p className="text-2xl font-black text-primary font-mono tabular-nums mt-1">
            {dailySummary.totalCount}
          </p>
          <p className="text-[11px] text-on-surface/60 font-mono tabular-nums mt-1">
            {dailySummary.thisMonthCount} هذا الشهر · {dailySummary.noActivitiesCount} بدون أنشطة
          </p>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline/10">
          <p className="text-xs font-bold text-on-surface/60">التقارير اليومية المؤشرة</p>
          <p className="text-2xl font-black text-emerald-700 dark:text-emerald-400 font-mono tabular-nums mt-1">
            {dailySummary.signedCount}
          </p>
          <p className="text-[11px] text-on-surface/60 font-mono tabular-nums mt-1">
            من أصل {dailySummary.totalCount} محضر يومي
          </p>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline/10">
          <p className="text-xs font-bold text-on-surface/60">الحصص الموثقة بالسجل اليومي</p>
          <p className="text-2xl font-black text-on-surface font-mono tabular-nums mt-1">
            {dailySummary.totalSessions}
          </p>
          <p className="text-[11px] text-on-surface/60 truncate mt-1">
            {periodicSummary.latestDateStr ? `آخر أرشفة دورية: ${periodicSummary.latestDateStr}` : 'جاهز للأرشفة الفورية'}
          </p>
        </div>
      </section>

      {/* ── Archive Mode Switcher + Filter Toolbar ─────────────────────────── */}
      <section aria-label="أدوات التصفية والبحث" className="bg-surface-container-lowest p-4 rounded-2xl border border-outline/10 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Segmented Tabs */}
          <div role="tablist" aria-label="نوع الأرشيف" className="inline-flex p-1 bg-surface-container-low rounded-xl border border-outline/10 self-start">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'periodic'}
              onClick={() => switchTab('periodic')}
              className={cn(
                'px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer',
                activeTab === 'periodic'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface/70 hover:text-primary'
              )}
            >
              <ArchiveIcon size={14} />
              <span>أرشيف التقارير الدورية</span>
              <span className="font-mono tabular-nums opacity-85">({periodicSummary.totalCount})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'daily'}
              onClick={() => switchTab('daily')}
              className={cn(
                'px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer',
                activeTab === 'daily'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface/70 hover:text-primary'
              )}
            >
              <FileText size={14} />
              <span>أرشيف التقارير اليومية</span>
              <span className="font-mono tabular-nums opacity-85">({dailySummary.totalCount})</span>
            </button>
          </div>
        </div>

        {/* Search & Filters Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6 relative">
            <label htmlFor="archive-search-input" className="sr-only">
              البحث في الأرشيف
            </label>
            <Search size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-on-surface/40" />
            <input
              id="archive-search-input"
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              placeholder={
                activeTab === 'periodic'
                  ? 'ابحث بعنوان التقرير، السنة، المرجع، أو الملاحظات...'
                  : 'ابحث بالتاريخ، رقم المحضر، الأستاذ، القسم، أو التجربة...'
              }
              className="w-full bg-surface-container-low border border-outline/15 rounded-xl pr-10 pl-9 py-2.5 text-xs font-bold text-on-surface outline-none focus:border-primary transition-colors"
            />
            {searchTerm && (
              <button
                type="button"
                aria-label="مسح البحث"
                onClick={() => {
                  setSearchTerm('');
                  setPage(1);
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface/50 hover:text-primary"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {activeTab === 'periodic' ? (
            <>
              <div className="md:col-span-3">
                <label htmlFor="periodic-type-filter" className="sr-only">
                  تصنيف التقرير الدوري
                </label>
                <select
                  id="periodic-type-filter"
                  value={periodTypeFilter}
                  onChange={(e) => {
                    setPeriodTypeFilter(e.target.value as 'all' | PeriodicReportType);
                    setPage(1);
                  }}
                  className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-3 py-2.5 text-xs font-bold text-on-surface outline-none focus:border-primary"
                >
                  <option value="all">جميع التصنيفات الدورية</option>
                  <option value="monthly">التقارير الشهرية</option>
                  <option value="quarterly">التقارير الفصلية</option>
                  <option value="annual">الحصائل السنوية</option>
                  <option value="inventory">تقارير الجرد والإمداد</option>
                </select>
              </div>

              <div className="md:col-span-3">
                <label htmlFor="periodic-year-filter" className="sr-only">
                  السنة
                </label>
                <select
                  id="periodic-year-filter"
                  value={selectedYear}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedYear(val === 'all' ? 'all' : Number(val));
                    setPage(1);
                  }}
                  className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-3 py-2.5 text-xs font-bold text-on-surface outline-none focus:border-primary"
                >
                  <option value="all">جميع السنوات</option>
                  {availableYears.map((y) => (
                    <option key={y} value={y}>
                      سنة {y}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : (
            <>
              <div className="md:col-span-3">
                <label htmlFor="daily-month-filter" className="sr-only">
                  تصفية حسب الشهر
                </label>
                <select
                  id="daily-month-filter"
                  value={dailyMonthFilter}
                  onChange={(e) => {
                    setDailyMonthFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-3 py-2.5 text-xs font-bold text-on-surface outline-none focus:border-primary"
                >
                  <option value="all">كل الأشهر ({dailyReports.length})</option>
                  {availableDailyMonths.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <label htmlFor="daily-status-filter" className="sr-only">
                  حالة التأشيرة
                </label>
                <select
                  id="daily-status-filter"
                  value={dailyStatusFilter}
                  onChange={(e) => {
                    setDailyStatusFilter(
                      e.target.value as 'all' | 'signed' | 'pending' | 'no_activities'
                    );
                    setPage(1);
                  }}
                  className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-3 py-2.5 text-xs font-bold text-on-surface outline-none focus:border-primary"
                >
                  <option value="all">جميع الحالات</option>
                  <option value="signed">مؤشر ومعتمد</option>
                  <option value="pending">قيد المراجعة</option>
                  <option value="no_activities">أيام بدون أنشطة تطبيقية</option>
                </select>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ── Content Area (Loading / Empty / Populated) ────────────────────── */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-56 rounded-2xl bg-surface-container-lowest border border-outline/10 p-5 animate-pulse flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="h-4 w-28 bg-surface-container-low rounded" />
                <div className="h-6 w-3/4 bg-surface-container-low rounded" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="h-12 bg-surface-container-low rounded-xl" />
                <div className="h-12 bg-surface-container-low rounded-xl" />
              </div>
              <div className="h-8 bg-surface-container-low rounded-xl" />
            </div>
          ))}
        </div>
      ) : activeTab === 'periodic' ? (
        filteredPeriodic.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-2xl border border-dashed border-outline/20 p-12 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
              <ArchiveIcon size={28} />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h2 className="text-lg font-black text-primary">
                {periodicReports.length === 0
                  ? 'لا توجد تقارير دورية مؤرشفة بعد'
                  : 'لا توجد تقارير دورية مطابقة للتصفية'}
              </h2>
              <p className="text-xs font-medium text-on-surface/65 leading-relaxed">
                {periodicReports.length === 0
                  ? 'قم بتوليد وأرشفة أول تقرير دوري (شهري، فصلي، أو سنوي) لتوثيق حصيلة نشاط المخبر والمخزون رسمياً.'
                  : 'جرّب تغيير معايير البحث أو اختيار سنة وتصنيف آخر.'}
              </p>
            </div>
            <div className="flex items-center justify-center gap-3">
              {periodicReports.length === 0 ? (
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 transition-colors cursor-pointer"
                >
                  <Plus size={15} />
                  <span>أرشفة أول تقرير دوري</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedYear('all');
                    setPeriodTypeFilter('all');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-container-low text-primary text-xs font-bold border border-outline/15 cursor-pointer"
                >
                  إعادة ضبط الفلاتر
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pagedPeriodic.map((report) => {
              const kind = inferPeriodicType(report);
              const typeLabel = getPeriodicTypeLabel(kind);
              return (
                <article
                  key={report.id}
                  className="bg-surface-container-lowest rounded-2xl border border-outline/15 hover:border-primary/35 p-5 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                      <span className="text-primary">
                        {typeLabel}
                        {' · '}
                        <span className="font-mono tabular-nums">{report.year || '—'}</span>
                      </span>
                      <span className="text-on-surface/55 font-mono tabular-nums">
                        {report.dateStr || formatReportDateLabel(report.generatedAt || report.createdAt)}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-black text-primary leading-snug line-clamp-2">
                        {report.title || typeLabel}
                      </h3>
                      <p className="text-[11px] font-mono text-on-surface/50 mt-1">
                        REF: {report.id.slice(0, 8).toUpperCase()}
                        {report.generatedBy ? ` · ${report.generatedBy}` : ''}
                      </p>
                    </div>

                    <div className="grid grid-cols-4 gap-2 pt-2 border-t border-outline/10 text-center">
                      <div>
                        <p className="text-[10px] font-bold text-on-surface/55">يوميات</p>
                        <p className="text-sm font-black text-primary font-mono tabular-nums">
                          {report.stats?.dailyReports ?? '—'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-on-surface/55">مواد</p>
                        <p className="text-sm font-black text-on-surface font-mono tabular-nums">
                          {report.stats?.chemicals ?? 0}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-on-surface/55">عتاد</p>
                        <p className="text-sm font-black text-on-surface font-mono tabular-nums">
                          {report.stats?.equipment ?? 0}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-on-surface/55">أساتذة</p>
                        <p className="text-sm font-black text-on-surface font-mono tabular-nums">
                          {report.stats?.teachers ?? 0}
                        </p>
                      </div>
                    </div>

                    {report.notes && (
                      <p className="text-xs text-on-surface/70 line-clamp-2 leading-relaxed">
                        {report.notes}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-outline/10 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handlePrintPeriodic(report)}
                        aria-label={`طباعة ${report.title || 'التقرير الدوري'}`}
                        title="طباعة التقرير الرسمي"
                        className="p-2 rounded-lg text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                      >
                        <Printer size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleExportPeriodicExcel(
                            [report],
                            `تقرير_دوري_${report.id.slice(0, 6)}.xlsx`
                          )
                        }
                        aria-label={`تصدير Excel لـ ${report.title || 'التقرير'}`}
                        title="تصدير Excel"
                        className="p-2 rounded-lg text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10 transition-colors cursor-pointer"
                      >
                        <FileSpreadsheet size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({
                            id: report.id,
                            title: report.title || typeLabel,
                            collection: 'reports',
                          })
                        }
                        aria-label={`حذف ${report.title || 'التقرير الدوري'}`}
                        title="حذف من الأرشيف"
                        className="p-2 rounded-lg text-error/70 hover:text-error hover:bg-error/10 transition-colors cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPreviewPeriodic(report)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-on-primary text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Eye size={14} />
                      <span>معاينة التفاصيل</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : filteredDaily.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-2xl border border-dashed border-outline/20 p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
            <FileText size={28} />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h2 className="text-lg font-black text-primary">
              {dailyReports.length === 0
                ? 'لا توجد تقارير يومية مسجلة بعد'
                : 'لا توجد نتائج تطابق البحث'}
            </h2>
            <p className="text-xs font-medium text-on-surface/65">
              {dailyReports.length === 0
                ? 'ابدأ بتحرير وحفظ التقرير اليومي للمخبر ليتم توثيقه هنا تلقائياً.'
                : 'جرّب تغيير الشهر أو حالة التأشيرة.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(ROUTES.DAILY_REPORT)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 transition-colors cursor-pointer"
          >
            <Plus size={15} />
            <span>تحرير تقرير يومي جديد</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pagedDaily.map((report) => {
            const validRows = Array.isArray(report.rows)
              ? report.rows.filter((r) => r.teacher || r.class || r.activityTitle)
              : [];
            const teachers = Array.from(new Set(validRows.map((r) => r.teacher).filter(Boolean)));
            const classes = Array.from(new Set(validRows.map((r) => r.class).filter(Boolean)));
            const signed = isDailyReportSigned(report);

            return (
              <article
                key={report.id}
                className="bg-surface-container-lowest rounded-2xl border border-outline/15 hover:border-primary/35 p-5 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="font-mono tabular-nums text-primary">
                      {report.reportNumber ? `محضر رقم ${report.reportNumber}` : 'تقرير يومي'}
                      {' · '}
                      {report.dayName || ''}
                    </span>
                    <span
                      className={cn(
                        'font-bold flex items-center gap-1',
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
                      <span>{report.date}</span>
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
                        {report.noActivitiesReason || 'لا توجد أنشطة تطبيقية مبرمجة لهذا اليوم.'}
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-1 text-xs text-on-surface/75 pt-2 border-t border-outline/10">
                      <p className="truncate">
                        <span className="font-bold text-on-surface/55">الأساتذة: </span>
                        {teachers.length > 0 ? teachers.join('، ') : '—'}
                      </p>
                      <p className="truncate">
                        <span className="font-bold text-on-surface/55">الأقسام: </span>
                        {classes.length > 0 ? classes.join('، ') : '—'}
                      </p>
                    </div>
                  )}

                  {report.labNotes && (
                    <p className="text-xs text-on-surface/65 line-clamp-2">{report.labNotes}</p>
                  )}
                </div>

                <div className="pt-3 border-t border-outline/10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handlePrintDaily(report)}
                      aria-label={`طباعة التقرير اليومي ${report.date}`}
                      title="طباعة ومعاينة النسخة الرسمية"
                      className="p-2 rounded-lg text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                    >
                      <Printer size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExportDailyWord(report)}
                      aria-label={`تصدير Word للتقرير اليومي ${report.date}`}
                      title="تصدير Word"
                      className="p-2 rounded-lg text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                    >
                      <FileText size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({
                          id: report.id,
                          title: `التقرير اليومي ليوم ${report.date}`,
                          collection: 'daily_reports',
                        })
                      }
                      aria-label={`حذف التقرير اليومي ${report.date}`}
                      title="حذف من الأرشيف"
                      className="p-2 rounded-lg text-error/70 hover:text-error hover:bg-error/10 transition-colors cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPreviewDaily(report)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-primary text-on-primary hover:bg-primary/90 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Eye size={14} />
                    <span>فتح ومعاينة المحضر</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* ── Working Pagination ─────────────────────────────────────────────── */}
      {totalPages > 1 && (
        <nav aria-label="ترقيم صفحات الأرشيف" className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            aria-label="الصفحة السابقة"
            className="w-9 h-9 rounded-lg border border-outline/15 bg-surface-container-lowest flex items-center justify-center text-primary disabled:opacity-40 hover:border-primary/40 cursor-pointer"
          >
            <ChevronRight size={16} />
          </button>

          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((num) => (
            <button
              type="button"
              key={num}
              onClick={() => setPage(num)}
              className={cn(
                'w-9 h-9 rounded-lg text-xs font-black font-mono tabular-nums border transition-colors cursor-pointer',
                currentPage === num
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-container-lowest text-on-surface/70 border-outline/15 hover:border-primary/40'
              )}
            >
              {num}
            </button>
          ))}

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            aria-label="الصفحة التالية"
            className="w-9 h-9 rounded-lg border border-outline/15 bg-surface-container-lowest flex items-center justify-center text-primary disabled:opacity-40 hover:border-primary/40 cursor-pointer"
          >
            <ChevronLeft size={16} />
          </button>
        </nav>
      )}

      {/* ── Create Periodic Report Modal ───────────────────────────────────── */}
      {isCreateOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-periodic-title"
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
        >
          <div className="bg-surface rounded-2xl border border-outline/15 shadow-2xl w-full max-w-lg p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-outline/10 pb-3">
              <h2 id="create-periodic-title" className="text-lg font-black text-primary">
                توليد وأرشفة تقرير دوري جديد
              </h2>
              <button
                type="button"
                aria-label="إغلاق"
                onClick={() => setIsCreateOpen(false)}
                className="p-1.5 rounded-lg hover:bg-surface-container-low text-on-surface/60"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreatePeriodicReport} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-period-type" className="block text-xs font-bold text-on-surface/70 mb-1.5">
                    نوع التقرير الدوري
                  </label>
                  <select
                    id="new-period-type"
                    value={newPeriodType}
                    onChange={(e) => setNewPeriodType(e.target.value as PeriodicReportType)}
                    className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-3 py-2.5 text-xs font-bold text-on-surface outline-none focus:border-primary"
                  >
                    <option value="monthly">تقرير شهري</option>
                    <option value="quarterly">تقرير فصلي</option>
                    <option value="annual">حصيلة سنوية</option>
                    <option value="inventory">تقرير جرد وإمداد</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="new-period-year" className="block text-xs font-bold text-on-surface/70 mb-1.5">
                    السنة
                  </label>
                  <input
                    id="new-period-year"
                    type="number"
                    min={2020}
                    max={2035}
                    value={newYear}
                    onChange={(e) => setNewYear(Number(e.target.value) || new Date().getFullYear())}
                    className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-3 py-2.5 text-xs font-bold font-mono text-on-surface outline-none focus:border-primary"
                  />
                </div>
              </div>

              {(newPeriodType === 'monthly' || newPeriodType === 'inventory') && (
                <div>
                  <label htmlFor="new-period-month" className="block text-xs font-bold text-on-surface/70 mb-1.5">
                    الشهر المعني
                  </label>
                  <select
                    id="new-period-month"
                    value={newMonth}
                    onChange={(e) => setNewMonth(Number(e.target.value))}
                    className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-3 py-2.5 text-xs font-bold text-on-surface outline-none focus:border-primary"
                  >
                    {ARABIC_MONTH_OPTIONS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {newPeriodType === 'quarterly' && (
                <div>
                  <label htmlFor="new-period-term" className="block text-xs font-bold text-on-surface/70 mb-1.5">
                    الفصل الدراسي
                  </label>
                  <select
                    id="new-period-term"
                    value={newTerm}
                    onChange={(e) => setNewTerm(Number(e.target.value))}
                    className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-3 py-2.5 text-xs font-bold text-on-surface outline-none focus:border-primary"
                  >
                    <option value={1}>الفصل الأول</option>
                    <option value={2}>الفصل الثاني</option>
                    <option value={3}>الفصل الثالث</option>
                  </select>
                </div>
              )}

              <div>
                <label htmlFor="new-period-notes" className="block text-xs font-bold text-on-surface/70 mb-1.5">
                  ملاحظات وتوصيات ختامية (اختياري)
                </label>
                <textarea
                  id="new-period-notes"
                  rows={3}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="خلاصة النشاط المخبري، احتياجات التجديد، أو توصيات الصيانة..."
                  className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-3 py-2.5 text-xs font-medium text-on-surface outline-none focus:border-primary resize-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-primary/5 border border-primary/15 text-[11px] font-medium text-on-surface/75">
                سيتم احتساب كافة المؤشرات الحية تلقائياً من قاعدة بيانات المؤسسة (التقارير اليومية، الحصص، التجارب، الكواشف، الأجهزة، الأساتذة، والسلامة) وحفظها كنسخة رسمية في الأرشيف الدوري.
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 rounded-xl bg-surface-container-low text-on-surface/70 text-xs font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
                >
                  {isCreating && <Loader2 size={14} className="animate-spin" />}
                  <span>حفظ وأرشفة التقرير</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Periodic Report Detail Preview Modal ───────────────────────────── */}
      {previewPeriodic && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-periodic-title"
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
        >
          <div className="bg-surface rounded-2xl border border-outline/15 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-outline/10 pb-3">
              <div>
                <p className="text-[11px] font-bold text-primary">
                  {getPeriodicTypeLabel(inferPeriodicType(previewPeriodic))} · REF:{' '}
                  {previewPeriodic.id.slice(0, 8).toUpperCase()}
                </p>
                <h2 id="preview-periodic-title" className="text-xl font-black text-primary mt-0.5">
                  {previewPeriodic.title || getPeriodicTypeLabel(inferPeriodicType(previewPeriodic))}
                </h2>
                <p className="text-xs text-on-surface/60 mt-1">
                  تاريخ الأرشفة:{' '}
                  <span className="font-mono tabular-nums">
                    {previewPeriodic.dateStr ||
                      formatReportDateLabel(previewPeriodic.generatedAt || previewPeriodic.createdAt)}
                  </span>
                  {previewPeriodic.generatedBy ? ` · المحرر: ${previewPeriodic.generatedBy}` : ''}
                </p>
              </div>
              <button
                type="button"
                aria-label="إغلاق المعاينة"
                onClick={() => setPreviewPeriodic(null)}
                className="p-1.5 rounded-lg hover:bg-surface-container-low text-on-surface/60"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'التقارير اليومية', value: previewPeriodic.stats?.dailyReports ?? '—' },
                { label: 'الحصص التطبيقية', value: previewPeriodic.stats?.sessionsCount ?? '—' },
                { label: 'التجارب المخبرية', value: previewPeriodic.stats?.experiments ?? '—' },
                { label: 'الأساتذة المؤطرون', value: previewPeriodic.stats?.teachers ?? 0 },
                { label: 'الكواشف الكيميائية', value: previewPeriodic.stats?.chemicals ?? 0 },
                { label: 'نقص المخزون', value: previewPeriodic.stats?.lowStock ?? '—' },
                { label: 'الأجهزة والعتاد', value: previewPeriodic.stats?.equipment ?? 0 },
                { label: 'حوادث السلامة', value: previewPeriodic.stats?.incidents ?? 0 },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="p-3 rounded-xl bg-surface-container-low border border-outline/10"
                >
                  <p className="text-[11px] font-bold text-on-surface/60">{stat.label}</p>
                  <p className="text-lg font-black text-primary font-mono tabular-nums mt-0.5">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {previewPeriodic.subjectBreakdown && (
              <div className="p-4 rounded-xl bg-surface-container-low/60 border border-outline/10 space-y-2">
                <h3 className="text-xs font-black text-primary">توزيع الأنشطة حسب المادة</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                  <div>
                    <span className="text-on-surface/60 block">فيزياء</span>
                    <strong className="font-mono tabular-nums text-primary">
                      {previewPeriodic.subjectBreakdown.physics || 0}
                    </strong>
                  </div>
                  <div>
                    <span className="text-on-surface/60 block">كيمياء</span>
                    <strong className="font-mono tabular-nums text-primary">
                      {previewPeriodic.subjectBreakdown.chemistry || 0}
                    </strong>
                  </div>
                  <div>
                    <span className="text-on-surface/60 block">علوم طبيعية</span>
                    <strong className="font-mono tabular-nums text-primary">
                      {previewPeriodic.subjectBreakdown.biology || 0}
                    </strong>
                  </div>
                  <div>
                    <span className="text-on-surface/60 block">أخرى</span>
                    <strong className="font-mono tabular-nums text-primary">
                      {previewPeriodic.subjectBreakdown.other || 0}
                    </strong>
                  </div>
                </div>
              </div>
            )}

            {previewPeriodic.notes && (
              <div className="p-4 rounded-xl bg-surface-container-low border border-outline/10 space-y-1">
                <h3 className="text-xs font-black text-primary">ملاحظات وتوصيات التقرير</h3>
                <p className="text-xs text-on-surface/80 leading-relaxed whitespace-pre-line">
                  {previewPeriodic.notes}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-outline/10">
              <button
                type="button"
                onClick={() =>
                  handleExportPeriodicExcel(
                    [previewPeriodic],
                    `تقرير_دوري_${previewPeriodic.id.slice(0, 6)}.xlsx`
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-container-low text-emerald-700 dark:text-emerald-400 border border-outline/15 text-xs font-bold cursor-pointer"
              >
                <FileSpreadsheet size={14} />
                <span>تصدير Excel</span>
              </button>
              <button
                type="button"
                onClick={() => handlePrintPeriodic(previewPeriodic)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 cursor-pointer"
              >
                <Printer size={14} />
                <span>طباعة التقرير الرسمي</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Archived Daily Report Official Preview Modal ───────────────────── */}
      {previewDaily && (() => {
        const previewRows = normalizeDailyReportRows(previewDaily.rows);
        const signed = isDailyReportSigned(previewDaily);
        const officerRank = resolveActiveLabRank(activeLabRank, previewDaily.sender);
        const formattedSchool = formatSchoolWithCommune(
          schoolName || 'المؤسسة التعليمية',
          commune || previewDaily.location
        );
        const releaseDate = getNextWorkingDay(previewDaily.date);

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="preview-daily-title"
            className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-4 bg-black/55 backdrop-blur-xs"
          >
            <div className="bg-surface rounded-2xl border border-outline/15 shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
              {/* Modal Top Bar */}
              <div className="px-5 py-4 border-b border-outline/10 flex flex-wrap items-center justify-between gap-3 shrink-0 bg-surface-container-lowest">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-primary">
                    <span>نسخة مؤرشفة رسمية</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {previewDaily.reportNumber ? `محضر رقم ${previewDaily.reportNumber}` : 'محضر يومي'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className={signed ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}>
                      {signed ? 'مؤشر ومعتمد' : 'قيد المراجعة'}
                    </span>
                  </div>
                  <h2 id="preview-daily-title" className="text-lg sm:text-xl font-black text-primary mt-0.5 flex items-center gap-2">
                    <span>التقرير اليومي للمخبر</span>
                    <span dir="ltr" className="font-mono tabular-nums text-base">
                      ({previewDaily.date})
                    </span>
                  </h2>
                </div>

                <button
                  type="button"
                  aria-label="إغلاق معاينة التقرير اليومي"
                  onClick={() => setPreviewDaily(null)}
                  className="p-2 rounded-xl hover:bg-surface-container-low text-on-surface/65 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Official A4-Styled Archived Sheet Body */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-surface-container-low/40">
                <div className="bg-surface rounded-2xl border border-primary/25 p-5 sm:p-8 space-y-6">
                  {/* Ministry Letterhead */}
                  <div className="flex flex-col md:flex-row justify-between items-center md:items-start gap-3 border-b-2 border-primary pb-4 text-center md:text-start">
                    <div className="text-xs font-bold space-y-1 text-primary md:w-1/3">
                      <p className="font-black text-sm">{directorate || 'مديرية التربية الوطنية'}</p>
                      <p className="text-on-surface/80">{formattedSchool}</p>
                    </div>
                    <div className="text-center space-y-0.5 md:w-1/3">
                      <p className="text-base sm:text-lg font-black text-primary">
                        الجمهورية الجزائرية الديمقراطية الشعبية
                      </p>
                      <p className="text-xs sm:text-sm font-bold text-primary/85">
                        وزارة التربية الوطنية
                      </p>
                    </div>
                    <div className="text-xs font-bold space-y-1 text-primary md:w-1/3 md:text-end">
                      <p>
                        السنة الدراسية:{' '}
                        <span dir="ltr" className="font-mono tabular-nums font-black">
                          {previewDaily.academicYear || academicYear || '2026 / 2027'}
                        </span>
                      </p>
                      <p>
                        المصلحة:{' '}
                        <span className="font-black">
                          {previewDaily.department || 'مخبر العلوم الفيزيائية و العلوم الطبيعية'}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Metadata Summary Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 border border-primary/20 rounded-xl overflow-hidden divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-primary/15 bg-surface-container-low/40 text-xs font-bold">
                    <div className="p-3 flex items-center justify-between gap-2">
                      <span className="text-on-surface/60">رقم التقرير:</span>
                      <span dir="ltr" className="font-mono tabular-nums font-black text-primary">
                        {previewDaily.reportNumber || '—'}
                      </span>
                    </div>
                    <div className="p-3 flex items-center justify-between gap-2">
                      <span className="text-on-surface/60">التاريخ:</span>
                      <span dir="ltr" className="font-mono tabular-nums font-black text-primary">
                        {previewDaily.date}
                      </span>
                    </div>
                    <div className="p-3 flex items-center justify-between gap-2">
                      <span className="text-on-surface/60">اليوم:</span>
                      <span className="font-black text-primary">{previewDaily.dayName || '—'}</span>
                    </div>
                    <div className="p-3 flex items-center justify-between gap-2">
                      <span className="text-on-surface/60">الحصص:</span>
                      <span className="font-mono tabular-nums font-black text-primary">
                        {previewDaily.noActivities ? 'بدون أنشطة' : `${previewRows.length} حصة`}
                      </span>
                    </div>
                  </div>

                  {/* Archived Activities Table OR No-Activities Notice */}
                  {previewDaily.noActivities ? (
                    <div className="p-5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-center space-y-2">
                      <p className="text-xs font-black text-amber-800 dark:text-amber-300 inline-flex items-center gap-1.5">
                        <CalendarOff size={15} />
                        <span>يوم بدون أنشطة تطبيقية بالمخبر</span>
                      </p>
                      <p className="text-sm font-bold text-primary">
                        {previewDaily.noActivitiesReason || 'لا توجد أنشطة تطبيقية مبرمجة لهذا اليوم بالمخبر.'}
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-primary/25">
                      <table className="w-full border-collapse text-xs min-w-[720px]">
                        <thead className="bg-primary/5 text-primary font-black">
                          <tr>
                            <th className="border-b border-e border-primary/20 p-2.5 w-10 text-center">#</th>
                            <th className="border-b border-e border-primary/20 p-2.5 text-right">الأستاذ(ة) والمادة</th>
                            <th className="border-b border-e border-primary/20 p-2.5 text-center">التوقيت</th>
                            <th className="border-b border-e border-primary/20 p-2.5 text-center">القسم</th>
                            <th className="border-b border-e border-primary/20 p-2.5 text-right">النشاط التطبيقي والنوع</th>
                            <th className="border-b border-e border-primary/20 p-2.5 text-right">الأدوات والمواد المستعملة</th>
                            <th className="border-b border-primary/20 p-2.5 text-right">ملاحظات</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-primary/15">
                          {previewRows.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="p-6 text-center font-bold text-on-surface/55">
                                لا توجد حصص مسجلة في هذا المحضر المؤرشف.
                              </td>
                            </tr>
                          ) : (
                            previewRows.map((row, idx) => (
                              <tr key={row.id} className="hover:bg-primary/[0.02]">
                                <td className="border-e border-primary/15 p-2.5 text-center font-mono tabular-nums font-black text-primary/80">
                                  {idx + 1}
                                </td>
                                <td className="border-e border-primary/15 p-2.5 font-bold text-primary">
                                  <div>{row.teacher || '—'}</div>
                                  {row.teacherSubject && (
                                    <div className="text-[11px] font-medium text-on-surface/65">{row.teacherSubject}</div>
                                  )}
                                </td>
                                <td className="border-e border-primary/15 p-2.5 text-center font-mono tabular-nums font-bold text-on-surface" dir="ltr">
                                  {row.time || '—'}
                                </td>
                                <td className="border-e border-primary/15 p-2.5 text-center font-bold text-primary">
                                  {row.class || '—'}
                                </td>
                                <td className="border-e border-primary/15 p-2.5">
                                  {row.activityType && (
                                    <span className="text-[10px] font-black text-primary/75 ms-1">
                                      [{row.activityType}]
                                    </span>
                                  )}
                                  <span className="font-bold text-on-surface">{row.activityTitle || '—'}</span>
                                </td>
                                <td className="border-e border-primary/15 p-2.5 text-on-surface/80 leading-relaxed">
                                  {row.equipment || '—'}
                                </td>
                                <td className="p-2.5 text-on-surface/70">{row.notes || '—'}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Archived Observations & Visas */}
                  <div className="grid grid-cols-1 md:grid-cols-3 border border-primary/20 rounded-xl overflow-hidden divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-primary/20 text-xs">
                    <div className="p-3.5 space-y-1.5">
                      <p className="font-black text-primary">ملاحظات {officerRank}</p>
                      <p className="text-on-surface/80 whitespace-pre-line leading-relaxed min-h-[44px]">
                        {previewDaily.labNotes?.trim() || '—'}
                      </p>
                    </div>
                    <div className="p-3.5 space-y-1.5">
                      <p className="font-black text-primary">ملاحظات الناظر</p>
                      <p className="text-on-surface/80 whitespace-pre-line leading-relaxed min-h-[44px]">
                        {previewDaily.supervisorNotes?.trim() || '—'}
                      </p>
                    </div>
                    <div className="p-3.5 space-y-1.5">
                      <p className="font-black text-primary">ملاحظات السيد المدير</p>
                      <p className="text-on-surface/80 whitespace-pre-line leading-relaxed min-h-[44px]">
                        {previewDaily.directorNotes?.trim() || '—'}
                      </p>
                    </div>
                  </div>

                  {/* Release & Signers Footer */}
                  <div className="pt-2 border-t border-outline/10 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-primary">
                    <span>
                      حرر بـ {previewDaily.location || commune || 'المؤسسة'} في{' '}
                      <span dir="ltr" className="font-mono tabular-nums">
                        {releaseDate}
                      </span>
                    </span>
                    <span className="text-on-surface/65">
                      التأشيرات: {officerRank} · الناظر · مدير المؤسسة
                    </span>
                  </div>
                </div>
              </div>

              {/* Modal Footer Actions */}
              <div className="px-5 py-3.5 border-t border-outline/10 bg-surface-container-lowest flex flex-wrap items-center justify-between gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openDailyInEditor(previewDaily)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-container-low text-primary border border-outline/15 hover:border-primary/35 text-xs font-bold transition-colors cursor-pointer"
                >
                  <PenTool size={14} />
                  <span>فتح في المحرر للتعديل</span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleExportDailyWord(previewDaily)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-container-low text-primary border border-outline/15 hover:border-primary/35 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <FileText size={14} />
                    <span>تصدير Word</span>
                  </button>
                  <button
                    type="button"
                    disabled={isExportingDailyPdf}
                    onClick={() => handlePreviewDailyPdf(previewDaily)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-container-low text-primary border border-outline/15 hover:border-primary/35 text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {isExportingDailyPdf ? <Loader2 size={14} className="animate-spin" /> : <Eye size={14} />}
                    <span>معاينة PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePrintDaily(previewDaily)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 transition-colors cursor-pointer"
                  >
                    <Printer size={14} />
                    <span>معاينة وطباعة النسخة الرسمية</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ── Delete Confirmation Modal ──────────────────────────────────────── */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-archive-title"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
        >
          <div className="bg-surface rounded-2xl border border-outline/15 shadow-2xl w-full max-w-md p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-error/10 text-error flex items-center justify-center mx-auto">
              <AlertCircle size={24} />
            </div>
            <div className="space-y-1">
              <h2 id="delete-archive-title" className="text-lg font-black text-primary">
                تأكيد الحذف من الأرشيف
              </h2>
              <p className="text-xs font-medium text-on-surface/70">
                هل أنت متأكد من حذف «{deleteTarget.title}» نهائياً؟ لا يمكن التراجع عن هذا الإجراء.
              </p>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 rounded-xl bg-surface-container-low text-on-surface font-bold text-xs cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDeleteReport}
                className="flex-1 py-2.5 rounded-xl bg-error text-on-error font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isDeleting && <Loader2 size={14} className="animate-spin" />}
                <span>حذف نهائي</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
