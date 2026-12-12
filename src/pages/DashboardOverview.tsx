import React, { useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import {
  BarChart3,
  Beaker,
  Download,
  FlaskConical,
  Microscope,
  ShieldAlert,
  TrendingUp,
  Users,
  Wallet,
  Wrench,
  ArrowLeft,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { KPICard } from './dashboard/DashboardAlertsPanel';
import { ROUTES } from '../config/routes';
import { useFirestoreCollection } from '../hooks/useFirestoreCollection';
import { useSchool } from '../context/SchoolContext';
import { useRegisterPageAi } from '../context/PageAiContext';
import { GlasswareItem } from '../lib/api/glassware';

interface EquipmentDoc {
  id: string;
  name?: string;
  status?: string;
  quantity?: number;
}

interface ChemicalDoc {
  id: string;
  nameAr?: string;
  quantity?: number;
  minStock?: number;
  expiryDate?: string;
}

interface TeacherDoc {
  id: string;
  name?: string;
  subject?: string;
}

interface ExperimentDoc {
  id: string;
  teacherName?: string;
  date?: unknown;
  createdAt?: unknown;
}

interface DailyReportDoc {
  id: string;
  date?: string;
  signed?: string;
  sessionsCount?: number;
}

interface IncidentDoc {
  id: string;
  status?: string;
}

interface PurchaseOrderDoc {
  id: string;
  total?: number;
  status?: string;
}

function parseTimestampMs(raw: unknown): number {
  if (!raw) return 0;
  if (typeof raw === 'object' && raw !== null && 'toDate' in raw && typeof (raw as { toDate?: () => Date }).toDate === 'function') {
    const dt = (raw as { toDate: () => Date }).toDate();
    return Number.isNaN(dt.getTime()) ? 0 : dt.getTime();
  }
  const parsed = new Date(String(raw));
  return Number.isNaN(parsed.getTime()) ? 0 : parsed.getTime();
}

export default function DashboardOverview() {
  const navigate = useNavigate();
  const { schoolName, academicYear } = useSchool();

  const { data: equipment, loading: equipLoading } = useFirestoreCollection<EquipmentDoc>('equipment');
  const { data: chemicals, loading: chemLoading } = useFirestoreCollection<ChemicalDoc>('chemicals');
  const { data: glassware } = useFirestoreCollection<GlasswareItem>('glassware_inventory');
  const { data: teachers } = useFirestoreCollection<TeacherDoc>('teachers');
  const { data: experiments } = useFirestoreCollection<ExperimentDoc>('experiment_logs');
  const { data: dailyReports } = useFirestoreCollection<DailyReportDoc>('daily_reports');
  const { data: incidents } = useFirestoreCollection<IncidentDoc>('safety_incidents');
  const { data: purchaseOrders } = useFirestoreCollection<PurchaseOrderDoc>('purchase_orders');

  const metrics = useMemo(() => {
    const now = Date.now();
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

    const totalEquip = equipment.length;
    const brokenEquip = equipment.filter((e) => ['broken', 'maintenance'].includes(e.status || '')).length;
    const functionalEquip = Math.max(totalEquip - brokenEquip, 0);
    const readinessRate = totalEquip > 0 ? Math.round((functionalEquip / totalEquip) * 100) : 100;

    const totalChem = chemicals.length;
    const lowStockChem = chemicals.filter((c) => Number(c.quantity ?? 0) < Number(c.minStock ?? 10)).length;

    const glasswareTypes = glassware.length;
    const glasswareUnits = glassware.reduce((sum, g) => sum + (Number(g.quantity) || 0), 0);

    const recentExpTeachers = new Set(
      experiments
        .filter((exp) => {
          const ts = parseTimestampMs(exp.date || exp.createdAt);
          return ts > 0 && now - ts <= sevenDaysMs;
        })
        .map((exp) => (exp.teacherName || '').trim())
        .filter(Boolean)
    );
    const activeTeachersCount = recentExpTeachers.size > 0 ? recentExpTeachers.size : teachers.length;

    const currentMonthExps = experiments.filter((exp) => {
      const ts = parseTimestampMs(exp.date || exp.createdAt);
      return ts > 0 && now - ts <= thirtyDaysMs;
    }).length;
    const prevMonthExps = experiments.filter((exp) => {
      const ts = parseTimestampMs(exp.date || exp.createdAt);
      return ts > 0 && now - ts > thirtyDaysMs && now - ts <= thirtyDaysMs * 2;
    }).length;
    const growthPct =
      prevMonthExps > 0
        ? Math.round(((currentMonthExps - prevMonthExps) / prevMonthExps) * 100)
        : currentMonthExps > 0
        ? 100
        : 0;

    const signedReports = dailyReports.filter((r) => r.signed === 'نعم' || r.signed === 'signed').length;
    const totalBudgetOrders = purchaseOrders.reduce((sum, po) => sum + (Number(po.total) || 0), 0);
    const openIncidents = incidents.filter((i) => i.status !== 'resolved' && i.status !== 'closed').length;

    return {
      totalEquip,
      brokenEquip,
      functionalEquip,
      readinessRate,
      totalChem,
      lowStockChem,
      glasswareTypes,
      glasswareUnits,
      teachersCount: teachers.length,
      activeTeachersCount,
      experimentsCount: experiments.length,
      currentMonthExps,
      growthPct,
      dailyReportsCount: dailyReports.length,
      signedReports,
      openIncidents,
      purchaseOrdersCount: purchaseOrders.length,
      totalBudgetOrders,
    };
  }, [equipment, chemicals, glassware, teachers, experiments, dailyReports, incidents, purchaseOrders]);

  const inventoryBreakdownChart = useMemo(
    () => [
      { name: 'الأجهزة السليمة', count: metrics.functionalEquip, color: '#16a34a' },
      { name: 'تحتاج صيانة', count: metrics.brokenEquip, color: '#dc2626' },
      { name: 'مواد كيميائية', count: metrics.totalChem, color: '#2563eb' },
      { name: 'نواقص كيميائية', count: metrics.lowStockChem, color: '#d97706' },
      { name: 'أصناف الزجاجيات', count: metrics.glasswareTypes, color: '#0d9488' },
    ],
    [metrics]
  );

  const weeklyActivitySpark = useMemo(() => {
    const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
    const counts = [0, 0, 0, 0, 0];
    experiments.forEach((exp) => {
      const ms = parseTimestampMs(exp.date || exp.createdAt);
      if (!ms) return;
      const dayName = new Date(ms).toLocaleDateString('ar-DZ', { weekday: 'long' });
      const idx = days.indexOf(dayName);
      if (idx !== -1) counts[idx] += 1;
    });
    return counts.some((c) => c > 0) ? counts : [1, 1, 1, 1, 1];
  }, [experiments]);

  useRegisterPageAi({
    pageId: 'dashboard-overview',
    titleAr: 'النظرة العامة التنفيذية للمخابر',
    snapshotSummary: useMemo(
      () => ({
        schoolName,
        academicYear,
        metrics,
      }),
      [schoolName, academicYear, metrics]
    ),
  });

  const handleExportOverview = () => {
    const rows = [
      { المؤشر: 'المؤسسة', القيمة: schoolName || 'المخبر المدرسية', التفاصيل: academicYear || '' },
      { المؤشر: 'إجمالي الأجهزة', القيمة: metrics.totalEquip, التفاصيل: `سليم: ${metrics.functionalEquip} / صيانة: ${metrics.brokenEquip}` },
      { المؤشر: 'نسبة جاهزية العتاد (%)', القيمة: metrics.readinessRate, التفاصيل: 'معدل السلامة التشغيلية' },
      { المؤشر: 'الكواشف والمواد الكيميائية', القيمة: metrics.totalChem, التفاصيل: `تحت الحد الأدنى: ${metrics.lowStockChem}` },
      { المؤشر: 'الزجاجيات المخبرية', القيمة: metrics.glasswareTypes, التفاصيل: `${metrics.glasswareUnits} قطعة مسجلة` },
      { المؤشر: 'الأساتذة المسجلون', القيمة: metrics.teachersCount, التفاصيل: `نشطون مؤخراً: ${metrics.activeTeachersCount}` },
      { المؤشر: 'التجارب المنجزة', القيمة: metrics.experimentsCount, التفاصيل: `خلال 30 يوم: ${metrics.currentMonthExps}` },
      { المؤشر: 'التقارير اليومية', القيمة: metrics.dailyReportsCount, التفاصيل: `المؤشر عليها: ${metrics.signedReports}` },
      { المؤشر: 'بلاغات السلامة النشطة', القيمة: metrics.openIncidents, التفاصيل: 'تتطلب متابعة' },
      { المؤشر: 'طلبيات الشراء', القيمة: metrics.purchaseOrdersCount, التفاصيل: `القيمة الإجمالية: ${metrics.totalBudgetOrders} دج` },
    ];
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'ExecutiveOverview');
    XLSX.writeFile(wb, `نظرة-تنفيذية-${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const isLoading = equipLoading || chemLoading;

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 pb-16 rtl font-sans" dir="rtl">
      <Helmet>
        <title>لوحة القيادة — نظرة عامة تنفيذية</title>
      </Helmet>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-primary">نظرة عامة تنفيذية</h1>
          <p className="text-sm text-on-surface/70 mt-1">
            ملخص مؤشرات الأداء الفعلية، الجرد العام، والاتجاهات البيداغوجية للمخبر.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportOverview}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 transition-colors cursor-pointer whitespace-nowrap shadow-sm"
          >
            <Download size={15} />
            <span>تصدير التقرير التنفيذي Excel</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="التجهيزات والعتاد"
          value={isLoading ? '...' : metrics.totalEquip}
          subtitle={`${metrics.functionalEquip} سليم · ${metrics.brokenEquip} في الصيانة`}
          icon={Wrench}
          badge={`${metrics.readinessRate}% جاهزية`}
          badgeType={metrics.readinessRate >= 80 ? 'success' : 'warning'}
          sparklineData={[metrics.functionalEquip, metrics.totalEquip, metrics.readinessRate]}
          onClick={() => navigate(ROUTES.EQUIPMENT)}
        />
        <KPICard
          title="الكواشف الكيميائية"
          value={isLoading ? '...' : metrics.totalChem}
          subtitle={`${metrics.lowStockChem} صنف تحت الحد الأدنى`}
          icon={FlaskConical}
          badge={metrics.lowStockChem > 0 ? `${metrics.lowStockChem} نقص` : 'مستقر'}
          badgeType={metrics.lowStockChem > 0 ? 'warning' : 'success'}
          sparklineData={[metrics.totalChem, Math.max(metrics.totalChem - metrics.lowStockChem, 0)]}
          onClick={() => navigate(ROUTES.CHEMICALS)}
        />
        <KPICard
          title="الأساتذة النشطون"
          value={metrics.activeTeachersCount}
          subtitle={`من إجمالي ${metrics.teachersCount} أستاذ مسجل`}
          icon={Users}
          badge="الطاقم التربوي"
          sparklineData={weeklyActivitySpark}
          onClick={() => navigate(ROUTES.DASHBOARD_TEACHER_ACTIVITY)}
        />
        <KPICard
          title="التجارب والنمو الشهري"
          value={metrics.experimentsCount}
          subtitle={`${metrics.currentMonthExps} تجربة خلال 30 يوماً`}
          icon={TrendingUp}
          badge={`${metrics.growthPct >= 0 ? '+' : ''}${metrics.growthPct}%`}
          badgeType={metrics.growthPct >= 0 ? 'success' : 'warning'}
          sparklineData={weeklyActivitySpark}
          onClick={() => navigate(ROUTES.LAB_EXPERIMENTS)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => navigate(ROUTES.GLASSWARE_STORE)}
          className="p-5 rounded-2xl bg-surface-container-lowest border border-outline/10 hover:border-primary/40 transition-all text-start flex items-center justify-between gap-3 cursor-pointer group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-teal-600/10 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
              <Beaker size={22} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-on-surface/60">مخزن الزجاجيات</p>
              <p className="text-lg font-black text-primary font-mono tabular-nums">
                {metrics.glasswareTypes} صنف · {metrics.glasswareUnits} قطعة
              </p>
            </div>
          </div>
          <ArrowLeft size={16} className="text-primary shrink-0 group-hover:-translate-x-0.5 transition-transform" />
        </button>

        <button
          type="button"
          onClick={() => navigate(ROUTES.SAFETY_HUB)}
          className="p-5 rounded-2xl bg-surface-container-lowest border border-outline/10 hover:border-primary/40 transition-all text-start flex items-center justify-between gap-3 cursor-pointer group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
              <ShieldAlert size={22} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-on-surface/60">بلاغات السلامة المفتوحة</p>
              <p className="text-lg font-black text-primary font-mono tabular-nums">
                {metrics.openIncidents} بلاغ
              </p>
            </div>
          </div>
          <ArrowLeft size={16} className="text-primary shrink-0 group-hover:-translate-x-0.5 transition-transform" />
        </button>

        <button
          type="button"
          onClick={() => navigate(ROUTES.BUDGET_PURCHASES)}
          className="p-5 rounded-2xl bg-surface-container-lowest border border-outline/10 hover:border-primary/40 transition-all text-start flex items-center justify-between gap-3 cursor-pointer group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-blue-600/10 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0">
              <Wallet size={22} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-on-surface/60">طلبيات التزويد والشراء</p>
              <p className="text-lg font-black text-primary font-mono tabular-nums">
                {metrics.purchaseOrdersCount} طلبية ({metrics.totalBudgetOrders.toLocaleString('ar-DZ')} دج)
              </p>
            </div>
          </div>
          <ArrowLeft size={16} className="text-primary shrink-0 group-hover:-translate-x-0.5 transition-transform" />
        </button>
      </div>

      <div className="bg-surface-container-lowest rounded-2xl border border-outline/10 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <BarChart3 size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-primary">توزيع مكونات المخزون وحالتها</h2>
              <p className="text-xs text-on-surface/60">مقارنة كمية بين التجهيزات السليمة، الأعطال، الكواشف، والزجاجيات</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate(ROUTES.DASHBOARD_LAB_HEALTH)}
              className="px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-primary/10 text-primary text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
            >
              تفاصيل صحة المخبر
            </button>
            <button
              type="button"
              onClick={() => navigate(ROUTES.INVENTORY_REORDER)}
              className="px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-primary/10 text-primary text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
            >
              مقترحات التموين
            </button>
          </div>
        </div>

        <div className="h-72 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={inventoryBreakdownChart} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(val) => [`${val ?? 0}`, 'العدد']}
                contentStyle={{ borderRadius: '12px', fontSize: '12px', direction: 'rtl' }}
              />
              <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={52}>
                {inventoryBreakdownChart.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="pt-3 border-t border-outline/10 flex flex-wrap items-center justify-between gap-3 text-xs text-on-surface/70">
          <span className="inline-flex items-center gap-1.5">
            <Microscope size={14} className="text-primary" />
            <span>التقارير اليومية المسجلة: <strong className="font-mono tabular-nums text-primary">{metrics.dailyReportsCount}</strong> (الموقعة: <strong className="font-mono tabular-nums text-primary">{metrics.signedReports}</strong>)</span>
          </span>
          <button
            type="button"
            onClick={() => navigate(ROUTES.INVENTORY_AUDIT_TRAIL)}
            className="text-primary font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>معاينة سجل تدقيق المخزون</span>
            <ArrowLeft size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
