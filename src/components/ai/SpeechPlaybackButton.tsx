import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Square, Volume2 } from 'lucide-react';
import { generateSpeechWithAI } from '../../services/geminiService';
import { usePageAi } from '../../context/PageAiContext';
import { cn } from '../../lib/utils';

interface SpeechPlaybackButtonProps {
  messageId: string;
  text: string;
  onError?: (message: string, errorCode?: string) => void;
  label?: string;
  className?: string;
}

export default function SpeechPlaybackButton({
  messageId,
  text,
  onError,
  label = 'استماع',
  className,
}: SpeechPlaybackButtonProps) {
  const { activeSpeechMessageId, setActiveSpeechMessageId } = usePageAi();
  const [isLoading, setIsLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cachedDataUrlRef = useRef<string | null>(null);

  const isPlaying = activeSpeechMessageId === messageId;

  const stopAudio = () => {
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch { /* ignore audio cleanup error */ }
      audioRef.current = null;
    }
    if (activeSpeechMessageId === messageId) {
      setActiveSpeechMessageId(null);
    }
  };

  useEffect(() => {
    if (activeSpeechMessageId !== messageId && audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch { /* ignore audio cleanup error */ }
      audioRef.current = null;
    }
  }, [activeSpeechMessageId, messageId]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        try {
          audioRef.current.pause();
        } catch { /* ignore audio cleanup error */ }
        audioRef.current = null;
      }
    };
  }, []);

  const handleTogglePlay = async () => {
    if (isPlaying) {
      stopAudio();
      return;
    }

    const clean = text.trim();
    if (!clean) return;

    setIsLoading(true);
    try {
      let dataUrl = cachedDataUrlRef.current;
      if (!dataUrl) {
        const res = await generateSpeechWithAI({ text: clean });
        dataUrl = `data:${res.mimeType || 'audio/wav'};base64,${res.audioBase64}`;
        cachedDataUrlRef.current = dataUrl;
      }

      const audio = new Audio(dataUrl);
      audioRef.current = audio;
      setActiveSpeechMessageId(messageId);

      audio.onended = () => {
        audioRef.current = null;
        setActiveSpeechMessageId(null);
      };
      audio.onerror = () => {
        audioRef.current = null;
        setActiveSpeechMessageId(null);
        onError?.('تعذر تشغيل الملف الصوتي في المتصفح.');
      };

      await audio.play();
    } catch (err: any) {
      setActiveSpeechMessageId(null);
      onError?.(err?.message || 'تعذر توليد القراءة الصوتية.', err?.code);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleTogglePlay}
      disabled={isLoading || !text.trim()}
      aria-label={isPlaying ? 'إيقاف القراءة الصوتية' : 'استماع للرد صوتياً'}
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors whitespace-nowrap shrink-0',
        isPlaying
          ? 'bg-primary text-on-primary border-primary'
          : 'bg-surface text-primary border-outline-variant hover:bg-surface-container-low',
        isLoading && 'opacity-60 cursor-wait',
        className
      )}
    >
      {isLoading ? (
        <Loader2 size={13} className="animate-spin shrink-0" />
      ) : isPlaying ? (
        <Square size={11} className="fill-current shrink-0" />
      ) : (
        <Volume2 size={13} className="shrink-0" />
      )}
      <span>{isLoading ? 'تحضير الصوت...' : isPlaying ? 'إيقاف' : label}</span>
    </button>
  );
}
