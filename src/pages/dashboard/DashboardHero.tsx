import React from 'react';
import {
  Database,
  FileDown,
  FileUp,
  FlaskConical,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface DashboardQuickAction {
  title: string;
  icon: LucideIcon;
  path: string;
}

interface DashboardHeroProps {
  currentDateAr: string;
  currentTime: string;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onImportXLS: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isImporting: boolean;
  onExportTemplate: () => void;
  onSmartUpdate: () => void;
  isSmartUpdating: boolean;
  activeLabRank: string;
  corps?: string;
  institution?: string;
  directorate?: string;
  commune?: string;
  quickActions: DashboardQuickAction[];
  onNavigate: (path: string) => void;
}

export const DashboardHero: React.FC<DashboardHeroProps> = ({
  currentDateAr,
  currentTime,
  fileInputRef,
  onImportXLS,
  isImporting,
  onExportTemplate,
  onSmartUpdate,
  isSmartUpdating,
  activeLabRank,
  corps,
  institution,
  directorate,
  commune,
  quickActions,
  onNavigate,
}) => {
  const resolvedInstitution =
    institution ||
    (typeof window !== 'undefined' ? localStorage.getItem('algeria_lab_school_name') : null) ||
    'المؤسسة التعليمية';

  return (
    <>
      <input
        type="file"
        ref={fileInputRef}
        onChange={onImportXLS}
        className="hidden"
        accept=".xls,.xlsx"
      />

      {/* ── 1. Top Header & Live Status Bar ──────────────────────────────── */}
      <header className="pt-2 pb-1 border-b border-outline/10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-primary">
              <span>الأرضية الرقمية للمخابر التعليمية</span>
              <span aria-hidden="true">·</span>
              <span className="text-on-surface/60 font-mono tabular-nums">{currentDateAr}</span>
              <span aria-hidden="true">·</span>
              <span className="text-on-surface/60 font-mono tabular-nums">{currentTime}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-primary tracking-tight font-sans">
              مركز القيادة والتحكم للمخابر
            </h1>
            <p className="text-sm font-medium text-on-surface/70">
              متابعة آنية للتجهيزات، الكواشف الكيميائية، جداول الحصص والتجارب المخبرية.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isImporting}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-container-low text-primary text-xs font-bold border border-outline/10 hover:bg-surface-container hover:border-primary/20 transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              {isImporting ? <RefreshCw size={14} className="animate-spin" /> : <FileUp size={14} />}
              استيراد سجلات Excel
            </button>

            <button
              onClick={onExportTemplate}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-container-low text-primary text-xs font-bold border border-outline/10 hover:bg-surface-container hover:border-primary/20 transition-colors whitespace-nowrap"
            >
              <FileDown size={14} />
              تصدير الهيكل المرجعي
            </button>

            <button
              onClick={onSmartUpdate}
              disabled={isSmartUpdating}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 transition-colors shadow-sm disabled:opacity-50 whitespace-nowrap"
            >
              {isSmartUpdating ? <RefreshCw size={14} className="animate-spin" /> : <Sparkles size={14} />}
              تحديث المعرفات الذكي
            </button>
          </div>
        </div>
      </header>

      {/* ── Statutory Rank & Institutional Collaboration Banner ── */}
      <section
        aria-label="بيانات الرتبة والربط المؤسساتي"
        className="p-4 rounded-2xl bg-gradient-to-r from-primary/10 via-surface-container to-emerald-500/10 border border-primary/20 shadow-xs"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-md">
              <FlaskConical size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-base font-black text-primary">{activeLabRank}</span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
                  فضاء {activeLabRank} (معتمد رسمياً)
                </span>
                <span className="text-[10px] text-on-surface/60 font-bold">
                  {corps || 'سلك موظفي المخابر (المرسوم التنفيذي 25-54)'}
                </span>
              </div>
              <p className="text-xs text-on-surface/80 font-medium mt-0.5">
                المؤسسة: <strong className="text-primary font-bold">{resolvedInstitution}</strong>
                {directorate && ` · ${directorate}`}
                {commune && ` · بلدية ${commune}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-on-surface/70 bg-surface/80 p-2.5 rounded-xl border border-outline/10 self-start md:self-center">
            <Database size={16} className="text-primary shrink-0" />
            <div className="text-start">
              <span className="block font-black text-primary text-[11px]">قاعدة البيانات المشتركة للمؤسسة</span>
              <span className="block text-[10px] text-on-surface/60">
                مرتبطة تلقائياً مع: الأساتذة · الناظر · المدير · المقتصد
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. Quick Command Bar ────────────────────────────────────────── */}
      <section aria-label="الإجراءات السريعة" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-on-surface/60 uppercase tracking-wider">
            الإجراءات السريعة الأكثر استخداماً
          </h2>
          <span className="text-xs text-primary font-bold">الوصول المباشر بنقرة واحدة</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickActions.map((action) => {
            const ActionIcon = action.icon;
            return (
              <button
                key={action.title}
                onClick={() => onNavigate(action.path)}
                className="flex flex-col items-center justify-center gap-2 p-3.5 rounded-xl bg-surface-container-lowest border border-outline/10 hover:border-primary/40 hover:bg-primary/5 transition-all text-center group cursor-pointer"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-colors">
                  <ActionIcon size={20} />
                </div>
                <span className="text-xs font-bold text-on-surface group-hover:text-primary transition-colors">
                  {action.title}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
};
