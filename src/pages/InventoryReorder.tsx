import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { addDoc, serverTimestamp } from 'firebase/firestore';
import {
  ShoppingCart,
  AlertTriangle,
  ArrowLeft,
  Download,
  Plus,
  CheckCircle2,
  FilePlus2,
  FlaskConical,
  Beaker,
  Wrench,
  Loader2,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { ROUTES } from '../config/routes';
import { useFirestoreCollection } from '../hooks/useFirestoreCollection';
import { GlasswareItem } from '../lib/api/glassware';
import { useSchool } from '../context/SchoolContext';
import { auth, getUserCollection, handleFirestoreError, OperationType } from '../firebase';
import { LogAction, LogModule, logActivity } from '../services/loggingService';
import { useRegisterPageAi } from '../context/PageAiContext';
import { evaluateCurriculumReadiness, type MissingCurriculumSupply } from '../utils/curriculumReadiness';
import { cn } from '../lib/utils';

interface ChemicalDoc {
  id: string;
  name?: string;
  nameAr?: string;
  nameEn?: string;
  formula?: string;
  expiryDate?: string;
  quantity?: number;
  minStock?: number;
  unit?: string;
}

interface EquipmentDoc {
  id: string;
  name?: string;
  status?: string;
  quantity?: number;
  availableQuantity?: number;
  totalQuantity?: number;
  location?: string;
}

interface ReorderCandidate {
  id: string;
  sourceType: 'chemical' | 'glassware' | 'equipment' | 'custom';
  name: string;
  currentStockLabel: string;
  minStockLabel: string;
  defaultSuggestedQty: number;
  unit: string;
  urgency: 'high' | 'medium';
  targetRoute: string;
}

export default function InventoryReorder() {
  const navigate = useNavigate();
  const { schoolId } = useSchool();
  const effectiveSchoolId = schoolId && schoolId !== 'school_001' ? schoolId : auth.currentUser?.uid || schoolId;

  const { data: chemicals, loading: chemLoading } = useFirestoreCollection<ChemicalDoc>('chemicals');
  const { data: glassware, loading: glassLoading } = useFirestoreCollection<GlasswareItem>('glassware_inventory');
  const { data: equipment, loading: equipLoading } = useFirestoreCollection<EquipmentDoc>('equipment');

  const [customItems, setCustomItems] = useState<ReorderCandidate[]>([]);
  const [customName, setCustomName] = useState('');
  const [customQty, setCustomQty] = useState(5);
  const [customUnit, setCustomUnit] = useState('وحدة');

  const [qtyOverrides, setQtyOverrides] = useState<Record<string, number>>({});
  const [deselectedIds, setDeselectedIds] = useState<Record<string, boolean>>({});
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [orderResult, setOrderResult] = useState<{ orderNumber: string; count: number } | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);

  const autoCandidates = useMemo<ReorderCandidate[]>(() => {
    const list: ReorderCandidate[] = [];

    chemicals.forEach((chem) => {
      const qty = Number(chem.quantity ?? 0);
      const min = Number(chem.minStock ?? 10);
      if (qty < min) {
        const deficit = Math.max(min * 2 - qty, 5);
        list.push({
          id: `chem-${chem.id}`,
          sourceType: 'chemical',
          name: chem.nameAr || chem.nameEn || 'كاشف كيميائي',
          currentStockLabel: `${qty} ${chem.unit || 'وحدة'}`,
          minStockLabel: `${min} ${chem.unit || 'وحدة'}`,
          defaultSuggestedQty: Math.ceil(deficit),
          unit: chem.unit || 'وحدة',
          urgency: qty <= Math.max(1, min * 0.3) ? 'high' : 'medium',
          targetRoute: ROUTES.CHEMICALS,
        });
      }
    });

    glassware.forEach((glass) => {
      const qty = Number(glass.quantity ?? 0);
      const isDamaged = glass.status && glass.status !== 'جيدة';
      if (qty < 5 || isDamaged) {
        list.push({
          id: `glass-${glass.id}`,
          sourceType: 'glassware',
          name: glass.nameAr,
          currentStockLabel: isDamaged ? `${qty} (${glass.status})` : `${qty} ${glass.unit || 'قطعة'}`,
          minStockLabel: `5 ${glass.unit || 'قطعة'}`,
          defaultSuggestedQty: Math.max(10 - qty, 5),
          unit: glass.unit || 'قطعة',
          urgency: qty === 0 || glass.status === 'مكسورة' || glass.status === 'مفقودة' ? 'high' : 'medium',
          targetRoute: ROUTES.GLASSWARE_STORE,
        });
      }
    });

    equipment.forEach((equip) => {
      if (['broken', 'missing', 'maintenance'].includes(equip.status || '')) {
        list.push({
          id: `equip-${equip.id}`,
          sourceType: 'equipment',
          name: equip.name || 'جهاز مخبري',
          currentStockLabel: equip.status === 'missing' ? 'مفقود' : equip.status === 'broken' ? 'معطل كلياً' : 'قيد الصيانة',
          minStockLabel: '1 جهاز سليم',
          defaultSuggestedQty: 1,
          unit: 'جهاز',
          urgency: equip.status === 'broken' || equip.status === 'missing' ? 'high' : 'medium',
          targetRoute: ROUTES.EQUIPMENT,
        });
      }
    });

    return list.sort((a, b) => (a.urgency === b.urgency ? 0 : a.urgency === 'high' ? -1 : 1));
  }, [chemicals, glassware, equipment]);

  const allSuggestions = useMemo(() => [...customItems, ...autoCandidates], [customItems, autoCandidates]);

  const curriculumForecast = useMemo(
    () => evaluateCurriculumReadiness({ chemicals, equipment, glassware }),
    [chemicals, equipment, glassware]
  );

  const handleImportCurriculumItem = (item: MissingCurriculumSupply) => {
    const candidateId = `curr-${item.key}`;
    setCustomItems((prev) => {
      if (prev.some((c) => c.id === candidateId || c.name === item.name)) return prev;
      return [
        {
          id: candidateId,
          sourceType: item.category,
          name: item.name,
          currentStockLabel: `${item.reason} (${item.impactedLessons.length} حصة متأثرة)`,
          minStockLabel: `مطلب منهاج: ${item.impactedLevels.join('، ')}`,
          defaultSuggestedQty: item.suggestedQty,
          unit: item.unit,
          urgency: item.impactedLessons.length >= 2 ? 'high' : 'medium',
          targetRoute:
            item.category === 'chemical'
              ? ROUTES.CHEMICALS
              : item.category === 'glassware'
                ? ROUTES.GLASSWARE_STORE
                : ROUTES.EQUIPMENT,
        },
        ...prev,
      ];
    });
  };

  const handleImportAllCurriculumMissing = () => {
    setCustomItems((prev) => {
      const existingNames = new Set(prev.map((p) => p.name));
      const existingIds = new Set(prev.map((p) => p.id));
      const additions: ReorderCandidate[] = [];
      for (const item of curriculumForecast.missingSupplies) {
        const candidateId = `curr-${item.key}`;
        if (existingIds.has(candidateId) || existingNames.has(item.name)) continue;
        additions.push({
          id: candidateId,
          sourceType: item.category,
          name: item.name,
          currentStockLabel: `${item.reason} (${item.impactedLessons.length} حصة متأثرة)`,
          minStockLabel: `مطلب منهاج: ${item.impactedLevels.join('، ')}`,
          defaultSuggestedQty: item.suggestedQty,
          unit: item.unit,
          urgency: item.impactedLessons.length >= 2 ? 'high' : 'medium',
          targetRoute:
            item.category === 'chemical'
              ? ROUTES.CHEMICALS
              : item.category === 'glassware'
                ? ROUTES.GLASSWARE_STORE
                : ROUTES.EQUIPMENT,
        });
      }
      return [...additions, ...prev];
    });
  };

  const selectedItems = useMemo(
    () => allSuggestions.filter((item) => !deselectedIds[item.id]),
    [allSuggestions, deselectedIds]
  );

  const getSuggestedQty = (item: ReorderCandidate) =>
    qtyOverrides[item.id] !== undefined ? qtyOverrides[item.id] : item.defaultSuggestedQty;

  const handleToggleSelect = (id: string) => {
    setDeselectedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddCustomItem = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customName.trim();
    if (!trimmed) return;
    setCustomItems((prev) => [
      {
        id: `custom-${Date.now()}`,
        sourceType: 'custom',
        name: trimmed,
        currentStockLabel: 'إضافة يدوية',
        minStockLabel: 'حسب الحاجة',
        defaultSuggestedQty: Math.max(1, customQty),
        unit: customUnit.trim() || 'وحدة',
        urgency: 'medium',
        targetRoute: ROUTES.INVENTORY_REORDER,
      },
      ...prev,
    ]);
    setCustomName('');
    setCustomQty(5);
  };

  const handleExportSupplySheet = () => {
    const rows = selectedItems.map((item, idx) => ({
      '#': idx + 1,
      الصنف: item.name,
      الوضعية_الحالية: item.currentStockLabel,
      الحد_الأدنى: item.minStockLabel,
      الكمية_المقترحة: getSuggestedQty(item),
      الوحدة: item.unit,
      الأولوية: item.urgency === 'high' ? 'عاجل' : 'متوسط',
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'SupplyRequest');
    XLSX.writeFile(wb, `سند-تموين-المخبر-${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleCreateBudgetPurchaseOrder = async () => {
    if (selectedItems.length === 0 || !effectiveSchoolId) return;
    setIsCreatingOrder(true);
    setOrderError(null);
    setOrderResult(null);

    const orderNumber = `PO-REORDER-${Date.now().toString().slice(-6)}`;
    const poItems = selectedItems.map((item) => ({
      id: item.id,
      name: item.name,
      unit: item.unit,
      quantity: Math.max(1, getSuggestedQty(item)),
      unitPrice: 0,
      description: `الحالة الحالية: ${item.currentStockLabel}`,
    }));

    const colPath = `schools/${effectiveSchoolId}/purchase_orders`;
    try {
      await addDoc(getUserCollection(effectiveSchoolId, 'purchase_orders'), {
        orderNumber,
        supplierId: '',
        supplierName: 'سند تموين تلقائي (قيد التسعير)',
        date: serverTimestamp(),
        status: 'draft',
        items: poItems,
        subtotal: 0,
        total: 0,
        notes: `طلبية مولدة من مقترحات إعادة الطلب (${poItems.length} صنف).`,
      });
      await logActivity(
        effectiveSchoolId,
        LogAction.CREATE,
        LogModule.CONSUMABLES,
        `إنشاء مسودة طلبية تموين رقم ${orderNumber} تضم ${poItems.length} صنفاً.`
      );
      setOrderResult({ orderNumber, count: poItems.length });
    } catch (err) {
      setOrderError('تعذر إنشاء الطلبية في سجل الميزانية. تحقق من الصلاحيات والاتصال.');
      try {
        handleFirestoreError(err, OperationType.CREATE, colPath);
      } catch {
        // Surfacing clean Arabic banner above
      }
    } finally {
      setIsCreatingOrder(false);
    }
  };

  useRegisterPageAi({
    pageId: 'inventory-reorder',
    titleAr: 'مقترحات إعادة الطلب والتموين',
    snapshotSummary: useMemo(
      () => ({
        totalSuggestions: allSuggestions.length,
        selectedCount: selectedItems.length,
        highUrgencyCount: allSuggestions.filter((s) => s.urgency === 'high').length,
        sample: allSuggestions.slice(0, 8).map((s) => ({
          name: s.name,
          current: s.currentStockLabel,
          suggestedQty: qtyOverrides[s.id] !== undefined ? qtyOverrides[s.id] : s.defaultSuggestedQty,
          unit: s.unit,
        })),
      }),
      [allSuggestions, selectedItems.length, qtyOverrides]
    ),
  });

  const isLoading = chemLoading || glassLoading || equipLoading;

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 pb-16 rtl font-sans" dir="rtl">
      <Helmet>
        <title>مقترحات إعادة الطلب والتموين</title>
      </Helmet>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-primary">مقترحات إعادة الطلب والتموين</h1>
          <p className="text-sm text-on-surface/70 mt-1">
            توليد تلقائي لاحتياجات المخبر بناءً على نواقص الكواشف، الزجاجيات المكسورة، والأجهزة المعطلة.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportSupplySheet}
            disabled={selectedItems.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-outline/15 bg-surface-container-lowest hover:border-primary/40 disabled:opacity-50 text-xs font-bold text-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download size={14} />
            <span>تصدير سند التموين</span>
          </button>
          <button
            type="button"
            onClick={() => void handleCreateBudgetPurchaseOrder()}
            disabled={isCreatingOrder || selectedItems.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary hover:bg-primary/90 disabled:opacity-50 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shadow-sm"
          >
            {isCreatingOrder ? <Loader2 size={14} className="animate-spin" /> : <FilePlus2 size={14} />}
            <span>إنشاء طلبية في الميزانية ({selectedItems.length})</span>
          </button>
        </div>
      </div>

      {orderResult && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-600/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 font-bold text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 size={18} />
            <span>
              تم إنشاء مسودة الطلبية رقم <span className="font-mono">{orderResult.orderNumber}</span> ({orderResult.count} صنف) في الميزانية والمشتريات.
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate(ROUTES.BUDGET_PURCHASES)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-bold hover:bg-emerald-800 transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <span>فتح الميزانية والمشتريات</span>
            <ArrowLeft size={13} />
          </button>
        </div>
      )}

      {orderError && (
        <div className="p-4 rounded-xl bg-error/10 border border-error/20 text-xs font-bold text-error">
          {orderError}
        </div>
      )}

      {/* Curriculum Readiness Forecasting Panel */}
      <section className="bg-surface-container-lowest rounded-2xl border border-outline/10 p-5 space-y-4 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <GraduationCap size={20} />
            </div>
            <div>
              <h2 className="text-sm font-black text-primary flex items-center gap-2 flex-wrap">
                <span>توقع جاهزية المنهاج التربوي والتجارب المخبرية</span>
                <span
                  className={cn(
                    'text-xs font-mono px-2.5 py-0.5 rounded-full',
                    curriculumForecast.overallReadinessPercent >= 80
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : curriculumForecast.overallReadinessPercent >= 50
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : 'bg-error/15 text-error'
                  )}
                >
                  الجاهزية الشاملة: {curriculumForecast.overallReadinessPercent}%
                </span>
              </h2>
              <p className="text-xs text-on-surface/65 mt-0.5">
                مقارنة تلقائية لمتطلبات المنهاج الوزاري ({curriculumForecast.readyLessons}/{curriculumForecast.totalLessons} درس جاهز) وبنك التجارب ({curriculumForecast.readyPresets}/{curriculumForecast.totalPresets}) مع مخزونك الحي.
              </p>
            </div>
          </div>

          {curriculumForecast.missingSupplies.length > 0 && (
            <button
              type="button"
              onClick={handleImportAllCurriculumMissing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary/10 hover:bg-primary hover:text-on-primary text-primary border border-primary/20 text-xs font-bold transition-colors cursor-pointer shrink-0 self-start md:self-auto"
            >
              <Sparkles size={14} />
              <span>إدراج كافة نواقص المنهاج ({curriculumForecast.missingSupplies.length})</span>
            </button>
          )}
        </div>

        {/* Grade-level readiness breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {curriculumForecast.byLevel.map((lvl) => (
            <div
              key={lvl.level}
              className="p-3.5 rounded-xl bg-surface-container-low/60 border border-outline/10 space-y-2"
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-primary">{lvl.level}</span>
                <span className="font-mono text-primary">{lvl.readinessPercent}%</span>
              </div>
              <div className="h-2 rounded-full bg-surface-container overflow-hidden">
                <div
                  className={cn(
                    'h-full rounded-full transition-all',
                    lvl.readinessPercent >= 80
                      ? 'bg-emerald-500'
                      : lvl.readinessPercent >= 50
                        ? 'bg-amber-500'
                        : 'bg-error'
                  )}
                  style={{ width: `${lvl.readinessPercent}%` }}
                />
              </div>
              <p className="text-[11px] text-on-surface/65">
                {lvl.lessonCount} درس · {lvl.missingCount === 0 ? 'جميع المتطلبات متوفرة' : `${lvl.missingCount} عنصر ناقص`}
              </p>
            </div>
          ))}
        </div>

        {/* Top Missing Curriculum Items */}
        {curriculumForecast.missingSupplies.length > 0 && (
          <div className="space-y-2 pt-1">
            <p className="text-xs font-bold text-on-surface/75">
              أبرز العناصر الناقصة أو المعطلة المؤثرة على إنجاز الدروس المبرمجة:
            </p>
            <div className="flex flex-wrap gap-2">
              {curriculumForecast.missingSupplies.slice(0, 10).map((item) => {
                const alreadyAdded = customItems.some(
                  (c) => c.id === `curr-${item.key}` || c.name === item.name
                );
                return (
                  <button
                    key={item.key}
                    type="button"
                    disabled={alreadyAdded}
                    onClick={() => handleImportCurriculumItem(item)}
                    className={cn(
                      'text-xs px-3 py-1.5 rounded-xl border font-medium flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-default',
                      alreadyAdded
                        ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300'
                        : 'bg-surface border-outline/15 hover:border-primary/40 text-primary'
                    )}
                    title={`الدروس المتأثرة: ${item.impactedLessons.join('، ')}`}
                  >
                    {alreadyAdded ? <CheckCircle2 size={13} /> : <Plus size={13} />}
                    <span>{item.name}</span>
                    <span className="text-[10px] font-mono opacity-75">
                      ({item.impactedLessons.length} حصة)
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Manual Item Addition */}
      <form
        onSubmit={handleAddCustomItem}
        className="bg-surface-container-lowest rounded-2xl border border-outline/10 p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-xs"
      >
        <span className="text-xs font-bold text-primary shrink-0 flex items-center gap-1.5">
          <Plus size={15} />
          <span>إضافة صنف إضافي للسند:</span>
        </span>
        <input
          type="text"
          value={customName}
          onChange={(e) => setCustomName(e.target.value)}
          placeholder="اسم المادة أو الأداة المطلوبة..."
          className="flex-1 px-3.5 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
        <input
          type="number"
          min={1}
          value={customQty}
          onChange={(e) => setCustomQty(Math.max(1, Number(e.target.value) || 1))}
          className="w-24 px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs font-mono tabular-nums"
          aria-label="الكمية"
        />
        <input
          type="text"
          value={customUnit}
          onChange={(e) => setCustomUnit(e.target.value)}
          placeholder="الوحدة"
          className="w-28 px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs"
          aria-label="الوحدة"
        />
        <button
          type="submit"
          disabled={!customName.trim()}
          className="px-4 py-2 rounded-xl bg-surface-container-low hover:bg-primary/10 text-primary border border-outline/15 text-xs font-bold disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
        >
          إدراج في القائمة
        </button>
      </form>

      <div className="bg-surface-container-lowest rounded-2xl border border-outline/10 overflow-hidden shadow-sm">
        <div className="p-4 border-b border-outline/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShoppingCart size={18} className="text-primary" />
            <h2 className="text-sm font-bold text-primary">
              المواد المقترح طلبها (<span className="font-mono tabular-nums">{allSuggestions.length}</span>)
            </h2>
          </div>
          <span className="text-xs text-on-surface/60">
            يمكنك تعديل الكميات المقترحة أو الانتقال مباشرة لبطاقة الصنف
          </span>
        </div>

        {isLoading ? (
          <div className="p-12 flex flex-col items-center justify-center gap-2 text-xs text-on-surface/60">
            <Loader2 size={24} className="animate-spin text-primary" />
            <span>جاري تحليل نواقص المخزون...</span>
          </div>
        ) : allSuggestions.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <CheckCircle2 size={28} className="mx-auto text-emerald-600" />
            <p className="text-sm font-bold text-primary">المخزون مكتمل ولا توجد نواقص تستدعي التموين حالياً</p>
            <p className="text-xs text-on-surface/60">
              يمكنك استخدام الحقل أعلاه لإضافة أي طلبات استثنائية وتصدير سند التموين مباشرة.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-outline/5">
            {allSuggestions.map((item) => {
              const checked = !deselectedIds[item.id];
              return (
                <div
                  key={item.id}
                  className={cn(
                    'p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-surface-container-low/50 transition-colors',
                    !checked && 'opacity-55'
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleToggleSelect(item.id)}
                      className="w-4 h-4 accent-primary rounded cursor-pointer shrink-0"
                      aria-label={`تضمين ${item.name}`}
                    />
                    <div
                      className={cn(
                        'w-9 h-9 rounded-lg flex items-center justify-center shrink-0',
                        item.urgency === 'high'
                          ? 'bg-error/10 text-error'
                          : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                      )}
                    >
                      {item.sourceType === 'chemical' ? (
                        <FlaskConical size={16} />
                      ) : item.sourceType === 'glassware' ? (
                        <Beaker size={16} />
                      ) : item.sourceType === 'equipment' ? (
                        <Wrench size={16} />
                      ) : (
                        <AlertTriangle size={16} />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-primary truncate">{item.name}</p>
                      <p className="text-xs text-on-surface/65">
                        الحالة الحالية: <span className="font-semibold text-error">{item.currentStockLabel}</span> · الحد الأدنى: {item.minStockLabel}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 shrink-0">
                    <div className="flex items-center gap-2">
                      <label htmlFor={`qty-${item.id}`} className="text-xs text-on-surface/60">
                        الكمية المطلوبة:
                      </label>
                      <input
                        id={`qty-${item.id}`}
                        type="number"
                        min={1}
                        value={getSuggestedQty(item)}
                        onChange={(e) =>
                          setQtyOverrides((prev) => ({
                            ...prev,
                            [item.id]: Math.max(1, Number(e.target.value) || 1),
                          }))
                        }
                        className="w-20 px-2.5 py-1.5 rounded-lg bg-surface-container-low border border-outline/15 text-xs font-mono tabular-nums font-bold text-primary text-center"
                      />
                      <span className="text-xs font-medium text-on-surface/70">{item.unit}</span>
                    </div>

                    {item.sourceType !== 'custom' && (
                      <button
                        type="button"
                        onClick={() => navigate(item.targetRoute)}
                        title="فتح القسم المعني"
                        aria-label={`فتح قسم ${item.name}`}
                        className="p-2 rounded-lg bg-surface-container-low hover:bg-primary/10 text-primary transition-colors cursor-pointer"
                      >
                        <ArrowLeft size={16} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
