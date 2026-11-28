import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseTimeRange,
  doTimeRangesOverlap,
  detectScheduleConflict,
  parseMeasuredQuantity,
  evaluateActivityReadiness,
} from './labReadiness';

describe('labReadiness time parsing and schedule conflict detection', () => {
  it('parses Arabic and Western time ranges cleanly', () => {
    assert.deepEqual(parseTimeRange('08:00 - 10:00'), { startMinutes: 480, endMinutes: 600 });
    assert.deepEqual(parseTimeRange('٠٩:٣٠ - ١١:٠٠'), { startMinutes: 570, endMinutes: 660 });
    assert.equal(parseTimeRange('10:00 - 09:00'), null);
    assert.equal(parseTimeRange('invalid'), null);
  });

  it('detects overlapping intervals and ignores touching boundaries', () => {
    assert.equal(doTimeRangesOverlap('08:00 - 10:00', '09:00 - 11:00'), true);
    assert.equal(doTimeRangesOverlap('08:00 - 10:00', '10:00 - 12:00'), false);
  });

  it('detects lab room conflicts and teacher double-booking while honoring ignoreId', () => {
    const existing = [
      {
        id: 'res-1',
        day: 'الأحد',
        time: '08:00 - 10:00',
        labName: 'مخبر الفيزياء 1',
        teacher: 'أ. كريم',
        subject: 'فيزياء',
        level: '1 ج م ع ت',
        group: 'الفوج 01',
        experiment: 'الضوء',
        status: 'confirmed' as const,
      },
    ];

    const labConflict = detectScheduleConflict(
      { day: 'الأحد', time: '09:00 - 10:30', labName: 'مخبر الفيزياء 1', teacher: 'أ. سعاد' },
      existing
    );
    assert.equal(labConflict?.kind, 'lab');

    const teacherConflict = detectScheduleConflict(
      { day: 'الأحد', time: '09:00 - 10:30', labName: 'مخبر الكيمياء 1', teacher: 'أ. كريم' },
      existing
    );
    assert.equal(teacherConflict?.kind, 'teacher');

    const selfEdit = detectScheduleConflict(
      { day: 'الأحد', time: '08:00 - 10:00', labName: 'مخبر الفيزياء 1', teacher: 'أ. كريم' },
      existing,
      'res-1'
    );
    assert.equal(selfEdit, null);
  });
});

describe('evaluateActivityReadiness & unit conversions', () => {
  it('parses mass and volume units across kg/g/mg and l/ml/cl', () => {
    const kg = parseMeasuredQuantity('0.5 kg');
    assert.equal(kg?.family, 'mass');
    assert.equal(kg?.baseValue, 500);

    const cl = parseMeasuredQuantity('25 cl');
    assert.equal(cl?.family, 'volume');
    assert.equal(cl?.baseValue, 250);
  });

  it('computes ready status and exact stock deductions when inventory suffices', () => {
    const report = evaluateActivityReadiness(
      [{ name: 'مولد توتر مستمر', quantity: 2 }],
      [{ name: 'حمض كلور الماء', quantity: '250 ml' }],
      [{ id: 'eq1', name: 'مولد توتر مستمر', availableQuantity: 4, status: 'working' }],
      [{ id: 'ch1', nameAr: 'حمض كلور الماء', quantity: 1.5, unit: 'L', expiryDate: '2028-01-01' }],
      '2026-11-27'
    );

    assert.equal(report.status, 'ready');
    assert.equal(report.readinessPercent, 100);
    assert.equal(report.shortages.length, 0);
    assert.equal(report.stockDeductions.length, 1);
    assert.equal(report.stockDeductions[0].nextQty, 1.25);
  });

  it('blocks readiness and collects purchase shortages on expired, missing, or short stock', () => {
    const report = evaluateActivityReadiness(
      [{ name: 'راسم اهتزاز مهبطي', quantity: 3 }],
      [
        { name: 'نترات الفضة', quantity: '50 g' },
        { name: 'كاشف مفقود', quantity: '100 ml' },
      ],
      [{ id: 'eq1', name: 'راسم اهتزاز مهبطي', availableQuantity: 1, status: 'working' }],
      [{ id: 'ch1', nameAr: 'نترات الفضة', quantity: 200, unit: 'g', expiryDate: '2025-05-01' }],
      '2026-11-27'
    );

    assert.equal(report.status, 'blocked');
    assert.equal(report.readinessPercent, 0);
    assert.equal(report.shortages.length, 3);
    assert.equal(report.checks.some(c => c.status === 'expired'), true);
    assert.equal(report.checks.some(c => c.status === 'missing'), true);
    assert.equal(report.checks.some(c => c.status === 'shortage' && c.shortageAmount === 2), true);
  });
});
