import { doc, getDoc, runTransaction, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import {
  buildPhoneAliasId,
  buildUsernameAliasId,
  parseLoginIdentifier,
  validatePhoneNumber,
  validateUsername,
  type LoginIdentifierKind,
} from '../utils/authIdentifier';

const LOGIN_ALIASES_COLLECTION = 'login_aliases';

export interface ResolvedLoginEmail {
  email: string;
  kind: LoginIdentifierKind;
  normalizedIdentifier: string;
}

export interface IdentifierAvailabilityResult {
  ok: boolean;
  usernameError?: string;
  phoneError?: string;
  normalizedUsername: string;
  normalizedPhone: string;
}

function createCodedError(code: string, message: string): Error & { code: string } {
  const err = new Error(message) as Error & { code: string };
  err.code = code;
  return err;
}

/**
 * Resolves an email, username, or normalized phone number into the user's Firebase sign-in email.
 */
export async function resolveEmailForLogin(rawIdentifier: string): Promise<ResolvedLoginEmail> {
  const parsed = parseLoginIdentifier(rawIdentifier);
  if (!parsed.valid) {
    throw createCodedError(
      'auth/invalid-login-identifier',
      parsed.error || 'يرجى التحقق من صحة البريد الإلكتروني أو اسم المستخدم أو رقم الهاتف.'
    );
  }

  if (parsed.kind === 'email') {
    return {
      email: parsed.normalized,
      kind: 'email',
      normalizedIdentifier: parsed.normalized,
    };
  }

  if (!parsed.aliasId) {
    throw createCodedError(
      'auth/invalid-login-identifier',
      parsed.error || 'تعذر التحقق من المعرف المدخل.'
    );
  }

  const snap = await getDoc(doc(db, LOGIN_ALIASES_COLLECTION, parsed.aliasId));
  if (!snap.exists()) {
    const notFoundMessage =
      parsed.kind === 'phone'
        ? 'لم يتم العثور على حساب مرتبط برقم الهاتف هذا. تأكد من الرقم أو سجّل الدخول بالبريد الإلكتروني ثم احفظ رقم الهاتف في الإعدادات.'
        : 'لم يتم العثور على حساب مرتبط باسم المستخدم هذا. تأكد من الاسم أو سجّل الدخول بالبريد الإلكتروني ثم احفظ اسم المستخدم في الإعدادات.';
    throw createCodedError('auth/identifier-not-found', notFoundMessage);
  }

  const data = snap.data();
  const resolvedEmail = typeof data?.email === 'string' ? data.email.trim().toLowerCase() : '';
  if (!resolvedEmail) {
    throw createCodedError(
      'auth/identifier-not-found',
      'الحساب المرتبط بهذا المعرف لا يحتوي على بريد إلكتروني صالح لتسجيل الدخول.'
    );
  }

  return {
    email: resolvedEmail,
    kind: parsed.kind,
    normalizedIdentifier: parsed.normalized,
  };
}

/**
 * Validates username/phone formatting and checks Firestore uniqueness against other accounts.
 */
export async function checkIdentifierAvailability(params: {
  uid?: string | null;
  username?: string | null;
  phone?: string | null;
}): Promise<IdentifierAvailabilityResult> {
  const uid = (params.uid || '').trim();
  const usernameCheck = validateUsername(params.username);
  const phoneCheck = validatePhoneNumber(params.phone);

  let usernameError = usernameCheck.error;
  let phoneError = phoneCheck.error;

  const checks: Promise<void>[] = [];

  if (!usernameError && usernameCheck.aliasId) {
    const aliasId = usernameCheck.aliasId;
    checks.push(
      getDoc(doc(db, LOGIN_ALIASES_COLLECTION, aliasId))
        .then((snap) => {
          if (snap.exists()) {
            const ownerUid = snap.data()?.uid;
            if (!uid || ownerUid !== uid) {
              usernameError = 'اسم المستخدم هذا مستخدم بالفعل من طرف حساب آخر. يرجى اختيار اسم مختلف.';
            }
          }
        })
        .catch(() => {
          // Enforce definitively in transaction on save if read fails offline
        })
    );
  }

  if (!phoneError && phoneCheck.aliasId) {
    const aliasId = phoneCheck.aliasId;
    checks.push(
      getDoc(doc(db, LOGIN_ALIASES_COLLECTION, aliasId))
        .then((snap) => {
          if (snap.exists()) {
            const ownerUid = snap.data()?.uid;
            if (!uid || ownerUid !== uid) {
              phoneError = 'رقم الهاتف هذا مسجل بالفعل لحساب آخر. لا يمكن استخدام نفس الرقم لأكثر من حساب.';
            }
          }
        })
        .catch(() => {
          // Enforce definitively in transaction on save if read fails offline
        })
    );
  }

  await Promise.all(checks);

  return {
    ok: !usernameError && !phoneError,
    usernameError,
    phoneError,
    normalizedUsername: usernameCheck.normalized,
    normalizedPhone: phoneCheck.e164,
  };
}

/**
 * Atomically claims the user's normalized username and phone login aliases in Firestore
 * and releases any previous aliases belonging to the same user that were changed or cleared.
 */
export async function syncUserLoginAliases(params: {
  uid: string;
  email?: string | null;
  newUsername?: string | null;
  newPhone?: string | null;
  previousUsername?: string | null;
  previousPhone?: string | null;
}): Promise<{ normalizedUsername: string; normalizedPhone: string }> {
  const uid = params.uid.trim();
  const normalizedEmail = (params.email || '').trim().toLowerCase();

  const usernameValidation = validateUsername(params.newUsername);
  if (!usernameValidation.valid) {
    throw createCodedError('auth/invalid-username', usernameValidation.error || 'اسم المستخدم غير صالح.');
  }

  const phoneValidation = validatePhoneNumber(params.newPhone);
  if (!phoneValidation.valid) {
    throw createCodedError('auth/invalid-phone-number', phoneValidation.error || 'رقم الهاتف غير صالح.');
  }

  if (!uid || !normalizedEmail) {
    return {
      normalizedUsername: usernameValidation.normalized,
      normalizedPhone: phoneValidation.e164,
    };
  }

  const nextUsernameAliasId = usernameValidation.aliasId;
  const nextPhoneAliasId = phoneValidation.aliasId;
  const prevUsernameAliasId = buildUsernameAliasId(params.previousUsername);
  const prevPhoneAliasId = buildPhoneAliasId(params.previousPhone);

  await runTransaction(db, async (tx) => {
    const nextUsernameRef = nextUsernameAliasId ? doc(db, LOGIN_ALIASES_COLLECTION, nextUsernameAliasId) : null;
    const nextPhoneRef = nextPhoneAliasId ? doc(db, LOGIN_ALIASES_COLLECTION, nextPhoneAliasId) : null;
    const prevUsernameRef =
      prevUsernameAliasId && prevUsernameAliasId !== nextUsernameAliasId
        ? doc(db, LOGIN_ALIASES_COLLECTION, prevUsernameAliasId)
        : null;
    const prevPhoneRef =
      prevPhoneAliasId && prevPhoneAliasId !== nextPhoneAliasId
        ? doc(db, LOGIN_ALIASES_COLLECTION, prevPhoneAliasId)
        : null;

    const [nextUsernameSnap, nextPhoneSnap, prevUsernameSnap, prevPhoneSnap] = await Promise.all([
      nextUsernameRef ? tx.get(nextUsernameRef) : Promise.resolve(null),
      nextPhoneRef ? tx.get(nextPhoneRef) : Promise.resolve(null),
      prevUsernameRef ? tx.get(prevUsernameRef) : Promise.resolve(null),
      prevPhoneRef ? tx.get(prevPhoneRef) : Promise.resolve(null),
    ]);

    if (nextUsernameSnap?.exists() && nextUsernameSnap.data()?.uid !== uid) {
      throw createCodedError(
        'auth/username-already-in-use',
        'اسم المستخدم هذا مستخدم بالفعل من طرف حساب آخر. يرجى اختيار اسم مختلف.'
      );
    }

    if (nextPhoneSnap?.exists() && nextPhoneSnap.data()?.uid !== uid) {
      throw createCodedError(
        'auth/phone-already-in-use',
        'رقم الهاتف هذا مسجل بالفعل لحساب آخر. لا يمكن استخدام نفس الرقم لأكثر من حساب.'
      );
    }

    if (prevUsernameRef && prevUsernameSnap?.exists() && prevUsernameSnap.data()?.uid === uid) {
      tx.delete(prevUsernameRef);
    }
    if (prevPhoneRef && prevPhoneSnap?.exists() && prevPhoneSnap.data()?.uid === uid) {
      tx.delete(prevPhoneRef);
    }

    if (nextUsernameRef) {
      tx.set(nextUsernameRef, {
        uid,
        email: normalizedEmail,
        kind: 'username',
        updatedAt: serverTimestamp(),
      });
    }

    if (nextPhoneRef) {
      tx.set(nextPhoneRef, {
        uid,
        email: normalizedEmail,
        kind: 'phone',
        updatedAt: serverTimestamp(),
      });
    }
  });

  return {
    normalizedUsername: usernameValidation.normalized,
    normalizedPhone: phoneValidation.e164,
  };
}
