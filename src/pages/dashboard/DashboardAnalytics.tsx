import React from 'react';
import {
  ArrowLeft,
  BarChart3,
  CalendarCheck,
  Clock,
  Plus,
  RefreshCw,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { cn } from '../../lib/utils';
import { ROUTES } from '../../config/routes';
import { LabReservation } from '../../lib/api/labSchedule';
import { RecentDailyReportCard } from '../../utils/reportsArchiveUtils';
import { DashboardCounts } from './DashboardAlertsPanel';

interface DashboardAnalyticsProps {
  todayArabicDay: string;
  scheduleLoading: boolean;
  todaySessions: LabReservation[];
  chartView: 'weekly' | 'equipment';
  onChartViewChange: (view: 'weekly' | 'equipment') => void;
  graphData: { name: string; count: number }[];
  equipmentStatusData: { name: string; value: number; color: string }[];
  counts: DashboardCounts;
  labReadinessPercent: number;
  recentDailyReports: RecentDailyReportCard[];
  onNavigate: (path: string) => void;
}

export const DashboardAnalytics: React.FC<DashboardAnalyticsProps> = ({
  todayArabicDay,
  scheduleLoading,
  todaySessions,
  chartView,
  onChartViewChange,
  graphData,
  equipmentStatusData,
  counts,
  labReadinessPercent,
  recentDailyReports,
  onNavigate,
}) => {
  return (
    <>
      {/* ── 5. Split Section: Today's Schedule & Analytics Studio ────────── */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Today's Lab Sessions */}
        <div className="lg:col-span-6 bg-surface-container-lowest p-6 rounded-2xl border border-outline/10 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-outline/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <CalendarCheck size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-primary">حصص وتجارب اليوم</h3>
                  <p className="text-xs text-on-surface/60">
                    الجدول الزمني المبرمج ليوم <span className="text-primary font-bold">{todayArabicDay}</span>
                  </p>
                </div>
              </div>

              <button
                onClick={() => onNavigate(ROUTES.LAB_SCHEDULE)}
                className="text-xs font-bold text-primary hover:underline whitespace-nowrap"
              >
                الجدول الكامل
              </button>
            </div>

            {scheduleLoading ? (
              <div className="py-12 text-center text-xs text-on-surface/60 flex items-center justify-center gap-2">
                <RefreshCw size={16} className="animate-spin text-primary" />
                جاري استرجاع جدول الحصص...
              </div>
            ) : todaySessions.length > 0 ? (
              <div className="space-y-3">
                {todaySessions.slice(0, 4).map((session) => (
                  <div
                    key={session.id}
                    className="p-3.5 rounded-xl bg-surface-container-low border border-outline/5 hover:border-primary/20 transition-all flex items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-primary">{session.subject}</span>
                        <span aria-hidden="true" className="text-on-surface/40">·</span>
                        <span className="text-xs font-medium text-on-surface/80">{session.labName}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-on-surface/60">
                        <span>الأستاذ: <strong className="text-on-surface">{session.teacher}</strong></span>
                        {session.group && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>الفوج: {session.group}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="text-left shrink-0">
                      <span className="inline-block px-2.5 py-1 rounded-md bg-surface-container text-primary font-mono text-xs font-bold tabular-nums">
                        {session.time}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center space-y-2">
                <Clock size={32} className="mx-auto text-on-surface/30" />
                <p className="text-sm font-bold text-on-surface/80">لا توجد حصص مبرمجة في الجدول لليوم ({todayArabicDay})</p>
                <p className="text-xs text-on-surface/60">يمكنك جدولة حصة جديدة أو تسجيل تجربة يدوياً في أي وقت.</p>
                <button
                  onClick={() => onNavigate(ROUTES.LAB_SCHEDULE)}
                  className="mt-2 inline-flex items-center gap-2 text-xs font-bold text-primary hover:underline"
                >
                  <Plus size={14} />
                  إضافة حجز في جدول المخابر
                </button>
              </div>
            )}
          </div>

          <div className="pt-4 mt-6 border-t border-outline/10 flex items-center justify-between">
            <span className="text-xs text-on-surface/60">
              إجمالي الحصص المسجلة لهذا اليوم: <strong className="text-primary font-mono tabular-nums">{todaySessions.length}</strong>
            </span>
            <button
              onClick={() => onNavigate(ROUTES.LAB_SCHEDULE)}
              className="text-xs font-bold text-primary flex items-center gap-1 hover:gap-1.5 transition-all"
            >
              <span>إدارة الجدول الأسبوعي</span>
              <ArrowLeft size={14} />
            </button>
          </div>
        </div>

        {/* Analytics Studio */}
        <div className="lg:col-span-6 bg-surface-container-lowest p-6 rounded-2xl border border-outline/10 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-outline/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <BarChart3 size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-primary">استوديو التحليلات المخبرية</h3>
                  <p className="text-xs text-on-surface/60">معدلات الاستغلال وتوزيع التجهيزات</p>
                </div>
              </div>

              <div className="flex items-center gap-1 p-1 bg-surface-container-low rounded-lg border border-outline/10">
                <button
                  onClick={() => onChartViewChange('weekly')}
                  className={cn(
                    "px-2.5 py-1 text-xs font-bold rounded-md transition-colors",
                    chartView === 'weekly' ? "bg-surface-container-lowest text-primary shadow-xs" : "text-on-surface/60 hover:text-primary"
                  )}
                >
                  النشاط الأسبوعي
                </button>
                <button
                  onClick={() => onChartViewChange('equipment')}
                  className={cn(
                    "px-2.5 py-1 text-xs font-bold rounded-md transition-colors",
                    chartView === 'equipment' ? "bg-surface-container-lowest text-primary shadow-xs" : "text-on-surface/60 hover:text-primary"
                  )}
                >
                  حالة التجهيزات
                </button>
              </div>
            </div>

            <div className="h-[220px] w-full pt-2">
              {chartView === 'weekly' ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={graphData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e2dc" />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#2b3d22', fontWeight: 'bold', fontSize: 11 }}
                      reversed
                    />
                    <YAxis hide />
                    <RechartsTooltip
                      cursor={{ fill: 'rgba(43, 61, 34, 0.04)' }}
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-surface-container-lowest p-2.5 rounded-lg shadow-md border border-outline/10 text-xs">
                              <p className="font-bold text-on-surface/60 mb-0.5">{payload[0].payload.name}</p>
                              <p className="font-bold text-primary font-mono tabular-nums">{payload[0].value} تجارب مسجلة</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={32}>
                      {graphData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.count > 0 ? '#2b3d22' : '#2b3d2233'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full gap-8">
                  <div className="w-36 h-36">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={equipmentStatusData}
                          innerRadius={42}
                          outerRadius={65}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {equipmentStatusData.map((entry, idx) => (
                            <Cell key={`pie-cell-${idx}`} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-sm bg-[#2b3d22]" />
                      <span className="font-bold text-on-surface">أجهزة سليمة:</span>
                      <strong className="font-mono tabular-nums text-primary">{counts.functionalEquip} ({labReadinessPercent}%)</strong>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-sm bg-[#dc2626]" />
                      <span className="font-bold text-on-surface">بحاجة صيانة:</span>
                      <strong className="font-mono tabular-nums text-error">{counts.brokenEquip}</strong>
                    </div>
                    <div className="pt-2 border-t border-outline/10 text-on-surface/60">
                      إجمالي العتاد: <span className="font-mono tabular-nums font-bold text-primary">{counts.equipment}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-outline/10 flex items-center justify-between">
            <span className="text-xs text-on-surface/60">
              {counts.experiments > 0 ? `استناداً إلى ${counts.experiments} تجربة مخبرية مدونة` : 'بادر بتدوين التجارب لتحليل الكثافة المخبرية'}
            </span>
            <button
              onClick={() => onNavigate(ROUTES.LAB_EXPERIMENTS)}
              className="text-xs font-bold text-primary flex items-center gap-1 hover:gap-1.5 transition-all"
            >
              <span>سجل التجارب</span>
              <ArrowLeft size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* ── 6. Recent Activity Feed ─────────────────────────────────────── */}
      {recentDailyReports.length > 0 && (
        <section aria-label="آخر النشاطات المخبرية" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-bold text-on-surface/60 uppercase tracking-wider">
              آخر التقارير اليومية الصادرة ({counts.dailyReports})
            </h2>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate(`${ROUTES.DAILY_REPORT}?tab=history`)}
                className="text-xs font-bold text-primary hover:underline cursor-pointer"
              >
                سجل التقارير اليومية
              </button>
              <span className="text-on-surface/30" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onNavigate(`${ROUTES.ARCHIVE}?tab=periodic`)}
                className="text-xs font-bold text-primary hover:underline cursor-pointer"
              >
                أرشيف التقارير الدورية ({counts.reports})
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {recentDailyReports.map((report) => (
              <button
                type="button"
                key={report.id}
                onClick={() => onNavigate(`${ROUTES.DAILY_REPORT}?date=${encodeURIComponent(report.date)}`)}
                className="p-4 rounded-xl bg-surface-container-lowest border border-outline/10 hover:border-primary/30 transition-all cursor-pointer flex flex-col justify-between group shadow-xs text-start"
              >
                <div className="space-y-2 w-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-primary truncate">
                      {report.classSummary}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-on-surface/60 shrink-0">
                      {report.date}
                    </span>
                  </div>

                  <p className="text-[11px] font-bold text-on-surface/55 font-mono tabular-nums">
                    {report.reportNumber ? `محضر رقم ${report.reportNumber}` : 'تقرير يومي'}
                    {' · '}
                    {report.noActivities ? 'بدون أنشطة' : `${report.sessionsCount} حصة`}
                    {' · '}
                    <span className={report.isSigned ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}>
                      {report.isSigned ? 'مؤشر' : 'قيد المراجعة'}
                    </span>
                  </p>

                  <p className="text-xs text-on-surface/70 line-clamp-2 leading-relaxed">
                    {report.observationSummary}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-outline/5 flex items-center justify-between text-xs w-full">
                  <span className="text-on-surface/60 truncate font-medium">
                    {report.teacherSummary}
                  </span>
                  <ArrowLeft size={14} className="text-primary group-hover:-translate-x-1 transition-transform shrink-0" />
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </>
  );
};
