import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Mic, Square } from 'lucide-react';
import { transcribeAudioWithAI } from '../../services/geminiService';
import { cn } from '../../lib/utils';

interface VoiceDictationButtonProps {
  onTranscript: (text: string) => void;
  onError?: (message: string, errorCode?: string) => void;
  languageHint?: string;
  label?: string;
  className?: string;
  disabled?: boolean;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('تعذر قراءة الملف الصوتي.'));
    reader.readAsDataURL(blob);
  });
}

export default function VoiceDictationButton({
  onTranscript,
  onError,
  languageHint = 'Arabic or French',
  label,
  className,
  disabled = false,
}: VoiceDictationButtonProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [seconds, setSeconds] = useState(0);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const cleanupMedia = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    recorderRef.current = null;
  };

  useEffect(() => {
    return () => {
      try {
        if (recorderRef.current && recorderRef.current.state !== 'inactive') {
          recorderRef.current.stop();
        }
      } catch { /* ignore recorder stop error on unmount */ }
      cleanupMedia();
    };
  }, []);

  const startRecording = async () => {
    if (disabled || isTranscribing) return;
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      onError?.('المتصفح الحالي لا يدعم التسجيل الصوتي عبر الميكروفون.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const chosenMime =
        typeof MediaRecorder !== 'undefined'
          ? preferredTypes.find((type) => MediaRecorder.isTypeSupported(type)) || ''
          : '';

      const recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const mime = recorder.mimeType || chosenMime || 'audio/webm';
        const audioBlob = new Blob(chunksRef.current, { type: mime });
        cleanupMedia();
        setIsRecording(false);

        if (audioBlob.size < 400) {
          onError?.('التسجيل الصوتي قصير جداً، يرجى المحاولة بصوت أوضح.');
          return;
        }

        setIsTranscribing(true);
        try {
          const base64 = await blobToBase64(audioBlob);
          const result = await transcribeAudioWithAI({
            audioBase64: base64,
            mimeType: mime,
            languageHint,
          });
          if (result.text) {
            onTranscript(result.text);
          } else {
            onError?.('لم يتم التعرف على كلام واضح في التسجيل.');
          }
        } catch (err: any) {
          onError?.(err?.message || 'تعذر تحويل الصوت إلى نص.', err?.code);
        } finally {
          setIsTranscribing(false);
        }
      };

      recorderRef.current = recorder;
      setSeconds(0);
      setIsRecording(true);
      recorder.start();

      timerRef.current = setInterval(() => {
        setSeconds((prev) => {
          if (prev >= 59) {
            try {
              recorder.stop();
            } catch { /* ignore recorder stop error */ }
            return 60;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (err: any) {
      cleanupMedia();
      setIsRecording(false);
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        onError?.('يرجى السماح بصلاحية الميكروفون في المتصفح لتفعيل الإملاء الصوتي.');
      } else {
        onError?.('تعذر تشغيل الميكروفون. تأكد من توصيل جهاز صوتي.');
      }
    }
  };

  const stopRecording = () => {
    try {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      } else {
        cleanupMedia();
        setIsRecording(false);
      }
    } catch {
      cleanupMedia();
      setIsRecording(false);
    }
  };

  const formattedTime = `00:${String(seconds).padStart(2, '0')}`;

  return (
    <button
      type="button"
      onClick={isRecording ? stopRecording : startRecording}
      disabled={disabled || isTranscribing}
      aria-label={isRecording ? 'إيقاف التسجيل الصوتي' : 'إملاء صوتي بالعربية'}
      title={isRecording ? 'إيقاف التسجيل وإرسال للنسخ' : 'إملاء صوتي'}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 border',
        isRecording
          ? 'bg-error text-on-error border-error hover:bg-error/90'
          : 'bg-surface-container-low text-primary border-outline-variant hover:bg-surface-container',
        (disabled || isTranscribing) && 'opacity-60 cursor-not-allowed',
        className
      )}
    >
      {isTranscribing ? (
        <>
          <Loader2 size={15} className="animate-spin shrink-0" />
          <span>جاري النسخ...</span>
        </>
      ) : isRecording ? (
        <>
          <Square size={13} className="fill-current shrink-0" />
          <span className="font-mono tabular-nums" dir="ltr">
            {formattedTime}
          </span>
          <span>إيقاف</span>
        </>
      ) : (
        <>
          <Mic size={15} className="shrink-0" />
          {label ? <span>{label}</span> : null}
        </>
      )}
    </button>
  );
}
