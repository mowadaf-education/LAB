import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { Teacher } from '../types/teachers';
import { auth, authPersistenceReady, db } from '../firebase';
import { attachAuthStateObserver } from '../utils/authPersistence';
import { doc, getDoc } from 'firebase/firestore';
import { findGradeByCodeOrName, cleanGradeName, getWorkspaceRoleForGrade } from '../constants/grades';
import { DEFAULT_FALLBACK_LAB_RANK, getCurrentAcademicYear, isGenericLabRolePlaceholder, resolveActiveLabRank } from '../lib/utils';
import { validatePhoneNumber } from '../utils/authIdentifier';
import { checkIdentifierAvailability, syncUserLoginAliases } from '../services/authIdentifierService';
import { syncActiveAuthStorageUid, waitForAuthTransaction } from '../utils/authSessionBootstrap';

export type UserRole = 'director' | 'censor' | 'teacher' | 'lab_manager' | 'economist';

export interface UserProfileData {
  uid?: string;
  name: string;
  username?: string;
  normalizedUsername?: string;
  email: string;
  role: UserRole;
  nationalId: string;       // رقم التعريف الوطني أو الوظيفي
  institution: string;      // المؤسسة التعليمية (ثانوية / متوسطة)
  wilaya?: string;          // الولاية
  commune?: string;         // البلدية
  directorate?: string;     // مديرية التربية
  educationLevel?: string;  // الطور التعليمي
  phone?: string;           // رقم الهاتف
  normalizedPhone?: string; // رقم الهاتف الموحد (E.164)
  subject?: string;         // مادة التدريس (للأستاذ)
  grade?: string;           // الدرجة أو الرتبة
  gradeCode?: string;       // رمز الرتبة الوزاري الرسمي
  corps?: string;           // السلك الوظيفي
  categoryGroup?: string;   // الشعبة الوظيفية
  levels?: string[];        // الأطوار والمستويات
  labSpecialty?: string;    // التخصص المخبري
  createdAt?: any;
  status: 'active';
}

function stripUndefinedFields<T extends Record<string, any>>(obj: T): Record<string, any> {
  return Object.fromEntries(Object.entries(obj).filter(([, value]) => value !== undefined));
}

export interface RoleInfo {
  role: UserRole;
  label: string;
  shortLabel: string;
  badgeClass: string;
  defaultPath: string;
  description: string;
}

export const ROLE_CONFIGS: Record<UserRole, RoleInfo> = {
  director: {
    role: 'director',
    label: 'مدير المؤسسة',
    shortLabel: 'المدير',
    badgeClass: 'bg-indigo-100 text-indigo-900 border-indigo-300 dark:bg-indigo-950/60 dark:text-indigo-200 dark:border-indigo-800',
    defaultPath: '/director-portal',
    description: 'المصادقة الإدارية، تأشير التقارير، ومتابعة مؤشرات أداء المخابر والأمان'
  },
  censor: {
    role: 'censor',
    label: 'الناظر',
    shortLabel: 'الناظر',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800',
    defaultPath: '/censor-portal',
    description: 'اعتماد طلبات الحصص المخبرية، تأشيرة التقارير اليومية، وتنسيق الأفواج'
  },
  teacher: {
    role: 'teacher',
    label: 'أستاذ المادة التعليمية',
    shortLabel: 'أستاذ',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-800',
    defaultPath: '/teacher-portal',
    description: 'حجز الحصص المخبرية، طلب العتاد والمحاليل، والتبليغ عن الإتلاف'
  },
  lab_manager: {
    role: 'lab_manager',
    label: DEFAULT_FALLBACK_LAB_RANK,
    shortLabel: DEFAULT_FALLBACK_LAB_RANK,
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800',
    defaultPath: '/',
    description: 'إدارة الجرد، تحضير التجارب، الصيانة، وإصدار التقارير اليومية'
  },
  economist: {
    role: 'economist',
    label: 'المقتصد / المسير المالي والمادي',
    shortLabel: 'المقتصد',
    badgeClass: 'bg-purple-100 text-purple-900 border-purple-300 dark:bg-purple-950/60 dark:text-purple-200 dark:border-purple-800',
    defaultPath: '/economist-portal',
    description: 'تسيير الميزانية والمشتريات، متابعة سجلات بطاقات الجرد، المستهلكات، وإسقاط التجهيزات'
  }
};

