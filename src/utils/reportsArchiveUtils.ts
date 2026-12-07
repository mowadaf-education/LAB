import { ReportRow, SavedReport } from '../types/reports';
import {
  formatSchoolWithCommune,
  getNextWorkingDay,
  resolveActiveLabRank,
} from '../lib/utils';

export type PeriodicReportType = 'monthly' | 'quarterly' | 'annual' | 'inventory';

export interface PeriodicReportStats {
  chemicals?: number;
  equipment?: number;
  teachers?: number;
  incidents?: number;
  experiments?: number;
  dailyReports?: number;
  sessionsCount?: number;
  functionalEquip?: number;
  brokenEquip?: number;
  lowStock?: number;
}

export interface SubjectBreakdown {
  physics: number;
  chemistry: number;
  biology: number;
  other: number;
  total: number;
}

export interface PeriodicReportRecord {
  id: string;
  title?: string;
  periodType?: PeriodicReportType;
  month?: number;
  term?: number;
  year?: number;
  stats?: PeriodicReportStats;
  subjectBreakdown?: Partial<SubjectBreakdown>;
  notes?: string;
  generatedBy?: string;
  generatedAt?: unknown;
  createdAt?: unknown;
  dateStr?: string;
}

export interface RecentDailyReportCard {
  id: string;
  date: string;
  dayName: string;
  reportNumber: string;
  sessionsCount: number;
  classSummary: string;
  teacherSummary: string;
  observationSummary: string;
  isSigned: boolean;
  noActivities: boolean;
}

export interface DailyReportSummary {
  totalCount: number;
  thisMonthCount: number;
  signedCount: number;
  noActivitiesCount: number;
  totalSessions: number;
  recent: RecentDailyReportCard[];
}

export interface PeriodicReportSummary {
  totalCount: number;
  monthlyCount: number;
  quarterlyCount: number;
  annualCount: number;
  inventoryCount: number;
  latestTitle: string;
  latestDateStr: string;
}

const ARABIC_MONTHS = [
  'جانفي',
  'فيفري',
  'مارس',
  'أفريل',
  'ماي',
  'جوان',
  'جويلية',
  'أوت',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

export function extractTimestampSeconds(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'number') return val > 1e12 ? Math.floor(val / 1000) : val;
  if (val instanceof Date) return Math.floor(val.getTime() / 1000);
  if (typeof val === 'string') {
    const parsed = Date.parse(val);
    return Number.isNaN(parsed) ? 0 : Math.floor(parsed / 1000);
  }
  if (typeof val === 'object') {
    const obj = val as { seconds?: number; toDate?: () => Date };
    if (typeof obj.seconds === 'number') return obj.seconds;
    if (typeof obj.toDate === 'function') {
      const d = obj.toDate();
      if (d instanceof Date && !Number.isNaN(d.getTime())) {
        return Math.floor(d.getTime() / 1000);
      }
    }
  }
  return 0;
}

