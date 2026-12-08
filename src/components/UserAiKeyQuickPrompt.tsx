import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Chrome,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { auth, authPersistenceReady } from '../firebase';
import { attachAuthStateObserver } from '../utils/authPersistence';
import {
  deleteUserAiKey,
  getUserAiKeyStatus,
  saveUserAiKey,
  signInWithGoogleForAI,
  subscribeUserAiKeyStatus,
  testUserAiKey,
  UserAiKeyStatus,
  validateGeminiApiKeyFormatClient,
} from '../services/userAiKeyService';

interface UserAiKeyQuickPromptProps {
  errorCode?: string;
  onKeyReady?: () => void;
}

export default function UserAiKeyQuickPrompt({
  errorCode,
  onKeyReady,
}: UserAiKeyQuickPromptProps) {
  const [authUser, setAuthUser] = useState<User | null>(auth.currentUser);
  const [status, setStatus] = useState<UserAiKeyStatus | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showInput, setShowInput] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const unsubAuth = attachAuthStateObserver(
      auth,
      (user) => {
        setAuthUser(user);
        if (user) {
          getUserAiKeyStatus()
            .then((res) => setStatus(res))
            .catch((): null => null);
        } else {
          setStatus(null);
        }
      },
      { persistenceReady: authPersistenceReady }
    );

    const unsubStatus = subscribeUserAiKeyStatus((nextStatus) => {
      setStatus(nextStatus);
    });

    return () => {
      unsubAuth();
      unsubStatus();
    };
  }, []);

  // Auto-open quick drawer if a key or quota error occurred mid-workflow
  useEffect(() => {
    if (
      errorCode === 'USER_KEY_INVALID' ||
      errorCode === 'KEY_QUOTA_EXCEEDED' ||
      errorCode === 'SHARED_KEY_MISSING' ||
      errorCode === 'SHARED_KEY_INVALID'
    ) {
      setIsExpanded(true);
    }
  }, [errorCode]);

  const handleGoogleSignIn = async () => {
    setFeedback(null);
    setIsLoadingAuth(true);
    try {
      await signInWithGoogleForAI();
      const next = await getUserAiKeyStatus();
      setStatus(next);
      setFeedback({ type: 'success', message: 'تم تسجيل الدخول بـ Google بنجاح. يمكنك الآن التحليل بالذكاء الاصطناعي.' });
      onKeyReady?.();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'تعذر تسجيل الدخول عبر Google.' });
    } finally {
      setIsLoadingAuth(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const validation = validateGeminiApiKeyFormatClient(apiKeyInput);
    if (!validation.valid) {
      setFeedback({ type: 'error', message: validation.error || 'صيغة المفتاح غير صالحة.' });
      return;
    }

    setIsSaving(true);
    try {
      const next = await saveUserAiKey(validation.cleaned);
      setStatus(next);
      setApiKeyInput('');
      setShowInput(false);
      setFeedback({
        type: 'success',
        message: `تم حفظ وتشفير المفتاح الشخصي (••••${next.keyLast4 || ''}). يمكنك إعادة المحاولة الآن.`,
      });
      onKeyReady?.();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'تعذر حفظ المفتاح المشفر.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleTest = async () => {
    setFeedback(null);
    const candidate = apiKeyInput.trim();
    if (candidate) {
      const validation = validateGeminiApiKeyFormatClient(candidate);
      if (!validation.valid) {
        setFeedback({ type: 'error', message: validation.error || 'صيغة المفتاح غير صالحة.' });
        return;
      }
    }

    setIsTesting(true);
    try {
      const res = await testUserAiKey(candidate || undefined);
      setFeedback({
        type: 'success',
        message: `الاتصال ناجح (${res.keySource === 'personal' ? 'المفتاح الشخصي' : 'الخادم المشترك'}) · ${res.latencyMs} ms`,
      });
      onKeyReady?.();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'فشل اختبار الاتصال بالذكاء الاصطناعي.' });
    } finally {
      setIsTesting(false);
    }
  };

  const handleDelete = async () => {
    setFeedback(null);
    setIsDeleting(true);
    try {
      const next = await deleteUserAiKey();
      setStatus(next);
      setApiKeyInput('');
      setFeedback({
        type: 'success',
        message: 'تمت إزالة المفتاح الشخصي والعودة إلى الخادم المشترك الافتراضي.',
      });
      onKeyReady?.();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'تعذر حذف المفتاح الشخصي.' });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="rounded-2xl border border-outline/15 bg-surface-container-low/50 px-4 py-3 space-y-3"
      dir="rtl"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 text-xs font-bold text-secondary min-w-0">
          <KeyRound size={14} className="text-primary shrink-0" />
          {!authUser ? (
            <span className="text-amber-800 dark:text-amber-300">
              يلزم تسجيل الدخول لتفعيل التحليل الذكي السحابي أو ربط مفتاحك الشخصي
            </span>
          ) : status?.hasPersonalKey ? (
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-emerald-800 dark:text-emerald-300">
              <span>مفتاح شخصي مشفر</span>
              <span className="opacity-45">·</span>
              <span className="font-mono tabular-nums" dir="ltr">
                ••••{status.keyLast4 || '****'}
              </span>
            </div>
          ) : (
            <span>
              الوضع النشط: الخادم المشترك الافتراضي
              <span className="mx-1.5 opacity-45">·</span>
              يمكنك ربط مفتاح Gemini شخصي اختيارياً
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!authUser ? (
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isLoadingAuth}
              className="px-3 py-1.5 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              {isLoadingAuth ? <Loader2 size={13} className="animate-spin" /> : <Chrome size={13} />}
              <span>تسجيل الدخول بـ Google</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              className="px-3 py-1.5 rounded-xl border border-outline/20 bg-surface text-xs font-bold text-primary hover:bg-surface-container transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <span>{status?.hasPersonalKey ? 'إدارة المفتاح الشخصي' : 'ربط مفتاح شخصي'}</span>
              {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={
            feedback.type === 'success'
              ? 'rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 px-3 py-2 flex items-center gap-2 text-[11px] font-bold text-emerald-900 dark:text-emerald-200'
              : 'rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/30 px-3 py-2 flex items-center gap-2 text-[11px] font-bold text-rose-800 dark:text-rose-200'
          }
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 size={14} className="shrink-0" />
          ) : (
            <AlertCircle size={14} className="shrink-0" />
          )}
          <span className="tabular-nums">{feedback.message}</span>
        </div>
      )}

      {authUser && isExpanded && (
        <form onSubmit={handleSave} className="pt-2 border-t border-outline/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="relative flex-1 flex items-center">
            <input
              type={showInput ? 'text' : 'password'}
              dir="ltr"
              autoComplete="off"
              spellCheck={false}
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="أدخل مفتاح API (يُحفظ مشفراً على الخادم)"
              className="w-full bg-surface border border-outline/20 rounded-xl pl-9 pr-3 py-2 text-xs font-mono text-left text-primary focus:border-primary focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowInput((prev) => !prev)}
              aria-label={showInput ? 'إخفاء المفتاح' : 'إظهار المفتاح'}
              className="absolute left-2.5 p-1 text-secondary hover:text-primary"
            >
              {showInput ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="submit"
              disabled={!apiKeyInput.trim() || isSaving || isTesting || isDeleting}
              className="px-3 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              {isSaving ? <Loader2 size={13} className="animate-spin" /> : <ShieldCheck size={13} />}
              <span>حفظ وتشفير</span>
            </button>

            <button
              type="button"
              onClick={handleTest}
              disabled={isSaving || isTesting || isDeleting}
              className="px-3 py-2 rounded-xl border border-outline/20 bg-surface text-xs font-bold text-primary hover:bg-surface-container transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              {isTesting ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />}
              <span>اختبار</span>
            </button>

            {status?.hasPersonalKey && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={isSaving || isTesting || isDeleting}
                className="px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/30 text-xs font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-100 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                {isDeleting ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                <span>إزالة</span>
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
