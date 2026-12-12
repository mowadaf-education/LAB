import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import * as XLSX from 'xlsx';
import {
  History,
  ShieldAlert,
  User,
  ArrowDownRight,
  ArrowUpRight,
  Search,
  Download,
  RefreshCw,
  ClipboardCheck,
  Trash2,
  FlaskConical,
  Loader2,
} from 'lucide-react';
import { getDocs, limit, orderBy, query } from 'firebase/firestore';
import { auth, authPersistenceReady, getUserCollection, handleFirestoreError, OperationType } from '../firebase';
import { attachAuthStateObserver } from '../utils/authPersistence';
import { useSchool } from '../context/SchoolContext';
import { useFirestoreCollection } from '../hooks/useFirestoreCollection';
import { LabUsageLog } from '../lib/api/labUsageLogs';
import { LogAction, LogModule, logActivity } from '../services/loggingService';
import { useRegisterPageAi } from '../context/PageAiContext';
import { normalizeArabicSortText } from '../utils/glasswareSortUtils';
import { cn } from '../lib/utils';

interface FirestoreLogDoc {
  id: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  action?: string;
  module?: string;
  details?: string;
  targetId?: string;
  timestamp?: unknown;
}

interface UnifiedAuditEntry {
  id: string;
  source: 'system' | 'usage';
  action: string;
  module: string;
  item: string;
  user: string;
  timestampMs: number;
  timestampLabel: string;
  kind: 'add' | 'update' | 'delete' | 'usage' | 'alert';
}

function parseTimestampMs(raw: unknown): number {
  if (!raw) return 0;
  if (
    typeof raw === 'object' &&
    raw !== null &&
    'toDate' in raw &&
    typeof (raw as { toDate?: () => Date }).toDate === 'function'
  ) {
    const dt = (raw as { toDate: () => Date }).toDate();
    return Number.isNaN(dt.getTime()) ? 0 : dt.getTime();
  }
  const dt = new Date(String(raw));
  return Number.isNaN(dt.getTime()) ? 0 : dt.getTime();
}

