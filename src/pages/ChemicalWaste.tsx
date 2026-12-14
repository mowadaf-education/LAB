import React, { useMemo, useState } from 'react';
import {
  Trash2,
  AlertTriangle,
  ShieldCheck,
  Activity,
  Plus,
  Sparkles,
  Search,
  Edit2,
  X,
  CheckCircle2,
  BookOpen,
  Import,
  FileCheck2,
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
import { Chemical } from '../types/chemicals';
import { PDFService } from '../services/pdfService';
import { PrintService } from '../services/printService';

function formatDateForDisplay(raw?: string | { toDate?: () => Date } | null): string {
  if (!raw) return '—';
  const dateObj =
    typeof raw === 'string'
      ? new Date(raw)
      : typeof raw === 'object' && typeof raw.toDate === 'function'
        ? raw.toDate()
        : null;
  if (!dateObj || Number.isNaN(dateObj.getTime())) {
    return typeof raw === 'string' ? raw : '—';
  }
  return dateObj.toLocaleDateString('ar-DZ', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

export type WasteCategory =
  | 'acid'
  | 'base'
  | 'oxidizer'
  | 'heavy_metals'
  | 'organic_solvent'
  | 'biological'
  | 'other';

export type WasteHazardLevel = 'low' | 'medium' | 'high' | 'critical';
export type WasteStatus = 'pending' | 'neutralized' | 'disposed';

export interface ChemicalWasteRecord {
  id: string;
  chemicalId?: string;
  name: string;
  formula?: string;
  quantity: number;
  unit: string;
  wasteCategory: WasteCategory;
  hazardLevel: WasteHazardLevel;
  protocol: string;
  status: WasteStatus;
  storageContainer?: string;
  dateRecorded: string;
  treatedDate?: string;
  treatedBy?: string;
  notes?: string;
}

const WASTE_CATEGORY_META: Record<
  WasteCategory,
  { label: string; protocol: string; defaultHazard: WasteHazardLevel }
> = {
  acid: {
    label: 'أحماض غير عضوية',
    protocol:
      'التخفيف التدريجي بإضافة الحمض إلى ماء بارد، ثم التحييد البطيء بكربونات الصوديوم (Na2CO3) حتى بلوغ pH بين 6 و 8.',
    defaultHazard: 'high',
  },
  base: {
    label: 'قواعد وهيدروكسيدات',
    protocol:
      'التخفيف بالماء ثم المعادلة التدريجية بمحلول حمض الستريك أو حمض الكلور المخفف مع مراقبة درجة الحرارة والـ pH.',
    defaultHazard: 'high',
  },
  oxidizer: {
    label: 'مؤكسدات وبيروكسيدات',
    protocol:
      'العزل التام عن المواد القابلة للاشتعال ثم الاختزال المضبوط بثيوكبريتات الصوديوم تحت التهوية الجيدة.',
    defaultHazard: 'critical',
  },
  heavy_metals: {
    label: 'أملاح ومعادن ثقيلة',
    protocol:
      'يُمنع الصرف في المجاري قطعياً؛ يُرسب ويُعبأ في حاوية محكمة الإغلاق وموسومة لتسليمه لجهة معالجة معتمدة.',
    defaultHazard: 'critical',
  },
  organic_solvent: {
    label: 'مذيبات ومركبات عضوية',
    protocol:
      'التجميع في قوارير زجاجية داكنة مقاومة تحت خزانة سحب الغازات بعيداً عن أي مصدر حراري.',
    defaultHazard: 'high',
  },
  biological: {
    label: 'نفايات بيولوجية وتجريبية',
    protocol:
      'التعقيم بهيبوكلوريت الصوديوم (ماء جافيل 12°) أو الأوتوكلاف قبل التغليف المزدوج والتخلص المأمون.',
    defaultHazard: 'medium',
  },
  other: {
    label: 'مواد ومحاليل أخرى',
    protocol:
      'الفصل حسب جدول التوافق الكيميائي وحفظها في عبوات أصلية موسومة لحين المعالجة الآمنة.',
    defaultHazard: 'medium',
  },
};

const HAZARD_LABELS: Record<WasteHazardLevel, { label: string; badgeClass: string }> = {
  low: { label: 'منخفضة', badgeClass: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' },
  medium: { label: 'متوسطة', badgeClass: 'bg-amber-500/10 text-amber-700 dark:text-amber-300' },
  high: { label: 'مرتفعة', badgeClass: 'bg-orange-500/10 text-orange-700 dark:text-orange-300' },
  critical: { label: 'حرجة / خاصة', badgeClass: 'bg-error/10 text-error' },
};

const STATUS_LABELS: Record<WasteStatus, { label: string; badgeClass: string }> = {
  pending: { label: 'بانتظار التحييد', badgeClass: 'bg-amber-500/10 text-amber-700 dark:text-amber-300' },
  neutralized: { label: 'تم تحييدها', badgeClass: 'bg-sky-500/10 text-sky-700 dark:text-sky-300' },
  disposed: { label: 'تم إتلافها بأمان', badgeClass: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' },
};

const wasteClient = createHybridCollectionClient<ChemicalWasteRecord>({
  collectionKey: 'chemical_waste',
  buildDefaultPayload: (data) => {
    const category = data.wasteCategory || 'other';
    return {
      name: data.name || '',
      formula: data.formula || '',
      quantity: Number(data.quantity) || 0,
      unit: data.unit || 'ml',
      wasteCategory: category,
      hazardLevel: data.hazardLevel || WASTE_CATEGORY_META[category].defaultHazard,
      protocol: data.protocol || WASTE_CATEGORY_META[category].protocol,
      status: data.status || 'pending',
      storageContainer: data.storageContainer || 'حاوية نفايات كيميائية A',
      dateRecorded: data.dateRecorded || new Date().toISOString().split('T')[0],
      notes: data.notes || '',
    };
  },
});

export default function ChemicalWaste({ isNested = false }: { isNested?: boolean }) {
  const { notify, confirm } = useFeedback();
  const { schoolName, directorate, commune, academicYear, jobTitle } = useSchool();
  const { openPrintPreview } = usePrintSettings();

  const { data: wasteRecords, loading, invalidate } =
    useFirestoreCollection<ChemicalWasteRecord>('chemical_waste');
  const { data: chemicals } = useFirestoreCollection<Chemical>('chemicals');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | WasteStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | WasteCategory>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [editingItem, setEditingItem] = useState<ChemicalWasteRecord | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const emptyForm = (): Partial<ChemicalWasteRecord> => ({
    name: '',
    formula: '',
    quantity: 100,
    unit: 'ml',
    wasteCategory: 'acid',
    hazardLevel: WASTE_CATEGORY_META.acid.defaultHazard,
    protocol: WASTE_CATEGORY_META.acid.protocol,
    status: 'pending',
    storageContainer: 'حاوية نفايات كيميائية موسومة',
    dateRecorded: new Date().toISOString().split('T')[0],
    treatedBy: '',
    notes: '',
  });

  const [formState, setFormState] = useState<Partial<ChemicalWasteRecord>>(emptyForm);

  const expiredImportCandidates = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const loggedIds = new Set(wasteRecords.map((w) => w.chemicalId).filter(Boolean));
    return chemicals.filter(
      (chem) =>
        chem.expiryDate &&
        chem.expiryDate <= today &&
        Number(chem.quantity) > 0 &&
        !loggedIds.has(chem.id)
    );
  }, [chemicals, wasteRecords]);

  const metrics = useMemo(() => {
    const pendingCount = wasteRecords.filter((w) => w.status === 'pending').length;
    const treatedCount = wasteRecords.filter((w) => w.status !== 'pending').length;
    const totalCount = wasteRecords.length;
    const safetyRate = totalCount === 0 ? 100 : Math.round((treatedCount / totalCount) * 100);
    const totalKgEquivalent = wasteRecords.reduce((sum, item) => {
      const qty = Number(item.quantity) || 0;
      if (item.unit === 'kg' || item.unit === 'L') return sum + qty;
      if (item.unit === 'g' || item.unit === 'ml') return sum + qty / 1000;
      return sum + qty * 0.1;
    }, 0);

    return {
      totalCount,
      pendingCount,
      treatedCount,
      safetyRate,
      totalWeightLabel: `${totalKgEquivalent.toFixed(totalKgEquivalent >= 10 ? 1 : 2)} كغ/ل`,
    };
  }, [wasteRecords]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return wasteRecords.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && item.wasteCategory !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.formula || '').toLowerCase().includes(q) ||
        (item.protocol || '').toLowerCase().includes(q) ||
        (item.storageContainer || '').toLowerCase().includes(q)
      );
    });
  }, [wasteRecords, searchQuery, statusFilter, categoryFilter]);

  const buildPrintPreviewPayload = () => {
    const headers = [
      'المادة / النفاية',
      'التصنيف',
      'الكمية',
      'الخطورة',
      'الحاوية',
      'الحالة',
      'تاريخ التسجيل',
    ];
    const rows = filteredRecords.map((item) => [
      `${item.name}${item.formula ? ` (${item.formula})` : ''}`,
      WASTE_CATEGORY_META[item.wasteCategory]?.label || 'أخرى',
      `${item.quantity} ${item.unit}`,
      HAZARD_LABELS[item.hazardLevel]?.label || item.hazardLevel,
      item.storageContainer || '—',
      STATUS_LABELS[item.status]?.label || item.status,
      item.dateRecorded ? formatDateForDisplay(item.dateRecorded) : '—',
    ]);
    return {
      title: 'سجل إدارة النفايات الكيميائية وبروتوكولات التحييد',
      subtitle: `تقرير رسمي للمواد المنتهية الصلاحية وبقايا التجارب (${filteredRecords.length} سجل)`,
      headers,
      rows,
      summaryCards: [
        { label: 'إجمالي السجلات', value: String(metrics.totalCount) },
        { label: 'بانتظار التحييد', value: String(metrics.pendingCount) },
        { label: 'تمت معالجتها', value: String(metrics.treatedCount) },
        { label: 'نسبة الإنجاز والأمان', value: `${metrics.safetyRate}%` },
      ],
      notes: 'تتم معالجة النفايات الكيميائية وفق معايير السلامة المخبرية وقرارات وزارة التربية الوطنية.',
      suggestedOrientation: 'landscape' as const,
    };
  };

  useRegisterPageActions(
    {
      pageId: 'chemical-waste',
      title: 'النفايات الكيميائية',
      subtitle: 'سجل التحييد والتخلص الآمن من المواد الكيميائية',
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
          fileName: `chemical_waste_registry_${new Date().toISOString().split('T')[0]}.pdf`,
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

  const openEditModal = (record: ChemicalWasteRecord) => {
    setEditingItem(record);
    setFormState({ ...record });
    setIsModalOpen(true);
  };

  const handleCategoryChange = (category: WasteCategory) => {
    const meta = WASTE_CATEGORY_META[category];
    setFormState((prev) => ({
      ...prev,
      wasteCategory: category,
      hazardLevel: editingItem ? prev.hazardLevel : meta.defaultHazard,
      protocol:
        !editingItem || prev.protocol === WASTE_CATEGORY_META[prev.wasteCategory || 'acid'].protocol
          ? meta.protocol
          : prev.protocol,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name?.trim()) {
      notify('يرجى إدخال اسم المادة أو النفاية الكيميائية.', 'error');
      return;
    }

    setIsSaving(true);
    try {
      const payload: Partial<ChemicalWasteRecord> = {
        ...formState,
        name: formState.name.trim(),
        quantity: Number(formState.quantity) || 0,
        treatedDate:
          formState.status !== 'pending'
            ? formState.treatedDate || new Date().toISOString().split('T')[0]
            : '',
      };

      if (editingItem) {
        await wasteClient.update(editingItem.id, payload);
        notify('تم تحديث سجل النفاية الكيميائية بنجاح.', 'success');
      } else {
        await wasteClient.create(payload);
        notify('تم تسجيل النفاية الكيميائية في سجل المعالجة بنجاح.', 'success');
      }
      await invalidate();
      setIsModalOpen(false);
      setEditingItem(null);
    } catch (err) {
      console.error('Failed to save chemical waste record:', err);
      notify('تعذر حفظ سجل النفاية الكيميائية.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleStatusTransition = async (record: ChemicalWasteRecord, nextStatus: WasteStatus) => {
    try {
      await wasteClient.update(record.id, {
        status: nextStatus,
        treatedDate:
          nextStatus === 'pending' ? '' : record.treatedDate || new Date().toISOString().split('T')[0],
      });
      await invalidate();
      notify(`تم تحديث حالة "${record.name}" إلى: ${STATUS_LABELS[nextStatus].label}`, 'success');
    } catch (err) {
      console.error('Failed updating waste status:', err);
      notify('تعذر تحديث حالة المعالجة.', 'error');
    }
  };

  const handleDelete = async (record: ChemicalWasteRecord) => {
    const ok = await confirm({
      title: 'حذف سجل نفاية كيميائية',
      message: `هل تريد حذف "${record.name}" من سجل النفايات الكيميائية؟`,
      confirmLabel: 'حذف السجل',
      tone: 'danger',
    });
    if (!ok) return;

    try {
      await wasteClient.remove(record.id);
      await invalidate();
      notify('تم حذف السجل بنجاح.', 'success');
    } catch (err) {
      console.error('Failed deleting waste record:', err);
      notify('تعذر حذف السجل.', 'error');
    }
  };

  const handleImportExpiredChemicals = async () => {
    if (expiredImportCandidates.length === 0) return;
    try {
      const payloads: Partial<ChemicalWasteRecord>[] = expiredImportCandidates.map((chem) => ({
        chemicalId: chem.id,
        name: chem.nameAr || chem.nameEn || 'مادة منتهية الصلاحية',
        formula: chem.formula || '',
        quantity: Number(chem.quantity) || 0,
        unit: chem.unit || 'g',
        wasteCategory: 'other',
        hazardLevel: chem.hazardClass === 'danger' ? 'high' : 'medium',
        protocol: WASTE_CATEGORY_META.other.protocol,
        status: 'pending',
        storageContainer: chem.shelf || 'خزانة المواد المنتهية',
        dateRecorded: new Date().toISOString().split('T')[0],
        notes: `مستوردة تلقائياً بعد انتهاء الصلاحية (${chem.expiryDate})`,
      }));
      await wasteClient.createBulk(payloads);
      await invalidate();
      notify(`تم إدراج ${payloads.length} مادة منتهية الصلاحية في سجل المعالجة.`, 'success');
    } catch (err) {
      console.error('Failed importing expired chemicals:', err);
      notify('تعذر استيراد المواد المنتهية الصلاحية.', 'error');
    }
  };

  const stats = [
    {
      label: 'إجمالي النفايات',
      value: metrics.totalCount > 0 ? metrics.totalWeightLabel : '0 كغ',
      sub: `${metrics.totalCount} سجل`,
      icon: Trash2,
      color: 'bg-error/10',
    },
    {
      label: 'مواد بانتظار التحييد',
      value: String(metrics.pendingCount),
      sub: 'تتطلب معالجة مخبرية',
      icon: AlertTriangle,
      color: 'bg-tertiary/10',
    },
    {
      label: 'عمليات معالجة ناجحة',
      value: String(metrics.treatedCount),
      sub: 'تحييد أو إتلاف مأمون',
      icon: ShieldCheck,
      color: 'bg-primary/5',
    },
    {
      label: 'مستوى الأمان',
      value: `${metrics.safetyRate}%`,
      sub: 'مؤشر المعالجة المكتملة',
      icon: Sparkles,
      color: 'bg-secondary-container',
    },
  ];

  return (
    <div className={cn('space-y-8 max-w-7xl mx-auto pb-24 rtl font-sans', !isNested && 'px-4 md:px-6')} dir="rtl">
      {!isNested && (
        <header className="relative flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-2">
          <div className="text-start space-y-2.5 relative z-10">
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 bg-error/10 rounded-full text-error text-xs font-black">
              <Trash2 size={14} />
              إدارة النفايات الكيميائية
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-primary tracking-tight font-serif">
              النفايات الكيميائية
            </h1>
            <p className="text-on-surface/65 text-base md:text-lg font-bold">
              التعامل مع المواد <span className="text-error italic">المنتهية الصلاحية</span> وبقايا التجارب وفق بروتوكولات التحييد والأمان.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 relative z-10">
            {expiredImportCandidates.length > 0 && (
              <button
                type="button"
                onClick={handleImportExpiredChemicals}
                className="bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 px-5 py-3.5 rounded-2xl font-black text-sm flex items-center gap-2 hover:bg-amber-500/25 transition-all cursor-pointer"
              >
                <Import size={18} />
                <span>سحب المنتهي الصلاحية ({expiredImportCandidates.length})</span>
              </button>
            )}
            <PageActionsSlot
              appearance="pill"
              buttonClassName="bg-surface text-primary border border-outline/15 px-6 py-3.5 rounded-full font-black text-sm shadow-sm hover:bg-primary/5"
              className="gap-3"
            />
            <button
              type="button"
              onClick={openCreateModal}
              className="bg-error text-white px-7 py-3.5 rounded-full font-black flex items-center gap-2.5 shadow-xl shadow-error/25 hover:bg-error/90 transition-all active:scale-95 cursor-pointer"
            >
              <Plus size={20} />
              <span>تسجيل نفايات جديدة</span>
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
              'p-6 rounded-3xl border border-outline/10 transition-all group relative overflow-hidden shadow-sm',
              stat.color
            )}
          >
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-surface rounded-2xl shadow-xs text-primary">
                <stat.icon size={22} />
              </div>
              <span className="text-[11px] font-bold text-on-surface/55">{stat.sub}</span>
            </div>
            <p className="text-xs text-on-surface/60 font-black mb-1">{stat.label}</p>
            <span className="text-3xl font-black text-primary">{stat.value}</span>
          </motion.div>
        ))}
      </section>

      {/* Toolbar */}
      <section className="bg-surface p-4 md:p-5 rounded-3xl border border-outline/10 shadow-sm flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[220px] relative">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface/40" size={18} />
          <input
            type="text"
            placeholder="بحث باسم المادة، الصيغة، أو الحاوية..."
            className="w-full bg-surface-container-low border border-outline/10 rounded-2xl pr-11 pl-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <select
          aria-label="تصفية حسب الحالة"
          className="bg-surface-container-low border border-outline/10 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | WasteStatus)}
        >
          <option value="all">كل الحالات ({wasteRecords.length})</option>
          <option value="pending">بانتظار التحييد</option>
          <option value="neutralized">تم تحييدها</option>
          <option value="disposed">تم إتلافها بأمان</option>
        </select>

        <select
          aria-label="تصفية حسب الفئة الكيميائية"
          className="bg-surface-container-low border border-outline/10 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'all' | WasteCategory)}
        >
          <option value="all">كل الفئات الكيميائية</option>
          {Object.entries(WASTE_CATEGORY_META).map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.label}
            </option>
          ))}
        </select>

        {isNested && (
          <button
            type="button"
            onClick={openCreateModal}
            className="bg-error text-white px-5 py-3 rounded-2xl font-black text-sm flex items-center gap-2 hover:bg-error/90 cursor-pointer"
          >
            <Plus size={18} />
            <span>تسجيل نفايات</span>
          </button>
        )}
      </section>

      {/* Main Records + Guide Section */}
      <section className="bg-surface rounded-3xl border border-outline/10 shadow-lg overflow-hidden">
        <div className="p-6 md:p-8 border-b border-outline/10 flex flex-wrap justify-between items-center gap-4 bg-surface-container-low/30">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-7 bg-error rounded-full" />
            <div>
              <h3 className="text-xl font-black text-primary font-serif">سجل النفايات وبروتوكولات التحييد</h3>
              <p className="text-xs font-bold text-on-surface/55">
                {loading ? 'جاري التحميل...' : `عرض ${filteredRecords.length} من أصل ${wasteRecords.length} سجل`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowGuide((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/10 text-primary text-xs font-black hover:bg-primary/20 transition-colors cursor-pointer"
          >
            <BookOpen size={15} />
            <span>{showGuide ? 'إخفاء الدليل الإرشادي' : 'عرض الدليل الكامل لبروتوكولات التحييد'}</span>
          </button>
        </div>

        {showGuide && (
          <div className="p-6 bg-surface-container-low/40 border-b border-outline/10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(WASTE_CATEGORY_META).map(([key, meta]) => (
              <div key={key} className="p-4 rounded-2xl bg-surface border border-outline/10 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-black text-primary">{meta.label}</span>
                  <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-black', HAZARD_LABELS[meta.defaultHazard].badgeClass)}>
                    {HAZARD_LABELS[meta.defaultHazard].label}
                  </span>
                </div>
                <p className="text-xs font-medium text-on-surface/75 leading-relaxed">{meta.protocol}</p>
              </div>
            ))}
          </div>
        )}

        {filteredRecords.length === 0 ? (
          <div className="p-14 text-center space-y-5">
            <div className="w-20 h-20 bg-error/5 rounded-full flex items-center justify-center mx-auto text-error/30">
              <Activity size={40} />
            </div>
            <div className="space-y-1.5">
              <h4 className="text-lg font-black text-primary font-serif">لا توجد سجلات نفايات مطابقة</h4>
              <p className="text-sm text-on-surface/55 font-medium max-w-md mx-auto">
                سجّل المواد الكيميائية المنتهية الصلاحية أو مخلفات التجارب لمتابعة تحييدها والتخلص الآمن منها.
              </p>
            </div>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-error text-white text-sm font-black hover:bg-error/90 cursor-pointer"
            >
              <Plus size={18} />
              <span>إضافة أول سجل نفايات</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-surface-container-low/60 border-b border-outline/10 text-xs font-black text-primary">
                  <th className="p-4">المادة الكيميائية</th>
                  <th className="p-4">التصنيف والخطورة</th>
                  <th className="p-4">الكمية / الحاوية</th>
                  <th className="p-4">بروتوكول التحييد</th>
                  <th className="p-4">الحالة والتاريخ</th>
                  <th className="p-4 text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((item) => {
                  const categoryMeta = WASTE_CATEGORY_META[item.wasteCategory] || WASTE_CATEGORY_META.other;
                  const hazardMeta = HAZARD_LABELS[item.hazardLevel] || HAZARD_LABELS.medium;
                  const statusMeta = STATUS_LABELS[item.status] || STATUS_LABELS.pending;

                  return (
                    <tr key={item.id} className="border-b border-outline/5 hover:bg-primary/5 transition-colors">
                      <td className="p-4 align-top">
                        <div className="font-black text-primary">{item.name}</div>
                        {item.formula && (
                          <div className="text-xs font-mono text-secondary mt-0.5" dir="ltr">
                            {item.formula}
                          </div>
                        )}
                      </td>
                      <td className="p-4 align-top space-y-1.5">
                        <div className="text-xs font-bold text-on-surface/80">{categoryMeta.label}</div>
                        <span className={cn('inline-block px-2.5 py-0.5 rounded-full text-[11px] font-black', hazardMeta.badgeClass)}>
                          {hazardMeta.label}
                        </span>
                      </td>
                      <td className="p-4 align-top">
                        <div className="font-black text-sm text-primary">
                          {item.quantity} {item.unit}
                        </div>
                        <div className="text-xs text-on-surface/55 font-medium mt-0.5">
                          {item.storageContainer || '—'}
                        </div>
                      </td>
                      <td className="p-4 align-top max-w-xs">
                        <p className="text-xs font-medium text-on-surface/80 leading-relaxed line-clamp-3">
                          {item.protocol}
                        </p>
                      </td>
                      <td className="p-4 align-top space-y-1.5">
                        <span className={cn('inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black', statusMeta.badgeClass)}>
                          {item.status === 'pending' ? <AlertTriangle size={12} /> : <CheckCircle2 size={12} />}
                          {statusMeta.label}
                        </span>
                        <div className="text-[11px] text-on-surface/55 font-medium">
                          {item.dateRecorded ? formatDateForDisplay(item.dateRecorded) : '—'}
                        </div>
                      </td>
                      <td className="p-4 align-top">
                        <div className="flex flex-wrap justify-center gap-1.5">
                          {item.status === 'pending' && (
                            <button
                              type="button"
                              onClick={() => handleStatusTransition(item, 'neutralized')}
                              className="p-2 rounded-xl bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-500/20 text-xs font-bold cursor-pointer"
                              title="اعتماد التحييد"
                              aria-label={`اعتماد تحييد ${item.name}`}
                            >
                              <FileCheck2 size={16} />
                            </button>
                          )}
                          {item.status !== 'disposed' && (
                            <button
                              type="button"
                              onClick={() => handleStatusTransition(item, 'disposed')}
                              className="p-2 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 text-xs font-bold cursor-pointer"
                              title="تأكيد التخلص الآمن"
                              aria-label={`تأكيد إتلاف ${item.name}`}
                            >
                              <ShieldCheck size={16} />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="p-2 rounded-xl hover:bg-primary/10 text-primary cursor-pointer"
                            title="تعديل"
                            aria-label={`تعديل ${item.name}`}
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="p-2 rounded-xl hover:bg-error/10 text-error cursor-pointer"
                            title="حذف"
                            aria-label={`حذف ${item.name}`}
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

      {/* Add/Edit Modal */}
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
                  {editingItem ? 'تعديل سجل النفاية الكيميائية' : 'تسجيل نفايات كيميائية جديدة'}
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

              <form onSubmit={handleSave} className="p-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">اسم المادة / المخلف الكيميائي *</label>
                    <input
                      required
                      type="text"
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-primary/20"
                      value={formState.name || ''}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      placeholder="مثال: حمض الكبريتيك المخفف المستعمل"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">الصيغة الكيميائية (اختياري)</label>
                    <input
                      type="text"
                      dir="ltr"
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-mono outline-none focus:ring-2 focus:ring-primary/20"
                      value={formState.formula || ''}
                      onChange={(e) => setFormState({ ...formState, formula: e.target.value })}
                      placeholder="H2SO4"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">الكمية</label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                      value={formState.quantity ?? 0}
                      onChange={(e) => setFormState({ ...formState, quantity: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">الوحدة</label>
                    <select
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                      value={formState.unit || 'ml'}
                      onChange={(e) => setFormState({ ...formState, unit: e.target.value })}
                    >
                      <option value="ml">ml (مليلتر)</option>
                      <option value="L">L (لتر)</option>
                      <option value="g">g (غرام)</option>
                      <option value="kg">kg (كيلوغرام)</option>
                      <option value="bottle">قارورة / عبوة</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">تاريخ التسجيل</label>
                    <input
                      type="date"
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                      value={formState.dateRecorded || ''}
                      onChange={(e) => setFormState({ ...formState, dateRecorded: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">التصنيف الكيميائي</label>
                    <select
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                      value={formState.wasteCategory || 'acid'}
                      onChange={(e) => handleCategoryChange(e.target.value as WasteCategory)}
                    >
                      {Object.entries(WASTE_CATEGORY_META).map(([key, meta]) => (
                        <option key={key} value={key}>
                          {meta.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">درجة الخطورة</label>
                    <select
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                      value={formState.hazardLevel || 'high'}
                      onChange={(e) => setFormState({ ...formState, hazardLevel: e.target.value as WasteHazardLevel })}
                    >
                      {Object.entries(HAZARD_LABELS).map(([key, meta]) => (
                        <option key={key} value={key}>
                          {meta.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">حالة المعالجة</label>
                    <select
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                      value={formState.status || 'pending'}
                      onChange={(e) => setFormState({ ...formState, status: e.target.value as WasteStatus })}
                    >
                      <option value="pending">بانتظار التحييد</option>
                      <option value="neutralized">تم تحييدها</option>
                      <option value="disposed">تم إتلافها بأمان</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">حاوية التخزين / الموقع</label>
                    <input
                      type="text"
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                      value={formState.storageContainer || ''}
                      onChange={(e) => setFormState({ ...formState, storageContainer: e.target.value })}
                      placeholder="مثال: خزانة النفايات الحمضية رقم 1"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">القائم بالمعالجة / التحقق</label>
                    <input
                      type="text"
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                      value={formState.treatedBy || ''}
                      onChange={(e) => setFormState({ ...formState, treatedBy: e.target.value })}
                      placeholder="اسم مخبري المادة أو الملاحظ"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black text-primary">بروتوكول التحييد والمعالجة المعتمد</label>
                  <textarea
                    rows={3}
                    className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-medium outline-none"
                    value={formState.protocol || ''}
                    onChange={(e) => setFormState({ ...formState, protocol: e.target.value })}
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
                    className="px-7 py-3 rounded-2xl bg-error text-white font-black text-sm hover:bg-error/90 disabled:opacity-50 cursor-pointer"
                  >
                    {isSaving ? 'جاري الحفظ...' : editingItem ? 'حفظ التعديلات' : 'تسجيل السجل'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
