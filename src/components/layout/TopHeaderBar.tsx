import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Building2,
  FileCheck,
  FlaskConical,
  Globe,
  GraduationCap,
  LogOut,
  Menu,
  Moon,
  Printer,
  QrCode,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Wallet,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { auth } from '../../firebase';
import { ROUTES } from '../../config/routes';
import { cn } from '../../lib/utils';
import NotificationCenter from '../NotificationCenter';
import { RoleInfo, UserProfileData, UserRole } from '../../context/UserRoleContext';
import { Teacher } from '../../types/teachers';

const DEFAULT_AVATAR_SVG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><rect width='128' height='128' fill='%232b3d22'/><circle cx='64' cy='48' r='22' fill='%23d3e9c3'/><path d='M24 114c0-22 18-36 40-36s40 14 40 36' fill='%23d3e9c3'/></svg>";

interface TopHeaderBarProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  isDarkMode: boolean;
  setIsDarkMode: (dark: boolean) => void;
  onOpenQRScanner: () => void;
  onOpenPrintSettings: () => void;
  onOpenSearch: () => void;
  onOpenCopilot: () => void;
  onOpenStatutoryModal: () => void;
  onLogout: () => void;
  currentRole: UserRole;
  roleConfig: RoleInfo;
  userProfile: UserProfileData | null;
  teacherProfile: Teacher | null;
  isOwner: boolean;
}