function formatTimestampAr(ms: number): string {
  if (!ms) return 'تاريخ غير محدد';
  return new Date(ms).toLocaleString('ar-DZ', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function classifyKind(action: string, module: string): UnifiedAuditEntry['kind'] {
  if (action.includes('حذف')) return 'delete';
  if (module.includes('السلامة') || action.includes('عطل') || action.includes('حادث')) return 'alert';
  if (action.includes('إنشاء') || action.includes('إضافة') || action.includes('استيراد')) return 'add';
  return 'update';
}

export default function InventoryAuditTrail() {
  const { schoolId } = useSchool();
  const [authUid, setAuthUid] = useState<string | null>(() => auth.currentUser?.uid || null);
  const effectiveSchoolId = schoolId && schoolId !== 'school_001' ? schoolId : authUid || schoolId;

  const [systemLogs, setSystemLogs] = useState<FirestoreLogDoc[]>([]);
  const [logsLoading, setLogsLoading] = useState<boolean>(true);
  const [logsError, setLogsError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'system' | 'usage' | 'critical'>('all');
  const [auditNote, setAuditNote] = useState('');
  const [isSavingNote, setIsSavingNote] = useState(false);

  const { data: usageLogs, loading: usageLoading } = useFirestoreCollection<LabUsageLog>('lab_usage_logs');

  useEffect(() => {
    return attachAuthStateObserver(
      auth,
      (u) => setAuthUid(u?.uid || null),
      { persistenceReady: authPersistenceReady }
    );
  }, []);

  const loadSystemLogs = useCallback(async () => {
    if (!authUid || !effectiveSchoolId) {
      setLogsLoading(false);
      return;
    }
    setLogsLoading(true);
    setLogsError(null);
    const colPath = `schools/${effectiveSchoolId}/logs`;
    try {
      const q = query(
        getUserCollection(effectiveSchoolId, 'logs'),
        orderBy('timestamp', 'desc'),
        limit(150)
      );
      const snap = await getDocs(q);
      setSystemLogs(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FirestoreLogDoc, 'id'>) })));
    } catch (err) {
      setLogsError('تعذر تحميل بعض سجلات التدقيق السحابية.');
      try {
        handleFirestoreError(err, OperationType.LIST, colPath);
      } catch {
        // Already surfaced cleanly via logsError state
      }
    } finally {
      setLogsLoading(false);
    }
  }, [authUid, effectiveSchoolId]);

  useEffect(() => {
    void loadSystemLogs();
  }, [loadSystemLogs]);

  const combinedEntries = useMemo<UnifiedAuditEntry[]>(() => {
    const sysEntries: UnifiedAuditEntry[] = systemLogs.map((log) => {
      const ms = parseTimestampMs(log.timestamp);
      const action = log.action || 'تحديث';
      const module = log.module || 'المخزون';
      return {
        id: `sys-${log.id}`,
        source: 'system',
        action: `${action} · ${module}`,
        module,
        item: log.details || 'عملية إدارية على سجل المخبر',
        user: log.userName || log.userEmail || 'مسير المخبر',
        timestampMs: ms,
        timestampLabel: formatTimestampAr(ms),
        kind: classifyKind(action, module),
      };
    });

    const usageEntries: UnifiedAuditEntry[] = usageLogs.map((u) => {
      const ms = parseTimestampMs(u.updatedAt || u.createdAt || u.date);
      const consumedSummary = Array.isArray(u.consumedItems) && u.consumedItems.length > 0
        ? u.consumedItems.map((c) => `${c.name} (${c.quantity} ${c.unit})`).join('، ')
        : u.experimentTitle || 'استخدام مخبري';
      return {
        id: `use-${u.id}`,
        source: 'usage',
        action: 'استهلاك واستعمال مخبري',
        module: u.subject || 'التجارب التطبيقية',
        item: `${u.experimentTitle || 'تجربة'}: ${consumedSummary}`,
        user: u.teacherName || 'أستاذ المادة',
        timestampMs: ms,
        timestampLabel: u.date ? `${u.date}${u.time ? ` · ${u.time}` : ''}` : formatTimestampAr(ms),
        kind: 'usage',
      };
    });

    return [...sysEntries, ...usageEntries].sort((a, b) => b.timestampMs - a.timestampMs);
  }, [systemLogs, usageLogs]);

  const filteredEntries = useMemo(() => {
    const q = normalizeArabicSortText(searchQuery);
    return combinedEntries.filter((entry) => {
      if (activeFilter === 'system' && entry.source !== 'system') return false;
      if (activeFilter === 'usage' && entry.source !== 'usage') return false;
      if (activeFilter === 'critical' && entry.kind !== 'delete' && entry.kind !== 'alert') return false;
      if (!q) return true;
      return (
        normalizeArabicSortText(entry.action).includes(q) ||
        normalizeArabicSortText(entry.item).includes(q) ||
        normalizeArabicSortText(entry.user).includes(q) ||
        normalizeArabicSortText(entry.module).includes(q)
      );
    });
  }, [combinedEntries, activeFilter, searchQuery]);

  useRegisterPageAi({
    pageId: 'inventory-audit-trail',
    titleAr: 'سجل حركات وتدقيق المخزون',
    snapshotSummary: useMemo(
      () => ({
        totalEntries: combinedEntries.length,
        systemLogsCount: systemLogs.length,
        usageLogsCount: usageLogs.length,
        recentSample: combinedEntries.slice(0, 8).map((e) => ({
          action: e.action,
          item: e.item,
          user: e.user,
          time: e.timestampLabel,
        })),
      }),
      [combinedEntries, systemLogs.length, usageLogs.length]
    ),
  });

  const handleExportExcel = () => {
    const rows = filteredEntries.map((entry) => ({
      العملية: entry.action,
      القسم: entry.module,
      التفاصيل: entry.item,
      المستخدم: entry.user,
      التوقيت: entry.timestampLabel,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'AuditTrail');
    XLSX.writeFile(wb, `سجل-تدقيق-المخزون-${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleRecordAuditCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    const note = auditNote.trim();
    if (!note || !effectiveSchoolId) return;
    setIsSavingNote(true);
    try {
      await logActivity(effectiveSchoolId, LogAction.UPDATE, LogModule.EQUIPMENT, `معاينة وتدقيق ميداني: ${note}`);
      setAuditNote('');
      await loadSystemLogs();
    } finally {
      setIsSavingNote(false);
    }
  };

  const isLoading = logsLoading || usageLoading;

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 pb-16 rtl font-sans" dir="rtl">
      <Helmet>
        <title>سجل حركات وتدقيق المخزون</title>
      </Helmet>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-primary">سجل حركات وتدقيق المخزون</h1>
          <p className="text-sm text-on-surface/70 mt-1">
            سجل زمني موحد لجميع عمليات الجرد، التعديلات الإدارية، واستهلاك المواد في التجارب المخبرية.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void loadSystemLogs()}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-outline/15 bg-surface-container-lowest hover:border-primary/40 text-xs font-bold text-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw size={14} className={cn(isLoading && 'animate-spin')} />
            <span>تحديث</span>
          </button>
          <button
            type="button"
            onClick={handleExportExcel}
            disabled={filteredEntries.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-on-primary hover:bg-primary/90 disabled:opacity-50 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download size={14} />
            <span>تصدير السجل Excel</span>
          </button>
        </div>
      </div>

      {/* Quick Audit Verification Entry */}
      <form
        onSubmit={handleRecordAuditCheck}
        className="bg-surface-container-lowest rounded-2xl border border-outline/10 p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-xs"
      >
        <div className="flex items-center gap-2 text-xs font-bold text-primary shrink-0">
          <ClipboardCheck size={16} />
          <span>تقييد ملاحظة تدقيق جرد:</span>
        </div>
        <input
          type="text"
          value={auditNote}
          onChange={(e) => setAuditNote(e.target.value)}
          placeholder="مثال: تمت مطابقة جرد خزانة الحموض والتأكد من سلامة الأختام..."
          className="flex-1 px-3.5 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
        <button
          type="submit"
          disabled={isSavingNote || !auditNote.trim()}
          className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
        >
          {isSavingNote ? 'جاري التقييد...' : 'توثيق في السجل'}
        </button>
      </form>

      {logsError && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs font-bold text-amber-800 dark:text-amber-300">
          {logsError}
        </div>
      )}

      <div className="bg-surface-container-lowest rounded-2xl border border-outline/10 overflow-hidden shadow-sm">
        <div className="p-4 border-b border-outline/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History size={18} className="text-primary" />
            <h2 className="text-sm font-bold text-primary">
              العمليات المسجلة (<span className="font-mono tabular-nums">{filteredEntries.length}</span>)
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface/50" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="بحث بالمادة أو المستخدم..."
                className="w-full pr-9 pl-3 py-1.5 rounded-xl bg-surface-container-low border border-outline/15 text-xs focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-container-low border border-outline/10 overflow-x-auto">
              {(
                [
                  { id: 'all', label: 'الكل' },
                  { id: 'system', label: 'حركات الإدارة والجرد' },
                  { id: 'usage', label: 'استهلاك التجارب' },
                  { id: 'critical', label: 'الحذف والتنبيهات' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={cn(
                    'px-2.5 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer',
                    activeFilter === tab.id
                      ? 'bg-surface-container-lowest text-primary shadow-xs'
                      : 'text-on-surface/70 hover:text-primary'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="p-12 flex flex-col items-center justify-center gap-2 text-xs text-on-surface/60">
            <Loader2 size={24} className="animate-spin text-primary" />
            <span>جاري تحميل سجل التدقيق...</span>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="p-10 text-center space-y-1">
            <History size={28} className="mx-auto text-on-surface/30 mb-2" />
            <p className="text-sm font-bold text-primary">لا توجد حركات مسجلة مطابقة للبحث</p>
            <p className="text-xs text-on-surface/60">
              يتم توثيق كل تعديلات المخزون واستهلاك المواد هنا تلقائياً عند تنفيذها.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-outline/5">
            {filteredEntries.map((log) => (
              <div
                key={log.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-surface-container-low/50 transition-colors"
              >
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <div
                    className={cn(
                      'w-9 h-9 rounded-lg flex items-center justify-center shrink-0',
                      log.kind === 'add' && 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
                      log.kind === 'update' && 'bg-primary/10 text-primary',
                      log.kind === 'usage' && 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300',
                      log.kind === 'delete' && 'bg-error/10 text-error',
                      log.kind === 'alert' && 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                    )}
                  >
                    {log.kind === 'add' ? (
                      <ArrowDownRight size={16} />
                    ) : log.kind === 'delete' ? (
                      <Trash2 size={16} />
                    ) : log.kind === 'usage' ? (
                      <FlaskConical size={16} />
                    ) : log.kind === 'alert' ? (
                      <ShieldAlert size={16} />
                    ) : (
                      <ArrowUpRight size={16} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-primary">{log.action}</p>
                    <p className="text-xs text-on-surface/75 break-words">{log.item}</p>
                  </div>
                </div>
                <div className="text-start sm:text-end shrink-0">
                  <div className="inline-flex items-center gap-1 text-xs font-medium text-on-surface/80">
                    <User size={12} />
                    <span>{log.user}</span>
                  </div>
                  <p className="text-[11px] text-on-surface/55 mt-0.5 font-mono tabular-nums">
                    {log.timestampLabel}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