export interface StatutoryProfileInput {
  fullName: string;
  nationalId: string;
  phone: string;
  gradeCode: string;
  gradeName: string;
  corps: string;
  categoryGroup: string;
  directorate: string;
  commune: string;
  cycle: string;
  institution: string;
  subject?: string;
  levels?: string[];
  labSpecialty?: string;
}

interface UserRoleContextType {
  currentRole: UserRole;
  userProfile: UserProfileData | null;
  teacherProfile: Teacher | null;
  roleConfig: RoleInfo;
  roleLoading: boolean;
  syncedUid: string | null;
  setRole: (role: UserRole, teacher?: Teacher | null, profile?: UserProfileData | null) => void;
  setUserProfile: (profile: UserProfileData | null) => void;
  setTeacherLogin: (teacher: Teacher) => void;
  syncUserRoleFromAuth: (uid: string, userEmail?: string | null) => Promise<UserRole>;
  logoutRole: () => void;
  needsStatutorySetup: boolean;
  setNeedsStatutorySetup: (needed: boolean) => void;
  isStatutoryModalOpen: boolean;
  setIsStatutoryModalOpen: (open: boolean) => void;
  completeStatutoryProfile: (input: StatutoryProfileInput) => Promise<UserRole>;
  isDirector: boolean;
  isCensor: boolean;
  isTeacher: boolean;
  isLabManager: boolean;
  isEconomist: boolean;
}

const UserRoleContext = createContext<UserRoleContextType | undefined>(undefined);

