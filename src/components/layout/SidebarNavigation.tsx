import React, { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, LogOut, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from 'react-i18next';
import logo from '/ministry-logo.png';
import { cn } from '../../lib/utils';

export interface NavItem {
  name: string;
  path: string;
  icon: React.ComponentType<any>;
  external?: boolean;
}

export interface NavGroup {
  title: string;
  icon: React.ComponentType<any>;
  items: NavItem[];
}

interface SidebarNavigationProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  isRtl: boolean;
  navigationGroups: NavGroup[];
  expandedGroups: string[];
  setExpandedGroups: React.Dispatch<React.SetStateAction<string[]>>;
  onLogout: () => void;
}

export default function SidebarNavigation({
  isSidebarOpen,
  setIsSidebarOpen,
  isRtl,
  navigationGroups,
  expandedGroups,
  setExpandedGroups,
  onLogout,
}: SidebarNavigationProps) {
  const { t } = useTranslation();
  const location = useLocation();
  const [hoveredGroupFlyout, setHoveredGroupFlyout] = useState<{
    group: NavGroup;
    top: number;
  } | null>(null);
  const [hoveredItemTooltip, setHoveredItemTooltip] = useState<{
    name: string;
    top: number;
  } | null>(null);
  const flyoutTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleGroupMouseEnter = (group: NavGroup, e: React.MouseEvent<HTMLElement>) => {
    if (!isSidebarOpen) {
      if (flyoutTimeoutRef.current) clearTimeout(flyoutTimeoutRef.current);
      const rect = e.currentTarget.getBoundingClientRect();
      setHoveredItemTooltip(null);
      setHoveredGroupFlyout({
        group,
        top: Math.max(70, Math.min(window.innerHeight - 240, rect.top + rect.height / 2)),
      });
    }
  };

  const handleGroupMouseLeave = () => {
    if (flyoutTimeoutRef.current) clearTimeout(flyoutTimeoutRef.current);
    flyoutTimeoutRef.current = setTimeout(() => {
      setHoveredGroupFlyout(null);
    }, 200);
  };

  const handleFlyoutMouseEnter = () => {
    if (flyoutTimeoutRef.current) clearTimeout(flyoutTimeoutRef.current);
  };

  const handleFlyoutMouseLeave = () => {
    if (flyoutTimeoutRef.current) clearTimeout(flyoutTimeoutRef.current);
    flyoutTimeoutRef.current = setTimeout(() => {
      setHoveredGroupFlyout(null);
    }, 150);
  };

  const handleItemMouseEnter = (name: string, e: React.MouseEvent<HTMLElement>) => {
    if (!isSidebarOpen) {
      if (flyoutTimeoutRef.current) clearTimeout(flyoutTimeoutRef.current);
      const rect = e.currentTarget.getBoundingClientRect();
      setHoveredItemTooltip({
        name,
        top: rect.top + rect.height / 2,
      });
    }
  };

  const handleItemMouseLeave = () => {
    setHoveredItemTooltip(null);
  };

  return (
    <>
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden"
          />
        )}
      </AnimatePresence>

      <aside
        dir={isRtl ? 'rtl' : 'ltr'}
        className={cn(
          'fixed start-0 top-0 h-full z-40 flex flex-col bg-surface-container-low transition-all duration-300 no-print border-e border-outline-variant/10 shadow-sm',
          isSidebarOpen
            ? 'w-72 translate-x-0'
            : 'rtl:max-md:translate-x-full ltr:max-md:-translate-x-full md:translate-x-0 md:w-20 w-72 md:transform-none'
        )}
      >
        <div
          className={cn(
            'flex flex-col items-center gap-2 transition-all relative border-b border-outline-variant/10 shrink-0',
            isSidebarOpen ? 'p-6' : 'px-2 py-4'
          )}
        >
          {isSidebarOpen && (
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="md:hidden absolute top-4 end-4 p-2 text-secondary hover:text-primary rounded-full hover:bg-secondary-container/40 transition-colors"
              aria-label="إغلاق القائمة"
            >
              <X size={20} />
            </button>
          )}
          <img
            className={cn('object-contain transition-all shrink-0', isSidebarOpen ? 'w-16 h-16' : 'w-10 h-10')}
            src={logo}
            alt="Logo"
          />
          {isSidebarOpen && (
            <div className="text-center mt-1 px-2 overflow-hidden">
              <h1 className="text-base sm:text-lg font-black text-primary leading-tight">
                {t('header.platform_title', 'الأرضية الرقمية — فضاء موظفوا المخابر')}
              </h1>
              <p className="text-[10px] text-secondary font-bold leading-tight mt-1">
                {t('header.ministry', 'وزارة التربية الوطنية')}
              </p>
            </div>
          )}
        </div>

        <nav
          role="navigation"
          aria-label="القائمة الرئيسية"
          className={cn(
            'flex-1 overflow-y-auto no-scrollbar transition-all',
            isSidebarOpen ? 'px-4 py-4 space-y-3' : 'px-2 py-3 space-y-2 overflow-x-hidden'
          )}
        >
          {navigationGroups.map((group) => {
            const isExpanded = expandedGroups.includes(group.title);
            const hasActiveItem = group.items.some((item) => !item.external && location.pathname === item.path);
            const GroupIcon = group.icon;

            const toggleGroup = () => {
              setExpandedGroups((prev) =>
                prev.includes(group.title) ? prev.filter((item) => item !== group.title) : [...prev, group.title]
              );
            };

            return (
              <div key={group.title} className="space-y-1 w-full">
                {isSidebarOpen ? (
                  <>
                    <button
                      onClick={toggleGroup}
                      className={cn(
                        'w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all duration-200 group/title',
                        isExpanded
                          ? 'text-primary bg-primary/10 font-black'
                          : hasActiveItem
                          ? 'text-primary font-bold bg-primary/5'
                          : 'text-secondary hover:bg-secondary-container/30 hover:text-primary'
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <GroupIcon size={19} className={cn('shrink-0', (isExpanded || hasActiveItem) && 'text-primary')} />
                        <span className="text-xs font-bold truncate">{group.title}</span>
                      </div>
                      <motion.div
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                        className="shrink-0"
                      >
                        <ChevronDown size={15} className="text-secondary/60 group-hover/title:text-primary" />
                      </motion.div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: 'easeInOut' }}
                          className="overflow-hidden ps-3 ms-2.5 border-s-2 border-outline-variant/30 flex flex-col gap-1 mt-1.5"
                        >
                          {group.items.map((item) => {
                            const isActive = !item.external && location.pathname === item.path;
                            const ItemIcon = item.icon;
                            const linkClasses = cn(
                              'flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-200 group/item text-xs',
                              isActive
                                ? 'bg-secondary-container text-primary font-black shadow-xs'
                                : 'text-secondary hover:bg-secondary-container/20 hover:text-primary font-bold'
                            );

                            if (item.external) {
                              return (
                                <a
                                  key={item.path}
                                  href={item.path}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={linkClasses}
                                >
                                  <ItemIcon size={16} className="shrink-0" />
                                  <span className="truncate">{item.name}</span>
                                </a>
                              );
                            }

                            return (
                              <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => {
                                  if (window.innerWidth < 768) {
                                    setIsSidebarOpen(false);
                                  }
                                }}
                                className={linkClasses}
                              >
                                <ItemIcon size={16} className={cn('shrink-0', isActive && 'text-primary')} />
                                <span className="truncate">{item.name}</span>
                              </Link>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </>
                ) : (
                  <div className="flex flex-col items-center w-full">
                    <button
                      onClick={toggleGroup}
                      onMouseEnter={(e) => handleGroupMouseEnter(group, e)}
                      onMouseLeave={handleGroupMouseLeave}
                      title={group.title}
                      aria-label={group.title}
                      className={cn(
                        'w-11 h-11 flex items-center justify-center rounded-2xl transition-all duration-200 relative shrink-0',
                        hasActiveItem
                          ? 'bg-primary text-on-primary shadow-sm'
                          : isExpanded
                          ? 'bg-secondary-container text-primary shadow-xs ring-1 ring-primary/20'
                          : 'text-secondary hover:bg-secondary-container/30 hover:text-primary'
                      )}
                    >
                      <GroupIcon size={20} className="shrink-0" />
                      {hasActiveItem && (
                        <span className="absolute top-1 end-1 w-2.5 h-2.5 bg-error rounded-full ring-2 ring-surface-container-low" />
                      )}
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="flex flex-col items-center gap-1.5 py-1.5 my-1 w-full bg-surface-container/50 rounded-2xl border border-outline-variant/15"
                        >
                          {group.items.map((item) => {
                            const isActive = !item.external && location.pathname === item.path;
                            const ItemIcon = item.icon;
                            const collapsedItemClasses = cn(
                              'w-8 h-8 flex items-center justify-center rounded-xl transition-all duration-200 shrink-0 relative',
                              isActive
                                ? 'bg-primary text-on-primary shadow-xs'
                                : 'text-secondary hover:bg-secondary-container/50 hover:text-primary'
                            );

                            if (item.external) {
                              return (
                                <a
                                  key={item.path}
                                  href={item.path}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onMouseEnter={(e) => handleItemMouseEnter(item.name, e)}
                                  onMouseLeave={handleItemMouseLeave}
                                  title={item.name}
                                  aria-label={item.name}
                                  className={collapsedItemClasses}
                                >
                                  <ItemIcon size={15} className="shrink-0" />
                                </a>
                              );
                            }

                            return (
                              <Link
                                key={item.path}
                                to={item.path}
                                onMouseEnter={(e) => handleItemMouseEnter(item.name, e)}
                                onMouseLeave={handleItemMouseLeave}
                                title={item.name}
                                aria-label={item.name}
                                className={collapsedItemClasses}
                              >
                                <ItemIcon size={15} className={cn('shrink-0', isActive && 'text-on-primary')} />
                                {isActive && (
                                  <span className="absolute -start-1 top-1/2 -translate-y-1/2 w-1 h-3 bg-primary rounded-full" />
                                )}
                              </Link>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className={cn('transition-all border-t border-outline-variant/10 shrink-0', isSidebarOpen ? 'p-4' : 'p-2 flex justify-center')}>
          <button
            onClick={onLogout}
            title={t('header.logout', 'تسجيل الخروج')}
            aria-label={t('header.logout', 'تسجيل الخروج')}
            className={cn(
              'flex items-center text-error hover:bg-error/10 transition-all rounded-2xl',
              isSidebarOpen ? 'w-full gap-3 py-2.5 px-3.5 justify-start' : 'w-11 h-11 justify-center shrink-0'
            )}
          >
            <LogOut size={20} className="shrink-0" />
            {isSidebarOpen && <span className="font-bold text-xs truncate">{t('header.logout', 'تسجيل الخروج')}</span>}
          </button>
        </div>
      </aside>

      {/* Collapsed Sidebar Flyout Menu */}
      <AnimatePresence>
        {!isSidebarOpen && hoveredGroupFlyout && (
          <motion.div
            initial={{ opacity: 0, x: isRtl ? 12 : -12, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: isRtl ? 12 : -12, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            onMouseEnter={handleFlyoutMouseEnter}
            onMouseLeave={handleFlyoutMouseLeave}
            style={{
              position: 'fixed',
              top: hoveredGroupFlyout.top,
              [isRtl ? 'right' : 'left']: '5.25rem',
              transform: 'translateY(-50%)',
            }}
            className="z-50 min-w-[210px] max-w-[280px] bg-surface-container-highest/95 backdrop-blur-md rounded-2xl shadow-2xl border border-outline-variant/30 p-2 text-foreground no-print"
          >
            <div className="flex items-center gap-2.5 px-2.5 py-1.5 border-b border-outline-variant/20 mb-1.5">
              <hoveredGroupFlyout.group.icon size={18} className="text-primary shrink-0" />
              <span className="text-xs font-black text-primary truncate">
                {hoveredGroupFlyout.group.title}
              </span>
            </div>
            <div className="flex flex-col gap-1 max-h-[320px] overflow-y-auto no-scrollbar">
              {hoveredGroupFlyout.group.items.map((item) => {
                const isActive = !item.external && location.pathname === item.path;
                const ItemIcon = item.icon;

                if (item.external) {
                  return (
                    <a
                      key={item.path}
                      href={item.path}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-bold text-secondary hover:bg-secondary-container/40 hover:text-primary transition-colors"
                    >
                      <ItemIcon size={15} className="shrink-0" />
                      <span className="truncate">{item.name}</span>
                    </a>
                  );
                }

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setHoveredGroupFlyout(null)}
                    className={cn(
                      'flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-bold transition-colors',
                      isActive
                        ? 'bg-primary text-on-primary shadow-xs font-black'
                        : 'text-secondary hover:bg-secondary-container/40 hover:text-primary'
                    )}
                  >
                    <ItemIcon size={15} className="shrink-0" />
                    <span className="truncate">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapsed Sub-Item Tooltip */}
      <AnimatePresence>
        {!isSidebarOpen && hoveredItemTooltip && !hoveredGroupFlyout && (
          <motion.div
            initial={{ opacity: 0, x: isRtl ? 8 : -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: isRtl ? 8 : -8 }}
            transition={{ duration: 0.1 }}
            style={{
              position: 'fixed',
              top: hoveredItemTooltip.top,
              [isRtl ? 'right' : 'left']: '5.25rem',
              transform: 'translateY(-50%)',
            }}
            className="z-50 px-3 py-1.5 bg-surface-container-highest/95 backdrop-blur-md text-primary text-xs font-black rounded-xl shadow-xl border border-outline-variant/30 whitespace-nowrap pointer-events-none no-print"
          >
            {hoveredItemTooltip.name}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
