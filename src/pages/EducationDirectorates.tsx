import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Building2,
  Compass,
  ExternalLink,
  Globe,
  GraduationCap,
  Landmark,
  Layers,
  Mail,
  Map as MapIcon,
  MapPin,
  Network,
  Phone,
  Printer,
  RefreshCw,
  RotateCcw,
  Ruler,
  Scale,
  Search,
  ShieldCheck,
  Trophy,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { cn } from '../lib/utils';
import {
  DIRECTORATE_LEGAL_BASIS,
  DIRECTORATE_ORGANIZATION_MODELS,
  DIRECTORATE_TASKS,
  EDUCATION_DIRECTORATES_LINKS,
  WILAYA_DIRECTORATES,
  WILAYA_REGIONS,
  type DirectorateOrganizationModel,
  type DirectorateTaskIconKey,
  type WilayaRegion,
  filterDirectorateTasks,
  filterOrganizationModels,
  filterWilayaDirectorates,
  findOrganizationModelByWilaya,
  getDirectoratesSummary,
} from '../data/educationDirectoratesData';
import {
  ALGERIA_MAP_VIEWBOX,
  EDUCATION_DIRECTORATES_MAP_PATHS,
} from '../data/educationDirectoratesMapPaths';

type ActiveSectionTab = 'map' | 'tasks' | 'organization';

const TASK_ICON_MAP: Record<DirectorateTaskIconKey, typeof GraduationCap> = {
  graduation: GraduationCap,
  building: Building2,
  map: MapIcon,
  chart: BarChart3,
  ruler: Ruler,
  book: BookOpen,
  users: Users,
  award: Award,
  compass: Compass,
  refresh: RefreshCw,
  search: Search,
  trophy: Trophy,
  shield: ShieldCheck,
};

