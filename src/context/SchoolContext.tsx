import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { auth, db } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { 
  findRegisteredSchool, 
  generateCanonicalSchoolId 
} from '../services/schoolLinkingService';
import {
  getCurrentAcademicYear,
  getCurrentFiscalYear,
  isGenericLabRolePlaceholder,
  resolveActiveAcademicYear,
  resolveActiveFiscalYear,
} from '../lib/utils';
import { isAuthTransactionActive, waitForAuthTransaction } from '../utils/authSessionBootstrap';

interface SchoolContextType {
  schoolId: string;
  setSchoolId: (id: string) => void;
  schoolName: string;
  directorate: string;
  commune: string;
  address: string;
  jobTitle: string;
  academicYear: string;
  academicYearMode: 'auto' | 'manual';
  setAcademicYear: (year: string, mode?: 'auto' | 'manual') => void;
  fiscalYear: string;
  fiscalYearMode: 'auto' | 'manual';
  setFiscalYear: (year: string, mode?: 'auto' | 'manual') => void;
  schoolLogo: string;
  setSchoolLogo: (logo: string) => void;
  educationLevel: 'CEM' | 'Lycée' | 'Autre';
  hasCompletedSchoolSetup: boolean;
  refreshSchoolData: () => Promise<void>;
  loading: boolean;
  loadedUid: string | null;
}

const DEFAULT_SCHOOL_ID = 'school_001';
const SCHOOL_ID_KEY = 'algeria_lab_school_id';

const SchoolContext = createContext<SchoolContextType | undefined>(undefined);