export function formatReportDateLabel(val: unknown): string {
  if (!val) return 'غير محدد';
  const secs = extractTimestampSeconds(val);
  if (secs > 0) {
    return new Date(secs * 1000).toLocaleDateString('ar-DZ', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }
  return 'غير محدد';
}

export function inferPeriodicType(report: {
  periodType?: string;
  title?: string;
  month?: number;
  term?: number;
}): PeriodicReportType {
  if (
    report.periodType === 'monthly' ||
    report.periodType === 'quarterly' ||
    report.periodType === 'annual' ||
    report.periodType === 'inventory'
  ) {
    return report.periodType;
  }
  const title = (report.title || '').toLowerCase();
  if (title.includes('فصل') || report.term) return 'quarterly';
  if (title.includes('سنوي') || (!report.month && title.includes('حصيلة'))) return 'annual';
  if (title.includes('جرد') || title.includes('إمداد')) return 'inventory';
  return 'monthly';
}

export function getPeriodicTypeLabel(type?: PeriodicReportType | string): string {
  switch (type) {
    case 'quarterly':
      return 'تقرير فصلي';
    case 'annual':
      return 'تقرير سنوي';
    case 'inventory':
      return 'تقرير جرد وإمداد';
    case 'monthly':
    default:
      return 'تقرير شهري';
  }
}

export function buildPeriodicReportTitle(params: {
  periodType: PeriodicReportType;
  month?: number;
  term?: number;
  year: number;
}): string {
  const { periodType, month = new Date().getMonth() + 1, term = 1, year } = params;
  if (periodType === 'quarterly') {
    const termLabel = term === 1 ? 'الفصل الأول' : term === 2 ? 'الفصل الثاني' : 'الفصل الثالث';
    return `التقرير الإحصائي لـ${termLabel} ${year}`;
  }
  if (periodType === 'annual') {
    return `الحصيلة السنوية الشاملة لنشاط المخبر ${year}`;
  }
  if (periodType === 'inventory') {
    const monthName = ARABIC_MONTHS[Math.max(0, Math.min(11, month - 1))];
    return `تقرير الجرد والإمداد الدوري — ${monthName} ${year}`;
  }
  const monthName = ARABIC_MONTHS[Math.max(0, Math.min(11, month - 1))];
  return `تقرير النشاط الشهري — ${monthName} ${year}`;
}

export function isDailyReportSigned(report: Partial<SavedReport> & { signature?: unknown }): boolean {
  return Boolean(
    report.supervisorNotes?.trim() ||
    report.directorNotes?.trim() ||
    report.signature
  );
}

export function summarizeDailyReports(
  reports: SavedReport[],
  referenceDate: Date = new Date()
): DailyReportSummary {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0');
  const currentMonthPrefix = `${year}-${month}`;

  let thisMonthCount = 0;
  let signedCount = 0;
  let noActivitiesCount = 0;
  let totalSessions = 0;

  const sorted = [...reports].sort((a, b) => {
    const dateCmp = String(b.date || '').localeCompare(String(a.date || ''));
    if (dateCmp !== 0) return dateCmp;
    return extractTimestampSeconds(b.createdAt) - extractTimestampSeconds(a.createdAt);
  });

  for (const r of sorted) {
    if (r.date && r.date.startsWith(currentMonthPrefix)) {
      thisMonthCount += 1;
    }
    if (isDailyReportSigned(r)) {
      signedCount += 1;
    }
    if (r.noActivities) {
      noActivitiesCount += 1;
    } else {
      const validRows = Array.isArray(r.rows)
        ? r.rows.filter(
            (row) =>
              row.teacher?.trim() ||
              row.class?.trim() ||
              row.activityTitle?.trim() ||
              row.equipment?.trim()
          )
        : [];
      totalSessions += validRows.length;
    }
  }

  const recent: RecentDailyReportCard[] = sorted.slice(0, 4).map((r) => {
    const validRows = Array.isArray(r.rows)
      ? r.rows.filter(
          (row) =>
            row.teacher?.trim() ||
            row.class?.trim() ||
            row.activityTitle?.trim() ||
            row.equipment?.trim()
        )
      : [];

    const classes = Array.from(new Set(validRows.map((row) => row.class?.trim()).filter(Boolean)));
    const teachers = Array.from(new Set(validRows.map((row) => row.teacher?.trim()).filter(Boolean)));
    const firstTitle = validRows.find((row) => row.activityTitle?.trim())?.activityTitle?.trim();

    return {
      id: r.id,
      date: r.date || '',
      dayName: r.dayName || '',
      reportNumber: r.reportNumber || '',
      sessionsCount: r.noActivities ? 0 : validRows.length,
      classSummary: r.noActivities
        ? 'يوم بدون أنشطة تطبيقية'
        : classes.length > 0
          ? classes.slice(0, 2).join('، ') + (classes.length > 2 ? ` (+${classes.length - 2})` : '')
          : 'نشاط مخبري عام',
      teacherSummary:
        teachers.length > 0
          ? teachers.slice(0, 2).join('، ') + (teachers.length > 2 ? ` (+${teachers.length - 2})` : '')
          : r.sender || 'موظف المخبر',
      observationSummary: r.noActivities
        ? r.noActivitiesReason?.trim() || 'لا توجد أنشطة تطبيقية مبرمجة لهذا اليوم'
        : r.labNotes?.trim() ||
          (firstTitle ? `نشاط مسجل: ${firstTitle}` : 'تم توثيق الحصص المخبرية وفق السجل اليومي.'),
      isSigned: isDailyReportSigned(r),
      noActivities: Boolean(r.noActivities),
    };
  });

  return {
    totalCount: sorted.length,
    thisMonthCount,
    signedCount,
    noActivitiesCount,
    totalSessions,
    recent,
  };
}

export function summarizePeriodicReports(reports: PeriodicReportRecord[]): PeriodicReportSummary {
  const sorted = [...reports].sort(
    (a, b) =>
      extractTimestampSeconds(b.generatedAt || b.createdAt) -
      extractTimestampSeconds(a.generatedAt || a.createdAt)
  );

  let monthlyCount = 0;
  let quarterlyCount = 0;
  let annualCount = 0;
  let inventoryCount = 0;

  for (const r of sorted) {
    const kind = inferPeriodicType(r);
    if (kind === 'quarterly') quarterlyCount += 1;
    else if (kind === 'annual') annualCount += 1;
    else if (kind === 'inventory') inventoryCount += 1;
    else monthlyCount += 1;
  }

  const latest = sorted[0];

  return {
    totalCount: sorted.length,
    monthlyCount,
    quarterlyCount,
    annualCount,
    inventoryCount,
    latestTitle: latest?.title || '',
    latestDateStr: latest ? formatReportDateLabel(latest.generatedAt || latest.createdAt) : '',
  };
}

export function filterPeriodicReports(
  reports: PeriodicReportRecord[],
  filters: {
    search: string;
    year: number | 'all';
    periodType: 'all' | PeriodicReportType;
  }
): PeriodicReportRecord[] {
  const q = filters.search.trim().toLowerCase();
  return reports.filter((r) => {
    const yearMatch = filters.year === 'all' || Number(r.year) === filters.year;
    if (!yearMatch) return false;

    const typeMatch = filters.periodType === 'all' || inferPeriodicType(r) === filters.periodType;
    if (!typeMatch) return false;

    if (!q) return true;
    return (
      (r.title || '').toLowerCase().includes(q) ||
      (r.notes || '').toLowerCase().includes(q) ||
      (r.generatedBy || '').toLowerCase().includes(q) ||
      r.id.toLowerCase().includes(q) ||
      String(r.year || '').includes(q)
    );
  });
}

export function filterDailyArchiveReports(
  reports: SavedReport[],
  filters: {
    search: string;
    month: string;
    status: 'all' | 'signed' | 'pending' | 'no_activities';
  }
): SavedReport[] {
  const q = filters.search.trim().toLowerCase();
  return reports.filter((item) => {
    if (filters.month !== 'all' && !(item.date || '').startsWith(filters.month)) {
      return false;
    }

    if (filters.status === 'signed' && !isDailyReportSigned(item)) return false;
    if (filters.status === 'pending' && isDailyReportSigned(item)) return false;
    if (filters.status === 'no_activities' && !item.noActivities) return false;

    if (!q) return true;
    const matchMain =
      (item.date || '').toLowerCase().includes(q) ||
      (item.reportNumber || '').toLowerCase().includes(q) ||
      (item.dayName || '').toLowerCase().includes(q) ||
      (item.labNotes || '').toLowerCase().includes(q) ||
      (item.noActivitiesReason || '').toLowerCase().includes(q);

    if (matchMain) return true;

    return Boolean(
      item.rows?.some(
        (r) =>
          (r.teacher || '').toLowerCase().includes(q) ||
          (r.class || '').toLowerCase().includes(q) ||
          (r.activityTitle || '').toLowerCase().includes(q) ||
          (r.equipment || '').toLowerCase().includes(q)
      )
    );
  });
}

export function computeSubjectBreakdownFromLogs(
  logs: Array<{ subject?: string; category?: string }>,
  dailyReports: SavedReport[] = []
): SubjectBreakdown {
  let physics = 0;
  let chemistry = 0;
  let biology = 0;
  let other = 0;

  const classify = (text: string) => {
    const s = text.toLowerCase();
    if (!s) return;
    if (s.includes('فيزيا') || s.includes('phys')) {
      physics += 1;
    } else if (s.includes('كيميا') || s.includes('chem') || s.includes('طرائق')) {
      chemistry += 1;
    } else if (s.includes('طبيع') || s.includes('حياة') || s.includes('أحياء') || s.includes('bio') || s.includes('snv')) {
      biology += 1;
    } else {
      other += 1;
    }
  };

  if (logs.length > 0) {
    logs.forEach((l) => classify(`${l.subject || ''} ${l.category || ''}`));
  } else {
    dailyReports.forEach((r) => {
      if (!r.noActivities && Array.isArray(r.rows)) {
        r.rows.forEach((row) => {
          if (row.teacherSubject || row.activityTitle) {
            classify(`${row.teacherSubject || ''} ${row.activityTitle || ''}`);
          }
        });
      }
    });
  }

  return {
    physics,
    chemistry,
    biology,
    other,
    total: physics + chemistry + biology + other,
  };
}

export function computeWeeklyActivityCounts(
  logs: Array<{ date?: unknown }>,
  dailyReports: SavedReport[] = [],
  referenceDate: Date = new Date()
): Array<{ label: string; count: number }> {
  const buckets = [
    { label: 'الأسبوع 1', count: 0 },
    { label: 'الأسبوع 2', count: 0 },
    { label: 'الأسبوع 3', count: 0 },
    { label: 'الأسبوع 4', count: 0 },
  ];

  const targetYear = referenceDate.getFullYear();
  const targetMonth = referenceDate.getMonth();

  const recordDate = (rawDate: unknown, weight = 1) => {
    if (!rawDate) return;
    let d: Date | null = null;
    if (rawDate instanceof Date) {
      d = rawDate;
    } else if (typeof rawDate === 'string') {
      const parsed = new Date(rawDate);
      if (!Number.isNaN(parsed.getTime())) d = parsed;
    } else if (typeof rawDate === 'object') {
      const secs = extractTimestampSeconds(rawDate);
      if (secs > 0) d = new Date(secs * 1000);
    }
    if (!d || Number.isNaN(d.getTime())) return;
    if (d.getFullYear() === targetYear && d.getMonth() === targetMonth) {
      const dayOfMonth = d.getDate();
      const idx = Math.min(3, Math.floor((dayOfMonth - 1) / 7));
      buckets[idx].count += weight;
    }
  };

  if (logs.length > 0) {
    logs.forEach((l) => recordDate(l.date, 1));
  } else {
    dailyReports.forEach((r) => {
      if (!r.noActivities && Array.isArray(r.rows) && r.rows.length > 0) {
        recordDate(r.date, r.rows.length);
      }
    });
  }

  return buckets;
}

function escapeHtml(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildPeriodicReportHtml(params: {
  report: PeriodicReportRecord;
  schoolName: string;
  commune?: string;
  directorate: string;
  academicYear?: string;
  labRank?: string;
}): string {
  const {
    report,
    schoolName,
    commune,
    directorate,
    academicYear = '2026/2027',
    labRank = 'موظف المخبر',
  } = params;

  const periodLabel = getPeriodicTypeLabel(inferPeriodicType(report));
  const dateLabel = report.dateStr || formatReportDateLabel(report.generatedAt || report.createdAt);
  const fullSchool = commune && !schoolName.includes(commune) ? `${schoolName} - ${commune}` : schoolName;
  const stats = report.stats || {};
  const breakdown = report.subjectBreakdown;

  const metricsRows = [
    ['التقارير اليومية المسجلة', stats.dailyReports ?? '—'],
    ['إجمالي الحصص التطبيقية', stats.sessionsCount ?? '—'],
    ['التجارب المخبرية المدونة', stats.experiments ?? '—'],
    ['الكواشف والمواد الكيميائية', stats.chemicals ?? 0],
    ['الأجهزة والعتاد المخبري', stats.equipment ?? 0],
    ['الأساتذة المؤطرون', stats.teachers ?? 0],
    ['حوادث وبلاغات السلامة', stats.incidents ?? 0],
  ];

  return `
    <!DOCTYPE html>
    <html dir="rtl" lang="ar">
    <head>
      <meta charset="utf-8" />
      <title>${escapeHtml(report.title || periodLabel)}</title>
      <style>
        @page { size: A4 portrait; margin: 12mm; }
        body {
          font-family: 'Cairo', 'Amiri', 'Segoe UI', Tahoma, sans-serif;
          direction: rtl;
          color: #1e293b;
          margin: 0;
          padding: 0;
          line-height: 1.5;
          background: #ffffff;
        }
        .header-republic { text-align: center; font-weight: 800; font-size: 14px; color: #1e2819; }
        .header-ministry { text-align: center; font-weight: 700; font-size: 12.5px; color: #334155; margin-bottom: 10px; }
        .inst-bar {
          display: flex; justify-content: space-between; font-size: 11px; font-weight: 700;
          border-bottom: 2px solid #2b3d22; padding-bottom: 8px; margin-bottom: 14px;
        }
        .title-box {
          background: #2b3d22; color: #ffffff; padding: 12px 16px; border-radius: 6px; text-align: center; margin-bottom: 16px;
        }
        .title-box h1 { margin: 0; font-size: 17px; font-weight: 900; }
        .title-box p { margin: 4px 0 0; font-size: 11px; opacity: 0.9; }
        .meta-row {
          display: flex; justify-content: space-between; font-size: 11px; font-weight: 700;
          background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px 12px; margin-bottom: 16px;
        }
        table { width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 12px; }
        th, td { border: 1px solid #94a3b8; padding: 8px 10px; text-align: right; }
        th { background: #f1f5f9; font-weight: 800; color: #0f172a; }
        td.num { text-align: center; font-family: 'JetBrains Mono', monospace; font-weight: 800; width: 140px; }
        .notes-box {
          border: 1px solid #94a3b8; border-radius: 6px; padding: 10px 12px; margin-bottom: 20px; background: #fcfcfd; font-size: 11.5px;
        }
        .notes-box h3 { margin: 0 0 6px; font-size: 12px; color: #2b3d22; }
        .signatures { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; text-align: center; margin-top: 28px; font-size: 12px; font-weight: 800; }
        .sig-box { border-top: 1px dashed #94a3b8; margin-top: 46px; padding-top: 6px; font-size: 10px; color: #64748b; }
      </style>
    </head>
    <body>
      <div class="header-republic">الجمهورية الجزائرية الديمقراطية الشعبية</div>
      <div class="header-ministry">وزارة التربية الوطنية</div>
      <div class="inst-bar">
        <div>
          <div>${escapeHtml(directorate)}</div>
          <div>${escapeHtml(fullSchool)}</div>
        </div>
        <div style="text-align: left;">
          <div>السنة الدراسية: <span dir="ltr">${escapeHtml(academicYear)}</span></div>
          <div>المرجع: <span dir="ltr">${escapeHtml(report.id.slice(0, 8).toUpperCase())}</span></div>
        </div>
      </div>

      <div class="title-box">
        <h1>${escapeHtml(report.title || periodLabel)}</h1>
        <p>${escapeHtml(periodLabel)} · صادر عن مصلحة المخابر العلمية</p>
      </div>

      <div class="meta-row">
        <span>نوع التقرير: ${escapeHtml(periodLabel)}</span>
        <span>السنة: <strong dir="ltr">${escapeHtml(report.year || new Date().getFullYear())}</strong></span>
        <span>تاريخ الأرشفة: ${escapeHtml(dateLabel)}</span>
      </div>

      <table>
        <thead>
          <tr>
            <th>المؤشر الإحصائي المخبري</th>
            <th style="text-align: center;">القيمة المسجلة</th>
          </tr>
        </thead>
        <tbody>
          ${metricsRows
            .map(
              ([label, val]) => `
            <tr>
              <td>${escapeHtml(label)}</td>
              <td class="num"><span dir="ltr">${escapeHtml(val)}</span></td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>

      ${
        breakdown && (breakdown.physics || breakdown.chemistry || breakdown.biology || breakdown.other)
          ? `
        <table>
          <thead>
            <tr>
              <th>توزيع الأنشطة حسب المادة</th>
              <th style="text-align: center;">الفيزياء</th>
              <th style="text-align: center;">الكيمياء</th>
              <th style="text-align: center;">العلوم الطبيعية</th>
              <th style="text-align: center;">أخرى</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>عدد الأنشطة المسجلة</td>
              <td class="num">${escapeHtml(breakdown.physics || 0)}</td>
              <td class="num">${escapeHtml(breakdown.chemistry || 0)}</td>
              <td class="num">${escapeHtml(breakdown.biology || 0)}</td>
              <td class="num">${escapeHtml(breakdown.other || 0)}</td>
            </tr>
          </tbody>
        </table>`
          : ''
      }

      ${
        report.notes
          ? `
        <div class="notes-box">
          <h3>ملاحظات وتوصيات التقرير الدوري:</h3>
          <div>${escapeHtml(report.notes).replace(/\n/g, '<br />')}</div>
        </div>`
          : ''
      }

      <div class="signatures">
        <div>
          <div>${escapeHtml(labRank)}</div>
          <div class="sig-box">الإمضاء والختم</div>
        </div>
        <div>
          <div>السيد الناظر</div>
          <div class="sig-box">الملاحظة والتأشيرة</div>
        </div>
        <div>
          <div>السيد مدير المؤسسة</div>
          <div class="sig-box">المصادقة النهائية</div>
        </div>
      </div>
    </body>
    </html>
  `;
}

export function normalizeDailyReportRows(rawRows: unknown): ReportRow[] {
  if (!Array.isArray(rawRows)) return [];
  return rawRows.map((raw, index) => {
    const row = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    return {
      id: index + 1,
      teacher: String(row.teacher ?? ''),
      teacherSubject: String(row.teacherSubject ?? ''),
      time: String(row.time ?? ''),
      class: String(row.class ?? ''),
      activityType: String(row.activityType || 'عملي'),
      activityTitle: String(row.activityTitle ?? row.activity ?? ''),
      equipment: String(row.equipment ?? ''),
      notes: String(row.notes ?? ''),
    };
  });
}

export function selectPreferredDailyReport(
  reports: SavedReport[],
  targetDate: string,
  currentUid?: string | null,
  preferredId?: string | null
): SavedReport | null {
  if (!Array.isArray(reports) || reports.length === 0) return null;

  if (preferredId) {
    const byId = reports.find((r) => r.id === preferredId);
    if (byId) return byId;
  }

  const normalizedTarget = String(targetDate || '').trim();
  if (!normalizedTarget) return null;

  const matchingDate = reports.filter(
    (r) => String(r.date || '').trim() === normalizedTarget
  );
  if (matchingDate.length === 0) return null;

  if (currentUid) {
    const owned = matchingDate.find((r) => r.createdBy === currentUid);
    if (owned) return owned;
  }

  return matchingDate[0];
}

function formatIsoDateString(d?: string | Date | null): string {
  if (!d) return '';
  if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.trim())) {
    return d.trim();
  }
  const dateObj = new Date(d);
  if (Number.isNaN(dateObj.getTime())) return String(d);
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatMultilineSafe(value?: string | null): string {
  const trimmed = (value || '').trim();
  if (!trimmed) return '';
  return escapeHtml(trimmed).replace(/\n/g, '<br>');
}

export function buildDailyReportArchiveHtml(params: {
  report?: Partial<SavedReport> & { signature?: string | null };
  isBlank?: boolean;
  overrideNoActivities?: boolean;
  date?: string;
  reportNumber?: string;
  department?: string;
  academicYear?: string;
  location?: string;
  sender?: string;
  signers?: string[];
  noActivities?: boolean;
  noActivitiesReason?: string;
  rows?: Array<Partial<ReportRow> & { activity?: string }>;
  labNotes?: string;
  supervisorNotes?: string;
  directorNotes?: string;
  directorate?: string;
  schoolName?: string;
  commune?: string;
  jobTitle?: string;
  signature?: string | null;
}): string {
  const source = params.report;
  const isBlank = Boolean(params.isBlank);
  const isNoAct =
    params.overrideNoActivities !== undefined
      ? params.overrideNoActivities
      : Boolean(source ? source.noActivities : params.noActivities);

  const activeDate = source?.date || params.date || new Date().toISOString().split('T')[0];
  const activeRows = isBlank
    ? []
    : source?.rows
      ? normalizeDailyReportRows(source.rows)
      : isNoAct
        ? []
        : normalizeDailyReportRows(params.rows || []);

  const activeDept =
    source?.department || params.department || 'مخبر العلوم الفيزيائية و العلوم الطبيعية';
  const activeYear = source?.academicYear || params.academicYear || '2026 / 2027';
  const activeLocation = source?.location || params.location || params.commune || '';
  const activeNum = source?.reportNumber || params.reportNumber || '01';
  const activeReason =
    source?.noActivitiesReason ||
    params.noActivitiesReason ||
    'أعمال الصيانة الدورية وتنظيم وتصنيف عتاد المخبر وتحضير المحاليل والتجارب';

  const cleanLabNotes = isBlank ? '' : formatMultilineSafe(source?.labNotes ?? params.labNotes);
  const cleanSupervisorNotes = isBlank
    ? ''
    : formatMultilineSafe(source?.supervisorNotes ?? params.supervisorNotes);
  const cleanDirectorNotes = isBlank
    ? ''
    : formatMultilineSafe(source?.directorNotes ?? params.directorNotes);

  const country = 'الجمهورية الجزائرية الديمقراطية الشعبية';
  const ministry = 'وزارة التربية الوطنية';
  const directorate = params.directorate || 'مديرية التربية الوطنية';
  const school = params.schoolName || 'المؤسسة التعليمية';
  const formattedSchool = formatSchoolWithCommune(school, params.commune || activeLocation);

  const labOfficerTitle = resolveActiveLabRank(
    params.jobTitle,
    source?.sender,
    source?.signers && source.signers[0],
    params.signers && params.signers[0],
    params.sender
  );
  const principalTitle = 'مدير المؤسسة';

  const activeDateIso = formatIsoDateString(activeDate);
  const activeDateLtrSpan = `<span dir="ltr" style="direction: ltr; unicode-bidi: isolate; display: inline-block; font-family: 'Cairo', Arial, sans-serif;">${escapeHtml(activeDateIso)}</span>`;
  const releaseDateIso = getNextWorkingDay(activeDateIso);
  const releaseDateLtrSpan = `<span dir="ltr" style="direction: ltr; unicode-bidi: isolate; display: inline-block; font-family: 'Cairo', Arial, sans-serif;">${escapeHtml(releaseDateIso)}</span>`;

  const docTitle = isBlank
    ? 'استمارة التقرير اليومي للمخبر (نموذج رسمي فارغ)'
    : 'التقرير اليومي للمخبر';

  const docSubtitle = isBlank
    ? 'استمارة رسمية جاهزة للطباعة والملء اليدوي المباشر أثناء اليوم الدراسي'
    : isNoAct
      ? `سجل الحصص المخبرية ليوم: ${activeDateLtrSpan} (يوم بدون أنشطة تطبيقية)`
      : `سجل الحصص المخبرية المنجزة ليوم: ${activeDateLtrSpan}`;

  const reportNumSpan = `<span dir="ltr" style="direction: ltr; unicode-bidi: isolate; display: inline-block; font-family: 'Cairo', Arial, sans-serif;">${escapeHtml(activeNum)}</span>`;

  const summaryCards = isBlank
    ? [
        { label: 'رقم التقرير', value: reportNumSpan },
        { label: 'النوع', value: 'استمارة بيضاء للتحرير اليدوي' },
        { label: 'تاريخ الاستخراج', value: activeDateLtrSpan },
      ]
    : isNoAct
      ? [
          { label: 'رقم التقرير', value: reportNumSpan },
          { label: 'الوضعية', value: 'لا توجد نشاطات تطبيقية' },
          { label: 'تاريخ اليوم', value: activeDateLtrSpan },
        ]
      : [
          { label: 'رقم التقرير', value: reportNumSpan },
          { label: 'إجمالي الحصص المسجلة', value: escapeHtml(String(activeRows.length)) },
          { label: 'تاريخ النشاط', value: activeDateLtrSpan },
        ];

  const activeSignature = params.signature ?? source?.signature ?? null;

  let tableRowsHtml: string;
  if (isBlank) {
    tableRowsHtml = Array.from(
      { length: 7 },
      (_, i) => `
      <tr style="height: 38px;">
        <td style="border: 1px solid #d2d7cd; padding: 6px 4px; font-weight: bold; text-align: center; color: #2b3d22;">${i + 1}</td>
        <td style="border: 1px solid #d2d7cd; padding: 6px 8px; color: #94a3b8; font-size: 11px;">........................................</td>
        <td style="border: 1px solid #d2d7cd; padding: 6px 8px; text-align: center; color: #94a3b8; font-size: 11px;">...... : ......</td>
        <td style="border: 1px solid #d2d7cd; padding: 6px 8px; text-align: center; color: #94a3b8; font-size: 11px;">....................</td>
        <td style="border: 1px solid #d2d7cd; padding: 6px 8px; color: #94a3b8; font-size: 11px;">................................................................</td>
        <td style="border: 1px solid #d2d7cd; padding: 6px 8px; color: #94a3b8; font-size: 11px;">................................................................</td>
        <td style="border: 1px solid #d2d7cd; padding: 6px 8px; color: #94a3b8; font-size: 11px;">..............................</td>
      </tr>
    `
    ).join('');
  } else if (isNoAct) {
    tableRowsHtml = `
      <tr style="background-color: #fafbf9;">
        <td style="border: 1px solid #d2d7cd; padding: 10px 6px; font-weight: bold; text-align: center; color: #64735f;">-</td>
        <td style="border: 1px solid #d2d7cd; padding: 10px 8px; text-align: center; color: #94a3b8;">---</td>
        <td style="border: 1px solid #d2d7cd; padding: 10px 8px; text-align: center; color: #94a3b8;">---</td>
        <td style="border: 1px solid #d2d7cd; padding: 10px 8px; text-align: center; color: #94a3b8;">---</td>
        <td style="border: 1px solid #d2d7cd; padding: 10px 8px; text-align: right; font-weight: bold; color: #2b3d22;">
          لا توجد نشاطات تطبيقية لهذا اليوم (${escapeHtml(activeReason)})
        </td>
        <td style="border: 1px solid #d2d7cd; padding: 10px 8px; text-align: center; color: #94a3b8;">---</td>
        <td style="border: 1px solid #d2d7cd; padding: 10px 8px; text-align: center; font-weight: bold; color: #64735f; font-size: 11px;">يوم بدون حصص مخبرية</td>
      </tr>
    `;
  } else if (activeRows.length === 0) {
    tableRowsHtml = `
      <tr>
        <td colspan="7" style="border: 1px solid #d2d7cd; padding: 16px; text-align: center; color: #64735f; font-weight: bold;">
          لا توجد حصص مسجلة في هذا التقرير
        </td>
      </tr>
    `;
  } else {
    tableRowsHtml = activeRows
      .map(
        (r, i) => `
      <tr style="background-color: ${i % 2 === 0 ? '#ffffff' : '#fcfaf6'};">
        <td style="border: 1px solid #e1e6d7; padding: 6px 4px; font-weight: bold; text-align: center; color: #2b3d22;">${i + 1}</td>
        <td style="border: 1px solid #e1e6d7; padding: 6px 8px; font-weight: bold; text-align: right; color: #1e293b;">
          ${escapeHtml(r.teacher || '---')}
          ${r.teacherSubject ? `<span style="font-size: 10px; color: #64748b; font-weight: normal; margin-right: 4px;">(${escapeHtml(r.teacherSubject)})</span>` : ''}
        </td>
        <td style="border: 1px solid #e1e6d7; padding: 6px 8px; text-align: center; font-weight: bold; color: #2b3d22;"><span dir="ltr">${escapeHtml(r.time || '---')}</span></td>
        <td style="border: 1px solid #e1e6d7; padding: 6px 8px; text-align: center; font-weight: bold; color: #1e293b;">${escapeHtml(r.class || '---')}</td>
        <td style="border: 1px solid #e1e6d7; padding: 6px 8px; text-align: right;">
          ${r.activityType ? `<span style="display: inline-block; background-color: #eaf0e6; color: #2b3d22; font-size: 10px; font-weight: bold; padding: 1px 6px; border-radius: 4px; margin-left: 5px;">[${escapeHtml(r.activityType)}]</span>` : ''}
          <strong style="color: #0f172a;">${escapeHtml(r.activityTitle || '---')}</strong>
        </td>
        <td style="border: 1px solid #e1e6d7; padding: 6px 8px; text-align: right; font-size: 11px; color: #334155; line-height: 1.4;">${escapeHtml(r.equipment || '---')}</td>
        <td style="border: 1px solid #e1e6d7; padding: 6px 8px; font-size: 10.5px; text-align: right; color: #475569;">${escapeHtml(r.notes || '---')}</td>
      </tr>
    `
      )
      .join('');
  }

  return `
    <!DOCTYPE html>
    <html dir="rtl" lang="ar">
    <head>
      <meta charset="utf-8">
      <title>${escapeHtml(docTitle)} - ${escapeHtml(activeDateIso)}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com">
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
      <link href="https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400;1,700&family=Cairo:wght@400;600;700;800;900&display=swap" rel="stylesheet">
      <style>
        @page { size: A4 portrait; margin: 8mm 10mm 8mm 10mm; }
        * { box-sizing: border-box; }
        body {
          font-family: 'Amiri', 'Traditional Arabic', serif;
          margin: 0;
          padding: 4px;
          color: #282d23;
          line-height: 1.35;
          direction: rtl;
          background: #fff;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .republic-header {
          text-align: center;
          font-size: 14.5px;
          font-weight: 900;
          color: #1e2819;
          margin-bottom: 2px;
          font-family: 'Amiri', serif;
          letter-spacing: 0.3px;
        }
        .ministry-header {
          text-align: center;
          font-size: 12.5px;
          font-weight: 700;
          color: #3c4632;
          margin-bottom: 5px;
          font-family: 'Amiri', serif;
        }
        .institution-bar {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          font-size: 11px;
          font-weight: bold;
          color: #32382c;
          border-bottom: 1.5px solid #c8d2c3;
          padding-bottom: 6px;
          margin-bottom: 8px;
          line-height: 1.5;
          font-family: 'Amiri', serif;
        }
        .title-banner {
          background-color: #2b3d22;
          color: #ffffff;
          border-radius: 5px;
          padding: 7px 14px;
          text-align: center;
          margin: 6px 0 8px;
          box-shadow: 0 1px 3px rgba(43,61,34,0.2);
        }
        .title-banner h1 {
          margin: 0;
          font-size: 16px;
          font-weight: 800;
          color: #ffffff;
          font-family: 'Cairo', sans-serif;
          letter-spacing: 0.4px;
        }
        .title-banner .subtitle {
          margin: 2px 0 0;
          font-size: 10.5px;
          color: #e6f0dc;
          font-family: 'Amiri', serif;
        }
        .summary-cards {
          display: flex;
          gap: 8px;
          margin-bottom: 8px;
        }
        .summary-card {
          flex: 1;
          background: #f5f8f2;
          border: 1px solid #d7e1cd;
          border-radius: 4px;
          padding: 5px 8px;
          text-align: center;
        }
        .summary-card .label {
          font-size: 9px;
          color: #64735f;
          font-family: 'Amiri', serif;
          margin-bottom: 1px;
        }
        .summary-card .value {
          font-size: 12px;
          font-weight: bold;
          color: #2b3d22;
          font-family: 'Cairo', sans-serif;
        }
        table.data-table {
          width: 100%;
          border-collapse: collapse;
          margin: 6px 0;
          font-size: 11.5px;
        }
        table.data-table th {
          background-color: #2b3d22;
          color: #ffffff;
          font-weight: bold;
          border: 1px solid #2b3d22;
          padding: 6px 7px;
          text-align: right;
          font-family: 'Cairo', sans-serif;
          font-size: 10.5px;
        }
        table.data-table td {
          border: 1px solid #e1e6d7;
          padding: 5px 7px;
          vertical-align: middle;
        }
        table.observations-table {
          width: 100%;
          border-collapse: collapse;
          margin: 6px 0 4px;
          font-size: 11px;
        }
        table.observations-table th {
          background-color: #f5f8f2;
          color: #2b3d22;
          font-weight: bold;
          border: 1px solid #d7e1cd;
          padding: 4px 6px;
          text-align: center;
          font-family: 'Cairo', sans-serif;
          font-size: 10.5px;
        }
        table.observations-table td {
          border: 1px solid #d7e1cd;
          padding: 6px 8px;
          vertical-align: top;
          height: 48px;
          line-height: 1.4;
          background: #ffffff;
        }
        .release-line {
          text-align: left;
          margin: 6px 0 6px;
          font-weight: bold;
          font-size: 11.5px;
          color: #2b3d22;
          font-family: 'Cairo', sans-serif;
        }
        .signatures-grid {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          margin-top: 6px;
          text-align: center;
        }
        .sig-box {
          flex: 1;
          border: 1px solid #d2d7cd;
          border-radius: 4px;
          padding: 6px 8px;
          background: #fefefd;
          height: 72px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .sig-title {
          font-weight: bold;
          font-size: 12px;
          color: #2b3d22;
          font-family: 'Cairo', sans-serif;
        }
        .sig-content {
          height: 46px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .sig-placeholder {
          color: #828c7d;
          font-size: 10px;
          font-family: 'Amiri', serif;
        }
        @media print {
          body { padding: 0; }
        }
      </style>
    </head>
    <body>
      <div class="republic-header">${country}</div>
      <div class="ministry-header">${ministry}</div>

      <div class="institution-bar">
        <div style="text-align: right;">
          <div>${escapeHtml(directorate)}</div>
          <div>${escapeHtml(formattedSchool)}</div>
        </div>
        <div style="text-align: left;">
          <div><strong>السنة الدراسية:</strong> <span dir="ltr">${escapeHtml(activeYear)}</span></div>
          <div><strong>المخبر:</strong> ${escapeHtml(activeDept)}</div>
        </div>
      </div>

      <div class="title-banner">
        <h1>${docTitle}</h1>
        <div class="subtitle">${docSubtitle}</div>
      </div>

      <div class="summary-cards">
        ${summaryCards
          .map(
            (c) => `
          <div class="summary-card">
            <div class="label">${escapeHtml(c.label)}</div>
            <div class="value">${c.value}</div>
          </div>
        `
          )
          .join('')}
      </div>

      <table class="data-table">
        <thead>
          <tr>
            <th style="width: 35px; text-align: center;">#</th>
            <th style="width: 170px;">الأستاذ(ة) والمادة</th>
            <th style="width: 85px; text-align: center;">التوقيت</th>
            <th style="width: 70px; text-align: center;">القسم</th>
            <th>عنوان النشاط البيداغوجي والنوع</th>
            <th style="width: 230px;">الأدوات والمواد المستعملة</th>
            <th style="width: 120px;">ملاحظات</th>
          </tr>
        </thead>
        <tbody>
          ${tableRowsHtml}
        </tbody>
      </table>

      <table class="observations-table">
        <thead>
          <tr>
            <th style="width: 33.33%;">ملاحظات ${escapeHtml(labOfficerTitle)}</th>
            <th style="width: 33.33%;">ملاحظات الناظر</th>
            <th style="width: 33.33%;">ملاحظات السيد المدير</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>${cleanLabNotes}</td>
            <td>${cleanSupervisorNotes}</td>
            <td>${cleanDirectorNotes}</td>
          </tr>
        </tbody>
      </table>

      <div class="release-line">
        ${activeLocation.trim() ? `حرر بـ : ${escapeHtml(activeLocation.trim())} في : ` : 'حرر في : '}${releaseDateLtrSpan}
      </div>

      <div class="signatures-grid">
        <div class="sig-box sig-box-manager">
          <div class="sig-title">${escapeHtml(labOfficerTitle)}</div>
          <div class="sig-content">
            ${activeSignature ? `<img src="${escapeHtml(activeSignature)}" style="max-height: 48px; max-width: 130px; object-fit: contain;" alt="Signature" />` : `<span class="sig-placeholder">(الختم والإمضاء)</span>`}
          </div>
        </div>
        <div class="sig-box sig-box-nazir">
          <div class="sig-title">الناظر</div>
          <div class="sig-content">
            <span class="sig-placeholder">(الختم والإمضاء)</span>
          </div>
        </div>
        <div class="sig-box sig-box-principal">
          <div class="sig-title">${escapeHtml(principalTitle)}</div>
          <div class="sig-content">
            <span class="sig-placeholder">(الختم والإمضاء)</span>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
}
