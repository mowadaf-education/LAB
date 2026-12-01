import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Calculator,
  ChevronDown,
  ClipboardList,
  Download,
  FileDown,
  FileText,
  FileUp,
  Plus,
  Printer,
  QrCode,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import { Chemical } from '../../types/chemicals';
import { ChemicalStatusFilter } from '../../hooks/useChemicalsLogic';

interface BulkProgressState {
  current: number;
  total: number;
  successCount: number;
  failCount: number;
  currentLabel?: string;
}

interface ChemicalsToolbarProps {
  isNested: boolean;
  chemicals: Chemical[];
  sortedChemicals: Chemical[];
  uniqueShelves: string[];
  statusFilter: ChemicalStatusFilter;
  setStatusFilter: (filter: ChemicalStatusFilter) => void;
  filterLowStock: boolean;
  setFilterLowStock: (val: boolean) => void;
  dangerCount: number;
  expiringOrExpiredCount: number;
  lowStockCount: number;
  missingChemicalsCount: number;
  isImporting: boolean;
  isBulkUpdating: boolean;
  bulkProgress: BulkProgressState;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onImportXLS: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onOpenQRScanner: () => void;
  onOpenLabCalc: () => void;
  onOpenSafetyAudit: () => void;
  onPrintList: () => void;
  onPrintInventoryCards: (items: Chemical[]) => void;
  onExportPDF: () => void;
  onExportWord: () => void;
  onExportXLS: () => void;
  onOpenSmartImport: () => void;
  onOpenBulkConfirm: () => void;
  onCancelBulkUpdate: () => void;
  onOpenAddModal: () => void;
}

