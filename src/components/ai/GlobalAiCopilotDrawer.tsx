import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  FlaskConical,
  ImagePlus,
  Loader2,
  Scan,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePageAi } from '../../context/PageAiContext';
import VoiceDictationButton from './VoiceDictationButton';
import SpeechPlaybackButton from './SpeechPlaybackButton';
import UserAiKeyQuickPrompt from '../UserAiKeyQuickPrompt';

function readImageAsCompressedJpeg(file: File, maxDim = 960): Promise<{ base64: string; mimeType: string; previewUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('تعذر معالجة الصورة.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
        resolve({
          base64: dataUrl.split(',')[1] || '',
          mimeType: 'image/jpeg',
          previewUrl: dataUrl,
        });
      };
      img.onerror = () => reject(new Error('ملف الصورة غير صالح.'));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('تعذر قراءة الصورة.'));
    reader.readAsDataURL(file);
  });
}

export default function GlobalAiCopilotDrawer() {
  const {
    activeSpec,
    isCopilotOpen,
    closeCopilot,
    messages,
    clearMessages,
    isGenerating,
    lastErrorCode,
    sendCopilotPrompt,
    openCameraModal,
    openArScanner,
    openStemTutor,
    openProposalPreview,
    pendingQuickPrompt,
    consumePendingQuickPrompt,
  } = usePageAi();

  const [inputText, setInputText] = useState('');
  const [attachedImage, setAttachedImage] = useState<{
    base64: string;
    mimeType: string;
    previewUrl: string;
  } | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isCopilotOpen && pendingQuickPrompt) {
      const prompt = pendingQuickPrompt;
      consumePendingQuickPrompt();
      setLocalError(null);
      sendCopilotPrompt(prompt);
    }
  }, [isCopilotOpen, pendingQuickPrompt, consumePendingQuickPrompt, sendCopilotPrompt]);

  useEffect(() => {
    if (isCopilotOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isCopilotOpen, messages.length, isGenerating]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputText.trim() && !attachedImage) || isGenerating) return;
    const textToSend = inputText.trim() || 'افحص هذه الصورة في سياق الصفحة الحالية واقترح ما يلزم.';
    const img = attachedImage;
    setInputText('');
    setAttachedImage(null);
    setLocalError(null);
    await sendCopilotPrompt(
      textToSend,
      img
        ? {
            imageBase64: img.base64,
            imageMimeType: img.mimeType,
            imagePreviewUrl: img.previewUrl,
          }
        : undefined
    );
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const processed = await readImageAsCompressedJpeg(file);
      setAttachedImage(processed);
      setLocalError(null);
    } catch (err: any) {
      setLocalError(err?.message || 'تعذر إرفاق الصورة.');
    }
    e.target.value = '';
  };

  return (
    <AnimatePresence>
      {isCopilotOpen && (
        <div className="fixed inset-0 z-[120] flex justify-end no-print" dir="rtl">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCopilot}
            className="absolute inset-0 bg-black/50 backdrop-blur-xs"
          />
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            aria-label="المساعد الذكي للسياق الحالي"
            className="relative w-full max-w-lg h-full bg-surface border-e border-outline-variant shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-outline-variant bg-surface-container-low flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-primary flex items-center gap-2 truncate">
                  <Sparkles size={18} className="shrink-0" />
                  <span>المساعد الذكي للصفحة</span>
                </h2>
                <p className="text-xs text-secondary truncate mt-0.5">
                  {activeSpec.titleAr} · معاينة وتأكيد قبل الحفظ
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {activeSpec.supportsCamera && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        closeCopilot();
                        openArScanner();
                      }}
                      title="ماسح AR"
                      aria-label="ماسح AR"
                      className="p-2 rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-800 dark:text-sky-300 hover:bg-sky-500/20 transition-colors cursor-pointer"
                    >
                      <Scan size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closeCopilot();
                        openCameraModal();
                      }}
                      title="فحص بالكاميرا"
                      aria-label="فحص بالكاميرا"
                      className="p-2 rounded-xl border border-outline-variant bg-surface hover:bg-surface-container text-primary transition-colors cursor-pointer"
                    >
                      <Camera size={16} />
                    </button>
                  </>
                )}
                {activeSpec.supportsStemTutor && (
                  <button
                    type="button"
                    onClick={() => {
                      closeCopilot();
                      openStemTutor();
                    }}
                    title="فتح المعلم العلمي STEM"
                    className="p-2 rounded-xl border border-outline-variant bg-surface hover:bg-surface-container text-primary transition-colors"
                  >
                    <FlaskConical size={16} />
                  </button>
                )}
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={clearMessages}
                    title="مسح محادثة هذه الصفحة"
                    className="p-2 rounded-xl hover:bg-surface-container text-secondary hover:text-error transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeCopilot}
                  aria-label="إغلاق المساعد الذكي"
                  className="p-2 rounded-xl hover:bg-surface-container text-secondary hover:text-primary transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {/* Quick Actions */}
              <div className="rounded-2xl border border-outline-variant bg-surface-container-low p-3.5 space-y-2">
                <p className="text-[11px] font-bold text-secondary">
                  إجراءات سريعة مخصصة لصفحة {activeSpec.titleAr}
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeSpec.quickActions.map((act) => (
                    <button
                      key={act.id}
                      type="button"
                      disabled={isGenerating}
                      onClick={() => {
                        if (act.mode === 'camera') {
                          closeCopilot();
                          openCameraModal();
                        } else if (act.mode === 'tutor') {
                          closeCopilot();
                          openStemTutor(act.prompt);
                        } else {
                          sendCopilotPrompt(act.prompt);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl border border-outline-variant bg-surface hover:bg-surface-container text-xs font-bold text-primary transition-colors whitespace-nowrap shrink-0"
                    >
                      {act.label}
                    </button>
                  ))}
                </div>
              </div>

              {messages.length === 0 && !isGenerating && (
                <div className="rounded-2xl border border-dashed border-outline-variant p-6 text-center space-y-2 text-secondary">
                  <Sparkles size={26} className="mx-auto text-primary/60" />
                  <p className="text-xs font-bold text-primary">
                    مرحباً! أستطيع قراءة معطيات «{activeSpec.titleAr}» ومساعدتك بالتحليل أو الصياغة أو التعبئة.
                  </p>
                  <p className="text-[11px]">
                    اختر إجراءً سريعاً أعلاه، أو تحدّث عبر الميكروفون، أو أرفق صورة مباشرة.
                  </p>
                </div>
              )}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={
                    msg.role === 'user'
                      ? 'ms-auto max-w-[88%] rounded-2xl bg-primary text-on-primary px-4 py-3 text-xs leading-relaxed space-y-2'
                      : 'me-auto w-full rounded-2xl border border-outline-variant bg-surface p-4 text-xs leading-relaxed text-primary space-y-3'
                  }
                >
                  {msg.imagePreviewUrl && (
                    <img
                      src={msg.imagePreviewUrl}
                      alt="صورة مرفقة"
                      className="max-h-44 rounded-xl object-contain border border-white/20"
                    />
                  )}
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {msg.role === 'assistant' && !msg.errorCode && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-outline-variant/60">
                      <SpeechPlaybackButton
                        messageId={msg.id}
                        text={msg.spokenSummaryAr || msg.text}
                        label="استماع صوتي"
                        onError={(m) => setLocalError(m)}
                      />

                      {msg.proposal && msg.proposal.fields && msg.proposal.fields.length > 0 && (
                        <button
                          type="button"
                          onClick={() => openProposalPreview(msg.proposal!)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-on-primary text-[11px] font-bold hover:bg-primary/90 whitespace-nowrap shrink-0"
                        >
                          <ShieldCheck size={13} />
                          <span>معاينة واعتماد المقترحات</span>
                        </button>
                      )}
                    </div>
                  )}

                  {msg.errorCode && <UserAiKeyQuickPrompt errorCode={msg.errorCode} />}

                  {msg.role === 'assistant' && msg.followUpPrompts && msg.followUpPrompts.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {msg.followUpPrompts.map((fp, i) => (
                        <button
                          key={i}
                          type="button"
                          disabled={isGenerating}
                          onClick={() => sendCopilotPrompt(fp)}
                          className="px-2.5 py-1 rounded-lg border border-outline-variant bg-surface-container-low hover:bg-surface-container text-[11px] font-bold text-secondary hover:text-primary text-start"
                        >
                          {fp}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {isGenerating && (
                <div className="rounded-2xl border border-outline-variant bg-surface-container-low p-4 flex items-center gap-2.5 text-xs font-bold text-primary">
                  <Loader2 size={16} className="animate-spin shrink-0" />
                  <span>جاري التحليل بناءً على بيانات الصفحة...</span>
                </div>
              )}

              {localError && (
                <div className="rounded-xl border border-rose-300 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/30 px-3.5 py-2.5 text-xs font-bold text-rose-800 dark:text-rose-200">
                  {localError}
                </div>
              )}

              {lastErrorCode && messages.length === 0 && (
                <UserAiKeyQuickPrompt errorCode={lastErrorCode} />
              )}

              <div ref={endRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="p-4 border-t border-outline-variant bg-surface-container-low space-y-2.5"
            >
              {attachedImage && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-outline-variant bg-surface p-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={attachedImage.previewUrl}
                      alt="معاينة المرفق"
                      className="w-10 h-10 rounded-lg object-cover shrink-0"
                    />
                    <span className="text-xs font-bold text-primary truncate">صورة جاهزة للإرسال</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachedImage(null)}
                    className="p-1.5 rounded-lg text-secondary hover:text-error"
                  >
                    <X size={15} />
                  </button>
                </div>
              )}

              <div className="flex items-end gap-2">
                <VoiceDictationButton
                  onTranscript={(txt) => setInputText((prev) => (prev ? `${prev} ${txt}` : txt))}
                  onError={(msg) => setLocalError(msg)}
                  disabled={isGenerating}
                />

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="إرفاق صورة أو مستند"
                  aria-label="إرفاق صورة"
                  className="min-h-[40px] px-3 py-2 rounded-xl border border-outline-variant bg-surface hover:bg-surface-container text-primary transition-colors shrink-0"
                >
                  <ImagePlus size={16} />
                </button>

                <textarea
                  rows={1}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e);
                    }
                  }}
                  placeholder={`اسأل أو اطلب مسودة في ${activeSpec.titleAr}...`}
                  className="flex-1 min-h-[40px] max-h-28 resize-none rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 text-xs text-primary focus:border-primary focus:outline-none"
                />

                <button
                  type="submit"
                  disabled={(!inputText.trim() && !attachedImage) || isGenerating}
                  aria-label="إرسال الطلب"
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 disabled:opacity-50 flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  {isGenerating ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                  <span>إرسال</span>
                </button>
              </div>
            </form>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
