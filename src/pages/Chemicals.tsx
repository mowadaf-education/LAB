import { useEffect, useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { useRegisterPageAi } from '../context/PageAiContext';
import { useRegisterPageActions } from '../context/PageActionsContext';
import { Download, FolderInput, Printer, Sparkles, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import QRScanner from '../components/QRScanner';
import { ChemicalAddModal } from '../components/ChemicalAddModal';
import { ChemicalBulkConfirmModal } from '../components/ChemicalBulkConfirmModal';
import { ChemicalReviewModal } from '../components/ChemicalReviewModal';
import { ChemicalLabCalculatorModal } from '../components/ChemicalLabCalculatorModal';
import { ChemicalSmartImportModal } from '../components/ChemicalSmartImportModal';
import { ChemicalSafetyAuditModal } from '../components/ChemicalSafetyAuditModal';
import { Chemical } from '../types/chemicals';
import { useChemicalsLogic } from '../hooks/useChemicalsLogic';
import { useTranslation } from 'react-i18next';
import ChemicalsToolbar from './chemicals/ChemicalsToolbar';
import ChemicalsTable from './chemicals/ChemicalsTable';
import ChemicalDetailSidebar from './chemicals/ChemicalDetailSidebar';

export default function Chemicals({ isNested = false }: { isNested?: boolean }) {
  const { t, i18n } = useTranslation();
  const {
    chemicals,
    loading,
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    stateFilter,
    setStateFilter,
    shelfFilter,
    setShelfFilter,
    uniqueShelves,
    filterLowStock,
    setFilterLowStock,
    selectedChemical,
    setSelectedChemical,
    isAddModalOpen,
    setIsAddModalOpen,
    editingChemical,
    setEditingChemical,
    fileInputRef,
    isImporting,
    isGenerating,
    isBulkUpdating,
    isBulkConfirmOpen,
    setIsBulkConfirmOpen,
    isBulkDeleteConfirmOpen,
    setIsBulkDeleteConfirmOpen,
    isDeletingBulk,
    isLabCalcOpen,
    setIsLabCalcOpen,
    isSmartImportOpen,
    setIsSmartImportOpen,
    isSafetyAuditOpen,
    setIsSafetyAuditOpen,
    safetyGuidesCache,
    loadingSafetyGuideId,
    handleFetchSafetyGuide,
    handleQuickAdjustQuantity,
    handleBulkAssignShelf,
    handleSmartTextImport,
    toast,
    setToast,
    bulkProgress,
    selectedIds,
    setSelectedIds,
    suggestedUpdate,
    isReviewModalOpen,
    setIsReviewModalOpen,
    isQRScannerOpen,
    setIsQRScannerOpen,
    formatDisplayDate,
    setNewChemical,
    handleAddChemical,
    handleSmartFill,
    handleRequestSmartUpdate,
    handleApproveUpdate,
    handleBulkSmartUpdate,
    cancelBulkUpdate,
    missingChemicalsCount,
    dangerCount,
    expiringOrExpiredCount,
    duplicateIds,
    handleDeleteChemical,
    handlePrintList,
    handleExportPDF,
    handleExportWord,
    handleExportXLS,
    handleImportXLS,
    handlePrintInventoryCards,
    handlePrint,
    handleSort,
    handleToggleSelect,
    handleSelectAll,
    handleBulkDelete,
    filteredChemicals,
    sortedChemicals,
    getSortIcon,
    lowStockCount,
    parentRef,
    rowVirtualizer,
    newChemical,
  } = useChemicalsLogic(isNested);

  const [sidebarTab, setSidebarTab] = useState<'details' | 'safety'>('details');
  const [customAdjustQty, setCustomAdjustQty] = useState('5');
  const [bulkShelfInput, setBulkShelfInput] = useState('');
  const [isBulkShelfPopoverOpen, setIsBulkShelfPopoverOpen] = useState(false);

  useEffect(() => {
    if (sidebarTab === 'safety' && selectedChemical && !safetyGuidesCache[selectedChemical.id]) {
      handleFetchSafetyGuide(selectedChemical);
    }
  }, [sidebarTab, selectedChemical?.id]);

  const activeSelectedIds = selectedIds.filter((id) => chemicals.some((c) => c.id === id));
  const selectedItemsList = chemicals.filter((c) => activeSelectedIds.includes(c.id));
  const isAllFilteredSelected =
    filteredChemicals.length > 0 && filteredChemicals.every((c) => activeSelectedIds.includes(c.id));

  const hasActiveFilters =
    searchTerm.trim() !== '' || statusFilter !== 'all' || stateFilter !== 'all' || shelfFilter !== 'all';

  const resetAllFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setStateFilter('all');
    setShelfFilter('all');
  };

  const openEditChemicalModal = (chem: Chemical) => {
    setEditingChemical(chem);
    setNewChemical({
      nameEn: chem.nameEn,
      nameAr: chem.nameAr,
      formula: chem.formula,
      casNumber: chem.casNumber || '',
      storageTemp: chem.storageTemp || '',
      unit: chem.unit,
      quantity: chem.quantity,
      state: chem.state,
      hazardClass: chem.hazardClass,
      ghs: chem.ghs,
      shelf: chem.shelf,
      expiryDate: chem.expiryDate,
      notes: chem.notes,
    });
    setIsAddModalOpen(true);
  };

  const activeSafetyGuide = selectedChemical ? safetyGuidesCache[selectedChemical.id] : undefined;
  const isGuideLoading = Boolean(selectedChemical && loadingSafetyGuideId === selectedChemical.id);

  useRegisterPageAi({
    pageId: 'chemicals-inventory',
    titleAr: 'مخزن الكواشف والمواد الكيميائية',
    supportsCamera: true,
    snapshotSummary: useMemo(
      () => ({
        totalChemicals: chemicals.length,
        filteredCount: filteredChemicals.length,
        lowStockCount,
        dangerCount,
        expiringOrExpiredCount,
        missingDataCount: missingChemicalsCount,
        duplicateIdsCount: duplicateIds.size,
        selectedChemical: selectedChemical
          ? {
              nameAr: selectedChemical.nameAr,
              nameEn: selectedChemical.nameEn,
              formula: selectedChemical.formula,
              quantity: selectedChemical.quantity,
              unit: selectedChemical.unit,
              shelf: selectedChemical.shelf,
              hazardClass: selectedChemical.hazardClass,
              expiryDate: selectedChemical.expiryDate,
            }
          : null,
        sampleList: filteredChemicals.slice(0, 10).map((c) => ({
          nameAr: c.nameAr,
          formula: c.formula,
          qty: c.quantity,
          unit: c.unit,
          hazard: c.hazardClass,
        })),
      }),
      [
        chemicals.length,
        filteredChemicals,
        lowStockCount,
        dangerCount,
        expiringOrExpiredCount,
        missingChemicalsCount,
        duplicateIds.size,
        selectedChemical,
      ]
    ),
    editableFieldsHint: [
      { key: 'nameAr', label: 'الاسم بالعربية', currentValue: selectedChemical?.nameAr || '' },
      { key: 'nameEn', label: 'الاسم العلمي / اللاتيني', currentValue: selectedChemical?.nameEn || '' },
      { key: 'formula', label: 'الصيغة الكيميائية', currentValue: selectedChemical?.formula || '' },
      { key: 'quantity', label: 'الكمية', currentValue: String(selectedChemical?.quantity || '') },
      { key: 'location', label: 'الرف / الخزانة', currentValue: selectedChemical?.shelf || '' },
      { key: 'notes', label: 'ملاحظات السلامة والتخزين', currentValue: selectedChemical?.notes || '' },
    ],
    onApplyImageInspection: (inspection, editedFields) => {
      const qtyRaw = parseFloat(editedFields.quantity || inspection.suggestedQuantity || '100');
      setEditingChemical(null);
      setNewChemical((prev) => ({
        ...prev,
        nameAr: editedFields.nameAr || inspection.detectedNameAr || prev.nameAr || '',
        nameEn: editedFields.nameFr || inspection.detectedNameFr || prev.nameEn || '',
        formula: editedFields.formula || prev.formula || '',
        quantity: Number.isFinite(qtyRaw) && qtyRaw >= 0 ? qtyRaw : prev.quantity || 0,
        shelf: editedFields.location || inspection.suggestedLocation || prev.shelf || '',
        notes: editedFields.notes || inspection.hazardNotes || prev.notes || '',
      }));
      setIsAddModalOpen(true);
      setToast({ type: 'success', message: 'تمت تعبئة بطاقة الكاشف الكيميائي من الصورة. راجعها واضغط حفظ.' });
    },
    onApplyProposal: (proposal, selectedKeys) => {
      const map = Object.fromEntries(
        proposal.fields.filter((f) => selectedKeys.includes(f.key)).map((f) => [f.key, f.proposedValue])
      );
      const qtyRaw = map.quantity ? parseFloat(map.quantity) : NaN;
      setEditingChemical(null);
      setNewChemical((prev) => ({
        ...prev,
        nameAr: map.nameAr || prev.nameAr || '',
        nameEn: map.nameEn || map.nameFr || prev.nameEn || '',
        formula: map.formula || prev.formula || '',
        shelf: map.location || map.shelf || prev.shelf || '',
        notes: map.notes || proposal.draftText || prev.notes || '',
        ...(Number.isFinite(qtyRaw) && qtyRaw >= 0 ? { quantity: qtyRaw } : {}),
      }));
      setIsAddModalOpen(true);
      setToast({ type: 'success', message: 'تم نقل البيانات المقترحة إلى نموذج الكاشف للمراجعة والحفظ.' });
    },
  });

  useRegisterPageActions({
    pageId: 'chemicals',
    title: t('chemicals.title', 'المخزن الكيميائي'),
    subtitle: 'سجل الكواشف والمحاليل الكيميائية وسلامة التخزين',
    priority: isNested ? 2 : 1,
    onPrintPreview: handlePrintList,
    printPreviewLabel: 'معاينة وطباعة قائمة الكواشف',
    onDirectPrint: handlePrintList,
    extraPrintItems: [
      {
        id: 'chem-inventory-cards',
        label: 'طباعة بطاقات المخزون',
        icon: 'cards',
        badge: sortedChemicals.length,
        onClick: () => handlePrintInventoryCards(sortedChemicals),
      },
    ],
    onExportExcel: handleExportXLS,
    exportExcelLabel: 'تصدير Excel (.xlsx)',
    onExportPdf: handleExportPDF,
    exportPdfLabel: 'تصدير PDF رسمي',
    onExportWord: handleExportWord,
    exportWordLabel: 'تصدير Word (.docx)',
    onImportFile: () => fileInputRef.current?.click(),
    importLabel: 'استيراد ملف Excel للكواشف',
    isImporting,
    extraImportItems: [
      {
        id: 'chem-smart-text-import',
        label: 'استيراد ذكي من قائمة نصية',
        icon: 'sparkle',
        onClick: () => setIsSmartImportOpen(true),
      },
    ],
  });

  return (
    <div
      className={cn('space-y-8 max-w-7xl mx-auto pb-24', !isNested && 'px-4')}
      dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}
    >
      {toast && (
        <div
          className={cn(
            'fixed bottom-6 start-6 z-[70] flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-lg text-sm font-bold max-w-md transition-all',
            toast.type === 'success' &&
              'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-100 dark:border-emerald-800',
            toast.type === 'error' &&
              'bg-rose-50 text-rose-900 border-rose-200 dark:bg-rose-950 dark:text-rose-100 dark:border-rose-800',
            toast.type === 'info' &&
              'bg-sky-50 text-sky-900 border-sky-200 dark:bg-sky-950 dark:text-sky-100 dark:border-sky-800'
          )}
        >
          <span className="flex-1">{toast.message}</span>
          <button onClick={() => setToast(null)} className="opacity-60 hover:opacity-100" aria-label="إغلاق التنبيه">
            <X size={16} />
          </button>
        </div>
      )}

      <ChemicalsToolbar
        isNested={isNested}
        chemicals={chemicals}
        uniqueShelves={uniqueShelves}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        filterLowStock={filterLowStock}
        setFilterLowStock={setFilterLowStock}
        dangerCount={dangerCount}
        expiringOrExpiredCount={expiringOrExpiredCount}
        lowStockCount={lowStockCount}
        missingChemicalsCount={missingChemicalsCount}
        isBulkUpdating={isBulkUpdating}
        bulkProgress={bulkProgress}
        fileInputRef={fileInputRef}
        onImportXLS={handleImportXLS}
        onOpenQRScanner={() => setIsQRScannerOpen(true)}
        onOpenLabCalc={() => setIsLabCalcOpen(true)}
        onOpenSafetyAudit={() => setIsSafetyAuditOpen(true)}
        onOpenBulkConfirm={() => setIsBulkConfirmOpen(true)}
        onCancelBulkUpdate={cancelBulkUpdate}
        onOpenAddModal={() => {
          setEditingChemical(null);
          setIsAddModalOpen(true);
        }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <ChemicalsTable
          chemicals={chemicals}
          sortedChemicals={sortedChemicals}
          loading={loading}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          stateFilter={stateFilter}
          setStateFilter={setStateFilter}
          shelfFilter={shelfFilter}
          setShelfFilter={setShelfFilter}
          uniqueShelves={uniqueShelves}
          dangerCount={dangerCount}
          expiringOrExpiredCount={expiringOrExpiredCount}
          lowStockCount={lowStockCount}
          missingChemicalsCount={missingChemicalsCount}
          duplicateIds={duplicateIds}
          selectedIds={selectedIds}
          selectedChemical={selectedChemical}
          setSelectedChemical={setSelectedChemical}
          isAllFilteredSelected={isAllFilteredSelected}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={resetAllFilters}
          onSelectAll={handleSelectAll}
          onToggleSelect={handleToggleSelect}
          onSort={handleSort}
          getSortIcon={getSortIcon}
          formatDisplayDate={formatDisplayDate}
          onRequestSmartUpdate={handleRequestSmartUpdate}
          onEditChemical={openEditChemicalModal}
          onDeleteChemical={handleDeleteChemical}
          onOpenAddModal={() => setIsAddModalOpen(true)}
          isGenerating={isGenerating}
          parentRef={parentRef}
          rowVirtualizer={rowVirtualizer}
        />

        <ChemicalDetailSidebar
          selectedChemical={selectedChemical}
          sidebarTab={sidebarTab}
          setSidebarTab={setSidebarTab}
          customAdjustQty={customAdjustQty}
          setCustomAdjustQty={setCustomAdjustQty}
          activeSafetyGuide={activeSafetyGuide}
          isGuideLoading={isGuideLoading}
          isGenerating={isGenerating}
          formatDisplayDate={formatDisplayDate}
          onQuickAdjustQuantity={handleQuickAdjustQuantity}
          onOpenLabCalc={() => setIsLabCalcOpen(true)}
          onPrint={handlePrint}
          onPrintInventoryCards={handlePrintInventoryCards}
          onRequestSmartUpdate={() => handleRequestSmartUpdate()}
          onEditChemical={openEditChemicalModal}
          onFetchSafetyGuide={handleFetchSafetyGuide}
        />
      </div>

      {/* Floating Bulk Action Bar */}
      <AnimatePresence>
        {activeSelectedIds.length > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-secondary text-white px-5 py-3.5 rounded-3xl shadow-2xl flex flex-wrap items-center justify-between gap-3 w-[calc(100vw-2rem)] max-w-3xl border border-white/10"
          >
            <div className="flex items-center gap-2">
              <span className="text-sm font-black tabular-nums">
                {activeSelectedIds.length} {t('common.selected', 'مادة مختارة')}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {isBulkShelfPopoverOpen ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (bulkShelfInput.trim()) {
                      handleBulkAssignShelf(bulkShelfInput);
                      setBulkShelfInput('');
                      setIsBulkShelfPopoverOpen(false);
                    }
                  }}
                  className="flex items-center gap-1.5 bg-white/10 rounded-xl px-2.5 py-1"
                >
                  <input
                    autoFocus
                    value={bulkShelfInput}
                    onChange={(e) => setBulkShelfInput(e.target.value)}
                    placeholder="اسم الرف (مثال: A2)"
                    className="bg-transparent text-xs font-bold text-white placeholder:text-white/60 outline-none w-28"
                  />
                  <button type="submit" className="text-xs font-black px-2 py-0.5 rounded-lg bg-primary text-white">
                    حفظ
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsBulkShelfPopoverOpen(false)}
                    className="text-white/70 hover:text-white"
                  >
                    <X size={14} />
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsBulkShelfPopoverOpen(true)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/12 hover:bg-white/20 transition-all font-black text-xs whitespace-nowrap"
                >
                  <FolderInput size={14} />
                  <span>نقل لرف</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsBulkConfirmOpen(true)}
                disabled={isBulkUpdating}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-primary text-on-primary hover:bg-primary/90 transition-all font-black text-xs disabled:opacity-50 whitespace-nowrap"
              >
                <Sparkles size={14} />
                <span>تحديث ذكي</span>
              </button>

              <button
                type="button"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/12 hover:bg-white/20 transition-all font-black text-xs whitespace-nowrap"
                onClick={() => {
                  const items = chemicals.filter((c) => selectedIds.includes(c.id));
                  const worksheet = XLSX.utils.json_to_sheet(
                    items.map((c) => ({
                      Chemical: c.nameEn,
                      Arabic: c.nameAr,
                      Formula: c.formula,
                      CAS: c.casNumber || '',
                      Qty: c.quantity,
                      Unit: c.unit,
                      Shelf: c.shelf,
                    }))
                  );
                  const workbook = XLSX.utils.book_new();
                  XLSX.utils.book_append_sheet(workbook, worksheet, 'SelectedItems');
                  XLSX.writeFile(workbook, `selected_chemicals_${new Date().getTime()}.xlsx`);
                }}
              >
                <Download size={14} />
                <span>تصدير</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const items = chemicals.filter((c) => selectedIds.includes(c.id));
                  handlePrintInventoryCards(items);
                }}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/12 hover:bg-white/20 transition-all font-black text-xs whitespace-nowrap"
              >
                <Printer size={14} />
                <span>بطاقات</span>
              </button>

              <button
                type="button"
                onClick={() => setIsBulkDeleteConfirmOpen(true)}
                disabled={isDeletingBulk}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-500/80 hover:bg-rose-600 text-white transition-all font-black text-xs disabled:opacity-50 whitespace-nowrap"
              >
                <Trash2 size={14} />
                <span>حذف</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="p-1.5 hover:bg-white/15 rounded-xl transition-all"
                aria-label="إلغاء التحديد"
              >
                <X size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <ChemicalAddModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddChemical}
        onSmartFill={handleSmartFill}
        isGenerating={isGenerating}
        newChemical={newChemical}
        editingChemical={editingChemical}
        onChange={(field, value) => setNewChemical((prev) => ({ ...prev, [field]: value }))}
      />

      <ChemicalBulkConfirmModal
        isOpen={isBulkConfirmOpen}
        chemicalsLength={chemicals.length}
        missingCount={missingChemicalsCount}
        selectedCount={activeSelectedIds.length}
        onClose={() => setIsBulkConfirmOpen(false)}
        onConfirm={handleBulkSmartUpdate}
      />

      <ChemicalReviewModal
        isOpen={isReviewModalOpen}
        suggestedUpdate={suggestedUpdate}
        selectedChemical={selectedChemical}
        onClose={() => setIsReviewModalOpen(false)}
        onApprove={handleApproveUpdate}
      />

      <ChemicalLabCalculatorModal
        isOpen={isLabCalcOpen}
        chemical={selectedChemical}
        onClose={() => setIsLabCalcOpen(false)}
        onDeductStock={async (chem, amount, reason) => {
          await handleQuickAdjustQuantity(chem, -amount, reason);
        }}
      />

      <ChemicalSmartImportModal
        isOpen={isSmartImportOpen}
        onClose={() => setIsSmartImportOpen(false)}
        onImport={handleSmartTextImport}
      />

      <ChemicalSafetyAuditModal
        isOpen={isSafetyAuditOpen}
        chemicals={chemicals}
        onClose={() => setIsSafetyAuditOpen(false)}
        onFocusSearch={(term) => setSearchTerm(term)}
      />

      {isBulkDeleteConfirmOpen && activeSelectedIds.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-surface border border-outline/15 rounded-3xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/40 flex items-center justify-center shrink-0">
                <Trash2 size={20} />
              </div>
              <div>
                <h4 className="text-lg font-black text-primary">تأكيد الحذف الجماعي</h4>
                <p className="text-xs font-bold text-secondary/70 tabular-nums">
                  سيتم حذف {activeSelectedIds.length} مادة كيميائية نهائياً من المخزن
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-surface-container-low border border-outline/10 p-3 max-h-40 overflow-y-auto space-y-1 text-xs font-bold text-secondary">
              {selectedItemsList.slice(0, 6).map((item) => (
                <div key={item.id} className="truncate">
                  • {item.nameAr || item.nameEn} {item.formula ? `(${item.formula})` : ''}
                </div>
              ))}
              {selectedItemsList.length > 6 && (
                <div className="text-secondary/60 tabular-nums">... و{selectedItemsList.length - 6} مواد أخرى</div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={isDeletingBulk}
                onClick={() => setIsBulkDeleteConfirmOpen(false)}
                className="px-4 py-2 rounded-xl border border-outline/15 text-xs font-black text-secondary hover:bg-surface-container-low transition-colors disabled:opacity-50"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={isDeletingBulk}
                onClick={handleBulkDelete}
                className="px-5 py-2 rounded-xl bg-rose-600 text-white text-xs font-black hover:bg-rose-700 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {isDeletingBulk ? 'جاري الحذف...' : `حذف (${activeSelectedIds.length})`}
              </button>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {isQRScannerOpen && (
          <QRScanner
            onClose={() => setIsQRScannerOpen(false)}
            onScan={(data) => {
              setIsQRScannerOpen(false);
              let actualId = data;
              if (data.startsWith('APP_ID_')) {
                const parts = data.split('_');
                actualId = parts.slice(2, -1).join('_');
              }
              setSearchTerm(actualId);
              const item = chemicals.find((e) => e.id === actualId || e.id === data);
              if (item) {
                setSelectedChemical(item);
                openEditChemicalModal(item);
              } else {
                setToast({ type: 'error', message: 'عذراً، لم يتم العثور على المادة بهذه الشيفرة.' });
              }
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