export function SchoolProvider({ children }: { children: React.ReactNode }) {
  const [schoolId, setSchoolIdState] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(SCHOOL_ID_KEY);
      if (stored && stored !== DEFAULT_SCHOOL_ID) return stored;
    }
    return DEFAULT_SCHOOL_ID;
  });

  const [schoolName, setSchoolName] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('algeria_lab_school_name') || 'المؤسسة التعليمية';
    }
    return 'المؤسسة التعليمية';
  });

  const [directorate, setDirectorate] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('algeria_lab_directorate') || 'مديرية التربية';
    }
    return 'مديرية التربية';
  });

  const [commune, setCommune] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('algeria_lab_commune') || '';
    }
    return '';
  });

  const [address] = useState('');
  const [jobTitle, setJobTitle] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const profileRaw = localStorage.getItem('current_user_profile');
        const profileGrade = profileRaw ? (JSON.parse(profileRaw)?.grade || '') : '';
        const candidates = [
          profileGrade,
          localStorage.getItem('algeria_lab_grade_name'),
          localStorage.getItem('algeria_lab_job_title'),
          localStorage.getItem('algeria_lab_statutory_grade'),
        ];
        for (const candidate of candidates) {
          const trimmed = (candidate || '').replace(/\s*\(في طريق الزوال\)\s*/g, '').trim();
          if (
            trimmed &&
            !isGenericLabRolePlaceholder(trimmed) &&
            (trimmed.includes('ملحق') || trimmed.includes('عون') || trimmed.includes('معاون') || trimmed.includes('مخبر'))
          ) {
            return trimmed;
          }
        }
      } catch {
        // fallback below
      }
    }
    return 'ملحق بالمخابر';
  });
  const [educationLevel, setEducationLevel] = useState<'CEM' | 'Lycée' | 'Autre'>('CEM');
  const [hasCompletedSchoolSetup, setHasCompletedSchoolSetup] = useState<boolean>(true);

  const [academicYearMode, setAcademicYearModeState] = useState<'auto' | 'manual'>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('algeria_lab_academic_year_mode') === 'manual' ? 'manual' : 'auto';
    }
    return 'auto';
  });

  const [academicYear, setAcademicYearState] = useState(() => {
    if (typeof window !== 'undefined') {
      return resolveActiveAcademicYear(
        localStorage.getItem('algeria_lab_academic_year'),
        localStorage.getItem('algeria_lab_academic_year_mode')
      );
    }
    return getCurrentAcademicYear();
  });

  const [fiscalYearMode, setFiscalYearModeState] = useState<'auto' | 'manual'>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('algeria_lab_fiscal_year_mode') === 'manual' ? 'manual' : 'auto';
    }
    return 'auto';
  });

  const [fiscalYear, setFiscalYearState] = useState(() => {
    if (typeof window !== 'undefined') {
      return resolveActiveFiscalYear(
        localStorage.getItem('algeria_lab_fiscal_year'),
        localStorage.getItem('algeria_lab_fiscal_year_mode')
      );
    }
    return getCurrentFiscalYear();
  });

  const [schoolLogo, setSchoolLogoState] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('algeria_lab_school_logo') || '';
    }
    return '';
  });

  const [loading, setLoading] = useState(true);
  const [loadedUid, setLoadedUid] = useState<string | null>(null);
  const [activeAuthUid, setActiveAuthUid] = useState<string | null>(() => auth.currentUser?.uid || null);
  const schoolIdRef = useRef<string>(schoolId);
  schoolIdRef.current = schoolId;
  const loadedUidRef = useRef<string | null>(null);
  const inFlightLoadRef = useRef<Map<string, Promise<void>>>(new Map());

  const syncStateFromData = useCallback((data: any, resolvedId?: string, options?: { syncPersonalRank?: boolean }) => {
    if (!data) return;
    if (resolvedId && resolvedId !== schoolIdRef.current) {
      schoolIdRef.current = resolvedId;
      setSchoolIdState(resolvedId);
      if (typeof window !== 'undefined') {
        localStorage.setItem(SCHOOL_ID_KEY, resolvedId);
      }
    }
    const sName = data.schoolName || data.name || data.school || 'المؤسسة التعليمية';
    const dName = data.directorateName || data.directorate || 'مديرية التربية';
    const aMode: 'auto' | 'manual' = data.academicYearMode === 'manual' ? 'manual' : 'auto';
    const aYear = resolveActiveAcademicYear(data.academicYear || data.schoolYear, aMode);
    const fMode: 'auto' | 'manual' = data.fiscalYearMode === 'manual' ? 'manual' : 'auto';
    const fYear = resolveActiveFiscalYear(data.fiscalYear, fMode);
    const cName = data.communeName || data.commune || '';
    const logoUrl = data.schoolLogo || data.logoUrl || data.institutionLogo || '';
    const edLevel =
      data.educationLevel ||
      (data.cycle === 'متوسط' ? 'CEM' : data.cycle === 'ثانوي' ? 'Lycée' : data.cycle === 'ابتدائي' ? 'Autre' : '') ||
      (sName.includes('متوسط') ? 'CEM' : 'Lycée');

    setSchoolName(sName);
    setDirectorate(dName);
    setCommune(cName);
    if (options?.syncPersonalRank !== false) {
      const jTitle = (data.jobTitle || data.grade || '').replace(/\s*\(في طريق الزوال\)\s*/g, '').trim();
      if (
        jTitle &&
        !isGenericLabRolePlaceholder(jTitle) &&
        (jTitle.includes('ملحق') || jTitle.includes('عون') || jTitle.includes('معاون') || jTitle.includes('مخبر'))
      ) {
        setJobTitle(jTitle);
        if (typeof window !== 'undefined') {
          localStorage.setItem('algeria_lab_job_title', jTitle);
        }
      }
    }
    setAcademicYearModeState(aMode);
    setAcademicYearState(aYear);
    setFiscalYearModeState(fMode);
    setFiscalYearState(fYear);
    setSchoolLogoState(logoUrl);
    setEducationLevel(edLevel);

    if (data.hasCompletedSchoolSetup !== undefined) {
      setHasCompletedSchoolSetup(Boolean(data.hasCompletedSchoolSetup));
    }

    if (typeof window !== 'undefined') {
      localStorage.setItem('algeria_lab_school_name', sName);
      localStorage.setItem('algeria_lab_directorate', dName);
      localStorage.setItem('algeria_lab_academic_year', aYear);
      localStorage.setItem('algeria_lab_academic_year_mode', aMode);
      localStorage.setItem('algeria_lab_fiscal_year', fYear);
      localStorage.setItem('algeria_lab_fiscal_year_mode', fMode);
      if (cName) localStorage.setItem('algeria_lab_commune', cName);
      if (logoUrl) {
        localStorage.setItem('algeria_lab_school_logo', logoUrl);
      } else {
        localStorage.removeItem('algeria_lab_school_logo');
      }
    }
  }, []);

  const loadSchoolData = useCallback((user: any, force: boolean = false): Promise<void> => {
    if (!user) {
      loadedUidRef.current = null;
      setLoadedUid(null);
      setLoading(false);
      return Promise.resolve();
    }

    const uid = user.uid as string;
    if (!force && inFlightLoadRef.current.has(uid)) {
      return inFlightLoadRef.current.get(uid)!;
    }

    const loadPromise = (async () => {
      if (loadedUidRef.current !== uid) {
        setLoading(true);
      }
      try {
      // 1. Fetch user document to read schoolId or institution info
      let userData: any = null;
      try {
        const userDocRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userDocRef);
        userData = userSnap.exists() ? userSnap.data() : null;
      } catch (uErr) {
        console.warn('Notice reading user doc in SchoolContext:', uErr);
      }

      let targetSchoolId = userData?.schoolId;
      const userInstitution = userData?.institution || userData?.schoolName;
      const userWilaya = userData?.wilaya;
      const isDirector = userData?.role === 'director' || user.email === 'lab.education.dz@gmail.com';

      // 2. If schoolId is not set or equals user.uid, try automatic linking by name and wilaya
      if ((!targetSchoolId || targetSchoolId === user.uid) && userInstitution && userWilaya) {
        try {
          const matched = await findRegisteredSchool(userInstitution, userWilaya);
          if (matched) {
            targetSchoolId = matched.id;
          } else {
            targetSchoolId = generateCanonicalSchoolId(userInstitution, userWilaya);
          }

          // Link the user to the shared canonical schoolId
          await setDoc(doc(db, 'users', user.uid), { schoolId: targetSchoolId }, { merge: true });
        } catch (linkErr) {
          console.warn('Could not auto-link user schoolId:', linkErr);
        }
      }

      if (!targetSchoolId) {
        targetSchoolId = user.uid;
      }

      setSchoolIdState(targetSchoolId);
      if (typeof window !== 'undefined') {
        localStorage.setItem(SCHOOL_ID_KEY, targetSchoolId);
      }

      // Check if setup is completed for this user/school
      if (userData?.hasCompletedSchoolSetup !== undefined) {
        setHasCompletedSchoolSetup(Boolean(userData.hasCompletedSchoolSetup));
      } else if (isDirector) {
        try {
          const regSnap = await getDoc(doc(db, 'registered_schools', targetSchoolId));
          setHasCompletedSchoolSetup(regSnap.exists());
        } catch {
          setHasCompletedSchoolSetup(true);
        }
      } else {
        setHasCompletedSchoolSetup(true);
      }

      // 3. Fetch from registered_schools or settings
      let loaded = false;
      try {
        const regSnap = await getDoc(doc(db, 'registered_schools', targetSchoolId));
        if (regSnap.exists()) {
          syncStateFromData(regSnap.data(), targetSchoolId, { syncPersonalRank: false });
          loaded = true;
        }
      } catch (rErr) {
        console.warn('Notice reading registered_schools:', rErr);
      }

      if (!loaded) {
        try {
          const settingsSnap = await getDoc(doc(db, 'settings', targetSchoolId));
          if (settingsSnap.exists()) {
            syncStateFromData(settingsSnap.data(), targetSchoolId, { syncPersonalRank: targetSchoolId === user.uid });
            loaded = true;
          }
        } catch (sErr) {
          console.warn('Notice reading settings doc:', sErr);
        }
      }

      // Always hydrate user's personal rank & cycle from settings/{uid} and users/{uid}
      try {
        const userSettingsSnap = await getDoc(doc(db, 'settings', user.uid));
        const userGradeClean = String(userData?.grade || '').replace(/\s*\(في طريق الزوال\)\s*/g, '').trim();
        const isUserGradeLab =
          Boolean(userGradeClean) &&
          !isGenericLabRolePlaceholder(userGradeClean) &&
          (userGradeClean.includes('ملحق') || userGradeClean.includes('عون') || userGradeClean.includes('معاون') || userGradeClean.includes('مخبر'));

        if (userSettingsSnap.exists()) {
          const uSettings = userSettingsSnap.data();
          if (!loaded) {
            syncStateFromData(uSettings, targetSchoolId, { syncPersonalRank: true });
          }
          const settingsJobClean = String(uSettings.jobTitle || '').replace(/\s*\(في طريق الزوال\)\s*/g, '').trim();
          const personalRank = (isUserGradeLab ? userGradeClean : '') || settingsJobClean;
          if (
            personalRank &&
            !isGenericLabRolePlaceholder(personalRank) &&
            (personalRank.includes('ملحق') || personalRank.includes('عون') || personalRank.includes('معاون') || personalRank.includes('مخبر'))
          ) {
            setJobTitle(personalRank);
            if (typeof window !== 'undefined') {
              localStorage.setItem('algeria_lab_job_title', personalRank);
            }
          }
          const personalCycle = (uSettings.cycle || userData?.educationLevel || '').trim();
          if (personalCycle) {
            const mappedLevel: 'CEM' | 'Lycée' | 'Autre' =
              personalCycle === 'CEM' || personalCycle.includes('متوسط')
                ? 'CEM'
                : personalCycle === 'Lycée' || personalCycle.includes('ثانوي')
                ? 'Lycée'
                : 'Autre';
            setEducationLevel(mappedLevel);
            if (typeof window !== 'undefined') {
              localStorage.setItem('algeria_lab_education_level', personalCycle);
            }
          }
        } else if (isUserGradeLab) {
          setJobTitle(userGradeClean);
          if (typeof window !== 'undefined') {
            localStorage.setItem('algeria_lab_job_title', userGradeClean);
          }
        }
      } catch (usErr) {
        console.warn('Notice reading user settings doc:', usErr);
      }
      if (auth.currentUser && auth.currentUser.uid !== uid) return;

      loadedUidRef.current = uid;
      setLoadedUid(uid);
    } catch (err) {
      console.warn('Non-fatal notice in loadSchoolData:', err);
      if (auth.currentUser?.uid === uid) {
        loadedUidRef.current = uid;
        setLoadedUid(uid);
      }
    } finally {
      inFlightLoadRef.current.delete(uid);
      if (!auth.currentUser || auth.currentUser.uid === uid) {
        setLoading(false);
      }
    }
    })();

    inFlightLoadRef.current.set(uid, loadPromise);
    return loadPromise;
  }, [syncStateFromData]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setActiveAuthUid(user.uid);
        if (loadedUidRef.current !== user.uid) {
          setLoading(true);
        }
        await waitForAuthTransaction();
        if (auth.currentUser?.uid !== user.uid) {
          return;
        }
        await loadSchoolData(user);
      } else {
        setActiveAuthUid(null);
        loadedUidRef.current = null;
        setLoadedUid(null);
        schoolIdRef.current = DEFAULT_SCHOOL_ID;
        setSchoolIdState(DEFAULT_SCHOOL_ID);
        setSchoolName('المؤسسة التعليمية');
        setDirectorate('مديرية التربية');
        setCommune('');
        setJobTitle('ملحق بالمخابر');
        setEducationLevel('CEM');
        setHasCompletedSchoolSetup(true);
        setSchoolLogoState('');
        setLoading(false);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [loadSchoolData]);

  useEffect(() => {
    if (!activeAuthUid || !schoolId || schoolId === DEFAULT_SCHOOL_ID) return;
    const isPersonalSettings = schoolId === activeAuthUid;
    const unsubSnapshot = onSnapshot(
      doc(db, 'settings', schoolId),
      (snap) => {
        if (snap.exists()) {
          syncStateFromData(snap.data(), schoolId, { syncPersonalRank: isPersonalSettings });
        }
      },
      (err) => {
        console.warn('Settings snapshot notice:', err);
      }
    );
    return () => unsubSnapshot();
  }, [activeAuthUid, schoolId, syncStateFromData]);

  useEffect(() => {
    const syncLocalFallback = () => {
      if (typeof window === 'undefined') return;
      try {
        const profileRaw = localStorage.getItem('current_user_profile');
        const profileGrade = profileRaw ? (JSON.parse(profileRaw)?.grade || '') : '';
        const candidate = (profileGrade || localStorage.getItem('algeria_lab_job_title') || localStorage.getItem('algeria_lab_grade_name') || '')
          .replace(/\s*\(في طريق الزوال\)\s*/g, '')
          .trim();
        if (
          candidate &&
          !isGenericLabRolePlaceholder(candidate) &&
          (candidate.includes('ملحق') || candidate.includes('عون') || candidate.includes('معاون') || candidate.includes('مخبر'))
        ) {
          setJobTitle(candidate);
        }
      } catch {
        // ignore
      }
    };

    const handleSchoolChanged = () => {
      syncLocalFallback();
      if (auth.currentUser && !isAuthTransactionActive()) {
        loadSchoolData(auth.currentUser, true);
      }
    };

    const handleRoleChanged = () => {
      syncLocalFallback();
    };

    window.addEventListener('school_changed', handleSchoolChanged);
    window.addEventListener('role_changed', handleRoleChanged);
    return () => {
      window.removeEventListener('school_changed', handleSchoolChanged);
      window.removeEventListener('role_changed', handleRoleChanged);
    };
  }, [loadSchoolData]);

  const setSchoolId = (id: string) => {
    setSchoolIdState(id);
    if (typeof window !== 'undefined') {
      localStorage.setItem(SCHOOL_ID_KEY, id);
    }
  };

  const setAcademicYear = (year: string, mode?: 'auto' | 'manual') => {
    const autoYear = getCurrentAcademicYear();
    const resolvedMode: 'auto' | 'manual' =
      mode ?? (!year.trim() || year.trim() === autoYear ? 'auto' : 'manual');
    const cleanYear = resolvedMode === 'auto' ? autoYear : (year.trim() || autoYear);
    setAcademicYearModeState(resolvedMode);
    setAcademicYearState(cleanYear);
    if (typeof window !== 'undefined') {
      localStorage.setItem('algeria_lab_academic_year_mode', resolvedMode);
      localStorage.setItem('algeria_lab_academic_year', cleanYear);
      try {
        const storedPrint = localStorage.getItem('algeria_lab_print_settings');
        if (storedPrint) {
          const parsed = JSON.parse(storedPrint);
          if (!parsed.institution) parsed.institution = {};
          parsed.institution.academicYear = cleanYear;
          localStorage.setItem('algeria_lab_print_settings', JSON.stringify(parsed));
        }
      } catch (e) {}
      window.dispatchEvent(new Event('academic_year_changed'));
    }
  };

  const setFiscalYear = (year: string, mode?: 'auto' | 'manual') => {
    const autoFiscal = getCurrentFiscalYear();
    const resolvedMode: 'auto' | 'manual' =
      mode ?? (!year.trim() || year.trim() === autoFiscal ? 'auto' : 'manual');
    const cleanYear = resolvedMode === 'auto' ? autoFiscal : (year.trim() || autoFiscal);
    setFiscalYearModeState(resolvedMode);
    setFiscalYearState(cleanYear);
    if (typeof window !== 'undefined') {
      localStorage.setItem('algeria_lab_fiscal_year_mode', resolvedMode);
      localStorage.setItem('algeria_lab_fiscal_year', cleanYear);
      try {
        const storedPrint = localStorage.getItem('algeria_lab_print_settings');
        if (storedPrint) {
          const parsed = JSON.parse(storedPrint);
          if (!parsed.institution) parsed.institution = {};
          parsed.institution.fiscalYear = cleanYear;
          localStorage.setItem('algeria_lab_print_settings', JSON.stringify(parsed));
        }
      } catch (e) {}
      window.dispatchEvent(new Event('fiscal_year_changed'));
    }
  };

  const setSchoolLogo = (logoUrl: string) => {
    setSchoolLogoState(logoUrl);
    if (typeof window !== 'undefined') {
      if (logoUrl) {
        localStorage.setItem('algeria_lab_school_logo', logoUrl);
      } else {
        localStorage.removeItem('algeria_lab_school_logo');
      }
    }
  };

  const refreshSchoolData = useCallback(async () => {
    if (auth.currentUser) {
      await loadSchoolData(auth.currentUser, true);
    }
  }, [loadSchoolData]);

  return (
    <SchoolContext.Provider value={{ 
      schoolId, 
      setSchoolId, 
      schoolName, 
      directorate, 
      commune, 
      address, 
      jobTitle,
      academicYear,
      academicYearMode,
      setAcademicYear,
      fiscalYear,
      fiscalYearMode,
      setFiscalYear,
      schoolLogo,
      setSchoolLogo,
      educationLevel,
      hasCompletedSchoolSetup,
      refreshSchoolData,
      loading,
      loadedUid
    }}>
      {children}
    </SchoolContext.Provider>
  );
}

export function useSchool() {
  const context = useContext(SchoolContext);
  if (context === undefined) {
    throw new Error('useSchool must be used within a SchoolProvider');
  }
  return context;
}
