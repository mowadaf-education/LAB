import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Users, BookOpen, Calendar, ArrowLeft, Search, FileCheck2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../config/routes';
import { useFirestoreCollection } from '../hooks/useFirestoreCollection';
import { LabReservation } from '../lib/api/labSchedule';
import { useSchool } from '../context/SchoolContext';
import { useRegisterPageAi } from '../context/PageAiContext';
import { normalizeArabicSortText } from '../utils/glasswareSortUtils';

interface TeacherDoc {
  id: string;
  name?: string;
  subject?: string;
  rank?: string;
}

interface ExperimentDoc {
  id: string;
  teacherName?: string;
  subject?: string;
  title?: string;
  experimentTitle?: string;
  date?: unknown;
  createdAt?: unknown;
}

interface DailyReportDoc {
  id: string;
  teacherName?: string;
  signed?: string;
  date?: string;
}

function parseDateMs(raw: unknown): number {
  if (!raw) return 0;
  if (typeof raw === 'object' && raw !== null && 'toDate' in raw && typeof (raw as { toDate?: () => Date }).toDate === 'function') {
    const dt = (raw as { toDate: () => Date }).toDate();
    return Number.isNaN(dt.getTime()) ? 0 : dt.getTime();
  }
  const dt = new Date(String(raw));
  return Number.isNaN(dt.getTime()) ? 0 : dt.getTime();
}

