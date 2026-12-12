import React, { useState } from 'react';
import { Camera, ChevronDown, ChevronUp, FlaskConical, Sparkles, Scan, X } from 'lucide-react';
import { usePageAi } from '../../context/PageAiContext';
import VoiceDictationButton from './VoiceDictationButton';
import { cn } from '../../lib/utils';

const COLLAPSE_STORAGE_KEY = 'mekhbari_ai_bar_collapsed';

export default function InlinePageAiBar() {
  const {
    activeSpec,
    openCopilot,
    openCameraModal,
    openArScanner,
    openStemTutor,
  } = usePageAi();

  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(COLLAPSE_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const toggleCollapsed = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(COLLAPSE_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  return (
    <section
      aria-label="شريط المساعدة الذكية للصفحة"
      dir="rtl"
      className="mb-5 rounded-2xl border border-outline-variant bg-surface-container-low px-4 py-2.5 no-print"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles size={15} className="text-primary shrink-0" />
          <span className="text-xs font-bold text-primary truncate">
            ذكاء اصطناعي · {activeSpec.titleAr}
          </span>
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={isCollapsed ? 'توسيع أدوات الذكاء الاصطناعي' : 'طي شريط الذكاء الاصطناعي'}
            className="p-1 rounded-lg text-secondary hover:text-primary hover:bg-surface-container transition-colors"
          >
            {isCollapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {!isCollapsed &&
            activeSpec.quickActions.slice(0, 2).map((act) => (
              <button
                key={act.id}
                type="button"
                onClick={() => {
                  if (act.mode === 'camera') {
                    openCameraModal();
                  } else if (act.mode === 'tutor') {
                    openStemTutor(act.prompt);
                  } else {
                    openCopilot(act.prompt);
                  }
                }}
                className="min-h-[36px] px-3 py-1.5 rounded-xl border border-outline-variant bg-surface hover:bg-surface-container text-xs font-bold text-primary transition-colors whitespace-nowrap shrink-0"
              >
                {act.label}
              </button>
            ))}

          {activeSpec.supportsCamera && (
            <>
              <button
                type="button"
                onClick={openArScanner}
                className="min-h-[36px] px-3 py-1.5 rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-800 dark:text-sky-300 hover:bg-sky-500/20 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <Scan size={14} className="shrink-0" />
                <span>ماسح AR</span>
              </button>

              <button
                type="button"
                onClick={openCameraModal}
                className="min-h-[36px] px-3 py-1.5 rounded-xl border border-outline-variant bg-surface hover:bg-surface-container text-xs font-bold text-primary flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Camera size={14} className="shrink-0" />
                <span>فحص بالكاميرا</span>
              </button>
            </>
          )}

          {activeSpec.supportsStemTutor && (
            <button
              type="button"
              onClick={() => openStemTutor()}
              className="min-h-[36px] px-3 py-1.5 rounded-xl border border-outline-variant bg-surface hover:bg-surface-container text-xs font-bold text-primary flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <FlaskConical size={14} className="shrink-0" />
              <span>المعلم العلمي</span>
            </button>
          )}

          <VoiceDictationButton
            className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-surface"
            onTranscript={(transcript) => {
              setVoiceError(null);
              openCopilot(transcript);
            }}
            onError={(msg) => setVoiceError(msg)}
          />

          <button
            type="button"
            onClick={() => openCopilot()}
            className={cn(
              'min-h-[36px] px-3.5 py-1.5 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0'
            )}
          >
            <Sparkles size={14} className="shrink-0" />
            <span>مساعد الصفحة</span>
          </button>
        </div>
      </div>

      {voiceError && (
        <div className="mt-2 px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center justify-between gap-2">
          <span>{voiceError}</span>
          <button
            type="button"
            onClick={() => setVoiceError(null)}
            aria-label="إغلاق تنبيه الصوت"
            className="p-0.5 rounded hover:bg-rose-500/15"
          >
            <X size={13} />
          </button>
        </div>
      )}
    </section>
  );
}
