import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FlaskConical,
  Loader2,
  PackageCheck,
  ShieldAlert,
  Wrench,
  X,
  AlertTriangle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { addDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { auth, getUserCollection } from '../firebase';
import { useFirestoreCollection } from '../hooks/useFirestoreCollection';
import { updateChemical } from '../lib/api/chemicals';
import { GlasswareItem, createGlassware, updateGlassware } from '../lib/api/glassware';
import { evaluateActivityReadiness } from '../utils/labReadiness';
import { LogAction, LogModule, logActivity } from '../services/loggingService';
import { useFeedback } from '../context/FeedbackContext';
import { cn } from '../lib/utils';
import type { ReportRow } from '../types/reports';

interface ApprovedRequestDoc {
  id: string;
  orderNum?: string;
  teacherName?: string;
  teacherSubject?: string;
  activityTitle?: string;
  activityType?: string;
  className?: string;
  groupName?: string;
  executionDate?: string;
  timing?: string;
  lab?: string;
  status?: 'pending' | 'approved' | 'rejected' | 'completed';
  censorNotes?: string;
  specialInstructions?: string;
  stockDeducted?: boolean;
  completedReportDate?: string;
  equipItems?: Array<{ name: string; quantity: number | string; notes?: string }>;
  chemItems?: Array<{ name: string; quantity: string; formula?: string; notes?: string }>;
}

interface ChemicalCatalogDoc {
  id: string;
  name?: string;
  nameAr?: string;
  nameEn?: string;
  formula?: string;
  quantity?: number;
  unit?: string;
  expiryDate?: string;
  hazardClass?: string;
}

interface EquipmentCatalogDoc {
  id: string;
  name: string;
  availableQuantity?: number;
  totalQuantity?: number;
  status?: string;
}

interface ApprovedRequestsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  schoolId: string;
  reportDate: string;
  onImportRow: (row: Omit<ReportRow, 'id'>) => void;
  onAppendLabNote?: (note: string) => void;
}

