import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Eye, FlaskConical, Loader2, Send, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePageAi } from '../../context/PageAiContext';
import VoiceDictationButton from './VoiceDictationButton';
import SpeechPlaybackButton from './SpeechPlaybackButton';
import UserAiKeyQuickPrompt from '../UserAiKeyQuickPrompt';

export default function StemTutorPanel() {
  const {
    isStemTutorOpen,
    closeStemTutor,
    activeSpec,
    stemAnswer,
    isStemLoading,
    askStemTutor,
    lastErrorCode,
    pendingQuickPrompt,
    consumePendingQuickPrompt,
  } = usePageAi();

  const [question, setQuestion] = useState('');
  const [showQuizAnswer, setShowQuizAnswer] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isStemTutorOpen && pendingQuickPrompt) {
      const q = pendingQuickPrompt;
      consumePendingQuickPrompt();
      setQuestion(q);
      setShowQuizAnswer(false);
      setErrorMsg(null);
      askStemTutor(q).catch((err: any) => {
        setErrorMsg(err?.message || 'تعذر الاتصال بالمعلم العلمي.');
      });
    }
  }, [isStemTutorOpen, pendingQuickPrompt, consumePendingQuickPrompt, askStemTutor]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || isStemLoading) return;
    setShowQuizAnswer(false);
    setErrorMsg(null);
    try {
      await askStemTutor(question.trim());
    } catch (err: any) {
      setErrorMsg(err?.message || 'تعذر الحصول على شرح علمي.');
    }
  };

  const handleQuickPrompt = async (prompt: string) => {
    setQuestion(prompt);
    setShowQuizAnswer(false);
    setErrorMsg(null);
    try {
      await askStemTutor(prompt);
    } catch (err: any) {
      setErrorMsg(err?.message || 'تعذر الحصول على شرح علمي.');
    }
  };

  return (
    <AnimatePresence>
      {isStemTutorOpen && (
        <div className="fixed inset-0 z-[125] flex justify-end" dir="rtl">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeStemTutor}
            className="absolute inset-0 bg-black/50 backdrop-blur-xs"
          />
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            aria-label="المعلم العلمي التفاعلي STEM"
            className="relative w-full max-w-lg h-full bg-surface border-e border-outline-variant shadow-2xl flex flex-col"
          >
            <div className="px-5 py-4 border-b border-outline-variant bg-surface-container-low flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-base font-bold text-primary flex items-center gap-2">
                  <FlaskConical size={18} className="shrink-0" />
                  <span>المعلم العلمي التفاعلي (STEM)</span>
                </h3>
                <p className="text-xs text-secondary truncate mt-0.5">
                  {activeSpec.titleAr}
                  {activeSpec.stemContextHint ? ` · ${activeSpec.stemContextHint}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={closeStemTutor}
                aria-label="إغلاق المعلم العلمي"
                className="p-2 rounded-xl hover:bg-surface-container text-secondary hover:text-primary"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {activeSpec.quickActions.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[11px] font-bold text-secondary">أسئلة سريعة مرتبطة بهذه الأداة</p>
                  <div className="flex flex-wrap gap-2">
                    {activeSpec.quickActions.map((act) => (
                      <button
                        key={act.id}
                        type="button"
                        disabled={isStemLoading}
                        onClick={() => handleQuickPrompt(act.prompt)}
                        className="px-3 py-1.5 rounded-xl border border-outline-variant bg-surface-container-low hover:bg-surface-container text-xs font-bold text-primary transition-colors whitespace-nowrap shrink-0"
                      >
                        {act.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className="space-y-2">
                  <div className="rounded-xl border border-rose-300 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/30 px-3.5 py-2.5 text-xs font-bold text-rose-800 dark:text-rose-200">
                    {errorMsg}
                  </div>
                  <UserAiKeyQuickPrompt errorCode={lastErrorCode} />
                </div>
              )}

              {isStemLoading && (
                <div className="rounded-2xl border border-outline-variant bg-surface-container-low p-6 flex items-center gap-3 text-xs font-bold text-primary">
                  <Loader2 size={18} className="animate-spin shrink-0" />
                  <span>جاري إعداد الشرح العلمي والمعادلات...</span>
                </div>
              )}

              {!isStemLoading && stemAnswer && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-outline-variant bg-surface p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-secondary flex items-center gap-1.5">
                        <BookOpen size={14} />
                        <span>الشرح العلمي الموجّه</span>
                      </span>
                      <SpeechPlaybackButton
                        messageId={`stem_${activeSpec.routePath}`}
                        text={`${stemAnswer.explanationAr}. ${stemAnswer.practicalTipAr}`}
                        label="استماع للشرح"
                        onError={(msg) => setErrorMsg(msg)}
                      />
                    </div>
                    <p className="text-sm leading-relaxed text-primary whitespace-pre-line">
                      {stemAnswer.explanationAr}
                    </p>
                  </div>

                  {stemAnswer.keyFormula && (
                    <div className="rounded-2xl border border-outline-variant bg-surface-container-low p-4 space-y-1">
                      <p className="text-[11px] font-bold text-secondary">العلاقة أو القانون الأساسي</p>
                      <p className="text-sm font-mono tabular-nums font-bold text-primary" dir="ltr">
                        {stemAnswer.keyFormula}
                      </p>
                    </div>
                  )}

                  {stemAnswer.stepByStep && stemAnswer.stepByStep.length > 0 && (
                    <div className="rounded-2xl border border-outline-variant bg-surface p-4 space-y-2.5">
                      <p className="text-xs font-bold text-secondary">خطوات الفهم والتطبيق</p>
                      <ol className="space-y-2 list-decimal list-inside text-xs leading-relaxed text-primary">
                        {stemAnswer.stepByStep.map((step, idx) => (
                          <li key={idx}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {stemAnswer.practicalTipAr && (
                    <div className="rounded-2xl border border-outline-variant bg-surface-container-low p-4 space-y-1">
                      <p className="text-xs font-bold text-primary flex items-center gap-1.5">
                        <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                        <span>ملاحظة مخبرية / بيداغوجية</span>
                      </p>
                      <p className="text-xs leading-relaxed text-secondary">{stemAnswer.practicalTipAr}</p>
                    </div>
                  )}

                  {stemAnswer.quickCheckQuestion && (
                    <div className="rounded-2xl border border-outline-variant bg-surface p-4 space-y-2.5">
                      <p className="text-xs font-bold text-primary">تحقق من فهمك</p>
                      <p className="text-xs text-secondary leading-relaxed">{stemAnswer.quickCheckQuestion}</p>
                      {!showQuizAnswer ? (
                        <button
                          type="button"
                          onClick={() => setShowQuizAnswer(true)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline-variant bg-surface-container-low text-xs font-bold text-primary hover:bg-surface-container whitespace-nowrap shrink-0"
                        >
                          <Eye size={13} />
                          <span>إظهار الحل النموذجي</span>
                        </button>
                      ) : (
                        <div className="rounded-xl bg-surface-container-low border border-outline-variant p-3 text-xs font-bold text-primary leading-relaxed">
                          {stemAnswer.quickCheckAnswer}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {!isStemLoading && !stemAnswer && !errorMsg && (
                <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-low/50 p-6 text-center space-y-2">
                  <FlaskConical size={28} className="mx-auto text-primary/60" />
                  <p className="text-xs font-bold text-primary">
                    اسأل المعلم العلمي عن أي قانون أو تجربة أو نتيجة قياس في هذه الشاشة
                  </p>
                  <p className="text-[11px] text-secondary">
                    يدعم الإملاء الصوتي باللغة العربية والفرنسية والقراءة الصوتية للشرح.
                  </p>
                </div>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-4 border-t border-outline-variant bg-surface-container-low space-y-2.5"
            >
              <div className="flex items-center gap-2">
                <VoiceDictationButton
                  onTranscript={(txt) => setQuestion((prev) => (prev ? `${prev} ${txt}` : txt))}
                  onError={(msg) => setErrorMsg(msg)}
                />
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="اطرح سؤالاً علمياً حول هذه التجربة أو الأداة..."
                  className="flex-1 min-h-[40px] rounded-xl border border-outline-variant bg-surface px-3.5 py-2 text-xs text-primary focus:border-primary focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!question.trim() || isStemLoading}
                  aria-label="إرسال السؤال العلمي"
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 disabled:opacity-50 flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  {isStemLoading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                  <span>اسأل</span>
                </button>
              </div>
            </form>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