export function UserRoleProvider({ children }: { children: React.ReactNode }) {
  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    try {
      const saved = localStorage.getItem('current_app_role');
      if (saved && ['director', 'censor', 'teacher', 'lab_manager', 'economist'].includes(saved)) {
        return saved as UserRole;
      }
    } catch {
      // Fallback
    }
    return 'lab_manager';
  });

  const [userProfile, setUserProfileState] = useState<UserProfileData | null>(() => {
    try {
      const saved = localStorage.getItem('current_user_profile');
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    return null;
  });

  const [teacherProfile, setTeacherProfile] = useState<Teacher | null>(() => {
    try {
      const saved = localStorage.getItem('current_teacher_profile');
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    return null;
  });

  const [roleLoading, setRoleLoading] = useState<boolean>(true);
  const [syncedUid, setSyncedUid] = useState<string | null>(null);
  const syncedUidRef = useRef<string | null>(null);
  const inFlightSyncRef = useRef<Map<string, Promise<UserRole>>>(new Map());
  const currentRoleRef = useRef<UserRole>(currentRole);
  currentRoleRef.current = currentRole;

  useEffect(() => {
    try {
      if (auth.currentUser) {
        localStorage.setItem('current_app_role', currentRole);
      }
    } catch (e) {
      console.warn('Could not save current_app_role to localStorage', e);
    }
  }, [currentRole]);

  useEffect(() => {
    try {
      if (userProfile && auth.currentUser) {
        localStorage.setItem('current_user_profile', JSON.stringify(userProfile));
      } else if (!userProfile) {
        localStorage.removeItem('current_user_profile');
      }
    } catch (e) {
      console.warn('Could not save current_user_profile to localStorage', e);
    }
  }, [userProfile]);

  useEffect(() => {
    try {
      if (teacherProfile && auth.currentUser) {
        localStorage.setItem('current_teacher_profile', JSON.stringify(teacherProfile));
      } else if (!teacherProfile) {
        localStorage.removeItem('current_teacher_profile');
      }
    } catch (e) {
      console.warn('Could not save current_teacher_profile to localStorage', e);
    }
  }, [teacherProfile]);

  const setUserProfile = useCallback((profile: UserProfileData | null) => {
    setUserProfileState(profile);
    try {
      if (profile) {
        localStorage.setItem('current_user_profile', JSON.stringify(profile));
      } else {
        localStorage.removeItem('current_user_profile');
      }
    } catch { /* ignore storage write errors */ }
  }, []);

  const setRole = useCallback((role: UserRole, teacher?: Teacher | null, profile?: UserProfileData | null) => {
    const activeUid = auth.currentUser?.uid || profile?.uid || null;
    if (activeUid) {
      syncedUidRef.current = activeUid;
      setSyncedUid(activeUid);
      setRoleLoading(false);
    }
    setCurrentRole(role);
    if (role === 'teacher' && teacher) {
      setTeacherProfile(teacher);
    } else if (role !== 'teacher') {
      setTeacherProfile(null);
    }
    if (profile !== undefined) {
      setUserProfile(profile);
    }
    try {
      localStorage.setItem('current_app_role', role);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('role_changed'));
      }
    } catch { /* ignore storage write errors */ }
  }, [setUserProfile]);

  const setTeacherLogin = useCallback((teacher: Teacher) => {
    setCurrentRole('teacher');
    setTeacherProfile(teacher);
    try {
      localStorage.setItem('current_app_role', 'teacher');
      localStorage.setItem('current_teacher_profile', JSON.stringify(teacher));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('role_changed'));
      }
    } catch { /* ignore storage write errors */ }
  }, []);

  const [needsStatutorySetup, setNeedsStatutorySetup] = useState(false);
  const [isStatutoryModalOpen, setIsStatutoryModalOpen] = useState(false);

  const completeStatutoryProfile = async (input: StatutoryProfileInput): Promise<UserRole> => {
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error('يجب تسجيل الدخول أولاً');
    const uid = currentUser.uid;

    const phoneValidation = validatePhoneNumber(input.phone);
    if (!phoneValidation.valid) {
      throw new Error(phoneValidation.error || 'صيغة رقم الهاتف غير صالحة.');
    }
    const normalizedPhone = phoneValidation.e164;
    const isVerifiedAuthPhone =
      Boolean(currentUser.phoneNumber) && currentUser.phoneNumber === normalizedPhone;

    if (normalizedPhone && !isVerifiedAuthPhone) {
      const availability = await checkIdentifierAvailability({ uid, phone: normalizedPhone });
      if (!availability.ok && availability.phoneError) {
        throw new Error(availability.phoneError);
      }
    }
    if (normalizedPhone && currentUser.email) {
      await syncUserLoginAliases({
        uid,
        email: currentUser.email,
        newPhone: normalizedPhone,
      });
    }

    const officialGrade = findGradeByCodeOrName(input.gradeCode) || findGradeByCodeOrName(input.gradeName);
    const resolvedRole: UserRole = officialGrade ? getWorkspaceRoleForGrade(officialGrade) : 'lab_manager';

    const cleanWilaya = input.directorate.replace('مديرية التربية لولاية ', '').trim();
    const wilayaNum = input.directorate.slice(0, 2) || '16';
    const formattedWilaya = `${wilayaNum} - ${cleanWilaya}`;
    const eduLevel = input.cycle === 'متوسط' ? 'CEM' : (input.cycle === 'ثانوي' ? 'Lycée' : 'Autre');

    let assignedSchoolId: string;
    if (resolvedRole === 'director') {
      const { saveOrUpdateRegisteredSchool } = await import('../services/schoolLinkingService');
      const regSchool = await saveOrUpdateRegisteredSchool({
        name: input.institution,
        wilaya: formattedWilaya,
        commune: input.commune,
        directorate: input.directorate,
        educationLevel: eduLevel,
        academicYear: getCurrentAcademicYear(),
        directorUid: uid,
        directorName: input.fullName,
        directorEmail: currentUser.email || '',
        phone: normalizedPhone
      });
      assignedSchoolId = regSchool.id;
    } else {
      const { linkStaffMemberToSchool } = await import('../services/schoolLinkingService');
      assignedSchoolId = await linkStaffMemberToSchool(
        uid,
        input.institution,
        formattedWilaya,
        resolvedRole
      );
    }

    const updatedProfile: UserProfileData = {
      uid,
      name: input.fullName,
      email: currentUser.email || '',
      role: resolvedRole,
      nationalId: input.nationalId || '',
      institution: input.institution,
      wilaya: formattedWilaya,
      commune: input.commune,
      directorate: input.directorate,
      educationLevel: eduLevel,
      phone: normalizedPhone || '',
      ...(normalizedPhone ? { normalizedPhone } : {}),
      ...(resolvedRole === 'teacher'
        ? {
            subject: input.subject || 'العلوم الفيزيائية والتكنولوجيا',
            levels: input.levels || [],
          }
        : {}),
      ...(resolvedRole === 'lab_manager' && input.labSpecialty
        ? { labSpecialty: input.labSpecialty }
        : {}),
      grade: officialGrade?.name || input.gradeName || '',
      gradeCode: officialGrade?.code || input.gradeCode || '',
      corps: officialGrade?.corps || input.corps || '',
      categoryGroup: officialGrade?.categoryGroup || input.categoryGroup || '',
      status: 'active'
    };

    const { doc, setDoc, serverTimestamp } = await import('firebase/firestore');
    await setDoc(
      doc(db, 'users', uid),
      stripUndefinedFields({
        ...updatedProfile,
        schoolId: assignedSchoolId,
        roleTitle: ROLE_CONFIGS[resolvedRole].label,
        statutoryCategory: officialGrade?.categoryGroup || input.categoryGroup || '',
        corps: officialGrade?.corps || input.corps || '',
        decreeNumber: '25-54',
        isExtinction: Boolean(officialGrade?.isExtinction),
        hasCompletedSchoolSetup: true,
        updatedAt: serverTimestamp()
      }),
      { merge: true }
    );

    if (normalizedPhone) {
      try {
        await setDoc(
          doc(db, 'settings', uid),
          {
            phone: normalizedPhone,
            normalizedPhone,
            updatedAt: new Date().toISOString()
          },
          { merge: true }
        );
      } catch { /* ignore optional settings phone sync error */ }
    }

    let teacherObject: Teacher | null = null;
    if (resolvedRole === 'teacher') {
      teacherObject = {
        id: uid,
        name: input.fullName,
        email: currentUser.email || '',
        phone: normalizedPhone || '',
        subject: input.subject || 'العلوم الفيزيائية والتكنولوجيا',
        levels: input.levels || [],
        grade: officialGrade?.name || input.gradeName || '',
        functionalCode: input.nationalId || uid,
        status: 'active'
      };
      try {
        await setDoc(
          doc(db, 'schools', assignedSchoolId, 'teachers', uid),
          stripUndefinedFields({
            ...teacherObject,
            updatedAt: serverTimestamp()
          }),
          { merge: true }
        );
        await setDoc(
          doc(db, 'teachers', uid),
          stripUndefinedFields({
            ...teacherObject,
            schoolId: assignedSchoolId,
            institution: input.institution,
            updatedAt: serverTimestamp()
          }),
          { merge: true }
        );

        const { normalizeTeacherCode } = await import('../lib/api/teachers');
        const normalizedCode = normalizeTeacherCode(input.nationalId || uid);
        if (normalizedCode && normalizedCode.length >= 2) {
          const emailVal = (currentUser.email || '').trim();
          const [localPart, domainPart] = emailVal.split('@');
          const emailHint = localPart && domainPart ? `${localPart.slice(0, 2)}***@${domainPart}` : '';
          await setDoc(
            doc(db, 'teacher_claims', normalizedCode),
            stripUndefinedFields({
              code: normalizedCode,
              functionalCode: input.nationalId || normalizedCode,
              schoolId: assignedSchoolId,
              teacherId: uid,
              name: input.fullName,
              subject: input.subject || 'العلوم الفيزيائية والتكنولوجيا',
              rank: officialGrade?.name || input.gradeName || '',
              levels: input.levels || [],
              institution: input.institution,
              claimed: true,
              claimedUid: uid,
              claimedEmailHint: emailHint,
              updatedAt: serverTimestamp()
            }),
            { merge: true }
          );
        }
      } catch (err) {
        console.warn('Teacher write warning:', err);
      }
    }

    const resolvedGradeName = cleanGradeName(officialGrade?.name || input.gradeName || '');
    if (resolvedRole === 'lab_manager' && resolvedGradeName) {
      try {
        await setDoc(
          doc(db, 'settings', uid),
          {
            jobTitle: resolvedGradeName,
            updatedAt: new Date().toISOString()
          },
          { merge: true }
        );
      } catch (err) {
        console.warn('Could not sync jobTitle to settings doc:', err);
      }
    }

    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('algeria_lab_school_id', assignedSchoolId);
        window.localStorage.setItem('algeria_lab_school_name', input.institution);
        window.localStorage.setItem('algeria_lab_directorate', input.directorate);
        window.localStorage.setItem('algeria_lab_commune', input.commune);
        window.localStorage.setItem('algeria_lab_grade_code', officialGrade?.code || input.gradeCode);
        window.localStorage.setItem('algeria_lab_grade_name', officialGrade?.name || input.gradeName);
        if (resolvedRole === 'lab_manager' && resolvedGradeName) {
          window.localStorage.setItem('algeria_lab_job_title', resolvedGradeName);
          window.localStorage.setItem('algeria_lab_statutory_grade', resolvedGradeName);
        }
        window.localStorage.setItem('algeria_lab_corps', officialGrade?.corps || input.corps);
        window.localStorage.setItem('algeria_lab_category', officialGrade?.categoryGroup || input.categoryGroup);
      } catch {
        // Ignore restricted storage write errors
      }
      window.dispatchEvent(new Event('school_changed'));
    }

    setRole(resolvedRole, teacherObject, updatedProfile);
    setIsStatutoryModalOpen(false);
    setNeedsStatutorySetup(false);
    return resolvedRole;
  };

  const syncUserRoleFromAuth = useCallback((uid: string, userEmail?: string | null): Promise<UserRole> => {
    const existingPromise = inFlightSyncRef.current.get(uid);
    if (existingPromise) {
      return existingPromise;
    }

    const syncPromise = (async (): Promise<UserRole> => {
      syncActiveAuthStorageUid(uid);
      setRoleLoading(true);
      try {
        const email = (userEmail || auth.currentUser?.email || '').trim().toLowerCase();
        const authPhone = auth.currentUser?.phoneNumber || '';

        // 1. Direct fetch from users/{uid}
        const userDocRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userDocRef);
        let data: any = userSnap.exists() ? userSnap.data() : null;

        // 2. Fallback: Search by email in users collection if not found by UID
        if (!data && email) {
          try {
            const { collection, query, where, getDocs } = await import('firebase/firestore');
            const q = query(collection(db, 'users'), where('email', '==', email));
            const querySnap = await getDocs(q);
            if (!querySnap.empty) {
              data = querySnap.docs[0].data();
            }
          } catch (e) {
            console.warn('Could not query users by email:', e);
          }
        }

        // 3. Fallback: Check teachers collection by email or UID
        let teacherDocData: any = null;
        let isTeacher = false;
        try {
          const tSnap = await getDoc(doc(db, 'teachers', uid));
          if (tSnap.exists()) {
            teacherDocData = tSnap.data();
            isTeacher = true;
          } else if (email) {
            const { collection, query, where, getDocs } = await import('firebase/firestore');
            const tQ = query(collection(db, 'teachers'), where('email', '==', email));
            const tQuerySnap = await getDocs(tQ);
            if (!tQuerySnap.empty) {
              teacherDocData = tQuerySnap.docs[0].data();
              isTeacher = true;
            }
          }
        } catch (e) {
          console.warn('Teacher lookup error:', e);
        }

        // Abort applying state if user signed out or switched mid-await
        if (auth.currentUser && auth.currentUser.uid !== uid) {
          return currentRoleRef.current;
        }

        // Fallback to settings/{uid} if users/{uid} lacks grade or educationLevel
        let settingsFallback: any = null;
        if (!data?.grade || isGenericLabRolePlaceholder(data?.grade) || !data?.educationLevel) {
          try {
            const settingsSnap = await getDoc(doc(db, 'settings', uid));
            if (settingsSnap.exists()) {
              settingsFallback = settingsSnap.data();
            }
          } catch {
            // ignore
          }
        }

        const rawUserGrade =
          data?.grade && !isGenericLabRolePlaceholder(data.grade)
            ? data.grade
            : settingsFallback?.jobTitle || '';

        // Extract official grade from document data
        const gradeIdentifier = data?.gradeCode || rawUserGrade || teacherDocData?.rank;
        const officialGrade = gradeIdentifier ? findGradeByCodeOrName(gradeIdentifier) : undefined;

        // Determine role strictly according to owner override (if set) or statutory grade & official role
        let role: UserRole = 'lab_manager';
        const overrideRole = typeof data?.roleOverride === 'string' ? data.roleOverride.trim().toLowerCase() : '';
        if (['director', 'censor', 'teacher', 'lab_manager', 'economist'].includes(overrideRole)) {
          role = overrideRole as UserRole;
        } else if (officialGrade) {
          role = getWorkspaceRoleForGrade(officialGrade);
        } else if (data?.role) {
          const rawRole = (data.role || '').toLowerCase();
          if (['director', 'censor', 'teacher', 'lab_manager', 'economist'].includes(rawRole)) {
            role = rawRole as UserRole;
          } else if (rawRole === 'admin' || rawRole === 'administrator') {
            role = 'director';
          }
        } else if (isTeacher) {
          role = 'teacher';
        }

        // Check if existing user has all required statutory information to determine workspace
        const hasAllRequiredInfo = Boolean(
          (officialGrade || rawUserGrade) &&
          (data?.institution || data?.schoolId || teacherDocData?.institution)
        );

        if (!hasAllRequiredInfo) {
          setNeedsStatutorySetup(true);
          setIsStatutoryModalOpen(true);
        } else {
          setNeedsStatutorySetup(false);
          setIsStatutoryModalOpen(false);
        }

        const profile: UserProfileData = {
          uid,
          name: data?.name || data?.displayName || teacherDocData?.name || (email ? email.split('@')[0] : (authPhone || 'موظف')),
          username: data?.username || settingsFallback?.username || '',
          normalizedUsername: data?.normalizedUsername || settingsFallback?.normalizedUsername || '',
          email: email || data?.email || '',
          role: role,
          nationalId: data?.nationalId || teacherDocData?.functionalCode || '',
          institution: data?.institution || data?.schoolName || settingsFallback?.schoolName || teacherDocData?.institution || '',
          wilaya: data?.wilaya || '',
          commune: data?.commune || settingsFallback?.communeName || '',
          directorate: data?.directorate || settingsFallback?.directorateName || '',
          educationLevel: data?.educationLevel || settingsFallback?.cycle || '',
          phone: data?.phone || settingsFallback?.phone || authPhone || '',
          normalizedPhone: data?.normalizedPhone || settingsFallback?.normalizedPhone || authPhone || '',
          subject: data?.subject || teacherDocData?.subject || '',
          grade: officialGrade?.name || rawUserGrade || teacherDocData?.rank || '',
          gradeCode: officialGrade?.code || data?.gradeCode || '',
          corps: officialGrade?.corps || data?.corps || '',
          categoryGroup: officialGrade?.categoryGroup || data?.statutoryCategory || '',
          levels: data?.levels || teacherDocData?.levels || [],
          status: 'active'
        };

        let teacherObj: Teacher | null = null;
        if (role === 'teacher') {
          teacherObj = teacherDocData ? ({ id: uid, ...teacherDocData } as Teacher) : {
            id: uid,
            name: profile.name,
            firstName: profile.name.split(' ')[0] || '',
            lastName: profile.name.split(' ').slice(1).join(' ') || '',
            functionalCode: profile.nationalId || uid,
            subject: profile.subject || 'العلوم التجريبية',
            rank: profile.grade || 'أستاذ التعليم الثانوي',
            email: profile.email,
            levels: profile.levels || [],
            birthDate: '',
            grade: '01',
            effectiveDate: ''
          };
        }

        if (typeof window !== 'undefined' && profile.grade) {
          try {
            const cleanProfileGrade = cleanGradeName(profile.grade);
            localStorage.setItem('algeria_lab_grade_name', profile.grade);
            if (role === 'lab_manager' && cleanProfileGrade && !isGenericLabRolePlaceholder(cleanProfileGrade)) {
              localStorage.setItem('algeria_lab_job_title', cleanProfileGrade);
              localStorage.setItem('algeria_lab_statutory_grade', cleanProfileGrade);
            }
          } catch {
            // ignore
          }
        }

        if (auth.currentUser && auth.currentUser.uid !== uid) {
          return currentRoleRef.current;
        }

        setRole(role, teacherObj, profile);
        syncedUidRef.current = uid;
        setSyncedUid(uid);
        return role;
      } catch (err) {
        console.warn('Could not sync user role from Firestore:', err);
        syncedUidRef.current = uid;
        setSyncedUid(uid);
        return currentRoleRef.current;
      } finally {
        setRoleLoading(false);
        inFlightSyncRef.current.delete(uid);
      }
    })();

    inFlightSyncRef.current.set(uid, syncPromise);
    return syncPromise;
  }, [setRole]);

  useEffect(() => {
    return attachAuthStateObserver(
      auth,
      async (user) => {
        if (user) {
          syncActiveAuthStorageUid(user.uid);
          setRoleLoading(true);
          await waitForAuthTransaction();
          if (auth.currentUser?.uid !== user.uid) {
            return;
          }
          if (syncedUidRef.current !== user.uid) {
            await syncUserRoleFromAuth(user.uid, user.email);
          } else {
            setRoleLoading(false);
          }
        } else {
          syncedUidRef.current = null;
          setSyncedUid(null);
          setRoleLoading(false);
          setTeacherProfile(null);
          setUserProfile(null);
          setCurrentRole('lab_manager');
          setNeedsStatutorySetup(false);
          setIsStatutoryModalOpen(false);
          syncActiveAuthStorageUid(null);
        }
      },
      { persistenceReady: authPersistenceReady }
    );
  }, [setUserProfile, syncUserRoleFromAuth]);

  const logoutRole = useCallback(() => {
    syncedUidRef.current = null;
    setSyncedUid(null);
    setRoleLoading(false);
    setCurrentRole('lab_manager');
    setTeacherProfile(null);
    setUserProfile(null);
    setNeedsStatutorySetup(false);
    setIsStatutoryModalOpen(false);
    syncActiveAuthStorageUid(null);
    try {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('role_changed'));
      }
    } catch { /* ignore dispatchEvent error */ }
  }, [setUserProfile]);

  const baseRoleConfig = ROLE_CONFIGS[currentRole] || ROLE_CONFIGS.lab_manager;
  const activeLabRank = resolveActiveLabRank(userProfile?.grade);
  const roleConfig =
    currentRole === 'lab_manager'
      ? { ...baseRoleConfig, label: activeLabRank, shortLabel: activeLabRank }
      : baseRoleConfig;

  return (
    <UserRoleContext.Provider
      value={{
        currentRole,
        userProfile,
        teacherProfile,
        roleConfig,
        roleLoading,
        syncedUid,
        setRole,
        setUserProfile,
        setTeacherLogin,
        syncUserRoleFromAuth,
        logoutRole,
        needsStatutorySetup,
        setNeedsStatutorySetup,
        isStatutoryModalOpen,
        setIsStatutoryModalOpen,
        completeStatutoryProfile,
        isDirector: currentRole === 'director',
        isCensor: currentRole === 'censor',
        isTeacher: currentRole === 'teacher',
        isLabManager: currentRole === 'lab_manager',
        isEconomist: currentRole === 'economist'
      }}
    >
      {children}
    </UserRoleContext.Provider>
  );
}

export function useUserRole() {
  const context = useContext(UserRoleContext);
  if (!context) {
    throw new Error('useUserRole must be used within a UserRoleProvider');
  }
  return context;
}