export default function DashboardTeacherActivity() {
  const navigate = useNavigate();
  const { schoolName } = useSchool();
  const [searchQuery, setSearchQuery] = useState('');

  const { data: teachers, loading: teachersLoading } = useFirestoreCollection<TeacherDoc>('teachers');
  const { data: experiments, loading: expsLoading } = useFirestoreCollection<ExperimentDoc>('experiment_logs');
  const { data: schedule } = useFirestoreCollection<LabReservation>('lab_schedule');
  const { data: dailyReports } = useFirestoreCollection<DailyReportDoc>('daily_reports');

  const analytics = useMemo(() => {
    const now = Date.now();
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

    const activeTeacherNames = new Set(
      experiments
        .filter((e) => {
          const ms = parseDateMs(e.date || e.createdAt);
          return ms > 0 && now - ms <= sevenDaysMs;
        })
        .map((e) => (e.teacherName || '').trim())
        .filter(Boolean)
    );

    const activeReservations = schedule.filter((s) => s.status !== 'cancelled');
    const signedReportsCount = dailyReports.filter((r) => r.signed === 'نعم' || r.signed === 'signed').length;

    const teacherRowsMap = new Map<
      string,
      {
        name: string;
        subject: string;
        rank: string;
        experimentsCount: number;
        scheduledCount: number;
        signedReportsCount: number;
      }
    >();

    teachers.forEach((t) => {
      const name = (t.name || '').trim();
      if (!name) return;
      const key = normalizeArabicSortText(name);
      teacherRowsMap.set(key, {
        name,
        subject: t.subject || 'غير محدد',
        rank: t.rank || 'أستاذ',
        experimentsCount: 0,
        scheduledCount: 0,
        signedReportsCount: 0,
      });
    });

    const ensureRow = (rawName?: string, subject?: string) => {
      const name = (rawName || '').trim();
      if (!name) return null;
      const key = normalizeArabicSortText(name);
      if (!teacherRowsMap.has(key)) {
        teacherRowsMap.set(key, {
          name,
          subject: subject || 'غير محدد',
          rank: 'أستاذ',
          experimentsCount: 0,
          scheduledCount: 0,
          signedReportsCount: 0,
        });
      }
      return teacherRowsMap.get(key)!;
    };

    experiments.forEach((e) => {
      const row = ensureRow(e.teacherName, e.subject);
      if (row) row.experimentsCount += 1;
    });

    activeReservations.forEach((r) => {
      const row = ensureRow(r.teacher, r.subject);
      if (row) row.scheduledCount += 1;
    });

    dailyReports.forEach((d) => {
      if (d.signed === 'نعم' || d.signed === 'signed') {
        const row = ensureRow(d.teacherName);
        if (row) row.signedReportsCount += 1;
      }
    });

    const rows = Array.from(teacherRowsMap.values()).sort(
      (a, b) => b.experimentsCount + b.scheduledCount - (a.experimentsCount + a.scheduledCount)
    );

    return {
      totalTeachers: teachers.length,
      activeThisWeekCount: activeTeacherNames.size,
      totalExperiments: experiments.length,
      upcomingReservationsCount: activeReservations.length,
      signedReportsCount,
      rows,
    };
  }, [teachers, experiments, schedule, dailyReports]);

  const filteredRows = useMemo(() => {
    const q = normalizeArabicSortText(searchQuery);
    if (!q) return analytics.rows;
    return analytics.rows.filter(
      (r) =>
        normalizeArabicSortText(r.name).includes(q) ||
        normalizeArabicSortText(r.subject).includes(q)
    );
  }, [analytics.rows, searchQuery]);

  useRegisterPageAi({
    pageId: 'dashboard-teacher-activity',
    titleAr: 'نشاط ومتابعة الأساتذة',
    snapshotSummary: useMemo(
      () => ({
        schoolName,
        totalTeachers: analytics.totalTeachers,
        activeThisWeekCount: analytics.activeThisWeekCount,
        totalExperiments: analytics.totalExperiments,
        upcomingReservationsCount: analytics.upcomingReservationsCount,
        signedReportsCount: analytics.signedReportsCount,
      }),
      [schoolName, analytics]
    ),
  });

  const isLoading = teachersLoading || expsLoading;

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 pb-16 rtl font-sans" dir="rtl">
      <Helmet>
        <title>نشاط ومتابعة الأساتذة</title>
      </Helmet>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-primary">نشاط ومتابعة الأساتذة</h1>
          <p className="text-sm text-on-surface/70 mt-1">
            تحليلات حية لاستخدام المخابر، الحصص التطبيقية المنجزة، والتقارير البيداغوجية.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface-container-lowest border border-outline/10 text-xs font-bold text-primary">
          <FileCheck2 size={15} />
          <span>التقارير اليومية الموقعة: <span className="font-mono tabular-nums">{analytics.signedReportsCount}</span></span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-6 rounded-2xl bg-surface-container-lowest border border-outline/10 flex flex-col justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Users size={24} />
            </div>
            <div>
              <p className="text-xs text-on-surface/60">الطاقم التربوي النشط</p>
              <p className="text-2xl font-black text-primary font-mono tabular-nums">
                {isLoading ? '...' : `${analytics.activeThisWeekCount > 0 ? analytics.activeThisWeekCount : analytics.totalTeachers} أستاذ`}
              </p>
              <p className="text-[11px] text-on-surface/60 mt-0.5">
                الإجمالي المسجل: {analytics.totalTeachers}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate(ROUTES.TEACHERS)}
            className="text-xs text-primary font-bold mt-4 flex items-center gap-1 hover:underline cursor-pointer"
          >
            <span>عرض قائمة الأساتذة</span>
            <ArrowLeft size={14} />
          </button>
        </div>

        <div className="p-6 rounded-2xl bg-surface-container-lowest border border-outline/10 flex flex-col justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
              <BookOpen size={24} />
            </div>
            <div>
              <p className="text-xs text-on-surface/60">التجارب المنجزة</p>
              <p className="text-2xl font-black text-emerald-700 dark:text-emerald-300 font-mono tabular-nums">
                {isLoading ? '...' : `${analytics.totalExperiments} حصة`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate(ROUTES.LAB_EXPERIMENTS)}
            className="text-xs text-primary font-bold mt-4 flex items-center gap-1 hover:underline cursor-pointer"
          >
            <span>سجل التجارب المخبرية</span>
            <ArrowLeft size={14} />
          </button>
        </div>

        <div className="p-6 rounded-2xl bg-surface-container-lowest border border-outline/10 flex flex-col justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 flex items-center justify-center">
              <Calendar size={24} />
            </div>
            <div>
              <p className="text-xs text-on-surface/60">الحجوزات المجدولة</p>
              <p className="text-2xl font-black text-indigo-700 dark:text-indigo-300 font-mono tabular-nums">
                {isLoading ? '...' : `${analytics.upcomingReservationsCount} حجز`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate(ROUTES.LAB_SCHEDULE)}
            className="text-xs text-primary font-bold mt-4 flex items-center gap-1 hover:underline cursor-pointer"
          >
            <span>جدول استعمال المختبر</span>
            <ArrowLeft size={14} />
          </button>
        </div>
      </div>

      {/* Teacher Breakdown Table */}
      <div className="bg-surface-container-lowest rounded-2xl border border-outline/10 overflow-hidden shadow-sm">
        <div className="p-4 border-b border-outline/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-primary">تفصيل نشاط الأساتذة بالمخبر</h2>
          <div className="relative w-full sm:w-72">
            <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface/50" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث باسم الأستاذ أو المادة..."
              className="w-full pr-9 pl-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
        </div>

        {filteredRows.length === 0 ? (
          <div className="p-8 text-center text-xs text-on-surface/60">
            لا توجد بيانات مطابقة لنشاط الأساتذة حالياً.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-surface-container-low text-on-surface/70 border-b border-outline/10">
                <tr>
                  <th className="py-3 px-4 font-bold">الأستاذ</th>
                  <th className="py-3 px-4 font-bold">المادة</th>
                  <th className="py-3 px-4 font-bold">التجارب المنفذة</th>
                  <th className="py-3 px-4 font-bold">الحصص المجدولة</th>
                  <th className="py-3 px-4 font-bold">التقارير الموقعة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline/5">
                {filteredRows.map((row) => (
                  <tr key={row.name} className="hover:bg-surface-container-low/50 transition-colors">
                    <td className="py-3 px-4 font-bold text-primary">{row.name}</td>
                    <td className="py-3 px-4 text-on-surface/75">{row.subject}</td>
                    <td className="py-3 px-4 font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-300">
                      {row.experimentsCount}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums font-bold text-indigo-700 dark:text-indigo-300">
                      {row.scheduledCount}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums font-bold text-on-surface/80">
                      {row.signedReportsCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
