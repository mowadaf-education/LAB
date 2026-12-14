import { useState, useEffect, useMemo } from 'react';
import { useSchool } from '../context/SchoolContext';
import { useUserRole } from '../context/UserRoleContext';
import { usePrintSettings } from '../context/PrintSettingsContext';
import { addDoc, serverTimestamp, getDocs, onSnapshot, query, orderBy } from 'firebase/firestore';
import { auth, handleFirestoreError, OperationType, getUserCollection } from '../firebase';
import { useNavigate } from 'react-router-dom';
import { useRegisterPageAi } from '../context/PageAiContext';
import { useRegisterPageActions } from '../context/PageActionsContext';
import { PageActionsSlot } from '../components/layout/PageActionsSlot';
import { ROUTES } from '../config/routes';
import {
  FileText,
  Users,
  FlaskConical,
  Activity,
  CheckCircle,
  Clock,
  Save,
  BarChart3,
  Archive,
  Wrench,
  Calendar,
  ArrowLeft,
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { cn, formatSchoolWithCommune, resolveActiveLabRank } from '../lib/utils';
import { useFeedback } from '../context/FeedbackContext';
import { SavedReport } from '../types/reports';
import {
  PeriodicReportRecord,
  PeriodicReportType,
  buildPeriodicReportHtml,
  buildPeriodicReportTitle,
  computeSubjectBreakdownFromLogs,
  computeWeeklyActivityCounts,
  formatReportDateLabel,
  getPeriodicTypeLabel,
  inferPeriodicType,
  summarizeDailyReports,
} from '../utils/reportsArchiveUtils';

export default function Reports() {
  const { schoolId, schoolName, directorate, commune, academicYear, jobTitle } = useSchool();
  const { userProfile } = useUserRole();
  const { openPrintPreview } = usePrintSettings();
  const navigate = useNavigate();
  const { notify } = useFeedback();

  const activeLabRank = resolveActiveLabRank(userProfile?.grade, jobTitle);

  const [stats, setStats] = useState({
    chemicals: 0,
    lowStock: 0,
    equipment: 0,
    functionalEquip: 0,
    brokenEquip: 0,
    teachers: 0,
    incidents: 0,
    experiments: 0,
    dailyReports: 0,
    sessionsCount: 0,
  });
  const [experimentLogs, setExperimentLogs] = useState<Array<{ subject?: string; category?: string; date?: unknown }>>([]);
  const [dailyReports, setDailyReports] = useState<SavedReport[]>([]);
  const [archivedPeriodic, setArchivedPeriodic] = useState<PeriodicReportRecord[]>([]);

  const [periodType, setPeriodType] = useState<PeriodicReportType>('monthly');
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
  const [selectedTerm, setSelectedTerm] = useState<number>(1);
  const [selectedYear] = useState<number>(new Date().getFullYear());
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!auth.currentUser || !schoolId || schoolId === 'school_001') {
      setLoading(false);
      return;
    }

    let cancelled = false;
    const fetchData = async () => {
      try {
        const [chemSnap, equipSnap, teacherSnap, incidentSnap, expSnap, dailySnap] =
          await Promise.all([
            getDocs(getUserCollection(schoolId, 'chemicals')),
            getDocs(getUserCollection(schoolId, 'equipment')),
            getDocs(getUserCollection(schoolId, 'teachers')),
            getDocs(getUserCollection(schoolId, 'safety_incidents')),
            getDocs(getUserCollection(schoolId, 'experiment_logs')),
            getDocs(getUserCollection(schoolId, 'daily_reports')),
          ]);

        if (cancelled) return;
        const equipItems = equipSnap.docs.map((d) => d.data() as { status?: string });
        const brokenEquip = equipItems.filter((item) =>
          ['broken', 'maintenance'].includes(item.status || '')
        ).length;
        const functionalEquip = Math.max(0, equipSnap.size - brokenEquip);
        const lowStock = chemSnap.docs.filter((d) => Number(d.data().quantity || 0) < 10).length;

        const logs = expSnap.docs.map(
          (d) => d.data() as { subject?: string; category?: string; date?: unknown }
        );
        const dailies = dailySnap.docs.map((d) => ({ id: d.id, ...d.data() } as SavedReport));
        const dailySummary = summarizeDailyReports(dailies);

        setExperimentLogs(logs);
        setDailyReports(dailies);
        setStats({
          chemicals: chemSnap.size,
          lowStock,
          equipment: equipSnap.size,
          functionalEquip,
          brokenEquip,
          teachers: teacherSnap.size,
          incidents: incidentSnap.size,
          experiments: expSnap.size,
          dailyReports: dailySummary.totalCount,
          sessionsCount: dailySummary.totalSessions,
        });
      } catch (error) {
        if (!cancelled) {
          console.warn('Reports: failed to load summary stats', error);
          notify('تعذر تحميل إحصائيات التقارير.', 'error');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchData();

    const qArchive = query(
      getUserCollection(schoolId, 'reports'),
      orderBy('generatedAt', 'desc')
    );
    const unsubArchive = onSnapshot(
      qArchive,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          dateStr: formatReportDateLabel(d.data().generatedAt || d.data().createdAt),
        })) as PeriodicReportRecord[];
        setArchivedPeriodic(list);
      },
      (err) => {
        console.warn('Reports: archive listener error', err);
      }
    );

    return () => {
      cancelled = true;
      unsubArchive();
    };
  }, [schoolId, notify]);

  const subjectBreakdown = useMemo(
    () => computeSubjectBreakdownFromLogs(experimentLogs, dailyReports),
    [experimentLogs, dailyReports]
  );

  const weeklyActivity = useMemo(
    () => computeWeeklyActivityCounts(experimentLogs, dailyReports),
    [experimentLogs, dailyReports]
  );

  const maxWeeklyCount = useMemo(
    () => Math.max(1, ...weeklyActivity.map((w) => w.count)),
    [weeklyActivity]
  );

  const draftTitle = useMemo(
    () =>
      buildPeriodicReportTitle({
        periodType,
        month: selectedMonth,
        term: selectedTerm,
        year: selectedYear,
      }),
    [periodType, selectedMonth, selectedTerm, selectedYear]
  );

  const handleGenerateReport = async () => {
    if (!auth.currentUser || !schoolId) {
      notify('يرجى تسجيل الدخول لأرشفة التقرير.', 'error');
      return;
    }
    setIsGenerating(true);
    try {
      await addDoc(getUserCollection(schoolId, 'reports'), {
        title: draftTitle,
        periodType,
        month: periodType === 'monthly' || periodType === 'inventory' ? selectedMonth : null,
        term: periodType === 'quarterly' ? selectedTerm : null,
        year: selectedYear,
        stats,
        subjectBreakdown,
        notes: notes.trim(),
        generatedBy: activeLabRank,
        generatedAt: serverTimestamp(),
      });
      notify('تم حفظ التقرير في أرشيف التقارير الدورية بنجاح.', 'success');
      setNotes('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'reports');
      notify('تعذر حفظ التقرير في الأرشيف.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrintOfficialReport = () => {
    const draftRecord: PeriodicReportRecord = {
      id: `DRAFT-${selectedYear}`,
      title: draftTitle,
      periodType,
      month: selectedMonth,
      term: selectedTerm,
      year: selectedYear,
      stats,
      subjectBreakdown,
      notes: notes.trim(),
      generatedBy: activeLabRank,
      dateStr: new Date().toLocaleDateString('ar-DZ', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    };

    const html = buildPeriodicReportHtml({
      report: draftRecord,
      schoolName: schoolName || 'المؤسسة التعليمية',
      commune,
      directorate: directorate || 'مديرية التربية الوطنية',
      academicYear: academicYear || '2026/2027',
      labRank: activeLabRank,
    });

    openPrintPreview({
      title: draftTitle,
      subtitle: `${getPeriodicTypeLabel(periodType)} · ${formatSchoolWithCommune(schoolName, commune)}`,
      type: 'custom',
      suggestedOrientation: 'portrait',
      customHtml: html,
      headers: ['المؤشر', 'القيمة'],
      rows: [
        ['التقارير اليومية', stats.dailyReports],
        ['الحصص التطبيقية', stats.sessionsCount],
        ['التجارب المخبرية', stats.experiments],
        ['الكواشف الكيميائية', stats.chemicals],
        ['الأجهزة والعتاد', stats.equipment],
        ['الأساتذة المؤطرون', stats.teachers],
        ['حوادث السلامة', stats.incidents],
      ],
    });
  };

  const kpis = [
    {
      label: 'التقارير اليومية والحصص',
      value: stats.dailyReports,
      sub: `${stats.sessionsCount} حصة موثقة`,
      icon: CheckCircle,
    },
    {
      label: 'التجارب المخبرية',
      value: stats.experiments,
      sub: `${subjectBreakdown.total} نشاط مصنف`,
      icon: Activity,
    },
    {
      label: 'الكواشف والمواد',
      value: stats.chemicals,
      sub: `${stats.lowStock} تحت الحد الأدنى`,
      icon: FlaskConical,
    },
    {
      label: 'الأجهزة والعتاد',
      value: stats.equipment,
      sub: `${stats.functionalEquip} سليم · ${stats.brokenEquip} صيانة`,
      icon: Wrench,
    },
  ];

  useRegisterPageActions({
    pageId: 'periodic-reports',
    title: draftTitle,
    subtitle: `${getPeriodicTypeLabel(periodType)} · ${formatSchoolWithCommune(schoolName, commune)}`,
    onPrintPreview: handlePrintOfficialReport,
    printPreviewLabel: 'معاينة وطباعة التقرير الرسمي',
    onDirectPrint: handlePrintOfficialReport,
    directPrintLabel: 'طباعة التقرير الرسمي مباشرة',
  });

  useRegisterPageAi({
    pageId: 'periodic-reports',
    titleAr: 'التقارير الإحصائية الدورية',
    snapshotSummary: useMemo(
      () => ({
        draftTitle,
        periodType,
        selectedMonth,
        selectedTerm,
        selectedYear,
        stats,
        subjectBreakdown,
        weeklyActivity,
        archivedCount: archivedPeriodic.length,
        currentNotes: notes,
      }),
      [
        draftTitle,
        periodType,
        selectedMonth,
        selectedTerm,
        selectedYear,
        stats,
        subjectBreakdown,
        weeklyActivity,
        archivedPeriodic.length,
        notes,
      ]
    ),
    editableFieldsHint: [
      { key: 'notes', label: 'الخلاصة والتوصيات الإدارية والبيداغوجية للتقرير', currentValue: notes },
    ],
    onApplyProposal: (proposal, selectedKeys) => {
      const map = Object.fromEntries(
        proposal.fields.filter((f) => selectedKeys.includes(f.key)).map((f) => [f.key, f.proposedValue])
      );
      const nextNotes = map.notes || map.summary || proposal.draftText || '';
      if (nextNotes) {
        setNotes(nextNotes);
        notify('تم إدراج خلاصة التقرير المقترحة في خانة الملاحظات للمراجعة والحفظ.', 'success');
      }
    },
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 pb-24 rtl font-sans" dir="rtl">
      <Helmet>
        <title>التقارير الإحصائية الدورية | الأرضية الرقمية للمخابر</title>
      </Helmet>

      {/* Header */}
      <header className="bg-surface-container-lowest p-6 sm:p-8 rounded-2xl border border-outline/15 shadow-xs flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="space-y-2 text-right">
          <div className="flex items-center gap-2 text-xs font-bold text-primary">
            <BarChart3 size={15} />
            <span>التحليلات والتقارير الدورية</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-on-surface/60">
              {archivedPeriodic.length} تقرير مؤرشف
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-primary tracking-tight">
            {draftTitle}
          </h1>
          <p className="text-xs sm:text-sm font-medium text-on-surface/70">
            {formatSchoolWithCommune(schoolName, commune)} · {directorate}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate(`${ROUTES.ARCHIVE}?tab=periodic`)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-low text-primary border border-outline/15 hover:border-primary/35 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Archive size={15} />
            <span>أرشيف التقارير الدورية ({archivedPeriodic.length})</span>
          </button>
          <button
            type="button"
            onClick={() => navigate(ROUTES.DAILY_REPORT)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-low text-primary border border-outline/15 hover:border-primary/35 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileText size={15} />
            <span>التقرير اليومي</span>
          </button>
          <PageActionsSlot
            buttonClassName="px-4 py-2.5 rounded-xl bg-surface-container-low text-primary border border-outline/15 hover:border-primary/35 text-xs font-bold"
          />
        </div>
      </header>

      {/* Period Configuration Bar */}
      <section className="bg-surface-container-lowest p-5 rounded-2xl border border-outline/10 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-3">
          <label htmlFor="report-period-type" className="block text-xs font-bold text-on-surface/70 mb-1.5">
            نوع التقرير الدوري
          </label>
          <select
            id="report-period-type"
            value={periodType}
            onChange={(e) => setPeriodType(e.target.value as PeriodicReportType)}
            className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-3 py-2.5 text-xs font-bold text-on-surface outline-none focus:border-primary"
          >
            <option value="monthly">تقرير شهري</option>
            <option value="quarterly">تقرير فصلي</option>
            <option value="annual">حصيلة سنوية</option>
            <option value="inventory">تقرير جرد وإمداد</option>
          </select>
        </div>

        {(periodType === 'monthly' || periodType === 'inventory') && (
          <div className="md:col-span-2">
            <label htmlFor="report-month-select" className="block text-xs font-bold text-on-surface/70 mb-1.5">
              الشهر
            </label>
            <select
              id="report-month-select"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-3 py-2.5 text-xs font-bold text-on-surface outline-none focus:border-primary"
            >
              {[
                'جانفي', 'فيفري', 'مارس', 'أفريل', 'ماي', 'جوان',
                'جويلية', 'أوت', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
              ].map((mName, idx) => (
                <option key={mName} value={idx + 1}>
                  {mName}
                </option>
              ))}
            </select>
          </div>
        )}

        {periodType === 'quarterly' && (
          <div className="md:col-span-2">
            <label htmlFor="report-term-select" className="block text-xs font-bold text-on-surface/70 mb-1.5">
              الفصل
            </label>
            <select
              id="report-term-select"
              value={selectedTerm}
              onChange={(e) => setSelectedTerm(Number(e.target.value))}
              className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-3 py-2.5 text-xs font-bold text-on-surface outline-none focus:border-primary"
            >
              <option value={1}>الفصل الأول</option>
              <option value={2}>الفصل الثاني</option>
              <option value={3}>الفصل الثالث</option>
            </select>
          </div>
        )}

        <div className={cn(periodType === 'annual' ? 'md:col-span-5' : 'md:col-span-3')}>
          <label htmlFor="report-notes-input" className="block text-xs font-bold text-on-surface/70 mb-1.5">
            ملاحظات وتوصيات التقرير
          </label>
          <input
            id="report-notes-input"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="توصيات أو خلاصة للفترة..."
            className="w-full bg-surface-container-low border border-outline/15 rounded-xl px-3 py-2.5 text-xs font-medium text-on-surface outline-none focus:border-primary"
          />
        </div>

        <div className="md:col-span-4 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleGenerateReport}
            disabled={isGenerating || loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
          >
            {isGenerating ? <Clock className="animate-spin" size={15} /> : <Save size={15} />}
            <span>حفظ في الأرشيف الدوري</span>
          </button>
        </div>
      </section>

      {/* Live KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-surface-container-lowest p-5 rounded-2xl border border-outline/10 flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Icon size={20} />
                </div>
                <span className="text-[11px] font-bold text-on-surface/55">{kpi.label}</span>
              </div>
              <div>
                <p className="text-3xl font-black text-primary font-mono tabular-nums leading-none">
                  {loading ? '...' : kpi.value}
                </p>
                <p className="text-xs font-medium text-on-surface/65 mt-2 font-mono tabular-nums">
                  {kpi.sub}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Real Data Analytics Row */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Subject Distribution */}
        <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline/10 space-y-5">
          <div className="flex items-center justify-between border-b border-outline/10 pb-3">
            <div>
              <h2 className="text-base font-black text-primary">توزيع النشاطات حسب المادة</h2>
              <p className="text-xs text-on-surface/60">مستخرج آلياً من سجل التجارب والتقارير اليومية</p>
            </div>
            <span className="text-sm font-black text-primary font-mono tabular-nums">
              {subjectBreakdown.total} نشاط
            </span>
          </div>

          <div className="space-y-3">
            {[
              { label: 'العلوم الفيزيائية', count: subjectBreakdown.physics },
              { label: 'الكيمياء وهندسة الطرائق', count: subjectBreakdown.chemistry },
              { label: 'علوم الطبيعة والحياة', count: subjectBreakdown.biology },
              { label: 'أنشطة أخرى', count: subjectBreakdown.other },
            ].map((item) => {
              const pct =
                subjectBreakdown.total > 0
                  ? Math.round((item.count / subjectBreakdown.total) * 100)
                  : 0;
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-on-surface">{item.label}</span>
                    <span className="font-mono tabular-nums text-primary">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-container-low overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Weekly Activity Volume (Real Data for Current Month) */}
        <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline/10 space-y-5">
          <div className="flex items-center justify-between border-b border-outline/10 pb-3">
            <div>
              <h2 className="text-base font-black text-primary">حجم التجارب الأسبوعي للشهر الجاري</h2>
              <p className="text-xs text-on-surface/60">توزيع الحصص والتجارب عبر أسابيع الشهر</p>
            </div>
            <Users size={18} className="text-primary/60" />
          </div>

          <div className="flex items-end justify-between h-48 gap-4 pt-4">
            {weeklyActivity.map((week) => {
              const pct = Math.round((week.count / maxWeeklyCount) * 100);
              return (
                <div key={week.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-xs font-black font-mono tabular-nums text-primary">
                    {week.count}
                  </span>
                  <div className="w-full bg-surface-container-low rounded-xl h-32 flex items-end overflow-hidden p-1">
                    <div
                      className="w-full bg-primary/80 hover:bg-primary rounded-lg transition-all"
                      style={{ height: `${Math.max(week.count > 0 ? 12 : 4, pct)}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-bold text-on-surface/65">{week.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent Periodic Reports Strip */}
      <section className="bg-surface-container-lowest p-6 rounded-2xl border border-outline/10 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-black text-primary">أحدث التقارير الدورية المؤرشفة</h2>
            <p className="text-xs text-on-surface/60">معاينة سريعة للوثائق المحفوظة في الأرشيف الدوري</p>
          </div>
          <button
            type="button"
            onClick={() => navigate(`${ROUTES.ARCHIVE}?tab=periodic`)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline cursor-pointer"
          >
            <span>فتح الأرشيف الكامل</span>
            <ArrowLeft size={14} />
          </button>
        </div>

        {archivedPeriodic.length === 0 ? (
          <p className="text-xs text-on-surface/60 py-4 text-center">
            لم يتم أرشفة أي تقرير دوري بعد. اضغط على «حفظ في الأرشيف الدوري» أعلاه لتسجيل أول تقرير.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {archivedPeriodic.slice(0, 3).map((rep) => (
              <div
                key={rep.id}
                className="p-4 rounded-xl bg-surface-container-low/60 border border-outline/10 flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="text-primary">{getPeriodicTypeLabel(inferPeriodicType(rep))}</span>
                  <span className="text-on-surface/55 font-mono tabular-nums flex items-center gap-1">
                    <Calendar size={11} />
                    {rep.dateStr}
                  </span>
                </div>
                <p className="text-sm font-black text-primary line-clamp-1">
                  {rep.title || getPeriodicTypeLabel(inferPeriodicType(rep))}
                </p>
                <p className="text-[11px] text-on-surface/65 font-mono tabular-nums">
                  مواد: {rep.stats?.chemicals ?? 0} · عتاد: {rep.stats?.equipment ?? 0} · أساتذة:{' '}
                  {rep.stats?.teachers ?? 0}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
