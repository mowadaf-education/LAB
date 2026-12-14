import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  sendPasswordResetEmail,
  linkWithCredential,
  GoogleAuthProvider,
  FacebookAuthProvider,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, checkIsAdmin, ensureFraudDefenseInitialized } from '../firebase';
import {
  extractAuthErrorCode,
  getFraudDefenseAuthErrorMessage,
  isFraudDefenseAuthError,
} from '../utils/fraudDefense';
import { parseLoginIdentifier } from '../utils/authIdentifier';
import { resolveEmailForLogin } from '../services/authIdentifierService';
import { beginAuthTransaction, isInIframeSession } from '../utils/authSessionBootstrap';
import {
  applyKeepSignedInPersistence,
  clearServerSessionCookie,
  detectRestrictedBrowserStorage,
  getKeepSignedInPreference,
  requestIframeStorageAccessSafely,
  setKeepSignedInPreference,
  signOutWithSessionCleanup,
  syncServerSessionCookie,
} from '../utils/authPersistence';
import {
  Lock as LockIcon,
  User,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
  Globe,
  UserPlus,
  Facebook,
  Sun,
  Moon,
  AlertCircle,
  Copy,
  Check,
  ExternalLink,
  GraduationCap,
  KeyRound,
  CheckCircle2,
  Mail,
  Sparkles,
  Building2,
  BookOpen,
  RotateCcw,
} from 'lucide-react';
import logo from '/ministry-logo.png';
import labHeroBenchImg from '../assets/images/lab_hero_bench_1796140838229.jpg';
import labChemGlassImg from '../assets/images/lab_chemistry_glassware_1796140837438.jpg';
import labOpticsImg from '../assets/images/lab_optics_prism_1796140838155.jpg';
import labBioMicroscopeImg from '../assets/images/lab_biology_microscope_1796140839314.jpg';
import labPhysicsCircuitsImg from '../assets/images/lab_physics_circuits_1796140838930.jpg';
import labReagentShelvesImg from '../assets/images/lab_reagent_shelves_1796140839327.jpg';
import { cn } from '../lib/utils';
import { useTheme } from '../context/ThemeContext';
import { useUserRole, ROLE_CONFIGS } from '../context/UserRoleContext';
import { useSchool } from '../context/SchoolContext';
import { ROUTES } from '../config/routes';
import { normalizeTeacherCode } from '../lib/api/teachers';

interface LoginProps {
  onRoleLogin?: () => void;
}

interface VerifiedTeacherClaim {
  code: string;
  functionalCode: string;
  schoolId: string;
  teacherId: string;
  name: string;
  subject?: string;
  rank?: string;
  levels?: string[];
  institution?: string;
  claimed?: boolean;
  claimedUid?: string | null;
  claimedEmailHint?: string;
}

function maskEmailHint(emailValue?: string | null): string {
  const clean = (emailValue || '').trim();
  const [localPart, domainPart] = clean.split('@');
  if (!localPart || !domainPart) return '';
  return `${localPart.slice(0, 2)}***@${domainPart}`;
}

