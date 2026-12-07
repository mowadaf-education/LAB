import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDailyReportArchiveHtml,
  buildPeriodicReportHtml,
  buildPeriodicReportTitle,
  computeSubjectBreakdownFromLogs,
  computeWeeklyActivityCounts,
  filterDailyArchiveReports,
  filterPeriodicReports,
  inferPeriodicType,
  normalizeDailyReportRows,
  selectPreferredDailyReport,
  summarizeDailyReports,
  summarizePeriodicReports,
  PeriodicReportRecord,
} from './reportsArchiveUtils';
import { SavedReport } from '../types/reports';

const SAMPLE_DAILY: SavedReport[] = [
  {
    id: 'u1_2026-11-10',
    date: '2026-11-10',
    dayName: 'الثلاثاء',
    reportNumber: '01',
    rows: [
      {
        teacher: 'أ. محمد',
        teacherSubject: 'العلوم الفيزيائية',
        time: '08:00 - 09:00',
        class: '2 ع ت 1',
        activityType: 'عملي',
        activityTitle: 'تحقيق قانون أوم',
        equipment: 'مولد + أمبيرمتر',
        notes: '',
      },
      {
        teacher: 'أ. سارة',
        teacherSubject: 'علوم الطبيعة والحياة',
        time: '10:00 - 11:00',
        class: '3 ع ت 2',
        activityType: 'عملي',
        activityTitle: 'فحص مجهري للخلايا',
        equipment: 'مجهر ضوئي',
        notes: '',
      },
    ],
    labNotes: 'سير حسن للتجارب',
    supervisorNotes: 'اطلعت وأؤشر بالموافقة',
    directorNotes: '',
    createdBy: 'u1',
    createdAt: { seconds: 1794300000 },
  },
  {
    id: 'u1_2026-10-20',
    date: '2026-10-20',
    dayName: 'الثلاثاء',
    reportNumber: '02',
    noActivities: true,
    noActivitiesReason: 'أعمال الجرد السنوي والصيانة',
    rows: [],
    labNotes: '',
    supervisorNotes: '',
    directorNotes: '',
    createdBy: 'u1',
    createdAt: { seconds: 1792500000 },
  },
];

const SAMPLE_PERIODIC: PeriodicReportRecord[] = [
  {
    id: 'rep-1',
    title: 'تقرير النشاط الشهري — نوفمبر 2026',
    periodType: 'monthly',
    month: 11,
    year: 2026,
    stats: { chemicals: 25, equipment: 40, teachers: 6, incidents: 0, dailyReports: 12 },
    generatedAt: { seconds: 1794400000 },
  },
  {
    id: 'rep-2',
    title: 'التقرير الإحصائي للفصل الأول 2026',
    periodType: 'quarterly',
    term: 1,
    year: 2026,
    stats: { chemicals: 24, equipment: 38, teachers: 6, incidents: 1 },
    generatedAt: { seconds: 1792000000 },
  },
  {
    id: 'rep-3',
    title: 'الحصيلة السنوية الشاملة 2025',
    year: 2025,
    stats: { chemicals: 20, equipment: 30, teachers: 5, incidents: 0 },
    generatedAt: { seconds: 1765000000 },
  },
];

test('summarizeDailyReports computes real counts separately from periodic reports', () => {
  const refDate = new Date('2026-11-29T10:00:00Z');
  const summary = summarizeDailyReports(SAMPLE_DAILY, refDate);

  assert.equal(summary.totalCount, 2);
  assert.equal(summary.thisMonthCount, 1);
  assert.equal(summary.signedCount, 1);
  assert.equal(summary.noActivitiesCount, 1);
  assert.equal(summary.totalSessions, 2);
  assert.equal(summary.recent.length, 2);
  assert.equal(summary.recent[0].date, '2026-11-10');
  assert.equal(summary.recent[0].isSigned, true);
  assert.equal(summary.recent[1].noActivities, true);
});

test('summarizePeriodicReports and filterPeriodicReports classify and filter accurately', () => {
  const summary = summarizePeriodicReports(SAMPLE_PERIODIC);
  assert.equal(summary.totalCount, 3);
  assert.equal(summary.monthlyCount, 1);
  assert.equal(summary.quarterlyCount, 1);
  assert.equal(summary.annualCount, 1);
  assert.equal(summary.latestTitle, 'تقرير النشاط الشهري — نوفمبر 2026');

  assert.equal(inferPeriodicType({ title: 'الحصيلة السنوية' }), 'annual');
  assert.equal(filterPeriodicReports(SAMPLE_PERIODIC, { search: '', year: 2026, periodType: 'all' }).length, 2);
  assert.equal(filterPeriodicReports(SAMPLE_PERIODIC, { search: '', year: 2026, periodType: 'quarterly' }).length, 1);
  assert.equal(filterPeriodicReports(SAMPLE_PERIODIC, { search: '2025', year: 'all', periodType: 'all' }).length, 1);
});

test('filterDailyArchiveReports filters by search, month, and visa/noActivities status', () => {
  assert.equal(
    filterDailyArchiveReports(SAMPLE_DAILY, { search: 'أوم', month: 'all', status: 'all' }).length,
    1
  );
  assert.equal(
    filterDailyArchiveReports(SAMPLE_DAILY, { search: '', month: '2026-11', status: 'signed' }).length,
    1
  );
  assert.equal(
    filterDailyArchiveReports(SAMPLE_DAILY, { search: '', month: 'all', status: 'no_activities' }).length,
    1
  );
  assert.equal(
    filterDailyArchiveReports(SAMPLE_DAILY, { search: '', month: 'all', status: 'pending' }).length,
    1
  );
});

