import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ConfirmationResult,
  RecaptchaVerifier,
  User,
  signInWithPhoneNumber,
} from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  KeyRound,
  Loader2,
  MessageSquareCode,
  Phone,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { auth, ensureFraudDefenseInitialized } from '../firebase';
import {
  getPhoneAuthErrorInfo,
  isCompleteOtpCode,
  prepareSmsPhoneE164,
  sanitizeOtpCode,
} from '../utils/phoneAuth';

interface PhoneSmsAuthFormProps {
  onAuthenticated: (user: User) => Promise<void>;
  onErrorChange?: (errorNode: React.ReactNode | '') => void;
  onSuccessInfoChange?: (message: string | null) => void;
}

const RESEND_COOLDOWN_SECONDS = 60;

export default function PhoneSmsAuthForm({
  onAuthenticated,
  onErrorChange,
  onSuccessInfoChange,
}: PhoneSmsAuthFormProps) {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneInput, setPhoneInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [sentPhoneE164, setSentPhoneE164] = useState('');
  const [sentPhoneDisplay, setSentPhoneDisplay] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [copiedDomain, setCopiedDomain] = useState(false);

  const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);
  const recaptchaHostRef = useRef<HTMLDivElement | null>(null);
  const otpInputRef = useRef<HTMLInputElement | null>(null);
  const inFlightSendRef = useRef(false);

  const previewPrepared = useMemo(() => {
    if (!phoneInput.trim()) return null;
    return prepareSmsPhoneE164(phoneInput);
  }, [phoneInput]);

  const clearRecaptcha = () => {
    if (recaptchaVerifierRef.current) {
      try {
        recaptchaVerifierRef.current.clear();
      } catch {
        // Ignore teardown warnings from external reCAPTCHA DOM
      }
      recaptchaVerifierRef.current = null;
    }
    if (recaptchaHostRef.current) {
      recaptchaHostRef.current.innerHTML = '';
    }
  };

  useEffect(() => {
    return () => {
      clearRecaptcha();
    };
  }, []);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  useEffect(() => {
    if (step === 'otp') {
      window.setTimeout(() => {
        otpInputRef.current?.focus();
      }, 80);
    }
  }, [step]);

  const renderStructuredPhoneError = (err: unknown) => {
    const currentHost = typeof window !== 'undefined' ? window.location.hostname : '';
    const projectId = auth.app.options.projectId || 'education-dz-lab';
    const info = getPhoneAuthErrorInfo(err, { currentHost, projectId });

    if (info.needsDomainAllowlist) {
      onErrorChange?.(
        <div className="text-right p-4 bg-error/10 rounded-2xl border border-error/30 space-y-3">
          <div className="flex items-center gap-2 text-error font-black text-xs">
            <AlertCircle size={18} className="shrink-0" />
            <span>النطاق غير مصرح به في إعدادات Firebase</span>
          </div>
          <p className="text-[11px] text-on-surface/80 leading-relaxed">
            لتفعيل التحقق عبر SMS من هذا الرابط، أضف النطاق التالي ضمن{' '}
            <b>Authorized Domains</b> في إعدادات Firebase:
          </p>
          <div className="bg-surface p-2.5 rounded-xl border border-outline/20 font-mono text-[11px] select-all flex items-center justify-between text-left dir-ltr gap-2">
            <span className="font-bold text-primary truncate">{currentHost}</span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(currentHost);
                setCopiedDomain(true);
                window.setTimeout(() => setCopiedDomain(false), 3000);
              }}
              className="text-[10px] bg-primary hover:bg-primary-container text-on-primary px-3 py-1 rounded-lg font-sans font-bold transition-all shrink-0 flex items-center gap-1"
            >
              {copiedDomain ? <Check size={12} /> : <Copy size={12} />}
              <span>{copiedDomain ? 'تم النسخ!' : 'نسخ النطاق'}</span>
            </button>
          </div>
          <a
            href={`https://console.firebase.google.com/project/${projectId}/authentication/settings`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-primary text-on-primary py-2.5 rounded-xl text-center text-xs font-black hover:bg-primary-container transition-colors shadow-md flex items-center justify-center gap-2"
          >
            <span>فتح إعدادات النطاقات في Firebase</span>
            <ExternalLink size={14} />
          </a>
        </div>
      );
      return;
    }

    if (info.needsProviderEnable) {
      onErrorChange?.(
        <div className="text-right p-4 bg-amber-500/10 rounded-2xl border border-amber-500/30 space-y-2.5">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-black text-xs">
            <AlertCircle size={17} className="shrink-0" />
            <span>يرجى تفعيل مزود الهاتف (Phone) في Firebase Console</span>
          </div>
          <p className="text-[11px] text-on-surface/80 leading-relaxed font-medium">
            {info.message} انتقل إلى <b>Authentication &gt; Sign-in method</b> ثم فعّل{' '}
            <b>Phone</b> (ويمكنك إضافة أرقام اختبار للتجربة السريعة).
          </p>
          <a
            href={`https://console.firebase.google.com/project/${projectId}/authentication/providers`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-primary text-on-primary py-2 rounded-xl text-center text-xs font-black hover:bg-primary-container transition-colors flex items-center justify-center gap-2"
          >
            <span>فتح مزودي تسجيل الدخول في Firebase</span>
            <ExternalLink size={14} />
          </a>
        </div>
      );
      return;
    }

    if (info.needsAppCheckSetup) {
      onErrorChange?.(
        <div className="text-right p-4 bg-amber-500/10 rounded-2xl border border-amber-500/30 space-y-2.5">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-black text-xs">
            <AlertCircle size={17} className="shrink-0" />
            <span>يتطلب فحص أمان التطبيق (Firebase App Check) تفعيل هذا النطاق</span>
          </div>
          <p className="text-[11px] text-on-surface/80 leading-relaxed font-medium">
            {info.message} كما يمكنك التحقق من حالة فرض <b>Firebase App Check</b> على خدمة Authentication في لوحة تحكم المشروع.
          </p>
          {currentHost && (
            <div className="bg-surface p-2.5 rounded-xl border border-outline/20 font-mono text-[11px] select-all flex items-center justify-between text-left dir-ltr gap-2">
              <span className="font-bold text-primary truncate">{currentHost}</span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(currentHost);
                  setCopiedDomain(true);
                  window.setTimeout(() => setCopiedDomain(false), 3000);
                }}
                className="text-[10px] bg-primary hover:bg-primary-container text-on-primary px-3 py-1 rounded-lg font-sans font-bold transition-all shrink-0 flex items-center gap-1"
              >
                {copiedDomain ? <Check size={12} /> : <Copy size={12} />}
                <span>{copiedDomain ? 'تم النسخ!' : 'نسخ النطاق'}</span>
              </button>
            </div>
          )}
          <a
            href={`https://console.firebase.google.com/project/${projectId}/appcheck/apps`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-primary text-on-primary py-2 rounded-xl text-center text-xs font-black hover:bg-primary-container transition-colors flex items-center justify-center gap-2"
          >
            <span>فتح إعدادات App Check في Firebase</span>
            <ExternalLink size={14} />
          </a>
        </div>
      );
      return;
    }

    onErrorChange?.(info.message);
  };

  const sendVerificationSms = async (rawOrE164Phone: string) => {
    if (inFlightSendRef.current) return;

    const prepared = prepareSmsPhoneE164(rawOrE164Phone);
    if (!prepared.valid) {
      onErrorChange?.(prepared.error || 'يرجى إدخال رقم هاتف صحيح.');
      return;
    }

    inFlightSendRef.current = true;
    onErrorChange?.('');
    onSuccessInfoChange?.(null);
    setSendingOtp(true);

    try {
      await ensureFraudDefenseInitialized();

      // Always reset prior reCAPTCHA instance before creating a fresh verifier
      clearRecaptcha();
      const containerEl = recaptchaHostRef.current;
      if (!containerEl) {
        throw new Error('auth/missing-recaptcha-token');
      }

      auth.languageCode = 'ar';
      const verifier = new RecaptchaVerifier(auth, containerEl, {
        size: 'invisible',
        callback: () => {
          // Verified automatically before SMS dispatch
        },
        'expired-callback': () => {
          // Keep verifier intact until signInWithPhoneNumber finishes its own _reset()
        },
      });
      recaptchaVerifierRef.current = verifier;

      const result = await signInWithPhoneNumber(auth, prepared.e164, verifier);
      setConfirmationResult(result);
      setSentPhoneE164(prepared.e164);
      setSentPhoneDisplay(prepared.formattedDisplay);
      setOtpInput('');
      setStep('otp');
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      onSuccessInfoChange?.(
        `تم إرسال رمز التحقق المكون من 6 أرقام عبر رسالة SMS إلى ${prepared.formattedDisplay}`
      );
    } catch (err: any) {
      clearRecaptcha();
      renderStructuredPhoneError(err);
    } finally {
      inFlightSendRef.current = false;
      setSendingOtp(false);
    }
  };

  const handleRequestOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendVerificationSms(phoneInput);
  };

  const handleVerifyOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = sanitizeOtpCode(otpInput);

    if (!isCompleteOtpCode(cleanCode)) {
      onErrorChange?.('يرجى إدخال رمز التحقق الكامل المكون من 6 أرقام.');
      return;
    }
    if (!confirmationResult) {
      onErrorChange?.('انتهت جلسة التحقق. يرجى طلب رمز SMS جديد.');
      setStep('phone');
      return;
    }

    onErrorChange?.('');
    onSuccessInfoChange?.(null);
    setVerifyingOtp(true);

    try {
      const userCredential = await confirmationResult.confirm(cleanCode);
      clearRecaptcha();
      await onAuthenticated(userCredential.user);
    } catch (err: any) {
      renderStructuredPhoneError(err);
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleChangePhoneNumber = () => {
    clearRecaptcha();
    setConfirmationResult(null);
    setOtpInput('');
    setStep('phone');
    setResendCooldown(0);
    onErrorChange?.('');
    onSuccessInfoChange?.(null);
  };

  return (
    <div className="space-y-4">
      {/* Persistent hidden/invisible reCAPTCHA anchor across both steps */}
      <div
        ref={recaptchaHostRef}
        id="recaptcha-container-sms"
        className="flex justify-center"
      />

      {step === 'phone' ? (
        <form onSubmit={handleRequestOtpSubmit} noValidate className="space-y-3.5">
          <div className="bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/60 p-3.5 rounded-2xl text-right">
            <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-black text-xs mb-1">
              <Smartphone size={17} />
              <span>تسجيل الدخول السريع برقم الهاتف (SMS OTP)</span>
            </div>
            <p className="text-[11px] text-emerald-900/80 dark:text-emerald-200/80 leading-relaxed">
              أدخل رقم هاتفك المحمول (الوطني مثل{' '}
              <span dir="ltr" className="font-mono font-bold inline-block">0555123456</span>{' '}
              أو الدولي{' '}
              <span dir="ltr" className="font-mono font-bold inline-block">+213555123456</span>
              ) وسنرسل لك رمز تحقق فورياً للدخول دون كلمة مرور.
            </p>
          </div>

          <div className="space-y-1.5 text-right">
            <label
              className="block text-[10px] font-black text-on-surface/55 uppercase tracking-wider mr-1"
              htmlFor="sms-phone-input"
            >
              رقم الهاتف المحمول (الجزائر +213 أو دولي)
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none text-on-surface/35 group-focus-within:text-primary transition-colors">
                <Phone size={18} />
              </div>
              <input
                id="sms-phone-input"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                dir="ltr"
                placeholder="0555 12 34 56 / +213 555 12 34 56"
                value={phoneInput}
                onChange={(e) => {
                  setPhoneInput(e.target.value);
                  onErrorChange?.('');
                }}
                disabled={sendingOtp}
                className="w-full bg-surface border border-outline/20 focus:border-primary focus:bg-surface rounded-xl py-3 pr-11 pl-4 text-on-surface font-bold placeholder-on-surface/25 shadow-xs focus:shadow-md transition-all outline-none text-sm text-left tracking-wide"
                required
              />
            </div>

            {previewPrepared && (
              <div className="flex items-center justify-between px-1 pt-0.5 text-[11px]">
                {previewPrepared.valid ? (
                  <span className="text-emerald-700 dark:text-emerald-300 font-bold flex items-center gap-1">
                    <CheckCircle2 size={13} className="shrink-0" />
                    <span>الصيغة المعتمدة:</span>
                    <span dir="ltr" className="font-mono font-black">
                      {previewPrepared.formattedDisplay}
                    </span>
                  </span>
                ) : (
                  <span className="text-on-surface/60 font-medium">
                    مثال مقبول: <span dir="ltr" className="font-mono">0555123456</span> أو{' '}
                    <span dir="ltr" className="font-mono">+213555123456</span>
                  </span>
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={sendingOtp}
            className="w-full bg-primary hover:bg-primary-container text-on-primary font-black py-3.5 rounded-xl shadow-md transform active:scale-95 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:active:scale-100"
          >
            {sendingOtp ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                <span>جاري التحقق وإرسال رسالة SMS...</span>
              </>
            ) : (
              <>
                <MessageSquareCode size={17} />
                <span>إرسال رمز التحقق عبر SMS</span>
                <ArrowLeft size={16} />
              </>
            )}
          </button>

          <p className="text-[10px] text-on-surface/55 text-center leading-relaxed flex items-center justify-center gap-1.5 pt-1">
            <ShieldCheck size={13} className="text-primary shrink-0" />
            <span>محمي بنظام التحقق التلقائي Google reCAPTCHA ومنظومة Firebase Authentication.</span>
          </p>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtpSubmit} noValidate className="space-y-4">
          <div className="bg-primary/5 border border-primary/20 p-3.5 rounded-2xl text-right space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-primary flex items-center gap-1.5">
                <MessageSquareCode size={16} />
                <span>أدخل رمز التحقق (6 أرقام)</span>
              </span>
              <button
                type="button"
                onClick={handleChangePhoneNumber}
                disabled={verifyingOtp || sendingOtp}
                className="text-[11px] font-bold text-primary hover:underline whitespace-nowrap shrink-0"
              >
                تغيير الرقم
              </button>
            </div>
            <p className="text-[11px] text-on-surface/75 leading-relaxed">
              تم إرسال رمز التأكيد إلى الرقم:{' '}
              <span dir="ltr" className="font-mono font-black text-primary inline-block">
                {sentPhoneDisplay || sentPhoneE164}
              </span>
            </p>
          </div>

          <div className="space-y-1.5 text-right">
            <label
              className="block text-[10px] font-black text-on-surface/55 uppercase tracking-wider mr-1"
              htmlFor="sms-otp-input"
            >
              رمز التأكيد المرسل في الرسالة النصية (OTP)
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none text-on-surface/35 group-focus-within:text-primary transition-colors">
                <KeyRound size={18} />
              </div>
              <input
                ref={otpInputRef}
                id="sms-otp-input"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                dir="ltr"
                placeholder="• • • • • •"
                value={otpInput}
                onChange={(e) => {
                  setOtpInput(sanitizeOtpCode(e.target.value));
                  onErrorChange?.('');
                }}
                disabled={verifyingOtp}
                className="w-full bg-surface border border-outline/20 focus:border-primary focus:bg-surface rounded-xl py-3.5 px-11 text-on-surface font-mono font-black placeholder-on-surface/25 shadow-xs focus:shadow-md transition-all outline-none text-xl text-center tracking-[0.45em]"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={verifyingOtp || !isCompleteOtpCode(otpInput)}
            className="w-full bg-primary hover:bg-primary-container text-on-primary font-black py-3.5 rounded-xl shadow-md transform active:scale-95 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:active:scale-100"
          >
            {verifyingOtp ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                <span>جاري مطابقة الرمز وتسجيل الدخول...</span>
              </>
            ) : (
              <>
                <CheckCircle2 size={17} />
                <span>تأكيد الرمز وتسجيل الدخول</span>
                <ArrowLeft size={16} />
              </>
            )}
          </button>

          <div className="flex items-center justify-between gap-2 pt-1 border-t border-outline/10 text-xs">
            <button
              type="button"
              onClick={() => sendVerificationSms(sentPhoneE164)}
              disabled={resendCooldown > 0 || sendingOtp || verifyingOtp}
              className="inline-flex items-center gap-1.5 font-bold text-primary hover:underline disabled:text-on-surface/40 disabled:no-underline whitespace-nowrap"
            >
              <RefreshCw size={13} className={sendingOtp ? 'animate-spin' : ''} />
              <span>
                {resendCooldown > 0
                  ? `إعادة إرسال الرمز بعد (${resendCooldown} ث)`
                  : 'إعادة إرسال رمز SMS'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleChangePhoneNumber}
              disabled={verifyingOtp || sendingOtp}
              className="font-bold text-on-surface/65 hover:text-primary transition-colors whitespace-nowrap"
            >
              العودة لتعديل الرقم
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
