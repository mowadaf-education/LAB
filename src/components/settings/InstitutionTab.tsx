import React from 'react';
import {
  School,
  Loader2,
  CheckCircle2,
  UploadCloud,
  Trash2,
  Eye,
  AlertCircle,
  Sparkles,
  Calendar,
  MapPin,
  Map as MapIcon,
  History,
  Plus,
  Clock,
} from 'lucide-react';
import { motion } from 'motion/react';
import ministryLogo from '/ministry-logo.png';
import LocationCard, { InstitutionSuggestion } from '../LocationCard';
import { getCurrentAcademicYear, getCurrentFiscalYear } from '../../lib/utils';
import { SchoolDirectoryEntry, WilayaDetail, WilayaSummary } from '../../services/schoolDirectoryService';

export interface EducationalLevel {
  id: string;
  name: string;
  groups: string[];
}

export interface CommuneListItem {
  id: string;
  name: string;
  cycles: Record<string, SchoolDirectoryEntry[]>;
}

interface InstitutionTabProps {
  customLogoUrl: string;
  isUploadingLogo: boolean;
  logoUploadError: string | null;
  logoUploadSuccess: boolean;
  showLogoHeaderPreview: boolean;
  setShowLogoHeaderPreview: (value: boolean) => void;
  logoFileInputRef: React.RefObject<HTMLInputElement | null>;
  onCustomLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveCustomLogo: () => void;
  isLoadingSchools: boolean;
  dirList: WilayaSummary[];
  currentDirData: WilayaDetail | null;
  communesList: CommuneListItem[];
  cyclesList: string[];
  schoolsList: SchoolDirectoryEntry[];
  selectedDirectorate: string;
  onDirectorateChange: (value: string) => void;
  selectedCommune: string;
  onCommuneChange: (value: string) => void;
  selectedCycle: string;
  onCycleChange: (value: string) => void;
  selectedSchool: string;
  setSelectedSchool: (value: string) => void;
  isCustomSchool: boolean;
  setIsCustomSchool: (value: boolean) => void;
  customSchoolName: string;
  setCustomSchoolName: (value: string) => void;
  jobTitle: string;
  academicYear: string;
  setAcademicYear: (value: string) => void;
  academicYearMode: 'auto' | 'manual';
  setAcademicYearMode: (value: 'auto' | 'manual') => void;
  fiscalYear: string;
  setFiscalYear: (value: string) => void;
  fiscalYearMode: 'auto' | 'manual';
  setFiscalYearMode: (value: 'auto' | 'manual') => void;
  schoolAddress: string;
  setSchoolAddress: (value: string) => void;
  onInstitutionSelect: (suggestion: InstitutionSuggestion) => void;
  levels: EducationalLevel[];
  setLevels: React.Dispatch<React.SetStateAction<EducationalLevel[]>>;
  onAddGroup: (levelId: string) => void;
  onRemoveGroup: (levelId: string, groupIndex: number) => void;
  onResetToCycleTemplate: () => void;
  timeSlots: string[];
  setTimeSlots: React.Dispatch<React.SetStateAction<string[]>>;
  newTimeSlot: string;
  setNewTimeSlot: (value: string) => void;
}

