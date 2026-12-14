import { useMemo, useState } from 'react';
import {
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  FileText,
  Calendar,
  Zap,
  Link as LinkIcon,
  Unlink,
  Search,
  ExternalLink,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { cn, formatSchoolWithCommune } from '../lib/utils';
import { ROUTES } from '../config/routes';
import { useFeedback } from '../context/FeedbackContext';
import { useFirestoreCollection } from '../hooks/useFirestoreCollection';
import { LabReservation, createLabReservation } from '../lib/api/labSchedule';
import { detectScheduleConflict } from '../utils/labReadiness';
import { useSchool } from '../context/SchoolContext';
import { usePrintSettings } from '../context/PrintSettingsContext';
import { useRegisterPageActions } from '../context/PageActionsContext';
import { PageActionsSlot } from '../components/layout/PageActionsSlot';
import { PDFService } from '../services/pdfService';
import { PrintService } from '../services/printService';

interface ActivityRequestDoc {
  id: string;
  activityTitle?: string;
  teacherName?: string;
  teacherSubject?: string;
  activityType?: string;
  className?: string;
  groupName?: string;
  executionDate?: string;
  requestDate?: string;
  timing?: string;
  lab?: string;
  status?: 'pending' | 'approved' | 'rejected';
}

interface ComputedSyncRow {
  id: string;
  request: ActivityRequestDoc;
  title: string;
  teacher: string;
  subject: string;
  group: string;
  labName: string;
  dayName: string;
  timeSlot: string;
  status: 'synced' | 'pending' | 'error';
  reason: string;
  matchedReservationId?: string;
}

const ARABIC_WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

function resolveArabicWeekday(dateStr?: string): string {
  if (!dateStr) return 'الأحد';
  const parsed = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return 'الأحد';
  const day = ARABIC_WEEKDAYS[parsed.getDay()];
  if (day === 'الجمعة' || day === 'السبت') return 'الأحد';
  return day;
}

export default function Sync() {
  const navigate = useNavigate();
  const { notify } = useFeedback();
  const { schoolName, directorate, commune, academicYear, jobTitle } = useSchool();
  const { openPrintPreview } = usePrintSettings();

  const { data: requests, loading: reqLoading } =
    useFirestoreCollection<ActivityRequestDoc>('activity_requests');
  const { data: reservations, invalidate: invalidateSchedule } =
    useFirestoreCollection<LabReservation>('lab_schedule');

  const [isSyncing, setIsSyncing] = useState(false);
  const [syncingRowId, setSyncingRowId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'synced' | 'pending' | 'error'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const syncRows: ComputedSyncRow[] = useMemo(() => {
    return requests
      .filter((r) => r.status !== 'rejected')
      .map((req) => {
        const title = req.activityTitle || 'نشاط تطبيقي بدون عنوان';
        const teacher = req.teacherName || '';
        const subject = req.teacherSubject || req.activityType || 'علوم تجريبية';
        const group = req.groupName || req.className || 'فوج غير محدد';
        const labName = req.lab || 'مخبر العلوم 1';
        const dayName = resolveArabicWeekday(req.executionDate || req.requestDate);
        const timeSlot = req.timing || '08:00 - 10:00';

        const matched = reservations.find((res) => {
          if (res.status === 'cancelled') return false;
          const teacherMatch =
            teacher && res.teacher.trim().toLowerCase() === teacher.trim().toLowerCase();
          const groupMatch =
            group && res.group.trim().toLowerCase() === group.trim().toLowerCase();
          return (
            Boolean(teacherMatch && res.day === dayName && res.time === timeSlot) ||
            Boolean(groupMatch && res.day === dayName && res.labName === labName)
          );
        });

        if (matched) {
          return {
            id: req.id,
            request: req,
            title,
            teacher: teacher || matched.teacher,
            subject,
            group,
            labName: matched.labName,
            dayName: matched.day,
            timeSlot: matched.time,
            status: 'synced',
            reason: `مربوطة بحجز ${matched.labName}`,
            matchedReservationId: matched.id,
          };
        }

        const conflict = detectScheduleConflict(
          { day: dayName, time: timeSlot, labName, teacher },
          reservations
        );

        if (conflict) {
          return {
            id: req.id,
            request: req,
            title,
            teacher,
            subject,
            group,
            labName,
            dayName,
            timeSlot,
            status: 'error',
            reason: conflict.message,
          };
        }

        return {
          id: req.id,
          request: req,
          title,
          teacher,
          subject,
          group,
          labName,
          dayName,
          timeSlot,
          status: 'pending',
          reason: 'جاهزة للإدراج في جدول استغلال المخابر',
        };
      });
  }, [requests, reservations]);

  const metrics = useMemo(() => {
    const syncedCount = syncRows.filter((r) => r.status === 'synced').length;
    const unlinkedCount = syncRows.length - syncedCount;
    return {
      total: syncRows.length,
      syncedCount,
      unlinkedCount,
    };
  }, [syncRows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return syncRows.filter((row) => {
      if (filterStatus !== 'all' && row.status !== filterStatus) return false;
      if (!q) return true;
      return (
        row.title.toLowerCase().includes(q) ||
        row.teacher.toLowerCase().includes(q) ||
        row.group.toLowerCase().includes(q) ||
        row.labName.toLowerCase().includes(q)
      );
    });
  }, [syncRows, filterStatus, searchQuery]);

  const buildPrintPreviewData = () => ({
    title: 'تقرير مزامنة طلبات التحضير مع جدول المخابر',
    subtitle: `الحصص المتصلة: ${metrics.syncedCount} من أصل ${metrics.total}`,
    headers: ['النشاط / التجربة', 'الأستاذ', 'الفوج', 'المخبر', 'التوقيت المقترح', 'الحالة'],
    rows: filteredRows.map((row) => [
      row.title,
      row.teacher || '—',
      row.group,
      row.labName,
      `${row.dayName} (${row.timeSlot})`,
      row.status === 'synced' ? 'متصلة' : row.status === 'pending' ? 'جاهزة للربط' : 'تعارض توقيت',
    ]),
    summaryCards: [
      { label: 'حصص متصلة', value: `${metrics.syncedCount} / ${metrics.total}` },
      { label: 'حصص غير متصلة', value: String(metrics.unlinkedCount) },
    ],
    suggestedOrientation: 'landscape' as const,
  });

  useRegisterPageActions({
    pageId: 'sync',
    title: 'مزامنة الحصص',
    subtitle: 'ربط طلبات الأعمال التطبيقية بجدول المخابر',
    onPrintPreview: () => openPrintPreview(buildPrintPreviewData()),
    onExportPdf: async () => {
      const payload = buildPrintPreviewData();
      await PDFService.exportLabReportPDF({
        ...payload,
        orientation: 'landscape',
        schoolInfo: {
          school: formatSchoolWithCommune(schoolName, commune) || schoolName,
          commune,
          directorate,
          academicYear,
          laboratory: jobTitle || 'مخبر العلوم التجريبية',
        },
        fileName: `lab_sync_report_${new Date().toISOString().split('T')[0]}.pdf`,
        save: true,
      });
    },
    onExportWord: () => {
      PrintService.downloadReportWord(buildPrintPreviewData());
    },
  });

  const handleSyncRow = async (row: ComputedSyncRow) => {
    if (row.status === 'synced') {
      notify('هذه الحصة مربوطة بالفعل بجدول استغلال المخابر.', 'info');
      return;
    }
    if (row.status === 'error') {
      notify(row.reason, 'error');
      return;
    }

    setSyncingRowId(row.id);
    try {
      await createLabReservation({
        labName: row.labName,
        day: row.dayName,
        time: row.timeSlot,
        teacher: row.teacher || 'أستاذ المادة',
        subject: row.subject,
        group: row.group,
        status: row.request.status === 'approved' ? 'confirmed' : 'pending',
      });
      await invalidateSchedule();
      notify(`تم ربط "${row.title}" في ${row.labName} (${row.dayName} ${row.timeSlot}).`, 'success');
    } catch (err) {
      console.error('Failed syncing single row:', err);
      notify('تعذر مزامنة الحصة المحددة.', 'error');
    } finally {
      setSyncingRowId(null);
    }
  };

  const handleSyncAll = async () => {
    const candidates = syncRows.filter((r) => r.status === 'pending');
    if (candidates.length === 0) {
      notify('لا توجد حصص جديدة قابلة للربط حالياً بدون تعارض.', 'info');
      return;
    }

    setIsSyncing(true);
    let syncedNow = 0;
    let skippedConflicts = 0;
    const runningSchedule = [...reservations];

    try {
      for (const row of candidates) {
        const conflict = detectScheduleConflict(
          { day: row.dayName, time: row.timeSlot, labName: row.labName, teacher: row.teacher },
          runningSchedule
        );
        if (conflict) {
          skippedConflicts += 1;
          continue;
        }
        const created = await createLabReservation({
          labName: row.labName,
          day: row.dayName,
          time: row.timeSlot,
          teacher: row.teacher || 'أستاذ المادة',
          subject: row.subject,
          group: row.group,
          status: row.request.status === 'approved' ? 'confirmed' : 'pending',
        });
        runningSchedule.push(created);
        syncedNow += 1;
      }

      await invalidateSchedule();
      if (syncedNow > 0) {
        notify(
          skippedConflicts > 0
            ? `تمت مزامنة ${syncedNow} حصة بنجاح، وتخطي ${skippedConflicts} بسبب تعارض التوقيت.`
            : `تمت مزامنة ${syncedNow} حصة مع جدول المخابر بنجاح.`,
          'success'
        );
      } else {
        notify('تعذر ربط الحصص المتبقية بسبب وجود تعارضات في القاعات أو التوقيت.', 'warning');
      }
    } catch (err) {
      console.error('Bulk lab sync failed:', err);
      notify('حدث خطأ أثناء تنفيذ المزامنة الشاملة.', 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 md:px-6 pb-24 rtl font-sans" dir="rtl">
      <header className="relative flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-2">
        <div className="text-right space-y-2.5 relative z-10">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 bg-primary/10 rounded-full text-primary text-xs font-black">
            <Zap size={14} />
            المزامنة الذكية
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-primary tracking-tight font-serif">مزامنة الحصص</h1>
          <p className="text-on-surface/65 text-base md:text-lg font-bold">
            ربط طلبات تحضير الأعمال التطبيقية بجدول استغلال المخابر والتحقق التلقائي من التعارضات.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 relative z-10">
          <button
            type="button"
            onClick={() => navigate(ROUTES.LAB_SCHEDULE)}
            className="bg-surface text-primary border border-outline/15 px-5 py-3.5 rounded-2xl font-black text-sm flex items-center gap-2 shadow-sm hover:bg-primary/5 transition-all cursor-pointer"
          >
            <ExternalLink size={18} />
            <span>فتح جدول المخابر</span>
          </button>
          <button
            type="button"
            onClick={() => navigate(ROUTES.PEDAGOGICAL_DASHBOARD)}
            className="bg-surface text-primary border border-outline/15 px-5 py-3.5 rounded-2xl font-black text-sm flex items-center gap-2 shadow-sm hover:bg-primary/5 transition-all cursor-pointer"
          >
            <ArrowLeft size={18} />
            <span>العودة للفضاء البيداغوجي</span>
          </button>
          <PageActionsSlot
            appearance="soft-2xl"
            buttonClassName="bg-surface text-primary border border-outline/15 px-5 py-3.5 rounded-2xl font-black text-sm shadow-sm hover:bg-primary/5"
            className="gap-3"
          />
          <button
            type="button"
            onClick={handleSyncAll}
            disabled={isSyncing}
            className="bg-primary text-on-primary px-7 py-3.5 rounded-full font-black flex items-center gap-2.5 shadow-xl shadow-primary/25 hover:bg-primary-container transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw size={20} className={cn(isSyncing && 'animate-spin')} />
            <span>{isSyncing ? 'جاري المزامنة...' : 'مزامنة الآن'}</span>
          </button>
        </div>
      </header>

      {/* Sync Status Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 md:p-7 rounded-3xl bg-surface border border-outline/10 shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
            <LinkIcon size={28} />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-black text-on-surface/55 mb-1">حصص متصلة بالجدول</span>
            <span className="text-3xl font-black text-primary">
              {metrics.syncedCount} / {metrics.total}
            </span>
          </div>
        </div>

        <div className="p-6 md:p-7 rounded-3xl bg-surface border border-outline/10 shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-error/10 flex items-center justify-center text-error shrink-0">
            <Unlink size={28} />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-black text-on-surface/55 mb-1">حصص غير متصلة / متعارضة</span>
            <span className="text-3xl font-black text-error">{metrics.unlinkedCount} حصص</span>
          </div>
        </div>
      </section>

      {/* Filter Toolbar */}
      <section className="bg-surface p-4 rounded-3xl border border-outline/10 shadow-sm flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[220px] relative">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface/40" size={18} />
          <input
            type="text"
            placeholder="بحث بعنوان التجربة، الأستاذ، المخبر، أو الفوج..."
            className="w-full bg-surface-container-low border border-outline/10 rounded-2xl pr-11 pl-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-primary/20"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <select
          aria-label="تصفية حسب حالة الربط"
          className="bg-surface-container-low border border-outline/10 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as 'all' | 'synced' | 'pending' | 'error')}
        >
          <option value="all">كل الطلبات ({syncRows.length})</option>
          <option value="synced">متصلة بالجدول</option>
          <option value="pending">جاهزة للمزامنة</option>
          <option value="error">بها تعارض</option>
        </select>
      </section>

      {/* Sync List */}
      <section className="bg-surface rounded-3xl border border-outline/10 shadow-lg overflow-hidden">
        <div className="p-6 border-b border-outline/10 flex justify-between items-center bg-surface-container-low/30">
          <h2 className="text-xl font-black text-primary">قائمة المزامنة الفعلية</h2>
          <span className="text-xs font-bold text-on-surface/55">
            {reqLoading ? 'جاري فحص الطلبات...' : `${filteredRows.length} طلب نشاط`}
          </span>
        </div>

        <div className="p-6 space-y-3.5">
          {filteredRows.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-base font-black text-on-surface/55">لا توجد طلبات تحضير مسجلة للمزامنة</p>
              <p className="text-xs font-bold text-on-surface/45">
                أضف طلب نشاط تطبيقي من صفحة طلب تحضير نشاط أو فضاء الأستاذ ليظهر هنا تلقائياً.
              </p>
            </div>
          ) : (
            filteredRows.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="p-5 rounded-2xl bg-surface-container-low border border-outline/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-surface hover:shadow-md transition-all"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      'w-11 h-11 rounded-xl flex items-center justify-center shrink-0',
                      item.status === 'synced'
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        : item.status === 'pending'
                        ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                        : 'bg-error/10 text-error'
                    )}
                  >
                    {item.status === 'synced' ? <CheckCircle2 size={22} /> : <AlertCircle size={22} />}
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-black text-base text-primary">{item.title}</h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-on-surface/60">
                      <span className="flex items-center gap-1">
                        <FileText size={13} />
                        {item.subject} {item.teacher ? `— ${item.teacher}` : ''}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar size={13} />
                        {item.dayName} ({item.timeSlot})
                      </span>
                      <span className="text-secondary font-black">
                        {item.group} • {item.labName}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-on-surface/55">{item.reason}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <span
                    className={cn(
                      'px-3.5 py-1.5 rounded-full text-xs font-black',
                      item.status === 'synced'
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        : item.status === 'pending'
                        ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                        : 'bg-error/10 text-error'
                    )}
                  >
                    {item.status === 'synced' ? 'متصلة' : item.status === 'pending' ? 'بانتظار الربط' : 'تعارض'}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleSyncRow(item)}
                    disabled={syncingRowId === item.id || item.status === 'synced'}
                    title={item.status === 'synced' ? 'تم الربط مسبقاً' : 'مزامنة هذه الحصة الآن'}
                    aria-label={`مزامنة ${item.title}`}
                    className="p-2.5 hover:bg-primary/10 text-primary rounded-xl transition-all disabled:opacity-40 cursor-pointer"
                  >
                    <RefreshCw size={18} className={cn(syncingRowId === item.id && 'animate-spin')} />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
