import React from 'react';
import {
  AlertTriangle,
  Calculator,
  Edit,
  FileText,
  Minus,
  Plus,
  Printer,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import { Chemical, getGhsIcon, getGhsLabel } from '../../types/chemicals';
import { ChemicalSafetyGuide } from '../../services/geminiService';

interface ChemicalDetailSidebarProps {
  selectedChemical: Chemical | null;
  sidebarTab: 'details' | 'safety';
  setSidebarTab: (tab: 'details' | 'safety') => void;
  customAdjustQty: string;
  setCustomAdjustQty: (qty: string) => void;
  activeSafetyGuide?: ChemicalSafetyGuide;
  isGuideLoading: boolean;
  isGenerating: boolean;
  formatDisplayDate: (date?: string) => string;
  onQuickAdjustQuantity: (chem: Chemical, delta: number, reason: string) => void;
  onOpenLabCalc: () => void;
  onPrint: (chem: Chemical) => void;
  onPrintInventoryCards: (items: Chemical[]) => void;
  onRequestSmartUpdate: () => void;
  onEditChemical: (chem: Chemical) => void;
  onFetchSafetyGuide: (chem: Chemical, forceRefresh?: boolean) => void;
}

export default function ChemicalDetailSidebar({
  selectedChemical,
  sidebarTab,
  setSidebarTab,
  customAdjustQty,
  setCustomAdjustQty,
  activeSafetyGuide,
  isGuideLoading,
  isGenerating,
  formatDisplayDate,
  onQuickAdjustQuantity,
  onOpenLabCalc,
  onPrint,
  onPrintInventoryCards,
  onRequestSmartUpdate,
  onEditChemical,
  onFetchSafetyGuide,
}: ChemicalDetailSidebarProps) {
  const { t } = useTranslation();

  return (
    <div className="lg:col-span-4 space-y-5">
      {selectedChemical ? (
        <div
          key={selectedChemical.id}
          className="bg-surface-container-lowest rounded-3xl p-6 border border-outline/15 shadow-sm space-y-5"
        >
          {/* Header & Hazard */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span
                className={cn(
                  'font-black inline-flex items-center gap-1.5',
                  selectedChemical.hazardClass === 'danger'
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                )}
              >
                {selectedChemical.hazardClass === 'danger' ? (
                  <>
                    <AlertTriangle size={14} />
                    <span>{t('chemicals.hazard_danger', 'مادة خطرة')}</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck size={14} />
                    <span>{t('chemicals.hazard_safe', 'مادة آمنة')}</span>
                  </>
                )}
              </span>
              <span className="font-mono text-secondary/70 font-bold">
                {selectedChemical.casNumber || 'CAS غير محدد'}
              </span>
            </div>

            <div>
              <h2 className="text-2xl font-black text-primary leading-tight">
                {selectedChemical.nameEn || selectedChemical.nameAr}
              </h2>
              {selectedChemical.nameAr && selectedChemical.nameEn && (
                <h3 className="text-base font-bold text-secondary mt-0.5">{selectedChemical.nameAr}</h3>
              )}
              <p className="text-sm font-mono font-bold text-secondary/70 mt-1">
                {selectedChemical.formula || '—'}
              </p>
            </div>
          </div>

          {/* Segmented Tabs: Details vs Smart AI FDS */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-surface-container-low rounded-xl border border-outline/10">
            <button
              type="button"
              onClick={() => setSidebarTab('details')}
              className={cn(
                'py-2 px-3 rounded-lg text-xs font-black transition-all whitespace-nowrap',
                sidebarTab === 'details'
                  ? 'bg-surface text-primary shadow-xs border border-outline/10'
                  : 'text-secondary/75 hover:text-primary'
              )}
            >
              بيانات المخزون
            </button>
            <button
              type="button"
              onClick={() => setSidebarTab('safety')}
              className={cn(
                'py-2 px-3 rounded-lg text-xs font-black transition-all flex items-center justify-center gap-1.5 whitespace-nowrap',
                sidebarTab === 'safety'
                  ? 'bg-surface text-primary shadow-xs border border-outline/10'
                  : 'text-secondary/75 hover:text-primary'
              )}
            >
              <Sparkles size={13} />
              <span>بطاقة السلامة FDS</span>
            </button>
          </div>

          {sidebarTab === 'details' ? (
            <div className="space-y-5">
              <div className="divide-y divide-outline/10 text-sm">
                <div className="py-2.5 flex justify-between items-center">
                  <span className="text-xs font-bold text-secondary/70">
                    {t('chemicals.field_storage_temp', 'درجة التخزين')}
                  </span>
                  <span className="font-black text-primary">{selectedChemical.storageTemp || 'غير محدد'}</span>
                </div>
                <div className="py-2.5 flex justify-between items-center">
                  <span className="text-xs font-bold text-secondary/70">{t('common.status', 'الحالة')}</span>
                  <span className="font-black text-primary">
                    {selectedChemical.state === 'solid'
                      ? t('chemicals.state_solid', 'صلب')
                      : selectedChemical.state === 'liquid'
                      ? t('chemicals.state_liquid', 'سائل')
                      : t('chemicals.state_gas', 'غاز')}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between items-center">
                  <span className="text-xs font-bold text-secondary/70">{t('chemicals.col_location', 'الرف')}</span>
                  <span className="font-black text-primary">{selectedChemical.shelf || 'غير محدد'}</span>
                </div>
                <div className="py-2.5 flex justify-between items-center">
                  <span className="text-xs font-bold text-secondary/70">{t('chemicals.col_expiry', 'الصلاحية')}</span>
                  <span
                    className={cn(
                      'font-black tabular-nums',
                      selectedChemical.expiryDate && new Date(selectedChemical.expiryDate) < new Date()
                        ? 'text-rose-600'
                        : 'text-primary'
                    )}
                  >
                    {formatDisplayDate(selectedChemical.expiryDate)}
                  </span>
                </div>
                <div className="py-2.5 space-y-1">
                  <span className="text-xs font-bold text-secondary/70 block">{t('common.notes', 'ملاحظات')}</span>
                  <p className="text-xs font-bold text-primary/90 leading-relaxed break-words">
                    {selectedChemical.notes || t('common.none', 'لا توجد ملاحظات')}
                  </p>
                </div>
              </div>

              {/* Real Stock Level & Quick Inline Adjuster */}
              <div className="pt-3 border-t border-outline/10 space-y-3">
                <div className="flex justify-between items-end">
                  <span className="text-xs font-black text-secondary/75">الكمية المتوفرة</span>
                  <span className="text-2xl font-black text-primary tabular-nums">
                    {selectedChemical.quantity}{' '}
                    <span className="text-xs font-bold text-secondary/70">{selectedChemical.unit}</span>
                  </span>
                </div>
                <div className="h-2.5 w-full bg-surface-container-low rounded-full overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-300',
                      selectedChemical.quantity < 10 ? 'bg-amber-500' : 'bg-primary'
                    )}
                    style={{
                      width: `${Math.min(100, Math.max(4, Math.round((selectedChemical.quantity / 100) * 100)))}%`,
                    }}
                  />
                </div>

                {/* Quick Consumption / Restock Controls */}
                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      onQuickAdjustQuantity(
                        selectedChemical,
                        -(parseFloat(customAdjustQty) || 5),
                        'سحب مخبري سريع'
                      )
                    }
                    disabled={selectedChemical.quantity <= 0}
                    className="px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-black hover:bg-rose-600 hover:text-white transition-all flex items-center gap-1 disabled:opacity-40"
                    title="خصم الكمية"
                  >
                    <Minus size={12} />
                    <span className="tabular-nums">{parseFloat(customAdjustQty) || 5}</span>
                  </button>

                  <input
                    type="number"
                    min="0.1"
                    step="any"
                    dir="ltr"
                    value={customAdjustQty}
                    onChange={(e) => setCustomAdjustQty(e.target.value)}
                    className="w-16 text-center bg-surface-container-low border border-outline/15 rounded-xl py-1.5 text-xs font-mono font-black tabular-nums outline-none"
                    aria-label="كمية التعديل السريع"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      onQuickAdjustQuantity(
                        selectedChemical,
                        parseFloat(customAdjustQty) || 5,
                        'توريد سريع'
                      )
                    }
                    className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-black hover:bg-emerald-600 hover:text-white transition-all flex items-center gap-1"
                    title="إضافة للمخزون"
                  >
                    <Plus size={12} />
                    <span className="tabular-nums">{parseFloat(customAdjustQty) || 5}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenLabCalc}
                    className="ms-auto px-3 py-1.5 rounded-xl bg-primary/10 text-primary text-xs font-black hover:bg-primary hover:text-on-primary transition-all flex items-center gap-1 whitespace-nowrap"
                    title="فتح حاسبة التحضير والتمديد لهذه المادة"
                  >
                    <Calculator size={13} />
                    <span>تحضير</span>
                  </button>
                </div>
              </div>

              {selectedChemical.ghs && selectedChemical.ghs.length > 0 && (
                <div className="pt-3 border-t border-outline/10 space-y-2.5">
                  <span className="text-xs font-black text-secondary/70 block">
                    {t('chemicals.ghs_symbols', 'رموز السلامة GHS')}
                  </span>
                  <div className="grid grid-cols-3 gap-2.5">
                    {selectedChemical.ghs.map((g, i) => {
                      const iconSrc = getGhsIcon(g);
                      const label = getGhsLabel(g);
                      return (
                        <div
                          key={i}
                          className="bg-surface-container-low p-2.5 rounded-xl border border-outline/10 flex flex-col items-center gap-1.5"
                        >
                          <div className="w-11 h-11 flex items-center justify-center">
                            {iconSrc ? (
                              <img
                                src={iconSrc}
                                alt={label}
                                className="w-full h-full object-contain"
                              />
                            ) : (
                              <span className="text-xs font-black">{g}</span>
                            )}
                          </div>
                          <span className="text-[10px] font-bold text-secondary text-center leading-tight">
                            {label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quick Document & Action Buttons */}
              <div className="grid grid-cols-4 gap-2 pt-2 border-t border-outline/10">
                <button
                  type="button"
                  onClick={() => onPrint(selectedChemical)}
                  className="p-2.5 bg-surface-container-low hover:bg-surface-container-high border border-outline/10 rounded-xl text-primary transition-all flex flex-col items-center gap-1 text-[10px] font-black"
                  title="طباعة بطاقة التعريف"
                >
                  <Printer size={17} />
                  <span>تعريفية</span>
                </button>
                <button
                  type="button"
                  onClick={() => onPrintInventoryCards([selectedChemical])}
                  className="p-2.5 bg-surface-container-low hover:bg-surface-container-high border border-outline/10 rounded-xl text-primary transition-all flex flex-col items-center gap-1 text-[10px] font-black"
                  title="طباعة بطاقة المخزون"
                >
                  <FileText size={17} />
                  <span>بطاقة</span>
                </button>
                <button
                  type="button"
                  onClick={onRequestSmartUpdate}
                  disabled={isGenerating}
                  className="p-2.5 bg-primary/10 hover:bg-primary/20 border border-primary/15 rounded-xl text-primary transition-all flex flex-col items-center gap-1 text-[10px] font-black disabled:opacity-50"
                  title="تحديث ذكي لهذه المادة"
                >
                  {isGenerating ? (
                    <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                  ) : (
                    <Sparkles size={17} />
                  )}
                  <span>تحديث</span>
                </button>
                <button
                  type="button"
                  onClick={() => onEditChemical(selectedChemical)}
                  className="p-2.5 bg-surface-container-low hover:bg-surface-container-high border border-outline/10 rounded-xl text-primary transition-all flex flex-col items-center gap-1 text-[10px] font-black"
                  title="تعديل البيانات"
                >
                  <Edit size={17} />
                  <span>تعديل</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {isGuideLoading ? (
                <div className="py-10 text-center space-y-3">
                  <div className="w-7 h-7 border-2 border-primary/25 border-t-primary rounded-full animate-spin mx-auto" />
                  <p className="text-xs font-bold text-secondary/75">
                    جاري إعداد بطاقة السلامة والتحضير المخبري (FDS)...
                  </p>
                </div>
              ) : activeSafetyGuide ? (
                <div className="space-y-4 text-xs">
                  <div className="space-y-1.5">
                    <span className="font-black text-primary block">معدات الوقاية المطلوبة (EPI)</span>
                    <p className="font-bold text-secondary leading-relaxed">
                      {activeSafetyGuide.ppe.join(' · ')}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-outline/10 space-y-1.5">
                    <span className="font-black text-rose-600 dark:text-rose-400 block">
                      المواد المتعارضة (ممنوع التخزين معها)
                    </span>
                    <p className="font-bold text-secondary leading-relaxed">
                      {activeSafetyGuide.incompatibleWith.join(' · ')}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-outline/10 space-y-1.5">
                    <span className="font-black text-primary block">إرشادات التخزين والتهوية</span>
                    <p className="font-bold text-secondary/85 leading-relaxed">
                      {activeSafetyGuide.storageRules}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-outline/10 space-y-1.5">
                    <span className="font-black text-primary block">نصائح التحضير المخبري</span>
                    <p className="font-bold text-secondary/85 leading-relaxed">
                      {activeSafetyGuide.prepTips}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-outline/10 space-y-1.5">
                    <span className="font-black text-amber-700 dark:text-amber-300 block">
                      الإسعافات الأولية والطوارئ
                    </span>
                    <p className="font-bold text-secondary/85 leading-relaxed">
                      {activeSafetyGuide.firstAid}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-outline/10 space-y-1.5">
                    <span className="font-black text-primary block">التعامل مع الانسكاب والتخلص الآمن</span>
                    <p className="font-bold text-secondary/85 leading-relaxed">
                      {activeSafetyGuide.spillAndDisposal}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onFetchSafetyGuide(selectedChemical, true)}
                    className="w-full py-2 rounded-xl border border-outline/15 text-xs font-black text-primary hover:bg-surface-container-low transition-colors"
                  >
                    تحديث بطاقة السلامة
                  </button>
                </div>
              ) : (
                <div className="py-6 text-center space-y-3">
                  <p className="text-xs font-bold text-secondary/75">
                    اطلع على معدات الحماية، التعارضات الكيميائية، وإسعافات الطوارئ لهذه المادة.
                  </p>
                  <button
                    type="button"
                    onClick={() => onFetchSafetyGuide(selectedChemical)}
                    className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-black hover:bg-primary/90 transition-colors inline-flex items-center gap-2"
                  >
                    <Sparkles size={14} />
                    <span>توليد بطاقة السلامة الذكية</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-surface-container-lowest rounded-3xl p-10 text-center text-secondary/65 text-sm font-bold border border-outline/15 border-dashed">
          {t('chemicals.select_prompt', 'اختر مادة من القائمة لعرض تفاصيلها المخبرية')}
        </div>
      )}
    </div>
  );
}
