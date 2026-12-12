import React, { useEffect, useState } from 'react';
import {
  Beaker,
  Plus,
  Search,
  AlertTriangle,
  Package,
  Minus,
  MapPin,
  X,
  Loader2,
} from 'lucide-react';
import { useGlasswareCatalog, GlasswareCatalogItem } from '../hooks/useGlasswareCatalog';
import { cn } from '../../../lib/utils';
import {
  createGlassware,
  updateGlassware,
  GlasswareStatus,
} from '../../../lib/api/glassware';
import { resolveGlasswareItemImage, GLASSWARE_CATALOG } from '../../../data/glasswareCatalog';

export function GlasswareStorePage() {
  const {
    items,
    categories,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    statusFilter,
    setStatusFilter,
    stats,
    invalidate,
  } = useGlasswareCatalog();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [nameAr, setNameAr] = useState('');
  const [designationFr, setDesignationFr] = useState('');
  const [type, setType] = useState('بيشر');
  const [quantity, setQuantity] = useState(5);
  const [unit, setUnit] = useState('قطعة');
  const [location, setLocation] = useState('خزانة الزجاجيات');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAddOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsAddOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isAddOpen]);

  const handleTemplateSelect = (templateId: string) => {
    const tpl = GLASSWARE_CATALOG.find((t) => t.id === templateId);
    if (!tpl) return;
    setNameAr(`${tpl.nameAr} ${tpl.defaultCapacity}`.trim());
    setDesignationFr(tpl.designationFr);
    setType(tpl.type);
    setUnit(tpl.defaultUnit || 'قطعة');
    setLocation(tpl.defaultLocation || 'خزانة الزجاجيات');
    setQuantity(tpl.suggestedQuantity || 5);
  };

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameAr.trim()) return;
    setIsSaving(true);
    setFormError(null);
    try {
      await createGlassware({
        nameAr: nameAr.trim(),
        designationFr: designationFr.trim(),
        type: type.trim() || 'زجاجيات',
        quantity: Math.max(0, Number(quantity) || 0),
        unit: unit.trim() || 'قطعة',
        status: 'جيدة',
        location: location.trim() || 'خزانة الزجاجيات',
        notes: notes.trim(),
      });
      await invalidate();
      setNameAr('');
      setDesignationFr('');
      setNotes('');
      setIsAddOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'تعذر حفظ الصنف الزجاجي.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAdjustQuantity = async (item: GlasswareCatalogItem, delta: number) => {
    const nextQty = Math.max(0, (Number(item.quantity) || 0) + delta);
    setUpdatingId(item.id);
    try {
      await updateGlassware(item.id, { quantity: nextQty });
      await invalidate();
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6 font-sans" dir="rtl">
      {/* Header Surface */}
      <div className="bg-gradient-to-l from-emerald-700 via-teal-700 to-cyan-800 text-white rounded-3xl p-6 sm:p-8 shadow-lg relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="absolute -left-10 -bottom-10 opacity-10 pointer-events-none">
          <Beaker size={220} />
        </div>
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md px-3 py-1 rounded-lg text-xs font-bold tracking-wide text-emerald-50">
            <Beaker size={14} />
            <span>مخزن الزجاجيات والوسائل المخبرية</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">إدارة مخبر الزجاجيات</h1>
          <p className="text-emerald-100/85 text-sm max-w-xl font-medium">
            <span className="font-mono tabular-nums font-bold">{stats.totalTypes}</span> صنف ·{' '}
            <span className="font-mono tabular-nums font-bold">{stats.totalUnits}</span> قطعة مسجلة ·{' '}
            <span className="font-mono tabular-nums font-bold">{stats.issueCount}</span> بحاجة للمراجعة
          </p>
        </div>
        <div className="flex items-center gap-3 relative z-10 shrink-0">
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-2 bg-white text-emerald-900 hover:bg-emerald-50 px-5 py-3 rounded-2xl font-bold shadow-md transition-all cursor-pointer whitespace-nowrap"
          >
            <Plus size={18} />
            <span>إضافة صنف زجاجي</span>
          </button>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-surface-container-lowest border border-outline/15 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <div className="relative flex-1 w-full">
            <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface/50" />
            <input
              type="text"
              placeholder="بحث بالاسم العربي، التسمية الفرنسية، أو الموقع المخبري..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-outline/15 bg-surface-container-low text-on-surface placeholder-on-surface/45 focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {(['all', 'جيدة', 'تحتاج إصلاح', 'مكسورة', 'مفقودة'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status as 'all' | GlasswareStatus)}
                className={cn(
                  'px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer',
                  statusFilter === status
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface/75 hover:text-primary'
                )}
              >
                {status === 'all' ? 'كل الحالات' : status}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory(null)}
            className={cn(
              'px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer',
              selectedCategory === null
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-surface-container-low text-on-surface/75 hover:text-primary'
            )}
          >
            الكل
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                'px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer',
                selectedCategory === cat
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-surface-container-low text-on-surface/75 hover:text-primary'
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content View */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <Loader2 size={32} className="animate-spin text-primary" />
          <p className="text-on-surface/65 font-medium text-sm">جاري مزامنة بيانات الزجاجيات...</p>
        </div>
      ) : error ? (
        <div className="bg-error/10 border border-error/25 rounded-2xl p-6 text-center text-error">
          <AlertTriangle className="mx-auto w-8 h-8 mb-2" />
          <p className="font-bold">تعذر تحميل المخزون</p>
          <p className="text-sm mt-1 opacity-90">{error}</p>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-surface-container-lowest border border-dashed border-outline/25 rounded-3xl p-12 text-center space-y-4">
          <Package className="mx-auto w-12 h-12 text-on-surface/35" />
          <div>
            <h3 className="text-lg font-bold text-primary">لا توجد زجاجيات مطابقة</h3>
            <p className="text-sm text-on-surface/60 mt-1">ابدأ بإضافة صنف زجاجي جديد أو عدّل معايير البحث.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {items.map((item: GlasswareCatalogItem) => {
            const imgSrc = resolveGlasswareItemImage(item);
            const isHealthy = !item.status || item.status === 'جيدة';
            return (
              <div
                key={item.id}
                className="bg-surface-container-lowest border border-outline/12 rounded-2xl p-4 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between group"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-14 h-14 rounded-xl bg-surface-container-low border border-outline/10 overflow-hidden shrink-0 flex items-center justify-center">
                      <img
                        src={imgSrc}
                        alt={item.nameAr}
                        className="w-full h-full object-contain p-1"
                        loading="lazy"
                      />
                    </div>
                    <span
                      className={cn(
                        'inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold',
                        isHealthy
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                      )}
                    >
                      {item.status || 'جيدة'}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-primary text-sm leading-snug line-clamp-2">
                      {item.nameAr}
                    </h3>
                    {item.designationFr && (
                      <p className="text-xs text-on-surface/55 font-mono mt-0.5 truncate" dir="ltr">
                        {item.designationFr}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs text-on-surface/70 pt-1">
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin size={12} className="shrink-0 text-primary/70" />
                      <span className="truncate">{item.location || 'خزانة الزجاجيات'}</span>
                    </span>
                    <span className="bg-surface-container-low px-2 py-0.5 rounded-md font-bold shrink-0">
                      {item.type || 'زجاجيات'}
                    </span>
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-outline/10 flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-on-surface/80">
                    الكمية:{' '}
                    <span className="font-mono tabular-nums text-primary text-sm">
                      {item.quantity ?? 0}
                    </span>{' '}
                    <span className="text-[11px] font-normal text-on-surface/60">
                      {item.unit || 'قطعة'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={updatingId === item.id || (item.quantity ?? 0) <= 0}
                      onClick={() => void handleAdjustQuantity(item, -1)}
                      aria-label={`إنقاص كمية ${item.nameAr}`}
                      className="w-7 h-7 rounded-lg bg-surface-container-low hover:bg-primary/10 disabled:opacity-40 text-primary flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Minus size={13} />
                    </button>
                    <button
                      type="button"
                      disabled={updatingId === item.id}
                      onClick={() => void handleAdjustQuantity(item, 1)}
                      aria-label={`زيادة كمية ${item.nameAr}`}
                      className="w-7 h-7 rounded-lg bg-surface-container-low hover:bg-primary/10 disabled:opacity-40 text-primary flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Add Glassware Modal */}
      {isAddOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          dir="rtl"
          role="dialog"
          aria-modal="true"
          aria-label="إضافة صنف زجاجي جديد"
        >
          <div className="bg-surface-container-lowest border border-outline/15 rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-outline/10 pb-3">
              <h2 className="text-base font-black text-primary flex items-center gap-2">
                <Beaker size={18} />
                <span>إضافة صنف زجاجي جديد</span>
              </h2>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="p-1.5 rounded-lg hover:bg-surface-container-low text-on-surface/60 cursor-pointer"
                aria-label="إغلاق"
              >
                <X size={18} />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-error/10 text-error text-xs font-bold">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateItem} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-on-surface/75 mb-1">
                  اختيار سريع من الدليل القياسي (اختياري):
                </label>
                <select
                  defaultValue=""
                  onChange={(e) => handleTemplateSelect(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs"
                >
                  <option value="">-- تعبئة يدوية أو اختر نموذجاً --</option>
                  {GLASSWARE_CATALOG.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.nameAr} ({tpl.defaultCapacity})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-on-surface/75 mb-1">
                    التسمية بالعربية *
                  </label>
                  <input
                    type="text"
                    required
                    value={nameAr}
                    onChange={(e) => setNameAr(e.target.value)}
                    placeholder="مثال: بيشر مدرج 250مل"
                    className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface/75 mb-1">
                    التسمية الفرنسية
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={designationFr}
                    onChange={(e) => setDesignationFr(e.target.value)}
                    placeholder="Bécher gradué 250 ml"
                    className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-on-surface/75 mb-1">الفئة</label>
                  <input
                    type="text"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface/75 mb-1">الكمية</label>
                  <input
                    type="number"
                    min={0}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface/75 mb-1">الوحدة</label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface/75 mb-1">الموقع / الخزانة</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface/75 mb-1">ملاحظات</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-outline/10">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-on-surface/70 hover:bg-surface-container-low cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isSaving || !nameAr.trim()}
                  className="px-5 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
                >
                  {isSaving ? 'جاري الحفظ...' : 'حفظ في المخزون'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
