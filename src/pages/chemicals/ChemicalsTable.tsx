import React from 'react';
import {
  AlertTriangle,
  Check,
  Edit,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import { Chemical, getGhsIcon, getGhsLabel } from '../../types/chemicals';
import { ChemicalStateFilter, ChemicalStatusFilter } from '../../hooks/useChemicalsLogic';

interface ChemicalsTableProps {
  chemicals: Chemical[];
  sortedChemicals: Chemical[];
  loading: boolean;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  statusFilter: ChemicalStatusFilter;
  setStatusFilter: (filter: ChemicalStatusFilter) => void;
  stateFilter: ChemicalStateFilter;
  setStateFilter: (filter: ChemicalStateFilter) => void;
  shelfFilter: string;
  setShelfFilter: (shelf: string) => void;
  uniqueShelves: string[];
  dangerCount: number;
  expiringOrExpiredCount: number;
  lowStockCount: number;
  missingChemicalsCount: number;
  duplicateIds: Set<string>;
  selectedIds: string[];
  selectedChemical: Chemical | null;
  setSelectedChemical: (chem: Chemical) => void;
  isAllFilteredSelected: boolean;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onSelectAll: () => void;
  onToggleSelect: (id: string) => void;
  onSort: (field: keyof Chemical) => void;
  getSortIcon: (field: keyof Chemical) => React.ReactNode;
  formatDisplayDate: (date?: string) => string;
  onRequestSmartUpdate: (chem: Chemical) => void;
  onEditChemical: (chem: Chemical) => void;
  onDeleteChemical: (id: string, name: string) => void;
  onOpenAddModal: () => void;
  isGenerating: boolean;
  parentRef: React.RefObject<HTMLDivElement | null>;
  rowVirtualizer: any;
}

export default function ChemicalsTable({
  chemicals,
  sortedChemicals,
  loading,
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
  stateFilter,
  setStateFilter,
  shelfFilter,
  setShelfFilter,
  uniqueShelves,
  dangerCount,
  expiringOrExpiredCount,
  lowStockCount,
  missingChemicalsCount,
  duplicateIds,
  selectedIds,
  selectedChemical,
  setSelectedChemical,
  isAllFilteredSelected,
  hasActiveFilters,
  onResetFilters,
  onSelectAll,
  onToggleSelect,
  onSort,
  getSortIcon,
  formatDisplayDate,
  onRequestSmartUpdate,
  onEditChemical,
  onDeleteChemical,
  onOpenAddModal,
  isGenerating,
  parentRef,
  rowVirtualizer,
}: ChemicalsTableProps) {
  const { t } = useTranslation();

  return (
    <div className="lg:col-span-8 space-y-4">
      <div className="bg-surface-container-lowest rounded-3xl overflow-hidden border border-outline/15 shadow-sm">
        {/* Search & Faceted Filters */}
        <div className="p-5 space-y-4 bg-surface-container-low/40 border-b border-outline/10">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute start-4 top-1/2 -translate-y-1/2 text-outline/60" size={18} />
              <input
                className="w-full bg-surface border border-outline/15 rounded-xl ps-11 pe-10 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary/40 outline-none transition-all text-start"
                placeholder={t('chemicals.search_placeholder', 'بحث بالاسم، الصيغة، رقم CAS، أو الرف...')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute end-3.5 top-1/2 -translate-y-1/2 text-secondary/50 hover:text-primary"
                  aria-label="مسح البحث"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value as ChemicalStateFilter)}
                className="bg-surface border border-outline/15 rounded-xl px-3.5 py-2.5 text-xs font-black text-secondary outline-none cursor-pointer"
                aria-label="تصفية حسب الحالة الفيزيائية"
              >
                <option value="all">كل الحالات</option>
                <option value="solid">صلب</option>
                <option value="liquid">سائل</option>
                <option value="gas">غاز</option>
              </select>

              <select
                value={shelfFilter}
                onChange={(e) => setShelfFilter(e.target.value)}
                className="bg-surface border border-outline/15 rounded-xl px-3.5 py-2.5 text-xs font-black text-secondary outline-none cursor-pointer max-w-[160px]"
                aria-label="تصفية حسب الرف"
              >
                <option value="all">كل الرفوف</option>
                {uniqueShelves.map((shelf) => (
                  <option key={shelf} value={shelf}>
                    {shelf}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="px-3 py-2 rounded-xl text-xs font-black text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors flex items-center gap-1 whitespace-nowrap"
                >
                  <RotateCcw size={13} />
                  <span>إعادة ضبط</span>
                </button>
              )}
            </div>
          </div>

          {/* Segmented Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {(
              [
                { id: 'all', label: `الكل (${chemicals.length})` },
                { id: 'danger', label: `خطرة (${dangerCount})` },
                { id: 'expiring', label: `الصلاحية (${expiringOrExpiredCount})` },
                { id: 'low', label: `منخفضة (${lowStockCount})` },
                { id: 'incomplete', label: `ناقصة البيانات (${missingChemicalsCount})` },
                ...(duplicateIds.size > 0
                  ? [{ id: 'duplicates', label: `مكررة محتملة (${duplicateIds.size})` }]
                  : []),
              ] as { id: ChemicalStatusFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-black transition-all whitespace-nowrap shrink-0 tabular-nums',
                  statusFilter === tab.id
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'bg-surface text-secondary/80 hover:text-primary border border-outline/10'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div ref={parentRef} className="overflow-auto scrollbar-hide relative max-h-[680px] w-full">
          <table className="w-full text-start border-collapse table-auto relative">
            <thead className="sticky top-0 z-20 bg-surface-container-lowest border-b border-outline/10">
              <tr className="bg-surface-container-low/60 text-secondary/70 text-[11px] font-black">
                <th className="px-3 py-3.5 text-start w-10">
                  <div
                    onClick={onSelectAll}
                    className={cn(
                      'w-5 h-5 rounded border-2 cursor-pointer flex items-center justify-center transition-all',
                      isAllFilteredSelected
                        ? 'bg-primary border-primary text-white'
                        : 'border-outline/30 hover:border-primary/50'
                    )}
                  >
                    {isAllFilteredSelected && <Check size={12} />}
                  </div>
                </th>
                <th className="px-2 py-3.5 text-start w-9">#</th>
                <th
                  className="px-3 py-3.5 text-start min-w-[150px] cursor-pointer hover:text-primary transition-colors"
                  onClick={() => onSort('nameEn')}
                >
                  <div className="flex items-center">
                    {getSortIcon('nameEn')}
                    {t('chemicals.col_name_en', 'المادة (EN / AR)')}
                  </div>
                </th>
                <th
                  className="px-3 py-3.5 text-right w-24 hidden sm:table-cell cursor-pointer hover:text-primary transition-colors"
                  onClick={() => onSort('formula')}
                >
                  <div className="flex items-center">
                    {getSortIcon('formula')}
                    {t('chemicals.col_formula', 'الصيغة')}
                  </div>
                </th>
                <th
                  className="px-3 py-3.5 text-right w-24 cursor-pointer hover:text-primary transition-colors"
                  onClick={() => onSort('quantity')}
                >
                  <div className="flex items-center">
                    {getSortIcon('quantity')}
                    {t('chemicals.col_quantity', 'الكمية')}
                  </div>
                </th>
                <th
                  className="px-3 py-3.5 text-right w-20 cursor-pointer hover:text-primary transition-colors"
                  onClick={() => onSort('hazardClass')}
                >
                  <div className="flex items-center">
                    {getSortIcon('hazardClass')}
                    {t('chemicals.col_hazard', 'الخطورة')}
                  </div>
                </th>
                <th className="px-3 py-3.5 text-right w-20 hidden xl:table-cell">GHS</th>
                <th
                  className="px-3 py-3.5 text-right w-16 hidden md:table-cell cursor-pointer hover:text-primary transition-colors"
                  onClick={() => onSort('shelf')}
                >
                  <div className="flex items-center">
                    {getSortIcon('shelf')}
                    {t('chemicals.col_location', 'الرف')}
                  </div>
                </th>
                <th
                  className="px-3 py-3.5 text-right w-24 cursor-pointer hover:text-primary transition-colors"
                  onClick={() => onSort('expiryDate')}
                >
                  <div className="flex items-center">
                    {getSortIcon('expiryDate')}
                    {t('chemicals.col_expiry', 'الصلاحية')}
                  </div>
                </th>
                <th className="px-3 py-3.5 text-center w-24">{t('common.actions', 'إجراءات')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline/10 relative w-full">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={10} className="px-4 py-4">
                      <div className="h-5 bg-surface-container-low rounded-lg animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : sortedChemicals.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-8 py-16 text-center space-y-3">
                    <p className="text-secondary/75 font-bold text-sm">
                      {hasActiveFilters
                        ? 'لا توجد مواد تطابق معايير البحث والتصفية الحالية'
                        : t('common.empty', 'المخزن الكيميائي فارغ حالياً')}
                    </p>
                    <div>
                      {hasActiveFilters ? (
                        <button
                          type="button"
                          onClick={onResetFilters}
                          className="px-4 py-2 rounded-xl bg-surface-container-low text-primary text-xs font-black hover:bg-primary/10 transition-colors"
                        >
                          عرض جميع المواد
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={onOpenAddModal}
                          className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-black hover:bg-primary/90 transition-colors"
                        >
                          إضافة أول مادة
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                <>
                  {rowVirtualizer.getVirtualItems().length > 0 &&
                    rowVirtualizer.getVirtualItems()[0].start > 0 && (
                      <tr>
                        <td
                          style={{ padding: 0, height: `${rowVirtualizer.getVirtualItems()[0].start}px` }}
                          colSpan={10}
                        />
                      </tr>
                    )}
                  {rowVirtualizer.getVirtualItems().map((virtualRow: any) => {
                    const index = virtualRow.index;
                    const c = sortedChemicals[index];
                    const isExpired = Boolean(c.expiryDate && new Date(c.expiryDate) < new Date());
                    const isSelected = selectedChemical?.id === c.id;
                    return (
                      <tr
                        key={c.id}
                        onClick={() => setSelectedChemical(c)}
                        ref={rowVirtualizer.measureElement}
                        data-index={index}
                        className={cn(
                          'hover:bg-surface-container-low/50 transition-colors group cursor-pointer text-sm',
                          isSelected && 'bg-primary/6'
                        )}
                      >
                        <td className="px-3 py-3.5">
                          <div
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleSelect(c.id);
                            }}
                            className={cn(
                              'w-5 h-5 rounded border-2 cursor-pointer flex items-center justify-center transition-all',
                              selectedIds.includes(c.id)
                                ? 'bg-primary border-primary text-white'
                                : 'border-outline/30 group-hover:border-primary/50'
                            )}
                          >
                            {selectedIds.includes(c.id) && <Check size={12} />}
                          </div>
                        </td>
                        <td className="px-2 py-3.5 font-bold text-secondary/60 tabular-nums text-xs">
                          {index + 1}
                        </td>
                        <td className="px-3 py-3.5">
                          <div className="flex flex-col">
                            <span className="font-black text-primary break-words leading-snug">
                              {c.nameEn || c.nameAr}
                            </span>
                            {c.nameAr && c.nameEn && (
                              <span className="text-xs text-secondary/70 break-words mt-0.5">{c.nameAr}</span>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-3.5 hidden sm:table-cell">
                          <div className="font-mono font-bold text-secondary text-xs">{c.formula || '—'}</div>
                          {c.casNumber && (
                            <div className="text-[10px] font-mono text-secondary/60 mt-0.5">{c.casNumber}</div>
                          )}
                        </td>
                        <td className="px-3 py-3.5 whitespace-nowrap">
                          <span
                            className={cn(
                              'font-black tabular-nums',
                              c.quantity < 10 ? 'text-amber-600 dark:text-amber-400' : 'text-primary'
                            )}
                          >
                            {c.quantity}
                          </span>{' '}
                          <span className="text-[11px] font-bold text-secondary/65">{c.unit}</span>
                        </td>
                        <td className="px-3 py-3.5 whitespace-nowrap">
                          {c.hazardClass === 'danger' ? (
                            <span className="inline-flex items-center gap-1 text-xs font-black text-rose-600 dark:text-rose-400">
                              <AlertTriangle size={13} />
                              <span>خطر</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                              <ShieldCheck size={13} />
                              <span>آمن</span>
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3.5 hidden xl:table-cell">
                          <div className="flex gap-1">
                            {c.ghs?.slice(0, 3).map((g, i) => {
                              const iconSrc = getGhsIcon(g);
                              const label = getGhsLabel(g);
                              return (
                                <div
                                  key={i}
                                  className="w-7 h-7 bg-surface rounded-md flex items-center justify-center border border-outline/15 p-0.5"
                                  title={label}
                                >
                                  {iconSrc ? (
                                    <img
                                      src={iconSrc}
                                      alt={label}
                                      className="w-full h-full object-contain"
                                    />
                                  ) : (
                                    <span className="text-[8px] font-black">{g}</span>
                                  )}
                                </div>
                              );
                            })}
                            {c.ghs && c.ghs.length > 3 && (
                              <span className="text-[10px] text-secondary/60 self-center font-bold tabular-nums">
                                +{c.ghs.length - 3}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-3.5 font-bold text-primary hidden md:table-cell text-xs">
                          {c.shelf || '—'}
                        </td>
                        <td className="px-3 py-3.5">
                          <span
                            className={cn(
                              'font-bold whitespace-nowrap text-xs tabular-nums inline-flex items-center gap-1',
                              isExpired ? 'text-rose-600 dark:text-rose-400' : 'text-secondary/80'
                            )}
                          >
                            {formatDisplayDate(c.expiryDate)}
                            {isExpired && <AlertTriangle size={13} />}
                          </span>
                        </td>
                        <td className="px-3 py-3.5 text-center">
                          <div className="flex gap-1 justify-center">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onRequestSmartUpdate(c);
                              }}
                              disabled={isGenerating}
                              className="p-1.5 text-secondary/50 hover:text-primary hover:bg-primary/10 transition-all rounded-lg"
                              title="تحديث ذكي"
                            >
                              <Sparkles size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onEditChemical(c);
                              }}
                              className="p-1.5 text-secondary/50 hover:text-primary hover:bg-primary/10 transition-all rounded-lg"
                              title="تعديل"
                            >
                              <Edit size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteChemical(c.id, c.nameAr || c.nameEn);
                              }}
                              className="p-1.5 text-secondary/50 hover:text-rose-600 hover:bg-rose-500/10 transition-all rounded-lg"
                              title="حذف"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {rowVirtualizer.getVirtualItems().length > 0 &&
                    rowVirtualizer.getTotalSize() - (rowVirtualizer.getVirtualItems()?.at(-1)?.end || 0) > 0 && (
                      <tr>
                        <td
                          style={{
                            padding: 0,
                            height: `${rowVirtualizer.getTotalSize() - (rowVirtualizer.getVirtualItems()?.at(-1)?.end || 0)}px`,
                          }}
                          colSpan={10}
                        />
                      </tr>
                    )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
