import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  FileDown,
  FileText,
  MinusCircle,
  Newspaper,
  Scale,
  Search,
  X,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { ROUTES } from '../config/routes';
import {
  BULLETIN_YEARS,
  OFFICIAL_BULLETIN_SPECIAL_DOCUMENTS,
  OFFICIAL_BULLETIN_YEARS,
  type BulletinAvailabilityFilter,
  type BulletinEdition,
  filterBulletinYearGroups,
  filterSpecialBulletinDocuments,
  getBulletinFileName,
  getBulletinSummaryStats,
} from '../data/officialBulletinData';

export default function OfficialBulletin() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [availability, setAvailability] = useState<BulletinAvailabilityFilter>('all');
  const [selectedYear, setSelectedYear] = useState<number | 'all'>('all');
  const [selectedEdition, setSelectedEdition] = useState<BulletinEdition | null>(null);

  const stats = useMemo(() => getBulletinSummaryStats(OFFICIAL_BULLETIN_YEARS), []);

  const visibleSpecialDocs = useMemo(
    () =>
      filterSpecialBulletinDocuments(OFFICIAL_BULLETIN_SPECIAL_DOCUMENTS, {
        availability,
        selectedYear,
        searchQuery,
      }),
    [availability, selectedYear, searchQuery]
  );

  const visibleGroups = useMemo(
    () =>
      filterBulletinYearGroups(OFFICIAL_BULLETIN_YEARS, {
        availability,
        selectedYear,
        searchQuery,
      }),
    [availability, selectedYear, searchQuery]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedEdition) {
        setSelectedEdition(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedEdition]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setAvailability('all');
    setSelectedYear('all');
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto px-4 sm:px-6 pb-24 rtl font-sans" dir="rtl">
      <Helmet>
        <title>النشرة الرسمية | الأرضية الرقمية للمخابر</title>
      </Helmet>

      {/* Header */}
      <header className="flex flex-col gap-5 border-b border-outline-variant/40 dark:border-outline-variant/20 pb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="الرجوع إلى الصفحة السابقة"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border border-outline-variant/50 dark:border-outline-variant/25 bg-surface-container-lowest dark:bg-dark-surface-container text-on-surface dark:text-dark-on-surface hover:border-primary/50 hover:text-primary transition-colors duration-150 shrink-0 cursor-pointer"
            >
              <ArrowRight size={20} />
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2.5">
                <Newspaper size={22} className="text-primary dark:text-dark-primary shrink-0" />
                <h1 className="text-2xl sm:text-3xl font-bold text-on-surface dark:text-dark-on-surface text-balance">
                  النشرة الرسمية
                </h1>
              </div>
              <p className="text-on-surface-variant dark:text-dark-on-surface/75 mt-1 text-sm sm:text-base">
                الأرشيف الشهري المباشر لأعداد النشرة الرسمية للتربية الوطنية (2003 – 2026) بصيغة PDF لكل عدد.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to={ROUTES.SCHOOL_LEGISLATION}
              className="min-h-[40px] px-4 py-2 rounded-xl border border-outline-variant/60 dark:border-white/15 bg-surface-container-lowest dark:bg-dark-surface-container text-xs sm:text-sm font-bold text-on-surface dark:text-dark-on-surface hover:border-primary/50 hover:text-primary transition-colors inline-flex items-center gap-2"
            >
              <Scale size={16} />
              <span>التشريع المدرسي</span>
            </Link>
          </div>
        </div>

        {/* Search, Availability & Year Filters */}
        <div className="flex flex-col gap-4 pt-1">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 max-w-xl">
              <Search
                size={18}
                aria-hidden="true"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث بالسنة، الشهر، أو رقم العدد (مثال: 2024، جانفي، 631)…"
                aria-label="بحث في النشرة الرسمية"
                className="w-full min-h-[44px] pr-11 pl-11 py-2.5 rounded-xl border border-outline-variant/70 dark:border-outline-variant/30 bg-surface-container-lowest dark:bg-dark-surface-container text-on-surface dark:text-dark-on-surface placeholder:text-on-surface-variant/70 text-sm sm:text-base transition-colors duration-150 focus:border-primary focus:outline-none"
              />
              {searchQuery.trim() !== '' && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="مسح البحث"
                  className="absolute left-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="sm:w-52">
              <label htmlFor="bulletin-year-select" className="sr-only">
                تصفية حسب السنة
              </label>
              <select
                id="bulletin-year-select"
                value={selectedYear === 'all' ? 'all' : String(selectedYear)}
                onChange={(e) =>
                  setSelectedYear(e.target.value === 'all' ? 'all' : Number(e.target.value))
                }
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-outline-variant/70 dark:border-outline-variant/30 bg-surface-container-lowest dark:bg-dark-surface-container text-on-surface dark:text-dark-on-surface text-sm font-semibold focus:border-primary focus:outline-none tabular-nums"
              >
                <option value="all">كل السنوات (2003 – 2026)</option>
                {BULLETIN_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    سنة {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div role="group" aria-label="تصفية حسب التوفر" className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                aria-pressed={availability === 'all'}
                onClick={() => setAvailability('all')}
                className={cn(
                  'min-h-[38px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors border cursor-pointer inline-flex items-center gap-2',
                  availability === 'all'
                    ? 'bg-primary text-on-primary border-primary dark:bg-dark-primary dark:text-dark-surface dark:border-dark-primary'
                    : 'bg-surface-container-lowest dark:bg-dark-surface-container text-on-surface dark:text-dark-on-surface border-outline-variant/60 dark:border-white/15 hover:border-primary/50'
                )}
              >
                <span>الكل</span>
                <span className="text-xs opacity-80 tabular-nums">({stats.totalSlots})</span>
              </button>

              <button
                type="button"
                aria-pressed={availability === 'available'}
                onClick={() => setAvailability('available')}
                className={cn(
                  'min-h-[38px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors border cursor-pointer inline-flex items-center gap-2',
                  availability === 'available'
                    ? 'bg-emerald-800 text-white border-emerald-800 dark:bg-emerald-700 dark:border-emerald-700'
                    : 'bg-surface-container-lowest dark:bg-dark-surface-container text-on-surface dark:text-dark-on-surface border-outline-variant/60 dark:border-white/15 hover:border-emerald-700/50'
                )}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0" aria-hidden="true" />
                <span>الأعداد المتوفرة (PDF)</span>
                <span className="text-xs opacity-80 tabular-nums">({stats.availableCount})</span>
              </button>

              <button
                type="button"
                aria-pressed={availability === 'unavailable'}
                onClick={() => setAvailability('unavailable')}
                className={cn(
                  'min-h-[38px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors border cursor-pointer inline-flex items-center gap-2',
                  availability === 'unavailable'
                    ? 'bg-slate-700 text-white border-slate-700 dark:bg-slate-600 dark:border-slate-600'
                    : 'bg-surface-container-lowest dark:bg-dark-surface-container text-on-surface dark:text-dark-on-surface border-outline-variant/60 dark:border-white/15 hover:border-outline/50'
                )}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full bg-slate-400 dark:bg-slate-500 shrink-0"
                  aria-hidden="true"
                />
                <span>غير متوفرة</span>
                <span className="text-xs opacity-80 tabular-nums">({stats.unavailableCount})</span>
              </button>
            </div>

            <div className="flex items-center gap-4 text-xs text-on-surface-variant dark:text-dark-on-surface/75">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-emerald-800 dark:bg-emerald-700 inline-block" />
                <span>رابط تحميل مباشر PDF</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-surface-container-high dark:bg-white/10 border border-outline-variant/60 inline-block" />
                <span>لا يوجد عدد لهذا الشهر</span>
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Special Foundational Texts & Monthly Years Archive */}
      {visibleGroups.length > 0 || visibleSpecialDocs.length > 0 ? (
        <div className="space-y-6">
          {visibleSpecialDocs.length > 0 && (
            <section
              aria-labelledby="bulletin-special-docs-heading"
              className="bg-surface-container-lowest dark:bg-dark-surface-container rounded-2xl border border-outline-variant/50 dark:border-white/15 p-5 sm:p-6 shadow-xs space-y-4"
            >
              <div className="flex items-center justify-between gap-3 border-b border-outline-variant/30 dark:border-white/10 pb-3">
                <h2
                  id="bulletin-special-docs-heading"
                  className="text-lg sm:text-xl font-black text-primary dark:text-dark-primary flex items-center gap-2"
                >
                  <BookOpen size={20} aria-hidden="true" />
                  <span>النصوص التشريعية المرجعية الأساسية</span>
                </h2>
                <span className="text-xs sm:text-sm font-semibold text-on-surface-variant dark:text-dark-on-surface/75 tabular-nums">
                  {visibleSpecialDocs.length} وثيقة مرجعية
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {visibleSpecialDocs.map((doc) => {
                  const fileName = getBulletinFileName(doc.pdfUrl);
                  return (
                    <a
                      key={doc.id}
                      href={doc.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`فتح ${doc.title} (${fileName})`}
                      className="min-h-[76px] px-5 py-4 rounded-xl border border-emerald-900/30 bg-emerald-800 dark:bg-emerald-700 text-white hover:bg-emerald-700 dark:hover:bg-emerald-600 transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:-translate-y-0.5 hover:shadow-sm group"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="text-base sm:text-lg font-bold leading-snug">
                          {doc.title}
                        </div>
                        <div className="text-xs sm:text-sm text-white/90">
                          {doc.subtitle}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-emerald-100/85 tabular-nums">
                          {doc.reference && <span>{doc.reference}</span>}
                          {doc.reference && <span aria-hidden="true">·</span>}
                          <span>{doc.year}</span>
                          {fileName && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono" dir="ltr">
                                {fileName}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="inline-flex items-center gap-2 shrink-0 text-xs sm:text-sm font-bold text-emerald-50">
                        <span>فتح الوثيقة (PDF)</span>
                        <FileDown
                          size={18}
                          className="shrink-0 group-hover:scale-110 transition-transform"
                          aria-hidden="true"
                        />
                      </div>
                    </a>
                  );
                })}
              </div>
            </section>
          )}

          {visibleGroups.map((group) => (
            <section
              key={group.year}
              aria-labelledby={`bulletin-year-${group.year}`}
              className="bg-surface-container-lowest dark:bg-dark-surface-container rounded-2xl border border-outline-variant/50 dark:border-white/15 p-5 sm:p-6 shadow-xs space-y-4"
            >
              <div className="flex items-center justify-between gap-3 border-b border-outline-variant/30 dark:border-white/10 pb-3">
                <h2
                  id={`bulletin-year-${group.year}`}
                  className="text-xl sm:text-2xl font-black text-primary dark:text-dark-primary tabular-nums"
                >
                  {group.year}
                </h2>
                <span className="text-xs sm:text-sm font-semibold text-on-surface-variant dark:text-dark-on-surface/75 tabular-nums">
                  {group.availableCount} / 12 عدداً متوفراً
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {group.editions.map((edition) => {
                  const fileName = getBulletinFileName(edition.pdfUrl);

                  if (edition.hasBulletin && edition.pdfUrl) {
                    return (
                      <a
                        key={edition.id}
                        href={edition.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`فتح النشرة الرسمية — ${edition.monthName} ${edition.year} (${fileName})`}
                        className="min-h-[68px] px-4 py-3 rounded-xl border border-emerald-900/30 bg-emerald-800 dark:bg-emerald-700 text-white hover:bg-emerald-700 dark:hover:bg-emerald-600 transition-all duration-150 flex items-center justify-between gap-2 hover:-translate-y-0.5 hover:shadow-sm group"
                      >
                        <div className="min-w-0">
                          <div className="text-sm sm:text-base font-bold truncate">{edition.monthName}</div>
                          <div className="text-[11px] text-white/85 tabular-nums mt-0.5">
                            {edition.year}/{String(edition.month).padStart(2, '0')}
                          </div>
                          {fileName && (
                            <div className="text-[10px] text-emerald-100/80 font-mono truncate mt-0.5" dir="ltr">
                              {fileName}
                            </div>
                          )}
                        </div>

                        <FileDown
                          size={18}
                          className="shrink-0 text-emerald-100 group-hover:scale-110 transition-transform"
                          aria-hidden="true"
                        />
                      </a>
                    );
                  }

                  return (
                    <button
                      key={edition.id}
                      type="button"
                      onClick={() => setSelectedEdition(edition)}
                      className="min-h-[68px] px-4 py-3 rounded-xl border text-start transition-all duration-150 flex items-center justify-between gap-2 cursor-pointer bg-surface-container-low dark:bg-white/[0.04] text-on-surface-variant dark:text-dark-on-surface/65 border-outline-variant/50 dark:border-white/10 hover:border-primary/40 hover:text-on-surface"
                    >
                      <div className="min-w-0">
                        <div className="text-sm sm:text-base font-bold truncate">{edition.monthName}</div>
                        <div className="text-[11px] text-on-surface-variant/75 tabular-nums mt-0.5">
                          {edition.year}/{String(edition.month).padStart(2, '0')}
                        </div>
                      </div>

                      <MinusCircle size={17} className="shrink-0 opacity-50" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="py-14 px-6 text-center rounded-2xl border border-dashed border-outline-variant/60 dark:border-white/15 bg-surface-container-lowest dark:bg-dark-surface-container space-y-4">
          <p className="text-base font-bold text-on-surface dark:text-dark-on-surface">
            لا توجد نشرات مطابقة لمعايير التصفية الحالية.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="min-h-[40px] px-5 py-2 rounded-xl bg-primary text-on-primary dark:bg-dark-primary dark:text-dark-surface text-sm font-bold hover:opacity-90 transition-opacity cursor-pointer"
          >
            إظهار جميع السنوات والنشرات
          </button>
        </div>
      )}

      {/* Unavailable / Edition Info Modal */}
      {selectedEdition && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="bulletin-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedEdition(null);
          }}
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div className="bg-surface-container-lowest dark:bg-dark-surface-container rounded-2xl border border-outline-variant/40 dark:border-white/15 max-w-md w-full shadow-2xl overflow-hidden">
            <div
              className={cn(
                'h-2.5 w-full',
                selectedEdition.hasBulletin ? 'bg-emerald-700' : 'bg-slate-400 dark:bg-slate-600'
              )}
            />

            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-on-surface-variant dark:text-dark-on-surface/85">
                  <FileText size={16} className="text-primary dark:text-dark-primary shrink-0" />
                  <span>النشرة الرسمية للتربية الوطنية</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedEdition(null)}
                  aria-label="إغلاق النافذة"
                  className="min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-high dark:hover:bg-white/10 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-1.5">
                <h3
                  id="bulletin-dialog-title"
                  className="text-lg sm:text-xl font-bold text-on-surface dark:text-dark-on-surface"
                >
                  عدد شهر {selectedEdition.monthName} {selectedEdition.year}
                </h3>
                <p className="text-sm font-semibold leading-relaxed text-on-surface-variant dark:text-dark-on-surface/75">
                  لا تتوفر نشرة رسمية صادرة لشهر {selectedEdition.monthName} {selectedEdition.year} ضمن الأرشيف الرقمي.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                {selectedEdition.pdfUrl ? (
                  <a
                    href={selectedEdition.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-h-[42px] px-4 py-2 rounded-xl bg-emerald-800 dark:bg-emerald-700 text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                  >
                    <span>فتح العدد (PDF)</span>
                    <ExternalLink size={15} />
                  </a>
                ) : (
                  <Link
                    to={ROUTES.SCHOOL_LEGISLATION}
                    onClick={() => setSelectedEdition(null)}
                    className="flex-1 min-h-[42px] px-4 py-2 rounded-xl border border-outline-variant/60 dark:border-white/15 bg-surface-container-low dark:bg-white/[0.04] text-on-surface dark:text-dark-on-surface font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 hover:border-primary/50 hover:text-primary transition-colors"
                  >
                    <Scale size={16} />
                    <span>تصفح التشريع المدرسي</span>
                  </Link>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedEdition(null)}
                className="w-full min-h-[42px] rounded-xl bg-primary text-on-primary dark:bg-dark-primary dark:text-dark-surface font-bold text-sm hover:opacity-90 transition-opacity cursor-pointer"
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