export default function InstitutionTab({
  customLogoUrl,
  isUploadingLogo,
  logoUploadError,
  logoUploadSuccess,
  showLogoHeaderPreview,
  setShowLogoHeaderPreview,
  logoFileInputRef,
  onCustomLogoUpload,
  onRemoveCustomLogo,
  isLoadingSchools,
  dirList,
  currentDirData,
  communesList,
  cyclesList,
  schoolsList,
  selectedDirectorate,
  onDirectorateChange,
  selectedCommune,
  onCommuneChange,
  selectedCycle,
  onCycleChange,
  selectedSchool,
  setSelectedSchool,
  isCustomSchool,
  setIsCustomSchool,
  customSchoolName,
  setCustomSchoolName,
  jobTitle,
  academicYear,
  setAcademicYear,
  academicYearMode,
  setAcademicYearMode,
  fiscalYear,
  setFiscalYear,
  fiscalYearMode,
  setFiscalYearMode,
  schoolAddress,
  setSchoolAddress,
  onInstitutionSelect,
  levels,
  setLevels,
  onAddGroup,
  onRemoveGroup,
  onResetToCycleTemplate,
  timeSlots,
  setTimeSlots,
  newTimeSlot,
  setNewTimeSlot,
}: InstitutionTabProps) {
  return (
    <div className="space-y-16">
      <section>
        <h3 className="text-2xl font-black text-primary mb-8 flex items-center gap-3">
          <School className="text-secondary" />
          بيانات المؤسسة التعليمية
        </h3>

        {/* Custom Institution Logo Section */}
        <div className="mb-10 p-6 md:p-8 bg-surface rounded-3xl border border-outline-variant/40 shadow-sm relative overflow-hidden">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            {/* Logo Preview & Info */}
            <div className="flex items-center gap-5">
              <div className="relative group/logo w-24 h-24 md:w-28 md:h-28 rounded-2xl bg-white border-2 border-outline-variant/40 p-2.5 flex items-center justify-center shadow-sm flex-shrink-0 overflow-hidden">
                <img
                  src={customLogoUrl || ministryLogo}
                  alt="شعار المؤسسة التعليمية"
                  className="w-full h-full object-contain transition-transform group-hover/logo:scale-105"
                />
                {isUploadingLogo && (
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center rounded-2xl">
                    <Loader2 className="animate-spin text-white" size={28} />
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-lg font-black text-primary">شعار المؤسسة التعليمية المخصص</h4>
                  {customLogoUrl ? (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                      <CheckCircle2 size={12} /> شعار مخصص نشط
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-surface-container text-secondary border border-outline-variant/30">
                      الشعار الوزاري الافتراضي
                    </span>
                  )}
                </div>
                <p className="text-xs text-secondary leading-relaxed max-w-xl">
                  يمكنك رفع الشعار الخاص بمؤسستك (ثانوية، متوسطة، مجمع مدرسي) ليظهر تلقائياً في الترويسات الرسمية، بطاقات الجرد، وسندات طلبيات الشراء والمطبوعات.
                </p>
                <div className="text-[11px] text-on-surface/50 font-medium">
                  الصيغ المدعومة: PNG (مع خلفية شفافة مفضلة)، SVG، JPG، WEBP (أقل من 3 ميغابايت)
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
              <input
                type="file"
                ref={logoFileInputRef}
                accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml"
                onChange={onCustomLogoUpload}
                className="hidden"
              />

              <button
                type="button"
                disabled={isUploadingLogo}
                onClick={() => logoFileInputRef.current?.click()}
                className="flex-1 lg:flex-initial px-5 py-3 rounded-2xl font-bold text-xs bg-primary text-on-primary hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-sm shadow-primary/20 disabled:opacity-50"
              >
                <UploadCloud size={17} />
                <span>{customLogoUrl ? 'تغيير الشعار' : 'رفع شعار المؤسسة'}</span>
              </button>

              {customLogoUrl && (
                <button
                  type="button"
                  disabled={isUploadingLogo}
                  onClick={onRemoveCustomLogo}
                  className="px-4 py-3 rounded-2xl font-bold text-xs text-red-600 bg-red-50 hover:bg-red-100 transition-all border border-red-100 flex items-center justify-center gap-1.5 disabled:opacity-50"
                  title="حذف الشعار والعودة للافتراضي"
                >
                  <Trash2 size={16} />
                  <span>استعادة الافتراضي</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowLogoHeaderPreview(!showLogoHeaderPreview)}
                className="px-3.5 py-3 rounded-2xl font-bold text-xs bg-surface-container hover:bg-surface-container-high text-secondary transition-all border border-outline-variant/30 flex items-center gap-1.5"
                title="معاينة الترويسة الرسمية بالشعار"
              >
                <Eye size={15} />
                <span>{showLogoHeaderPreview ? 'إخفاء المعاينة' : 'معاينة الترويسة'}</span>
              </button>
            </div>
          </div>

          {logoUploadSuccess && (
            <div className="mt-4 p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 border border-emerald-200">
              <CheckCircle2 size={16} className="text-emerald-600" />
              تم تحديث واعتماد شعار المؤسسة التعليمية بنجاح!
            </div>
          )}

          {logoUploadError && (
            <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-xl text-xs font-bold flex items-center gap-2 border border-red-200">
              <AlertCircle size={16} className="text-red-600" />
              {logoUploadError}
            </div>
          )}

          {showLogoHeaderPreview && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 pt-6 border-t border-outline-variant/30"
            >
              <div className="text-xs font-bold text-secondary mb-3 flex items-center gap-1.5">
                <Sparkles size={14} className="text-primary" />
                محاكاة ظهور الشعار في أعلى الوثائق والتقارير المطبوعة:
              </div>
              <div className="p-4 md:p-6 bg-white rounded-2xl border-2 border-dashed border-outline-variant/60 text-neutral-800 shadow-inner">
                <div className="text-center font-serif text-xs md:text-sm font-bold text-neutral-900 mb-0.5">
                  الجمهورية الجزائرية الديمقراطية الشعبية
                </div>
                <div className="text-center font-serif text-xs md:text-sm font-bold text-primary mb-3">
                  وزارة التربية الوطنية
                </div>

                <div className="flex justify-between items-center text-[11px] md:text-xs">
                  <div className="text-right leading-relaxed font-bold">
                    <div>مديرية التربية لولاية: {currentDirData?.name || selectedDirectorate || 'الولاية'}</div>
                    <div className="text-primary">
                      {customSchoolName || schoolsList.find((s) => s.code === selectedSchool)?.name || 'اسم المؤسسة التعليمية'}
                    </div>
                    <div className="text-neutral-500">مخبر العلوم الفيزيائية و العلوم الطبيعية</div>
                  </div>

                  <div className="w-16 h-16 md:w-20 md:h-20 p-1 flex items-center justify-center">
                    <img
                      src={customLogoUrl || ministryLogo}
                      alt="شعار المؤسسة"
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>

                  <div className="text-left leading-relaxed font-bold" dir="rtl">
                    <div>السنة الدراسية: {academicYear || getCurrentAcademicYear()}</div>
                    <div className="text-neutral-500">
                      السنة المالية: {fiscalYear || getCurrentFiscalYear()} · {jobTitle}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <label className="text-sm font-black text-secondary mr-2 flex items-center justify-between">
              <span>مديرية التربية</span>
              {isLoadingSchools && <Loader2 className="animate-spin text-primary" size={14} />}
            </label>
            <select
              className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold appearance-none cursor-pointer"
              value={selectedDirectorate}
              disabled={isLoadingSchools}
              onChange={(e) => onDirectorateChange(e.target.value)}
            >
              <option value="">{isLoadingSchools ? 'جاري تحميل مديريات التربية...' : 'اختر المديرية...'}</option>
              {dirList.map((dir) => (
                <option key={dir.id} value={dir.id}>
                  {dir.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-black text-secondary mr-2 flex items-center justify-between">
              <span>البلدية</span>
              {communesList.length > 0 && (
                <span className="text-xs text-on-surface/50 font-medium">({communesList.length} بلدية)</span>
              )}
            </label>
            <select
              className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold appearance-none disabled:opacity-40 cursor-pointer"
              disabled={!selectedDirectorate || communesList.length === 0}
              value={selectedCommune}
              onChange={(e) => onCommuneChange(e.target.value)}
            >
              <option value="">{selectedDirectorate ? 'اختر البلدية...' : 'يرجى اختيار المديرية أولاً...'}</option>
              {communesList.map((com) => (
                <option key={com.id} value={com.id}>
                  {com.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-black text-secondary mr-2">الطور التعليمي</label>
            <select
              className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold appearance-none disabled:opacity-40 cursor-pointer"
              disabled={!selectedCommune}
              value={selectedCycle}
              onChange={(e) => onCycleChange(e.target.value)}
            >
              <option value="">{selectedCommune ? 'اختر الطور...' : 'يرجى اختيار البلدية أولاً...'}</option>
              {cyclesList.map((cycle) => (
                <option key={cycle} value={cycle}>
                  {cycle}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between mr-2">
              <label className="text-sm font-black text-secondary">المؤسسة التعليمية</label>
              {selectedCycle && (
                <button
                  type="button"
                  onClick={() => {
                    setIsCustomSchool(!isCustomSchool);
                    if (!isCustomSchool) {
                      setSelectedSchool('__custom__');
                    } else {
                      setSelectedSchool('');
                    }
                  }}
                  className="text-xs text-primary hover:underline font-bold"
                >
                  {isCustomSchool ? 'اختيار من القائمة الرسمية' : 'مؤسسة غير مدرجة؟ كتابة يدوية'}
                </button>
              )}
            </div>

            {!isCustomSchool ? (
              <select
                className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold appearance-none disabled:opacity-40 cursor-pointer"
                disabled={!selectedCycle || schoolsList.length === 0}
                value={selectedSchool}
                onChange={(e) => {
                  if (e.target.value === '__custom__') {
                    setIsCustomSchool(true);
                    setSelectedSchool('__custom__');
                  } else {
                    setSelectedSchool(e.target.value);
                  }
                }}
              >
                <option value="">
                  {selectedCycle ? `اختر المؤسسة (${schoolsList.length} مؤسسة)...` : 'يرجى اختيار الطور أولاً...'}
                </option>
                {schoolsList.map((sch) => (
                  <option key={sch.code} value={sch.code}>
                    {sch.name}
                  </option>
                ))}
                <option value="__custom__">-- إدخال اسم المؤسسة يدوياً --</option>
              </select>
            ) : (
              <input
                type="text"
                className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold"
                placeholder="اكتب اسم المؤسسة التعليمية كاملاً (مثال: ثانوية العربي التبسي)..."
                value={customSchoolName}
                onChange={(e) => setCustomSchoolName(e.target.value)}
              />
            )}
          </div>

          {/* Academic Year */}
          <div className="space-y-3">
            <div className="flex items-center justify-between mr-2 gap-2 flex-wrap">
              <label className="text-sm font-black text-secondary flex items-center gap-2">
                <Calendar size={16} className="text-primary" />
                <span>السنة الدراسية الحالية</span>
              </label>
              {academicYearMode === 'auto' ? (
                <span className="text-[11px] font-bold text-primary px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/20">
                  آلي (يبدأ في سبتمبر — {getCurrentAcademicYear()})
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAcademicYearMode('auto');
                    setAcademicYear(getCurrentAcademicYear());
                  }}
                  className="text-[11px] font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-200 transition-colors"
                >
                  يدوي — استعادة الضبط الآلي ({getCurrentAcademicYear()})
                </button>
              )}
            </div>
            <input
              type="text"
              className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold text-base"
              placeholder={`مثال: ${getCurrentAcademicYear()}`}
              value={academicYear}
              onChange={(e) => {
                const val = e.target.value;
                setAcademicYear(val);
                setAcademicYearMode(val.trim() === getCurrentAcademicYear() ? 'auto' : 'manual');
              }}
            />
            <p className="text-[11px] text-on-surface/60 font-medium mr-2">
              تتحدث آلياً في بداية سبتمبر من كل سنة (مثال: 01/09/2026 ← {getCurrentAcademicYear()}) وتُطبّق على كافة الوثائق والمحاضر.
            </p>
          </div>

          {/* Fiscal Year */}
          <div className="space-y-3">
            <div className="flex items-center justify-between mr-2 gap-2 flex-wrap">
              <label className="text-sm font-black text-secondary flex items-center gap-2">
                <Calendar size={16} className="text-primary" />
                <span>السنة المالية الحالية</span>
              </label>
              {fiscalYearMode === 'auto' ? (
                <span className="text-[11px] font-bold text-emerald-700 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200">
                  آلي (تبدأ في جانفي — {getCurrentFiscalYear()})
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setFiscalYearMode('auto');
                    setFiscalYear(getCurrentFiscalYear());
                  }}
                  className="text-[11px] font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-200 transition-colors"
                >
                  يدوي — استعادة الضبط الآلي ({getCurrentFiscalYear()})
                </button>
              )}
            </div>
            <input
              type="text"
              className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold text-base"
              placeholder={`مثال: ${getCurrentFiscalYear()}`}
              value={fiscalYear}
              onChange={(e) => {
                const val = e.target.value;
                setFiscalYear(val);
                setFiscalYearMode(val.trim() === getCurrentFiscalYear() ? 'auto' : 'manual');
              }}
            />
            <p className="text-[11px] text-on-surface/60 font-medium mr-2">
              تتحدث آلياً في بداية جانفي من كل سنة ({getCurrentFiscalYear()}) وتُعتمد في الميزانية وسندات الطلب وإطار غلق بطاقات المخزون.
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-3">
          <label className="text-sm font-black text-secondary mr-2 flex items-center gap-2">
            <MapPin size={16} />
            العنوان الجغرافي الدقيق
          </label>
          <textarea
            className="w-full bg-background border-2 border-transparent rounded-[24px] px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold min-h-[100px] resize-none"
            placeholder="أدخل عنوان المؤسسة بالتفصيل..."
            value={schoolAddress}
            onChange={(e) => setSchoolAddress(e.target.value)}
          />
        </div>

        <div className="mt-12">
          <LocationCard
            onSelect={onInstitutionSelect}
            communeName={
              currentDirData && currentDirData.communes && currentDirData.communes[selectedCommune]
                ? currentDirData.communes[selectedCommune].name
                : undefined
            }
          />
        </div>
      </section>

      <section className="pt-12 border-t border-outline-variant/20">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h3 className="text-2xl font-black text-primary flex items-center gap-3">
              <MapIcon className="text-secondary" />
              الخريطة التربوية
            </h3>
            <p className="text-secondary text-sm font-bold mt-1">تنظيم المستويات والأفواج التربوية للموسم الدراسي الحالي.</p>
          </div>
          {selectedCycle && (
            <button
              onClick={onResetToCycleTemplate}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-secondary-container text-primary font-black text-xs hover:bg-primary hover:text-white transition-all shadow-sm"
            >
              <History size={14} />
              تحيين حسب الطور ({selectedCycle})
            </button>
          )}
        </header>

        <div className="grid grid-cols-1 gap-6">
          {levels.map((level) => (
            <motion.div
              layout
              key={level.id}
              className="bg-background rounded-[32px] p-8 border border-outline-variant/30"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <h4 className="text-lg font-black text-primary">{level.name}</h4>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-3 bg-surface px-4 py-2 rounded-2xl border border-outline-variant/50 shadow-sm">
                    <span className="text-[10px] font-black text-secondary uppercase tracking-wider">الأفواج</span>
                    <input
                      type="number"
                      min="0"
                      max="20"
                      value={level.groups.length}
                      onChange={(e) => {
                        const count = parseInt(e.target.value) || 0;
                        const currentCount = level.groups.length;
                        if (count > currentCount) {
                          for (let i = 0; i < count - currentCount; i++) onAddGroup(level.id);
                        } else if (count < currentCount) {
                          setLevels((prev) =>
                            prev.map((l) => (l.id === level.id ? { ...l, groups: l.groups.slice(0, count) } : l))
                          );
                        }
                      }}
                      className="w-10 text-center font-black text-primary bg-transparent border-none focus:ring-0 p-0"
                    />
                  </div>
                  <button
                    onClick={() => onAddGroup(level.id)}
                    className="p-2 bg-primary text-white rounded-xl hover:scale-110 active:scale-90 transition-all shadow-md"
                  >
                    <Plus size={20} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {level.groups.map((group, idx) => (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    key={idx}
                    className="bg-surface border border-outline-variant/40 p-1 pr-4 rounded-2xl flex items-center justify-between group shadow-sm hover:border-primary/30 transition-all"
                  >
                    <input
                      type="text"
                      value={group}
                      onChange={(e) => {
                        setLevels((prev) =>
                          prev.map((l) => {
                            if (l.id === level.id) {
                              const newGroups = [...l.groups];
                              newGroups[idx] = e.target.value;
                              return { ...l, groups: newGroups };
                            }
                            return l;
                          })
                        );
                      }}
                      className="text-primary bg-transparent border-none focus:ring-0 p-0 w-full font-bold text-sm"
                    />
                    <button
                      onClick={() => onRemoveGroup(level.id, idx)}
                      className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={16} />
                    </button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="pt-12 border-t border-outline-variant/20">
        <h3 className="text-2xl font-black text-primary mb-8 flex items-center gap-3">
          <Clock className="text-secondary" />
          مواقيت الحصص التعليمية
        </h3>
        <p className="text-secondary text-sm font-bold mb-6">تخصيص قائمة المواقيت المستخدمة في التقارير وسجلات المتابعة.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="flex gap-3">
              <input
                type="text"
                placeholder="مثال: 08:00 - 09:30"
                className="flex-1 bg-background border-2 border-transparent rounded-2xl px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold"
                value={newTimeSlot}
                onChange={(e) => setNewTimeSlot(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (newTimeSlot && !timeSlots.includes(newTimeSlot)) {
                      setTimeSlots([...timeSlots, newTimeSlot]);
                      setNewTimeSlot('');
                    }
                  }
                }}
              />
              <button
                type="button"
                onClick={() => {
                  if (newTimeSlot && !timeSlots.includes(newTimeSlot)) {
                    setTimeSlots([...timeSlots, newTimeSlot]);
                    setNewTimeSlot('');
                  }
                }}
                className="bg-primary text-white p-4 rounded-2xl shadow-lg hover:opacity-90 transition-all active:scale-95"
              >
                <Plus size={24} />
              </button>
            </div>

            <div className="flex flex-wrap gap-3">
              {timeSlots.map((slot, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 bg-background px-4 py-2 rounded-xl border border-outline-variant/20 group"
                >
                  <span className="font-bold text-primary">{slot}</span>
                  <button
                    type="button"
                    onClick={() => setTimeSlots(timeSlots.filter((_, i) => i !== index))}
                    className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 rounded-lg p-1"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-blue-50 p-6 rounded-[32px] border border-blue-100">
            <h4 className="font-black text-blue-900 mb-2 flex items-center gap-2">
              <AlertCircle size={18} />
              نصيحة تقنية
            </h4>
            <p className="text-sm text-blue-800 leading-relaxed">
              تظهر هذه المواقيت كقائمة منسدلة (Datalist) عند إدخال الوقت في التقارير اليومية وسجل استعمال الوسائل، مما يسهل عملية الإدخال السريع مع الحفاظ على إمكانية كتابة توقيت مخصص يدوياً.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
