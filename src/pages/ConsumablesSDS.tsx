import React, { useMemo, useState } from 'react';
import {
  Package,
  ShieldCheck,
  AlertTriangle,
  Activity,
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  FileText,
  ExternalLink,
  Printer,
  Minus,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, formatSchoolWithCommune } from '../lib/utils';
import { useFirestoreCollection } from '../hooks/useFirestoreCollection';
import { createHybridCollectionClient } from '../lib/api/hybridCollection';
import { useFeedback } from '../context/FeedbackContext';
import { useSchool } from '../context/SchoolContext';
import { usePrintSettings } from '../context/PrintSettingsContext';
import { useRegisterPageActions } from '../context/PageActionsContext';
import { PageActionsSlot } from '../components/layout/PageActionsSlot';
import { Chemical, GHS_LABELS, getGhsIcon, normalizeGhsCode } from '../types/chemicals';
import { PDFService } from '../services/pdfService';
import { PrintService } from '../services/printService';

export type ConsumableCategory =
  | 'ppe'
  | 'filtration'
  | 'testing_strips'
  | 'disposables'
  | 'cleaning'
  | 'reagents'
  | 'other';

export interface ConsumableRecord {
  id: string;
  name: string;
  category: ConsumableCategory;
  quantity: number;
  minThreshold: number;
  unit: string;
  supplier?: string;
  location?: string;
  sdsAvailable: boolean;
  sdsUrl?: string;
  hazardCode?: string;
  firstAid?: string;
  storageNotes?: string;
  lastRestockDate?: string;
}

const CONSUMABLE_CATEGORIES: Record<ConsumableCategory, string> = {
  ppe: 'معدات الحماية الفردية (قفازات/نظارات/مآزر)',
  filtration: 'ورق ترشيح وأغشية فصل',
  testing_strips: 'أشرطة كشف pH والمحاليل السريعة',
  disposables: 'مستلزمات وحيد الاستعمال (ماصات/حقن/أطباق)',
  cleaning: 'مواد تنظيف وتعقيم الزجاجيات',
  reagents: 'مستهلكات ومحاليل مساعدة',
  other: 'مستلزمات أخرى',
};

const consumablesClient = createHybridCollectionClient<ConsumableRecord>({
  collectionKey: 'consumables',
  buildDefaultPayload: (data) => ({
    name: data.name || '',
    category: data.category || 'ppe',
    quantity: Number(data.quantity) || 0,
    minThreshold: Number(data.minThreshold) || 5,
    unit: data.unit || 'علبة',
    supplier: data.supplier || '',
    location: data.location || 'خزانة المستهلكات',
    sdsAvailable: Boolean(data.sdsAvailable),
    sdsUrl: data.sdsUrl || '',
    hazardCode: data.hazardCode || 'none',
    firstAid: data.firstAid || 'غسل بالماء النظيف لمدة 15 دقيقة وطلب الإسعاف عند التلامس.',
    storageNotes: data.storageNotes || 'يُحفظ في مكان جاف ومعتدل الحرارة بعيداً عن الرطوبة.',
    lastRestockDate: data.lastRestockDate || new Date().toISOString().split('T')[0],
  }),
});