export default function TopHeaderBar({
  isSidebarOpen,
  setIsSidebarOpen,
  isDarkMode,
  setIsDarkMode,
  onOpenQRScanner,
  onOpenPrintSettings,
  onOpenSearch,
  onOpenCopilot,
  onOpenStatutoryModal,
  onLogout,
  currentRole,
  roleConfig,
  userProfile,
  teacherProfile,
  isOwner,
}: TopHeaderBarProps) {
  const { t, i18n } = useTranslation();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    if (isProfileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isProfileMenuOpen]);

  const avatarSrc = (auth.currentUser?.photoURL || DEFAULT_AVATAR_SVG).replace(/=s\d+(-c)?/g, '=s400-c');

  return (
    <header className="h-16 bg-surface/80 backdrop-blur-md sticky top-0 z-20 flex justify-between items-center gap-2 px-3 sm:px-4 md:px-8 no-print">
      <div className="flex items-center gap-1.5 sm:gap-2 md:gap-4 min-w-0">
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          aria-label={isSidebarOpen ? 'طي القائمة الجانبية' : 'توسيع القائمة الجانبية'}
          title={isSidebarOpen ? 'طي القائمة الجانبية' : 'توسيع القائمة الجانبية'}
          className="p-2 hover:bg-secondary-container/50 rounded-xl text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 shrink-0"
        >
          <Menu size={20} className={cn('transition-transform duration-200', isSidebarOpen ? 'rotate-90 md:rotate-0' : '')} />
        </button>
        <h2 className="text-sm sm:text-base md:text-lg font-bold text-primary truncate max-w-[140px] sm:max-w-none">
          {t('header.app_title', 'نظام تسيير المخابر')}
        </h2>
      </div>

      <div className="flex items-center gap-1 sm:gap-2 md:gap-4 shrink-0">
        <div className="relative group">
          <button
            className="p-1.5 sm:p-2 hover:bg-secondary-container/50 rounded-xl text-primary transition-all flex items-center gap-1"
            title="تغيير اللغة"
          >
            <Globe size={18} className="sm:w-5 sm:h-5" />
          </button>
          <div className="absolute top-full end-0 mt-2 w-32 bg-surface-container-highest rounded-xl shadow-xl border border-outline-variant p-2 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
            {['ar', 'fr', 'en'].map((lng) => (
              <button
                key={lng}
                onClick={() => i18n.changeLanguage(lng)}
                className={cn(
                  'w-full text-start px-4 py-2 rounded-lg text-sm transition-all',
                  i18n.language === lng ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-surface-container-low text-secondary'
                )}
              >
                {t(`language.${lng}`)}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="p-2 hover:bg-secondary-container/50 rounded-xl text-primary transition-all hidden sm:block"
          title={t('header.switch_theme')}
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <button
          onClick={onOpenQRScanner}
          className="p-2 hover:bg-secondary-container/50 rounded-xl text-primary transition-all hidden sm:block"
          title={t('header.scan_qr')}
        >
          <QrCode size={20} />
        </button>

        <button
          onClick={onOpenPrintSettings}
          className="p-2 hover:bg-secondary-container/50 rounded-xl text-primary transition-all hidden sm:block"
          title="لوحة إعدادات وخيارات الطباعة"
        >
          <Printer size={20} />
        </button>

        <button
          type="button"
          onClick={onOpenCopilot}
          title="المساعد الذكي للصفحة (Ctrl+I)"
          aria-label="المساعد الذكي للصفحة"
          className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-primary text-on-primary hover:bg-primary/90 text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <Sparkles size={15} className="shrink-0" />
          <span className="hidden sm:inline">مساعد AI</span>
        </button>

        <div className="relative hidden md:block">
          <button
            onClick={onOpenSearch}
            className="bg-surface-container-high border-none rounded-xl py-2 pe-10 ps-4 w-52 text-sm text-start text-outline/70 hover:bg-surface-container-highest transition-all flex items-center justify-between"
          >
            <span>{t('header.search_quick', 'بحث سريع...')}</span>
            <span className="text-[10px] bg-surface-container-low px-1.5 py-0.5 rounded border border-outline/10">⌘K</span>
          </button>
          <Search className="absolute end-3 top-1/2 -translate-y-1/2 text-secondary" size={18} />
        </div>

        {/* Statutory Rank Indicator */}
        <div className="flex items-center gap-2">
          <div
            className={cn(
              'flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-bold border shadow-xs select-none whitespace-nowrap shrink-0',
              roleConfig.badgeClass
            )}
            title={`الرتبة المعتمدة رسمياً: ${userProfile?.grade || roleConfig.label} (${roleConfig.label})`}
          >
            {currentRole === 'director' && <Building2 size={14} className="shrink-0" />}
            {currentRole === 'censor' && <FileCheck size={14} className="shrink-0" />}
            {currentRole === 'teacher' && <GraduationCap size={14} className="shrink-0" />}
            {currentRole === 'lab_manager' && <FlaskConical size={14} className="shrink-0" />}
            {currentRole === 'economist' && <Wallet size={14} className="shrink-0" />}
            <span className="max-w-[88px] sm:max-w-[160px] truncate">
              {userProfile?.grade || (teacherProfile ? teacherProfile.name : roleConfig.label)}
            </span>
            <span className="hidden md:inline-flex items-center gap-1 text-[10px] opacity-80 border-s border-current/20 ps-1.5 font-normal">
              <ShieldCheck size={11} className="shrink-0" />
              <span>{roleConfig.shortLabel}</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3 relative" ref={profileMenuRef}>
          <NotificationCenter />
          <button
            onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
            aria-expanded={isProfileMenuOpen}
            aria-label="قائمة الملف الشخصي"
            className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary/20 hover:border-primary/50 transition-all active:scale-95 ms-1 shrink-0 bg-primary/10"
          >
            <img
              className="w-full h-full object-cover antialiased"
              src={avatarSrc}
              alt="Profile"
              style={{ imageRendering: 'auto' }}
              referrerPolicy="no-referrer"
            />
          </button>

          <AnimatePresence>
            {isProfileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute end-0 top-full mt-2 w-64 max-w-[calc(100vw-2rem)] bg-surface-container-highest rounded-2xl shadow-2xl border border-outline-variant/40 p-2 z-50 text-start"
              >
                <div className="px-4 py-3 border-b border-outline-variant/50 mb-2">
                  <p className="text-sm font-bold text-primary truncate">
                    {teacherProfile ? teacherProfile.name : (auth.currentUser?.displayName || roleConfig.label)}
                  </p>
                  <p className="text-[10px] text-secondary truncate mb-2">
                    {teacherProfile ? `الرمز: ${teacherProfile.functionalCode}` : (auth.currentUser?.email || auth.currentUser?.phoneNumber || 'حساب معتمد')}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-black border shadow-xs', roleConfig.badgeClass)}>
                      {roleConfig.label}
                    </span>
                  </div>
                </div>

                <Link
                  to={roleConfig.defaultPath}
                  onClick={() => setIsProfileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-2 text-sm text-primary font-bold hover:bg-primary/5 rounded-xl transition-colors mb-1"
                >
                  <Award size={18} className="text-primary" />
                  <span>{roleConfig.label}</span>
                </Link>

                {isOwner && (
                  <Link
                    to={ROUTES.ADMIN}
                    onClick={() => setIsProfileMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2 text-sm text-emerald-800 font-bold hover:bg-emerald-50 rounded-xl transition-colors mb-1"
                  >
                    <ShieldCheck size={18} className="text-emerald-600" />
                    <span>لوحة الإدارة المركزية</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setIsProfileMenuOpen(false);
                    onOpenStatutoryModal();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-primary font-bold hover:bg-primary/5 rounded-xl transition-colors mb-1 text-start"
                >
                  <ShieldCheck size={18} className="text-secondary" />
                  <span>تحديد واستكمال بيانات الفضاء</span>
                </button>

                <Link
                  to={ROUTES.SETTINGS}
                  onClick={() => setIsProfileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-2 text-sm text-secondary hover:bg-primary/5 rounded-xl transition-colors"
                >
                  <Settings size={18} />
                  <span>الإعدادات</span>
                </Link>

                <button
                  onClick={onLogout}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-error hover:bg-error/5 rounded-xl transition-colors mt-1"
                >
                  <LogOut size={18} />
                  <span>تسجيل الخروج</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
