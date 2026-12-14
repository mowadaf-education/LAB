import {
  Equipment,
  EQUIPMENT_STATUS_LABELS,
  EquipmentStatus,
  getEquipmentStatusLabel,
  getEquipmentTypeLabel,
} from '../types/equipment';
import { PrintPreviewData } from '../types/printSettings';
import {
  buildEquipmentRegistryKpiCards,
  formatEquipmentQuantitySplitText,
  resolveEquipmentArabicDesignation,
  resolveEquipmentFrenchDesignation,
} from '../services/equipmentRegistryPrintService';
import { formatEquipmentPriceDzd, sortEquipmentItems } from './equipmentSort';
import { filterEquipmentByStatus, getEquipmentStatusPrintMeta } from './equipmentStatusPrint';

export interface BuildEquipmentListPrintDataParams {
  allEquipment: Equipment[];
  filteredEquipment: Equipment[];
  searchTerm?: string;
  filterType?: string;
  filterStatus?: string;
  filterExitStatus?: string;
  sortField?: keyof Equipment | 'none';
  sortDirection?: 'asc' | 'desc';
  schoolName: string;
  targetStatus?: EquipmentStatus;
  generatedDate?: Date;
}

export interface EquipmentListPrintContext {
  targetItems: Equipment[];
  effectiveStatusScope?: EquipmentStatus;
  title: string;
  documentTitleAr?: string;
  documentTitleFr?: string;
  documentHeaderLabel?: string;
  subtitle: string;
  filterSummary?: string;
  headers: string[];
  rows: string[][];
  summaryCards: Array<{ label: string; value: string | number }>;
  pdfHeaders: string[];
  pdfRows: Array<Array<string | number>>;
  pdfNotes: string;
}

function cleanNoteOrDash(raw?: string): string {
  const trimmed = String(raw || '').trim();
  if (!trimmed || trimmed === '-' || trimmed === '---') return '—';
  return trimmed;
}

