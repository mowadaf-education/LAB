import React, { memo } from 'react';
import {
  Archive,
  ArrowLeft,
  Beaker,
  Bell,
  CheckCircle2,
  FileCheck,
  FileText,
  FlaskConical,
  Microscope,
  Plus,
  ShieldAlert,
  Users,
  Wrench,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
} from 'recharts';
import { cn } from '../../lib/utils';
import { ROUTES } from '../../config/routes';

export interface DashboardAlertItem {
  id: string;
  title: string;
  detail: string;
  category: 'stock' | 'expiry' | 'maintenance' | 'incidents';
  typeLabel: string;
  severity: 'warning' | 'error' | 'info';
  actionLabel: string;
  actionPath: string;
}

export interface DashboardCounts {
  reports: number;
  dailyReports: number;
  dailyReportsThisMonth: number;
  signedDailyReports: number;
  dailySessionsTotal: number;
  equipment: number;
  functionalEquip: number;
  chemicals: number;
  teachers: number;
  incidents: number;
  lowStock: number;
  brokenEquip: number;
  experiments: number;
  expiringSoon: number;
}

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ElementType;
  badge?: string;
  badgeType?: 'default' | 'success' | 'warning' | 'error';
  sparklineData?: number[];
  onClick?: () => void;
}

export const KPICard = memo(({ title, value, subtitle, icon: Icon, badge, badgeType = 'default', sparklineData, onClick }: KPICardProps) => {
  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onClick?.(); }}
      className="bg-surface-container-lowest p-6 rounded-2xl border border-outline/10 shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-200 cursor-pointer flex flex-col justify-between group relative overflow-hidden"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 rounded-xl bg-primary/5 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-colors duration-200">
          <Icon size={24} />
        </div>
        <div className="flex items-center gap-2">
          {sparklineData && (
            <div className="h-8 w-16">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparklineData.map((v, i) => ({ v, i }))}>
                  <Area type="monotone" dataKey="v" stroke="#16a34a" fill="#16a34a" fillOpacity={0.14} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
          {badge && (
            <span className={cn(
              "text-xs font-bold px-2.5 py-1 rounded-md tracking-tight",
              badgeType === 'error' && "bg-error/10 text-error",
              badgeType === 'warning' && "bg-amber-500/10 text-amber-700 dark:text-amber-300",
              badgeType === 'success' && "bg-emerald-600/10 text-emerald-700 dark:text-emerald-300",
              badgeType === 'default' && "bg-primary/10 text-primary"
            )}>
              {badge}
            </span>
          )}
        </div>
      </div>

      <div>
        <p className="text-xs font-bold text-on-surface/60 mb-1">{title}</p>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-black text-primary font-mono tabular-nums tracking-tight">
            {value}
          </span>
        </div>
        <p className="text-xs text-on-surface/70 mt-2 truncate font-medium">
          {subtitle}
        </p>
      </div>
    </div>
  );
});
KPICard.displayName = 'KPICard';

interface DashboardAlertsPanelProps {
  alertsTab: 'all' | 'stock' | 'expiry' | 'maintenance' | 'incidents';
  onAlertsTabChange: (tab: 'all' | 'stock' | 'expiry' | 'maintenance' | 'incidents') => void;
  activeAlerts: DashboardAlertItem[];
  counts: DashboardCounts;
  labReadinessPercent: number;
  glasswareStats: { totalTypes: number; totalUnits: number; issueCount: number };
  latestPeriodicInfo: { title: string; dateStr: string } | null;
  onNavigate: (path: string) => void;
}

