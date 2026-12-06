import React, { useState } from 'react';
import { Camera, ChevronDown, ChevronUp, FlaskConical, Sparkles } from 'lucide-react';
import { usePageAi } from '../../context/PageAiContext';
import VoiceDictationButton from './VoiceDictationButton';
import { cn } from '../../lib/utils';

export default function InlinePageAiBar() {
  const {
    activeSpec,
    openCopilot,
    openCameraModal,
    openStemTutor,
  } = usePageAi();

  const [isCollapsed, setIsCollapsed] = useState(false);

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
            onClick={() => setIsCollapsed((prev) => !prev)}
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
            <button
              type="button"
              onClick={openCameraModal}
              className="min-h-[36px] px-3 py-1.5 rounded-xl border border-outline-variant bg-surface hover:bg-surface-container text-xs font-bold text-primary flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Camera size={14} className="shrink-0" />
              <span>فحص بالكاميرا</span>
            </button>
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
            onTranscript={(transcript) => openCopilot(transcript)}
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
    </section>
  );
}