export default function ChemicalsToolbar({
  isNested,
  chemicals,
  sortedChemicals,
  uniqueShelves,
  statusFilter,
  setStatusFilter,
  filterLowStock,
  setFilterLowStock,
  dangerCount,
  expiringOrExpiredCount,
  lowStockCount,
  missingChemicalsCount,
  isImporting,
  isBulkUpdating,
  bulkProgress,
  fileInputRef,
  onImportXLS,
  onOpenQRScanner,
  onOpenLabCalc,
  onOpenSafetyAudit,
  onPrintList,
  onPrintInventoryCards,
  onExportPDF,
  onExportWord,
  onExportXLS,
  onOpenSmartImport,
  onOpenBulkConfirm,
  onCancelBulkUpdate,
  onOpenAddModal,
}: ChemicalsToolbarProps) {
  const { t } = useTranslation();
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setIsExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <>
      {!isNested && (
        <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-5">
          <div className="space-y-1">
            <h1 className="text-3xl sm:text-4xl font-black text-primary tracking-tight">
              {t('chemicals.title', 'المخزن الكيميائي')}
            </h1>
            <p className="text-secondary/80 text-sm sm:text-base font-medium">
              {t('chemicals.subtitle', 'إدارة وتتبع المحاليل والكواشف الكيميائية وسلامة التخزين')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="file"
              ref={fileInputRef}
              onChange={onImportXLS}
              className="hidden"
              accept=".xls,.xlsx"
            />

            <button
              type="button"
              onClick={onOpenQRScanner}
              className="bg-surface text-secondary border border-outline/15 px-4 py-2.5 rounded-xl flex items-center gap-2 text-xs font-black hover:bg-surface-container-low transition-all whitespace-nowrap shrink-0"
            >
              <QrCode size={16} />
              <span>{t('common.scan_qr', 'مسح QR')}</span>
            </button>

            <button
              type="button"
              onClick={onOpenLabCalc}
              className="bg-surface text-secondary border border-outline/15 px-4 py-2.5 rounded-xl flex items-center gap-2 text-xs font-black hover:bg-surface-container-low transition-all whitespace-nowrap shrink-0"
            >
              <Calculator size={16} />
              <span>حاسبة التحضير</span>
            </button>

            <button
              type="button"
              onClick={onOpenSafetyAudit}
              disabled={chemicals.length === 0}
              className="bg-surface text-secondary border border-outline/15 px-4 py-2.5 rounded-xl flex items-center gap-2 text-xs font-black hover:bg-surface-container-low transition-all disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <ShieldAlert size={16} />
              <span>فحص التوافق</span>
            </button>

            {/* Consolidated Export / Print / Import Menu */}
            <div className="relative" ref={exportMenuRef}>
              <button
                type="button"
                onClick={() => setIsExportMenuOpen((prev) => !prev)}
                className="bg-surface text-secondary border border-outline/15 px-4 py-2.5 rounded-xl flex items-center gap-2 text-xs font-black hover:bg-surface-container-low transition-all whitespace-nowrap shrink-0"
              >
                <Printer size={16} />
                <span>تصدير وطباعة</span>
                <ChevronDown size={14} />
              </button>

              {isExportMenuOpen && (
                <div className="absolute end-0 mt-2 w-60 bg-surface-container-lowest border border-outline/15 rounded-2xl shadow-xl py-2 z-50 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => {
                      setIsExportMenuOpen(false);
                      onPrintList();
                    }}
                    className="w-full px-4 py-2.5 flex items-center gap-2.5 hover:bg-surface-container-low text-primary text-right"
                  >
                    <Printer size={15} />
                    <span>طباعة القائمة</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsExportMenuOpen(false);
                      onPrintInventoryCards(sortedChemicals);
                    }}
                    className="w-full px-4 py-2.5 flex items-center gap-2.5 hover:bg-surface-container-low text-primary text-right"
                  >
                    <ClipboardList size={15} />
                    <span>طباعة بطاقات المخزون</span>
                  </button>
                  <div className="my-1 border-t border-outline/10" />
                  <button
                    type="button"
                    onClick={() => {
                      setIsExportMenuOpen(false);
                      onExportPDF();
                    }}
                    className="w-full px-4 py-2.5 flex items-center gap-2.5 hover:bg-surface-container-low text-secondary text-right"
                  >
                    <FileText size={15} />
                    <span>تصدير PDF رسمي</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsExportMenuOpen(false);
                      onExportWord();
                    }}
                    className="w-full px-4 py-2.5 flex items-center gap-2.5 hover:bg-surface-container-low text-secondary text-right"
                  >
                    <FileDown size={15} />
                    <span>تصدير Word (.doc)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsExportMenuOpen(false);
                      onExportXLS();
                    }}
                    className="w-full px-4 py-2.5 flex items-center gap-2.5 hover:bg-surface-container-low text-secondary text-right"
                  >
                    <Download size={15} />
                    <span>تصدير Excel (.xlsx)</span>
                  </button>
                  <div className="my-1 border-t border-outline/10" />
                  <button
                    type="button"
                    disabled={isImporting}
                    onClick={() => {
                      setIsExportMenuOpen(false);
                      fileInputRef.current?.click();
                    }}
                    className="w-full px-4 py-2.5 flex items-center gap-2.5 hover:bg-surface-container-low text-secondary text-right disabled:opacity-50"
                  >
                    <FileUp size={15} />
                    <span>{isImporting ? 'جاري الاستيراد...' : 'استيراد ملف Excel'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsExportMenuOpen(false);
                      onOpenSmartImport();
                    }}
                    className="w-full px-4 py-2.5 flex items-center gap-2.5 hover:bg-surface-container-low text-primary text-right"
                  >
                    <Sparkles size={15} />
                    <span>استيراد ذكي من قائمة نصية</span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenBulkConfirm}
              disabled={isBulkUpdating || chemicals.length === 0}
              className="bg-surface-container-low text-primary border border-primary/20 px-4 py-2.5 rounded-xl flex items-center gap-2 text-xs font-black hover:bg-primary/10 transition-all disabled:opacity-50 whitespace-nowrap shrink-0"
              title="تحديث ذكي لجميع المواد في القائمة"
            >
              {isBulkUpdating ? (
                <>
                  <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                  <span className="tabular-nums">
                    {bulkProgress.current}/{bulkProgress.total}
                  </span>
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  <span>تحديث ذكي</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenAddModal}
              className="bg-primary text-on-primary px-5 py-2.5 rounded-xl flex items-center gap-2 text-xs font-black shadow-md shadow-primary/20 hover:bg-primary/90 transition-all whitespace-nowrap shrink-0"
            >
              <Plus size={16} />
              <span>{t('chemicals.btn_add', 'إضافة مادة')}</span>
            </button>
          </div>
        </header>
      )}

      {isNested && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenLabCalc}
              className="bg-surface text-secondary border border-outline/15 px-4 py-2 rounded-xl flex items-center gap-2 text-xs font-black hover:bg-surface-container-low whitespace-nowrap"
            >
              <Calculator size={15} />
              <span>حاسبة التحضير</span>
            </button>
            <button
              type="button"
              onClick={onOpenSafetyAudit}
              disabled={chemicals.length === 0}
              className="bg-surface text-secondary border border-outline/15 px-4 py-2 rounded-xl flex items-center gap-2 text-xs font-black hover:bg-surface-container-low disabled:opacity-50 whitespace-nowrap"
            >
              <ShieldAlert size={15} />
              <span>فحص التوافق</span>
            </button>
            <button
              type="button"
              onClick={onOpenSmartImport}
              className="bg-surface text-secondary border border-outline/15 px-4 py-2 rounded-xl flex items-center gap-2 text-xs font-black hover:bg-surface-container-low whitespace-nowrap"
            >
              <Sparkles size={15} />
              <span>استيراد نصي ذكي</span>
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenBulkConfirm}
              disabled={isBulkUpdating || chemicals.length === 0}
              className="bg-surface-container-low text-primary border border-primary/20 px-4 py-2 rounded-xl flex items-center gap-2 text-xs font-black hover:bg-primary/10 disabled:opacity-50 whitespace-nowrap"
            >
              <Sparkles size={15} />
              <span>تحديث ذكي</span>
            </button>
            <button
              type="button"
              onClick={onOpenAddModal}
              className="bg-primary text-on-primary px-4 py-2 rounded-xl flex items-center gap-2 text-xs font-black hover:bg-primary/90 whitespace-nowrap"
            >
              <Plus size={15} />
              <span>{t('chemicals.btn_add', 'إضافة مادة')}</span>
            </button>
          </div>
        </div>
      )}

      {isBulkUpdating && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-surface-container-lowest border border-primary/25 rounded-3xl p-5 shadow-lg space-y-3"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Sparkles size={20} />
              </div>
              <div>
                <h4 className="text-sm font-black text-primary">جاري التحديث الذكي بالدفعات...</h4>
                <p className="text-xs font-bold text-secondary/75">
                  {bulkProgress.currentLabel
                    ? `المجموعة الحالية: ${bulkProgress.currentLabel}`
                    : 'جاري تحليل البيانات الكيميائية...'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 self-end sm:self-auto">
              <span className="text-xs font-black text-primary tabular-nums">
                {bulkProgress.current} / {bulkProgress.total} (نجاح: {bulkProgress.successCount}
                {bulkProgress.failCount > 0 ? ` · تعذر: ${bulkProgress.failCount}` : ''})
              </span>
              <button
                type="button"
                onClick={onCancelBulkUpdate}
                className="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-200 border border-rose-200 dark:border-rose-800 text-xs font-black hover:bg-rose-600 hover:text-white transition-all"
              >
                إيقاف التحديث
              </button>
            </div>
          </div>
          <div className="w-full h-2.5 bg-surface-container-low rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-300"
              style={{
                width: `${bulkProgress.total > 0 ? Math.min(100, Math.round((bulkProgress.current / bulkProgress.total) * 100)) : 0}%`,
              }}
            />
          </div>
        </motion.div>
      )}

      {!isNested && (
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={cn(
              'text-right p-5 rounded-3xl border transition-all',
              statusFilter === 'all'
                ? 'bg-surface-container-lowest border-primary/40 shadow-sm'
                : 'bg-surface-container-low border-outline/10 hover:border-outline/25'
            )}
          >
            <p className="text-xs text-secondary/70 font-black mb-2">
              {t('chemicals.stat_total_chemicals', 'إجمالي المواد')}
            </p>
            <h3 className="text-3xl font-black text-primary tabular-nums">{chemicals.length}</h3>
            <p className="text-[11px] font-bold text-secondary/65 mt-1 tabular-nums">
              موزعة على {uniqueShelves.length} رف / خزانة
            </p>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter(statusFilter === 'danger' ? 'all' : 'danger')}
            className={cn(
              'text-right p-5 rounded-3xl border transition-all',
              statusFilter === 'danger'
                ? 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-400 shadow-sm'
                : 'bg-surface-container-low border-outline/10 hover:border-rose-300/60'
            )}
          >
            <p className="text-xs text-rose-700 dark:text-rose-300 font-black mb-2">
              {t('chemicals.col_hazard', 'مواد خطرة (GHS)')}
            </p>
            <h3 className="text-3xl font-black text-rose-600 dark:text-rose-400 tabular-nums">{dangerCount}</h3>
            <p className="text-[11px] font-bold text-secondary/65 mt-1">تتطلب تخزيناً وحماية خاصة</p>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter(statusFilter === 'expiring' ? 'all' : 'expiring')}
            className={cn(
              'text-right p-5 rounded-3xl border transition-all',
              statusFilter === 'expiring'
                ? 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-400 shadow-sm'
                : 'bg-surface-container-low border-outline/10 hover:border-amber-300/60'
            )}
          >
            <p className="text-xs text-amber-700 dark:text-amber-300 font-black mb-2">
              {t('chemicals.stat_expired', 'منتهية أو قريبة الانتهاء')}
            </p>
            <h3 className="text-3xl font-black text-amber-600 dark:text-amber-400 tabular-nums">
              {expiringOrExpiredCount}
            </h3>
            <p className="text-[11px] font-bold text-secondary/65 mt-1">خلال 90 يوماً القادمة</p>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter(statusFilter === 'low' ? 'all' : 'low')}
            className={cn(
              'text-right p-5 rounded-3xl border transition-all',
              statusFilter === 'low'
                ? 'bg-primary text-on-primary border-primary shadow-md'
                : 'bg-surface-container-low border-outline/10 hover:border-primary/30'
            )}
          >
            <p
              className={cn(
                'text-xs font-black mb-2',
                statusFilter === 'low' ? 'text-white/80' : 'text-secondary/70'
              )}
            >
              مواد منخفضة المخزون
            </p>
            <h3
              className={cn(
                'text-3xl font-black tabular-nums',
                statusFilter === 'low' ? 'text-white' : 'text-primary'
              )}
            >
              {lowStockCount}
            </h3>
            <p
              className={cn(
                'text-[11px] font-bold mt-1 tabular-nums',
                statusFilter === 'low' ? 'text-white/75' : 'text-secondary/65'
              )}
            >
              {missingChemicalsCount > 0 ? `${missingChemicalsCount} مادة تنقصها بيانات` : 'البيانات الأساسية مكتملة'}
            </p>
          </button>
        </section>
      )}

      {lowStockCount > 0 && statusFilter !== 'low' && (
        <div className="bg-amber-50/70 dark:bg-amber-950/25 text-amber-900 dark:text-amber-100 px-5 py-3.5 rounded-2xl flex items-center justify-between gap-4 border border-amber-200 dark:border-amber-800/60">
          <div className="flex items-center gap-3">
            <Bell size={18} className="text-amber-600 shrink-0" />
            <span className="font-bold text-sm tabular-nums">
              {t('chemicals.low_stock_badge', 'تنبيه: يوجد مواد منخفضة المخزون!')} ({lowStockCount})
            </span>
          </div>
          <button
            type="button"
            onClick={() => setFilterLowStock(!filterLowStock)}
            className="text-xs font-black underline underline-offset-4 text-amber-800 dark:text-amber-200 px-3 py-1.5 hover:bg-amber-500/10 rounded-lg transition-all whitespace-nowrap shrink-0"
          >
            {t('chemicals.filter_low_stock', 'عرض المواد المنخفضة')}
          </button>
        </div>
      )}
    </>
  );
}