export const DashboardAlertsPanel: React.FC<DashboardAlertsPanelProps> = ({
  alertsTab,
  onAlertsTabChange,
  activeAlerts,
  counts,
  labReadinessPercent,
  glasswareStats,
  latestPeriodicInfo,
  onNavigate,
}) => {
  return (
    <>
      {/* ── 3. Operational Alerts Center ─────────────────────────────────── */}
      <section aria-label="مركز التنبيهات التشغيلية" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-300 flex items-center justify-center">
              <Bell size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-primary">مركز التنبيهات التشغيلية</h2>
              <p className="text-xs text-on-surface/60">
                متابعة استباقية لمواد قاربت على الانتهاء، نواقص المخزون والأجهزة المتطلبة للصيانة.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 bg-surface-container-low rounded-xl border border-outline/10 self-start sm:self-auto overflow-x-auto max-w-full">
            <button
              onClick={() => onAlertsTabChange('all')}
              className={cn(
                "px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap",
                alertsTab === 'all' ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface/70 hover:text-primary"
              )}
            >
              الكل ({activeAlerts.length})
            </button>
            <button
              onClick={() => onAlertsTabChange('stock')}
              className={cn(
                "px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap",
                alertsTab === 'stock' ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface/70 hover:text-primary"
              )}
            >
              نواقص المخزون ({counts.lowStock})
            </button>
            <button
              onClick={() => onAlertsTabChange('expiry')}
              className={cn(
                "px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap",
                alertsTab === 'expiry' ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface/70 hover:text-primary"
              )}
            >
              قرب الصلاحية ({counts.expiringSoon})
            </button>
            <button
              onClick={() => onAlertsTabChange('maintenance')}
              className={cn(
                "px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap",
                alertsTab === 'maintenance' ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface/70 hover:text-primary"
              )}
            >
              أعطال وصيانة ({counts.brokenEquip})
            </button>
            <button
              onClick={() => onAlertsTabChange('incidents')}
              className={cn(
                "px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap",
                alertsTab === 'incidents' ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface/70 hover:text-primary"
              )}
            >
              بلاغات السلامة ({counts.incidents})
            </button>
          </div>
        </div>

        {activeAlerts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeAlerts.slice(0, 6).map((alert) => (
              <div
                key={alert.id}
                className="p-4 rounded-xl bg-surface-container-lowest border border-outline/10 hover:border-outline/25 transition-all flex flex-col justify-between gap-3 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded",
                        alert.severity === 'error' ? "bg-error/10 text-error" : "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                      )}>
                        {alert.typeLabel}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-primary truncate max-w-[200px]">
                      {alert.title}
                    </h3>
                    <p className="text-xs text-on-surface/70 line-clamp-2">
                      {alert.detail}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-outline/5 flex items-center justify-end">
                  <button
                    onClick={() => onNavigate(alert.actionPath)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-container transition-colors"
                  >
                    <span>{alert.actionLabel}</span>
                    <ArrowLeft size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 rounded-xl bg-surface-container-lowest border border-outline/10 text-center space-y-1">
            <CheckCircle2 size={24} className="mx-auto text-emerald-600 mb-1" />
            <p className="text-sm font-bold text-primary">كافة مؤشرات المخبر في حالة نظامية ومستقرة</p>
            <p className="text-xs text-on-surface/60">لا توجد مواد منتهية الصلاحية أو أعطال حرجة تتطلب تدخلاً فورياً حالياً.</p>
          </div>
        )}
      </section>

      {/* ── 4. Key Performance Indicators (KPI Grid) ────────────────────── */}
      <section aria-label="مؤشرات الأداء المخبري" className="space-y-3">
        <h2 className="text-xs font-bold text-on-surface/60 uppercase tracking-wider">
          مؤشرات الأداء والجاهزية التشغيلية
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <KPICard
            title="نسبة الجاهزية"
            value={`${labReadinessPercent}%`}
            subtitle="معدل سلامة الأجهزة"
            icon={CheckCircle2}
            badge={labReadinessPercent >= 80 ? 'ممتاز' : 'انتباه'}
            badgeType={labReadinessPercent >= 80 ? 'success' : 'warning'}
            onClick={() => onNavigate(ROUTES.EQUIPMENT)}
          />

          <KPICard
            title="الكواشف والمواد"
            value={counts.chemicals}
            subtitle={`${counts.lowStock} تحت الحد الأدنى`}
            icon={FlaskConical}
            badge={counts.lowStock > 0 ? `${counts.lowStock} نقص` : 'كافٍ'}
            badgeType={counts.lowStock > 0 ? 'warning' : 'default'}
            onClick={() => onNavigate(ROUTES.CHEMICALS)}
          />

          <KPICard
            title="مخزن الزجاجيات"
            value={glasswareStats.totalTypes}
            subtitle={`${glasswareStats.totalUnits} قطعة مسجلة`}
            icon={Beaker}
            badge={glasswareStats.issueCount > 0 ? `${glasswareStats.issueCount} تنبيه` : 'مستقر'}
            badgeType={glasswareStats.issueCount > 0 ? 'warning' : 'success'}
            onClick={() => onNavigate(ROUTES.GLASSWARE_STORE)}
          />

          <KPICard
            title="الأجهزة والعتاد"
            value={counts.equipment}
            subtitle={`${counts.brokenEquip} في الصيانة`}
            icon={Wrench}
            badge={counts.brokenEquip > 0 ? `${counts.brokenEquip} صيانة` : 'سليم'}
            badgeType={counts.brokenEquip > 0 ? 'error' : 'default'}
            onClick={() => onNavigate(ROUTES.EQUIPMENT)}
          />

          <KPICard
            title="التجارب المنجزة"
            value={counts.experiments}
            subtitle="جلسة عمل مسجلة"
            icon={Microscope}
            badge="بيداغوجي"
            onClick={() => onNavigate(ROUTES.LAB_EXPERIMENTS)}
          />

          <div
            data-testid="kpi-reports-hub"
            className="bg-surface-container-lowest p-3.5 sm:p-4 xl:p-5 rounded-2xl border border-outline/15 hover:border-primary/35 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between gap-2.5 xl:gap-3 relative overflow-hidden"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <div className="w-8 h-8 xl:w-10 xl:h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <FileText size={18} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs font-extrabold text-primary leading-snug line-clamp-2">
                    التقارير اليومية والدورية
                  </h3>
                  <p className="text-[10px] xl:text-[11px] font-medium text-on-surface/60 truncate">
                    سجل يومي · أرشيف دوري
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate(ROUTES.DAILY_REPORT)}
                aria-label="تحرير تقرير يومي جديد"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary text-on-primary hover:bg-primary/90 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus size={13} />
                <span>تحرير</span>
              </button>
            </div>

            <div className="grid grid-cols-2 items-end gap-1.5 sm:gap-2 pt-0.5">
              <div className="min-w-0">
                <div className="flex items-baseline gap-1">
                  <span
                    data-testid="daily-reports-real-count"
                    className="text-2xl xl:text-3xl font-black text-primary font-mono tabular-nums tracking-tight leading-none"
                  >
                    {counts.dailyReports}
                  </span>
                  <span className="text-[10px] xl:text-[11px] font-bold text-on-surface/70">يومي</span>
                </div>
                <p className="text-[10px] xl:text-[11px] text-on-surface/65 mt-1.5 font-mono tabular-nums truncate">
                  {counts.dailyReportsThisMonth} هذا الشهر · {counts.signedDailyReports} مؤشر
                </p>
              </div>

              <div className="border-s border-outline/15 ps-2 xl:ps-3 min-w-0">
                <div className="flex items-baseline gap-1">
                  <span
                    data-testid="periodic-reports-real-count"
                    className="text-xl xl:text-2xl font-black text-on-surface font-mono tabular-nums tracking-tight leading-none"
                  >
                    {counts.reports}
                  </span>
                  <span className="text-[10px] xl:text-[11px] font-bold text-on-surface/70">دوري</span>
                </div>
                <p
                  className="text-[10px] xl:text-[11px] text-on-surface/65 mt-1.5 truncate"
                  title={latestPeriodicInfo?.title || 'أرشيف التقارير الدورية'}
                >
                  {latestPeriodicInfo?.title ? latestPeriodicInfo.title : 'تقارير إحصائية'}
                </p>
              </div>
            </div>

            <div className="pt-2.5 border-t border-outline/10 grid grid-cols-1 xl:grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => onNavigate(`${ROUTES.DAILY_REPORT}?tab=history`)}
                className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-surface-container-low hover:bg-primary/10 text-on-surface hover:text-primary border border-outline/10 text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer"
              >
                <FileCheck size={12} />
                <span>سجل اليومية</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate(`${ROUTES.ARCHIVE}?tab=periodic`)}
                className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-surface-container-low hover:bg-primary/10 text-primary border border-outline/10 text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer"
              >
                <Archive size={12} />
                <span>أرشيف الدورية</span>
              </button>
            </div>
          </div>

          <KPICard
            title="الطاقم التربوي"
            value={counts.teachers}
            subtitle="أستاذ مسجل بالمخبر"
            icon={Users}
            badge="مؤطر"
            onClick={() => onNavigate(ROUTES.TEACHERS)}
          />

          <KPICard
            title="الأمن والحوادث"
            value={counts.incidents}
            subtitle="بلاغات وحالة السلامة"
            icon={ShieldAlert}
            badge={counts.incidents > 0 ? 'متابعة' : 'آمن'}
            badgeType={counts.incidents > 0 ? 'warning' : 'success'}
            onClick={() => onNavigate(ROUTES.SAFETY_HUB)}
          />
        </div>
      </section>
    </>
  );
};
