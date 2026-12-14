import React, { useEffect, useMemo, useState } from 'react';
import {
  Printer,
  Eye,
  ExternalLink,
  FileDown,
  X,
  FileText,
  FileSpreadsheet,
  CheckSquare,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { usePrintSettings } from '../../context/PrintSettingsContext';
import { PrintService } from '../../services/printService';
import {
  getOfficialRegisterDef,
  type OfficialRegisterCode,
  type OfficialRegistryEntry,
} from '../../types/officialRegistries';
import {
  DEFAULT_OFFICIAL_REGISTER_PRINT_OPTIONS,
  buildOfficialRegisterPrintPreviewData,
  getDefaultSignatoriesForRegister,
  type OfficialRegisterPrintOptions,
  type OfficialRegisterPrintSchoolMeta,
} from '../../services/officialRegistriesPrintService';

interface OfficialRegisterPrintModalProps {
  isOpen: boolean;
  activeCode: OfficialRegisterCode;
  filteredEntries: OfficialRegistryEntry[];
  selectedEntries: OfficialRegistryEntry[];
  schoolMeta: OfficialRegisterPrintSchoolMeta;
  filterLabel?: string;
  onClose: () => void;
}

export default function OfficialRegisterPrintModal({
  isOpen,
  activeCode,
  filteredEntries,
  selectedEntries,
  schoolMeta,
  filterLabel,
  onClose,
}: OfficialRegisterPrintModalProps) {
  const { settings, openPrintPreview, directPrint } = usePrintSettings();
  const activeDef = getOfficialRegisterDef(activeCode);

  const [options, setOptions] = useState<OfficialRegisterPrintOptions>(() => ({
    ...DEFAULT_OFFICIAL_REGISTER_PRINT_OPTIONS,
    mode: filteredEntries.length === 0 ? 'blank' : 'filled',
    scope: filteredEntries.length === 0 ? 'blank_form' : 'filtered',
  }));

  useEffect(() => {
    if (!isOpen) return;
    setOptions((prev) => {
      const hasSelected = selectedEntries.length > 0;
      const hasFiltered = filteredEntries.length > 0;
      const nextScope = hasSelected ? 'selected' : hasFiltered ? 'filtered' : 'blank_form';
      const nextMode = nextScope === 'blank_form' ? 'blank' : 'filled';
      return {
        ...prev,
        scope: nextScope,
        mode: nextMode,
        blankRowsCount: nextMode === 'blank' ? 16 : 6,
      };
    });
  }, [isOpen, activeCode, selectedEntries.length, filteredEntries.length]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const targetEntries = useMemo(() => {
    if (options.mode === 'blank' || options.scope === 'blank_form') return [];
    if (options.scope === 'selected' && selectedEntries.length > 0) return selectedEntries;
    return filteredEntries;
  }, [options.mode, options.scope, selectedEntries, filteredEntries]);

  const signatories = useMemo(
    () =>
      getDefaultSignatoriesForRegister(
        activeCode,
        schoolMeta.labManagerTitle || settings.signatures.labManagerTitle
      ),
    [activeCode, schoolMeta.labManagerTitle, settings.signatures.labManagerTitle]
  );

  const buildPreviewPayload = () => {
    return buildOfficialRegisterPrintPreviewData(
      activeCode,
      targetEntries,
      {
        ...schoolMeta,
        country: settings.institution.country,
        ministry: settings.institution.ministry,
        laboratory: settings.institution.laboratory,
        labManagerTitle:
          schoolMeta.labManagerTitle || settings.signatures.labManagerTitle,
      },
      {
        ...options,
        filterLabel,
      }
    );
  };

  if (!isOpen) return null;

  const handlePreview = () => {
    const data = buildPreviewPayload();
    onClose();
    openPrintPreview(data);
  };

  const handlePrintNow = () => {
    const data = buildPreviewPayload();
    onClose();
    void directPrint(data, {
      layout: { ...settings.layout, orientation: 'landscape', paperSize: 'a4' },
    });
  };

  const handleOpenPrintTab = () => {
    const data = buildPreviewPayload();
    const html = PrintService.generateReportHtml(data, {
      ...settings,
      layout: { ...settings.layout, orientation: 'landscape', paperSize: 'a4' },
    });
    PrintService.printInNewTab(html, { title: data.title, autoPrint: false });
  };

  const handleDownloadWord = () => {
    const data = buildPreviewPayload();
    PrintService.downloadReportWord(data, {
      ...settings,
      layout: { ...settings.layout, orientation: 'landscape', paperSize: 'a4' },
    });
  };

  const isBlank = options.mode === 'blank' || options.scope === 'blank_form';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="official-print-modal-title"
        className="bg-surface border border-outline/20 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-outline/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 id="official-print-modal-title" className="text-lg font-black text-on-surface truncate">
                نموذج الطباعة الرسمي — {activeDef.title}
              </h2>
              <p className="text-xs font-semibold text-primary tabular-nums">
                {activeDef.classificationLabel} · تنسيق A4 أفقي مطابق للمطبوعات الوزارية
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة الطباعة الرسمية"
            className="p-2 rounded-xl text-on-surface/60 hover:text-on-surface hover:bg-surface-container-low"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {/* Print Mode & Data Scope */}
          <div className="space-y-2.5">
            <span className="block text-xs font-black text-on-surface/80">
              نطاق ومحتوى المطبوعة الرسمية
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() =>
                  setOptions((p) => ({ ...p, mode: 'filled', scope: 'filtered', blankRowsCount: 4 }))
                }
                disabled={filteredEntries.length === 0}
                className={cn(
                  'p-3 rounded-xl border text-start transition-colors disabled:opacity-45',
                  options.mode === 'filled' && options.scope === 'filtered'
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container-low border-outline/15 text-on-surface hover:bg-surface-container'
                )}
              >
                <div className="text-xs font-black">السجل المعبأ كاملاً</div>
                <div
                  className={cn(
                    'text-[11px] mt-0.5 tabular-nums',
                    options.mode === 'filled' && options.scope === 'filtered'
                      ? 'text-on-primary/80'
                      : 'text-on-surface/60'
                  )}
                >
                  {filteredEntries.length} قيد مطابق
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  setOptions((p) => ({ ...p, mode: 'filled', scope: 'selected', blankRowsCount: 2 }))
                }
                disabled={selectedEntries.length === 0}
                className={cn(
                  'p-3 rounded-xl border text-start transition-colors disabled:opacity-45',
                  options.mode === 'filled' && options.scope === 'selected'
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container-low border-outline/15 text-on-surface hover:bg-surface-container'
                )}
              >
                <div className="text-xs font-black inline-flex items-center gap-1">
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>القيود المحددة فقط</span>
                </div>
                <div
                  className={cn(
                    'text-[11px] mt-0.5 tabular-nums',
                    options.mode === 'filled' && options.scope === 'selected'
                      ? 'text-on-primary/80'
                      : 'text-on-surface/60'
                  )}
                >
                  {selectedEntries.length > 0
                    ? `${selectedEntries.length} قيد محدد`
                    : 'حدد صفوفاً من الجدول'}
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  setOptions((p) => ({
                    ...p,
                    mode: 'blank',
                    scope: 'blank_form',
                    blankRowsCount: Math.max(12, p.blankRowsCount),
                  }))
                }
                className={cn(
                  'p-3 rounded-xl border text-start transition-colors',
                  isBlank
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container-low border-outline/15 text-on-surface hover:bg-surface-container'
                )}
              >
                <div className="text-xs font-black inline-flex items-center gap-1">
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>نموذج سجل رسمي فارغ</span>
                </div>
                <div
                  className={cn(
                    'text-[11px] mt-0.5',
                    isBlank ? 'text-on-primary/80' : 'text-on-surface/60'
                  )}
                >
                  للطباعة والترقيم اليدوي
                </div>
              </button>
            </div>
          </div>

          {/* Folio / Page & Blank Lines Settings */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                رقم السجل / الدفتر (اختياري)
              </label>
              <input
                type="text"
                value={options.registerFolioNumber}
                onChange={(e) =>
                  setOptions((p) => ({ ...p, registerFolioNumber: e.target.value }))
                }
                placeholder="مثال: دفتر 01 / 2026"
                className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3 py-2 text-sm text-on-surface tabular-nums focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                رقم الصفحة الافتتاحية
              </label>
              <input
                type="number"
                min={1}
                max={9999}
                value={options.startPageNumber}
                onChange={(e) =>
                  setOptions((p) => ({
                    ...p,
                    startPageNumber: Math.max(1, Number(e.target.value) || 1),
                  }))
                }
                className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3 py-2 text-sm text-on-surface tabular-nums focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-on-surface/80 mb-1.5">
                عدد الأسطر الفارغة {isBlank ? '(النموذج الفارغ)' : '(أسفل الجدول)'}
              </label>
              <select
                value={options.blankRowsCount}
                onChange={(e) =>
                  setOptions((p) => ({ ...p, blankRowsCount: Number(e.target.value) || 0 }))
                }
                className="w-full rounded-xl border border-outline/20 bg-surface-container-low px-3 py-2 text-sm text-on-surface tabular-nums focus:outline-none focus:border-primary"
              >
                {!isBlank ? <option value={0}>بدون أسطر إضافية (0)</option> : null}
                <option value={4}>4 أسطر</option>
                <option value={8}>8 أسطر</option>
                <option value={12}>12 سطراً</option>
                <option value={16}>16 سطراً (صفحة كاملة)</option>
                <option value={22}>22 سطراً</option>
              </select>
            </div>
          </div>

          {/* Official Components Checkboxes */}
          <div className="space-y-2.5">
            <span className="block text-xs font-black text-on-surface/80">
              عناصر الوثيقة والتأشيرات الرسمية
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                {
                  key: 'includeHeader' as const,
                  label: 'الترويسة الوزارية والجمهورية الكاملة',
                  desc: 'الجمهورية، وزارة التربية، المديرية، المؤسسة والتصنيف',
                },
                {
                  key: 'includeOpeningClause' as const,
                  label: 'شريط المرجع التنظيمي ونطاق الطباعة',
                  desc: 'عبارة التصنيف المعتمدة ورقم السجل الرسمي',
                },
                {
                  key: 'includeSummary' as const,
                  label: 'بطاقات الحصيلة ومجموع القيم / الأرصدة',
                  desc: 'يحتسب آلياً في أعلى الجدول وأسفله عند التوفر',
                },
                {
                  key: 'includeSignatures' as const,
                  label: 'مربعات التأشيرة والختم الرسمي',
                  desc: signatories.join(' · '),
                },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-start gap-2.5 p-3 rounded-xl border border-outline/15 bg-surface-container-low cursor-pointer hover:bg-surface-container"
                >
                  <input
                    type="checkbox"
                    checked={options[item.key]}
                    onChange={(e) =>
                      setOptions((p) => ({ ...p, [item.key]: e.target.checked }))
                    }
                    className="mt-0.5 w-4 h-4 rounded accent-primary shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-on-surface">{item.label}</div>
                    <div className="text-[11px] text-on-surface/60 leading-snug mt-0.5">
                      {item.desc}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-outline/10 bg-surface-container-low/40 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadWord}
              className="px-3.5 py-2 rounded-xl border border-outline/20 bg-surface hover:bg-surface-container text-on-surface text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <FileDown className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>تنزيل Word</span>
            </button>
            <button
              type="button"
              onClick={handleOpenPrintTab}
              className="px-3.5 py-2 rounded-xl border border-outline/20 bg-surface hover:bg-surface-container text-on-surface text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <ExternalLink className="w-4 h-4 text-on-surface/70" />
              <span>تبويب طباعة مستقل</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePreview}
              className="px-4 py-2 rounded-xl border border-primary/30 bg-primary/10 hover:bg-primary/15 text-primary text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Eye className="w-4 h-4" />
              <span>معاينة وتعديل (PDF / Word)</span>
            </button>
            <button
              type="button"
              onClick={handlePrintNow}
              className="px-5 py-2 rounded-xl bg-primary hover:bg-primary/90 text-on-primary text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة النموذج الرسمي</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
