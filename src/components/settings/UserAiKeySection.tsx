import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  Chrome,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { auth, authPersistenceReady } from '../../firebase';
import { attachAuthStateObserver } from '../../utils/authPersistence';
import {
  deleteUserAiKey,
  getUserAiKeyStatus,
  linkGoogleAccountForAI,
  saveUserAiKey,
  signInWithGoogleForAI,
  subscribeUserAiKeyStatus,
  testUserAiKey,
  UserAiKeyStatus,
  validateGeminiApiKeyFormatClient,
} from '../../services/userAiKeyService';

interface UserAiKeySectionProps {
  onToast?: (message: string, type?: 'success' | 'error') => void;
}

function formatIsoDateShort(iso: string | null): string | null {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat('ar-DZ', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return null;
  }
}

export default function UserAiKeySection({ onToast }: UserAiKeySectionProps) {
  const [authUser, setAuthUser] = useState<User | null>(auth.currentUser);
  const [status, setStatus] = useState<UserAiKeyStatus | null>(null);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showKeyInput, setShowKeyInput] = useState(false);

  const [isLoadingStatus, setIsLoadingStatus] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAuthActionLoading, setIsAuthActionLoading] = useState(false);

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const unsubAuth = attachAuthStateObserver(
      auth,
      (user) => {
        setAuthUser(user);
        if (user) {
          setIsLoadingStatus(true);
          getUserAiKeyStatus()
            .then((res) => setStatus(res))
            .catch((): null => null)
            .finally(() => setIsLoadingStatus(false));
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

  const isGoogleLinked = Boolean(authUser?.providerData?.some((p) => p.providerId === 'google.com'));

  const handleGoogleSignIn = async () => {
    setFeedback(null);
    setIsAuthActionLoading(true);
    try {
      await signInWithGoogleForAI();
      const nextStatus = await getUserAiKeyStatus();
      setStatus(nextStatus);
      setFeedback({ type: 'success', message: 'تم تسجيل الدخول بحساب Google وتحديث حالة المفتاح بنجاح.' });
      onToast?.('تم تسجيل الدخول بحساب Google بنجاح.', 'success');
    } catch (err: any) {
      const msg = err?.message || 'تعذر تسجيل الدخول عبر Google.';
      setFeedback({ type: 'error', message: msg });
      onToast?.(msg, 'error');
    } finally {
      setIsAuthActionLoading(false);
    }
  };

  const handleGoogleLink = async () => {
    setFeedback(null);
    setIsAuthActionLoading(true);
    try {
      const linkedUser = await linkGoogleAccountForAI();
      setAuthUser(linkedUser);
      setFeedback({ type: 'success', message: 'تم ربط حساب Google بحسابك الحالي بنجاح.' });
      onToast?.('تم ربط حساب Google بنجاح.', 'success');
    } catch (err: any) {
      const msg = err?.message || 'تعذر ربط حساب Google.';
      setFeedback({ type: 'error', message: msg });
      onToast?.(msg, 'error');
    } finally {
      setIsAuthActionLoading(false);
    }
  };

  const handleSaveKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const validation = validateGeminiApiKeyFormatClient(apiKeyInput);
    if (!validation.valid) {
      setFeedback({ type: 'error', message: validation.error || 'صيغة المفتاح غير صالحة.' });
      return;
    }

    setIsSaving(true);
    try {
      const nextStatus = await saveUserAiKey(validation.cleaned);
      setStatus(nextStatus);
      setApiKeyInput('');
      setShowKeyInput(false);
      const okMsg = `تم تشفير المفتاح وحفظه على الخادم بأمان (ينتهي بـ ••••${nextStatus.keyLast4 || ''}).`;
      setFeedback({ type: 'success', message: okMsg });
      onToast?.(okMsg, 'success');
    } catch (err: any) {
      const msg = err?.message || 'تعذر حفظ المفتاح المشفر.';
      setFeedback({ type: 'error', message: msg });
      onToast?.(msg, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestKey = async () => {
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
      const sourceLabel = res.keySource === 'personal' ? 'المفتاح الشخصي' : 'مفتاح الخادم المشترك';
      const okMsg = `نجح الاتصال عبر ${sourceLabel} · النموذج: ${res.modelUsed} · زمن الاستجابة: ${res.latencyMs} ms`;
      setFeedback({ type: 'success', message: okMsg });
      onToast?.(okMsg, 'success');
    } catch (err: any) {
      const msg = err?.message || 'فشل اختبار الاتصال بـ Gemini.';
      setFeedback({ type: 'error', message: msg });
      onToast?.(msg, 'error');
    } finally {
      setIsTesting(false);
    }
  };

  const handleDeleteKey = async () => {
    setFeedback(null);
    setIsDeleting(true);
    try {
      const nextStatus = await deleteUserAiKey();
      setStatus(nextStatus);
      setApiKeyInput('');
      const okMsg = 'تم حذف المفتاح الشخصي والعودة إلى وضع الخادم المشترك الافتراضي.';
      setFeedback({ type: 'success', message: okMsg });
      onToast?.(okMsg, 'success');
    } catch (err: any) {
      const msg = err?.message || 'تعذر حذف المفتاح الشخصي.';
      setFeedback({ type: 'error', message: msg });
      onToast?.(msg, 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const updatedLabel = formatIsoDateShort(status?.updatedAt || null);
  const verifiedLabel = formatIsoDateShort(status?.verifiedAt || null);

  return (
    <section
      aria-labelledby="settings-ai-key-heading"
      className="bg-surface border border-outline-variant/40 rounded-3xl p-6 sm:p-8 space-y-6"
      dir="rtl"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-outline-variant/25">
        <div className="space-y-1">
          <h3 id="settings-ai-key-heading" className="text-xl sm:text-2xl font-black text-primary flex items-center gap-2.5">
            <KeyRound size={22} className="text-secondary shrink-0" />
            <span>الذكاء الاصطناعي ومفتاح Gemini الشخصي</span>
          </h3>
          <p className="text-xs sm:text-sm font-medium text-secondary">
            اربط مفتاح Gemini API الخاص بك ليُشفّر عبر الخادم (AES-256-GCM) ويُستخدم تلقائياً على الموقع ورابط GitHub Pages، أو اعتمد على الخادم المشترك كخيار احتياطي.
          </p>
        </div>

        <a
          href="https://aistudio.google.com/apikey"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-outline-variant/40 text-xs font-bold text-primary hover:bg-surface-container-low transition-colors whitespace-nowrap shrink-0"
        >
          <span>إنشاء مفتاح في AI Studio</span>
          <ExternalLink size={14} />
        </a>
      </div>

      {/* Authentication & Google Sign-In Status Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 border-b border-outline-variant/20">
        <div className="space-y-1 min-w-0">
          <div className="text-xs font-bold text-secondary">الهوية وحالة المصادقة</div>
          {authUser ? (
            <div className="text-sm font-bold text-primary flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="truncate">{authUser.email || authUser.displayName || authUser.uid}</span>
              <span className="text-secondary/50">·</span>
              <span className={isGoogleLinked ? 'text-emerald-700 dark:text-emerald-400' : 'text-secondary'}>
                {isGoogleLinked ? 'حساب Google مرتبط' : 'حساب المنصة (Firebase Auth)'}
              </span>
            </div>
          ) : (
            <div className="text-sm font-bold text-amber-700 dark:text-amber-300">
              غير مسجل الدخول · يرجى تسجيل الدخول بحساب Google أو حسابك لتخزين مفتاح شخصي
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!authUser ? (
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isAuthActionLoading}
              className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              {isAuthActionLoading ? <Loader2 size={15} className="animate-spin" /> : <Chrome size={15} />}
              <span>تسجيل الدخول بـ Google</span>
            </button>
          ) : !isGoogleLinked ? (
            <button
              type="button"
              onClick={handleGoogleLink}
              disabled={isAuthActionLoading}
              className="px-4 py-2 rounded-xl border border-outline-variant/40 bg-surface text-xs font-bold text-primary hover:bg-surface-container-low transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              {isAuthActionLoading ? <Loader2 size={15} className="animate-spin" /> : <Chrome size={15} className="text-[#4285F4]" />}
              <span>ربط حساب Google</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Active Mode Metadata Strip (No pill clutter, · separated) */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-secondary py-1">
        {isLoadingStatus ? (
          <span className="inline-flex items-center gap-2 text-primary">
            <Loader2 size={14} className="animate-spin" />
            <span>جاري التحقق من حالة المفتاح المشفر...</span>
          </span>
        ) : !authUser ? (
          <span>الوضع النشط: يتطلب تسجيل الدخول لحفظ مفتاح شخصي وتفعيل التحليل السحابي</span>
        ) : status?.hasPersonalKey ? (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-emerald-800 dark:text-emerald-300">
            <ShieldCheck size={15} className="shrink-0" />
            <span>الوضع النشط: مفتاح شخصي مشفر</span>
            <span className="opacity-45">·</span>
            <span className="font-mono tabular-nums" dir="ltr">
              ••••{status.keyLast4 || '****'}
            </span>
            {verifiedLabel && (
              <>
                <span className="opacity-45">·</span>
                <span className="tabular-nums text-secondary">آخر اختبار: {verifiedLabel}</span>
              </>
            )}
            {updatedLabel && !verifiedLabel && (
              <>
                <span className="opacity-45">·</span>
                <span className="tabular-nums text-secondary">تم الحفظ: {updatedLabel}</span>
              </>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-primary">الوضع النشط: الخادم المشترك الافتراضي</span>
            <span className="opacity-45">·</span>
            <span>لا يوجد مفتاح شخصي محفوظ بعد</span>
          </div>
        )}
      </div>

      {status?.hasPersonalKey && status?.persistentEncryption === false && (
        <p className="text-[11px] font-medium text-amber-700 dark:text-amber-300 leading-relaxed">
          ملاحظة: خادم المعاينة يستخدم مفتاح تشفير مؤقت للجلسة الحالية لأن متغير <span dir="ltr" className="font-mono">AI_KEY_ENCRYPTION_SECRET</span> غير مضبوط بعد؛ لضمان بقاء التشفير عبر إعادة تشغيل الخادم ومشاركته مع Firebase Functions، أضف هذا المتغير في إعدادات البيئة.
        </p>
      )}

      {/* Feedback Banner */}
      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={
            feedback.type === 'success'
              ? 'rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 px-4 py-3 flex items-start gap-2.5 text-xs font-bold text-emerald-900 dark:text-emerald-200'
              : 'rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/30 px-4 py-3 flex items-start gap-2.5 text-xs font-bold text-rose-800 dark:text-rose-200'
          }
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
          ) : (
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
          )}
          <span className="leading-relaxed tabular-nums">{feedback.message}</span>
        </div>
      )}

      {/* Masked API Key Form */}
      <form onSubmit={handleSaveKey} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="settings-gemini-api-key" className="block text-xs font-bold text-secondary">
            {status?.hasPersonalKey ? 'تحديث مفتاح Gemini الشخصي (يستبدل المفتاح المشفر الحالي)' : 'إدخال مفتاح Gemini API الشخصي'}
          </label>
          <div className="relative flex items-center">
            <input
              id="settings-gemini-api-key"
              type={showKeyInput ? 'text' : 'password'}
              dir="ltr"
              autoComplete="off"
              spellCheck={false}
              disabled={!authUser || isSaving || isDeleting}
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="أدخل مفتاح API هنا..."
              className="w-full bg-surface-container-low/60 border border-outline-variant/40 rounded-xl pl-11 pr-4 py-3 text-sm font-mono text-left text-primary focus:border-primary focus:outline-none disabled:opacity-50"
            />
            <button
              type="button"
              onClick={() => setShowKeyInput((prev) => !prev)}
              aria-label={showKeyInput ? 'إخفاء المفتاح' : 'إظهار المفتاح'}
              className="absolute left-3 p-1.5 text-secondary hover:text-primary transition-colors"
            >
              {showKeyInput ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <p className="text-[11px] font-medium text-secondary/80">
            يُرسل المفتاح عبر اتصال مشفر ويُحفظ مشفراً على الخادم فقط دون تخزينه في المتصفح أو إرجاعه بصيغته الأصلية.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="submit"
            disabled={!authUser || !apiKeyInput.trim() || isSaving || isTesting || isDeleting}
            className="px-4 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            {isSaving ? <Loader2 size={15} className="animate-spin" /> : <ShieldCheck size={15} />}
            <span>حفظ وتشفير المفتاح</span>
          </button>

          <button
            type="button"
            onClick={handleTestKey}
            disabled={!authUser || isSaving || isTesting || isDeleting}
            className="px-4 py-2.5 rounded-xl border border-outline-variant/40 bg-surface text-xs font-bold text-primary hover:bg-surface-container-low transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            {isTesting ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle2 size={15} />}
            <span>{apiKeyInput.trim() ? 'اختبار المفتاح المدخل' : 'اختبار الاتصال'}</span>
          </button>

          {status?.hasPersonalKey && (
            <button
              type="button"
              onClick={handleDeleteKey}
              disabled={!authUser || isSaving || isTesting || isDeleting}
              className="px-4 py-2.5 rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/60 dark:bg-rose-950/30 text-xs font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/60 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              {isDeleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
              <span>حذف المفتاح الشخصي</span>
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