export default function EducationDirectorates() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<ActiveSectionTab>('map');

  // Interactive Map & Wilaya Directory State
  const [wilayaQuery, setWilayaQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<WilayaRegion | 'all'>('all');
  const [selectedWilayaCode, setSelectedWilayaCode] = useState<string>('05');
  const [hoveredWilayaCode, setHoveredWilayaCode] = useState<string | null>(null);
  const [mapZoom, setMapZoom] = useState<number>(1);

  // Tasks Filter State
  const [taskQuery, setTaskQuery] = useState('');

  // Organization Model State
  const [selectedModelId, setSelectedModelId] = useState<DirectorateOrganizationModel['id']>('model-1');
  const [orgQuery, setOrgQuery] = useState('');

  const summary = useMemo(() => getDirectoratesSummary(WILAYA_DIRECTORATES), []);

  const wilayaByCode = useMemo(
    () => new Map(WILAYA_DIRECTORATES.map((item) => [item.code, item])),
    []
  );

  const filteredWilayas = useMemo(
    () =>
      filterWilayaDirectorates(WILAYA_DIRECTORATES, {
        searchQuery: wilayaQuery,
        region: selectedRegion,
      }),
    [wilayaQuery, selectedRegion]
  );

  const filteredWilayaCodes = useMemo(
    () => new Set(filteredWilayas.map((item) => item.code)),
    [filteredWilayas]
  );

  const filteredTasks = useMemo(
    () => filterDirectorateTasks(DIRECTORATE_TASKS, taskQuery),
    [taskQuery]
  );

  const selectedWilaya = useMemo(
    () => wilayaByCode.get(selectedWilayaCode) ?? WILAYA_DIRECTORATES[0],
    [wilayaByCode, selectedWilayaCode]
  );

  const selectedWilayaOrgModel = useMemo(
    () => findOrganizationModelByWilaya(selectedWilaya.code),
    [selectedWilaya.code]
  );

  const hoveredWilaya = useMemo(
    () => (hoveredWilayaCode ? wilayaByCode.get(hoveredWilayaCode) ?? null : null),
    [wilayaByCode, hoveredWilayaCode]
  );

  const matchingModels = useMemo(
    () => filterOrganizationModels(DIRECTORATE_ORGANIZATION_MODELS, orgQuery),
    [orgQuery]
  );

  const activeModel = useMemo(() => {
    const exactMatch = matchingModels.find((m) => m.id === selectedModelId);
    if (exactMatch) return exactMatch;
    if (matchingModels.length > 0) return matchingModels[0];
    return null;
  }, [matchingModels, selectedModelId]);

  const handleZoomIn = () => setMapZoom((prev) => Math.min(2.2, Number((prev + 0.25).toFixed(2))));
  const handleZoomOut = () => setMapZoom((prev) => Math.max(1, Number((prev - 0.25).toFixed(2))));
  const handleResetZoom = () => setMapZoom(1);

  const handleOpenOrgModelForWilaya = (modelId: DirectorateOrganizationModel['id']) => {
    setOrgQuery('');
    setSelectedModelId(modelId);
    setActiveTab('organization');
  };

  const handleInspectWilayaOnMap = (wilayaCode: string) => {
    setSelectedWilayaCode(wilayaCode);
    setActiveTab('map');
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto px-4 sm:px-6 pb-24 rtl font-sans" dir="rtl">
      <Helmet>
        <title>مديريات التربية | الأرضية الرقمية للمخابر</title>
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
                <Landmark size={22} className="text-primary dark:text-dark-primary shrink-0" />
                <h1 className="text-2xl sm:text-3xl font-bold text-on-surface dark:text-dark-on-surface text-balance">
                  مديريات التربية
                </h1>
              </div>
              <p className="text-on-surface-variant dark:text-dark-on-surface/75 mt-1 text-sm sm:text-base">
                الدليل الرسمي لمديريات التربية عبر الولايات الـ 58، مهامها القانونية (المرسوم التنفيذي 90-174)، وتنظيم مصالحها ومكاتبها.
              </p>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-on-surface-variant dark:text-dark-on-surface/70 mt-2 tabular-nums">
                <span>{summary.totalWilayas} مديرية ولائية</span>
                <span aria-hidden="true">·</span>
                <span>{summary.totalTasks} مهمة تنظيمية</span>
                <span aria-hidden="true">·</span>
                <span>{summary.totalModels} نماذج هيكلية</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={EDUCATION_DIRECTORATES_LINKS.map}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-outline-variant/60 dark:border-white/15 bg-surface-container-lowest dark:bg-dark-surface-container text-xs font-bold text-on-surface dark:text-dark-on-surface hover:border-primary/50 hover:text-primary transition-colors inline-flex items-center gap-2"
            >
              <span>البوابة الرسمية على موقع الوزارة</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* 3 Workspace Section Tabs */}
        <div
          role="tablist"
          aria-label="أقسام مديريات التربية"
          className="flex flex-wrap items-center gap-2 pt-1"
        >
          <button
            type="button"
            role="tab"
            id="tab-directorates-map"
            aria-selected={activeTab === 'map'}
            aria-controls="panel-directorates-map"
            onClick={() => setActiveTab('map')}
            className={cn(
              'min-h-[42px] px-4 py-2 rounded-xl text-sm font-bold transition-colors border cursor-pointer inline-flex items-center gap-2',
              activeTab === 'map'
                ? 'bg-primary text-on-primary border-primary dark:bg-dark-primary dark:text-dark-surface dark:border-dark-primary'
                : 'bg-surface-container-lowest dark:bg-dark-surface-container text-on-surface dark:text-dark-on-surface border-outline-variant/60 dark:border-white/15 hover:border-primary/50'
            )}
          >
            <MapIcon size={17} aria-hidden="true" />
            <span>خريطة مديريات التربية</span>
          </button>

          <button
            type="button"
            role="tab"
            id="tab-directorates-tasks"
            aria-selected={activeTab === 'tasks'}
            aria-controls="panel-directorates-tasks"
            onClick={() => setActiveTab('tasks')}
            className={cn(
              'min-h-[42px] px-4 py-2 rounded-xl text-sm font-bold transition-colors border cursor-pointer inline-flex items-center gap-2',
              activeTab === 'tasks'
                ? 'bg-primary text-on-primary border-primary dark:bg-dark-primary dark:text-dark-surface dark:border-dark-primary'
                : 'bg-surface-container-lowest dark:bg-dark-surface-container text-on-surface dark:text-dark-on-surface border-outline-variant/60 dark:border-white/15 hover:border-primary/50'
            )}
          >
            <Scale size={17} aria-hidden="true" />
            <span>مهام مديريات التربية</span>
          </button>

          <button
            type="button"
            role="tab"
            id="tab-directorates-organization"
            aria-selected={activeTab === 'organization'}
            aria-controls="panel-directorates-organization"
            onClick={() => setActiveTab('organization')}
            className={cn(
              'min-h-[42px] px-4 py-2 rounded-xl text-sm font-bold transition-colors border cursor-pointer inline-flex items-center gap-2',
              activeTab === 'organization'
                ? 'bg-primary text-on-primary border-primary dark:bg-dark-primary dark:text-dark-surface dark:border-dark-primary'
                : 'bg-surface-container-lowest dark:bg-dark-surface-container text-on-surface dark:text-dark-on-surface border-outline-variant/60 dark:border-white/15 hover:border-primary/50'
            )}
          >
            <Network size={17} aria-hidden="true" />
            <span>تنظيم مصالح مديريات التربية</span>
          </button>
        </div>
      </header>

      {/* TAB 1: Interactive Map & 58-Wilaya Directory */}
      {activeTab === 'map' && (
        <section
          id="panel-directorates-map"
          role="tabpanel"
          aria-labelledby="tab-directorates-map"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* SVG Map Canvas (7 cols) */}
          <div className="lg:col-span-7 bg-surface-container-lowest dark:bg-dark-surface-container rounded-2xl border border-outline-variant/50 dark:border-white/15 p-4 sm:p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/30 dark:border-white/10 pb-3">
              <div>
                <h2 className="text-lg font-black text-on-surface dark:text-dark-on-surface">
                  الخريطة التفاعلية لمديريات التربية (58 ولاية)
                </h2>
                <p className="text-xs text-on-surface-variant dark:text-dark-on-surface/75 mt-0.5">
                  انقر على أي ولاية أو مرّر المؤشر لعرض بيانات المديرية الولائية ونموذجها التنظيمي
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleZoomIn}
                  aria-label="تكبير الخريطة"
                  className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg border border-outline-variant/60 dark:border-white/15 bg-surface-container-low dark:bg-white/[0.04] text-on-surface dark:text-dark-on-surface hover:border-primary/50 cursor-pointer"
                >
                  <ZoomIn size={16} />
                </button>
                <button
                  type="button"
                  onClick={handleZoomOut}
                  aria-label="تصغير الخريطة"
                  className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg border border-outline-variant/60 dark:border-white/15 bg-surface-container-low dark:bg-white/[0.04] text-on-surface dark:text-dark-on-surface hover:border-primary/50 cursor-pointer"
                >
                  <ZoomOut size={16} />
                </button>
                <button
                  type="button"
                  onClick={handleResetZoom}
                  aria-label="إعادة ضبط التكبير"
                  className="min-h-[36px] px-2.5 inline-flex items-center gap-1 rounded-lg border border-outline-variant/60 dark:border-white/15 bg-surface-container-low dark:bg-white/[0.04] text-xs font-bold text-on-surface dark:text-dark-on-surface hover:border-primary/50 cursor-pointer tabular-nums"
                >
                  <RotateCcw size={13} />
                  <span>{Math.round(mapZoom * 100)}%</span>
                </button>
              </div>
            </div>

            {/* Live hovered / active wilaya status bar above SVG */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-surface-container-low dark:bg-white/[0.04] border border-outline-variant/40 dark:border-white/10 text-xs sm:text-sm">
              <div className="flex items-center gap-2 font-bold text-on-surface dark:text-dark-on-surface">
                <MapPin size={16} className="text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span className="tabular-nums">
                  {(hoveredWilaya ?? selectedWilaya).code}
                </span>
                <span aria-hidden="true">·</span>
                <span>{(hoveredWilaya ?? selectedWilaya).directorateNameAr}</span>
              </div>
              <span className="text-xs font-medium text-on-surface-variant dark:text-dark-on-surface/70">
                {(hoveredWilaya ?? selectedWilaya).region}
              </span>
            </div>

            {/* Responsive Interactive SVG Viewport */}
            <div className="relative overflow-auto rounded-xl border border-outline-variant/40 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/50 p-2 sm:p-4 max-h-[540px]">
              <div
                className="mx-auto transition-transform duration-150 origin-center"
                style={{ width: `${Math.round(mapZoom * 100)}%`, minWidth: '100%' }}
              >
                <svg
                  viewBox={ALGERIA_MAP_VIEWBOX}
                  role="img"
                  aria-label="خريطة مديريات التربية بالجزائر - 58 ولاية"
                  className="w-full h-auto select-none"
                >
                  {EDUCATION_DIRECTORATES_MAP_PATHS.map((geom) => {
                    const wilaya = wilayaByCode.get(geom.code);
                    if (!wilaya) return null;
                    const isSelected = selectedWilayaCode === geom.code;
                    const isHovered = hoveredWilayaCode === geom.code;
                    const isFilteredMatch = filteredWilayaCodes.has(geom.code);

                    let fillClass =
                      'fill-emerald-600/85 hover:fill-emerald-700 dark:fill-emerald-700/80 dark:hover:fill-emerald-500';
                    if (!isFilteredMatch) {
                      fillClass =
                        'fill-slate-300/70 hover:fill-slate-400 dark:fill-slate-700/60 dark:hover:fill-slate-600';
                    }
                    if (isHovered) {
                      fillClass = 'fill-emerald-700 dark:fill-emerald-500';
                    }
                    if (isSelected) {
                      fillClass = 'fill-emerald-900 dark:fill-emerald-400';
                    }

                    return (
                      <g
                        key={geom.code}
                        onClick={() => setSelectedWilayaCode(geom.code)}
                        onMouseEnter={() => setHoveredWilayaCode(geom.code)}
                        onMouseLeave={() => setHoveredWilayaCode(null)}
                        className="cursor-pointer focus:outline-none"
                        role="button"
                        tabIndex={0}
                        aria-label={`${wilaya.code} ${wilaya.directorateNameAr}`}
                        aria-pressed={isSelected}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedWilayaCode(geom.code);
                          }
                        }}
                      >
                        <path
                          d={geom.d}
                          strokeWidth={isSelected ? 2.2 : 1.15}
                          className={cn(
                            'stroke-white dark:stroke-slate-900 transition-colors duration-150',
                            fillClass
                          )}
                        >
                          <title>{`${wilaya.code} · ${wilaya.directorateNameAr}`}</title>
                        </path>
                        {geom.pin && (
                          <circle
                            cx={geom.pin.x}
                            cy={geom.pin.y}
                            r={isSelected ? 5.2 : 3.8}
                            className={cn(
                              'stroke-white dark:stroke-slate-950 stroke-[1.2] transition-all pointer-events-none',
                              wilaya.contact
                                ? 'fill-amber-400 dark:fill-amber-300'
                                : isSelected
                                  ? 'fill-white dark:fill-slate-950'
                                  : 'fill-rose-400 dark:fill-rose-300'
                            )}
                          />
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Map Legend */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-on-surface-variant dark:text-dark-on-surface/75 pt-1">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-emerald-600 inline-block" />
                  <span>ولاية مطابقة للبحث</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-emerald-900 dark:bg-emerald-400 inline-block" />
                  <span>الولاية المحددة</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400 inline-block" />
                  <span>موقع مديرية التربية (37 نقطة مرجعية)</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right Panel: Selected Directorate Card + Searchable Directory (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            {/* Selected Wilaya Detail Card */}
            <div className="bg-surface-container-lowest dark:bg-dark-surface-container rounded-2xl border border-outline-variant/50 dark:border-white/15 p-5 shadow-xs space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-outline-variant/30 dark:border-white/10 pb-3.5">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    ولاية رقم {selectedWilaya.code} · {selectedWilaya.region}
                    {selectedWilayaOrgModel ? ` · ${selectedWilayaOrgModel.label}` : ''}
                  </div>
                  <h2 className="text-lg sm:text-xl font-black text-on-surface dark:text-dark-on-surface">
                    {selectedWilaya.directorateNameAr}
                  </h2>
                </div>
                <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 flex items-center justify-center font-black text-base tabular-nums shrink-0">
                  {selectedWilaya.code}
                </div>
              </div>

              {selectedWilaya.contact ? (
                <div className="space-y-2.5 text-sm">
                  <div className="flex items-start gap-2.5 text-on-surface dark:text-dark-on-surface">
                    <MapPin size={16} className="text-primary mt-0.5 shrink-0" />
                    <span>
                      <span className="font-bold">العنوان: </span>
                      {selectedWilaya.contact.address}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 text-on-surface dark:text-dark-on-surface">
                    <Phone size={16} className="text-primary shrink-0" />
                    <span className="font-bold">الهاتف:</span>
                    <a
                      href={`tel:${selectedWilaya.contact.phone}`}
                      dir="ltr"
                      className="font-mono text-primary hover:underline tabular-nums"
                    >
                      {selectedWilaya.contact.phone}
                    </a>
                  </div>
                  <div className="flex items-center gap-2.5 text-on-surface dark:text-dark-on-surface">
                    <Printer size={16} className="text-primary shrink-0" />
                    <span className="font-bold">الفاكس:</span>
                    <span dir="ltr" className="font-mono tabular-nums">
                      {selectedWilaya.contact.fax}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 text-on-surface dark:text-dark-on-surface">
                    <Globe size={16} className="text-primary shrink-0" />
                    <span className="font-bold">الموقع الإلكتروني:</span>
                    <a
                      href={selectedWilaya.contact.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      dir="ltr"
                      className="font-mono text-primary hover:underline truncate"
                    >
                      {selectedWilaya.contact.websiteLabel}
                    </a>
                  </div>
                  <div className="flex items-center gap-2.5 text-on-surface dark:text-dark-on-surface">
                    <Mail size={16} className="text-primary shrink-0" />
                    <span className="font-bold">البريد الإلكتروني:</span>
                    <a
                      href={`mailto:${selectedWilaya.contact.email}`}
                      dir="ltr"
                      className="font-mono text-primary hover:underline truncate"
                    >
                      {selectedWilaya.contact.email}
                    </a>
                  </div>
                </div>
              ) : (
                <p className="text-xs sm:text-sm leading-relaxed text-on-surface-variant dark:text-dark-on-surface/75">
                  تندرج {selectedWilaya.directorateNameAr} تحت سلطة وزير التربية الوطنية وفق المرسوم التنفيذي رقم 90-174
                  {selectedWilayaOrgModel
                    ? `، وتتبع تنظيمياً لهيكلة ${selectedWilayaOrgModel.label} (${selectedWilayaOrgModel.services.length} مصالح).`
                    : ' (تنظيم خاص بمديريات التربية لولاية الجزائر وسط وشرق وغرب).'}
                </p>
              )}

              <div className="pt-1 flex flex-wrap gap-2">
                {selectedWilayaOrgModel && (
                  <button
                    type="button"
                    onClick={() => handleOpenOrgModelForWilaya(selectedWilayaOrgModel.id)}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl border border-outline-variant/60 dark:border-white/15 bg-surface-container-low dark:bg-white/[0.04] text-on-surface dark:text-dark-on-surface text-xs font-bold hover:border-primary/50 hover:text-primary transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Network size={15} aria-hidden="true" />
                    <span>هيكلة {selectedWilayaOrgModel.label}</span>
                  </button>
                )}

                <a
                  href={EDUCATION_DIRECTORATES_LINKS.map}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[40px] px-4 py-2 rounded-xl bg-emerald-800 dark:bg-emerald-700 text-white text-xs sm:text-sm font-bold hover:bg-emerald-700 dark:hover:bg-emerald-600 transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>عرض البطاقة على موقع الوزارة</span>
                  <ExternalLink size={15} aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Searchable 58-Wilaya List */}
            <div className="bg-surface-container-lowest dark:bg-dark-surface-container rounded-2xl border border-outline-variant/50 dark:border-white/15 p-4 sm:p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-black text-on-surface dark:text-dark-on-surface">
                  فهرس الولايات الـ 58
                </h3>
                <span className="text-xs font-bold text-on-surface-variant dark:text-dark-on-surface/75 tabular-nums">
                  {filteredWilayas.length} / 58
                </span>
              </div>

              <div className="relative">
                <Search
                  size={17}
                  aria-hidden="true"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none"
                />
                <input
                  type="search"
                  value={wilayaQuery}
                  onChange={(e) => setWilayaQuery(e.target.value)}
                  placeholder="ابحث باسم الولاية أو الرقم (مثال: باتنة، 16، وهران)…"
                  aria-label="بحث في الولايات"
                  className="w-full min-h-[42px] pr-10 pl-10 py-2 rounded-xl border border-outline-variant/70 dark:border-outline-variant/30 bg-surface-container-low dark:bg-white/[0.04] text-on-surface dark:text-dark-on-surface placeholder:text-on-surface-variant/70 text-sm focus:border-primary focus:outline-none"
                />
                {wilayaQuery.trim() !== '' && (
                  <button
                    type="button"
                    onClick={() => setWilayaQuery('')}
                    aria-label="مسح بحث الولايات"
                    className="absolute left-1.5 top-1/2 -translate-y-1/2 min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-lg text-on-surface-variant hover:text-on-surface cursor-pointer"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {/* Region Filter Buttons */}
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="تصفية حسب المنطقة">
                <button
                  type="button"
                  aria-pressed={selectedRegion === 'all'}
                  onClick={() => setSelectedRegion('all')}
                  className={cn(
                    'min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer',
                    selectedRegion === 'all'
                      ? 'bg-primary text-on-primary border-primary dark:bg-dark-primary dark:text-dark-surface dark:border-dark-primary'
                      : 'bg-surface-container-low dark:bg-white/[0.04] text-on-surface dark:text-dark-on-surface border-outline-variant/50 dark:border-white/15'
                  )}
                >
                  الكل
                </button>
                {WILAYA_REGIONS.map((region) => (
                  <button
                    key={region}
                    type="button"
                    aria-pressed={selectedRegion === region}
                    onClick={() => setSelectedRegion(region)}
                    className={cn(
                      'min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer',
                      selectedRegion === region
                        ? 'bg-primary text-on-primary border-primary dark:bg-dark-primary dark:text-dark-surface dark:border-dark-primary'
                        : 'bg-surface-container-low dark:bg-white/[0.04] text-on-surface dark:text-dark-on-surface border-outline-variant/50 dark:border-white/15'
                    )}
                  >
                    {region}
                  </button>
                ))}
              </div>

              {/* Wilayas List */}
              <div className="max-h-[300px] overflow-y-auto space-y-1.5 pl-1">
                {filteredWilayas.length > 0 ? (
                  filteredWilayas.map((w) => {
                    const isSelected = selectedWilayaCode === w.code;
                    const model = findOrganizationModelByWilaya(w.code);
                    return (
                      <button
                        key={w.code}
                        type="button"
                        onClick={() => setSelectedWilayaCode(w.code)}
                        onMouseEnter={() => setHoveredWilayaCode(w.code)}
                        onMouseLeave={() => setHoveredWilayaCode(null)}
                        className={cn(
                          'w-full min-h-[44px] px-3 py-2 rounded-xl border text-start transition-colors flex items-center justify-between gap-2 cursor-pointer',
                          isSelected
                            ? 'bg-emerald-800 dark:bg-emerald-700 text-white border-emerald-800 dark:border-emerald-700'
                            : 'bg-surface-container-low dark:bg-white/[0.03] text-on-surface dark:text-dark-on-surface border-outline-variant/40 dark:border-white/10 hover:border-primary/50'
                        )}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={cn(
                              'text-xs font-black tabular-nums px-2 py-0.5 rounded-md shrink-0',
                              isSelected
                                ? 'bg-white/20 text-white'
                                : 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                            )}
                          >
                            {w.code}
                          </span>
                          <span className="text-sm font-bold truncate">{w.nameAr}</span>
                        </div>
                        <span
                          className={cn(
                            'text-[11px] shrink-0',
                            isSelected
                              ? 'text-emerald-100'
                              : 'text-on-surface-variant dark:text-dark-on-surface/65'
                          )}
                        >
                          {model ? model.label : w.region}
                        </span>
                      </button>
                    );
                  })
                ) : (
                  <p className="text-xs text-center py-6 text-on-surface-variant">
                    لا توجد ولاية مطابقة للبحث الحالي.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: Executive Decree 90-174 Duties */}
      {activeTab === 'tasks' && (
        <section
          id="panel-directorates-tasks"
          role="tabpanel"
          aria-labelledby="tab-directorates-tasks"
          className="space-y-6"
        >
          <div className="bg-surface-container-lowest dark:bg-dark-surface-container rounded-2xl border border-outline-variant/50 dark:border-white/15 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-primary dark:text-dark-primary">
                  {DIRECTORATE_LEGAL_BASIS.tasksDecreeTitle}
                </p>
                <h2 className="text-xl sm:text-2xl font-black text-on-surface dark:text-dark-on-surface">
                  مهام مديريات التربية
                </h2>
                <p className="text-sm text-on-surface-variant dark:text-dark-on-surface/80 leading-relaxed max-w-3xl">
                  {DIRECTORATE_LEGAL_BASIS.tasksPreamble}
                </p>
                <p className="text-sm sm:text-base font-bold text-on-surface dark:text-dark-on-surface pt-1">
                  {DIRECTORATE_LEGAL_BASIS.tasksAuthorityHeading}
                </p>
              </div>
              <a
                href={EDUCATION_DIRECTORATES_LINKS.tasks}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-4 py-2 rounded-xl border border-outline-variant/60 dark:border-white/15 bg-surface-container-low dark:bg-white/[0.04] text-xs font-bold text-on-surface dark:text-dark-on-surface hover:border-primary/50 hover:text-primary transition-colors inline-flex items-center gap-2 shrink-0 self-start"
              >
                <span>النص على موقع الوزارة</span>
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>

            <div className="relative max-w-lg">
              <Search
                size={17}
                aria-hidden="true"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none"
              />
              <input
                type="search"
                value={taskQuery}
                onChange={(e) => setTaskQuery(e.target.value)}
                placeholder="ابحث داخل مهام مديريات التربية (مثال: الخريطة، التفتيش، الأمن)…"
                aria-label="بحث في مهام مديريات التربية"
                className="w-full min-h-[42px] pr-10 pl-10 py-2 rounded-xl border border-outline-variant/70 dark:border-outline-variant/30 bg-surface-container-low dark:bg-white/[0.04] text-on-surface dark:text-dark-on-surface placeholder:text-on-surface-variant/70 text-sm focus:border-primary focus:outline-none"
              />
              {taskQuery.trim() !== '' && (
                <button
                  type="button"
                  onClick={() => setTaskQuery('')}
                  aria-label="مسح بحث المهام"
                  className="absolute left-1.5 top-1/2 -translate-y-1/2 min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-lg text-on-surface-variant hover:text-on-surface cursor-pointer"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>

          {filteredTasks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTasks.map((task) => {
                const IconComp = TASK_ICON_MAP[task.iconKey];
                return (
                  <article
                    key={task.number}
                    className="bg-surface-container-lowest dark:bg-dark-surface-container rounded-2xl border border-outline-variant/50 dark:border-white/15 p-5 shadow-xs flex items-start gap-4"
                  >
                    <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 flex items-center justify-center shrink-0">
                      <IconComp size={21} aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs font-bold text-on-surface-variant dark:text-dark-on-surface/70">
                        <span>{task.category}</span>
                        <span className="tabular-nums text-primary dark:text-dark-primary">
                          المهمة {String(task.number).padStart(2, '0')}
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-bold text-on-surface dark:text-dark-on-surface leading-snug">
                        {task.title}
                      </h3>
                      <p className="text-sm text-on-surface/90 dark:text-dark-on-surface/85 leading-relaxed">
                        {task.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="bg-surface-container-lowest dark:bg-dark-surface-container rounded-2xl border border-outline-variant/50 dark:border-white/15 p-8 text-center">
              <p className="text-sm font-semibold text-on-surface-variant dark:text-dark-on-surface/75">
                لا توجد مهمة مطابقة لعبارة البحث الحالية.
              </p>
            </div>
          )}
        </section>
      )}

      {/* TAB 3: Exact 5 Organizational Models from Interministerial Decree 2002 */}
      {activeTab === 'organization' && (
        <section
          id="panel-directorates-organization"
          role="tabpanel"
          aria-labelledby="tab-directorates-organization"
          className="space-y-6"
        >
          {/* Decree Header & Search */}
          <div className="bg-surface-container-lowest dark:bg-dark-surface-container rounded-2xl border border-outline-variant/50 dark:border-white/15 p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-primary dark:text-dark-primary">
                  {DIRECTORATE_LEGAL_BASIS.organizationDecreeTitle}
                </p>
                <h2 className="text-xl sm:text-2xl font-black text-on-surface dark:text-dark-on-surface">
                  تنظيم مصالح مديريات التربية
                </h2>
                <p className="text-sm text-on-surface-variant dark:text-dark-on-surface/80 leading-relaxed max-w-3xl">
                  {DIRECTORATE_LEGAL_BASIS.organizationPreamble}
                </p>
              </div>
              <a
                href={EDUCATION_DIRECTORATES_LINKS.organization}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-4 py-2 rounded-xl border border-outline-variant/60 dark:border-white/15 bg-surface-container-low dark:bg-white/[0.04] text-xs font-bold text-on-surface dark:text-dark-on-surface hover:border-primary/50 hover:text-primary transition-colors inline-flex items-center gap-2 shrink-0 self-start"
              >
                <span>النص على موقع الوزارة</span>
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>

            {/* Search across Wilayas, Services, and Bureaus */}
            <div className="relative max-w-xl">
              <Search
                size={17}
                aria-hidden="true"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none"
              />
              <input
                type="search"
                value={orgQuery}
                onChange={(e) => setOrgQuery(e.target.value)}
                placeholder="ابحث بالولاية أو المصلحة أو المكتب (مثال: باتنة، الوثائق، نفقات المستخدمين)…"
                aria-label="بحث في تنظيم مصالح مديريات التربية"
                className="w-full min-h-[42px] pr-10 pl-10 py-2 rounded-xl border border-outline-variant/70 dark:border-outline-variant/30 bg-surface-container-low dark:bg-white/[0.04] text-on-surface dark:text-dark-on-surface placeholder:text-on-surface-variant/70 text-sm focus:border-primary focus:outline-none"
              />
              {orgQuery.trim() !== '' && (
                <button
                  type="button"
                  onClick={() => setOrgQuery('')}
                  aria-label="مسح بحث التنظيم"
                  className="absolute left-1.5 top-1/2 -translate-y-1/2 min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-lg text-on-surface-variant hover:text-on-surface cursor-pointer"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {/* 5 Models Selector */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-on-surface dark:text-dark-on-surface">
                <Layers size={17} className="text-primary" aria-hidden="true" />
                <span>النماذج التنظيمية الخمسة</span>
              </div>
              <div role="group" aria-label="اختر النموذج التنظيمي" className="flex flex-wrap gap-2">
                {DIRECTORATE_ORGANIZATION_MODELS.map((model) => {
                  const isAvailableInFilter = matchingModels.some((m) => m.id === model.id);
                  const isActive = activeModel?.id === model.id;
                  return (
                    <button
                      key={model.id}
                      type="button"
                      disabled={!isAvailableInFilter}
                      aria-pressed={isActive}
                      onClick={() => setSelectedModelId(model.id)}
                      className={cn(
                        'min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors inline-flex items-center gap-2',
                        !isAvailableInFilter
                          ? 'opacity-40 cursor-not-allowed bg-surface-container-low dark:bg-white/[0.02] text-on-surface-variant border-outline-variant/40'
                          : isActive
                            ? 'bg-emerald-800 dark:bg-emerald-700 text-white border-emerald-800 dark:border-emerald-700 cursor-pointer'
                            : 'bg-surface-container-low dark:bg-white/[0.04] text-on-surface dark:text-dark-on-surface border-outline-variant/60 dark:border-white/15 hover:border-primary/50 cursor-pointer'
                      )}
                    >
                      <span>{model.label}</span>
                      <span
                        className={cn(
                          'text-[11px] tabular-nums',
                          isActive ? 'text-emerald-100' : 'text-on-surface-variant dark:text-dark-on-surface/65'
                        )}
                      >
                        ({model.wilayas.length} ولاية · {model.services.length} مصالح)
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Active Model Details: Leadership + Exact Wilayas + Exact Services & Bureaus */}
          {activeModel ? (
            <div className="bg-surface-container-lowest dark:bg-dark-surface-container rounded-2xl border border-outline-variant/50 dark:border-white/15 p-5 sm:p-6 shadow-xs space-y-6">
              {/* Header + Leadership */}
              <div className="border-b border-outline-variant/30 dark:border-white/10 pb-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {activeModel.wilayas.length} ولاية · {activeModel.services.length} مصالح
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-on-surface dark:text-dark-on-surface mt-0.5">
                      {activeModel.label}
                    </h3>
                  </div>

                  {/* 2-node Executive Hierarchy */}
                  <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-bold">
                    <span className="px-3.5 py-2 rounded-xl bg-emerald-800 dark:bg-emerald-700 text-white">
                      {activeModel.hierarchy[0]}
                    </span>
                    <span aria-hidden="true" className="text-on-surface-variant">
                      ←
                    </span>
                    <span className="px-3.5 py-2 rounded-xl border border-outline-variant/60 dark:border-white/15 bg-surface-container-low dark:bg-white/[0.04] text-on-surface dark:text-dark-on-surface">
                      {activeModel.hierarchy[1]}
                    </span>
                  </div>
                </div>

                <p className="text-sm font-medium text-on-surface-variant dark:text-dark-on-surface/80">
                  {activeModel.leadershipIntro}
                </p>

                {/* Interactive Wilaya List belonging to this Model */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
                  {activeModel.wilayas.map((w) => (
                    <button
                      key={w.code}
                      type="button"
                      onClick={() => handleInspectWilayaOnMap(w.code)}
                      title={`عرض ${w.label} على الخريطة`}
                      className="min-h-[40px] px-3 py-2 rounded-xl border border-outline-variant/50 dark:border-white/15 bg-surface-container-low dark:bg-white/[0.03] hover:border-primary/60 hover:text-primary text-on-surface dark:text-dark-on-surface text-xs sm:text-sm font-bold transition-colors flex items-center justify-between gap-2 cursor-pointer text-start"
                    >
                      <span className="truncate">{w.label}</span>
                      <span className="text-[11px] font-black text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0">
                        {w.code}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Services & Bureaus Grid */}
              <div className="space-y-3">
                <h4 className="text-base font-black text-on-surface dark:text-dark-on-surface">
                  المصالح والمكاتب المعتمدة في {activeModel.label}
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeModel.services.map((svc, idx) => (
                    <article
                      key={`${activeModel.id}-${svc.name}`}
                      className="rounded-xl border border-outline-variant/50 dark:border-white/15 bg-surface-container-low dark:bg-white/[0.03] p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3 border-b border-outline-variant/30 dark:border-white/10 pb-2.5">
                        <h5 className="text-base font-black text-on-surface dark:text-dark-on-surface leading-snug">
                          {svc.name}
                        </h5>
                        <span className="text-xs font-black text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>

                      <ul className="space-y-1.5 text-xs sm:text-sm text-on-surface dark:text-dark-on-surface/90 list-disc list-inside">
                        {svc.bureaus.map((bureau, bIdx) => (
                          <li key={`${svc.name}-${bIdx}`} className="leading-relaxed">
                            {bureau}
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="py-12 px-6 text-center rounded-2xl border border-dashed border-outline-variant/60 dark:border-white/15 bg-surface-container-lowest dark:bg-dark-surface-container space-y-3">
              <p className="text-base font-bold text-on-surface dark:text-dark-on-surface">
                لا يوجد نموذج أو مصلحة مطابقة لعبارة البحث الحالية.
              </p>
              <button
                type="button"
                onClick={() => setOrgQuery('')}
                className="min-h-[40px] px-5 py-2 rounded-xl bg-primary text-on-primary dark:bg-dark-primary dark:text-dark-surface text-sm font-bold hover:opacity-90 transition-opacity cursor-pointer"
              >
                إظهار جميع النماذج الخمسة
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
