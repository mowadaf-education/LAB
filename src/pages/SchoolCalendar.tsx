import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ArrowRight,
  Calendar as CalendarIcon,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  List,
  Search,
  X,
} from 'lucide-react';
import { cn } from '../lib/utils';
import {
  ARABIC_WEEKDAY_LABELS,
  SCHOOL_CALENDAR_CATEGORIES,
  SCHOOL_CALENDAR_CATEGORY_MAP,
  SCHOOL_CALENDAR_EVENTS,
  type SchoolCalendarCategoryId,
  type SchoolCalendarEvent,
  buildMonthGridDays,
  filterCalendarEvents,
  formatArabicFullDate,
  formatArabicMonthTitle,
  formatDurationLabel,
  getContrastTextColor,
  getEventsForDay,
  getEventsForMonth,
  getInclusiveDurationDays,
  toIsoDate,
} from '../data/schoolCalendarData';

type CalendarViewMode = 'month' | 'list';

const MAX_VISIBLE_DAY_EVENTS = 3;

export default function SchoolCalendar() {
  const navigate = useNavigate();

  const today = useMemo(() => {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth(),
      iso: toIsoDate(now.getFullYear(), now.getMonth(), now.getDate()),
    };
  }, []);

  const [viewYear, setViewYear] = useState<number>(today.year);
  const [viewMonth, setViewMonth] = useState<number>(today.month);
  const [viewMode, setViewMode] = useState<CalendarViewMode>(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'list' : 'month'
  );
  const [activeCategory, setActiveCategory] = useState<SchoolCalendarCategoryId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<SchoolCalendarEvent | null>(null);
  const [overflowDay, setOverflowDay] = useState<{ isoDate: string; events: SchoolCalendarEvent[] } | null>(
    null
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedEvent) {
          setSelectedEvent(null);
        } else if (overflowDay) {
          setOverflowDay(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedEvent, overflowDay]);

  const filteredEvents = useMemo(
    () => filterCalendarEvents(SCHOOL_CALENDAR_EVENTS, activeCategory, searchQuery),
    [activeCategory, searchQuery]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const ev of SCHOOL_CALENDAR_EVENTS) {
      counts[ev.categoryId] = (counts[ev.categoryId] || 0) + 1;
    }
    return counts;
  }, []);

  const monthTitle = useMemo(() => formatArabicMonthTitle(viewYear, viewMonth), [viewYear, viewMonth]);

  const gridDays = useMemo(
    () => buildMonthGridDays(viewYear, viewMonth, today.iso),
    [viewYear, viewMonth, today.iso]
  );

  const monthEvents = useMemo(
    () => getEventsForMonth(filteredEvents, viewYear, viewMonth),
    [filteredEvents, viewYear, viewMonth]
  );

  const isViewingTodayMonth = viewYear === today.year && viewMonth === today.month;

  const goToPreviousMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goToNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToToday = () => {
    setViewYear(today.year);
    setViewMonth(today.month);
  };

  const jumpToNearestEventMonth = (direction: 'prev' | 'next') => {
    const currentMonthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
    const sortedStarts = filteredEvents
      .map((e) => e.start.slice(0, 7))
      .filter((ym, idx, arr) => arr.indexOf(ym) === idx)
      .sort();

    if (sortedStarts.length === 0) return;

    const match =
      direction === 'next'
        ? sortedStarts.find((ym) => ym > currentMonthPrefix)
        : [...sortedStarts].reverse().find((ym) => ym < currentMonthPrefix);

    const target = match || sortedStarts[0];
    const [yStr, mStr] = target.split('-');
    setViewYear(Number(yStr));
    setViewMonth(Number(mStr) - 1);
  };

  const selectedCategory = selectedEvent ? SCHOOL_CALENDAR_CATEGORY_MAP[selectedEvent.categoryId] : null;
  const selectedDurationDays = selectedEvent
    ? getInclusiveDurationDays(selectedEvent.start, selectedEvent.end)
    : 1;

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-3 sm:px-6 pb-24 rtl font-sans" dir="rtl">
      <Helmet>
        <title>الرزنامة المدرسية والإدارية | الأرضية الرقمية للمخابر</title>
      </Helmet>

      {/* Header */}
      <header className="flex flex-col gap-5 border-b border-outline-variant/40 dark:border-outline-variant/20 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="الرجوع إلى الصفحة السابقة"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border border-outline-variant/50 dark:border-outline-variant/25 bg-surface-container-lowest dark:bg-dark-surface-container text-on-surface dark:text-dark-on-surface hover:border-primary/50 hover:text-primary transition-colors duration-150 shrink-0"
            >
              <ArrowRight size={20} />
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2.5">
                <CalendarDays size={22} className="text-primary dark:text-dark-primary shrink-0" />
                <h1 className="text-2xl sm:text-3xl font-bold text-on-surface dark:text-dark-on-surface text-balance">
                  الرزنامة المدرسية والإدارية
                </h1>
              </div>
              <p className="text-on-surface-variant dark:text-dark-on-surface/75 mt-1 text-sm sm:text-base">
                المواعيد الرسمية للاختبارات، الامتحانات الوطنية، العطل المدرسية، والحركات التنقلية في قطاع التربية الوطنية.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
            <span className="text-xs sm:text-sm font-semibold text-on-surface-variant dark:text-dark-on-surface/75 tabular-nums">
              {filteredEvents.length} حدث مطابق
            </span>
          </div>
        </div>

        {/* Search */}
        <div className="relative max-w-xl w-full">
          <Search
            size={18}
            aria-hidden="true"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث عن اختبار، عطلة، امتحان، حركة تنقلية أو تسجيل…"
            aria-label="بحث في أحداث الرزنامة"
            className="w-full min-h-[44px] pr-11 pl-11 py-2.5 rounded-xl border border-outline-variant/70 dark:border-outline-variant/30 bg-surface-container-lowest dark:bg-dark-surface-container text-on-surface dark:text-dark-on-surface placeholder:text-on-surface-variant/70 text-sm sm:text-base transition-colors duration-150 focus:border-primary focus:outline-none"
          />
          {searchQuery.trim() !== '' && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="مسح البحث"
              className="absolute left-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high dark:hover:bg-white/10 transition-colors"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </header>

      {/* Interactive 15-Category Filter Bar */}
      <section
        aria-label="تصفية أحداث الرزنامة حسب الفئة"
        className="bg-surface-container-lowest dark:bg-dark-surface-container rounded-2xl border border-outline-variant/50 dark:border-outline-variant/25 p-4"
      >
        <div role="group" aria-label="فئات الرزنامة" className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={activeCategory === 'all'}
            onClick={() => setActiveCategory('all')}
            className={cn(
              'min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-150 inline-flex items-center gap-2 border cursor-pointer',
              activeCategory === 'all'
                ? 'bg-primary text-on-primary border-primary dark:bg-dark-primary dark:text-dark-surface dark:border-dark-primary shadow-sm'
                : 'bg-surface-container-low dark:bg-white/[0.04] text-on-surface dark:text-dark-on-surface border-outline-variant/50 dark:border-white/10 hover:border-primary/50'
            )}
          >
            <span>إظهار الكل</span>
            <span className="text-[11px] opacity-80 tabular-nums">({SCHOOL_CALENDAR_EVENTS.length})</span>
          </button>

          {SCHOOL_CALENDAR_CATEGORIES.map((category) => {
            const isSelected = activeCategory === category.id;
            const contrastColor = getContrastTextColor(category.color);
            const count = categoryCounts[category.id] || 0;

            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveCategory((prev) => (prev === category.id ? 'all' : category.id))}
                style={
                  isSelected
                    ? {
                        backgroundColor: category.color,
                        borderColor: category.color,
                        color: contrastColor,
                      }
                    : undefined
                }
                className={cn(
                  'min-h-[36px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-150 inline-flex items-center gap-2 border cursor-pointer',
                  isSelected
                    ? 'shadow-sm'
                    : cn(
                        'bg-surface-container-low dark:bg-white/[0.04] text-on-surface dark:text-dark-on-surface border-outline-variant/50 dark:border-white/10 hover:border-primary/40',
                        activeCategory !== 'all' && 'opacity-55 hover:opacity-100'
                      )
                )}
              >
                <span
                  aria-hidden="true"
                  className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/10"
                  style={{
                    backgroundColor: isSelected ? contrastColor : category.color,
                  }}
                />
                <span>{category.label}</span>
                <span className="text-[11px] opacity-75 tabular-nums">({count})</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Calendar Container */}
      <section
        aria-label="التقويم التفاعلي"
        className="bg-surface-container-lowest dark:bg-dark-surface-container rounded-2xl border border-outline-variant/50 dark:border-outline-variant/25 p-4 sm:p-6 shadow-sm space-y-5"
      >
        {/* Calendar Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant/30 dark:border-white/10 pb-4">
          {/* Month Navigation */}
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded-xl border border-outline-variant/50 dark:border-white/15 overflow-hidden bg-surface-container-low dark:bg-white/[0.04]">
              <button
                type="button"
                onClick={goToPreviousMonth}
                aria-label="الشهر السابق"
                title="الشهر السابق"
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-on-surface dark:text-dark-on-surface hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer"
              >
                <ChevronRight size={19} />
              </button>
              <button
                type="button"
                onClick={goToNextMonth}
                aria-label="الشهر التالي"
                title="الشهر التالي"
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-on-surface dark:text-dark-on-surface hover:bg-primary/10 hover:text-primary border-r border-outline-variant/40 dark:border-white/10 transition-colors cursor-pointer"
              >
                <ChevronLeft size={19} />
              </button>
            </div>

            <button
              type="button"
              onClick={goToToday}
              disabled={isViewingTodayMonth}
              className={cn(
                'min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors',
                isViewingTodayMonth
                  ? 'opacity-45 cursor-not-allowed bg-surface-container-low dark:bg-white/[0.04] border-outline-variant/40 dark:border-white/10 text-on-surface-variant'
                  : 'bg-primary text-on-primary border-primary hover:opacity-90 cursor-pointer dark:bg-dark-primary dark:text-dark-surface dark:border-dark-primary'
              )}
            >
              اليوم
            </button>
          </div>

          {/* Current Month Title */}
          <div className="text-center">
            <h2 className="text-xl sm:text-2xl font-black text-primary dark:text-dark-primary">
              {monthTitle}
            </h2>
            <p className="text-xs text-on-surface-variant dark:text-dark-on-surface/70 tabular-nums mt-0.5">
              {monthEvents.length === 0
                ? 'لا توجد أحداث في هذا الشهر'
                : `${monthEvents.length} ${monthEvents.length === 1 ? 'حدث' : monthEvents.length === 2 ? 'حدثان' : monthEvents.length <= 10 ? 'أحداث' : 'حدثاً'} في هذا الشهر`}
            </p>
          </div>

          {/* View Switcher */}
          <div
            role="group"
            aria-label="طريقة عرض الرزنامة"
            className="inline-flex items-center rounded-xl border border-outline-variant/50 dark:border-white/15 p-1 bg-surface-container-low dark:bg-white/[0.04] self-start sm:self-auto"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'month'}
              onClick={() => setViewMode('month')}
              className={cn(
                'min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer',
                viewMode === 'month'
                  ? 'bg-primary text-on-primary dark:bg-dark-primary dark:text-dark-surface shadow-sm'
                  : 'text-on-surface-variant dark:text-dark-on-surface/75 hover:text-primary'
              )}
            >
              <CalendarIcon size={15} />
              <span>الشهر</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'list'}
              onClick={() => setViewMode('list')}
              className={cn(
                'min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer',
                viewMode === 'list'
                  ? 'bg-primary text-on-primary dark:bg-dark-primary dark:text-dark-surface shadow-sm'
                  : 'text-on-surface-variant dark:text-dark-on-surface/75 hover:text-primary'
              )}
            >
              <List size={15} />
              <span>القائمة</span>
            </button>
          </div>
        </div>

        {/* Month Grid View */}
        {viewMode === 'month' ? (
          <div className="overflow-x-auto pb-1">
            <div className="min-w-[680px] rounded-xl border border-outline-variant/50 dark:border-white/15 overflow-hidden">
              {/* Weekday Header */}
              <div className="grid grid-cols-7 bg-surface-container-low dark:bg-white/[0.04] border-b border-outline-variant/40 dark:border-white/15">
                {ARABIC_WEEKDAY_LABELS.map((dayName) => (
                  <div
                    key={dayName}
                    className="py-3 px-2 text-center text-xs sm:text-sm font-bold text-primary dark:text-dark-primary border-l last:border-l-0 border-outline-variant/30 dark:border-white/10"
                  >
                    {dayName}
                  </div>
                ))}
              </div>

              {/* Calendar Day Cells */}
              <div className="grid grid-cols-7">
                {gridDays.map((cell) => {
                  const dayEvents = getEventsForDay(filteredEvents, cell.isoDate);
                  const visibleDayEvents = dayEvents.slice(0, MAX_VISIBLE_DAY_EVENTS);
                  const hiddenCount = dayEvents.length - visibleDayEvents.length;

                  return (
                    <div
                      key={cell.isoDate}
                      className={cn(
                        'min-h-[124px] p-1.5 sm:p-2 border-b border-l border-outline-variant/30 dark:border-white/10 flex flex-col gap-1 transition-colors',
                        !cell.isCurrentMonth && 'bg-surface-container-low/40 dark:bg-black/20 opacity-55',
                        cell.isCurrentMonth && cell.isWeekend && 'bg-surface-container-low/65 dark:bg-white/[0.02]',
                        cell.isToday && 'bg-amber-50/70 dark:bg-amber-500/10'
                      )}
                    >
                      <div className="flex items-center justify-between px-0.5 mb-0.5">
                        <span
                          className={cn(
                            'text-xs sm:text-sm font-bold tabular-nums inline-flex items-center justify-center',
                            cell.isToday
                              ? 'w-7 h-7 rounded-full bg-primary text-on-primary dark:bg-dark-primary dark:text-dark-surface shadow-sm'
                              : 'text-on-surface dark:text-dark-on-surface'
                          )}
                        >
                          {cell.dayNumber}
                        </span>
                        {dayEvents.length > 0 && (
                          <span className="text-[10px] font-semibold text-on-surface-variant/75 dark:text-dark-on-surface/60 tabular-nums">
                            {dayEvents.length}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-col gap-1 flex-1">
                        {visibleDayEvents.map((ev) => {
                          const cat = SCHOOL_CALENDAR_CATEGORY_MAP[ev.categoryId];
                          const textColor = getContrastTextColor(cat.color);
                          return (
                            <button
                              key={`${cell.isoDate}-${ev.id}`}
                              type="button"
                              onClick={() => setSelectedEvent(ev)}
                              title={ev.title}
                              style={{
                                backgroundColor: cat.color,
                                color: textColor,
                              }}
                              className="w-full text-start px-2 py-1 rounded-md text-[11px] font-semibold leading-snug line-clamp-2 shadow-xs hover:brightness-105 hover:-translate-y-0.5 transition-all cursor-pointer"
                            >
                              {ev.title}
                            </button>
                          );
                        })}

                        {hiddenCount > 0 && (
                          <button
                            type="button"
                            onClick={() => setOverflowDay({ isoDate: cell.isoDate, events: dayEvents })}
                            className="mt-auto w-full text-center py-1 px-2 rounded-md text-[11px] font-bold bg-primary/10 text-primary dark:bg-dark-primary/15 dark:text-dark-primary hover:bg-primary/20 transition-colors cursor-pointer tabular-nums"
                          >
                            +{hiddenCount} أخرى
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* Agenda / List View */
          <div className="space-y-3">
            {monthEvents.length > 0 ? (
              <div className="divide-y divide-outline-variant/30 dark:divide-white/10 rounded-xl border border-outline-variant/40 dark:border-white/15 overflow-hidden">
                {monthEvents.map((ev) => {
                  const cat = SCHOOL_CALENDAR_CATEGORY_MAP[ev.categoryId];
                  const durationLabel = formatDurationLabel(ev.start, ev.end);
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => setSelectedEvent(ev)}
                      className="w-full text-start p-4 hover:bg-surface-container-low/70 dark:hover:bg-white/[0.04] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <span
                          aria-hidden="true"
                          className="w-3.5 h-3.5 rounded-full shrink-0 mt-1.5 border border-black/10"
                          style={{ backgroundColor: cat.color }}
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="text-xs font-bold text-on-surface-variant dark:text-dark-on-surface/75">
                            {cat.label}
                          </div>
                          <div className="text-sm sm:text-base font-bold text-on-surface dark:text-dark-on-surface leading-relaxed">
                            {ev.title}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap sm:flex-col sm:items-end gap-1.5 shrink-0 text-xs text-on-surface-variant dark:text-dark-on-surface/80 tabular-nums">
                        <span className="font-semibold text-on-surface dark:text-dark-on-surface">
                          {ev.end && ev.end !== ev.start ? `${ev.start} ← ${ev.end}` : ev.start}
                        </span>
                        <span className="inline-flex items-center gap-1 opacity-80">
                          <Clock size={12} />
                          <span>{durationLabel}</span>
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="py-12 px-4 text-center rounded-xl border border-dashed border-outline-variant/50 dark:border-white/15 space-y-4">
                <p className="text-sm sm:text-base font-semibold text-on-surface-variant dark:text-dark-on-surface/75">
                  لا توجد أحداث مطابقة مسجلة خلال شهر {monthTitle}.
                </p>
                {filteredEvents.length > 0 && (
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => jumpToNearestEventMonth('prev')}
                      className="min-h-[38px] px-4 py-1.5 rounded-lg border border-outline-variant/60 dark:border-white/15 text-xs sm:text-sm font-bold text-on-surface dark:text-dark-on-surface hover:border-primary/50 hover:text-primary transition-colors cursor-pointer"
                    >
                      أقرب شهر سابق به أحداث
                    </button>
                    <button
                      type="button"
                      onClick={() => jumpToNearestEventMonth('next')}
                      className="min-h-[38px] px-4 py-1.5 rounded-lg bg-primary text-on-primary dark:bg-dark-primary dark:text-dark-surface text-xs sm:text-sm font-bold hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      أقرب شهر قادم به أحداث
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Helpful Jump Strip when Month Grid is Empty */}
        {viewMode === 'month' && monthEvents.length === 0 && filteredEvents.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-container-low dark:bg-white/[0.04] border border-outline-variant/40 dark:border-white/10 px-4 py-3 text-xs sm:text-sm">
            <span className="text-on-surface-variant dark:text-dark-on-surface/80 font-medium">
              لا توجد أحداث مسجلة في شهر {monthTitle}.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => jumpToNearestEventMonth('prev')}
                className="px-3 py-1.5 rounded-lg border border-outline-variant/50 dark:border-white/15 font-bold hover:text-primary transition-colors cursor-pointer"
              >
                أقرب شهر سابق
              </button>
              <button
                type="button"
                onClick={() => jumpToNearestEventMonth('next')}
                className="px-3 py-1.5 rounded-lg bg-primary text-on-primary dark:bg-dark-primary dark:text-dark-surface font-bold hover:opacity-90 transition-opacity cursor-pointer"
              >
                أقرب شهر قادم
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Day Overflow Events Modal */}
      {overflowDay && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="day-events-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOverflowDay(null);
          }}
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div className="bg-surface-container-lowest dark:bg-dark-surface-container rounded-2xl border border-outline-variant/40 dark:border-white/15 max-w-lg w-full shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/30 dark:border-white/10">
              <h3 id="day-events-dialog-title" className="text-base sm:text-lg font-bold text-on-surface dark:text-dark-on-surface">
                أحداث يوم {formatArabicFullDate(overflowDay.isoDate)}
              </h3>
              <button
                type="button"
                onClick={() => setOverflowDay(null)}
                aria-label="إغلاق"
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-high dark:hover:bg-white/10 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4 max-h-[65vh] overflow-y-auto space-y-2">
              {overflowDay.events.map((ev) => {
                const cat = SCHOOL_CALENDAR_CATEGORY_MAP[ev.categoryId];
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => {
                      setOverflowDay(null);
                      setSelectedEvent(ev);
                    }}
                    className="w-full text-start p-3 rounded-xl border border-outline-variant/40 dark:border-white/10 hover:border-primary/50 bg-surface-container-low/50 dark:bg-white/[0.03] flex items-start gap-3 transition-colors cursor-pointer"
                  >
                    <span
                      aria-hidden="true"
                      className="w-3 h-3 rounded-full shrink-0 mt-1.5"
                      style={{ backgroundColor: cat.color }}
                    />
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-[11px] font-bold text-on-surface-variant dark:text-dark-on-surface/75">
                        {cat.label}
                      </div>
                      <div className="text-sm font-bold text-on-surface dark:text-dark-on-surface leading-snug">
                        {ev.title}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Event Detail Modal */}
      {selectedEvent && selectedCategory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-detail-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedEvent(null);
          }}
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div className="bg-surface-container-lowest dark:bg-dark-surface-container rounded-2xl border border-outline-variant/40 dark:border-white/15 max-w-lg w-full shadow-2xl overflow-hidden">
            <div className="h-2.5 w-full" style={{ backgroundColor: selectedCategory.color }} />

            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-on-surface-variant dark:text-dark-on-surface/85">
                  <span
                    aria-hidden="true"
                    className="w-3 h-3 rounded-full shrink-0 border border-black/10"
                    style={{ backgroundColor: selectedCategory.color }}
                  />
                  <span>{selectedCategory.label}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  aria-label="إغلاق النافذة"
                  className="min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-high dark:hover:bg-white/10 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <h3
                id="event-detail-dialog-title"
                className="text-lg sm:text-xl font-bold text-on-surface dark:text-dark-on-surface leading-relaxed"
              >
                {selectedEvent.title}
              </h3>

              <div className="rounded-xl bg-surface-container-low dark:bg-white/[0.04] border border-outline-variant/30 dark:border-white/10 p-4 space-y-2 text-sm text-on-surface dark:text-dark-on-surface">
                {selectedDurationDays > 1 && selectedEvent.end ? (
                  <>
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-bold text-on-surface-variant dark:text-dark-on-surface/75 shrink-0">
                        من:
                      </span>
                      <span className="font-semibold text-end">{formatArabicFullDate(selectedEvent.start)}</span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-bold text-on-surface-variant dark:text-dark-on-surface/75 shrink-0">
                        إلى:
                      </span>
                      <span className="font-semibold text-end">{formatArabicFullDate(selectedEvent.end)}</span>
                    </div>
                    <div className="flex items-start justify-between gap-3 pt-1 border-t border-outline-variant/25 dark:border-white/10">
                      <span className="font-bold text-on-surface-variant dark:text-dark-on-surface/75 shrink-0">
                        المدة:
                      </span>
                      <span className="font-bold text-primary dark:text-dark-primary tabular-nums">
                        {formatDurationLabel(selectedEvent.start, selectedEvent.end)}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-bold text-on-surface-variant dark:text-dark-on-surface/75 shrink-0">
                      التاريخ:
                    </span>
                    <span className="font-semibold text-end">{formatArabicFullDate(selectedEvent.start)}</span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="w-full min-h-[44px] rounded-xl bg-primary text-on-primary dark:bg-dark-primary dark:text-dark-surface font-bold text-sm hover:opacity-90 transition-opacity cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
