import React, { useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  ShieldCheck,
  AlertTriangle,
  Wrench,
  CheckCircle,
  ArrowLeft,
  FlaskConical,
  Beaker,
  ShieldAlert,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../config/routes';
import { useFirestoreCollection } from '../hooks/useFirestoreCollection';
import { GlasswareItem } from '../lib/api/glassware';
import { useRegisterPageAi } from '../context/PageAiContext';
import { useSchool } from '../context/SchoolContext';
import { cn } from '../lib/utils';

interface EquipmentDoc {
  id: string;
  name?: string;
  status?: string;
  location?: string;
  serialNumber?: string;
}

interface ChemicalDoc {
  id: string;
  nameAr?: string;
  quantity?: number;
  minStock?: number;
  unit?: string;
  expiryDate?: string;
  hazardClass?: string;
  shelf?: string;
}

interface IncidentDoc {
  id: string;
  title?: string;
  severity?: string;
  status?: string;
  date?: string;
}

export default function DashboardLabHealth() {
  const navigate = useNavigate();
  const { schoolName } = useSchool();

  const { data: equipment, loading: equipLoading } = useFirestoreCollection<EquipmentDoc>('equipment');
  const { data: chemicals, loading: chemLoading } = useFirestoreCollection<ChemicalDoc>('chemicals');
  const { data: glassware } = useFirestoreCollection<GlasswareItem>('glassware_inventory');
  const { data: incidents } = useFirestoreCollection<IncidentDoc>('safety_incidents');

  const healthSummary = useMemo(() => {
    const now = new Date();
    const thirtyDaysLater = new Date();
    thirtyDaysLater.setDate(now.getDate() + 30);

    const brokenEquipList = equipment.filter((e) => ['broken', 'maintenance'].includes(e.status || ''));
    const functionalCount = Math.max(equipment.length - brokenEquipList.length, 0);
    const readinessPercent =
      equipment.length > 0 ? Math.round((functionalCount / equipment.length) * 100) : 100;

    const expiringOrExpired = chemicals.filter((c) => {
      if (!c.expiryDate) return false;
      const d = new Date(c.expiryDate);
      return !Number.isNaN(d.getTime()) && d <= thirtyDaysLater;
    });

    const lowStockChems = chemicals.filter((c) => Number(c.quantity ?? 0) < Number(c.minStock ?? 10));

    // Check shelf co-location hazard warning (multiple distinct hazard classes on same shelf)
    const shelfHazards = new Map<string, Set<string>>();
    chemicals.forEach((c) => {
      const shelf = (c.shelf || '').trim();
      const hazard = (c.hazardClass || '').trim();
      if (shelf && hazard && hazard !== 'آمن' && hazard !== 'none') {
        if (!shelfHazards.has(shelf)) shelfHazards.set(shelf, new Set());
        shelfHazards.get(shelf)!.add(hazard);
      }
    });
    const incompatibleShelves = Array.from(shelfHazards.entries())
      .filter(([, hazards]) => hazards.size > 1)
      .map(([shelf, hazards]) => ({ shelf, hazards: Array.from(hazards) }));

    const damagedGlassware = glassware.filter((g) => g.status && g.status !== 'جيدة');
    const openIncidents = incidents.filter((i) => i.status !== 'resolved' && i.status !== 'closed');

    const storageWarningsCount = expiringOrExpired.length + incompatibleShelves.length;
    const maintenanceNeededCount = brokenEquipList.length + damagedGlassware.length;

    return {
      readinessPercent,
      functionalCount,
      totalEquip: equipment.length,
      brokenEquipList,
      damagedGlassware,
      expiringOrExpired,
      lowStockChems,
      incompatibleShelves,
      openIncidents,
      storageWarningsCount,
      maintenanceNeededCount,
    };
  }, [equipment, chemicals, glassware, incidents]);

  useRegisterPageAi({
    pageId: 'dashboard-lab-health',
    titleAr: 'صحة المخبر وتوافق السلامة',
    snapshotSummary: useMemo(
      () => ({
        schoolName,
        readinessPercent: healthSummary.readinessPercent,
        storageWarningsCount: healthSummary.storageWarningsCount,
        maintenanceNeededCount: healthSummary.maintenanceNeededCount,
        openIncidentsCount: healthSummary.openIncidents.length,
        lowStockCount: healthSummary.lowStockChems.length,
      }),
      [schoolName, healthSummary]
    ),
  });

  const isLoading = equipLoading || chemLoading;

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 pb-16 rtl font-sans" dir="rtl">
      <Helmet>
        <title>صحة المخبر وتوافق السلامة</title>
      </Helmet>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-primary">صحة المخبر وتوافق السلامة</h1>
          <p className="text-sm text-on-surface/70 mt-1">
            متابعة حية لنسبة جاهزية الأجهزة، تنبيهات التخزين الكيميائي، والصيانة الوقائية.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate(ROUTES.SAFETY_HUB)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-container-lowest border border-outline/15 hover:border-primary/40 text-xs font-bold text-primary transition-colors self-start sm:self-auto cursor-pointer whitespace-nowrap"
        >
          <ShieldAlert size={15} />
          <span>مركز الأمن والسلامة ({healthSummary.openIncidents.length})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-6 rounded-2xl bg-surface-container-lowest border border-outline/10 flex flex-col justify-between">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'w-12 h-12 rounded-xl flex items-center justify-center',
                healthSummary.readinessPercent >= 80
                  ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
              )}
            >
              <ShieldCheck size={24} />
            </div>
            <div>
              <p className="text-xs text-on-surface/60">الجاهزية الكلية للعتاد</p>
              <p className="text-2xl font-black text-primary font-mono tabular-nums">
                {isLoading ? '...' : `${healthSummary.readinessPercent}%`}
              </p>
            </div>
          </div>
          <p
            className={cn(
              'text-xs mt-4 flex items-center gap-1 font-medium',
              healthSummary.readinessPercent >= 80
                ? 'text-emerald-700 dark:text-emerald-300'
                : 'text-amber-700 dark:text-amber-300'
            )}
          >
            <CheckCircle size={14} />
            <span>
              {healthSummary.totalEquip === 0
                ? 'لا توجد أجهزة مسجلة بعد'
                : `${healthSummary.functionalCount} من ${healthSummary.totalEquip} جهاز جاهز للتشغيل`}
            </span>
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-surface-container-lowest border border-outline/10 flex flex-col justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300 flex items-center justify-center">
              <AlertTriangle size={24} />
            </div>
            <div>
              <p className="text-xs text-on-surface/60">تحذيرات التخزين والصلاحية</p>
              <p className="text-2xl font-black text-amber-700 dark:text-amber-300 font-mono tabular-nums">
                {isLoading ? '...' : healthSummary.storageWarningsCount}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate(ROUTES.CHEMICAL_STORAGE)}
            className="text-xs text-primary font-bold mt-4 flex items-center gap-1 hover:underline cursor-pointer"
          >
            <span>فحص مصفوفة التوافق والتخزين</span>
            <ArrowLeft size={14} />
          </button>
        </div>

        <div className="p-6 rounded-2xl bg-surface-container-lowest border border-outline/10 flex flex-col justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-error/10 text-error flex items-center justify-center">
              <Wrench size={24} />
            </div>
            <div>
              <p className="text-xs text-on-surface/60">أجهزة وزجاجيات بحاجة لصيانة/استبدال</p>
              <p className="text-2xl font-black text-error font-mono tabular-nums">
                {isLoading ? '...' : healthSummary.maintenanceNeededCount}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate(ROUTES.MAINTENANCE)}
            className="text-xs text-primary font-bold mt-4 flex items-center gap-1 hover:underline cursor-pointer"
          >
            <span>فتح سجل الصيانة والمعايرة</span>
            <ArrowLeft size={14} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Equipment & Glassware Maintenance List */}
        <div className="bg-surface-container-lowest rounded-2xl border border-outline/10 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-outline/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wrench size={18} className="text-error" />
              <h2 className="text-sm font-bold text-primary">أعطال التجهيزات والزجاجيات</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate(ROUTES.MAINTENANCE)}
              className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>معالجة الكل</span>
              <ArrowLeft size={13} />
            </button>
          </div>
          <div className="divide-y divide-outline/5">
            {healthSummary.brokenEquipList.length === 0 && healthSummary.damagedGlassware.length === 0 ? (
              <div className="p-6 text-center text-xs text-on-surface/60">
                لا توجد أعطال عتاد أو زجاجيات مكسورة مسجلة حالياً.
              </div>
            ) : (
              <>
                {healthSummary.brokenEquipList.slice(0, 5).map((item) => (
                  <div key={item.id} className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-primary truncate">{item.name || 'جهاز مخبري'}</p>
                      <p className="text-xs text-on-surface/60">
                        الموقع: {item.location || 'غير محدد'} · الرقم: {item.serialNumber || '—'}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-error/10 text-error text-[11px] font-bold shrink-0">
                      {item.status === 'broken' ? 'معطل' : 'في الصيانة'}
                    </span>
                  </div>
                ))}
                {healthSummary.damagedGlassware.slice(0, 4).map((glass) => (
                  <div key={glass.id} className="p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Beaker size={15} className="text-amber-600 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-primary truncate">{glass.nameAr}</p>
                        <p className="text-xs text-on-surface/60">الموقع: {glass.location || 'خزانة الزجاجيات'}</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-300 text-[11px] font-bold shrink-0">
                      {glass.status}
                    </span>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Chemical Expiry & Storage Compatibility Warnings */}
        <div className="bg-surface-container-lowest rounded-2xl border border-outline/10 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-outline/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FlaskConical size={18} className="text-amber-600" />
              <h2 className="text-sm font-bold text-primary">صلاحية المواد وتنبيهات الرفوف</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate(ROUTES.CHEMICALS)}
              className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>المخزن الكيميائي</span>
              <ArrowLeft size={13} />
            </button>
          </div>
          <div className="divide-y divide-outline/5">
            {healthSummary.expiringOrExpired.length === 0 && healthSummary.incompatibleShelves.length === 0 ? (
              <div className="p-6 text-center text-xs text-on-surface/60">
                كافة الكواشف ضمن مدة الصلاحية والتصنيف الآمن للتخزين.
              </div>
            ) : (
              <>
                {healthSummary.incompatibleShelves.map((entry) => (
                  <div key={entry.shelf} className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-primary">تداخل تصنيفات خطرة في الرف: {entry.shelf}</p>
                      <p className="text-xs text-on-surface/60">الفئات المتجاورة: {entry.hazards.join(' · ')}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-error/10 text-error text-[11px] font-bold shrink-0">
                      تعارض تخزين
                    </span>
                  </div>
                ))}
                {healthSummary.expiringOrExpired.slice(0, 5).map((chem) => (
                  <div key={chem.id} className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-primary truncate">{chem.nameAr || 'كاشف كيميائي'}</p>
                      <p className="text-xs text-on-surface/60">
                        تاريخ الانتهاء: <span className="font-mono tabular-nums">{chem.expiryDate}</span> · الكمية: {chem.quantity ?? 0} {chem.unit || ''}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-300 text-[11px] font-bold shrink-0">
                      انتهاء قريب
                    </span>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
