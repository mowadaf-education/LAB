import React, { useState, useEffect, useRef, useMemo } from 'react';
import { logger } from '../services/loggingService';
import { useSchool } from '../context/SchoolContext';
import { onSnapshot, doc, writeBatch, serverTimestamp, getDocs } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, getUserCollection, auth, isProjectOwner } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { ensureApiKey, getEquipmentIntelligence } from '../services/geminiService';
import { useSqlCollection } from '../hooks/useSqlCollection';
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
  Sparkles,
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
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Helmet } from 'react-helmet-async';
import { cn, resolveActiveLabRank } from '../lib/utils';
import { getEquipmentTypeLabel } from '../types/equipment';
import { classifyEquipmentType } from '../utils/equipmentCategory';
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
  const { schoolId, jobTitle } = useSchool();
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
  const [isSmartUpdating, setIsSmartUpdating] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [isOwner, setIsOwner] = useState<boolean>(() => isProjectOwner(auth.currentUser));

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
    useSqlCollection<LabReservation>('lab_schedule');

  const { data: rawGlassware } =
    useSqlCollection<GlasswareItem>('glassware_inventory');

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
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      setIsOwner(isProjectOwner(u));
    });
    return () => unsubAuth();
  }, []);

  // Firestore Subscriptions
  useEffect(() => {
    if (!auth.currentUser) {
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
  }, [schoolId, auth.currentUser]);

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

  const handleImportXLS = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary', cellDates: true });
        let totalImported = 0;

        for (const sheetName of wb.SheetNames) {
          const ws = wb.Sheets[sheetName];
          const data = XLSX.utils.sheet_to_json(ws) as any[];
          if (data.length === 0) continue;

          const formatDate = (val: any) => {
            if (!val) return '';
            if (val instanceof Date) return val.toISOString().split('T')[0];
            const d = new Date(val);
            if (!isNaN(d.getTime())) return d.toISOString().split('T')[0];
            return String(val).trim();
          };

          const CHUNK_SIZE = 450;
          const chunks = [];
          for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            chunks.push(data.slice(i, i + CHUNK_SIZE));
          }

          for (const chunk of chunks) {
            const batch = writeBatch(db);
            chunk.forEach((item) => {
              let collectionName = '';
              if (item['الاسم'] && item['المادة']) collectionName = 'teachers';
              else if (item['تعيين الجهاز'] || item['النوع'] === 'زجاجيات' || item['النوع'] === 'أجهزة') collectionName = 'equipment';
              else if (item['الاسم'] && (item['الصيغة'] || item['CAS'] || item['الكمية'])) collectionName = 'chemicals';

              if (!collectionName) {
                const normalizedSheet = sheetName.toLowerCase();
                if (normalizedSheet.includes('chem')) collectionName = 'chemicals';
                else if (normalizedSheet.includes('equip')) collectionName = 'equipment';
                else if (normalizedSheet.includes('teach')) collectionName = 'teachers';
              }

              if (!collectionName) return;
              const docRef = doc(getUserCollection(schoolId, collectionName));

              if (collectionName === 'chemicals') {
                const quantity = Number(item['الكمية'] || 0);
                batch.set(docRef, {
                  nameAr: item['الاسم'] || 'مادة غير مسمى',
                  nameEn: item['Name'] || item['الاسم'] || 'Unnamed Chemical',
                  formula: item['الصيغة'] || '',
                  casNumber: item['CAS'] || '',
                  storageTemp: item['درجة التخزين'] || '',
                  expiryDate: formatDate(item['تاريخ الانتهاء']),
                  quantity: isNaN(quantity) ? 0 : quantity,
                  unit: item['الوحدة'] || 'ml',
                  state: item['الحالة'] || 'solid',
                  hazardClass: String(item['الخطورة'] || '').toLowerCase() === 'danger' ? 'danger' : 'safe',
                  shelf: item['الموقع'] || '',
                  ghs: [],
                  notes: item['ملاحظات'] || '',
                  createdAt: serverTimestamp(),
                });
              } else if (collectionName === 'teachers') {
                batch.set(docRef, {
                  name: String(item['الاسم'] || 'أستاذ غير مسمى').trim(),
                  subject: String(item['المادة'] || 'مادة غير محددة').trim(),
                  rank: item['الرتبة'] || '',
                  functionalCode: item['الرمز الوظيفي'] || '',
                  birthDate: formatDate(item['تاريخ الازدياد']),
                  grade: item['الدرجة'] || '',
                  effectiveDate: formatDate(item['تاريخ السريان']),
                  email: item['البريد'] || '',
                  levels: item['الأطوار'] ? String(item['الأطوار']).split(';').map((s) => s.trim()) : [],
                  createdAt: serverTimestamp(),
                });
              } else if (collectionName === 'equipment') {
                const typeRaw = String(item['النوع'] || '').toLowerCase();
                const statusRaw = String(item['الحالة'] || '').toLowerCase();
                const quantity = Number(item['الكمية الإجمالية'] || 0);

                batch.set(docRef, {
                  name: String(item['تعيين الجهاز'] || 'جهاز غير مسمى').trim(),
                  type: classifyEquipmentType({
                    name: String(item['تعيين الجهاز'] || ''),
                    rawType: typeRaw,
                  }),
                  serialNumber: item['رقم الجرد'] || item['الرقم التسلسلي'] || '',
                  status: statusRaw.includes('سليم') ? 'functional' : statusRaw.includes('صيانة') ? 'maintenance' : 'broken',
                  totalQuantity: isNaN(quantity) ? 0 : quantity,
                  availableQuantity: isNaN(quantity) ? 0 : quantity,
                  brokenQuantity: 0,
                  supplier: item['الممون'] || '',
                  location: item['الموقع'] || '',
                  notes: item['ملاحظات'] || '',
                  foundationalInventory: item['الجرد التأسيسي'] || '',
                  decennialReview: item['المراجعة العشرية'] || '',
                  createdAt: serverTimestamp(),
                });
              }
              totalImported++;
            });
            await batch.commit();
          }
        }

        setNotification({ message: `تم استيراد ${totalImported} سجل بنجاح من كافة الصفحات!`, type: 'success' });
        setTimeout(() => setNotification(null), 4000);
      } catch (error) {
        logger.error('Error importing XLS:', error);
        setNotification({ message: 'حدث خطأ أثناء استيراد الملف. يرجى التأكد من تطابق النموذج.', type: 'error' });
      } finally {
        setIsImporting(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleExportTemplate = async () => {
    try {
      const wb = XLSX.utils.book_new();

      const chemSnap = await getDocs(getUserCollection(schoolId, 'chemicals'));
      const equipSnap = await getDocs(getUserCollection(schoolId, 'equipment'));
      const teachSnap = await getDocs(getUserCollection(schoolId, 'teachers'));

      const chemicalData = chemSnap.docs.map((d) => {
        const docData = d.data() as any;
        return {
          'الاسم': docData.nameAr || '',
          'Name': docData.nameEn || '',
          'الصيغة': docData.formula || '',
          'CAS': docData.casNumber || '',
          'درجة التخزين': docData.storageTemp || '',
          'تاريخ الانتهاء': docData.expiryDate || '',
          'الكمية': docData.quantity || 0,
          'الوحدة': docData.unit || '',
          'الحالة': docData.state || '',
          'الخطورة': docData.hazardClass || '',
          'الموقع': docData.shelf || '',
          'ملاحظات': docData.notes || '',
        };
      });

      if (chemicalData.length === 0) {
        chemicalData.push({ 'الاسم': 'مثال: حمض الكلور', 'Name': 'HCl', 'الصيغة': 'HCl', 'CAS': '7647-01-0', 'درجة التخزين': '25C', 'تاريخ الانتهاء': '2026-12-31', 'الكمية': 500, 'الوحدة': 'ml', 'الحالة': 'liquid', 'الخطورة': 'danger', 'الموقع': 'رف أ', 'ملاحظات': 'مادة أكالة' });
      }
      const wsChem = XLSX.utils.json_to_sheet(chemicalData);
      XLSX.utils.book_append_sheet(wb, wsChem, 'Chemicals');

      const equipmentData = equipSnap.docs.map((d) => {
        const docData = d.data() as any;
        return {
          'تعيين الجهاز': docData.name || '',
          'النوع': getEquipmentTypeLabel(
            classifyEquipmentType({
              name: docData.name,
              smartNameAr: docData.smartNameAr,
              rawType: docData.type,
            })
          ),
          'رقم الجرد': docData.serialNumber || '',
          'الرقم التسلسلي': docData.serialNumber || '',
          'الحالة': docData.status === 'functional' ? 'سليم' : docData.status === 'maintenance' ? 'صيانة' : 'تعطل',
          'الكمية الإجمالية': docData.totalQuantity || 0,
          'الممون': docData.supplier || '',
          'الموقع': docData.location || '',
          'ملاحظات': docData.notes || '',
          'الجرد التأسيسي': docData.foundationalInventory || '',
          'المراجعة العشرية': docData.decennialReview || '',
        };
      });

      if (equipmentData.length === 0) {
        equipmentData.push({ 'تعيين الجهاز': 'مثال: مجهر ضوئي', 'النوع': 'أجهزة', 'رقم الجرد': 'LAB-001', 'الرقم التسلسلي': 'SN12345', 'الحالة': 'سليم', 'الكمية الإجمالية': 5, 'الممون': 'وزارة التربية', 'الموقع': 'الخزانة 1', 'ملاحظات': 'دقة عالية', 'الجرد التأسيسي': 'نعم', 'المراجعة العشرية': '2026' });
      }
      const wsEquip = XLSX.utils.json_to_sheet(equipmentData);
      XLSX.utils.book_append_sheet(wb, wsEquip, 'Equipment');

      const teacherData = teachSnap.docs.map((d) => {
        const docData = d.data() as any;
        return {
          'الاسم': docData.name || '',
          'المادة': docData.subject || '',
          'الرتبة': docData.rank || '',
          'الرمز الوظيفي': docData.functionalCode || '',
          'تاريخ الازدياد': docData.birthDate || '',
          'الدرجة': docData.grade || '',
          'تاريخ السريان': docData.effectiveDate || '',
          'البريد': docData.email || '',
          'الأطوار': (docData.levels || []).join(';'),
        };
      });

      if (teacherData.length === 0) {
        teacherData.push({ 'الاسم': 'أحمد محمد', 'المادة': 'علوم طبيعية', 'الرتبة': 'أستاذ تعليم ثانوي', 'الرمز الوظيفي': '987654', 'تاريخ الازدياد': '1985-05-15', 'الدرجة': '6', 'تاريخ السريان': '2023-01-01', 'البريد': 'ahmed@mail.com', 'الأطوار': 'ثانوي' });
      }
      const wsTeachers = XLSX.utils.json_to_sheet(teacherData);
      XLSX.utils.book_append_sheet(wb, wsTeachers, 'Teachers');

      XLSX.writeFile(wb, 'Lab_Full_Data_Template.xlsx');
      setNotification({ message: 'تم تحميل ملف البيانات في ملف Excel بنجاح!', type: 'success' });
      setTimeout(() => setNotification(null), 4000);
    } catch (error) {
      logger.error('Error exporting data template:', error);
      handleFirestoreError(error, OperationType.LIST, 'export_process');
      setNotification({ message: 'حدث خطأ أثناء تصدير البيانات. يرجى التحقق من الاتصال والصلاحيات.', type: 'error' });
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
            {notification.type === 'success' ? <Sparkles size={18} /> : <AlertTriangle size={18} />}
            <span className="font-bold text-sm">{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <DashboardHero
        currentDateAr={currentDateAr}
        currentTime={currentTime}
        fileInputRef={fileInputRef}
        onImportXLS={handleImportXLS}
        isImporting={isImporting}
        onExportTemplate={handleExportTemplate}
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