export default function ConsumablesSDS({ isNested = false }: { isNested?: boolean }) {
  const { notify, confirm } = useFeedback();
  const { schoolName, directorate, commune, academicYear, jobTitle } = useSchool();
  const { openPrintPreview } = usePrintSettings();

  const { data: consumables, loading, invalidate } =
    useFirestoreCollection<ConsumableRecord>('consumables');
  const { data: chemicals } = useFirestoreCollection<Chemical>('chemicals');

  const [activeTab, setActiveTab] = useState<'consumables' | 'chemicals_sds'>('consumables');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ConsumableCategory>('all');
  const [alertFilter, setAlertFilter] = useState<'all' | 'low_stock' | 'missing_sds'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ConsumableRecord | null>(null);
  const [selectedSds, setSelectedSds] = useState<{
    title: string;
    subtitle: string;
    hazardCode?: string;
    storageNotes: string;
    firstAid: string;
    sdsUrl?: string;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const emptyForm = (): Partial<ConsumableRecord> => ({
    name: '',
    category: 'ppe',
    quantity: 10,
    minThreshold: 5,
    unit: 'علبة',
    supplier: '',
    location: 'خزانة المستهلكات',
    sdsAvailable: true,
    sdsUrl: '',
    hazardCode: 'none',
    firstAid: 'غسل المنطقة المصابة بماء غزير واستشارة الطبيب عند تهيج الجلد أو العينين.',
    storageNotes: 'يحفظ في عبوة مغلقة بمكان بارد وجاف وجيد التهوية.',
    lastRestockDate: new Date().toISOString().split('T')[0],
  });

  const [formState, setFormState] = useState<Partial<ConsumableRecord>>(emptyForm);

  const metrics = useMemo(() => {
    const total = consumables.length;
    const sdsCount = consumables.filter((c) => c.sdsAvailable || Boolean(c.sdsUrl)).length;
    const sdsPercent = total === 0 ? 100 : Math.round((sdsCount / total) * 100);
    const lowStockCount = consumables.filter((c) => Number(c.quantity) <= Number(c.minThreshold || 0)).length;
    const chemWithGhs = chemicals.filter((c) => (c.ghs && c.ghs.length > 0) || Boolean(c.hazardClass)).length;

    return {
      total,
      sdsPercent,
      lowStockCount,
      chemWithGhs,
      chemicalsCount: chemicals.length,
    };
  }, [consumables, chemicals]);

  const filteredConsumables = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return consumables.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (alertFilter === 'low_stock' && Number(item.quantity) > Number(item.minThreshold || 0)) return false;
      if (alertFilter === 'missing_sds' && (item.sdsAvailable || Boolean(item.sdsUrl))) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.location || '').toLowerCase().includes(q) ||
        (item.supplier || '').toLowerCase().includes(q)
      );
    });
  }, [consumables, searchQuery, categoryFilter, alertFilter]);

  const filteredChemicals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return chemicals;
    return chemicals.filter(
      (c) =>
        (c.nameAr || '').toLowerCase().includes(q) ||
        (c.nameEn || '').toLowerCase().includes(q) ||
        (c.formula || '').toLowerCase().includes(q) ||
        (c.casNumber || '').toLowerCase().includes(q)
    );
  }, [chemicals, searchQuery]);

  const buildPrintPreviewPayload = () => {
    const headers = ['اسم المادة المستهلكة', 'الفئة', 'الكمية المتوفرة', 'حد التنبيه', 'الموقع', 'بطاقة SDS'];
    const rows = filteredConsumables.map((item) => [
      item.name,
      CONSUMABLE_CATEGORIES[item.category] || 'أخرى',
      `${item.quantity} ${item.unit}`,
      `${item.minThreshold} ${item.unit}`,
      item.location || '—',
      item.sdsAvailable || item.sdsUrl ? 'متوفرة' : 'ناقصة',
    ]);
    return {
      title: 'سجل جرد المستهلكات المخبرية وبطاقات السلامة (SDS)',
      subtitle: `عرض ${filteredConsumables.length} صنف مع حالة التنبيه والوثائق الوقائية`,
      headers,
      rows,
      summaryCards: [
        { label: 'إجمالي المستهلكات', value: String(metrics.total) },
        { label: 'تغطية SDS', value: `${metrics.sdsPercent}%` },
        { label: 'تنبيهات نقص المخزون', value: String(metrics.lowStockCount) },
        { label: 'كواشف موثقة GHS', value: `${metrics.chemWithGhs} / ${metrics.chemicalsCount}` },
      ],
      notes: 'تتم مراقبة المستهلكات وحدود الأمان بشكل دوري قبل برمجة حصص الأعمال التطبيقية.',
      suggestedOrientation: 'landscape' as const,
    };
  };

  useRegisterPageActions(
    {
      pageId: 'consumables-sds',
      title: 'المستهلكات و SDS',
      subtitle: 'إدارة المستهلكات المخبرية وبطاقات بيانات السلامة',
      onPrintPreview: () => openPrintPreview(buildPrintPreviewPayload()),
      onExportPdf: async () => {
        const payload = buildPrintPreviewPayload();
        await PDFService.exportLabReportPDF({
          ...payload,
          orientation: 'landscape',
          schoolInfo: {
            school: formatSchoolWithCommune(schoolName, commune) || schoolName,
            commune,
            directorate,
            academicYear,
            laboratory: jobTitle || 'مخبر العلوم التجريبية',
          },
          fileName: `consumables_sds_${new Date().toISOString().split('T')[0]}.pdf`,
          save: true,
        });
      },
      onExportWord: () => {
        PrintService.downloadReportWord(buildPrintPreviewPayload());
      },
    },
    !isNested
  );

  const openCreateModal = () => {
    setEditingItem(null);
    setFormState(emptyForm());
    setIsModalOpen(true);
  };

  const openEditModal = (item: ConsumableRecord) => {
    setEditingItem(item);
    setFormState({ ...item });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name?.trim()) {
      notify('يرجى إدخال اسم المادة المستهلكة.', 'error');
      return;
    }

    setIsSaving(true);
    try {
      const payload: Partial<ConsumableRecord> = {
        ...formState,
        name: formState.name.trim(),
        quantity: Math.max(0, Number(formState.quantity) || 0),
        minThreshold: Math.max(0, Number(formState.minThreshold) || 0),
      };
      if (editingItem) {
        await consumablesClient.update(editingItem.id, payload);
        notify('تم تحديث بيانات المستهلك بنجاح.', 'success');
      } else {
        await consumablesClient.create(payload);
        notify('تمت إضافة المادة المستهلكة بنجاح.', 'success');
      }
      await invalidate();
      setIsModalOpen(false);
      setEditingItem(null);
    } catch (err) {
      console.error('Failed saving consumable:', err);
      notify('تعذر حفظ بيانات المادة المستهلكة.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAdjustQuantity = async (item: ConsumableRecord, delta: number) => {
    const nextQty = Math.max(0, (Number(item.quantity) || 0) + delta);
    try {
      await consumablesClient.update(item.id, { quantity: nextQty });
      await invalidate();
    } catch (err) {
      console.error('Failed updating consumable stock:', err);
      notify('تعذر تحديث الرصيد.', 'error');
    }
  };

  const handleDelete = async (item: ConsumableRecord) => {
    const ok = await confirm({
      title: 'حذف مادة مستهلكة',
      message: `هل تريد حذف "${item.name}" من سجل المستهلكات؟`,
      confirmLabel: 'حذف الصنف',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      await consumablesClient.remove(item.id);
      await invalidate();
      notify('تم حذف الصنف بنجاح.', 'success');
    } catch (err) {
      console.error('Failed deleting consumable:', err);
      notify('تعذر حذف الصنف.', 'error');
    }
  };

  const stats = [
    { label: 'إجمالي المستهلكات', value: String(metrics.total), icon: Package, color: 'bg-primary/10' },
    { label: 'ملفات SDS مكتملة', value: `${metrics.sdsPercent}%`, icon: ShieldCheck, color: 'bg-primary/5' },
    { label: 'تنبيهات نقص المخزون', value: String(metrics.lowStockCount), icon: AlertTriangle, color: 'bg-error/10' },
    { label: 'كواشف موثقة SDS/GHS', value: `${metrics.chemWithGhs}/${metrics.chemicalsCount}`, icon: Activity, color: 'bg-surface-container-low' },
  ];

  return (
    <div className={cn('space-y-8 max-w-7xl mx-auto pb-24 rtl font-sans', !isNested && 'px-4 md:px-6')} dir="rtl">
      {!isNested && (
        <header className="relative flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-2">
          <div className="text-start space-y-2.5 relative z-10">
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 bg-primary/10 rounded-full text-primary text-xs font-black">
              <Package size={14} />
              جرد المستهلكات والربط مع SDS
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-primary tracking-tight">المستهلكات و SDS</h1>
            <p className="text-on-surface/65 text-base md:text-lg font-bold">
              ربط المواد <span className="text-primary italic">بملفات بيانات السلامة</span> مع تنبيهات فورية لنقص المخزون.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 relative z-10">
            <PageActionsSlot
              appearance="pill"
              buttonClassName="bg-surface text-primary border border-outline/15 px-6 py-3.5 rounded-full font-black text-sm shadow-sm hover:bg-primary/5"
              className="gap-3"
            />
            <button
              type="button"
              onClick={openCreateModal}
              className="bg-primary text-on-primary px-7 py-3.5 rounded-full font-black flex items-center gap-2.5 shadow-xl shadow-primary/25 hover:bg-primary-container transition-all active:scale-95 cursor-pointer"
            >
              <Plus size={20} />
              <span>إضافة مادة مستهلكة</span>
            </button>
          </div>
        </header>
      )}

      {/* Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={cn(
              'p-6 rounded-3xl border border-outline/10 transition-all shadow-sm',
              stat.color
            )}
          >
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-surface rounded-2xl shadow-xs text-primary">
                <stat.icon size={22} />
              </div>
            </div>
            <p className="text-xs text-on-surface/60 font-black mb-1">{stat.label}</p>
            <span className="text-3xl font-black text-primary">{stat.value}</span>
          </motion.div>
        ))}
      </section>

      {/* Tabs + Filters */}
      <section className="bg-surface p-4 md:p-5 rounded-3xl border border-outline/10 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 rounded-2xl bg-surface-container-low border border-outline/10">
            <button
              type="button"
              onClick={() => setActiveTab('consumables')}
              className={cn(
                'px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer',
                activeTab === 'consumables' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface/70 hover:text-primary'
              )}
            >
              سجل المستهلكات ({consumables.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('chemicals_sds')}
              className={cn(
                'px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer',
                activeTab === 'chemicals_sds' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface/70 hover:text-primary'
              )}
            >
              بطاقات SDS للكواشف ({chemicals.length})
            </button>
          </div>

          {isNested && (
            <button
              type="button"
              onClick={openCreateModal}
              className="bg-primary text-on-primary px-5 py-2.5 rounded-2xl font-black text-xs flex items-center gap-2 cursor-pointer"
            >
              <Plus size={16} />
              <span>إضافة مستهلك</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[220px] relative">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface/40" size={18} />
            <input
              type="text"
              placeholder={
                activeTab === 'consumables'
                  ? 'بحث عن مادة مستهلكة، مورد، أو موقع تخزين...'
                  : 'بحث عن كاشف كيميائي، صيغة، أو رقم CAS...'
              }
              className="w-full bg-surface-container-low border border-outline/10 rounded-2xl pr-11 pl-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-primary/20"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {activeTab === 'consumables' && (
            <>
              <select
                aria-label="تصفية حسب الفئة"
                className="bg-surface-container-low border border-outline/10 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'all' | ConsumableCategory)}
              >
                <option value="all">كل الفئات</option>
                {Object.entries(CONSUMABLE_CATEGORIES).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>

              <select
                aria-label="تصفية حسب التنبيهات"
                className="bg-surface-container-low border border-outline/10 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                value={alertFilter}
                onChange={(e) => setAlertFilter(e.target.value as 'all' | 'low_stock' | 'missing_sds')}
              >
                <option value="all">جميع الأصناف</option>
                <option value="low_stock">ناقص المخزون فقط</option>
                <option value="missing_sds">بدون ملف SDS</option>
              </select>
            </>
          )}
        </div>
      </section>

      {/* Tab Content */}
      {activeTab === 'consumables' ? (
        <section className="bg-surface rounded-3xl border border-outline/10 shadow-lg overflow-hidden">
          <div className="p-6 border-b border-outline/10 flex justify-between items-center bg-surface-container-low/30">
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-7 bg-primary rounded-full" />
              <h3 className="text-xl font-black text-primary">قائمة المستهلكات وملفات السلامة</h3>
            </div>
            <span className="text-xs font-bold text-on-surface/55">
              {loading ? 'جاري التحميل...' : `${filteredConsumables.length} صنف`}
            </span>
          </div>

          {filteredConsumables.length === 0 ? (
            <div className="p-14 text-center space-y-4">
              <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mx-auto text-primary/25">
                <Package size={40} />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-lg font-black text-primary">لا توجد مواد مستهلكة مسجلة</h4>
                <p className="text-sm text-on-surface/55 font-medium max-w-md mx-auto">
                  أضف القفازات، ورق الترشيح، أشرطة الـ pH، ومستلزمات السلامة لمتابعة أرصدتها وبطاقات SDS الخاصة بها.
                </p>
              </div>
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-on-primary text-sm font-black hover:bg-primary/90 cursor-pointer"
              >
                <Plus size={18} />
                <span>إضافة مادة مستهلكة</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="bg-surface-container-low/60 border-b border-outline/10 text-xs font-black text-primary">
                    <th className="p-4">الصنف المستهلك</th>
                    <th className="p-4">الكمية / الحد الأدنى</th>
                    <th className="p-4">الموقع والمورد</th>
                    <th className="p-4">بطاقة السلامة SDS</th>
                    <th className="p-4 text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredConsumables.map((item) => {
                    const isLow = Number(item.quantity) <= Number(item.minThreshold || 0);
                    return (
                      <tr key={item.id} className="border-b border-outline/5 hover:bg-primary/5 transition-colors">
                        <td className="p-4">
                          <div className="font-black text-primary">{item.name}</div>
                          <div className="text-xs font-medium text-on-surface/60">
                            {CONSUMABLE_CATEGORIES[item.category] || 'مستلزمات مخبرية'}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleAdjustQuantity(item, -1)}
                              aria-label={`إنقاص كمية ${item.name}`}
                              className="w-7 h-7 rounded-lg bg-surface-container hover:bg-error/10 hover:text-error flex items-center justify-center cursor-pointer"
                            >
                              <Minus size={14} />
                            </button>
                            <span
                              className={cn(
                                'px-3 py-1 rounded-full text-xs font-black',
                                isLow
                                  ? 'bg-error/10 text-error'
                                  : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                              )}
                            >
                              {item.quantity} {item.unit}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleAdjustQuantity(item, 1)}
                              aria-label={`زيادة كمية ${item.name}`}
                              className="w-7 h-7 rounded-lg bg-surface-container hover:bg-primary/10 hover:text-primary flex items-center justify-center cursor-pointer"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                          <div className="text-[11px] text-on-surface/55 font-medium mt-1">
                            حد التنبيه: {item.minThreshold} {item.unit} {isLow ? '— مخزون منخفض!' : ''}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="text-xs font-bold text-on-surface/80">{item.location || '—'}</div>
                          <div className="text-[11px] text-on-surface/55">{item.supplier || 'مورد غير محدد'}</div>
                        </td>
                        <td className="p-4">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedSds({
                                title: `بطاقة بيانات السلامة (SDS): ${item.name}`,
                                subtitle: CONSUMABLE_CATEGORIES[item.category] || 'مستهلكات مخبرية',
                                hazardCode: item.hazardCode && item.hazardCode !== 'none' ? item.hazardCode : undefined,
                                storageNotes: item.storageNotes || 'يحفظ في مكان جاف وآمن.',
                                firstAid: item.firstAid || 'غسل بالماء وتهوية المكان.',
                                sdsUrl: item.sdsUrl,
                              })
                            }
                            className={cn(
                              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer',
                              item.sdsAvailable || item.sdsUrl
                                ? 'bg-primary/10 text-primary hover:bg-primary/20'
                                : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20'
                            )}
                          >
                            <FileText size={14} />
                            <span>{item.sdsAvailable || item.sdsUrl ? 'عرض بطاقة SDS' : 'إعداد بطاقة SDS'}</span>
                          </button>
                        </td>
                        <td className="p-4">
                          <div className="flex justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              aria-label={`تعديل ${item.name}`}
                              className="p-2 rounded-xl hover:bg-primary/10 text-primary cursor-pointer"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(item)}
                              aria-label={`حذف ${item.name}`}
                              className="p-2 rounded-xl hover:bg-error/10 text-error cursor-pointer"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        <section className="bg-surface rounded-3xl border border-outline/10 shadow-lg overflow-hidden">
          <div className="p-6 border-b border-outline/10 flex justify-between items-center bg-surface-container-low/30">
            <h3 className="text-xl font-black text-primary">بطاقات السلامة الكيميائية (SDS / GHS)</h3>
            <span className="text-xs font-bold text-on-surface/55">{filteredChemicals.length} كاشف</span>
          </div>

          {filteredChemicals.length === 0 ? (
            <div className="p-12 text-center text-sm font-bold text-on-surface/55">
              لا توجد كواشف كيميائية مطابقة لبحثك في سجل الكواشف.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
              {filteredChemicals.map((chem) => {
                const normalizedGhs = (chem.ghs || []).map(normalizeGhsCode).filter(Boolean);
                const firstGhs = normalizedGhs[0];
                const ghsIcon = firstGhs ? getGhsIcon(firstGhs) : undefined;
                return (
                  <div
                    key={chem.id}
                    className="p-5 rounded-2xl border border-outline/15 bg-surface-container-low/40 flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="font-black text-primary">{chem.nameAr || chem.nameEn}</h4>
                        <p className="text-xs font-mono text-secondary" dir="ltr">
                          {chem.formula || chem.nameEn} {chem.casNumber ? `• CAS ${chem.casNumber}` : ''}
                        </p>
                      </div>
                      {ghsIcon && <img src={ghsIcon} alt={firstGhs} className="w-9 h-9 shrink-0" />}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {normalizedGhs.length > 0 ? (
                        normalizedGhs.map((code) => (
                          <span key={code} className="px-2 py-0.5 rounded-full bg-error/10 text-error text-[11px] font-black">
                            {code}: {GHS_LABELS[code] || 'تحذير'}
                          </span>
                        ))
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">
                          {chem.hazardClass || 'مادة قياسية'}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setSelectedSds({
                          title: `بطاقة بيانات السلامة (SDS): ${chem.nameAr || chem.nameEn}`,
                          subtitle: `${chem.formula || ''} ${chem.casNumber ? `| CAS: ${chem.casNumber}` : ''}`,
                          hazardCode: firstGhs,
                          storageNotes:
                            chem.notes ||
                            `الرف/الموقع: ${chem.shelf || 'غير محدد'} · حرارة التخزين: ${chem.storageTemp || 'حرارة المخبر الاعتيادية'}`,
                          firstAid:
                            'ارتداء القفازات والنظارات الواقية؛ عند التلامس يُشطف بماء وفير لمدة 15 دقيقة مع إزالة الملابس الملوثة.',
                        })
                      }
                      className="w-full py-2.5 rounded-xl bg-primary/10 text-primary font-black text-xs hover:bg-primary/20 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <FileText size={14} />
                      <span>فتح بطاقة SDS المختصرة</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Add/Edit Consumable Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative bg-surface w-full max-w-2xl rounded-3xl shadow-2xl border border-outline/15 overflow-hidden max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b border-outline/10 flex justify-between items-center bg-surface-container-low/40">
                <h3 className="text-xl font-black text-primary">
                  {editingItem ? 'تعديل مادة مستهلكة' : 'إضافة مادة مستهلكة جديدة'}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  aria-label="إغلاق"
                  className="p-2 rounded-full hover:bg-surface-container-high cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">اسم المادة المستهلكة *</label>
                    <input
                      required
                      type="text"
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                      value={formState.name || ''}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      placeholder="مثال: قفازات نيتريل مقاومة للأحماض"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">الفئة</label>
                    <select
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                      value={formState.category || 'ppe'}
                      onChange={(e) => setFormState({ ...formState, category: e.target.value as ConsumableCategory })}
                    >
                      {Object.entries(CONSUMABLE_CATEGORIES).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">الكمية الحالية</label>
                    <input
                      type="number"
                      min="0"
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                      value={formState.quantity ?? 0}
                      onChange={(e) => setFormState({ ...formState, quantity: parseInt(e.target.value, 10) || 0 })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">حد التنبيه (الأدنى)</label>
                    <input
                      type="number"
                      min="0"
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                      value={formState.minThreshold ?? 5}
                      onChange={(e) => setFormState({ ...formState, minThreshold: parseInt(e.target.value, 10) || 0 })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">الوحدة</label>
                    <input
                      type="text"
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                      value={formState.unit || ''}
                      onChange={(e) => setFormState({ ...formState, unit: e.target.value })}
                      placeholder="علبة / قطعة / رزمة"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">موقع التخزين</label>
                    <input
                      type="text"
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                      value={formState.location || ''}
                      onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">المورد / العلامة</label>
                    <input
                      type="text"
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                      value={formState.supplier || ''}
                      onChange={(e) => setFormState({ ...formState, supplier: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <label className="flex items-center gap-2.5 text-sm font-bold text-primary cursor-pointer pt-2">
                    <input
                      type="checkbox"
                      checked={Boolean(formState.sdsAvailable)}
                      onChange={(e) => setFormState({ ...formState, sdsAvailable: e.target.checked })}
                      className="w-4 h-4 rounded accent-primary"
                    />
                    <span>تتوفر بطاقة بيانات السلامة (SDS)</span>
                  </label>
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">رمز الخطر GHS (إن وُجد)</label>
                    <select
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                      value={formState.hazardCode || 'none'}
                      onChange={(e) => setFormState({ ...formState, hazardCode: e.target.value })}
                    >
                      <option value="none">بدون رمز خطر (آمن)</option>
                      {Object.entries(GHS_LABELS).map(([code, label]) => (
                        <option key={code} value={code}>
                          {code} — {label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black text-primary">رابط ملف SDS الخارجي (اختياري HTTPS)</label>
                  <input
                    type="url"
                    dir="ltr"
                    className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-mono outline-none"
                    value={formState.sdsUrl || ''}
                    onChange={(e) => setFormState({ ...formState, sdsUrl: e.target.value })}
                    placeholder="https://..."
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black text-primary">إرشادات الإسعافات الأولية والتعامل الآمن</label>
                  <textarea
                    rows={2}
                    className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-medium outline-none"
                    value={formState.firstAid || ''}
                    onChange={(e) => setFormState({ ...formState, firstAid: e.target.value })}
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-3 rounded-2xl border border-outline/20 font-bold text-sm hover:bg-surface-container cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-7 py-3 rounded-2xl bg-primary text-on-primary font-black text-sm hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
                  >
                    {isSaving ? 'جاري الحفظ...' : editingItem ? 'حفظ التعديلات' : 'إضافة الصنف'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SDS Card Preview Modal */}
      <AnimatePresence>
        {selectedSds && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedSds(null)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative bg-surface w-full max-w-xl rounded-3xl shadow-2xl border border-outline/15 p-6 space-y-5"
            >
              <div className="flex items-start justify-between gap-4 border-b border-outline/10 pb-4">
                <div>
                  <h3 className="text-lg font-black text-primary">{selectedSds.title}</h3>
                  <p className="text-xs font-bold text-on-surface/60 mt-1">{selectedSds.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSds(null)}
                  aria-label="إغلاق البطاقة"
                  className="p-2 rounded-full hover:bg-surface-container-high cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-3 text-sm">
                {selectedSds.hazardCode && (
                  <div className="p-3 rounded-2xl bg-error/10 border border-error/20 flex items-center gap-3">
                    {getGhsIcon(selectedSds.hazardCode) && (
                      <img src={getGhsIcon(selectedSds.hazardCode)} alt={selectedSds.hazardCode} className="w-10 h-10" />
                    )}
                    <div>
                      <div className="text-xs font-black text-error">تصنيف الخطر ({selectedSds.hazardCode})</div>
                      <div className="text-xs font-bold text-on-surface/80">
                        {GHS_LABELS[selectedSds.hazardCode] || selectedSds.hazardCode}
                      </div>
                    </div>
                  </div>
                )}

                <div className="p-4 rounded-2xl bg-surface-container-low space-y-1">
                  <div className="text-xs font-black text-primary">شروط التخزين والحفظ</div>
                  <p className="text-xs font-medium text-on-surface/80 leading-relaxed">{selectedSds.storageNotes}</p>
                </div>

                <div className="p-4 rounded-2xl bg-surface-container-low space-y-1">
                  <div className="text-xs font-black text-primary">الإسعافات الأولية والتدخل السريع</div>
                  <p className="text-xs font-medium text-on-surface/80 leading-relaxed">{selectedSds.firstAid}</p>
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                {selectedSds.sdsUrl && (
                  <a
                    href={selectedSds.sdsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-sky-500/10 text-sky-700 dark:text-sky-300 text-xs font-black flex items-center gap-1.5 hover:bg-sky-500/20"
                  >
                    <ExternalLink size={14} />
                    <span>فتح المرجع الأصلي</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    openPrintPreview({
                      title: selectedSds.title,
                      subtitle: selectedSds.subtitle,
                      headers: ['البند الوقائي', 'التفاصيل المعتمدة'],
                      rows: [
                        ['تصنيف الخطر', selectedSds.hazardCode ? `${selectedSds.hazardCode} (${GHS_LABELS[selectedSds.hazardCode] || ''})` : 'آمن / قياسي'],
                        ['شروط التخزين', selectedSds.storageNotes],
                        ['الإسعافات الأولية', selectedSds.firstAid],
                      ],
                      suggestedOrientation: 'portrait',
                    });
                    setSelectedSds(null);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-black flex items-center gap-1.5 hover:bg-primary/90 cursor-pointer"
                >
                  <Printer size={14} />
                  <span>طباعة البطاقة</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