export default function Login({ onRoleLogin }: LoginProps) {
  const navigate = useNavigate();
  const { syncUserRoleFromAuth } = useUserRole();
  const { refreshSchoolData } = useSchool();
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [loginTab, setLoginTab] = useState<'email' | 'teacher'>('email');
  const [functionalCode, setFunctionalCode] = useState('');
  const [verifiedClaim, setVerifiedClaim] = useState<VerifiedTeacherClaim | null>(null);
  const [teacherAuthMode, setTeacherAuthMode] = useState<'signin' | 'signup'>('signin');
  const [teacherEmail, setTeacherEmail] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [showTeacherPassword, setShowTeacherPassword] = useState(false);

  const [isLogin] = useState(true);
  const [isResetting, setIsResetting] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<React.ReactNode>('');
  const [successInfo, setSuccessInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [isInAppBrowser, setIsInAppBrowser] = useState(false);
  const [pendingCred, setPendingCred] = useState<any>(null);
  const [linkingMessage, setLinkingMessage] = useState<string | null>(null);
  const [copiedDomain, setCopiedDomain] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState<boolean>(() => getKeepSignedInPreference());
  const [restrictedStorageNotice, setRestrictedStorageNotice] = useState<boolean>(false);
  const { isDarkMode, toggleTheme } = useTheme();

  const handleKeepSignedInChange = (checked: boolean) => {
    setKeepSignedIn(checked);
    setKeepSignedInPreference(checked);
    void applyKeepSignedInPersistence(auth, checked);
  };

  useEffect(() => {
    const ua = navigator.userAgent || navigator.vendor || (window as any).opera;
    const isFB = ua.indexOf('FBAN') > -1 || ua.indexOf('FBAV') > -1;
    const isIG = ua.indexOf('Instagram') > -1;
    if (isFB || isIG) {
      setIsInAppBrowser(true);
    }
    const storageReport = detectRestrictedBrowserStorage();
    if (storageReport.inIframe && storageReport.isRestricted) {
      setRestrictedStorageNotice(true);
    }

    const checkRedirect = async () => {
      let startedRedirectFlow = false;
      try {
        const result = await getRedirectResult(auth);
        if (result && result.user) {
          startedRedirectFlow = true;
          if (isMountedRef.current) setLoading(true);
          const releaseTx = beginAuthTransaction();
          let resolvedRole: keyof typeof ROLE_CONFIGS = 'lab_manager';
          try {
            await handlePostLoginUserSync(result.user);
            resolvedRole = await syncUserRoleFromAuth(result.user.uid, result.user.email);
            await refreshSchoolData();
          } finally {
            releaseTx();
          }
          onRoleLogin?.();
          if (isMountedRef.current) {
            const targetPath = ROLE_CONFIGS[resolvedRole]?.defaultPath || ROUTES.HOME;
            navigate(targetPath, { replace: true });
          }
        }
      } catch (err: any) {
        console.warn('Redirect result warning:', err?.code || err?.message);
        if (isMountedRef.current) {
          handleAuthError(err, 'google');
        }
      } finally {
        if (startedRedirectFlow && isMountedRef.current) {
          setLoading(false);
        }
      }
    };
    checkRedirect();
  }, []);

  const handleVerifyTeacherCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeTeacherCode(functionalCode);
    if (!normalized || normalized.length < 2) {
      setError('يرجى إدخال رقم التعريف الوظيفي للأستاذ بشكل صحيح.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccessInfo(null);

    try {
      const claimSnap = await getDoc(doc(db, 'teacher_claims', normalized));
      if (!claimSnap.exists()) {
        setError(
          'الرمز الوظيفي غير مسجل في دليل الأساتذة. يرجى من إدارة المؤسسة (المدير أو ملحق المخبر) تسجيل الأستاذ والرمز الوظيفي أولاً في صفحة سجل الأساتذة.'
        );
        setLoading(false);
        return;
      }

      const data = claimSnap.data() as VerifiedTeacherClaim;
      setVerifiedClaim({
        ...data,
        code: data.code || normalized,
      });
      setTeacherAuthMode(data.claimedUid ? 'signin' : 'signin');
      setSuccessInfo('تم التحقق من الرمز الوظيفي بنجاح. يرجى تأكيد هويتك عبر حسابك الآمن للمتابعة.');
    } catch (err: any) {
      console.warn('Teacher claim verification failed:', err?.code || err?.message);
      setError('تعذر التحقق من الرمز الوظيفي حالياً. يرجى التأكد من الاتصال بالإنترنت والمحاولة مجدداً.');
    } finally {
      setLoading(false);
    }
  };

  const finalizeVerifiedTeacherSession = async (loggedUser: any, claim: VerifiedTeacherClaim) => {
    if (claim.claimed && claim.claimedUid && claim.claimedUid !== loggedUser.uid) {
      try {
        await signOutWithSessionCleanup(auth);
      } catch { /* ignore signOut error before throwing */ }
      throw new Error(
        `هذا الرمز الوظيفي مرتبط مسبقاً بحساب آخر (${claim.claimedEmailHint || 'حساب مسجل'}). يرجى تسجيل الدخول بنفس الحساب المرتبط.`
      );
    }

    if (!claim.claimedUid) {
      await setDoc(
        doc(db, 'teacher_claims', claim.code),
        {
          claimed: true,
          claimedUid: loggedUser.uid,
          claimedEmailHint: maskEmailHint(loggedUser.email),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }

    await setDoc(
      doc(db, 'users', loggedUser.uid),
      {
        uid: loggedUser.uid,
        email: loggedUser.email || null,
        name: claim.name,
        displayName: claim.name,
        role: 'teacher',
        schoolId: claim.schoolId,
        institution: claim.institution || '',
        nationalId: claim.functionalCode || claim.code,
        subject: claim.subject || '',
        grade: claim.rank || '',
        levels: Array.isArray(claim.levels) ? claim.levels : [],
        hasCompletedSchoolSetup: true,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );

    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('algeria_lab_school_id', claim.schoolId);
        if (claim.institution) {
          window.localStorage.setItem('algeria_lab_school_name', claim.institution);
        }
      } catch {
        // Ignore restricted storage write errors
      }
      window.dispatchEvent(new Event('school_changed'));
    }

    if (keepSignedIn && getKeepSignedInPreference()) {
      await syncServerSessionCookie(loggedUser);
    } else {
      await clearServerSessionCookie();
    }
    await syncUserRoleFromAuth(loggedUser.uid, loggedUser.email);
    await refreshSchoolData();
    onRoleLogin?.();
    if (isMountedRef.current) {
      setSuccessInfo(`مرحباً بك ${claim.name}. تم تأكيد الجلسة الآمنة بنجاح...`);
    }
  };

  const handleTeacherGoogleVerify = async () => {
    if (!verifiedClaim) return;
    setError('');
    setSuccessInfo(null);
    setLoading(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const releaseTx = beginAuthTransaction();
    let targetPathToNavigate: string | null = null;

    try {
      void requestIframeStorageAccessSafely();
      void ensureFraudDefenseInitialized();
      const result = await signInWithPopup(auth, provider);
      if (!keepSignedIn) {
        await applyKeepSignedInPersistence(auth, false);
      }
      await finalizeVerifiedTeacherSession(result.user, verifiedClaim);
      targetPathToNavigate = ROUTES.TEACHER_PORTAL;
    } catch (err: any) {
      if (isMountedRef.current) {
        if (err?.code) {
          handleAuthError(err, 'google');
        } else {
          setError(err?.message || 'تعذر تأكيد حساب الأستاذ عبر Google.');
        }
      }
    } finally {
      releaseTx();
      if (isMountedRef.current) {
        setLoading(false);
        if (targetPathToNavigate) {
          navigate(targetPathToNavigate, { replace: true });
        }
      }
    }
  };

  const handleTeacherEmailVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifiedClaim) return;

    const cleanEmail = teacherEmail.trim();
    if (!cleanEmail || !teacherPassword) {
      setError('يرجى إدخال البريد الإلكتروني وكلمة المرور.');
      return;
    }

    setError('');
    setSuccessInfo(null);
    setLoading(true);
    const releaseTx = beginAuthTransaction();
    let targetPathToNavigate: string | null = null;

    try {
      await requestIframeStorageAccessSafely();
      await applyKeepSignedInPersistence(auth, keepSignedIn);
      await ensureFraudDefenseInitialized();
      let cred;
      if (teacherAuthMode === 'signup' && !verifiedClaim.claimedUid) {
        cred = await createUserWithEmailAndPassword(auth, cleanEmail, teacherPassword);
      } else {
        cred = await signInWithEmailAndPassword(auth, cleanEmail, teacherPassword);
      }
      await finalizeVerifiedTeacherSession(cred.user, verifiedClaim);
      targetPathToNavigate = ROUTES.TEACHER_PORTAL;
    } catch (err: any) {
      if (isMountedRef.current) {
        const code = extractAuthErrorCode(err);
        if (code === 'auth/user-not-found' || code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
          setError('بيانات الدخول غير صحيحة. إذا كانت هذه أول مرة تربط فيها رمزك الوظيفي، يمكنك اختيار "تفعيل حساب جديد بهذا البريد" أو المتابعة عبر Google.');
        } else if (code === 'auth/email-already-in-use') {
          setError('هذا البريد الإلكتروني مسجل مسبقاً. يرجى اختيار "تسجيل الدخول بحسابي" وإدخال كلمة المرور.');
        } else if (code === 'auth/weak-password') {
          setError('كلمة المرور ضعيفة جداً. يجب أن تتكون من 6 أحرف على الأقل.');
        } else if (code === 'auth/firebase-app-check-token-is-invalid') {
          renderAppCheckErrorCard();
        } else {
          const fraudMsg = getFraudDefenseAuthErrorMessage(
            err,
            typeof window !== 'undefined' ? window.location.hostname : undefined
          );
          setError(fraudMsg || err?.message || 'تعذر التحقق من حساب الأستاذ.');
        }
      }
    } finally {
      releaseTx();
      if (isMountedRef.current) {
        setLoading(false);
        if (targetPathToNavigate) {
          navigate(targetPathToNavigate, { replace: true });
        }
      }
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedIdentifier = parseLoginIdentifier(email);
    if (!parsedIdentifier.valid) {
      setError(parsedIdentifier.error || 'يرجى إدخال البريد الإلكتروني أو اسم المستخدم أو رقم الهاتف.');
      return;
    }
    setError('');
    setSuccessInfo(null);
    setLoading(true);
    try {
      await ensureFraudDefenseInitialized();
      const resolved = await resolveEmailForLogin(email);
      await sendPasswordResetEmail(auth, resolved.email);
      setSuccessInfo('تم إرسال رابط إعادة تعيين كلمة المرور إلى البريد الإلكتروني المرتبط بحسابك بنجاح. يرجى مراجعة صندوق الوارد (أو مجلد الرسائل غير المرغوب فيها Spam).');
      setIsResetting(false);
    } catch (err: any) {
      const code = extractAuthErrorCode(err);
      console.warn('Reset password notice:', code || err?.message);
      const fraudMsg = getFraudDefenseAuthErrorMessage(
        err,
        typeof window !== 'undefined' ? window.location.hostname : undefined
      );
      if (fraudMsg) {
        setError(fraudMsg);
      } else if (code === 'auth/invalid-login-identifier' || code === 'auth/identifier-not-found') {
        setError(err.message);
      } else if (code === 'auth/user-not-found') {
        setError('هذا البريد الإلكتروني غير مسجل لدينا في النظام.');
      } else if (code === 'auth/invalid-email') {
        setError('صيغة عنوان البريد الإلكتروني غير صالحة.');
      } else if (code === 'auth/internal-error') {
        setError('حدث خطأ داخلي في خدمة التحقق الأمني. يرجى تحديث الصفحة والمحاولة مجدداً.');
      } else {
        setError('حدث خطأ أثناء محاولة إرسال رابط إعادة التعيين. يرجى المحاولة لاحقاً.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessInfo(null);

    const parsedIdentifier = parseLoginIdentifier(email);
    if (!parsedIdentifier.valid) {
      setError(parsedIdentifier.error || 'يرجى إدخال البريد الإلكتروني أو اسم المستخدم أو رقم الهاتف.');
      return;
    }

    if (!isLogin && parsedIdentifier.kind !== 'email') {
      setError('يرجى إدخال بريد إلكتروني صالح لإنشاء حساب جديد.');
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      setError('كلمات المرور غير متطابقة.');
      return;
    }

    setLoading(true);
    const releaseTx = beginAuthTransaction();
    let targetPathToNavigate: string | null = null;

    try {
      await requestIframeStorageAccessSafely();
      await applyKeepSignedInPersistence(auth, keepSignedIn);
      await ensureFraudDefenseInitialized();
      if (isLogin) {
        const resolved = await resolveEmailForLogin(email);
        const userCredential = await signInWithEmailAndPassword(auth, resolved.email, password);
        const loggedUser = userCredential.user;
        await handlePostLoginUserSync(loggedUser);
        const resolvedRole = await syncUserRoleFromAuth(loggedUser.uid, loggedUser.email);
        await refreshSchoolData();
        onRoleLogin?.();
        const roleLabel = ROLE_CONFIGS[resolvedRole]?.label || 'النظام';
        if (isMountedRef.current) {
          setSuccessInfo(`تم تسجيل الدخول بنجاح بصفتك (${roleLabel}). جاري التوجيه...`);
        }
        targetPathToNavigate = ROLE_CONFIGS[resolvedRole]?.defaultPath || ROUTES.HOME;
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, parsedIdentifier.normalized, password);
        const newUser = userCredential.user;
        const isAdmin = await checkIsAdmin(newUser);
        const defaultRole = isAdmin ? 'director' : 'lab_manager';

        await setDoc(doc(db, 'users', newUser.uid), {
          uid: newUser.uid,
          email: newUser.email,
          role: defaultRole,
          displayName: newUser.displayName || newUser.email?.split('@')[0] || 'موظف',
          photoURL: newUser.photoURL || null,
          createdAt: new Date().toISOString()
        }, { merge: true });

        if (keepSignedIn && getKeepSignedInPreference()) {
          await syncServerSessionCookie(newUser);
        } else {
          await clearServerSessionCookie();
        }
        const resolvedRole = await syncUserRoleFromAuth(newUser.uid, newUser.email);
        await refreshSchoolData();
        onRoleLogin?.();
        targetPathToNavigate = ROLE_CONFIGS[resolvedRole]?.defaultPath || ROUTES.HOME;
      }
    } catch (err: any) {
      const code = extractAuthErrorCode(err);
      const isExpectedUserAuthError =
        [
          'auth/user-not-found',
          'auth/wrong-password',
          'auth/invalid-credential',
          'auth/invalid-email',
          'auth/user-disabled',
          'auth/email-already-in-use',
          'auth/weak-password',
          'auth/operation-not-allowed',
          'auth/invalid-login-identifier',
          'auth/identifier-not-found',
          'auth/internal-error',
        ].includes(code) || isFraudDefenseAuthError(err);

      if (!isExpectedUserAuthError) {
        console.warn('Auth warning:', code || err?.message);
      }

      if (code === 'auth/invalid-login-identifier' || code === 'auth/identifier-not-found') {
        setError(err.message);
        return;
      }

      const currentHost = typeof window !== 'undefined' ? window.location.hostname : undefined;
      const fraudDefenseMsg =
        code !== 'auth/unauthorized-domain' && code !== 'auth/firebase-app-check-token-is-invalid'
          ? getFraudDefenseAuthErrorMessage(err, currentHost)
          : null;

      if (code === 'auth/firebase-app-check-token-is-invalid') {
        renderAppCheckErrorCard();
      } else if (fraudDefenseMsg) {
        setError(fraudDefenseMsg);
      } else if (code === 'auth/unauthorized-domain') {
        setError(
          <div className="text-right p-4 bg-error/5 rounded-2xl border border-error/20">
            <p className="font-black text-error mb-2">النطاق غير مصرح به في إعدادات Firebase</p>
            <p className="text-[10px] mb-3">يجب إضافة هذا النطاق في إعدادات Firebase Console لتفعيل تسجيل الدخول.</p>
            <div className="bg-surface p-2 rounded-lg text-[9px] font-mono mb-4 text-center">{window.location.hostname}</div>
            <a href={`https://console.firebase.google.com/project/${auth.app.options.projectId}/authentication/settings`} target="_blank" rel="noopener noreferrer" className="block w-full bg-primary text-on-primary py-2 rounded-xl text-center text-xs font-black">إعدادات النطاقات</a>
          </div>
        );
      } else if (isLogin) {
        if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
          setError(
            <div className="text-right space-y-2.5">
              <p className="font-black text-error">
                تعذر التحقق من البريد الإلكتروني أو كلمة المرور.
              </p>
              <p className="text-[11px] font-medium text-on-surface/80 leading-relaxed">
                قد تكون كلمة المرور غير صحيحة، أو أن هذا الحساب مسجّل باستخدام <strong>Google</strong> ولا يملك كلمة مرور منفصلة.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleGoogleLogin(false)}
                  className="flex-1 min-w-[140px] py-2 px-3 rounded-xl bg-primary text-on-primary text-[11px] font-bold hover:bg-primary/90 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>الدخول بحساب Google</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsResetting(true);
                    setError('');
                  }}
                  className="flex-1 min-w-[140px] py-2 px-3 rounded-xl bg-surface border border-outline/20 text-primary text-[11px] font-bold hover:border-primary/40 transition-colors cursor-pointer"
                >
                  استعادة / تعيين كلمة المرور
                </button>
              </div>
            </div>
          );
        } else if (code === 'auth/operation-not-allowed') {
          setError('تسجيل الدخول بالبريد وكلمة المرور غير مفعل في مشروع Firebase. يرجى تسجيل الدخول عبر حساب Google أو تفعيل المزود من لوحة Firebase.');
        } else if (code === 'auth/invalid-email') {
          setError('صيغة عنوان البريد الإلكتروني غير صالحة.');
        } else if (code === 'auth/too-many-requests') {
          setError('تم تقييد محاولات الدخول مؤقتاً بسبب تكرار المحاولات الخاطئة. يرجى الانتظار دقيقة والمحاولة مجدداً.');
        } else if (code === 'auth/network-request-failed') {
          setError('تعذر الاتصال بالخادم. يرجى التحقق من اتصالك بالإنترنت.');
        } else if (code === 'auth/user-disabled') {
          setError('تم تعطيل هذا الحساب من قبل إدارة النظام.');
        } else if (code === 'auth/app-not-authorized' || code === 'auth/invalid-api-key') {
          setError('التطبيق غير مصرح له باستخدام خدمة المصادقة على هذا النطاق أو المفتاح. يرجى مراجعة إعدادات Firebase.');
        } else if (code === 'auth/web-storage-unsupported') {
          setError('المتصفح يحظر تخزين الجلسات حالياً. يرجى تفعيل ملفات تعريف الارتباط أو فتح المنصة في تبويب مستقل.');
        } else if (code === 'auth/internal-error') {
          setError('حدث خطأ داخلي في خدمة المصادقة أو التحقق الأمني. يرجى تحديث الصفحة والمحاولة مجدداً.');
        } else {
          setError(
            code
              ? `تعذر تسجيل الدخول (${code}). يرجى التحقق من البيانات أو المحاولة عبر Google.`
              : 'خطأ في تسجيل الدخول. يرجى التحقق من صحة البريد الإلكتروني وكلمة المرور.'
          );
        }
      } else {
        if (code === 'auth/email-already-in-use') {
          setError('هذا البريد الإلكتروني مستخدم بالفعل. يرجى تسجيل الدخول بدلاً من ذلك.');
        } else if (code === 'auth/weak-password') {
          setError('كلمة المرور ضعيفة جداً. يجب أن تتكون من 6 أحرف أو أرقام على الأقل.');
        } else if (code === 'auth/operation-not-allowed') {
          setError('إنشاء الحساب بالبريد وكلمة المرور غير مفعل حالياً في Firebase. يرجى المتابعة عبر حساب Google.');
        } else if (code === 'auth/internal-error') {
          setError('حدث خطأ داخلي في خدمة المصادقة أو التحقق الأمني. يرجى تحديث الصفحة والمحاولة مجدداً.');
        } else {
          setError('فشل إنشاء الحساب. يرجى المحاولة مرة أخرى.');
        }
      }
    } finally {
      releaseTx();
      if (isMountedRef.current) {
        setLoading(false);
        if (targetPathToNavigate) {
          navigate(targetPathToNavigate, { replace: true });
        }
      }
    }
  };

  const handlePostLoginUserSync = async (user: any) => {
    if (getKeepSignedInPreference()) {
      await syncServerSessionCookie(user);
    } else {
      await clearServerSessionCookie();
    }
    if (pendingCred) {
      try {
        await linkWithCredential(user, pendingCred);
        setPendingCred(null);
        setLinkingMessage(null);
      } catch (linkErr) {
        console.error('Error linking account:', linkErr);
      }
    }

    try {
      const userRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userRef);
      const phoneVal = user.phoneNumber || null;
      const fallbackDisplayName =
        user.displayName || user.email?.split('@')[0] || phoneVal || 'مستخدم جديد';

      if (!userDoc.exists()) {
        await setDoc(userRef, {
          uid: user.uid,
          email: user.email || null,
          ...(phoneVal ? { phone: phoneVal, phoneNumber: phoneVal, normalizedPhone: phoneVal } : {}),
          displayName: fallbackDisplayName,
          photoURL: user.photoURL || null,
          createdAt: new Date().toISOString()
        }, { merge: true });
      } else {
        const existingData = userDoc.data();
        await setDoc(userRef, {
          photoURL: user.photoURL || existingData?.photoURL || null,
          ...(phoneVal && !existingData?.phone ? { phone: phoneVal, normalizedPhone: phoneVal } : {}),
          ...(phoneVal ? { phoneNumber: phoneVal } : {}),
          displayName: user.displayName || existingData?.displayName || fallbackDisplayName
        }, { merge: true });
      }
    } catch (profileErr) {
      console.warn('User profile sync non-fatal warning:', profileErr);
    }
  };

  const renderAppCheckErrorCard = () => {
    const currentHost = typeof window !== 'undefined' ? window.location.hostname : '';
    const projectId = auth.app.options.projectId || 'education-dz-lab';

    setError(
      <div className="text-right p-4 bg-error/10 rounded-2xl border border-error/30 space-y-2.5">
        <div className="flex items-center gap-2 text-error font-black text-xs">
          <AlertCircle size={18} className="shrink-0" />
          <span>تعذر التحقق الأمني للتطبيق (Firebase App Check)</span>
        </div>
        <p className="text-[11px] text-on-surface/80 leading-relaxed">
          يرفض خادم Firebase المصادقة على هذا النطاق لأن التحقق من التطبيق (App Check / reCAPTCHA Enterprise) لم يتم اعتماده لهذا النطاق. تأكد من إدراج النطاق التالي في إعدادات reCAPTCHA Enterprise أو مراجعة إعدادات App Check:
        </p>
        {currentHost && (
          <div className="bg-surface p-2 rounded-xl border border-outline/20 font-mono text-[10px] select-all flex items-center justify-between text-left dir-ltr gap-2">
            <span className="font-bold text-primary truncate">{currentHost}</span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(currentHost);
                setCopiedDomain(true);
                setTimeout(() => setCopiedDomain(false), 3000);
              }}
              className="text-[10px] bg-primary hover:bg-primary-container text-on-primary px-2.5 py-1 rounded-lg font-sans font-bold transition-all shrink-0 flex items-center gap-1"
            >
              {copiedDomain ? <Check size={12} /> : <Copy size={12} />}
              <span>{copiedDomain ? 'تم النسخ!' : 'نسخ النطاق'}</span>
            </button>
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          <a
            href={`https://console.firebase.google.com/project/${projectId}/appcheck/apps`}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-primary text-on-primary py-2 px-3 rounded-xl text-center text-[11px] font-black hover:bg-primary-container transition-colors flex items-center justify-center gap-1.5"
          >
            <span>إعدادات App Check</span>
            <ExternalLink size={12} />
          </a>
          <button
            type="button"
            onClick={() => handleGoogleLogin(false)}
            className="bg-surface border border-outline/20 text-primary py-2 px-3 rounded-xl text-center text-[11px] font-black hover:border-primary/40 transition-colors"
          >
            جرب الدخول بحساب Google
          </button>
        </div>
      </div>
    );
  };

  const handleAuthError = (err: any, providerType: 'google' | 'facebook') => {
    const code = extractAuthErrorCode(err);
    console.warn(`${providerType} login notice:`, code || err?.message);
    setLoading(false);

    if (code === 'auth/firebase-app-check-token-is-invalid') {
      renderAppCheckErrorCard();
    } else if (code === 'auth/unauthorized-domain') {
      const currentHost = typeof window !== 'undefined' ? window.location.hostname : '';
      const projectId = auth.app.options.projectId || 'education-dz-lab';

      setError(
        <div className="text-right p-4 bg-error/10 rounded-2xl border border-error/30 space-y-3">
          <div className="flex items-center gap-2 text-error font-black text-xs">
            <AlertCircle size={18} className="shrink-0" />
            <span>النطاق غير مصرح به في إعدادات Firebase</span>
          </div>
          <p className="text-[11px] text-on-surface/80 leading-relaxed">
            لتسجيل الدخول بحساب جوجل من هذا الجهاز، يجب إضافة اسم النطاق التالي إلى قائمة <b>Authorized Domains</b> في مشروع Firebase:
          </p>
          <div className="bg-surface p-2.5 rounded-xl border border-outline/20 font-mono text-[11px] select-all flex items-center justify-between text-left dir-ltr gap-2">
            <span className="font-bold text-primary truncate">{currentHost}</span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(currentHost);
                setCopiedDomain(true);
                setTimeout(() => setCopiedDomain(false), 3000);
              }}
              className="text-[10px] bg-primary hover:bg-primary-container text-on-primary px-3 py-1 rounded-lg font-sans font-bold transition-all shrink-0 flex items-center gap-1"
            >
              {copiedDomain ? <Check size={12} /> : <Copy size={12} />}
              <span>{copiedDomain ? 'تم النسخ!' : 'نسخ النطاق'}</span>
            </button>
          </div>
          <div className="space-y-2 pt-1">
            <a
              href={`https://console.firebase.google.com/project/${projectId}/authentication/settings`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-primary text-on-primary py-2.5 rounded-xl text-center text-xs font-black hover:bg-primary-container transition-colors shadow-md flex items-center justify-center gap-2"
            >
              <span>فتح صفحة إعدادات Firebase</span>
              <ExternalLink size={14} />
            </a>
          </div>
        </div>
      );
    } else if (code === 'auth/popup-blocked') {
      const inIframe = isInIframeSession();
      setError(
        <div className="text-right p-4 bg-amber-500/10 rounded-2xl border border-amber-500/30 space-y-3">
          <p className="font-black text-amber-600 dark:text-amber-400 text-xs flex items-center gap-2">
            <AlertCircle size={16} />
            <span>قام المتصفح بحظر نافذة تسجيل الدخول المنبثقة</span>
          </p>
          <p className="text-[11px] text-on-surface/80 leading-relaxed">
            {inIframe
              ? 'يرجى السماح بالنوافذ المنبثقة (Pop-ups) لهذا الموقع في المتصفح ثم الضغط على إعادة المحاولة أدناه، أو تسجيل الدخول بالبريد الإلكتروني وكلمة المرور.'
              : 'يرجى السماح بالنوافذ المنبثقة في متصفحك، أو الضغط على الزر أدناه للمتابعة عبر صفحة الدخول المباشرة:'}
          </p>
          <button
            type="button"
            onClick={() =>
              providerType === 'facebook'
                ? handleFacebookLogin(!inIframe)
                : handleGoogleLogin(!inIframe)
            }
            className="w-full bg-amber-500 hover:bg-amber-600 text-white py-2.5 rounded-xl text-xs font-black transition-colors"
          >
            {inIframe ? 'إعادة فتح نافذة تسجيل الدخول' : 'المتابعة عبر إعادة التوجيه'}
          </button>
        </div>
      );
    } else if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      setError('تم إغلاق نافذة تسجيل الدخول قبل اكتمال العملية. يرجى الضغط مجدداً واختيار حسابك.');
    } else if (code === 'auth/internal-error') {
      setError(
        'حدث خطأ داخلي أثناء الاتصال بخدمة المصادقة (غالباً بسبب قيود النوافذ المنبثقة أو التحقق الأمني داخل إطار المعاينة). يرجى تحديث الصفحة أو استخدام الدخول عبر البريد الإلكتروني وكلمة المرور.'
      );
    } else {
      const fraudMsg = getFraudDefenseAuthErrorMessage(
        err,
        typeof window !== 'undefined' ? window.location.hostname : undefined
      );
      setError(fraudMsg || err?.message || `فشل تسجيل الدخول عبر ${providerType === 'google' ? 'جوجل' : 'فيسبوك'}. يرجى المحاولة مرة أخرى.`);
    }
  };

  const handleGoogleLogin = async (forceRedirect = false) => {
    setError('');
    setSuccessInfo(null);
    setLoading(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const releaseTx = beginAuthTransaction();
    let targetPathToNavigate: string | null = null;

    try {
      void requestIframeStorageAccessSafely();
      void ensureFraudDefenseInitialized();
      let loggedUser: any = null;

      if (forceRedirect && !isInIframeSession()) {
        await signInWithRedirect(auth, provider);
        return;
      }

      try {
        const result = await signInWithPopup(auth, provider);
        loggedUser = result.user;
      } catch (popupErr: any) {
        if (popupErr.code === 'auth/popup-blocked' && !isInIframeSession()) {
          console.warn('Popup blocked by browser, falling back to redirect...');
          await signInWithRedirect(auth, provider);
          return;
        }
        throw popupErr;
      }

      if (loggedUser) {
        if (!keepSignedIn) {
          await applyKeepSignedInPersistence(auth, false);
        }
        await handlePostLoginUserSync(loggedUser);
        const resolvedRole = await syncUserRoleFromAuth(loggedUser.uid, loggedUser.email);
        await refreshSchoolData();
        onRoleLogin?.();
        const roleLabel = ROLE_CONFIGS[resolvedRole]?.label || 'النظام';
        if (isMountedRef.current) {
          setSuccessInfo(`تم تسجيل الدخول بنجاح بصفتك (${roleLabel}). جاري التوجيه...`);
        }
        targetPathToNavigate = ROLE_CONFIGS[resolvedRole]?.defaultPath || ROUTES.HOME;
      }
    } catch (err: any) {
      if (isMountedRef.current) {
        handleAuthError(err, 'google');
      }
    } finally {
      releaseTx();
      if (isMountedRef.current) {
        setLoading(false);
        if (targetPathToNavigate) {
          navigate(targetPathToNavigate, { replace: true });
        }
      }
    }
  };

  const handleFacebookLogin = async (forceRedirect = false) => {
    setError('');
    setSuccessInfo(null);
    setLoading(true);
    const provider = new FacebookAuthProvider();
    const releaseTx = beginAuthTransaction();
    let targetPathToNavigate: string | null = null;

    try {
      void requestIframeStorageAccessSafely();
      void ensureFraudDefenseInitialized();
      let loggedUser: any = null;

      if (forceRedirect && !isInIframeSession()) {
        await signInWithRedirect(auth, provider);
        return;
      }

      try {
        const result = await signInWithPopup(auth, provider);
        loggedUser = result.user;
      } catch (popupErr: any) {
        if (popupErr.code === 'auth/popup-blocked' && !isInIframeSession()) {
          console.warn('Popup blocked, falling back to redirect...');
          await signInWithRedirect(auth, provider);
          return;
        }
        throw popupErr;
      }

      if (loggedUser) {
        if (!keepSignedIn) {
          await applyKeepSignedInPersistence(auth, false);
        }
        await handlePostLoginUserSync(loggedUser);
        const resolvedRole = await syncUserRoleFromAuth(loggedUser.uid, loggedUser.email);
        await refreshSchoolData();
        onRoleLogin?.();
        const roleLabel = ROLE_CONFIGS[resolvedRole]?.label || 'النظام';
        if (isMountedRef.current) {
          setSuccessInfo(`تم تسجيل الدخول بنجاح بصفتك (${roleLabel}). جاري التوجيه...`);
        }
        targetPathToNavigate = ROLE_CONFIGS[resolvedRole]?.defaultPath || ROUTES.HOME;
      }
    } catch (err: any) {
      if (isMountedRef.current) {
        handleAuthError(err, 'facebook');
      }
    } finally {
      releaseTx();
      if (isMountedRef.current) {
        setLoading(false);
        if (targetPathToNavigate) {
          navigate(targetPathToNavigate, { replace: true });
        }
      }
    }
  };

  return (
    <div className="bg-surface-container-low text-on-surface min-h-screen flex overflow-hidden rtl font-sans" dir="rtl">
      {/* Left Panel: Photo Mosaic & Institutional Identity */}
      <section className="hidden md:flex md:w-[62%] lg:w-[68%] relative bg-primary-dim p-8 lg:p-10 flex-col justify-between overflow-hidden">
        {/* Background Mosaic Overlay */}
        <div className="absolute inset-0 opacity-45 z-0 p-4">
          <div className="mosaic-container">
            <div className="rounded-xl overflow-hidden shadow-lg bg-surface-variant col-span-3">
              <img className="w-full h-full object-cover" alt="مخبر الكيمياء والعلوم الفيزيائية" src={labHeroBenchImg} />
            </div>
            <div className="rounded-xl overflow-hidden shadow-lg bg-surface-variant col-span-2 row-span-1">
              <img className="w-full h-full object-cover" alt="زجاجيات الكيمياء والتحليل" src={labChemGlassImg} />
            </div>
            <div className="rounded-xl overflow-hidden shadow-lg bg-surface-variant">
              <img className="w-full h-full object-cover" alt="تجارب البصريات والموشور" src={labOpticsImg} />
            </div>
            <div className="rounded-xl overflow-hidden shadow-lg bg-surface-variant">
              <img className="w-full h-full object-cover" alt="المجهر الضوئي لعلوم الطبيعة والحياة" src={labBioMicroscopeImg} />
            </div>
            <div className="rounded-xl overflow-hidden shadow-lg bg-surface-variant">
              <img className="w-full h-full object-cover" alt="دارات الكهرباء والفيزياء" src={labPhysicsCircuitsImg} />
            </div>
            <div className="rounded-xl overflow-hidden shadow-lg bg-surface-variant">
              <img className="w-full h-full object-cover" alt="خزانة حفظ المحاليل والكواشف" src={labReagentShelvesImg} />
            </div>
          </div>
        </div>

        {/* Contrast Gradient Scrim */}
        <div className="absolute inset-0 z-10 bg-gradient-to-t from-primary-dim via-primary-dim/80 to-primary-dim/45 pointer-events-none" />

        {/* Branding Content */}
        <div className="relative z-20 h-full flex flex-col justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center p-2 shadow-lg border border-white/15 shrink-0">
              <img
                src={logo}
                alt="شعار وزارة التربية الوطنية"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h1 className="text-white text-3xl font-black tracking-tight leading-none">الأرضية الرقمية</h1>
              <p className="text-emerald-200 text-sm mt-1.5 font-bold">فضاء تسيير المخابر والتجهيزات العلمية</p>
            </div>
          </div>

          <div className="mt-auto py-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-200 text-xs font-bold mb-4 border border-emerald-400/25">
              <Sparkles size={14} className="shrink-0" />
              <span>نظام موحد لجميع الرتب التربوية والإدارية</span>
            </div>
            <h2 className="text-white text-4xl lg:text-5xl xl:text-6xl font-black mb-4 leading-tight">
              التميز العلمي في <br />قلب المنظومة التربوية
            </h2>
            <p className="text-emerald-100/90 text-base lg:text-lg max-w-xl leading-relaxed">
              منصة مؤسساتية متكاملة تضمن الكشف التلقائي عن رتبة الموظف (مدير، ناظر، أستاذ، مقتصد، ملحق مخبر) وتوجيهه فوراً إلى بوابته المعتمدة.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-3 text-white/60 text-xs font-bold border-t border-white/15 pt-4">
            <span className="flex items-center gap-2 text-white/85">
              <Globe size={14} aria-hidden="true" className="shrink-0" /> وزارة التربية الوطنية — الجمهورية الجزائرية
            </span>
            <Link className="hover:text-white transition-colors" to="/privacy-policy">سياسة الخصوصية</Link>
            <Link className="hover:text-white transition-colors" to="/terms-of-service">شروط الخدمة</Link>
            <Link className="hover:text-white transition-colors" to="/data-deletion">حذف البيانات</Link>
          </div>
        </div>
      </section>

      {/* Right Panel: Unified Auth Form */}
      <main className="w-full md:w-[38%] lg:w-[32%] bg-surface-container-low relative flex flex-col items-center justify-center p-5 md:p-8 overflow-y-auto">
        <button
          onClick={toggleTheme}
          className="absolute top-4 left-4 p-2.5 bg-surface border border-outline/15 hover:bg-secondary-container/50 rounded-xl text-primary transition-all z-20 shadow-xs"
          title={isDarkMode ? 'الوضع النهاري' : 'الوضع الليلي'}
          aria-label={isDarkMode ? 'الوضع النهاري' : 'الوضع الليلي'}
        >
          {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div className="w-full max-w-md relative z-10 my-auto">
          {/* Top Header */}
          <div className="text-center mb-5">
            {isInAppBrowser && (
              <div className="mb-3 p-2.5 bg-primary/10 rounded-xl border border-primary/20 text-right">
                <p className="text-[11px] font-black text-primary mb-1 flex items-center gap-1.5">
                  <Globe size={12} /> تنبيه لمستخدمي فيسبوك/إنستغرام
                </p>
                <p className="text-[10px] text-on-surface/75 leading-relaxed mb-2">
                  لتجنب مشاكل تسجيل الدخول، يفضل فتح الموقع في متصفح Chrome الأساسي أو عبر الرابط المباشر.
                </p>
                <button
                  onClick={() => window.location.href = 'https://education-dz-lab.firebaseapp.com'}
                  className="w-full bg-primary text-on-primary py-1.5 rounded-lg text-[10px] font-black"
                >
                  فتح الرابط المباشر المستقر
                </button>
              </div>
            )}
            <img
              src={logo}
              alt="Logo"
              className="w-20 h-20 md:w-24 md:h-24 object-contain mx-auto mb-3"
            />
            <h3 className="text-lg md:text-xl font-black text-primary font-serif tracking-tight">الأرضية الرقمية للمخابر</h3>
            <p className="text-on-surface/65 font-bold text-xs mt-1">تسجيل الدخول الموحد مع التوجيه الآلي للرتب</p>
          </div>

          {restrictedStorageNotice && (
            <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-right space-y-2">
              <div className="flex items-start gap-2 text-amber-800 dark:text-amber-300">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <p className="text-[11px] font-bold leading-relaxed">
                  يقيد إطار المعاينة تخزين المتصفح المحلي. للحفاظ على تسجيل دخولك دون انقطاع عند التحديث، يمكنك فتح المنصة في تبويب مستقل.
                </p>
              </div>
              <a
                href={typeof window !== 'undefined' ? window.location.href : '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-amber-600 hover:bg-amber-700 text-white py-2 px-3 rounded-lg text-[11px] font-black transition-colors flex items-center justify-center gap-1.5"
              >
                <ExternalLink size={13} />
                <span>فتح في تبويب مستقل</span>
              </a>
            </div>
          )}

          {/* Institutional Signup Callout */}
          <div className="mb-4 p-3 rounded-xl bg-surface border border-primary/20 flex items-center justify-between gap-3 text-right shadow-xs">
            <div className="min-w-0">
              <span className="text-xs font-black text-primary block">موظف جديد بالمؤسسة؟</span>
              <span className="text-[11px] text-on-surface/70 block leading-snug">أنشئ حسابك المؤسساتي واختر رتبتك ومؤسستك</span>
            </div>
            <Link
              to={ROUTES.SIGNUP}
              className="shrink-0 whitespace-nowrap px-3.5 py-2 rounded-lg bg-primary hover:bg-primary/90 text-on-primary text-xs font-black transition-all shadow-xs flex items-center gap-1.5 active:scale-95"
            >
              <UserPlus size={14} />
              <span>إنشاء حساب</span>
            </Link>
          </div>

          {/* Unified Two-Tab Switcher */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-surface rounded-xl border border-outline/15 mb-5 shadow-xs">
            <button
              type="button"
              onClick={() => {
                setLoginTab('email');
                setError('');
                setSuccessInfo(null);
              }}
              className={cn(
                'py-2.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0',
                loginTab === 'email'
                  ? 'bg-primary text-on-primary shadow-xs font-black'
                  : 'text-on-surface/70 hover:bg-surface-container-high'
              )}
            >
              <User size={15} className="shrink-0" />
              <span>تسجيل الدخول الرسمي</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setLoginTab('teacher');
                setError('');
                setSuccessInfo(null);
              }}
              className={cn(
                'py-2.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0',
                loginTab === 'teacher'
                  ? 'bg-sky-600 text-white shadow-xs font-black'
                  : 'text-on-surface/70 hover:bg-surface-container-high'
              )}
            >
              <GraduationCap size={15} className="shrink-0" />
              <span>فضاء الأساتذة بالرمز</span>
            </button>
          </div>

          {/* Success Banner */}
          {successInfo && (
            <div className="text-xs font-bold p-3.5 rounded-xl text-center border bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-800 mb-4 flex items-center justify-center gap-2 animate-in fade-in">
              <CheckCircle2 size={16} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>{successInfo}</span>
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div className="text-xs font-black p-3.5 rounded-xl text-center border bg-error/10 text-error border-error/20 mb-4">
              {error}
            </div>
          )}

          {/* TAB 1: UNIFIED INSTITUTIONAL LOGIN */}
          {loginTab === 'email' && (
            <div className="animate-in fade-in duration-200">
              {isResetting ? (
                <form onSubmit={handleResetPassword} noValidate className="space-y-4">
                  <div className="text-center mb-3">
                    <h4 className="text-base font-black text-primary">استعادة كلمة المرور</h4>
                    <p className="text-on-surface/65 text-xs mt-1">أدخل البريد الإلكتروني أو اسم المستخدم أو رقم الهاتف وسنرسل رابط الاستعادة إلى بريدك المرتبط.</p>
                  </div>
                  <div className="space-y-1.5 text-right">
                    <label className="block text-[11px] font-black text-on-surface/60 mr-1" htmlFor="reset-email">
                      البريد الإلكتروني أو اسم المستخدم أو الهاتف
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none text-on-surface/35 group-focus-within:text-primary transition-colors">
                        <Mail size={18} />
                      </div>
                      <input
                        className="w-full bg-surface border border-outline/20 focus:border-primary focus:bg-surface rounded-xl py-3 pr-11 pl-4 text-on-surface font-bold placeholder-on-surface/25 shadow-xs focus:shadow-md transition-all outline-none text-sm dir-ltr text-right"
                        id="reset-email"
                        type="text"
                        autoComplete="username"
                        placeholder="name@education.dz / username / 0555123456"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5 pt-2">
                    <button
                      disabled={loading}
                      className="w-full bg-primary hover:bg-primary-container text-on-primary font-black py-3 rounded-xl shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                      type="submit"
                    >
                      <span>{loading ? 'جاري الإرسال...' : 'إرسال رابط إعادة التعيين'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsResetting(false);
                        setError('');
                        setSuccessInfo(null);
                      }}
                      className="text-xs font-bold text-on-surface/65 hover:text-primary transition-colors text-center py-1"
                    >
                      العودة لتسجيل الدخول
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleAuth} noValidate className="space-y-3.5">
                  <div className="space-y-1 text-right">
                    <label className="block text-[11px] font-black text-on-surface/60 mr-1" htmlFor="email">
                      البريد الإلكتروني أو اسم المستخدم أو رقم الهاتف
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none text-on-surface/35 group-focus-within:text-primary transition-colors">
                        <User size={18} />
                      </div>
                      <input
                        className="w-full bg-surface border border-outline/20 focus:border-primary focus:bg-surface rounded-xl py-3 pr-11 pl-4 text-on-surface font-bold placeholder-on-surface/25 shadow-xs focus:shadow-md transition-all outline-none text-sm dir-ltr text-right"
                        id="email"
                        type="text"
                        autoComplete="username"
                        placeholder="name@education.dz / username / 0555123456"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1 text-right">
                    <div className="flex justify-between items-center mr-1">
                      <label className="block text-[11px] font-black text-on-surface/60" htmlFor="password">
                        كلمة المرور
                      </label>
                      {isLogin && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsResetting(true);
                            setError('');
                            setSuccessInfo(null);
                          }}
                          className="text-[11px] text-primary font-bold hover:underline"
                        >
                          نسيت كلمة المرور؟
                        </button>
                      )}
                    </div>
                    <div className="relative group">
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none text-on-surface/35 group-focus-within:text-primary transition-colors">
                        <LockIcon size={18} />
                      </div>
                      <input
                        className="w-full bg-surface border border-outline/20 focus:border-primary focus:bg-surface rounded-xl py-3 pr-11 pl-11 text-on-surface font-bold placeholder-on-surface/25 shadow-xs focus:shadow-md transition-all outline-none text-sm"
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 left-0 flex items-center pl-3.5 cursor-pointer text-on-surface/35 hover:text-primary transition-colors"
                        title={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  {!isLogin && (
                    <div className="space-y-1 text-right animate-in fade-in">
                      <label className="block text-[11px] font-black text-on-surface/60 mr-1" htmlFor="confirmPassword">
                        تأكيد كلمة المرور
                      </label>
                      <div className="relative group">
                        <div className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none text-on-surface/35 group-focus-within:text-primary transition-colors">
                          <ShieldCheck size={18} />
                        </div>
                        <input
                          className="w-full bg-surface border border-outline/20 focus:border-primary focus:bg-surface rounded-xl py-3 pr-11 pl-11 text-on-surface font-bold placeholder-on-surface/25 shadow-xs focus:shadow-md transition-all outline-none text-sm"
                          id="confirmPassword"
                          type={showConfirmPassword ? 'text' : 'password'}
                          placeholder="••••••••"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute inset-y-0 left-0 flex items-center pl-3.5 cursor-pointer text-on-surface/35 hover:text-primary transition-colors"
                        >
                          {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>
                  )}

                  {linkingMessage && (
                    <div className="bg-primary/10 text-primary text-[11px] font-black p-2.5 rounded-xl text-center border border-primary/20 flex items-center gap-2 justify-center">
                      <Globe size={14} />
                      <span>{linkingMessage}</span>
                    </div>
                  )}

                  <label
                    htmlFor="keep-signed-in"
                    className="flex items-start gap-2.5 p-2.5 rounded-xl bg-surface border border-outline/15 hover:border-primary/35 transition-colors cursor-pointer select-none text-right"
                  >
                    <input
                      id="keep-signed-in"
                      type="checkbox"
                      checked={keepSignedIn}
                      onChange={(e) => handleKeepSignedInChange(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-outline/30 accent-primary cursor-pointer shrink-0"
                    />
                    <span className="flex-1 min-w-0">
                      <span className="block text-xs font-black text-on-surface">
                        البقاء مسجل الدخول (تذكرني)
                      </span>
                      <span className="block text-[10px] font-medium text-on-surface/60 leading-snug">
                        يحفظ جلستك تلقائياً عند تحديث الصفحة أو إعادة فتح المتصفح
                      </span>
                    </span>
                  </label>

                  <button
                    disabled={loading}
                    className="w-full bg-primary hover:bg-primary-container text-on-primary font-black py-3.5 rounded-xl shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 mt-2"
                    type="submit"
                  >
                    <span>{loading ? 'جاري التحقق والتوجيه...' : (isLogin ? 'تسجيل الدخول والتوجيه الآلي' : 'إنشاء الحساب')}</span>
                    <ArrowLeft size={16} />
                  </button>

                  <div className="text-center pt-1.5 flex flex-col gap-1 items-center">
                    <Link
                      to={ROUTES.SIGNUP}
                      className="text-xs font-black text-primary hover:underline transition-colors flex items-center gap-1.5 py-1"
                    >
                      <UserPlus size={14} />
                      <span>ليس لديك حساب؟ إنشاء حساب جديد (إدخال البيانات والرتبة والمؤسسة)</span>
                    </Link>
                  </div>

                  <div className="relative flex items-center justify-center py-1">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-outline/15"></div></div>
                    <span className="relative px-3 bg-surface-container-low text-[10px] font-black text-on-surface/45">أو عبر الحساب المعتمد</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleGoogleLogin(false)}
                      disabled={loading}
                      className="w-full bg-surface border border-outline/15 hover:border-primary/40 text-on-surface font-bold py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 shadow-xs hover:shadow-sm active:scale-95 text-xs disabled:opacity-50"
                    >
                      <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-4 h-4 ml-0.5" alt="Google" />
                      <span>Google</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleFacebookLogin(false)}
                      disabled={loading}
                      className="w-full bg-[#1877F2] hover:bg-[#166fe5] text-white font-bold py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 shadow-xs hover:shadow-sm active:scale-95 text-xs disabled:opacity-50"
                    >
                      <Facebook size={16} className="ml-0.5" />
                      <span>Facebook</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* TAB 2: VERIFIED TEACHER CODE LOGIN + FIREBASE AUTH */}
          {loginTab === 'teacher' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/60 p-3.5 rounded-xl text-right">
                <div className="flex items-center gap-2 text-sky-800 dark:text-sky-300 font-black text-xs mb-1">
                  <GraduationCap size={18} />
                  <span>دخول الأساتذة الموثق بالرمز الوظيفي</span>
                </div>
                <p className="text-[11px] text-sky-900/80 dark:text-sky-200/80 leading-relaxed">
                  أدخل رقمك الوظيفي المسجل في مؤسستك للتحقق من هويتك، ثم سجّل الدخول بحسابك المعتمد لضمان حماية جلسة الأستاذ.
                </p>
              </div>

              {!verifiedClaim ? (
                <form onSubmit={handleVerifyTeacherCode} className="space-y-3">
                  <div className="space-y-1 text-right">
                    <label className="block text-[11px] font-black text-on-surface/60 mr-1" htmlFor="functional-code">
                      رقم التعريف الوظيفي للأستاذ (Code Fonctionnel)
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none text-on-surface/35 group-focus-within:text-sky-600 transition-colors">
                        <KeyRound size={18} />
                      </div>
                      <input
                        className="w-full bg-surface border border-outline/20 focus:border-sky-500 focus:bg-surface rounded-xl py-3 pr-11 pl-4 text-on-surface font-bold placeholder-on-surface/25 shadow-xs focus:shadow-md transition-all outline-none text-sm font-mono dir-ltr text-right"
                        id="functional-code"
                        type="text"
                        placeholder="2024-PHYS-01"
                        value={functionalCode}
                        onChange={(e) => setFunctionalCode(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <button
                    disabled={loading}
                    className="w-full bg-sky-600 hover:bg-sky-700 text-white font-black py-3.5 rounded-xl shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                    type="submit"
                  >
                    <GraduationCap size={18} />
                    <span>{loading ? 'جاري التحقق من الرمز...' : 'التحقق من الرمز الوظيفي'}</span>
                    <ArrowLeft size={16} />
                  </button>
                </form>
              ) : (
                <div className="space-y-3.5 animate-in fade-in duration-200">
                  {/* Verified Teacher Identity Card */}
                  <div className="p-3.5 rounded-xl bg-surface border border-sky-300 dark:border-sky-700/60 shadow-xs space-y-2 text-right">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-black text-primary truncate">{verifiedClaim.name}</p>
                        <p className="text-[11px] text-on-surface/70 flex items-center gap-1.5 mt-0.5">
                          <BookOpen size={12} className="text-sky-600 shrink-0" />
                          <span>{verifiedClaim.subject || 'أستاذ مادة علمية'}</span>
                          {verifiedClaim.rank ? <span>• {verifiedClaim.rank}</span> : null}
                        </p>
                        {verifiedClaim.institution && (
                          <p className="text-[11px] text-on-surface/65 flex items-center gap-1.5 mt-0.5">
                            <Building2 size={12} className="text-primary/70 shrink-0" />
                            <span className="truncate">{verifiedClaim.institution}</span>
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setVerifiedClaim(null);
                          setError('');
                          setSuccessInfo(null);
                        }}
                        className="shrink-0 whitespace-nowrap px-2.5 py-1 rounded-lg bg-surface-container hover:bg-surface-container-high text-[11px] font-bold text-on-surface/75 flex items-center gap-1"
                      >
                        <RotateCcw size={12} />
                        <span>تغيير الرمز</span>
                      </button>
                    </div>
                    <div className="pt-1.5 border-t border-outline/10 flex items-center justify-between text-[10px] font-bold">
                      <span className="font-mono text-sky-700 dark:text-sky-300">{verifiedClaim.functionalCode}</span>
                      <span className="text-emerald-700 dark:text-emerald-300">
                        {verifiedClaim.claimedUid
                          ? `مرتبط بحساب: ${verifiedClaim.claimedEmailHint || 'حساب مؤكد'}`
                          : 'جاهز للربط بأمان للمرة الأولى'}
                      </span>
                    </div>
                  </div>

                  <label
                    htmlFor="keep-signed-in-teacher"
                    className="flex items-start gap-2.5 p-2.5 rounded-xl bg-surface border border-outline/15 hover:border-sky-500/40 transition-colors cursor-pointer select-none text-right"
                  >
                    <input
                      id="keep-signed-in-teacher"
                      type="checkbox"
                      checked={keepSignedIn}
                      onChange={(e) => handleKeepSignedInChange(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-outline/30 accent-sky-600 cursor-pointer shrink-0"
                    />
                    <span className="flex-1 min-w-0">
                      <span className="block text-xs font-black text-on-surface">
                        البقاء مسجل الدخول (تذكرني)
                      </span>
                      <span className="block text-[10px] font-medium text-on-surface/60 leading-snug">
                        يحفظ جلسة الأستاذ تلقائياً عند تحديث الصفحة
                      </span>
                    </span>
                  </label>

                  {/* Google Auth Verification */}
                  <button
                    type="button"
                    onClick={handleTeacherGoogleVerify}
                    disabled={loading}
                    className="w-full bg-surface border border-outline/20 hover:border-sky-500 text-on-surface font-black py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-xs hover:shadow-sm active:scale-95 text-xs disabled:opacity-50"
                  >
                    <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-4 h-4" alt="Google" />
                    <span>المتابعة بحساب Google الآمن</span>
                  </button>

                  <div className="relative flex items-center justify-center">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-outline/15"></div></div>
                    <span className="relative px-3 bg-surface-container-low text-[10px] font-black text-on-surface/45">أو عبر البريد الإلكتروني</span>
                  </div>

                  {/* Email/Password Verification */}
                  <form onSubmit={handleTeacherEmailVerify} className="space-y-2.5">
                    {!verifiedClaim.claimedUid && (
                      <div className="grid grid-cols-2 gap-1.5 p-1 bg-surface rounded-lg border border-outline/15">
                        <button
                          type="button"
                          onClick={() => setTeacherAuthMode('signin')}
                          className={cn(
                            'py-1.5 rounded-md text-[11px] font-bold transition-colors',
                            teacherAuthMode === 'signin' ? 'bg-sky-600 text-white' : 'text-on-surface/70'
                          )}
                        >
                          لديّ حساب مسجل
                        </button>
                        <button
                          type="button"
                          onClick={() => setTeacherAuthMode('signup')}
                          className={cn(
                            'py-1.5 rounded-md text-[11px] font-bold transition-colors',
                            teacherAuthMode === 'signup' ? 'bg-sky-600 text-white' : 'text-on-surface/70'
                          )}
                        >
                          تفعيل ربط أول مرة
                        </button>
                      </div>
                    )}

                    <input
                      type="email"
                      required
                      placeholder="البريد الإلكتروني للأستاذ"
                      value={teacherEmail}
                      onChange={(e) => setTeacherEmail(e.target.value)}
                      className="w-full bg-surface border border-outline/20 focus:border-sky-500 rounded-xl py-2.5 px-3.5 text-on-surface font-bold text-xs outline-none dir-ltr text-right"
                    />

                    <div className="relative">
                      <input
                        type={showTeacherPassword ? 'text' : 'password'}
                        required
                        placeholder="كلمة المرور"
                        value={teacherPassword}
                        onChange={(e) => setTeacherPassword(e.target.value)}
                        className="w-full bg-surface border border-outline/20 focus:border-sky-500 rounded-xl py-2.5 pr-3.5 pl-10 text-on-surface font-bold text-xs outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowTeacherPassword(!showTeacherPassword)}
                        className="absolute inset-y-0 left-0 flex items-center pl-3 text-on-surface/40 hover:text-sky-600"
                      >
                        {showTeacherPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>

                    <button
                      disabled={loading}
                      type="submit"
                      className="w-full bg-sky-600 hover:bg-sky-700 text-white font-black py-3 rounded-xl shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 text-xs disabled:opacity-50"
                    >
                      <span>{loading ? 'جاري التوثيق...' : 'تأكيد الدخول إلى فضاء الأستاذ'}</span>
                      <ArrowLeft size={15} />
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* Bottom Footer Links */}
          <div className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[10px] font-bold text-on-surface/55 border-t border-outline/15 pt-4 w-full">
            <Link className="hover:text-primary transition-colors underline decoration-primary/30 underline-offset-4" to="/privacy-policy">سياسة الخصوصية</Link>
            <Link className="hover:text-primary transition-colors underline decoration-primary/30 underline-offset-4" to="/terms-of-service">شروط الخدمة</Link>
            <Link className="hover:text-primary transition-colors underline decoration-primary/30 underline-offset-4" to="/data-deletion">حذف البيانات</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
