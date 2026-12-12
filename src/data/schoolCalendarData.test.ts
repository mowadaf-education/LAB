import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SCHOOL_CALENDAR_CATEGORIES,
  SCHOOL_CALENDAR_CATEGORY_MAP,
  SCHOOL_CALENDAR_EVENTS,
  buildMonthGridDays,
  filterCalendarEvents,
  formatDurationLabel,
  getContrastTextColor,
  getEventsForDay,
  getEventsForMonth,
  getInclusiveDurationDays,
} from './schoolCalendarData';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

test('schoolCalendarData defines all 15 categories and 113 official calendar events', () => {
  assert.equal(SCHOOL_CALENDAR_CATEGORIES.length, 15);
  assert.equal(SCHOOL_CALENDAR_EVENTS.length, 113);
});

test('schoolCalendarData validates dates, category references, and WCAG contrast text for every event', () => {
  const ids = new Set<string>();
  for (const ev of SCHOOL_CALENDAR_EVENTS) {
    assert.ok(!ids.has(ev.id), `Duplicate event id: ${ev.id}`);
    ids.add(ev.id);
    assert.match(ev.start, ISO_DATE_RE);
    if (ev.end) {
      assert.match(ev.end, ISO_DATE_RE);
      assert.ok(ev.end >= ev.start, `Event end < start: ${ev.id}`);
    }
    assert.ok(ev.title.trim().length > 0);
    assert.ok(SCHOOL_CALENDAR_CATEGORY_MAP[ev.categoryId]);
  }

  assert.equal(getContrastTextColor('#FFD700'), '#111827');
  assert.equal(getContrastTextColor('#00CED1'), '#111827');
  assert.equal(getContrastTextColor('#8B0000'), '#ffffff');
  assert.equal(getContrastTextColor('#006400'), '#ffffff');
});

test('schoolCalendarData computes inclusive duration and Arabic duration labels accurately', () => {
  assert.equal(getInclusiveDurationDays('2026-07-09'), 1);
  assert.equal(formatDurationLabel('2026-07-09'), 'يوم واحد');

  assert.equal(getInclusiveDurationDays('2026-06-22', '2026-06-23'), 2);
  assert.equal(formatDurationLabel('2026-06-22', '2026-06-23'), 'يومان');

  assert.equal(getInclusiveDurationDays('2026-12-06', '2026-12-10'), 5);
  assert.equal(formatDurationLabel('2026-12-06', '2026-12-10'), '5 أيام');

  assert.equal(getInclusiveDurationDays('2026-12-18', '2027-01-03'), 17);
  assert.equal(formatDurationLabel('2026-12-18', '2027-01-03'), '17 يوماً');
});

test('schoolCalendarData builds Sunday-first RTL month grids and resolves overlapping month/day events', () => {
  const dec2026 = buildMonthGridDays(2026, 11, '2026-12-10');
  assert.equal(dec2026.length, 35);
  assert.equal(dec2026[0].isoDate, '2026-11-29');
  assert.equal(dec2026[0].isCurrentMonth, false);
  assert.equal(dec2026.find((d) => d.isoDate === '2026-12-10')?.isToday, true);
  assert.equal(dec2026.find((d) => d.isoDate === '2026-12-04')?.isWeekend, true);

  const decEvents = getEventsForMonth(SCHOOL_CALENDAR_EVENTS, 2026, 11);
  assert.ok(decEvents.some((e) => e.id === 'ex-13'));
  assert.ok(decEvents.some((e) => e.id === 'hol-12'));

  const jan2027Events = getEventsForMonth(SCHOOL_CALENDAR_EVENTS, 2027, 0);
  assert.ok(jan2027Events.some((e) => e.id === 'hol-12'));

  const dec10Events = getEventsForDay(SCHOOL_CALENDAR_EVENTS, '2026-12-10');
  assert.ok(dec10Events.some((e) => e.id === 'ex-13'));
});

test('schoolCalendarData filters events by category and normalized Arabic search query', () => {
  const holidays = filterCalendarEvents(SCHOOL_CALENDAR_EVENTS, 'holidays', '');
  assert.ok(holidays.length > 0);
  assert.ok(holidays.every((e) => e.categoryId === 'holidays'));

  const bac = filterCalendarEvents(SCHOOL_CALENDAR_EVENTS, 'all', 'البكالوريا');
  assert.ok(bac.length >= 3);
});