export function buildEquipmentListPrintContext({
  allEquipment,
  filteredEquipment,
  searchTerm = '',
  filterType = 'all',
  filterStatus = 'all',
  filterExitStatus = 'all',
  sortField = 'serialNumber',
  sortDirection = 'asc',
  schoolName,
  targetStatus,
  generatedDate = new Date(),
}: BuildEquipmentListPrintDataParams): EquipmentListPrintContext {
  const formattedDate = `${generatedDate.getDate()}/${generatedDate.getMonth() + 1}/${generatedDate.getFullYear()}`;
  const validFilteredStatus =
    filterStatus !== 'all' && filterStatus in EQUIPMENT_STATUS_LABELS
      ? (filterStatus as EquipmentStatus)
      : undefined;

  const effectiveStatusScope: EquipmentStatus | undefined =
    targetStatus || validFilteredStatus;

  const statusMeta = effectiveStatusScope
    ? getEquipmentStatusPrintMeta(effectiveStatusScope)
    : null;

  const targetItems = targetStatus
    ? sortEquipmentItems(filterEquipmentByStatus(allEquipment, targetStatus), sortField, sortDirection)
    : filteredEquipment;

  const filterParts: string[] = [];
  if (!targetStatus) {
    if (searchTerm.trim()) {
      filterParts.push(`البحث: "${searchTerm.trim()}"`);
    }
    if (filterType !== 'all') {
      filterParts.push(
        filterType === 'smart'
          ? 'محدّث ذكياً'
          : `الصنف: ${getEquipmentTypeLabel(filterType)}`
      );
    }
    if (filterStatus !== 'all') {
      filterParts.push(`الحالة: ${getEquipmentStatusLabel(filterStatus)}`);
    }
    if (filterExitStatus === 'active') filterParts.push('العتاد النشط فقط');
    if (filterExitStatus === 'exited') filterParts.push('العتاد المخرج / المسقط');
  }

  const filterSummary = targetStatus
    ? statusMeta?.filterSummary
    : filterParts.length > 0
    ? `نطاق العرض: ${filterParts.join(' · ')}`
    : statusMeta?.filterSummary;

  const headers = [
    '#',
    'رقم التسجيل',
    'تاريخ التسجيل',
    'تعيين الشيء (عربي)',
    'تعيين الشيء (FR · LETTRES CAPITALES)',
    'الكميات والحالة',
    'المصدر / المورد',
    'سعر الوحدة',
    'التعيين (الموقع)',
    'الحالة',
    'خروجه',
    'المراجعة العشرية',
    'ملاحظات',
  ];

  const rows = targetItems.map((e, index) => {
    const qtyTotal = Math.max(0, Number(e.totalQuantity) || 0);
    return [
      (index + 1).toString().padStart(2, '0'),
      e.serialNumber || '—',
      e.registrationDate || e.foundationalInventory || '—',
      resolveEquipmentArabicDesignation(e),
      resolveEquipmentFrenchDesignation(e),
      `${qtyTotal} (${formatEquipmentQuantitySplitText(e)})`,
      e.source || e.supplier || '—',
      formatEquipmentPriceDzd(e.price) === '-' ? '—' : formatEquipmentPriceDzd(e.price),
      e.location || '—',
      getEquipmentStatusLabel(e.status),
      e.exitDate && e.exitDate !== '-' && e.exitDate !== '---' ? e.exitDate : '—',
      e.decennialReview || '—',
      cleanNoteOrDash(e.notes),
    ];
  });

  const pdfHeaders = [
    '#',
    'رقم التسجيل',
    'تاريخ التكفل بالتسجيل',
    'تعيين الشيء',
    'الكمية',
    'مصدره',
    'قيمته',
    'التعيين',
    'الحالة',
    'خروجه',
    'ملاحظات',
  ];

  const pdfRows = targetItems.map((e, index) => [
    index + 1,
    e.serialNumber || '—',
    e.registrationDate || e.foundationalInventory || '—',
    resolveEquipmentArabicDesignation(e),
    Math.max(0, Number(e.totalQuantity) || 0),
    e.source || e.supplier || '—',
    formatEquipmentPriceDzd(e.price) === '-' ? '—' : formatEquipmentPriceDzd(e.price),
    e.location || '—',
    getEquipmentStatusLabel(e.status),
    e.exitDate && e.exitDate !== '-' && e.exitDate !== '---' ? e.exitDate : '—',
    cleanNoteOrDash(e.notes),
  ]);

  const totalQuantity = targetItems.reduce((acc, curr) => acc + (Number(curr.totalQuantity) || 0), 0);
  const functionalCount = targetItems.filter((e) => e.status === 'functional').length;
  const summaryCards = effectiveStatusScope
    ? buildEquipmentRegistryKpiCards(targetItems, effectiveStatusScope)
        .slice(0, 4)
        .map((card) => ({
          label: card.label,
          value: card.valueHtml.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(),
        }))
    : [
        { label: 'إجمالي البنود المسجلة', value: targetItems.length },
        { label: 'إجمالي القطع والتجهيزات', value: totalQuantity },
        { label: 'الأجهزة السليمة والجاهزة', value: functionalCount },
        { label: 'تحت الصيانة أو الإسقاط', value: targetItems.length - functionalCount },
      ];

  const title = statusMeta ? statusMeta.titleAr : 'سجل الوسائل التعليمية للمؤسسة';
  const subtitle = statusMeta
    ? `المؤسسة: ${schoolName} · الحالة: ${statusMeta.statusLabel} · عدد البنود: ${targetItems.length} · التاريخ: ${formattedDate}`
    : `المؤسسة: ${schoolName} · عدد البنود: ${targetItems.length} · التاريخ: ${formattedDate}`;

  return {
    targetItems,
    effectiveStatusScope,
    title,
    documentTitleAr: statusMeta?.titleAr,
    documentTitleFr: statusMeta?.titleFr,
    documentHeaderLabel: statusMeta?.headerDocLabel,
    subtitle,
    filterSummary,
    headers,
    rows,
    summaryCards,
    pdfHeaders,
    pdfRows,
    pdfNotes: filterSummary || `سجل الوسائل التعليمية الرسمي — إجمالي البنود المعروضة: ${targetItems.length}`,
  };
}

export function buildEquipmentPrintPreviewPayload(
  ctx: EquipmentListPrintContext,
  initialHtml: string,
  renderCustomHtml: PrintPreviewData['renderCustomHtml']
): PrintPreviewData {
  return {
    title: ctx.title,
    subtitle: ctx.subtitle,
    type: 'table',
    suggestedOrientation: 'landscape',
    headers: ctx.headers,
    rows: ctx.rows,
    summaryCards: ctx.summaryCards,
    notes: ctx.filterSummary,
    customHtml: initialHtml,
    renderCustomHtml,
  };
}
