import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { auth, authPersistenceReady, db, isProjectOwner } from '../firebase';
import { queryClient } from '../lib/queryClient';
import { clearUserScopedStorage } from '../utils/authSessionBootstrap';
import { attachAuthStateObserver, signOutWithSessionCleanup } from '../utils/authPersistence';
import {
  LayoutDashboard,
  FlaskConical,
  Beaker,
  ShieldAlert,
  Settings,
  FileText,
  Archive,
  Users,
  Database,
  Trash2,
  Map,
  Monitor,
  Package,
  Folder,
  BookOpen,
  Building2,
  FileCheck,
  QrCode,
  Printer,
  Wallet,
  ShieldCheck,
  Scale,
  Calculator,
  Wrench,
  Clock,
  Sparkles,
  Atom,
  Binary,
  MessageSquare,
  ExternalLink,
  Award,
  Globe,
  RefreshCw,
  PlusCircle,
  GraduationCap,
  LifeBuoy,
  BarChart3,
  Server,
  Activity,
  UserCheck,
  Microscope,
  Telescope,
  Dna,
  Zap,
  Heart,
  FileSpreadsheet,
  CalendarDays,
  Newspaper,
  Landmark,
  X,
  History,
  ShoppingCart,
  Camera,
  Upload,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { useState, useEffect, useRef, Suspense, useMemo } from 'react';
import jsQR from 'jsqr';
import { useTranslation } from 'react-i18next';
import { cn, resolveActiveLabRank } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import ErrorBoundary from './ErrorBoundary';
import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import GlobalSearch from './GlobalSearch';
import Breadcrumbs from './Breadcrumbs';
import { ROUTES } from '../config/routes';
import { useTheme } from '../context/ThemeContext';
import { useUserRole } from '../context/UserRoleContext';
import { useSystemConfig } from '../context/SystemConfigContext';
import { useSchool } from '../context/SchoolContext';
import { usePageAi } from '../context/PageAiContext';
import RoleProtectedRoute from './RoleProtectedRoute';
import StatutoryProfileModal from './StatutoryProfileModal';
import AccountStatusGate from './layout/AccountStatusGate';
import SidebarNavigation, { NavGroup } from './layout/SidebarNavigation';
import TopHeaderBar from './layout/TopHeaderBar';
import UnifiedPageActions from './layout/UnifiedPageActions';

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    currentRole,
    roleConfig,
    userProfile,
    teacherProfile,
    logoutRole,
    needsStatutorySetup,
    isStatutoryModalOpen,
    setIsStatutoryModalOpen,
  } = useUserRole();
  const { openCopilot } = usePageAi();
  const { jobTitle } = useSchool();
  const activeLabRank = resolveActiveLabRank(jobTitle, userProfile?.grade);
  const { config: systemConfig, isRouteEffectivelyAllowed } = useSystemConfig();
  const [isOwner, setIsOwner] = useState<boolean>(() => isProjectOwner(auth.currentUser));
  const [isAccountDisabled, setIsAccountDisabled] = useState<boolean>(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024;
    }
    return true;
  });
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);
  const [qrScanning, setQrScanning] = useState(false);
  const [qrError, setQrError] = useState<string | null>(null);
  const [qrResult, setQrResult] = useState<string | null>(null);
  const qrVideoRef = useRef<HTMLVideoElement | null>(null);
  const qrStreamRef = useRef<MediaStream | null>(null);
  const qrRafRef = useRef<number | null>(null);
  const qrFileInputRef = useRef<HTMLInputElement | null>(null);
  const { isDarkMode, setIsDarkMode } = useTheme();
  const { t, i18n } = useTranslation();

  const stopQrCamera = () => {
    if (qrRafRef.current !== null) {
      cancelAnimationFrame(qrRafRef.current);
      qrRafRef.current = null;
    }
    if (qrStreamRef.current) {
      qrStreamRef.current.getTracks().forEach((track) => track.stop());
      qrStreamRef.current = null;
    }
    setQrScanning(false);
  };

  useEffect(() => {
    if (!isQRScannerOpen) {
      stopQrCamera();
      setQrError(null);
      setQrResult(null);
      return;
    }
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsQRScannerOpen(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('keydown', onEsc);
      stopQrCamera();
    };
  }, [isQRScannerOpen]);

  const startQrCamera = async () => {
    setQrError(null);
    setQrResult(null);
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setQrError('الكاميرا غير متوفرة في هذا المتصفح، يمكنك رفع صورة رمز QR بدلاً من ذلك.');
      return;
    }
    try {
      stopQrCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
      });
      qrStreamRef.current = stream;
      setQrScanning(true);
      if (qrVideoRef.current) {
        qrVideoRef.current.srcObject = stream;
        await qrVideoRef.current.play().catch(() => {});
      }

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const scanFrame = () => {
        const video = qrVideoRef.current;
        if (!video || !qrStreamRef.current) return;
        if (video.readyState >= 2 && ctx && video.videoWidth > 0 && video.videoHeight > 0) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert',
          });
          if (code?.data) {
            setQrResult(code.data.trim());
            stopQrCamera();
            return;
          }
        }
        qrRafRef.current = requestAnimationFrame(scanFrame);
      };
      qrRafRef.current = requestAnimationFrame(scanFrame);
    } catch {
      setQrError('تعذر تشغيل الكاميرا أو تم رفض الإذن. يمكنك رفع صورة رمز QR للفحص.');
      setQrScanning(false);
    }
  };

  const handleQrImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setQrError(null);
    setQrResult(null);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'attemptBoth',
        });
        if (code?.data) {
          setQrResult(code.data.trim());
        } else {
          setQrError('لم يتم العثور على رمز QR واضح في هذه الصورة.');
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleQrNavigateResult = (decoded: string) => {
    try {
      const parsed = JSON.parse(decoded);
      if (parsed?.route && typeof parsed.route === 'string') {
        setIsQRScannerOpen(false);
        navigate(parsed.route);
        return;
      }
    } catch {
      // plain text or URL QR payload
    }
    const hashIdx = decoded.indexOf('#/');
    if (hashIdx >= 0) {
      const internalPath = decoded.slice(hashIdx + 1);
      setIsQRScannerOpen(false);
      navigate(internalPath);
      return;
    }
    if (decoded.startsWith('/')) {
      setIsQRScannerOpen(false);
      navigate(decoded);
      return;
    }
    setIsQRScannerOpen(false);
    setIsSearchOpen(true);
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  }, [location.pathname]);

  const [authUid, setAuthUid] = useState<string | null>(() => auth.currentUser?.uid || null);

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

  useEffect(() => {
    const syncUserProfile = async () => {
      const currentUser = auth.currentUser;
      if (currentUser && authUid) {
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          const userDoc = await getDoc(userDocRef);

          const updates: Record<string, any> = {};
          if (currentUser.photoURL && (!userDoc.exists() || userDoc.data()?.photoURL !== currentUser.photoURL)) {
            updates.photoURL = currentUser.photoURL;
          }
          if (currentUser.displayName && (!userDoc.exists() || userDoc.data()?.displayName !== currentUser.displayName)) {
            updates.displayName = currentUser.displayName;
          }

          if (Object.keys(updates).length > 0) {
            await setDoc(userDocRef, updates, { merge: true });
          }
        } catch (error) {
          console.warn('Notice syncing user profile:', error);
        }
      }
    };
    syncUserProfile();
  }, [authUid]);

  useEffect(() => {
    if (!authUid || isOwner) {
      setIsAccountDisabled(false);
      return;
    }
    const unsub = onSnapshot(
      doc(db, 'users', authUid),
      (snap) => {
        setIsAccountDisabled(Boolean(snap.data()?.disabled));
      },
      () => {}
    );
    return () => unsub();
  }, [authUid, isOwner]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navigationGroups: NavGroup[] = useMemo(
    () => [
      {
        title:
          currentRole === 'lab_manager'
            ? `فضاء ${activeLabRank}`
            : currentRole === 'teacher'
            ? 'فضاء الأستاذ'
            : currentRole === 'censor'
            ? 'فضاء الناظر'
            : currentRole === 'director'
            ? 'فضاء مدير المؤسسة'
            : 'فضاء المقتصد والمسير المالي',
        icon:
          currentRole === 'lab_manager'
            ? FlaskConical
            : currentRole === 'teacher'
            ? GraduationCap
            : currentRole === 'censor'
            ? FileCheck
            : currentRole === 'director'
            ? Building2
            : Wallet,
        items: [
          ...(currentRole === 'lab_manager'
            ? [
                { name: `لوحة القيادة (${activeLabRank})`, path: ROUTES.HOME, icon: LayoutDashboard },
                { name: t('nav.inventory_dashboard', 'لوحة الجرد الشاملة'), path: ROUTES.INVENTORY_DASHBOARD, icon: Database },
                { name: t('nav.pedagogical_dashboard', 'اللوحة البيداغوجية'), path: ROUTES.PEDAGOGICAL_DASHBOARD, icon: BookOpen },
                { name: t('nav.dashboard_overview', 'نظرة عامة على المخابر'), path: ROUTES.DASHBOARD_OVERVIEW, icon: LayoutDashboard },
                { name: t('nav.dashboard_lab_health', 'صحة المخابر'), path: ROUTES.DASHBOARD_LAB_HEALTH, icon: Activity },
                { name: t('nav.dashboard_teacher_activity', 'نشاط الأساتذة'), path: ROUTES.DASHBOARD_TEACHER_ACTIVITY, icon: UserCheck },
                { name: t('nav.safety_hub', 'قطب الأمن والسلامة'), path: ROUTES.SAFETY_HUB, icon: ShieldAlert },
                { name: t('nav.scientific_hub', 'فضاء الموارد العلمية'), path: ROUTES.SCIENTIFIC_HUB, icon: Atom },
                { name: t('nav.settings_hub', 'الإدارة والإعدادات'), path: ROUTES.SETTINGS_HUB, icon: Settings },
              ]
            : []),
          ...(currentRole === 'teacher'
            ? [
                { name: 'فضاء الأستاذ (الرئيسي)', path: ROUTES.TEACHER_PORTAL, icon: GraduationCap },
                { name: t('nav.activity_request', 'طلب نشاط تطبيقي'), path: ROUTES.ACTIVITY_REQUEST, icon: PlusCircle },
                { name: t('nav.lab_experiments', 'سجل التجارب المقررة'), path: ROUTES.LAB_EXPERIMENTS, icon: FlaskConical },
                { name: t('nav.lab_schedule', 'جدول استعمال المخابر'), path: ROUTES.LAB_SCHEDULE, icon: Clock },
                { name: t('nav.scientific_hub', 'فضاء الموارد العلمية والمحاكاة'), path: ROUTES.SCIENTIFIC_HUB, icon: Atom },
              ]
            : []),
          ...(currentRole === 'censor'
            ? [
                { name: 'فضاء الناظر (الرئيسي)', path: ROUTES.CENSOR_PORTAL, icon: FileCheck },
                { name: t('nav.pedagogical_dashboard', 'اللوحة البيداغوجية وتنسيق المخابر'), path: ROUTES.PEDAGOGICAL_DASHBOARD, icon: BookOpen },
                { name: t('nav.daily_report', 'تأشيرة التقارير اليومية'), path: ROUTES.DAILY_REPORT, icon: FileText },
              ]
            : []),
          ...(currentRole === 'director'
            ? [
                { name: 'فضاء مدير المؤسسة (الرئيسي)', path: ROUTES.DIRECTOR_PORTAL, icon: Building2 },
                { name: t('nav.reports', 'التقارير الإحصائية الرسمية'), path: ROUTES.REPORTS, icon: BarChart3 },
                { name: t('nav.admin_templates', 'نماذج وثائق إدارية'), path: ROUTES.ADMIN_TEMPLATES, icon: FileText },
              ]
            : []),
          ...(currentRole === 'economist'
            ? [
                { name: 'فضاء المقتصد (الرئيسي)', path: ROUTES.ECONOMIST_PORTAL, icon: Wallet },
                { name: t('nav.budget_purchases', 'الميزانية والطلبيات'), path: ROUTES.BUDGET_PURCHASES, icon: Wallet },
                { name: t('nav.inventory_cards', 'بطاقات الجرد'), path: ROUTES.INVENTORY_CARDS, icon: FileText },
          { name: t('nav.official_registries', 'السجلات الرسمية'), path: ROUTES.OFFICIAL_REGISTRIES, icon: BookOpen },
                { name: t('nav.scrapping', 'إسقاط التجهيزات والتكهين'), path: ROUTES.SCRAPPING, icon: Trash2 },
              ]
            : []),
          ...(isOwner ? [{ name: t('nav.admin_dashboard', 'لوحة الإدارة المركزية'), path: ROUTES.ADMIN, icon: ShieldCheck }] : []),
        ],
      },
      {
        title: t('nav.inventory_group', 'الجرد والمخزون'),
        icon: Package,
        items: [
          { name: t('nav.chemicals', 'الكواشف الكيميائية'), path: ROUTES.CHEMICALS, icon: FlaskConical },
          { name: t('nav.glassware_store', 'مخزن الزجاجيات'), path: ROUTES.GLASSWARE_STORE, icon: Beaker },
          { name: t('nav.equipment', 'سجل الوسائل التعليمية'), path: ROUTES.EQUIPMENT, icon: Beaker },
          { name: t('nav.inventory_cards', 'بطاقات الجرد'), path: ROUTES.INVENTORY_CARDS, icon: FileText },
          { name: t('nav.tech_inventory', 'جرد التجهيزات التقنية'), path: ROUTES.TECH_INVENTORY, icon: Monitor },
          { name: t('nav.consumables_sds', 'جرد المستهلكات و SDS'), path: ROUTES.CONSUMABLES_SDS, icon: Package },
          { name: t('nav.glassware_breakage', 'جرد الزجاجيات والكسور'), path: ROUTES.GLASSWARE_BREAKAGE, icon: Beaker },
          { name: t('nav.chemical_storage', 'مصفوفة التوافق'), path: ROUTES.CHEMICAL_STORAGE, icon: ShieldCheck },
          { name: t('nav.maintenance', 'الصيانة والمعايرة'), path: ROUTES.MAINTENANCE, icon: Wrench },
          { name: t('nav.scrapping', 'إسقاط التجهيزات'), path: ROUTES.SCRAPPING, icon: Trash2 },
          { name: t('nav.loan_request', 'إعارة الوسائل'), path: ROUTES.LOAN_REQUEST, icon: RefreshCw },
          { name: t('nav.qr_print_center', 'مركز الطباعة (QR)'), path: ROUTES.QR_PRINT_CENTER, icon: Printer },
          { name: t('nav.calculators', 'الحاسبة المخبرية'), path: ROUTES.CALCULATORS, icon: Calculator },
          { name: 'سجل حركات المخزن', path: ROUTES.INVENTORY_AUDIT_TRAIL, icon: History },
          { name: 'مقترحات إعادة الطلب', path: ROUTES.INVENTORY_REORDER, icon: ShoppingCart },
        ],
      },
      {
        title: t('nav.pedagogical_group', 'المتابعة البيداغوجية'),
        icon: BookOpen,
        items: [
          { name: t('nav.daily_report', 'التقارير اليومية'), path: ROUTES.DAILY_REPORT, icon: FileText },
          { name: t('nav.lab_assistant', 'مساعد مخبري (AI)'), path: ROUTES.LAB_ASSISTANT, icon: Sparkles },
          { name: t('nav.lab_experiments', 'سجل التجارب المخبرية'), path: ROUTES.LAB_EXPERIMENTS, icon: FlaskConical },
          { name: t('nav.teachers', 'فريق الأساتذة'), path: ROUTES.TEACHERS, icon: Users },
          { name: t('nav.document_library', 'المكتبة الرقمية'), path: ROUTES.DOCUMENT_LIBRARY, icon: Folder },
          { name: t('nav.school_legislation', 'التشريع المدرسي'), path: ROUTES.SCHOOL_LEGISLATION, icon: Scale },
          { name: t('nav.timetable', 'جدولة الحصص'), path: ROUTES.TIMETABLE, icon: Clock },
          { name: t('nav.lab_schedule', 'جدول استعمال المخابر'), path: ROUTES.LAB_SCHEDULE, icon: Clock },
          { name: t('nav.pedagogical_tracking', 'المتابعة البيداغوجية'), path: ROUTES.PEDAGOGICAL_TRACKING, icon: GraduationCap },
          { name: t('nav.follow_up_registry', 'سجل المتابعة'), path: ROUTES.FOLLOW_UP_REGISTRY, icon: BookOpen },
          { name: t('nav.student_groups', 'تسيير الأفواج'), path: ROUTES.STUDENT_GROUPS, icon: Users },
          { name: t('nav.activity_request', 'طلب نشاط تطبيقي'), path: ROUTES.ACTIVITY_REQUEST, icon: PlusCircle },
          { name: t('nav.smart_forms', 'المولد الذكي للنماذج'), path: ROUTES.SMART_FORMS, icon: FileText },
          { name: t('nav.archive', 'الأرشيف الرقمي'), path: ROUTES.ARCHIVE, icon: Archive },
          { name: t('nav.sync', 'مزامنة الحصص'), path: ROUTES.SYNC, icon: RefreshCw },
          { name: t('nav.worksheet_generator', 'مولد أوراق العمل'), path: ROUTES.WORKSHEET_GENERATOR, icon: FileSpreadsheet },
        ],
      },
      {
        title: t('nav.safety_group', 'الأمن والسلامة'),
        icon: ShieldAlert,
        items: [
          { name: t('nav.safety', 'الأمن والسلامة'), path: ROUTES.SAFETY, icon: ShieldAlert },
          { name: t('nav.safety_guide', 'دليل السلامة'), path: ROUTES.SAFETY_GUIDE, icon: LifeBuoy },
          { name: t('nav.chemical_storage', 'مصفوفة التوافق'), path: ROUTES.CHEMICAL_STORAGE, icon: ShieldCheck },
          { name: t('nav.chemical_waste', 'إدارة النفايات الكيميائية'), path: ROUTES.CHEMICAL_WASTE, icon: Trash2 },
          { name: t('nav.consumables_sds', 'بطاقات بيانات السلامة (SDS)'), path: ROUTES.CONSUMABLES_SDS, icon: Package },
          { name: t('nav.glassware_breakage', 'سجل الزجاجيات والكسور'), path: ROUTES.GLASSWARE_BREAKAGE, icon: Beaker },
          { name: t('nav.maintenance_safety', 'الصيانة الوقائية'), path: ROUTES.MAINTENANCE, icon: Wrench },
          { name: t('nav.scrapping_safety', 'إسقاط وتكهين المعدات'), path: ROUTES.SCRAPPING, icon: Trash2 },
        ],
      },
      {
        title: t('nav.resources_group', 'الموارد العلمية'),
        icon: Atom,
        items: [
          { name: t('nav.periodic_table', 'الجدول الدوري'), path: ROUTES.PERIODIC_TABLE, icon: Atom },
          { name: t('nav.atom_3d', 'مجسمات الذرات 3D'), path: ROUTES.ATOM_3D, icon: Atom },
          { name: t('nav.chemistry_tools', 'أدوات الكيمياء'), path: ROUTES.CHEMISTRY_TOOLS, icon: Binary },
          { name: t('nav.virtual_lab', 'المخبر الافتراضي'), path: ROUTES.VIRTUAL_LAB, icon: FlaskConical },
          { name: t('nav.exao', 'التجريب بالحاسوب (EXAO)'), path: ROUTES.EXAO, icon: Activity },
          { name: t('nav.physics_sim', 'محاكاة فيزيائية'), path: ROUTES.PHYSICS_SIMULATIONS, icon: Zap },
          { name: t('nav.virtual_microscope', 'المجهر الافتراضي'), path: ROUTES.VIRTUAL_MICROSCOPE, icon: Microscope },
          { name: t('nav.scientific_calculator', 'الحاسبة العلمية'), path: ROUTES.SCIENTIFIC_CALCULATOR, icon: Calculator },
          { name: t('nav.lab_calculators', 'الحاسبة المخبرية'), path: ROUTES.CALCULATORS, icon: Calculator },
          { name: t('nav.educational_map', 'الخريطة التربوية'), path: ROUTES.EDUCATIONAL_MAP, icon: Map },
          { name: t('nav.molecular_viewer', 'عارض الجزيئات 3D'), path: ROUTES.MOLECULAR_VIEWER, icon: Dna },
          { name: t('nav.astronomy', 'الفضاء وعلم الفلك'), path: ROUTES.ASTRONOMY, icon: Telescope },
          { name: t('nav.earth_sciences', 'علوم الأرض والجيولوجيا'), path: ROUTES.EARTH_SCIENCES, icon: Globe },
          { name: t('nav.anatomy', 'نماذج التشريح 3D'), path: ROUTES.ANATOMY, icon: Heart },
          { name: t('nav.worksheet_generator', 'مولد أوراق العمل'), path: ROUTES.WORKSHEET_GENERATOR, icon: FileSpreadsheet },
        ],
      },
      {
        title: t('nav.admin_settings_group', 'الإدارة والإعدادات'),
        icon: Settings,
        items: [
          { name: t('nav.admin_templates', 'نماذج وثائق إدارية'), path: ROUTES.ADMIN_TEMPLATES, icon: FileText },
          { name: t('nav.personal_settings', 'الإعدادات الشخصية'), path: ROUTES.SETTINGS, icon: Settings },
          { name: t('nav.backup_center', 'مركز النسخ والبيانات'), path: ROUTES.BACKUP_CENTER, icon: Database },
          { name: t('nav.database_management', 'إدارة قاعدة البيانات'), path: ROUTES.DATABASE_MANAGEMENT, icon: Server },
          { name: t('nav.reports', 'التقارير الإحصائية الرسمية'), path: ROUTES.REPORTS, icon: BarChart3 },
          { name: t('nav.budget_purchases', 'الميزانية والطلبيات'), path: ROUTES.BUDGET_PURCHASES, icon: Wallet },
          { name: t('nav.professional_exams', 'الإمتحانات المهنية'), path: ROUTES.PROFESSIONAL_EXAMS, icon: Award },
          { name: t('nav.school_calendar', 'الرزنامة المدرسية'), path: ROUTES.SCHOOL_CALENDAR, icon: CalendarDays },
          { name: t('nav.official_bulletin', 'النشرة الرسمية'), path: ROUTES.OFFICIAL_BULLETIN, icon: Newspaper },
          { name: t('nav.education_directorates', 'مديريات التربية'), path: ROUTES.EDUCATION_DIRECTORATES, icon: Landmark },
          { name: t('nav.employee_space', 'فضاء الموظف'), path: 'https://mowadaf.education.dz/', icon: ExternalLink, external: true },
          { name: t('nav.important_links', 'موارد وروابط هامة'), path: ROUTES.IMPORTANT_LINKS, icon: ExternalLink },
          { name: t('nav.diagnostic', 'تشخيص النظام والاتصال'), path: ROUTES.DIAGNOSTIC, icon: Activity },
          { name: t('nav.design_system', 'نظام التصميم والواجهة'), path: ROUTES.DESIGN_SYSTEM, icon: Sparkles },
          { name: t('nav.support', 'الدعم والاقتراحات'), path: ROUTES.SUPPORT, icon: MessageSquare },
        ],
      },
    ],
    [currentRole, activeLabRank, isOwner, t]
  );

  const filteredNavigationGroups = useMemo(() => {
    return navigationGroups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => {
          if (item.external) return true;
          if (item.path === ROUTES.ADMIN) return isOwner;
          return isRouteEffectivelyAllowed(currentRole, item.path, isOwner);
        }),
      }))
      .filter((group) => group.items.length > 0);
  }, [navigationGroups, currentRole, isOwner, isRouteEffectivelyAllowed]);

  const activeRoleGroupTitle = navigationGroups[0]?.title || `فضاء ${activeLabRank}`;
  const [expandedGroups, setExpandedGroups] = useState<string[]>([
    activeRoleGroupTitle,
    t('nav.inventory_group', 'الجرد والمخزون'),
  ]);

  useEffect(() => {
    if (activeRoleGroupTitle) {
      setExpandedGroups((prev) => (prev.includes(activeRoleGroupTitle) ? prev : [activeRoleGroupTitle, ...prev]));
    }
  }, [activeRoleGroupTitle]);

  const handleLogout = async () => {
    logoutRole();
    clearUserScopedStorage();
    queryClient.clear();
    try {
      await signOutWithSessionCleanup(auth);
    } catch { /* ignore signOut errors during logout */ }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('role_changed'));
    }
    navigate(ROUTES.LOGIN);
  };

  const isRtl = Boolean(i18n.language?.startsWith('ar'));
  const cleanPathname = location.pathname.split('?')[0].split('#')[0];
  const isAdminRoute = cleanPathname === ROUTES.ADMIN || cleanPathname.startsWith(`${ROUTES.ADMIN}/`);

  if (!isOwner && (isAccountDisabled || systemConfig.maintenanceMode)) {
    return (
      <AccountStatusGate
        isAccountDisabled={isAccountDisabled}
        maintenanceMode={systemConfig.maintenanceMode}
        maintenanceMessage={systemConfig.maintenanceMessage}
        maintenanceEta={systemConfig.maintenanceEta}
        onLogout={handleLogout}
      />
    );
  }

  if (isOwner && isAdminRoute) {
    return (
      <ErrorBoundary>
        <Suspense
          fallback={
            <div className="min-h-screen bg-background flex items-center justify-center">
              <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          }
        >
          <RoleProtectedRoute>
            <Outlet />
          </RoleProtectedRoute>
        </Suspense>
      </ErrorBoundary>
    );
  }

  return (
    <div className="min-h-screen bg-surface flex text-foreground overflow-x-hidden">
      <SidebarNavigation
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        isRtl={isRtl}
        navigationGroups={filteredNavigationGroups}
        expandedGroups={expandedGroups}
        setExpandedGroups={setExpandedGroups}
        onLogout={handleLogout}
      />

      <div className={cn('flex-1 flex flex-col transition-all duration-300 print:ms-0 min-w-0 w-full', isSidebarOpen ? 'md:ms-72' : 'md:ms-20')}>
        <TopHeaderBar
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          onOpenQRScanner={() => setIsQRScannerOpen(true)}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenCopilot={() => openCopilot()}
          onOpenStatutoryModal={() => setIsStatutoryModalOpen(true)}
          onLogout={handleLogout}
          currentRole={currentRole}
          roleConfig={roleConfig}
          userProfile={userProfile}
          teacherProfile={teacherProfile}
          isOwner={isOwner}
        />

        <main role="main" aria-label="المحتوى الرئيسي" className="p-4 md:p-8 print:p-0 overflow-x-hidden print:overflow-visible print:w-full">
          {!isOwner && systemConfig.readOnlyMode && (
            <div className="mb-4 px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-800 dark:text-amber-300 text-xs font-bold flex items-center gap-2 no-print">
              <ShieldAlert size={16} className="shrink-0" />
              <span>المنصة في وضع القراءة والأرشفة المؤقتة (Read-Only Mode) — قد تكون بعض التعديلات معلقة مؤقتاً.</span>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5 no-print">
            <Breadcrumbs />
            <UnifiedPageActions />
          </div>
          <ErrorBoundary>
            <Suspense
              fallback={
                <div className="flex justify-center items-center h-64 w-full">
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                    <p className="text-secondary font-bold animate-pulse text-sm">جاري التحميل...</p>
                  </div>
                </div>
              }
            >
              <RoleProtectedRoute>
                <Outlet />
              </RoleProtectedRoute>
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>

      <GlobalSearch isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      {/* QR Scanner Modal */}
      <AnimatePresence>
        {isQRScannerOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4" dir="rtl">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsQRScannerOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="relative bg-surface w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-outline/10"
            >
              <div className="p-5 flex justify-between items-center border-b border-outline/10">
                <h3 className="text-lg font-black text-primary flex items-center gap-2">
                  <QrCode size={22} />
                  <span>ماسح رموز QR</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setIsQRScannerOpen(false)}
                  aria-label="إغلاق ماسح الرموز"
                  className="p-2 hover:bg-surface-container-high rounded-xl text-secondary hover:text-primary transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 flex flex-col items-center gap-5">
                <div className="w-64 h-64 bg-slate-950 rounded-2xl relative overflow-hidden flex items-center justify-center border border-outline/20">
                  <video
                    ref={qrVideoRef}
                    playsInline
                    muted
                    className={cn('w-full h-full object-cover', !qrScanning && 'hidden')}
                  />
                  {!qrScanning && !qrResult && (
                    <div className="text-center px-4 space-y-2">
                      <QrCode size={42} className="mx-auto text-white/40" />
                      <p className="text-white/70 text-xs font-medium">
                        اضغط تشغيل الكاميرا أو ارفع صورة تحتوي على رمز QR
                      </p>
                    </div>
                  )}
                  {qrScanning && (
                    <>
                      <div className="absolute inset-5 border-2 border-emerald-400/70 rounded-xl pointer-events-none" />
                      <div className="w-52 h-0.5 bg-emerald-400 absolute top-1/2 -translate-y-1/2 animate-pulse pointer-events-none" />
                    </>
                  )}
                  {qrResult && (
                    <div className="p-4 text-center space-y-2 text-emerald-300">
                      <CheckCircle2 size={36} className="mx-auto" />
                      <p className="text-xs font-bold">تمت قراءة الرمز بنجاح</p>
                    </div>
                  )}
                </div>

                {qrError && (
                  <div className="w-full p-3 rounded-xl bg-error/10 border border-error/25 text-error text-xs font-bold text-center">
                    {qrError}
                  </div>
                )}

                {qrResult ? (
                  <div className="w-full space-y-3">
                    <div className="p-3 rounded-xl bg-surface-container-low border border-outline/15 text-xs font-mono break-all text-primary" dir="ltr">
                      {qrResult}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleQrNavigateResult(qrResult)}
                        className="flex-1 bg-primary text-on-primary py-3 rounded-xl text-xs font-bold hover:bg-primary/90 flex items-center justify-center gap-1.5"
                      >
                        <span>فتح / بحث</span>
                        <ArrowLeft size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={startQrCamera}
                        className="px-4 py-3 rounded-xl border border-outline/20 text-xs font-bold text-primary hover:bg-surface-container"
                      >
                        مسح آخر
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-center text-xs text-secondary font-medium">
                      وجّه الكاميرا نحو ملصق QR على التجهيز أو القارورة للانتقال الفوري إلى بطاقته
                    </p>
                    <input
                      ref={qrFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleQrImageUpload}
                      className="hidden"
                    />
                    <div className="w-full flex items-center gap-2">
                      <button
                        type="button"
                        onClick={qrScanning ? stopQrCamera : startQrCamera}
                        className="flex-1 bg-primary text-on-primary py-3 rounded-xl text-xs font-bold hover:bg-primary/90 flex items-center justify-center gap-2 transition-colors"
                      >
                        <Camera size={16} />
                        <span>{qrScanning ? 'إيقاف الكاميرا' : 'تشغيل الكاميرا'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => qrFileInputRef.current?.click()}
                        className="px-4 py-3 rounded-xl border border-outline/20 bg-surface-container-low hover:bg-surface-container text-xs font-bold text-primary flex items-center gap-1.5"
                      >
                        <Upload size={15} />
                        <span>صورة</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <StatutoryProfileModal
        isOpen={isStatutoryModalOpen || (needsStatutorySetup && systemConfig.enforceStatutorySetup)}
        onClose={() => setIsStatutoryModalOpen(false)}
        isMandatory={needsStatutorySetup && systemConfig.enforceStatutorySetup}
      />
    </div>
  );
}
