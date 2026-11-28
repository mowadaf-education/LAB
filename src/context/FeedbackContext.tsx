import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';
import { cn } from '../lib/utils';

export type FeedbackTone = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  message: string;
  tone: FeedbackTone;
}

export interface ConfirmOptions {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'warning' | 'primary';
}

interface FeedbackContextValue {
  notify: (message: string, tone?: FeedbackTone, durationMs?: number) => void;
  confirm: (options: ConfirmOptions | string) => Promise<boolean>;
}

const FeedbackContext = createContext<FeedbackContextValue | undefined>(undefined);

type GlobalBridge = {
  notify: (message: string, tone?: FeedbackTone, durationMs?: number) => void;
  confirm: (options: ConfirmOptions | string) => Promise<boolean>;
};

let globalBridge: GlobalBridge | null = null;

export function notifyGlobal(message: string, tone: FeedbackTone = 'info', durationMs = 4200): void {
  if (globalBridge) {
    globalBridge.notify(message, tone, durationMs);
  }
}

export function confirmGlobal(options: ConfirmOptions | string): Promise<boolean> {
  if (globalBridge) {
    return globalBridge.confirm(options);
  }
  return Promise.resolve(false);
}

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<{
    options: ConfirmOptions;
    resolve: (value: boolean) => void;
  } | null>(null);

  const dismissToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const notify = useCallback((message: string, tone: FeedbackTone = 'info', durationMs = 4200) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    setToasts(prev => [...prev.slice(-4), { id, message, tone }]);
    if (durationMs > 0) {
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, durationMs);
    }
  }, []);

  const confirm = useCallback((input: ConfirmOptions | string): Promise<boolean> => {
    const options: ConfirmOptions =
      typeof input === 'string'
        ? { title: 'تأكيد الإجراء', message: input, confirmLabel: 'تأكيد', cancelLabel: 'إلغاء', tone: 'danger' }
        : {
            title: input.title || 'تأكيد الإجراء',
            message: input.message,
            confirmLabel: input.confirmLabel || 'تأكيد',
            cancelLabel: input.cancelLabel || 'إلغاء',
            tone: input.tone || 'danger',
          };

    return new Promise<boolean>((resolve) => {
      setConfirmState({ options, resolve });
    });
  }, []);

  useEffect(() => {
    globalBridge = { notify, confirm };
    return () => {
      globalBridge = null;
    };
  }, [notify, confirm]);

  const handleConfirmDecision = (accepted: boolean) => {
    if (!confirmState) return;
    const { resolve } = confirmState;
    setConfirmState(null);
    resolve(accepted);
  };

  useEffect(() => {
    if (!confirmState) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleConfirmDecision(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmState]);

  const toneStyles: Record<FeedbackTone, string> = {
    success: 'bg-emerald-700 text-white border-emerald-500/40',
    error: 'bg-error text-on-error border-error/40',
    warning: 'bg-amber-600 text-white border-amber-400/40',
    info: 'bg-primary text-on-primary border-primary/40',
  };

  const ToneIcon = ({ tone }: { tone: FeedbackTone }) => {
    if (tone === 'success') return <CheckCircle2 size={18} className="shrink-0" />;
    if (tone === 'error') return <XCircle size={18} className="shrink-0" />;
    if (tone === 'warning') return <AlertTriangle size={18} className="shrink-0" />;
    return <Info size={18} className="shrink-0" />;
  };

  return (
    <FeedbackContext.Provider value={{ notify, confirm }}>
      {children}

      {/* Toast Stack */}
      <div
        className="fixed bottom-6 start-6 z-[150] flex flex-col gap-3 max-w-md w-[calc(100vw-3rem)] pointer-events-none rtl"
        dir="rtl"
        aria-live="polite"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              className={cn(
                'pointer-events-auto flex items-center justify-between gap-3 px-5 py-3.5 rounded-2xl shadow-2xl border text-xs sm:text-sm font-black',
                toneStyles[toast.tone]
              )}
            >
              <div className="flex items-center gap-3 leading-relaxed">
                <ToneIcon tone={toast.tone} />
                <span>{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="p-1 rounded-lg opacity-80 hover:opacity-100 hover:bg-white/15 transition-colors shrink-0"
                aria-label="إغلاق التنبيه"
              >
                <X size={15} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Confirmation Dialog */}
      <AnimatePresence>
        {confirmState && (
          <div className="fixed inset-0 z-[160] flex items-center justify-center p-4 rtl" dir="rtl" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => handleConfirmDecision(false)}
              className="absolute inset-0 bg-on-surface/35 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="relative bg-surface w-full max-w-md rounded-3xl shadow-2xl border border-outline/15 p-7 space-y-5"
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    'w-11 h-11 rounded-2xl flex items-center justify-center shrink-0',
                    confirmState.options.tone === 'primary'
                      ? 'bg-primary/10 text-primary'
                      : confirmState.options.tone === 'warning'
                      ? 'bg-amber-500/15 text-amber-700'
                      : 'bg-error/10 text-error'
                  )}
                >
                  <AlertTriangle size={22} />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-lg font-black text-primary">{confirmState.options.title}</h3>
                  <p className="text-sm font-bold text-on-surface/75 whitespace-pre-line leading-relaxed">
                    {confirmState.options.message}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleConfirmDecision(false)}
                  className="px-5 py-2.5 rounded-xl bg-surface-container-low text-on-surface font-black text-sm hover:bg-surface-container-high transition-colors"
                >
                  {confirmState.options.cancelLabel}
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmDecision(true)}
                  className={cn(
                    'px-6 py-2.5 rounded-xl font-black text-sm shadow-lg transition-all active:scale-95',
                    confirmState.options.tone === 'primary'
                      ? 'bg-primary text-on-primary hover:bg-primary-container'
                      : confirmState.options.tone === 'warning'
                      ? 'bg-amber-600 text-white hover:bg-amber-700'
                      : 'bg-error text-on-error hover:opacity-90'
                  )}
                >
                  {confirmState.options.confirmLabel}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </FeedbackContext.Provider>
  );
}

export function useFeedback(): FeedbackContextValue {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    return {
      notify: notifyGlobal,
      confirm: confirmGlobal,
    };
  }
  return ctx;
}
