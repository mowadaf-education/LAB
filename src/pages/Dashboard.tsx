import React, { useState, useEffect, useRef, useMemo } from 'react';
import { logger } from '../services/loggingService';
import { useSchool } from '../context/SchoolContext';
import { onSnapshot, doc, writeBatch, serverTimestamp, getDocs } from 'firebase/firestore';
import { db, getUserCollection, auth, authPersistenceReady, isProjectOwner } from '../firebase';
import { attachAuthStateObserver } from '../utils/authPersistence';
import { useNavigate } from 'react-router-dom';
import { useRegisterPageAi } from '../context/PageAiContext';
import { useRegisterPageActions } from '../context/PageActionsContext';
import { ensureApiKey, getEquipmentIntelligence } from '../services/geminiService';
import {
  exportComprehensiveProjectExcel,
  exportComprehensiveProjectJson,
  importComprehensiveProjectFile,
} from '../services/comprehensiveDataTransferService';
import { useFirestoreCollection } from '../hooks/useFirestoreCollection';
import { LabReservation } from '../lib/api/labSchedule';
import { GlasswareItem } from '../lib/api/glassware';
import {
  FileText,
  FlaskConical,
  Beaker,
  BookOpen,
  ShieldAlert,
  AlertTriangle,
  Hammer,
  ArrowLeft,
  CheckCircle2,
  Database,
  Atom,
  Settings,
  ShieldCheck,
  BarChart3,
  Microscope,
  ArrowUpRight,
  FileCheck,
  Wallet,
  FileSpreadsheet,
  LayoutDashboard,
  Activity,
  UserCheck,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Helmet } from 'react-helmet-async';
import { cn, resolveActiveLabRank } from '../lib/utils';
import { ROUTES } from '../config/routes';
import { useUserRole } from '../context/UserRoleContext';
import { isRouteAllowedForRole } from '../config/permissions';
import { SavedReport } from '../types/reports';
import {
  PeriodicReportRecord,
  RecentDailyReportCard,
  summarizeDailyReports,
  summarizePeriodicReports,
} from '../utils/reportsArchiveUtils';
import { DashboardHero, DashboardQuickAction } from './dashboard/DashboardHero';
import {
  DashboardAlertItem,
  DashboardAlertsPanel,
  DashboardCounts,
} from './dashboard/DashboardAlertsPanel';
import { DashboardAnalytics } from './dashboard/DashboardAnalytics';

interface ChemicalItem {
  id: string;
  nameAr?: string;
  nameEn?: string;
  quantity?: number;
  unit?: string;
  expiryDate?: string;
  hazardClass?: string;
  shelf?: string;
}

interface EquipmentItem {
  id: string;
  name?: string;
  type?: string;
  status?: string;
  serialNumber?: string;
  location?: string;
}

interface SafetyIncidentItem {
  id: string;
  title?: string;
  severity?: string;
  date?: string;
  status?: string;
}

interface GraphDataPoint {
  name: string;
  count: number;
}