export default function ApprovedRequestsDrawer({
  isOpen,
  onClose,
  schoolId,
  reportDate,
  onImportRow,
  onAppendLabNote,
}: ApprovedRequestsDrawerProps) {
  const { notify } = useFeedback();
  const effectiveSchoolId =
    schoolId && schoolId !== 'school_001' ? schoolId : auth.currentUser?.uid || schoolId;

  const { data: requests, loading: reqLoading } =
    useFirestoreCollection<ApprovedRequestDoc>('activity_requests');
  const { data: chemicals } = useFirestoreCollection<ChemicalCatalogDoc>('chemicals');
  const { data: equipment } = useFirestoreCollection<EquipmentCatalogDoc>('equipment');
  const { data: glassware } = useFirestoreCollection<GlasswareItem>('glassware_inventory');

  const [statusFilter, setStatusFilter] = useState<'approved' | 'pending' | 'completed' | 'all'>(
    'approved'
  );
  const [deductOnImport, setDeductOnImport] = useState(true);
  const [importingId, setImportingId] = useState<string | null>(null);

  // Breakage quick-logger state
  const [breakageTargetReq, setBreakageTargetReq] = useState<ApprovedRequestDoc | null>(null);
  const [breakageGlassId, setBreakageGlassId] = useState('');
  const [breakageCustomName, setBreakageCustomName] = useState('');
  const [breakageQty, setBreakageQty] = useState(1);
  const [breakageNotes, setBreakageNotes] = useState('');
  const [isLoggingBreakage, setIsLoggingBreakage] = useState(false);

  const enrichedRequests = useMemo(() => {
    return requests
      .map((req) => {
        const equip = (req.equipItems || []).map((item) => ({
          name: item.name || '',
          quantity: Number(item.quantity) || 1,
        }));
        const chem = (req.chemItems || []).map((item) => ({
          name: item.name || '',
          quantity: String(item.quantity || ''),
          formula: item.formula || '',
        }));
        const readiness = evaluateActivityReadiness(equip, chem, equipment, chemicals);
        const matchesDate = Boolean(req.executionDate && req.executionDate === reportDate);
        return { req, readiness, matchesDate };
      })
      .sort((a, b) => {
        if (a.matchesDate !== b.matchesDate) return a.matchesDate ? -1 : 1;
        return String(b.req.executionDate || '').localeCompare(String(a.req.executionDate || ''));
      });
  }, [requests, equipment, chemicals, reportDate]);

  const counts = useMemo(
    () => ({
      approved: enrichedRequests.filter((x) => x.req.status === 'approved').length,
      pending: enrichedRequests.filter((x) => !x.req.status || x.req.status === 'pending').length,
      completed: enrichedRequests.filter((x) => x.req.status === 'completed').length,
      all: enrichedRequests.length,
    }),
    [enrichedRequests]
  );

  const visibleRequests = useMemo(() => {
    return enrichedRequests.filter(({ req }) => {
      if (statusFilter === 'all') return true;
      if (statusFilter === 'pending') return !req.status || req.status === 'pending';
      return req.status === statusFilter;
    });
  }, [enrichedRequests, statusFilter]);

  const handleImportRequest = async (item: (typeof enrichedRequests)[number]) => {
    const { req, readiness } = item;
    setImportingId(req.id);
    try {
      const equipParts = (req.equipItems || [])
        .map((e) => `${e.name}${e.quantity ? ` (${e.quantity})` : ''}`)
        .filter((s) => s.trim() !== '');
      const chemParts = (req.chemItems || [])
        .map((c) => `${c.name}${c.quantity ? ` (${c.quantity})` : ''}`)
        .filter((s) => s.trim() !== '');
      const combinedEquipment = [...equipParts, ...chemParts].join(' + ') || 'وسائل مخبرية محضرة';

      const noteSegments = [
        req.orderNum ? `طلب رقم ${req.orderNum}` : '',
        req.censorNotes ? `تأشيرة الناظر: ${req.censorNotes}` : '',
        req.specialInstructions || '',
      ].filter(Boolean);

      onImportRow({
        teacher: req.teacherName || 'أستاذ غير محدد',
        teacherSubject: req.teacherSubject || 'العلوم الفيزيائية',
        time: req.timing || '08:00 - 09:00',
        class: [req.className, req.groupName].filter(Boolean).join(' ') || 'قسم غير محدد',
        activityType: req.activityType || 'عملي',
        activityTitle: req.activityTitle || 'حصة تطبيقية مخبرية',
        equipment: combinedEquipment,
        notes: noteSegments.join(' | '),
      });

      let didDeduct = false;
      if (deductOnImport && !req.stockDeducted && readiness.stockDeductions.length > 0) {
        await Promise.all(
          readiness.stockDeductions.map((d) =>
            updateChemical(d.chemicalId, { quantity: d.nextQty })
          )
        );
        didDeduct = true;
        if (effectiveSchoolId) {
          await logActivity(
            effectiveSchoolId,
            LogAction.UPDATE,
            LogModule.CHEMICALS,
            `صرف آلي من التقرير اليومي (${reportDate}) لنشاط "${req.activityTitle}": ${readiness.stockDeductions
              .map((d) => `${d.name} (${d.currentQty} ← ${d.nextQty} ${d.unit})`)
              .join('، ')}`
          );
        }
      }

      if (auth.currentUser && effectiveSchoolId) {
        await updateDoc(doc(getUserCollection(effectiveSchoolId, 'activity_requests'), req.id), {
          status: 'completed',
          completedAt: new Date().toISOString(),
          completedReportDate: reportDate,
          stockDeducted: Boolean(req.stockDeducted || didDeduct),
        });
        await logActivity(
          effectiveSchoolId,
          LogAction.UPDATE,
          LogModule.REPORTS,
          `اعتماد وإدراج طلب الحصة "${req.activityTitle}" في التقرير اليومي (${reportDate}).`,
          req.id
        );
      }

      notify(
        didDeduct
          ? `تم إدراج الحصة في التقرير اليومي وصرف ${readiness.stockDeductions.length} كاشف من المخزون.`
          : 'تم إدراج الحصة المعتمدة في التقرير اليومي بنجاح.',
        'success'
      );
    } catch (error) {
      console.error('[ApprovedRequestsDrawer] Failed importing request:', error);
      notify('تم إدراج الحصة، لكن تعذر تحديث حالة الطلب أو المخزون في السحابة.', 'warning');
    } finally {
      setImportingId(null);
    }
  };

  const handleLogBreakage = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedGlass = glassware.find((g) => g.id === breakageGlassId);
    const itemName = (selectedGlass?.nameAr || breakageCustomName).trim();
    if (!itemName) {
      notify('يرجى اختيار الزجاجية من المخزون أو كتابة اسم الأداة المتلفة.', 'warning');
      return;
    }

    setIsLoggingBreakage(true);
    try {
      const qty = Math.max(1, Number(breakageQty) || 1);
      if (selectedGlass) {
        const remaining = Math.max(0, Number(selectedGlass.quantity || 0) - qty);
        await updateGlassware(selectedGlass.id, { quantity: remaining });
        await createGlassware({
          nameAr: selectedGlass.nameAr,
          designationFr: selectedGlass.designationFr || '',
          type: selectedGlass.type || 'زجاجيات',
          unit: selectedGlass.unit || 'قطعة',
          quantity: qty,
          status: 'مكسورة',
          location: selectedGlass.location || 'سجل الكسر',
          notes: [
            breakageTargetReq?.activityTitle ? `أثناء حصة: ${breakageTargetReq.activityTitle}` : '',
            breakageTargetReq?.teacherName ? `الأستاذ: ${breakageTargetReq.teacherName}` : '',
            breakageNotes.trim(),
          ]
            .filter(Boolean)
            .join(' — '),
        });
      }

      if (auth.currentUser && effectiveSchoolId) {
        await addDoc(getUserCollection(effectiveSchoolId, 'safety_incidents'), {
          title: `كسر زجاجيات: ${itemName} (${qty})`,
          type: 'كسر زجاجيات',
          severity: 'منخفضة',
          date: reportDate,
          location: breakageTargetReq?.lab || 'المخبر',
          involvedPersons: breakageTargetReq?.teacherName || '',
          description:
            breakageNotes.trim() ||
            `تسجيل كسر أثناء الحصة التطبيقية (${breakageTargetReq?.activityTitle || reportDate})`,
          preventiveMeasures: 'تحديث مخزن الزجاجيات وسجل الإتلاف',
          createdAt: serverTimestamp(),
        });

        await logActivity(
          effectiveSchoolId,
          LogAction.CREATE,
          LogModule.SAFETY,
          `تسجيل كسر زجاجي (${itemName} × ${qty}) من مسار التقرير اليومي.`
        );
      }

      onAppendLabNote?.(
        `كسر زجاجيات مسجل (${itemName} × ${qty})${
          breakageNotes.trim() ? `: ${breakageNotes.trim()}` : ''
        }`
      );
      notify(`تم تسجيل كسر "${itemName}" وتحديث مخزن الزجاجيات وسجل الإتلاف.`, 'success');
      setBreakageTargetReq(null);
      setBreakageGlassId('');
      setBreakageCustomName('');
      setBreakageQty(1);
      setBreakageNotes('');
    } catch (error) {
      console.error('[ApprovedRequestsDrawer] Failed logging breakage:', error);
      notify('تعذر تسجيل كسر الزجاجيات، تحقق من الصلاحيات والاتصال.', 'error');
    } finally {
      setIsLoggingBreakage(false);
    }
  };

  const healthyGlassware = useMemo(
    () => glassware.filter((g) => g.status === 'جيدة' && Number(g.quantity || 0) > 0),
    [glassware]
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="approved-requests-drawer-title"
          className="fixed inset-0 z-[125] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs no-print"
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="bg-surface rounded-2xl border border-outline/15 shadow-2xl w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden"
          >
            {/* Modal Header */}
            <div className="p-5 border-b border-outline/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface-container-lowest">
              <div>
                <h2
                  id="approved-requests-drawer-title"
                  className="text-lg font-black text-primary flex items-center gap-2"
                >
                  <ClipboardCheck size={20} className="text-emerald-600" />
                  <span>الطلبات المعتمدة وجاهزية التحضير المخبري</span>
                </h2>
                <p className="text-xs text-on-surface/65 mt-0.5">
                  استيراد مباشر لطلبات الأساتذة المؤشرة من الناظر إلى التقرير اليومي ({reportDate}) مع صرف الكواشف تلقائياً.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق النافذة"
                className="w-9 h-9 rounded-xl bg-surface-container-low hover:bg-error/10 text-on-surface/70 hover:text-error flex items-center justify-center self-end sm:self-auto cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Filters & Auto-Deduct Option */}
            <div className="px-5 py-3 border-b border-outline/10 bg-surface-container-low/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'approved', label: `معتمد للتحضير (${counts.approved})` },
                    { id: 'pending', label: `قيد الانتظار (${counts.pending})` },
                    { id: 'completed', label: `مدرج بالتقرير (${counts.completed})` },
                    { id: 'all', label: `الكل (${counts.all})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={cn(
                      'px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer',
                      statusFilter === tab.id
                        ? 'bg-primary text-on-primary shadow-xs'
                        : 'bg-surface border border-outline/10 text-on-surface/75 hover:text-primary'
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <label className="flex items-center gap-2 text-xs font-bold text-primary cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={deductOnImport}
                  onChange={(e) => setDeductOnImport(e.target.checked)}
                  className="w-4 h-4 accent-primary rounded cursor-pointer"
                />
                <span>صرف الكواشف تلقائياً من المخزون عند الإدراج</span>
              </label>
            </div>

            {/* Breakage Inline Logger */}
            {breakageTargetReq && (
              <form
                onSubmit={handleLogBreakage}
                className="mx-5 mt-4 p-4 rounded-xl bg-error/5 border border-error/20 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-error flex items-center gap-1.5">
                    <AlertTriangle size={15} />
                    <span>
                      تسجيل كسر أو إتلاف زجاجيات أثناء حصة «{breakageTargetReq.activityTitle}»
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setBreakageTargetReq(null)}
                    className="text-xs font-bold text-on-surface/60 hover:text-error cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                  <select
                    value={breakageGlassId}
                    onChange={(e) => setBreakageGlassId(e.target.value)}
                    className="sm:col-span-2 px-3 py-2 rounded-xl bg-surface border border-outline/15 text-xs font-bold"
                  >
                    <option value="">-- اختر زجاجية من المخزون (اختياري) --</option>
                    {healthyGlassware.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.nameAr} (المتوفر: {g.quantity} {g.unit})
                      </option>
                    ))}
                  </select>

                  {!breakageGlassId && (
                    <input
                      type="text"
                      value={breakageCustomName}
                      onChange={(e) => setBreakageCustomName(e.target.value)}
                      placeholder="أو اكتب اسم الأداة التالفة..."
                      className="sm:col-span-1 px-3 py-2 rounded-xl bg-surface border border-outline/15 text-xs"
                    />
                  )}

                  <input
                    type="number"
                    min={1}
                    value={breakageQty}
                    onChange={(e) => setBreakageQty(Math.max(1, Number(e.target.value) || 1))}
                    aria-label="الكمية المتلفة"
                    className="px-3 py-2 rounded-xl bg-surface border border-outline/15 text-xs font-mono text-center font-bold"
                  />

                  <input
                    type="text"
                    value={breakageNotes}
                    onChange={(e) => setBreakageNotes(e.target.value)}
                    placeholder="سبب الكسر أو ملاحظات..."
                    className={cn(
                      'px-3 py-2 rounded-xl bg-surface border border-outline/15 text-xs',
                      breakageGlassId ? 'sm:col-span-4' : 'sm:col-span-3'
                    )}
                  />

                  <button
                    type="submit"
                    disabled={isLoggingBreakage}
                    className="px-4 py-2 rounded-xl bg-error text-white text-xs font-bold hover:bg-error/90 disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer sm:col-span-1"
                  >
                    {isLoggingBreakage ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Wrench size={14} />
                    )}
                    <span>حفظ الكسر</span>
                  </button>
                </div>
              </form>
            )}

            {/* List */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {reqLoading ? (
                <div className="py-12 flex flex-col items-center gap-2 text-xs text-on-surface/60">
                  <Loader2 size={24} className="animate-spin text-primary" />
                  <span>جاري تحميل طلبات الأساتذة...</span>
                </div>
              ) : visibleRequests.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <Clock size={32} className="mx-auto text-on-surface/30" />
                  <p className="text-sm font-bold text-primary">
                    لا توجد طلبات في هذا التصنيف حالياً
                  </p>
                  <p className="text-xs text-on-surface/60">
                    بمجرد مصادقة الناظر على طلبات الأساتذة ستظهر هنا للاستيراد الفوري.
                  </p>
                </div>
              ) : (
                visibleRequests.map((entry) => {
                  const { req, readiness, matchesDate } = entry;
                  const isCompleted = req.status === 'completed';
                  const isApproved = req.status === 'approved';
                  return (
                    <div
                      key={req.id}
                      className={cn(
                        'p-4 rounded-2xl border bg-surface-container-lowest space-y-3 transition-colors',
                        matchesDate
                          ? 'border-emerald-500/40 bg-emerald-500/[0.03]'
                          : 'border-outline/15'
                      )}
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm font-black text-primary">
                              {req.activityTitle || 'نشاط مخبري'}
                            </h3>
                            {matchesDate && (
                              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                                مجدولة ليوم التقرير
                              </span>
                            )}
                            <span
                              className={cn(
                                'text-[10px] font-black px-2 py-0.5 rounded-full border',
                                isCompleted
                                  ? 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30'
                                  : isApproved
                                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                                    : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30'
                              )}
                            >
                              {isCompleted ? 'مدرجة بالتقرير' : isApproved ? 'معتمدة' : 'بانتظار الناظر'}
                            </span>
                            <span
                              className={cn(
                                'text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1',
                                readiness.status === 'ready'
                                  ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                  : readiness.status === 'warning'
                                    ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                                    : 'bg-error/10 text-error'
                              )}
                            >
                              {readiness.status === 'blocked' ? (
                                <ShieldAlert size={11} />
                              ) : (
                                <PackageCheck size={11} />
                              )}
                              <span>جاهزية المخزون {readiness.readinessPercent}%</span>
                            </span>
                          </div>

                          <p className="text-xs text-on-surface/70 flex items-center gap-2 flex-wrap">
                            <span>الأستاذ: <strong>{req.teacherName || 'غير محدد'}</strong></span>
                            <span>•</span>
                            <span>القسم: <strong>{req.className || '—'}</strong></span>
                            <span>•</span>
                            <span className="font-mono" dir="ltr">
                              {req.executionDate || '—'} | {req.timing || '—'}
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 flex-wrap">
                          <button
                            type="button"
                            onClick={() => setBreakageTargetReq(req)}
                            className="px-3 py-2 rounded-xl border border-error/25 text-error hover:bg-error/10 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            <AlertTriangle size={13} />
                            <span>تسجيل كسر</span>
                          </button>

                          <button
                            type="button"
                            disabled={importingId === req.id}
                            onClick={() => void handleImportRequest(entry)}
                            className="px-4 py-2 rounded-xl bg-primary text-on-primary hover:bg-primary/90 disabled:opacity-50 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                          >
                            {importingId === req.id ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <CheckCircle2 size={14} />
                            )}
                            <span>{isCompleted ? 'إعادة إدراج بالتقرير' : 'استيراد للتقرير'}</span>
                          </button>
                        </div>
                      </div>

                      {/* Readiness / Chemical deduction preview */}
                      {(readiness.stockDeductions.length > 0 || readiness.shortages.length > 0) && (
                        <div className="pt-2 border-t border-outline/10 flex flex-wrap gap-2 text-[11px]">
                          {readiness.stockDeductions.map((d) => (
                            <span
                              key={d.chemicalId}
                              className="px-2.5 py-1 rounded-lg bg-surface-container-low text-primary font-medium flex items-center gap-1"
                            >
                              <FlaskConical size={11} className="text-emerald-600" />
                              <span>
                                {d.name}: {d.currentQty} ← {d.nextQty} {d.unit}
                              </span>
                            </span>
                          ))}
                          {readiness.shortages.map((s, idx) => (
                            <span
                              key={`${s.name}-${idx}`}
                              className="px-2.5 py-1 rounded-lg bg-error/10 text-error font-medium"
                            >
                              عجز: {s.name} ({s.reason})
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
