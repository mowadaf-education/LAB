import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, BookOpen, Building2, ExternalLink, Landmark, Search, X } from 'lucide-react';
import { cn } from '../lib/utils';
import {
  IMPORTANT_LINK_CATEGORIES,
  type ImportantLinkCategoryId,
  filterImportantLinkCategories,
} from '../data/importantLinksData';

const CATEGORY_ICONS: Record<ImportantLinkCategoryId, typeof Landmark> = {
  national_institutions: Landmark,
  ministries: Building2,
  national_education: BookOpen,
};

export default function ImportantLinks() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ImportantLinkCategoryId | 'all'>('all');

  const totalLinksCount = useMemo(
    () => IMPORTANT_LINK_CATEGORIES.reduce((sum, cat) => sum + cat.links.length, 0),
    []
  );

  const visibleCategories = useMemo(
    () => filterImportantLinkCategories(IMPORTANT_LINK_CATEGORIES, activeCategory, searchQuery),
    [activeCategory, searchQuery]
  );

  const visibleCount = useMemo(
    () => visibleCategories.reduce((sum, cat) => sum + cat.links.length, 0),
    [visibleCategories]
  );

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveCategory('all');
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto px-4 sm:px-6 pb-24 rtl font-sans" dir="rtl">
      <Helmet>
        <title>مواقع مفيدة | الأرضية الرقمية للمخابر</title>
      </Helmet>

      {/* Header */}
      <header className="flex flex-col gap-5 border-b border-outline-variant/40 dark:border-outline-variant/20 pb-6">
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
            <h1 className="text-2xl sm:text-3xl font-bold text-on-surface dark:text-dark-on-surface text-balance">
              مواقع مفيدة
            </h1>
            <p className="text-on-surface-variant dark:text-dark-on-surface/75 mt-1 text-sm sm:text-base">
              دليل رسمي للمؤسسات الوطنية، الوزارات، وهيئات قطاع التربية الوطنية في الجزائر.
            </p>
          </div>
        </div>

        {/* Search & Interactive Category Filters */}
        <div className="flex flex-col gap-4 pt-1">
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
              placeholder="ابحث باسم الوزارة أو المؤسسة أو النطاق…"
              aria-label="بحث في المواقع"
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

          <div
            role="group"
            aria-label="التصنيفات"
            className="flex items-center gap-2 overflow-x-auto pb-1"
          >
            <button
              type="button"
              aria-pressed={activeCategory === 'all'}
              onClick={() => setActiveCategory('all')}
              className={cn(
                'min-h-[40px] px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 inline-flex items-center gap-2 border',
                activeCategory === 'all'
                  ? 'bg-primary text-on-primary border-primary dark:bg-dark-primary dark:text-dark-surface dark:border-dark-primary'
                  : 'bg-surface-container-lowest dark:bg-dark-surface-container text-on-surface dark:text-dark-on-surface border-outline-variant/60 dark:border-outline-variant/25 hover:border-primary/50 hover:text-primary'
              )}
            >
              <span>الكل</span>
              <span className="text-xs opacity-80 tabular-nums">({totalLinksCount})</span>
            </button>

            {IMPORTANT_LINK_CATEGORIES.map((category) => {
              const isSelected = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveCategory(category.id)}
                  className={cn(
                    'min-h-[40px] px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 inline-flex items-center gap-2 border',
                    isSelected
                      ? 'bg-primary text-on-primary border-primary dark:bg-dark-primary dark:text-dark-surface dark:border-dark-primary'
                      : 'bg-surface-container-lowest dark:bg-dark-surface-container text-on-surface dark:text-dark-on-surface border-outline-variant/60 dark:border-outline-variant/25 hover:border-primary/50 hover:text-primary'
                  )}
                >
                  <span>{category.title}</span>
                  <span className="text-xs opacity-80 tabular-nums">({category.links.length})</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Categories & Links Grid */}
      {visibleCount > 0 ? (
        <div className="space-y-10">
          {visibleCategories.map((category) => {
            const CategoryIcon = CATEGORY_ICONS[category.id];
            return (
              <section key={category.id} aria-labelledby={`cat-${category.id}`} className="space-y-4">
                <div className="flex items-center gap-3">
                  <h2
                    id={`cat-${category.id}`}
                    className="text-lg sm:text-xl font-bold text-on-surface dark:text-dark-on-surface whitespace-nowrap"
                  >
                    {category.title}
                  </h2>
                  <div className="flex-1 h-px bg-outline-variant/40 dark:bg-outline-variant/20" />
                  <span className="text-xs sm:text-sm text-on-surface-variant dark:text-dark-on-surface/70 tabular-nums whitespace-nowrap">
                    {category.links.length} موقع
                  </span>
                </div>

                <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {category.links.map((item) => (
                    <li key={item.id} className="h-full">
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group h-full min-h-[72px] flex items-center gap-3.5 p-4 rounded-xl border border-outline-variant/60 dark:border-outline-variant/25 bg-surface-container-lowest dark:bg-dark-surface-container hover:border-primary/60 dark:hover:border-dark-primary/60 hover:shadow-ambient motion-safe:hover:-translate-y-0.5 transition-all duration-150"
                      >
                        <span
                          aria-hidden="true"
                          className="w-10 h-10 rounded-lg bg-primary/10 dark:bg-dark-primary/15 text-primary dark:text-dark-primary flex items-center justify-center shrink-0 transition-colors duration-150 group-hover:bg-primary group-hover:text-on-primary dark:group-hover:bg-dark-primary dark:group-hover:text-dark-surface"
                        >
                          <CategoryIcon size={20} />
                        </span>

                        <div className="flex-1 min-w-0">
                          <span className="block font-semibold text-sm sm:text-[15px] leading-snug text-on-surface dark:text-dark-on-surface group-hover:text-primary dark:group-hover:text-dark-primary transition-colors">
                            {item.title}
                          </span>
                          <span
                            dir="ltr"
                            className="block text-right font-mono text-xs text-on-surface-variant dark:text-dark-on-surface/70 truncate mt-0.5"
                          >
                            {item.domain}
                          </span>
                        </div>

                        <ExternalLink
                          size={16}
                          aria-hidden="true"
                          className="shrink-0 text-on-surface-variant/70 group-hover:text-primary dark:group-hover:text-dark-primary transition-colors"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="py-14 px-6 text-center rounded-2xl border border-outline-variant/50 dark:border-outline-variant/25 bg-surface-container-low dark:bg-dark-surface-container space-y-4">
          <p className="text-on-surface dark:text-dark-on-surface font-medium">
            لا توجد نتائج مطابقة لبحثك. جرّب كلمة أخرى.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="min-h-[40px] px-4 py-2 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            إعادة ضبط البحث
          </button>
        </div>
      )}
    </div>
  );
}
