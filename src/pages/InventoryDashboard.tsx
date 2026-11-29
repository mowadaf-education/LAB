import { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../config/routes';
import { useUserRole } from '../context/UserRoleContext';
import { useSchool } from '../context/SchoolContext';
import { useFeedback } from '../context/FeedbackContext';
import { isRouteAllowedForRole } from '../config/permissions';
import {
  FlaskConical,
  Beaker,
  Monitor,
  Package,
  Trash2,
  Database,
  ArrowLeft,
  Sparkles,
  Wrench,
  ShieldCheck,
  RefreshCw,
  Printer,
  Camera,
  X,
  Bot,
  ShieldAlert,
  Calculator,
  Wallet,
  Download,
  ChevronDown,
  FileSpreadsheet,
  QrCode,
  Search,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import * as XLSX from 'xlsx';
import { cn } from '../lib/utils';
import { analyzeLabImage } from '../services/geminiService';
import { useSqlCollection } from '../hooks/useSqlCollection';
import { Equipment } from '../types/equipment';
import { Chemical } from '../types/chemicals';
import { GlasswareItem } from '../lib/api/glassware';
import { MaintenanceLog } from '../lib/api/maintenance';
import {
  buildUnifiedInventoryCsv,
  computeInventoryDashboardSummary,
} from '../utils/inventoryRegistryUtils';

interface InventoryModule {
  title: string;
  desc: string;
  icon: typeof FlaskConical;
  accentClass: string;
  path: string;
}

interface InventorySection {
  id: string;
  title: string;
  subtitle: string;
  modules: InventoryModule[];
}

const INVENTORY_SECTIONS: InventorySection[] = [
  {
    id: 'core-stores',
    title: 'المخازن وسجلات الجرد الأساسية',
    subtitle: 'تتبع المواد الكيميائية، مخزن الزجاجيات، التجهيزات وبطاقات الجرد الدائم',
    modules: [
      {
        title: 'المخزن الكيميائي',
        desc: 'تتبع المحاليل والكواشف، تواريخ الصلاحية، وبطاقات المخزون للمواد الكيميائية.',
        icon: FlaskConical,
        accentClass: 'bg-primary/10 text-primary',
        path: ROUTES.CHEMICALS,
      },
      {
        title: 'مخزن الزجاجيات وبطاقات المخزون',
        desc: 'مخزن مخصص للزجاجيات المخبرية بنماذج قياسية مصورة وطباعة بطاقات المخزون.',
        icon: Beaker,
        accentClass: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
        path: ROUTES.GLASSWARE_STORE,
      },
      {
        title: 'سجل الوسائل التعليمية',
        desc: 'قاعدة بيانات شاملة للوسائل التعليمية والأجهزة والمعدات المخبرية والتجهيزات البيداغوجية.',
        icon: Monitor,
        accentClass: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
        path: ROUTES.EQUIPMENT,
      },
      {
        title: 'سجل بطاقات الجرد',
        desc: 'سجل رسمي لبطاقات الجرد الدائم للأجهزة والتجهيزات (باستثناء الزجاجيات والمواد).',
        icon: Database,
        accentClass: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300',
        path: ROUTES.INVENTORY_CARDS,
      },
      {
        title: 'جرد التجهيزات التقنية',
        desc: 'متابعة الأجهزة الحساسة والإلكترونية ومراقبة مواعيد المعايرة الدورية.',
        icon: Monitor,
        accentClass: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
        path: ROUTES.TECH_INVENTORY,
      },
      {
        title: 'جرد المستهلكات و SDS',
        desc: 'سجل متقدم يربط كل مادة مستهلكة بملف بيانات السلامة الخاص بها.',
        icon: Package,
        accentClass: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
        path: ROUTES.CONSUMABLES_SDS,
      },
    ],
  },
  {
    id: 'operations-maintenance',
    title: 'المتابعة التشغيلية، الصيانة والكسور',
    subtitle: 'الوقاية الكيميائية، الصيانة، الإعارة بين المخابر ومركز الطباعة والترقيم',
    modules: [
      {
        title: 'سجل الزجاجيات والكسور',
        desc: 'سجل متتابع للزجاجيات المكسورة والمفقودة وحساب القيمة المالية للفواقد.',
        icon: Beaker,
        accentClass: 'bg-rose-500/10 text-rose-700 dark:text-rose-300',
        path: ROUTES.GLASSWARE_BREAKAGE,
      },
      {
        title: 'مصفوفة التوافق الكيميائي',
        desc: 'قواعد التخزين الآمن للمواد الكيميائية وتفادي التفاعلات الخطرة في الخزائن.',
        icon: ShieldCheck,
        accentClass: 'bg-teal-500/10 text-teal-700 dark:text-teal-300',
        path: ROUTES.CHEMICAL_STORAGE,
      },
      {
        title: 'الصيانة والمعايرة',
        desc: 'سجلات صيانة الأجهزة المعطلة وطلبات التصليح والمعايرة الدورية.',
        icon: Wrench,
        accentClass: 'bg-orange-500/10 text-orange-700 dark:text-orange-300',
        path: ROUTES.MAINTENANCE,
      },
      {
        title: 'إسقاط وتكهين التجهيزات',
        desc: 'إسقاط وتكهين فني للمعدات التالفة وغير القابلة للإصلاح وفق المحاضر الرسمية.',
        icon: Trash2,
        accentClass: 'bg-error/10 text-error',
        path: ROUTES.SCRAPPING,
      },
      {
        title: 'إعارة الوسائل والأجهزة',
        desc: 'إدارة وتوثيق طلبات الإعارة بين الأقسام والمخابر واسترجاع العتاد.',
        icon: RefreshCw,
        accentClass: 'bg-primary/10 text-primary',
        path: ROUTES.LOAN_REQUEST,
      },
      {
        title: 'مركز الطباعة (QR)',
        desc: 'توليد وطباعة ملصقات QR Code لكافة المواد والأجهزة ورفوف المخزن.',
        icon: Printer,
        accentClass: 'bg-purple-500/10 text-purple-700 dark:text-purple-300',
        path: ROUTES.QR_PRINT_CENTER,
      },
    ],
  },
  {
    id: 'procurement-calculators',
    title: 'التموين، الحسابات المخبرية والنفايات',
    subtitle: 'طلبيات التوريد، حسابات المحاليل القياسية، ومعالجة النفايات الكيميائية',
    modules: [
      {
        title: 'الحاسبة المخبرية وتراكيز المحاليل',
        desc: 'حسابات تحضير المحاليل القياسية، التمديد، والكتلة الكيميائية للمخزن.',
        icon: Calculator,
        accentClass: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
        path: ROUTES.CALCULATORS,
      },
      {
        title: 'الميزانية والطلبيات',
        desc: 'تسيير الميزانية السنوية، نماذج طلبيات الشراء (كواشف، زجاجيات، عتاد) والممونين.',
        icon: Wallet,
        accentClass: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
        path: ROUTES.BUDGET_PURCHASES,
      },
      {
        title: 'إدارة النفايات الكيميائية',
        desc: 'نظام للتعامل مع المواد المنتهية وبقايا التفاعلات وفق بروتوكولات التحييد.',
        icon: Trash2,
        accentClass: 'bg-error/10 text-error',
        path: ROUTES.CHEMICAL_WASTE,
      },
    ],
  },
];

export default function InventoryDashboard() {
  const navigate = useNavigate();
  const { currentRole, roleConfig } = useUserRole();
  const { schoolName } = useSchool();
  const { notify } = useFeedback();

  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);
  const [moduleSearch, setModuleSearch] = useState('');
  const [activeSection, setActiveSection] = useState<string>('all');
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const [showAlerts, setShowAlerts] = useState(true);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  const { data: equipmentData } = useSqlCollection<Equipment>('equipment', '/api/db/equipment');
  const { data: chemicalsData } = useSqlCollection<Chemical>('chemicals', '/api/db/chemicals');
  const { data: glasswareData } = useSqlCollection<GlasswareItem>('glassware_inventory', '/api/db/glassware');
  const { data: maintenanceData } = useSqlCollection<MaintenanceLog>('maintenance', '/api/db/maintenance');

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setIsExportMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsExportMenuOpen(false);
        setIsScannerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const summary = useMemo(
    () =>
      computeInventoryDashboardSummary({
        equipment: equipmentData || [],
        chemicals: chemicalsData || [],
        glassware: glasswareData || [],
        maintenance: maintenanceData || [],
      }),
    [equipmentData, chemicalsData, glasswareData, maintenanceData]
  );

  const visibleSections = useMemo(() => {
    const q = moduleSearch.trim().toLowerCase();
    return INVENTORY_SECTIONS.filter((sec) => activeSection === 'all' || sec.id === activeSection)
      .map((sec) => ({
        ...sec,
        modules: sec.modules.filter((m) => {
          if (!isRouteAllowedForRole(currentRole, m.path)) return false;
          if (!q) return true;
          return m.title.toLowerCase().includes(q) || m.desc.toLowerCase().includes(q);
        }),
      }))
      .filter((sec) => sec.modules.length > 0);
  }, [currentRole, moduleSearch, activeSection]);

  const handleExportComprehensiveExcel = () => {
    try {
      const wb = XLSX.utils.book_new();

      const equipRows = (equipmentData || [])
        .filter((e) => e.type !== 'glassware')
        .map((eq, idx) => ({
          'الرقم': idx + 1,
          'رقم الجرد': eq.serialNumber || '—',
          'التعيين': eq.smartNameAr || eq.name || '—',
          'الجرد التأسيسي': eq.registrationDate || eq.foundationalInventory || '—',
          'المراجعة العشرية': eq.decennialReview || '—',
          'الكمية': eq.totalQuantity ?? 0,
          'الممون': eq.source || eq.supplier || '—',
          'الموقع': eq.location || '—',
          'الحالة': eq.status === 'functional' ? 'جيدة' : eq.status === 'maintenance' ? 'تحتاج صيانة' : eq.status === 'broken' ? 'عاطلة' : eq.status,
        }));
      const wsEquip = XLSX.utils.json_to_sheet(equipRows);
      XLSX.utils.book_append_sheet(wb, wsEquip, 'بطاقات الجرد والعتاد');

      const chemRows = (chemicalsData || []).map((ch, idx) => ({
        'الرقم': idx + 1,
        'الاسم العربي': ch.nameAr || '—',
        'الصيغة': ch.formula || '—',
        'الكمية': `${ch.quantity ?? 0} ${ch.unit || ''}`.trim(),
        'الرف / الخزانة': ch.shelf || '—',
        'تاريخ الصلاحية': ch.expiryDate || '—',
      }));
      const wsChem = XLSX.utils.json_to_sheet(chemRows);
      XLSX.utils.book_append_sheet(wb, wsChem, 'المخزن الكيميائي');

      const glassRows = (glasswareData || []).map((gl, idx) => ({
        'الرقم': idx + 1,
        'الاسم العربي': gl.nameAr || '—',
        'التسمية الفرنسية': gl.designationFr || '—',
        'الكمية': `${gl.quantity ?? 0} ${gl.unit || ''}`.trim(),
        'الحالة': gl.status || 'جيدة',
        'الموقع': gl.location || '—',
      }));
      const wsGlass = XLSX.utils.json_to_sheet(glassRows);
      XLSX.utils.book_append_sheet(wb, wsGlass, 'مخزن الزجاجيات');

      const dateTag = new Date().toISOString().split('T')[0];
      XLSX.writeFile(wb, `الجرد_الشامل_للمخبر_${schoolName || 'المؤسسة'}_${dateTag}.xlsx`);
      notify('تم تصدير ملف الجرد الشامل (Excel متعددة الأوراق) بنجاح', 'success');
    } catch (err) {
      console.error('Comprehensive Excel export error:', err);
      notify('تعذر تصدير ملف الجرد الشامل', 'error');
    }
  };

  const handleExportCardsExcel = () => {
    try {
      const equipRows = (equipmentData || [])
        .filter((e) => e.type !== 'glassware')
        .map((eq, idx) => ({
          'الرقم': idx + 1,
          'رقم الجرد العام': eq.serialNumber || '—',
          'تعيين الشيء': eq.smartNameAr || eq.name || '—',
          'الجرد التأسيسي': eq.registrationDate || eq.foundationalInventory || '—',
          'المراجعة العشرية': eq.decennialReview || '—',
          'الكمية': eq.totalQuantity ?? 0,
          'المصدر / الممون': eq.source || eq.supplier || '—',
          'الموقع': eq.location || '—',
          'الحالة': eq.status === 'functional' ? 'جيدة' : eq.status === 'maintenance' ? 'تحتاج صيانة' : eq.status === 'broken' ? 'عاطلة' : eq.status,
        }));
      const ws = XLSX.utils.json_to_sheet(equipRows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'سجل بطاقات الجرد');
      const dateTag = new Date().toISOString().split('T')[0];
      XLSX.writeFile(wb, `سجل_بطاقات_الجرد_${schoolName || 'المؤسسة'}_${dateTag}.xlsx`);
      notify(`تم تصدير ${equipRows.length} بطاقة جرد إلى Excel`, 'success');
    } catch (err) {
      console.error('Inventory cards Excel export error:', err);
      notify('تعذر تصدير سجل بطاقات الجرد', 'error');
    }
  };

  const handleExportUnifiedCsv = () => {
    try {
      const csv = buildUnifiedInventoryCsv({
        equipment: equipmentData || [],
        chemicals: chemicalsData || [],
        glassware: glasswareData || [],
      });
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `تقرير_الجرد_الموحد_${schoolName || 'المؤسسة'}_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      notify('تم تصدير التقرير الموحد بصيغة CSV بنجاح', 'success');
    } catch (err) {
      console.error('Unified CSV export error:', err);
      notify('تعذر تصدير التقرير بصيغة CSV', 'error');
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScanning(true);
    setScanResult(null);

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const base64 = (evt.target?.result as string).split(',')[1];
      try {
        const result = await analyzeLabImage(base64);
        setScanResult(result);
      } catch (err) {
        console.error(err);
      } finally {
        setScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const canPrintCards = isRouteAllowedForRole(currentRole, ROUTES.INVENTORY_CARDS);
  const canPrintQr = isRouteAllowedForRole(currentRole, ROUTES.QR_PRINT_CENTER);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-24 rtl font-sans" dir="rtl">
      {/* Header with Grouped Action Clusters */}
      <header className="flex flex-col xl:flex-row justify-between items-start xl:items-end gap-4 border-b border-outline/10 pb-6">
        <div className="text-start space-y-1.5 min-w-0">
          <p className="text-xs font-bold text-primary/80">إدارة المخزون الشاملة</p>
          <h1 className="text-3xl sm:text-4xl font-black text-primary tracking-tight text-balance">
            لوحة الجرد والمخازن
          </h1>
          <p className="text-on-surface/75 text-sm sm:text-base font-medium">
            تسيير ومتابعة كافة ممتلكات المخبر المادية، الزجاجيات والكواشف الكيميائية
          </p>
        </div>

        {/* Grouped Command Clusters */}
        <div ref={exportMenuRef} className="flex flex-wrap xl:flex-nowrap items-center gap-2 shrink-0">
          {/* Cluster 1: Unified Export & Print Group (تصدير وطباعة ▾) */}
          <div className="relative flex items-center gap-1 p-1 rounded-xl bg-surface-container-low border border-outline/15">
            {canPrintCards && (
              <button
                type="button"
                onClick={() => navigate(ROUTES.INVENTORY_CARDS)}
                className="px-3 py-2 rounded-lg text-xs font-black text-primary hover:bg-surface transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Database size={15} />
                <span>بطاقات الجرد</span>
              </button>
            )}

            <button
              type="button"
              aria-expanded={isExportMenuOpen}
              onClick={() => setIsExportMenuOpen((prev) => !prev)}
              className={cn(
                'px-3 py-2 rounded-lg text-xs font-black transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0',
                isExportMenuOpen
                  ? 'bg-emerald-700 text-white'
                  : 'text-emerald-800 dark:text-emerald-300 hover:bg-surface'
              )}
            >
              <Download size={15} />
              <span>تصدير وطباعة</span>
              <ChevronDown size={13} className={cn('transition-transform', isExportMenuOpen && 'rotate-180')} />
            </button>

            {isExportMenuOpen && (
              <div
                role="menu"
                className="absolute end-0 top-full mt-2 w-72 bg-surface border border-outline/20 rounded-2xl shadow-xl p-1.5 z-30 space-y-1"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsExportMenuOpen(false);
                    handleExportComprehensiveExcel();
                  }}
                  className="w-full text-right px-3 py-2.5 rounded-xl hover:bg-surface-container-low text-xs font-black text-emerald-700 dark:text-emerald-400 flex items-center gap-2.5 cursor-pointer transition-colors"
                >
                  <FileSpreadsheet size={15} className="shrink-0" />
                  <div>
                    <div>تصدير المخزون الشامل (Excel)</div>
                    <div className="text-[10px] font-medium text-on-surface/55">3 أوراق: العتاد، الكواشف، والزجاجيات</div>
                  </div>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsExportMenuOpen(false);
                    handleExportCardsExcel();
                  }}
                  className="w-full text-right px-3 py-2.5 rounded-xl hover:bg-surface-container-low text-xs font-black text-on-surface/85 flex items-center gap-2.5 cursor-pointer transition-colors"
                >
                  <Database size={15} className="shrink-0 text-primary" />
                  <div>
                    <div>تصدير سجل بطاقات الجرد (Excel)</div>
                    <div className="text-[10px] font-medium text-on-surface/55">يشمل {summary.equipmentCount} بطاقة جرد</div>
                  </div>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsExportMenuOpen(false);
                    handleExportUnifiedCsv();
                  }}
                  className="w-full text-right px-3 py-2.5 rounded-xl hover:bg-surface-container-low text-xs font-black text-on-surface/85 flex items-center gap-2.5 cursor-pointer transition-colors"
                >
                  <Download size={15} className="shrink-0 text-secondary" />
                  <div>
                    <div>تصدير التقرير الموحد (CSV)</div>
                    <div className="text-[10px] font-medium text-on-surface/55">ملف خفيف متوافق مع جميع الأنظمة</div>
                  </div>
                </button>

                {(canPrintCards || canPrintQr) && (
                  <div className="border-t border-outline/10 mt-1 pt-1 space-y-1">
                    {canPrintCards && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setIsExportMenuOpen(false);
                          navigate(ROUTES.INVENTORY_CARDS);
                        }}
                        className="w-full text-right px-3 py-2 rounded-xl hover:bg-surface-container-low text-xs font-black text-primary flex items-center gap-2.5 cursor-pointer transition-colors"
                      >
                        <Printer size={15} className="shrink-0" />
                        <span>فتح وطباعة بطاقات الجرد</span>
                      </button>
                    )}
                    {canPrintQr && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setIsExportMenuOpen(false);
                          navigate(ROUTES.QR_PRINT_CENTER);
                        }}
                        className="w-full text-right px-3 py-2 rounded-xl hover:bg-surface-container-low text-xs font-black text-on-surface/85 flex items-center gap-2.5 cursor-pointer transition-colors"
                      >
                        <QrCode size={15} className="shrink-0 text-purple-600 dark:text-purple-400" />
                        <span>فتح مركز طباعة ملصقات QR</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Cluster 2: Smart Assistant & Home Navigation */}
          <button
            type="button"
            onClick={() => setIsScannerOpen(true)}
            className="bg-primary text-on-primary px-3.5 py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm hover:bg-primary/90 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Camera size={16} />
            <span>المساعد البصري الذكي</span>
          </button>
          <button
            type="button"
            onClick={() => navigate(roleConfig?.defaultPath || ROUTES.HOME)}
            className="bg-surface-container-lowest text-primary border border-outline/15 px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 hover:border-primary/40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft size={16} />
            <span>الرئيسية</span>
          </button>
        </div>
      </header>

      {/* Live Inventory KPI Overview Strip */}
      <section aria-label="ملخص المخزون المباشر" className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          {
            label: 'بطاقات الجرد والعتاد',
            value: summary.equipmentCount,
            sub: `${summary.equipmentUnits} وحدة · ${summary.incompleteCardsCount} بطاقة ناقصة`,
            icon: Database,
            tone: 'text-primary',
            path: ROUTES.INVENTORY_CARDS,
          },
          {
            label: 'الكواشف الكيميائية',
            value: summary.chemicalsCount,
            sub: `${summary.chemicalsLowCount} نافدة · ${summary.chemicalsExpiringCount} قريبة الانتهاء`,
            icon: FlaskConical,
            tone: 'text-sky-700 dark:text-sky-300',
            path: ROUTES.CHEMICALS,
          },
          {
            label: 'مخزن الزجاجيات',
            value: summary.glasswareCount,
            sub: `${summary.glasswareUnits} قطعة · ${summary.glasswareIssuesCount} مكسور/مفقود`,
            icon: Beaker,
            tone: 'text-emerald-700 dark:text-emerald-300',
            path: ROUTES.GLASSWARE_STORE,
          },
          {
            label: 'متابعة الصيانة والبيانات',
            value: summary.activeMaintenanceCount + summary.incompleteCardsCount,
            sub: `${summary.activeMaintenanceCount} صيانة مفتوحة · ${summary.equipmentAttentionCount} عتاد للمعاينة`,
            icon: Wrench,
            tone:
              summary.activeMaintenanceCount + summary.incompleteCardsCount > 0
                ? 'text-amber-700 dark:text-amber-300'
                : 'text-emerald-700 dark:text-emerald-300',
            path: ROUTES.MAINTENANCE,
          },
        ].map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={() => isRouteAllowedForRole(currentRole, kpi.path) && navigate(kpi.path)}
            className="text-right p-4 rounded-2xl bg-surface-container-lowest border border-outline/15 hover:border-primary/40 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-black text-on-surface/70">{kpi.label}</span>
              <kpi.icon size={17} className={cn('shrink-0', kpi.tone)} />
            </div>
            <div className={cn('text-2xl font-black tabular-nums', kpi.tone)}>{kpi.value}</div>
            <div className="text-[11px] font-bold text-on-surface/55 mt-1 tabular-nums truncate">{kpi.sub}</div>
          </button>
        ))}
      </section>

      {/* Actionable Inventory Alerts Strip */}
      {summary.alerts.length > 0 && showAlerts && (
        <section
          aria-label="تنبيهات المخزون الحية"
          className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.05] p-4 space-y-3"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle size={17} className="text-amber-600 dark:text-amber-400 shrink-0" />
              <h2 className="text-sm font-black text-primary">
                تنبيهات ومتابعة المخزون ({summary.alerts.length})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowAlerts(false)}
              className="text-xs font-bold text-on-surface/60 hover:text-on-surface cursor-pointer"
            >
              إخفاء
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {summary.alerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-surface border border-outline/15"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-xs font-black text-on-surface truncate">{alert.title}</div>
                  <div className="text-[11px] font-medium text-on-surface/65 truncate">{alert.detail}</div>
                </div>
                {isRouteAllowedForRole(currentRole, alert.path) && (
                  <button
                    type="button"
                    onClick={() => navigate(alert.path)}
                    className="px-3 py-1.5 rounded-lg bg-primary/10 hover:bg-primary hover:text-white text-primary text-xs font-black transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {alert.actionLabel}
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {summary.alerts.length === 0 && (
        <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.04] px-4 py-3 flex items-center gap-2.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>جميع سجلات الجرد والمخازن متزنة ولا توجد تنبيهات عاجلة حالياً.</span>
        </div>
      )}

      {/* Search & Section Filter Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-surface-container-lowest p-3 rounded-2xl border border-outline/15">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-primary/50" />
          <input
            type="text"
            value={moduleSearch}
            onChange={(e) => setModuleSearch(e.target.value)}
            placeholder="بحث سريع في سجلات الجرد والمخازن..."
            className="w-full pr-10 pl-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary/40 outline-none text-xs font-bold"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline/10">
          {[
            { id: 'all', label: 'جميع الأقسام' },
            { id: 'core-stores', label: 'المخازن والسجلات' },
            { id: 'operations-maintenance', label: 'التشغيل والصيانة' },
            { id: 'procurement-calculators', label: 'التموين والنفايات' },
          ].map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveSection(sec.id)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-black transition-colors cursor-pointer whitespace-nowrap shrink-0',
                activeSection === sec.id
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface/70 hover:text-primary hover:bg-surface'
              )}
            >
              {sec.label}
            </button>
          ))}
        </div>
      </div>

      {/* Categorized Sections */}
      <div className="space-y-10">
        {visibleSections.length === 0 ? (
          <div className="text-center py-12 bg-surface-container-lowest rounded-2xl border border-outline/15 text-sm font-bold text-on-surface/60">
            لا توجد سجلات مطابقة لعبارة البحث «{moduleSearch}».
          </div>
        ) : (
          visibleSections.map((section) => (
            <section key={section.id} className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 border-b border-outline/10 pb-2">
                <h2 className="text-lg font-black text-primary">{section.title}</h2>
                <p className="text-xs text-on-surface/65 font-medium">{section.subtitle}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {section.modules.map((mod, i) => {
                  const Icon = mod.icon;
                  const liveMeta = summary.moduleMetaByPath[mod.path];
                  return (
                    <motion.div
                      key={mod.path + mod.title}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03, duration: 0.25 }}
                      onClick={() => navigate(mod.path)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') navigate(mod.path);
                      }}
                      className="bg-surface-container-lowest p-6 rounded-2xl border border-outline/15 hover:border-primary/40 hover:shadow-md transition-all duration-200 group cursor-pointer flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between mb-4">
                          <div
                            className={cn(
                              'w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-105',
                              mod.accentClass
                            )}
                          >
                            <Icon size={24} />
                          </div>
                          {liveMeta && (
                            <span className="text-[11px] font-bold text-on-surface/65 tabular-nums pt-1">
                              {liveMeta}
                            </span>
                          )}
                        </div>

                        <h3 className="text-lg font-bold text-primary mb-1.5 group-hover:text-primary-container transition-colors">
                          {mod.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-on-surface/75 leading-relaxed line-clamp-2 font-medium">
                          {mod.desc}
                        </p>
                      </div>

                      <div className="pt-4 mt-5 border-t border-outline/10 flex justify-between items-center text-primary font-bold text-xs">
                        <span>فتح السجل</span>
                        <div className="w-8 h-8 rounded-full bg-primary/5 flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-colors">
                          <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </div>

      {/* Vision Scanner Modal */}
      <AnimatePresence>
        {isScannerOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsScannerOpen(false)}
              className="absolute inset-0 bg-primary/20 backdrop-blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-surface w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-outline/10 text-right"
              dir="rtl"
            >
              <div className="p-6 border-b border-outline/10 flex justify-between items-center bg-surface-container-low/40">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-primary/10 text-primary rounded-xl">
                    <Camera size={22} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-primary">المساعد البصري للوسائل المخبرية</h3>
                    <p className="text-xs font-medium text-on-surface/60">التعرف الذكي على الزجاجيات والأجهزة</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsScannerOpen(false)}
                  className="p-2 hover:bg-surface-container-high rounded-full transition-colors cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-8 space-y-6">
                {!scanResult && !scanning ? (
                  <div className="flex flex-col items-center justify-center py-14 border-2 border-dashed border-outline/20 rounded-3xl space-y-5">
                    <div className="w-20 h-20 rounded-full bg-surface-container flex items-center justify-center text-secondary/40">
                      <Camera size={40} />
                    </div>
                    <div className="text-center space-y-1.5">
                      <h4 className="text-lg font-black text-primary">التقط صورة للوسيلة أو المادة</h4>
                      <p className="text-xs font-medium text-secondary/70 max-w-sm">
                        سيقوم المساعد بالتعرف على الأداة المخبرية وتزويدك بتقرير سريع حول استخدامها وشروط سلامتها.
                      </p>
                    </div>
                    <label className="cursor-pointer">
                      <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImageUpload} />
                      <div className="bg-primary text-on-primary px-8 py-3.5 rounded-xl font-bold shadow-md hover:bg-primary/90 transition-colors flex items-center gap-2 text-sm">
                        <Camera size={18} />
                        <span>التقاط صورة الآن</span>
                      </div>
                    </label>
                  </div>
                ) : scanning ? (
                  <div className="flex flex-col items-center justify-center py-20 space-y-6">
                    <div className="relative">
                      <div className="w-24 h-24 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
                      <div className="absolute inset-0 flex items-center justify-center text-primary">
                        <Bot size={32} />
                      </div>
                    </div>
                    <div className="text-center space-y-1">
                      <h4 className="text-xl font-black text-primary">جاري تحليل الصورة...</h4>
                      <p className="text-xs font-medium text-secondary/70">يتم مقارنة الصورة مع قاعدة بيانات الوسائل المخبرية.</p>
                    </div>
                  </div>
                ) : (
                  <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                    <div className="bg-primary/5 p-6 rounded-2xl border border-primary/10 flex items-start gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-surface shadow-sm flex items-center justify-center text-primary border border-outline/10 shrink-0">
                        <Bot size={28} />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-2xl font-black text-primary">{scanResult.nameAr}</h4>
                        <div className="flex items-center gap-1.5 text-primary/60 font-bold text-xs">
                          <Sparkles size={14} />
                          <span>نتيجة التحليل الذكي</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-right">
                      <div className="bg-surface-container-low p-5 rounded-2xl border border-outline/10 space-y-2">
                        <h5 className="flex items-center gap-2 text-primary font-bold text-xs">
                          <Beaker size={16} />
                          <span>الاستخدام البيداغوجي</span>
                        </h5>
                        <p className="text-xs font-medium text-secondary leading-relaxed">{scanResult.primaryUse}</p>
                      </div>
                      <div className="bg-error/5 p-5 rounded-2xl border border-error/15 space-y-2">
                        <h5 className="flex items-center gap-2 text-error font-bold text-xs">
                          <ShieldAlert size={16} />
                          <span>تحذيرات السلامة</span>
                        </h5>
                        <p className="text-xs font-medium text-secondary leading-relaxed">{scanResult.safetyWarnings}</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setScanResult(null);
                          setScanning(false);
                        }}
                        className="flex-1 py-3 bg-surface-container hover:bg-surface-container-high rounded-xl font-bold text-primary text-sm transition-colors cursor-pointer"
                      >
                        مسح وإعادة المحاولة
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsScannerOpen(false);
                          navigate(ROUTES.INVENTORY_CARDS);
                        }}
                        className="flex-1 py-3 bg-primary text-on-primary rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors cursor-pointer"
                      >
                        فتح بطاقات الجرد
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