test('buildPeriodicReportTitle and breakdown helpers derive real metrics without hardcoded placeholders', () => {
  assert.equal(
    buildPeriodicReportTitle({ periodType: 'quarterly', term: 2, year: 2026 }),
    'التقرير الإحصائي لـالفصل الثاني 2026'
  );
  assert.equal(
    buildPeriodicReportTitle({ periodType: 'monthly', month: 1, year: 2027 }),
    'تقرير النشاط الشهري — جانفي 2027'
  );

  const breakdown = computeSubjectBreakdownFromLogs([], SAMPLE_DAILY);
  assert.equal(breakdown.physics, 1);
  assert.equal(breakdown.biology, 1);
  assert.equal(breakdown.total, 2);

  const weekly = computeWeeklyActivityCounts([], SAMPLE_DAILY, new Date('2026-11-29T10:00:00Z'));
  assert.equal(weekly[1].count, 2); // Nov 10 falls in week 2
  assert.equal(weekly[0].count, 0);
});

test('buildPeriodicReportHtml escapes user content and outputs LTR numeric values', () => {
  const html = buildPeriodicReportHtml({
    report: {
      ...SAMPLE_PERIODIC[0],
      notes: '<script>alert(1)</script>توصية بتجديد الكواشف',
    },
    schoolName: 'ثانوية الأمير عبد القادر',
    commune: 'الجزائر الوسطى',
    directorate: 'مديرية التربية لولاية الجزائر',
    academicYear: '2026/2027',
    labRank: 'ملحق رئيسي بالمخابر',
  });

  assert.ok(html.includes('تقرير النشاط الشهري — نوفمبر 2026'));
  assert.ok(html.includes('ملحق رئيسي بالمخابر'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.equal(html.includes('<script>alert(1)</script>'), false);
});

test('normalizeDailyReportRows normalizes legacy activity field and assigns sequential ids', () => {
  const rows = normalizeDailyReportRows([
    {
      id: 99,
      teacher: 'أ. خالد',
      activity: 'المعايرة الحمضية القاعدية',
      class: '3 ع ت 1',
    },
    {
      teacher: 'أ. نبيلة',
      activityTitle: 'التركيب الضوئي',
      activityType: 'EXAO',
      equipment: 'مجس O2',
    },
  ]);

  assert.equal(rows.length, 2);
  assert.equal(rows[0].id, 1);
  assert.equal(rows[0].activityTitle, 'المعايرة الحمضية القاعدية');
  assert.equal(rows[0].activityType, 'عملي');
  assert.equal(rows[1].id, 2);
  assert.equal(rows[1].activityType, 'EXAO');
  assert.deepEqual(normalizeDailyReportRows(null), []);
});

test('selectPreferredDailyReport matches preferredId first, then date and currentUid, then school fallback', () => {
  const reports: SavedReport[] = [
    { ...SAMPLE_DAILY[0], id: 'other_uid_2026-11-10', createdBy: 'u2', reportNumber: '09' },
    SAMPLE_DAILY[0],
    SAMPLE_DAILY[1],
  ];

  // 1. Exact ID match wins even if createdBy differs
  assert.equal(
    selectPreferredDailyReport(reports, '2026-11-10', 'u1', 'other_uid_2026-11-10')?.id,
    'other_uid_2026-11-10'
  );

  // 2. Date match prefers currentUid when multiple exist
  assert.equal(
    selectPreferredDailyReport(reports, '2026-11-10', 'u1')?.id,
    'u1_2026-11-10'
  );

  // 3. School-wide fallback works when currentUid differs from createdBy
  assert.equal(
    selectPreferredDailyReport(reports, '2026-10-20', 'u3')?.id,
    'u1_2026-10-20'
  );

  // 4. Returns null when no match exists
  assert.equal(selectPreferredDailyReport(reports, '2026-12-01', 'u1'), null);
});

test('buildDailyReportArchiveHtml renders archived daily sessions, escapes XSS, and handles noActivities', () => {
  const html = buildDailyReportArchiveHtml({
    report: {
      ...SAMPLE_DAILY[0],
      labNotes: '<img src=x onerror=alert(1)>ملاحظة المخبر',
    },
    directorate: 'مديرية التربية لولاية الجزائر',
    schoolName: 'ثانوية نموذجية',
    commune: 'الجزائر الوسطى',
    jobTitle: 'ملحق رئيسي بالمخابر',
  });

  assert.ok(html.includes('تحقيق قانون أوم'));
  assert.ok(html.includes('فحص مجهري للخلايا'));
  assert.ok(html.includes('dir="ltr"'));
  assert.ok(html.includes('2026-11-10'));
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.equal(html.includes('<img src=x onerror=alert(1)>'), false);

  const noActHtml = buildDailyReportArchiveHtml({
    report: SAMPLE_DAILY[1],
    directorate: 'مديرية التربية لولاية الجزائر',
    schoolName: 'ثانوية نموذجية',
    commune: 'الجزائر الوسطى',
  });
  assert.ok(noActHtml.includes('لا توجد نشاطات تطبيقية لهذا اليوم (أعمال الجرد السنوي والصيانة)'));
  assert.equal(noActHtml.includes('لا توجد ملاحظات مسجلة'), false);
});
