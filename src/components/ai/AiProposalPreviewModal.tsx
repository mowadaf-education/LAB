import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, ClipboardCopy, Loader2, ShieldCheck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePageAi } from '../../context/PageAiContext';

export default function AiProposalPreviewModal() {
  const {
    activeProposalState,
    closeProposalPreview,
    confirmActiveProposal,
    isApplyingProposal,
    registration,
  } = usePageAi();

  const [editedValues, setEditedValues] = useState<Record<string, string>>({});
  const [selectedKeys, setSelectedKeys] = useState<Record<string, boolean>>({});
  const [copiedFeedback, setCopiedFeedback] = useState(false);

  const proposal = activeProposalState?.proposal;

  useEffect(() => {
    if (!proposal) {
      setEditedValues({});
      setSelectedKeys({});
      setCopiedFeedback(false);
      return;
    }
    const nextVals: Record<string, string> = {};
    const nextSel: Record<string, boolean> = {};
    for (const f of proposal.fields) {
      nextVals[f.key] = f.proposedValue;
      nextSel[f.key] = true;
    }
    setEditedValues(nextVals);
    setSelectedKeys(nextSel);
    setCopiedFeedback(false);
  }, [proposal]);

  const hasDirectApplyHandler = Boolean(
    (activeProposalState?.source === 'camera' && registration?.onApplyImageInspection) ||
      registration?.onApplyProposal
  );

  const handleCopyAll = async () => {
    if (!proposal) return;
    const lines = proposal.fields
      .filter((f) => selectedKeys[f.key])
      .map((f) => `${f.label}: ${editedValues[f.key] ?? f.proposedValue}`);
    if (proposal.draftText) {
      lines.push('', proposal.draftText);
    }
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedFeedback(true);
      setTimeout(() => setCopiedFeedback(false), 2000);
    } catch { /* clipboard unavailable */ }
  };

  const handleConfirm = async () => {
    if (!proposal) return;
    const activeKeys = proposal.fields.filter((f) => selectedKeys[f.key]).map((f) => f.key);
    if (!hasDirectApplyHandler) {
      await handleCopyAll();
    }
    await confirmActiveProposal(editedValues, activeKeys);
  };

  return (
    <AnimatePresence>
      {activeProposalState && proposal && (
        <div className="fixed inset-0 z-[140] flex items-center justify-center p-4" dir="rtl">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeProposalPreview}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            className="relative w-full max-w-2xl rounded-2xl bg-surface border border-outline-variant shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-outline-variant bg-surface-container-low">
              <div className="min-w-0">
                <h3 className="text-base font-bold text-primary flex items-center gap-2">
                  <ShieldCheck size={18} className="shrink-0" />
                  <span>{proposal.title || 'معاينة وتأكيد المقترحات الذكية'}</span>
                </h3>
                <p className="text-xs text-secondary mt-0.5">
                  راجع القيم المقترحة وعدّلها قبل الاعتماد · لا يتم تعديل أي سجل تلقائياً
                </p>
              </div>
              <button
                type="button"
                onClick={closeProposalPreview}
                aria-label="إغلاق المعاينة"
                className="p-2 rounded-xl hover:bg-surface-container text-secondary hover:text-primary"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {proposal.summary && (
                <p className="text-xs leading-relaxed text-primary/90 bg-surface-container-low border border-outline-variant rounded-xl px-3.5 py-2.5">
                  {proposal.summary}
                </p>
              )}

              {proposal.fields.length > 0 && (
                <div className="space-y-2.5">
                  {proposal.fields.map((field) => {
                    const checked = Boolean(selectedKeys[field.key]);
                    return (
                      <div
                        key={field.key}
                        className="rounded-xl border border-outline-variant bg-surface p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <label className="flex items-center gap-2 text-xs font-bold text-primary cursor-pointer">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                setSelectedKeys((prev) => ({ ...prev, [field.key]: e.target.checked }))
                              }
                              className="w-4 h-4 rounded accent-primary"
                            />
                            <span>{field.label}</span>
                          </label>
                          {field.currentValue ? (
                            <span className="text-[11px] text-secondary truncate max-w-[220px]">
                              الحالي: {field.currentValue}
                            </span>
                          ) : null}
                        </div>

                        <input
                          type="text"
                          disabled={!checked}
                          value={editedValues[field.key] ?? field.proposedValue}
                          onChange={(e) =>
                            setEditedValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                          }
                          className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-xs text-primary focus:border-primary focus:outline-none disabled:opacity-50"
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              {proposal.draftText && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-secondary">المسودة النصية المقترحة</label>
                  <textarea
                    rows={5}
                    value={editedValues.__draftText ?? proposal.draftText}
                    onChange={(e) =>
                      setEditedValues((prev) => ({ ...prev, __draftText: e.target.value }))
                    }
                    className="w-full rounded-xl border border-outline-variant bg-surface-container-low p-3 text-xs leading-relaxed text-primary focus:border-primary focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-outline-variant bg-surface-container-low flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleCopyAll}
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-outline-variant bg-surface text-xs font-bold text-primary hover:bg-surface-container flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                {copiedFeedback ? <Check size={14} className="text-emerald-600" /> : <ClipboardCopy size={14} />}
                <span>{copiedFeedback ? 'تم النسخ' : 'نسخ المقترحات'}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={closeProposalPreview}
                  className="min-h-[40px] px-4 py-2 rounded-xl border border-outline-variant text-xs font-bold text-secondary hover:text-primary whitespace-nowrap shrink-0"
                >
                  تجاهل
                </button>
                <button
                  type="button"
                  disabled={isApplyingProposal}
                  onClick={handleConfirm}
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  {isApplyingProposal ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={15} />}
                  <span>{hasDirectApplyHandler ? 'تأكيد وتطبيق في الصفحة' : 'تأكيد ونسخ للحافظة'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
