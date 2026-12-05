import React from 'react';
import {
  Database,
  FileJson,
  FileSpreadsheet,
  FileText,
  FileUp,
  FlaskConical,
  RefreshCw,
  Wand2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { ROUTES } from '../../config/routes';

export interface DashboardQuickAction {
  title: string;
  icon: LucideIcon;
  path: string;
}

interface DashboardHeroProps {
  currentDateAr: string;
  currentTime: string;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onImportData: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isImporting: boolean;
  onExportExcel: () => void;
  isExportingExcel: boolean;
  onExportJson: () => void;
  isExportingJson: boolean;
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
  onImportData,
  isImporting,
  onExportExcel,
  isExportingExcel,
  onExportJson,
  isExportingJson,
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

  const anyTransferBusy = isImporting || isExportingExcel || isExportingJson;

  return (
    <>
      <input
        type="file"
        ref={fileInputRef}
        onChange={onImportData}
        className="hidden"
        accept=".xls,.xlsx,.json"
      />

      {/* ── 1. Top Header & Live Status Bar ──────────────────────────────── */}
      <header className="pt-2 pb-1 border-b border-outline/10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-primary">
              <span>الأرضية الرقمية للمخابر التعليمية</span>
              <span aria-hidden="true">·</span>
              <span className="text-on-surface/60 font-mono tabular-nums">{currentDateAr}</span>
              <span aria-hidden="true">·</span>
              <span className="text-on-surface/60 font-mono tabular-nums">{currentTime}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-primary tracking-tight font-sans text-balance">
              مركز القيادة والتحكم للمخابر
            </h1>
            <p className="text-sm font-medium text-on-surface/70">
              متابعة آنية للتجهيزات، الكواشف الكيميائية، جداول الحصص والتجارب المخبرية.
            </p>
          </div>

          <div
            role="toolbar"
            aria-label="أدوات البيانات والإجراءات السريعة"
            className="flex flex-wrap items-center justify-start lg:justify-end gap-2 self-start lg:self-center shrink-0"
          >
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={anyTransferBusy}
              title="استيراد ملف Excel (.xlsx/.xls) أو JSON شامل لكافة بيانات المشروع"
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl bg-surface-container-low border border-outline/15 text-primary text-xs font-bold hover:bg-surface-container transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isImporting ? (
                <RefreshCw size={15} className="animate-spin text-primary shrink-0" />
              ) : (
                <FileUp size={15} className="text-primary shrink-0" />
              )}
              <span>{isImporting ? 'جاري الاستيراد...' : 'استيراد شامل'}</span>
            </button>

            <button
              type="button"
              onClick={onExportExcel}
              disabled={anyTransferBusy}
              title="تصدير كافة سجلات وأقسام المشروع بدون استثناء في مصنف Excel"
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl bg-surface-container-low border border-outline/15 text-primary text-xs font-bold hover:bg-surface-container transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isExportingExcel ? (
                <RefreshCw size={15} className="animate-spin text-emerald-700 dark:text-emerald-400 shrink-0" />
              ) : (
                <FileSpreadsheet size={15} className="text-emerald-700 dark:text-emerald-400 shrink-0" />
              )}
              <span>{isExportingExcel ? 'جاري التصدير...' : 'تصدير Excel شامل'}</span>
            </button>

            <button
              type="button"
              onClick={onExportJson}
              disabled={anyTransferBusy}
              title="تنزيل نسخة احتياطية كاملة بصيغة JSON تشمل كل البيانات والإعدادات والمرفقات"
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl bg-surface-container-low border border-outline/15 text-primary text-xs font-bold hover:bg-surface-container transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isExportingJson ? (
                <RefreshCw size={15} className="animate-spin text-primary shrink-0" />
              ) : (
                <FileJson size={15} className="text-primary shrink-0" />
              )}
              <span>{isExportingJson ? 'جاري الحفظ...' : 'نسخة JSON كاملة'}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate(ROUTES.BACKUP_CENTER)}
              title="إدارة النسخ الاحتياطي الانتقائي وفحص سلامة البيانات"
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl bg-surface-container-low border border-outline/15 text-primary text-xs font-bold hover:bg-surface-container transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Database size={15} className="text-primary shrink-0" />
              <span>مركز النسخ</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate(ROUTES.DAILY_REPORT)}
              title="تحرير أو معاينة التقرير اليومي للمخبر"
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl bg-surface-container-low border border-outline/15 text-primary text-xs font-bold hover:bg-surface-container transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText size={15} className="text-primary shrink-0" />
              <span>تقرير يومي</span>
            </button>

            <button
              type="button"
              onClick={onSmartUpdate}
              disabled={isSmartUpdating}
              title="إثراء وتصنيف بطاقات التجهيزات والمواد الكيميائية بالذكاء الاصطناعي"
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 shadow-xs disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isSmartUpdating ? (
                <RefreshCw size={15} className="animate-spin shrink-0" />
              ) : (
                <Wand2 size={15} className="shrink-0" />
              )}
              <span>{isSmartUpdating ? 'جاري التحديث...' : 'تحديث بالذكاء'}</span>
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