export default function Dashboard() {
  const { schoolId, jobTitle, schoolName, directorate, academicYear } = useSchool();
  const { currentRole, roleConfig, userProfile } = useUserRole();
  const activeLabRank = resolveActiveLabRank(userProfile?.grade, jobTitle);
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDateAr, setCurrentDateAr] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('fr-DZ', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setCurrentDateAr(now.toLocaleDateString('ar-DZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Strict role enforcement: If role is not lab_manager, redirect to their dedicated portal
  useEffect(() => {
    if (currentRole && currentRole !== 'lab_manager') {
      const target = roleConfig?.defaultPath;
      if (target && target !== ROUTES.HOME) {
        navigate(target, { replace: true });
      }
    }
  }, [currentRole, roleConfig, navigate]);

  const todayArabicDay = useMemo(() => {
    const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    return days[new Date().getDay()];
  }, []);

  const [isImporting, setIsImporting] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const [isExportingJson, setIsExportingJson] = useState(false);
  const [isSmartUpdating, setIsSmartUpdating] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [isOwner, setIsOwner] = useState<boolean>(() => isProjectOwner(auth.currentUser));
  const [authUid, setAuthUid] = useState<string | null>(() => auth.currentUser?.uid || null);

  const [alertsTab, setAlertsTab] = useState<'all' | 'stock' | 'expiry' | 'maintenance' | 'incidents'>('all');
  const [chartView, setChartView] = useState<'weekly' | 'equipment'>('weekly');

  const [counts, setCounts] = useState<DashboardCounts>({
    reports: 0,
    dailyReports: 0,
    dailyReportsThisMonth: 0,
    signedDailyReports: 0,
    dailySessionsTotal: 0,
    equipment: 0,
    functionalEquip: 0,
    chemicals: 0,
    teachers: 0,
    incidents: 0,
    lowStock: 0,
    brokenEquip: 0,
    experiments: 0,
    expiringSoon: 0,
  });

  const [graphData, setGraphData] = useState<GraphDataPoint[]>([]);
  const [recentDailyReports, setRecentDailyReports] = useState<RecentDailyReportCard[]>([]);
  const [latestPeriodicInfo, setLatestPeriodicInfo] = useState<{ title: string; dateStr: string } | null>(null);
  const [lowStockItems, setLowStockItems] = useState<ChemicalItem[]>([]);
  const [expiringItems, setExpiringItems] = useState<ChemicalItem[]>([]);
  const [brokenItems, setBrokenItems] = useState<EquipmentItem[]>([]);
  const [incidentList, setIncidentList] = useState<SafetyIncidentItem[]>([]);

  // Fetch Lab Schedule & Glassware Inventory from Firestore
  const { data: rawReservations, loading: scheduleLoading } =
    useFirestoreCollection<LabReservation>('lab_schedule');

  const { data: rawGlassware } =
    useFirestoreCollection<GlasswareItem>('glassware_inventory');

  const glasswareStats = useMemo(() => {
    const list = Array.isArray(rawGlassware) ? rawGlassware : [];
    const totalTypes = list.length;
    const totalUnits = list.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
    const issueCount = list.filter((item) => item.status && item.status !== 'جيدة').length;
    return { totalTypes, totalUnits, issueCount };
  }, [rawGlassware]);

  const todaySessions = useMemo(() => {
    if (!Array.isArray(rawReservations)) return [];
    return rawReservations.filter((r) => r.day === todayArabicDay && r.status !== 'cancelled');
  }, [rawReservations, todayArabicDay]);

  useEffect(() => {
    setIsOwner(isProjectOwner(auth.currentUser));
    setAuthUid(auth.currentUser?.uid || null);
    return attachAuthStateObserver(
      auth,
      (u) => {
        setIsOwner(isProjectOwner(u));
        setAuthUid(u?.uid || null);
      },
      { persistenceReady: authPersistenceReady }
    );
  }, []);

  // Firestore Subscriptions
  useEffect(() => {
    if (!authUid) {
      return;
    }

    const unsubReports = onSnapshot(getUserCollection(schoolId, 'reports'), (snap) => {
      const periodicDocs = snap.docs.map((d) => ({ id: d.id, ...d.data() } as PeriodicReportRecord));
      const summary = summarizePeriodicReports(periodicDocs);
      setCounts((prev) => ({ ...prev, reports: summary.totalCount }));
      setLatestPeriodicInfo(
        summary.latestTitle ? { title: summary.latestTitle, dateStr: summary.latestDateStr } : null
      );
    }, (err) => logger.warn('Dashboard: Failed to load periodic reports', err));

    const unsubDailyReports = onSnapshot(getUserCollection(schoolId, 'daily_reports'), (snap) => {
      const dailyDocs = snap.docs.map((d) => ({ id: d.id, ...d.data() } as SavedReport));
      const summary = summarizeDailyReports(dailyDocs);
      setCounts((prev) => ({
        ...prev,
        dailyReports: summary.totalCount,
        dailyReportsThisMonth: summary.thisMonthCount,
        signedDailyReports: summary.signedCount,
        dailySessionsTotal: summary.totalSessions,
      }));
      setRecentDailyReports(summary.recent);
    }, (err) => logger.warn('Dashboard: Failed to load daily reports', err));

    const unsubExps = onSnapshot(getUserCollection(schoolId, 'experiment_logs'), (snap) => {
      setCounts((prev) => ({ ...prev, experiments: snap.size }));

      const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
      const stats = days.map((day) => ({ name: day, count: 0 }));

      snap.docs.forEach((docSnap) => {
        const rawDate = docSnap.data().date;
        const d = rawDate?.toDate?.() || (rawDate ? new Date(rawDate) : null);
        if (d && !isNaN(d.getTime())) {
          const dayName = d.toLocaleDateString('ar-DZ', { weekday: 'long' });
          const idx = days.indexOf(dayName);
          if (idx !== -1) stats[idx].count++;
        }
      });
      setGraphData(stats);
    }, (err) => logger.warn('Dashboard: Failed to load experiment logs', err));

    const unsubEquip = onSnapshot(getUserCollection(schoolId, 'equipment'), (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() } as EquipmentItem));
      const broken = items.filter((d) => ['broken', 'maintenance'].includes(d.status || ''));
      const functional = items.filter((d) => d.status === 'functional');

      setCounts((prev) => ({
        ...prev,
        equipment: snap.size,
        brokenEquip: broken.length,
        functionalEquip: functional.length || snap.size - broken.length,
      }));
      setBrokenItems(broken.slice(0, 6));
    }, (err) => logger.warn('Dashboard: Failed to load equipment', err));

    const unsubChem = onSnapshot(getUserCollection(schoolId, 'chemicals'), (snap) => {
      const today = new Date();
      const nextMonth = new Date();
      nextMonth.setDate(today.getDate() + 30);

      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() } as ChemicalItem));
      const low = items.filter((d) => (d.quantity || 0) < 10);

      const expiring = items.filter((d) => {
        if (!d.expiryDate) return false;
        const expDate = new Date(d.expiryDate);
        return expDate > today && expDate <= nextMonth;
      });

      setCounts((prev) => ({
        ...prev,
        chemicals: snap.size,
        lowStock: low.length,
        expiringSoon: expiring.length,
      }));
      setLowStockItems(low.slice(0, 6));
      setExpiringItems(expiring.slice(0, 6));
    }, (err) => logger.warn('Dashboard: Failed to load chemicals', err));

    const unsubTeachers = onSnapshot(getUserCollection(schoolId, 'teachers'), (snap) => {
      setCounts((prev) => ({ ...prev, teachers: snap.size }));
    }, (err) => logger.warn('Dashboard: Failed to load teachers', err));

    const unsubIncidents = onSnapshot(getUserCollection(schoolId, 'safety_incidents'), (snap) => {
      setCounts((prev) => ({ ...prev, incidents: snap.size }));
      const incs = snap.docs.map((d) => ({ id: d.id, ...d.data() } as SafetyIncidentItem));
      setIncidentList(incs.slice(0, 6));
    }, (err) => {
      logger.warn('Dashboard: Failed to load incidents', err);
    });

    return () => {
      unsubReports();
      unsubDailyReports();
      unsubExps();
      unsubEquip();
      unsubChem();
      unsubTeachers();
      unsubIncidents();
    };
  }, [schoolId, authUid]);

  const labReadinessPercent = useMemo(() => {
    if (counts.equipment === 0) return 100;
    const rate = Math.round((counts.functionalEquip / counts.equipment) * 100);
    return Math.min(Math.max(rate, 0), 100);
  }, [counts.equipment, counts.functionalEquip]);

  const equipmentStatusData = useMemo(() => {
    const functional = counts.functionalEquip || Math.max(counts.equipment - counts.brokenEquip, 0);
    const broken = counts.brokenEquip;
    return [
      { name: 'جاهز وسليم', value: functional, color: '#2b3d22' },
      { name: 'بحاجة صيانة أو تعطل', value: broken, color: '#dc2626' },
    ];
  }, [counts.functionalEquip, counts.equipment, counts.brokenEquip]);

  const activeAlerts = useMemo(() => {
    const list: DashboardAlertItem[] = [];

    lowStockItems.forEach((item) => {
      list.push({
        id: `low-${item.id}`,
        title: item.nameAr || 'مادة كيميائية',
        detail: `الكمية المتبقية: ${item.quantity ?? 0} ${item.unit || 'وحدة'} (أقل من الحد الأدنى)`,
        category: 'stock',
        typeLabel: 'نقص مخزون',
        severity: 'error',
        actionLabel: 'تعديل المخزون',
        actionPath: ROUTES.CHEMICALS,
      });
    });

    expiringItems.forEach((item) => {
      list.push({
        id: `exp-${item.id}`,
        title: item.nameAr || 'مادة كيميائية',
        detail: `تاريخ الانتهاء: ${item.expiryDate || 'قريب جداً'}`,
        category: 'expiry',
        typeLabel: 'قرب انتهاء',
        severity: 'warning',
        actionLabel: 'فحص المادة',
        actionPath: ROUTES.CHEMICALS,
      });
    });

    brokenItems.forEach((item) => {
      list.push({
        id: `brk-${item.id}`,
        title: item.name || 'جهاز مخبري',
        detail: `الرقم: ${item.serialNumber || 'غير محدد'} · الموقع: ${item.location || 'المخبر'}`,
        category: 'maintenance',
        typeLabel: 'عطل وصيانة',
        severity: 'error',
        actionLabel: 'سجل الصيانة',
        actionPath: ROUTES.MAINTENANCE,
      });
    });

    incidentList.forEach((item) => {
      list.push({
        id: `inc-${item.id}`,
        title: item.title || 'حادث سلامة مسجل',
        detail: `التاريخ: ${item.date || 'اليوم'} · الشدة: ${item.severity || 'متوسط'}`,
        category: 'incidents',
        typeLabel: 'بلاغ سلامة',
        severity: 'warning',
        actionLabel: 'سجل الحوادث',
        actionPath: ROUTES.SAFETY,
      });
    });

    if (alertsTab === 'all') return list;
    return list.filter((a) => a.category === alertsTab);
  }, [lowStockItems, expiringItems, brokenItems, incidentList, alertsTab]);

  const handleImportProjectData = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    try {
      const summary = await importComprehensiveProjectFile(file, schoolId, {
        strategy: 'merge_by_id',
      });
      setNotification({
        message: `تم الاستيراد الشامل بنجاح: ${summary.totalWritten} سجل عبر ${summary.sectionsUpdated} قسماً من بيانات المشروع.`,
        type: 'success',
      });
      setTimeout(() => setNotification(null), 5000);
    } catch (error) {
      logger.error('Error in comprehensive import:', error);
      setNotification({
        message:
          error instanceof Error && error.message
            ? error.message
            : 'حدث خطأ أثناء استيراد الملف. تأكد أنه ملف Excel أو JSON صالح.',
        type: 'error',
      });
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleExportComprehensiveExcel = async () => {
    setIsExportingExcel(true);
    try {
      const result = await exportComprehensiveProjectExcel(
        {
          schoolId,
          schoolName,
          directorate,
          academicYear,
          exportedBy: userProfile?.name || userProfile?.email || auth.currentUser?.email || activeLabRank,
        },
        { includeEmptySheets: true }
      );
      setNotification({
        message: `تم تصدير مصنف Excel الشامل (${result.exportedSheetsCount} ورقة عمل · ${result.totalRows} سجل) بدون استثناء!`,
        type: 'success',
      });
      setTimeout(() => setNotification(null), 5000);
    } catch (error) {
      logger.error('Error exporting comprehensive Excel:', error);
      setNotification({
        message: 'حدث خطأ أثناء تصدير بيانات المشروع بصيغة Excel. يرجى التحقق من الاتصال والصلاحيات.',
        type: 'error',
      });
    } finally {
      setIsExportingExcel(false);
    }
  };

  const handleExportComprehensiveJson = async () => {
    setIsExportingJson(true);
    try {
      const result = await exportComprehensiveProjectJson({
        schoolId,
        schoolName,
        directorate,
        academicYear,
        exportedBy: userProfile?.name || userProfile?.email || auth.currentUser?.email || activeLabRank,
      });
      setNotification({
        message: `تم حفظ النسخة الاحتياطية الكاملة JSON (${result.totalRecords} سجل · ${result.approxKb} KB) شاملة كل الإعدادات والمرفقات.`,
        type: 'success',
      });
      setTimeout(() => setNotification(null), 5000);
    } catch (error) {
      logger.error('Error exporting comprehensive JSON:', error);
      setNotification({
        message: 'حدث خطأ أثناء تصدير النسخة الكاملة JSON. يرجى التحقق من الاتصال والصلاحيات.',
        type: 'error',
      });
    } finally {
      setIsExportingJson(false);
    }
  };

  const handleSmartUpdate = async () => {
    const hasKey = await ensureApiKey();
    if (!hasKey) {
      setNotification({ message: 'يرجى اختيار مفتاح API الخاص بك لاستخدام ميزة التحديث الذكي.', type: 'error' });
      return;
    }

    setIsSmartUpdating(true);
    try {
      const equipSnap = await getDocs(getUserCollection(schoolId, 'equipment'));
      const chemSnap = await getDocs(getUserCollection(schoolId, 'chemicals'));

      const items = [
        ...equipSnap.docs.map((d) => ({ id: d.id, collection: 'equipment', ...(d.data() as any) })),
        ...chemSnap.docs.map((d) => ({ id: d.id, collection: 'chemicals', ...(d.data() as any) })),
      ];

      if (items.length === 0) {
        setNotification({ message: 'لا توجد تجهيزات لتحديثها.', type: 'error' });
        return;
      }

      const CHUNK_SIZE = 10;
      for (let i = 0; i < items.length; i += CHUNK_SIZE) {
        const chunk = items.slice(i, i + CHUNK_SIZE);
        const itemsToProcess = chunk.map((item: any) => ({ id: item.id, name: item.name || item.nameAr }));

        const enrichedData = await getEquipmentIntelligence(itemsToProcess);
        if (!enrichedData) {
          throw new Error('فشل الحصول على بيانات الذكاء الاصطناعي.');
        }

        const batch = writeBatch(db);
        enrichedData.forEach((update: any) => {
          const originalItem = items.find((it: any) => it.id === update.id);
          const collectionName = originalItem?.collection || 'equipment';
          const docRef = doc(getUserCollection(schoolId, collectionName), update.id);
          batch.update(docRef, {
            smartNameAr: update.smartNameAr,
            smartDescriptionAr: update.smartDescriptionAr,
            imageKeyword: update.imageKeyword,
            lastSmartUpdate: serverTimestamp(),
          });
        });
        await batch.commit();

        if (i + CHUNK_SIZE < items.length) {
          await new Promise((r) => setTimeout(r, 4000));
        }
      }

      setNotification({ message: 'تم التحديث الذكي للمخزون والمعرفات بنجاح!', type: 'success' });
      setTimeout(() => setNotification(null), 4000);
    } catch (error) {
      logger.error('Error in smart update:', error);
      setNotification({ message: 'حدث خطأ أثناء التحديث الذكي. يرجى المحاولة لاحقاً.', type: 'error' });
    } finally {
      setIsSmartUpdating(false);
    }
  };

  const coreModules = useMemo(() => {
    const list = [
      {
        title: 'نظرة عامة على المخابر',
        desc: 'مؤشرات الأداء الرئيسية (KPIs)، إحصائيات التجهيزات، واتجاهات النمو المخبري.',
        count: 'نظرة تنفيذية',
        icon: LayoutDashboard,
        path: ROUTES.DASHBOARD_OVERVIEW,
      },
      {
        title: 'صحة المخابر',
        desc: 'حالة التوافق المخبري، تقارير صيانة التجهيزات، ومؤشرات الأمان الفني.',
        count: 'مراقبة تقنية',
        icon: Activity,
        path: ROUTES.DASHBOARD_LAB_HEALTH,
      },
      {
        title: 'نشاط الأساتذة',
        desc: 'متابعة وتيرة التجارب، استخدام الموارد، ومشاركة الأساتذة في الأنشطة التطبيقية.',
        count: 'متابعة بيداغوجية',
        icon: UserCheck,
        path: ROUTES.DASHBOARD_TEACHER_ACTIVITY,
      },
      {
        title: 'الجرد والمخزون',
        desc: 'إدارة الكواشف الكيميائية، مخزن الزجاجيات، الأجهزة، بطاقات الجرد، ومصفوفات التوافق المخبري.',
        count: `${counts.chemicals + counts.equipment + glasswareStats.totalTypes} صنف`,
        icon: Database,
        path: ROUTES.INVENTORY_DASHBOARD,
      },
      {
        title: 'المتابعة البيداغوجية',
        desc: 'تسيير جدول استعمال المخابر، الأساتذة، الأفواج، والتجارب المخبرية المنفذة.',
        count: `${counts.experiments} تجربة`,
        icon: BookOpen,
        path: ROUTES.PEDAGOGICAL_DASHBOARD,
      },
      {
        title: 'الأمن والسلامة المخبرية',
        desc: 'إدارة المخاطر والنفايات، بروتوكولات الطوارئ والإسعافات الأولية وتتبع الحوادث.',
        count: `${counts.incidents} بلاغ`,
        icon: ShieldAlert,
        path: ROUTES.SAFETY_HUB,
      },
      {
        title: 'الموارد العلمية والمحاكاة',
        desc: 'الجدول الدوري التفاعلي، المحاكاة الفيزيائية، النماذج ثلاثية الأبعاد والمجهر الافتراضي.',
        count: 'أدوات علمية',
        icon: Atom,
        path: ROUTES.SCIENTIFIC_HUB,
      },
      {
        title: 'التقارير الإحصائية والأرشيف',
        desc: 'توليد التقارير الدورية الإحصائية، أرشفة السجلات الرسمية، واستعراض التقارير اليومية.',
        count: `${counts.reports} دوري · ${counts.dailyReports} يومي`,
        icon: BarChart3,
        path: ROUTES.ARCHIVE,
      },
      {
        title: 'الإدارة والإعدادات',
        desc: 'إعدادات المؤسسة، الميزانية والمشتريات، النماذج الإدارية، ونسخ قواعد البيانات.',
        count: 'مركز التحكم',
        icon: Settings,
        path: ROUTES.SETTINGS_HUB,
      },
      ...(isOwner
        ? [
            {
              title: 'لوحة الإدارة المركزية',
              desc: 'التحكم الشامل في المستخدمين، الصلاحيات المتقدمة، وسجلات النظام الكاملة.',
              count: 'مالك المشروع',
              icon: ShieldCheck,
              path: ROUTES.ADMIN,
            },
          ]
        : []),
    ];
    return list.filter((item) => (item.path === ROUTES.ADMIN ? isOwner : isRouteAllowedForRole(currentRole, item.path)));
  }, [counts.chemicals, counts.equipment, counts.experiments, counts.incidents, counts.reports, counts.dailyReports, glasswareStats.totalTypes, isOwner, currentRole]);

  const quickActions: DashboardQuickAction[] = useMemo(() => {
    const allActions: DashboardQuickAction[] = [
      { title: 'مخزن الزجاجيات', icon: Beaker, path: ROUTES.GLASSWARE_STORE },
      { title: 'المخزن الكيميائي', icon: FlaskConical, path: ROUTES.CHEMICALS },
      { title: 'بطاقات الجرد', icon: Database, path: ROUTES.INVENTORY_CARDS },
      { title: 'تحرير تقرير يومي', icon: FileText, path: ROUTES.DAILY_REPORT },
      { title: 'تسجيل تجربة مخبرية', icon: Microscope, path: ROUTES.LAB_EXPERIMENTS },
      { title: 'سجل صيانة وأعطال', icon: Hammer, path: ROUTES.MAINTENANCE },
      { title: 'طلب إعارة أجهزة', icon: ArrowUpRight, path: ROUTES.LOAN_REQUEST },
      { title: 'بروتوكولات السلامة', icon: ShieldCheck, path: ROUTES.SAFETY_HUB },
      { title: 'التقارير السنوية', icon: BarChart3, path: ROUTES.REPORTS },
      { title: 'الميزانية والمشتريات', icon: Wallet, path: ROUTES.BUDGET_PURCHASES },
      { title: 'التشريع المدرسي', icon: FileCheck, path: ROUTES.SCHOOL_LEGISLATION },
      { title: 'وثائق الإدارة', icon: FileSpreadsheet, path: ROUTES.ADMIN_TEMPLATES },
    ];
    return allActions.filter((action) => isRouteAllowedForRole(currentRole, action.path));
  }, [currentRole]);

  useRegisterPageAi({
    pageId: 'dashboard-home',
    titleAr: 'لوحة القيادة الرئيسية',
    snapshotSummary: useMemo(
      () => ({
        schoolName,
        academicYear,
        counts,
        labReadinessPercent,
        glasswareStats,
        todaySessionsCount: todaySessions.length,
        lowStockSample: lowStockItems.slice(0, 5).map((c) => ({ name: c.nameAr || c.nameEn, qty: c.quantity, unit: c.unit })),
        expiringSample: expiringItems.slice(0, 5).map((c) => ({ name: c.nameAr, expiryDate: c.expiryDate })),
        brokenEquipSample: brokenItems.slice(0, 5).map((e) => ({ name: e.name, status: e.status, location: e.location })),
        incidentsSample: incidentList.slice(0, 5).map((i) => ({ title: i.title, severity: i.severity, status: i.status })),
        latestPeriodicInfo,
      }),
      [
        schoolName,
        academicYear,
        counts,
        labReadinessPercent,
        glasswareStats,
        todaySessions.length,
        lowStockItems,
        expiringItems,
        brokenItems,
        incidentList,
        latestPeriodicInfo,
      ]
    ),
  });

  useRegisterPageActions({
    pageId: 'dashboard-home',
    title: 'مركز القيادة والتحكم للمخابر',
    subtitle: 'التقرير الإحصائي العام لحالة المخابر والمخزون والنشاطات',
    onExportExcel: handleExportComprehensiveExcel,
    exportExcelLabel: 'تصدير Excel شامل للمشروع',
    onExportJson: handleExportComprehensiveJson,
    exportJsonLabel: 'نسخة JSON كاملة للمشروع',
    onImportFile: () => fileInputRef.current?.click(),
    importLabel: 'استيراد شامل (Excel / JSON)',
    isImporting,
    isExporting: isExportingExcel || isExportingJson,
  });

  return (
    <div className="space-y-10 max-w-7xl mx-auto px-4 sm:px-6 pb-24 rtl font-sans" dir="rtl">
      <Helmet>
        <title>مركز قيادة المخابر | الأرضية الرقمية للمخابر المدرسية</title>
      </Helmet>

      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={cn(
              "fixed top-6 left-1/2 -translate-x-1/2 z-[100] px-6 py-3.5 rounded-xl shadow-xl flex items-center gap-3 border",
              notification.type === 'success'
                ? "bg-primary text-on-primary border-primary-container"
                : "bg-error text-white border-red-700"
            )}
          >
            {notification.type === 'success' ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
            <span className="font-bold text-sm">{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <DashboardHero
        currentDateAr={currentDateAr}
        currentTime={currentTime}
        fileInputRef={fileInputRef}
        onImportData={handleImportProjectData}
        onSmartUpdate={handleSmartUpdate}
        isSmartUpdating={isSmartUpdating}
        activeLabRank={activeLabRank}
        corps={userProfile?.corps}
        institution={userProfile?.institution}
        directorate={userProfile?.directorate}
        commune={userProfile?.commune}
        quickActions={quickActions}
        onNavigate={navigate}
      />

      <DashboardAlertsPanel
        alertsTab={alertsTab}
        onAlertsTabChange={setAlertsTab}
        activeAlerts={activeAlerts}
        counts={counts}
        labReadinessPercent={labReadinessPercent}
        glasswareStats={glasswareStats}
        latestPeriodicInfo={latestPeriodicInfo}
        onNavigate={navigate}
      />

      <DashboardAnalytics
        todayArabicDay={todayArabicDay}
        scheduleLoading={scheduleLoading}
        todaySessions={todaySessions}
        chartView={chartView}
        onChartViewChange={setChartView}
        graphData={graphData}
        equipmentStatusData={equipmentStatusData}
        counts={counts}
        labReadinessPercent={labReadinessPercent}
        recentDailyReports={recentDailyReports}
        onNavigate={navigate}
      />

      {/* ── 7. Core Operational Modules Grid ────────────────────────────── */}
      <section aria-label="الأقسام والمراكز المتخصصة" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-on-surface/60 uppercase tracking-wider">
            المراكز والوحدات الوظيفية للمخبر
          </h2>
          <span className="text-xs text-on-surface/60">تنظيم شامل لكافة مفاصل العمل المخبري</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {coreModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.title}
                onClick={() => navigate(mod.path)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter') navigate(mod.path); }}
                className="p-6 rounded-2xl bg-surface-container-lowest border border-outline/10 hover:border-primary/40 hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-colors">
                      <Icon size={24} />
                    </div>
                    <span className="text-xs font-bold text-primary font-mono tabular-nums px-2.5 py-1 rounded-md bg-surface-container-low">
                      {mod.count}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-primary mb-1 group-hover:text-primary-container transition-colors">
                    {mod.title}
                  </h3>
                  <p className="text-xs text-on-surface/70 leading-relaxed font-medium">
                    {mod.desc}
                  </p>
                </div>

                <div className="pt-4 mt-6 border-t border-outline/5 flex items-center justify-between text-xs font-bold text-primary">
                  <span>فتح القسم</span>
                  <div className="w-7 h-7 rounded-full bg-primary/5 flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-all">
                    <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
