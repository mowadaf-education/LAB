import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSchool } from '../context/SchoolContext';
import { useUserRole } from '../context/UserRoleContext';
import { usePrintSettings } from '../context/PrintSettingsContext';
import { PageActionsSlot } from '../components/layout/PageActionsSlot';
import { ROUTES } from '../config/routes';
import { queryClient } from '../lib/queryClient';
import {
  User,
  Shield,
  Database,
  LogOut,
  CheckCircle2,
  School,
  Pencil,
  Loader2,
  AlertCircle,
  Printer,
  Sparkles,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import PrintSettingsTab from '../components/settings/PrintSettingsTab';
import UserAiKeySection from '../components/settings/UserAiKeySection';
import ProfileTab from '../components/settings/ProfileTab';
import InstitutionTab, { EducationalLevel } from '../components/settings/InstitutionTab';
import DatabaseTab from '../components/settings/DatabaseTab';
import SystemTab, { PermissionFixResult } from '../components/settings/SystemTab';
import {
  auth,
  db,
  storage,
  handleFirestoreError,
  OperationType,
  getUserCollection,
  ensureFraudDefenseInitialized,
} from '../firebase';
import { getFraudDefenseAuthErrorMessage } from '../utils/fraudDefense';
import { formatNormalizedPhoneE164, validateUsername } from '../utils/authIdentifier';
import { checkIdentifierAvailability, syncUserLoginAliases } from '../services/authIdentifierService';
import { clearUserScopedStorage } from '../utils/authSessionBootstrap';
import { signOutWithSessionCleanup } from '../utils/authPersistence';
import {
  updateProfile,
  updatePassword,
  linkWithPopup,
  GoogleAuthProvider,
  FacebookAuthProvider,
  sendPasswordResetEmail,
  unlink,
} from 'firebase/auth';
import { doc, getDoc, setDoc, writeBatch, serverTimestamp, getDocFromServer, deleteDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, StorageReference } from 'firebase/storage';
import {
  cn,
  getCurrentAcademicYear,
  getCurrentFiscalYear,
  resolveActiveAcademicYear,
  resolveActiveFiscalYear,
  resolveActiveLabRank,
  resolveProfileLabRank,
} from '../lib/utils';
import { InstitutionSuggestion } from '../components/LocationCard';
import { cleanGradeName, findGradeByCodeOrName, getWorkspaceRoleForGrade } from '../constants/grades';
import {
  getWilayasList,
  getWilayaDetail,
  findBestMatchingSchool,
  WilayaSummary,
  WilayaDetail,
} from '../services/schoolDirectoryService';

const DEFAULT_TIME_SLOTS = [
  '08:00 - 09:00',
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:00 - 12:00',
  '13:00 - 14:00',
  '14:00 - 15:00',
  '15:00 - 16:00',
  '16:00 - 17:00',
  '08:00 - 10:00',
  '10:00 - 12:00',
  '13:00 - 15:00',
  '15:00 - 17:00',
];

const DEFAULT_LEVELS: EducationalLevel[] = [
  {
    id: '1',
    name: 'السنة الأولى ثانوي',
    groups: ['أولى ثانوي جذع مشترك علوم وتكنولوجيا', 'أولى ثانوي جذع مشترك آداب'],
  },
  {
    id: '2',
    name: 'السنة الثانية ثانوي',
    groups: [
      'ثانية ثانوي رياضيات',
      'ثانية ثانوي علوم تجريبية',
      'ثانية ثانوي تقني رياضي',
      'ثانية ثانوي تقني رياضي هندسة ميكانيكية',
      'ثانية ثانوي تقني رياضي هندسة كهربائية',
      'ثانية ثانوي تقني رياضي هندسة مدنية',
      'ثانية ثانوي تقني رياضي هندسة الطرائق',
      'ثانية ثانوي آداب وفلسفة',
      'ثانية ثانوي لغات أجنبية',
      'ثانية ثانوي لغات أجنبية إسبانية',
      'ثانية ثانوي لغات أجنبية ألمانية',
      'ثانية ثانوي لغات أجنبية إيطالية',
    ],
  },
  {
    id: '3',
    name: 'السنة الثالثة ثانوي',
    groups: [
      'ثالثة ثانوي رياضيات',
      'ثالثة ثانوي علوم تجريبية',
      'ثالثة ثانوي تقني رياضي',
      'ثالثة ثانوي تقني رياضي هندسة ميكانيكية',
      'ثالثة ثانوي تقني رياضي هندسة كهربائية',
      'ثالثة ثانوي تقني رياضي هندسة مدنية',
      'ثالثة ثانوي تقني رياضي هندسة الطرائق',
      'ثالثة ثانوي تسيير واقتصاد',
      'ثالثة ثانوي آداب وفلسفة',
      'ثالثة ثانوي لغات أجنبية',
      'ثالثة ثانوي لغات أجنبية إسبانية',
      'ثالثة ثانوي لغات أجنبية ألمانية',
      'ثالثة ثانوي لغات أجنبية إيطالية',
    ],
  },
];

const CYCLE_TEMPLATES: Record<string, EducationalLevel[]> = {
  متوسط: [
    { id: 'm1', name: 'السنة الأولى متوسط', groups: ['أولى متوسط 1', 'أولى متوسط 2', 'أولى متوسط 3'] },
    { id: 'm2', name: 'السنة الثانية متوسط', groups: ['ثانية متوسط 1', 'ثانية متوسط 2', 'ثانية متوسط 3'] },
    { id: 'm3', name: 'السنة الثالثة متوسط', groups: ['ثالثة متوسط 1', 'ثالثة متوسط 2', 'ثالثة متوسط 3'] },
    { id: 'm4', name: 'السنة الرابعة متوسط', groups: ['رابعة متوسط 1', 'رابعة متوسط 2', 'رابعة متوسط 3'] },
  ],
  ثانوي: [
    {
      id: 's1',
      name: 'السنة الأولى ثانوي',
      groups: ['أولى ثانوي جذع مشترك علوم وتكنولوجيا', 'أولى ثانوي جذع مشترك آداب'],
    },
    {
      id: 's2',
      name: 'السنة الثانية ثانوي',
      groups: DEFAULT_LEVELS[1].groups,
    },
    {
      id: 's3',
      name: 'السنة الثالثة ثانوي',
      groups: DEFAULT_LEVELS[2].groups,
    },
  ],
};

interface InitialSchoolSettings {
  directorate: string;
  commune: string;
  cycle: string;
  school: string;
  schoolName: string;
  academicYear: string;
}

export default function SettingsPage() {
  const {
    schoolId,
    schoolLogo,
    setSchoolLogo,
    jobTitle: schoolJobTitle,
    refreshSchoolData,
    academicYear: contextAcademicYear,
    academicYearMode: contextAcademicYearMode,
    setAcademicYear: setContextAcademicYear,
    fiscalYear: contextFiscalYear,
    fiscalYearMode: contextFiscalYearMode,
    setFiscalYear: setContextFiscalYear,
  } = useSchool();
  const navigate = useNavigate();
  const { userProfile, setUserProfile, syncUserRoleFromAuth, logoutRole } = useUserRole();
  const { settings: printSettings, updateSettings: updatePrintSettings } = usePrintSettings();

  const [academicYearMode, setAcademicYearMode] = useState<'auto' | 'manual'>(contextAcademicYearMode || 'auto');
  const [academicYear, setAcademicYear] = useState(() => {
    if (typeof window !== 'undefined') {
      return resolveActiveAcademicYear(
        localStorage.getItem('algeria_lab_academic_year') || contextAcademicYear,
        localStorage.getItem('algeria_lab_academic_year_mode') || contextAcademicYearMode
      );
    }
    return contextAcademicYear || getCurrentAcademicYear();
  });
  const [fiscalYearMode, setFiscalYearMode] = useState<'auto' | 'manual'>(contextFiscalYearMode || 'auto');
  const [fiscalYear, setFiscalYear] = useState(() => {
    if (typeof window !== 'undefined') {
      return resolveActiveFiscalYear(
        localStorage.getItem('algeria_lab_fiscal_year') || contextFiscalYear,
        localStorage.getItem('algeria_lab_fiscal_year_mode') || contextFiscalYearMode
      );
    }
    return contextFiscalYear || getCurrentFiscalYear();
  });

  useEffect(() => {
    if (contextAcademicYear) setAcademicYear(contextAcademicYear);
    if (contextAcademicYearMode) setAcademicYearMode(contextAcademicYearMode);
  }, [contextAcademicYear, contextAcademicYearMode]);

  useEffect(() => {
    if (contextFiscalYear) setFiscalYear(contextFiscalYear);
    if (contextFiscalYearMode) setFiscalYearMode(contextFiscalYearMode);
  }, [contextFiscalYear, contextFiscalYearMode]);

  const [displayName, setDisplayName] = useState(auth.currentUser?.displayName || '');
  const [email] = useState(auth.currentUser?.email || '');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [initialUsername, setInitialUsername] = useState('');
  const [initialPhone, setInitialPhone] = useState('');
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [isCheckingIdentifiers, setIsCheckingIdentifiers] = useState(false);
  const [userPhotoUrl, setUserPhotoUrl] = useState<string>(auth.currentUser?.photoURL || '');
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [toastNotification, setToastNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const avatarFileInputRef = useRef<HTMLInputElement>(null);
  const xlsFileInputRef = useRef<HTMLInputElement>(null);
  const logoFileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success', duration = 4000) => {
    setToastNotification({ message, type });
    setTimeout(() => setToastNotification(null), duration);
  };

  useEffect(() => {
    if (auth.currentUser?.photoURL) {
      setUserPhotoUrl(auth.currentUser.photoURL);
    }
  }, [auth.currentUser?.photoURL]);

  // Custom Institution Logo State
  const [customLogoUrl, setCustomLogoUrl] = useState<string>(schoolLogo || '');
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [logoUploadError, setLogoUploadError] = useState<string | null>(null);
  const [logoUploadSuccess, setLogoUploadSuccess] = useState(false);
  const [showLogoHeaderPreview, setShowLogoHeaderPreview] = useState(false);

  useEffect(() => {
    if (schoolLogo) {
      setCustomLogoUrl(schoolLogo);
    }
  }, [schoolLogo]);

  // Professional Info State
  const hasEditedJobTitleRef = useRef(false);
  const [jobTitle, setJobTitle] = useState(() => {
    const initial =
      userProfile?.grade ||
      schoolJobTitle ||
      (typeof window !== 'undefined'
        ? localStorage.getItem('algeria_lab_grade_name') ||
          localStorage.getItem('algeria_lab_job_title') ||
          localStorage.getItem('algeria_lab_statutory_grade')
        : '') ||
      'ملحق بالمخابر';
    return cleanGradeName(initial) || 'ملحق بالمخابر';
  });
  const [grade, setGrade] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [employeeId, setEmployeeId] = useState('1010101010101010');
  const [isEditingEmployeeId, setIsEditingEmployeeId] = useState(false);

  useEffect(() => {
    if (hasEditedJobTitleRef.current) return;
    const candidate = cleanGradeName(userProfile?.grade || schoolJobTitle || '');
    if (candidate) {
      setJobTitle(candidate);
    }
  }, [userProfile?.grade, schoolJobTitle]);

  // Time Slots & Educational Map State
  const [timeSlots, setTimeSlots] = useState<string[]>(DEFAULT_TIME_SLOTS);
  const [newTimeSlot, setNewTimeSlot] = useState('');
  const [levels, setLevels] = useState<EducationalLevel[]>(DEFAULT_LEVELS);

  // Institution Directory State
  const [selectedDirectorate, setSelectedDirectorate] = useState('');
  const [selectedCommune, setSelectedCommune] = useState('');
  const [selectedCycle, setSelectedCycle] = useState('');
  const [selectedSchool, setSelectedSchool] = useState('');
  const [customSchoolName, setCustomSchoolName] = useState('');
  const [isCustomSchool, setIsCustomSchool] = useState(false);
  const [schoolAddress, setSchoolAddress] = useState('');
  const [currentDirData, setCurrentDirData] = useState<WilayaDetail | null>(null);
  const [dirList, setDirList] = useState<WilayaSummary[]>([]);
  const [isLoadingSchools, setIsLoadingSchools] = useState(true);
  const [initialSettings, setInitialSettings] = useState<InitialSchoolSettings | null>(null);

  // Password & Account Linking State
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState(false);
  const [passwordChangeError, setPasswordChangeError] = useState<string | null>(null);
  const [linkingError, setLinkingError] = useState<React.ReactNode | null>(null);

  // Diagnostics & Permissions State
  const [isCheckingConnection, setIsCheckingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [isFixingPermissions, setIsFixingPermissions] = useState(false);
  const [fixResults, setFixResults] = useState<PermissionFixResult[]>([]);

  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    let isMounted = true;
    getWilayasList()
      .then((list) => {
        if (!isMounted) return;
        setDirList(list);
        setIsLoadingSchools(false);
      })
      .catch((err) => {
        console.error('Failed to load wilayas list:', err);
        if (isMounted) setIsLoadingSchools(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    if (!selectedDirectorate || dirList.length === 0) {
      setCurrentDirData(null);
      return;
    }

    const matchedDir = dirList.find(
      (d) =>
        d.id === selectedDirectorate ||
        d.name === selectedDirectorate ||
        d.name.includes(selectedDirectorate) ||
        selectedDirectorate.includes(d.name)
    );

    if (!matchedDir) {
      setCurrentDirData(null);
      return;
    }

    getWilayaDetail(matchedDir.id)
      .then((detail) => {
        if (isMounted) setCurrentDirData(detail);
      })
      .catch(() => {
        if (isMounted) setCurrentDirData(null);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedDirectorate, dirList]);

  const communesList = currentDirData?.communes
    ? Object.entries(currentDirData.communes)
        .map(([id, com]) => ({
          id,
          name: com.name,
          cycles: com.cycles,
        }))
        .sort((a, b) => a.name.localeCompare(b.name, 'ar'))
    : [];

  const currentCommune =
    currentDirData?.communes?.[selectedCommune] ||
    (currentDirData?.communes && Object.values(currentDirData.communes).find((c) => c.name === selectedCommune));

  const cyclesList = currentCommune?.cycles ? Object.keys(currentCommune.cycles) : ['ابتدائي', 'متوسط', 'ثانوي'];

  const schoolsList =
    currentCommune?.cycles && selectedCycle && currentCommune.cycles[selectedCycle]
      ? [...currentCommune.cycles[selectedCycle]].sort((a, b) => a.name.localeCompare(b.name, 'ar'))
      : [];

  useEffect(() => {
    if (dirList.length === 0 || !initialSettings) return;

    let isMounted = true;
    const reconcile = async () => {
      let dirKey = '';
      if (initialSettings.directorate) {
        const matched = dirList.find(
          (d) =>
            d.id === initialSettings.directorate ||
            d.name === initialSettings.directorate ||
            d.name.includes(initialSettings.directorate) ||
            initialSettings.directorate.includes(d.name)
        );
        if (matched) dirKey = matched.id;
      }

      if (dirKey) {
        setSelectedDirectorate(dirKey);
        const dirData = await getWilayaDetail(dirKey);
        if (!isMounted) return;
        if (dirData) setCurrentDirData(dirData);

        let comKey = '';
        if (dirData?.communes && initialSettings.commune) {
          if (dirData.communes[initialSettings.commune]) {
            comKey = initialSettings.commune;
          } else {
            const foundCom = Object.entries(dirData.communes).find(
              ([, v]) => v.name === initialSettings.commune || v.name.includes(initialSettings.commune)
            );
            if (foundCom) comKey = foundCom[0];
          }
        }

        if (comKey) {
          setSelectedCommune(comKey);

          if (initialSettings.cycle) {
            setSelectedCycle(initialSettings.cycle);

            const comData = dirData?.communes[comKey];
            const cycleSchools = comData?.cycles?.[initialSettings.cycle] || [];
            const foundSchool = cycleSchools.find(
              (s) =>
                s.code === initialSettings.school ||
                s.name === initialSettings.school ||
                (initialSettings.schoolName && s.name === initialSettings.schoolName)
            );

            if (foundSchool) {
              setSelectedSchool(foundSchool.code);
              setIsCustomSchool(false);
            } else if (initialSettings.school || initialSettings.schoolName) {
              setSelectedSchool('__custom__');
              setCustomSchoolName(initialSettings.schoolName || initialSettings.school);
              setIsCustomSchool(true);
            }
          }
        }
      } else if (initialSettings.school || initialSettings.schoolName) {
        setSelectedSchool('__custom__');
        setCustomSchoolName(initialSettings.schoolName || initialSettings.school);
        setIsCustomSchool(true);
      }
    };

    void reconcile();
    return () => {
      isMounted = false;
    };
  }, [dirList, initialSettings]);

  const compressImageFile = async (file: File, maxWidth = 400, maxHeight = 400, quality = 0.85): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          let width = img.width;
          let height = img.height;
          if (width > height) {
            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(width, 1);
          canvas.height = Math.max(height, 1);
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(e.target?.result as string);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const isPng = file.type === 'image/png' || file.type === 'image/svg+xml';
          const format = isPng ? 'image/png' : 'image/jpeg';
          try {
            resolve(canvas.toDataURL(format, isPng ? undefined : quality));
          } catch {
            resolve(e.target?.result as string);
          }
        };
        img.onerror = () => resolve(e.target?.result as string);
        img.src = e.target?.result as string;
      };
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });
  };

  const uploadToStorageWithTimeout = async (
    storageRef: StorageReference,
    file: File,
    timeoutMs = 2500
  ): Promise<string | null> => {
    try {
      const uploadPromise = uploadBytes(storageRef, file).then(async () => getDownloadURL(storageRef));
      const timeoutPromise = new Promise<null>((resolve) => {
        setTimeout(() => resolve(null), timeoutMs);
      });
      return await Promise.race([uploadPromise, timeoutPromise]);
    } catch (err) {
      console.warn('Storage upload error or blocked by CORS/rules, using direct data-URL fallback:', err);
      return null;
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !auth.currentUser) return;

    try {
      setIsUploading(true);
      const dataUrl = await compressImageFile(file, 400, 400, 0.85);
      if (dataUrl) setUserPhotoUrl(dataUrl);

      let finalUrl = dataUrl;
      try {
        const storageRef = ref(storage, `profiles/${auth.currentUser.uid}/${Date.now()}_${file.name}`);
        const cloudUrl = await uploadToStorageWithTimeout(storageRef, file, 2500);
        if (cloudUrl) {
          finalUrl = cloudUrl;
          setUserPhotoUrl(cloudUrl);
        }
      } catch (err) {
        console.warn('Storage upload error, using data URL:', err);
      }

      try {
        await updateProfile(auth.currentUser, { photoURL: finalUrl });
      } catch (err) {
        console.warn('Failed to update auth profile photo:', err);
      }

      try {
        await setDoc(doc(db, 'users', auth.currentUser.uid), { photoURL: finalUrl }, { merge: true });
      } catch (err) {
        console.warn('Failed to update users doc photo:', err);
      }

      try {
        await setDoc(doc(db, 'settings', auth.currentUser.uid), { profilePhoto: finalUrl }, { merge: true });
      } catch (err) {
        console.warn('Failed to update settings doc photo:', err);
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      showToast('تعذر معالجة الصورة، يرجى اختيار ملف صورة صالح.', 'error');
    } finally {
      setIsUploading(false);
      if (avatarFileInputRef.current) avatarFileInputRef.current.value = '';
    }
  };

  const handleCustomLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !auth.currentUser) return;

    if (file.size > 5 * 1024 * 1024) {
      setLogoUploadError('حجم الصورة كبير جداً، يرجى اختيار ملف بحجم أقل من 5 ميغابايت.');
      showToast('حجم الصورة كبير جداً، يرجى اختيار ملف بحجم أقل من 5 ميغابايت.', 'error');
      return;
    }

    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      setLogoUploadError('صيغة الملف غير مدعومة. يرجى اختيار صورة بصيغة PNG أو JPG أو SVG أو WEBP.');
      showToast('صيغة الملف غير مدعومة. يرجى اختيار صورة بصيغة PNG أو JPG أو SVG أو WEBP.', 'error');
      return;
    }

    try {
      setIsUploadingLogo(true);
      setLogoUploadError(null);
      setLogoUploadSuccess(false);

      const dataUrl = await compressImageFile(file, 500, 500, 0.9);
      if (dataUrl) {
        setCustomLogoUrl(dataUrl);
        setSchoolLogo(dataUrl);
      }

      let finalUrl = dataUrl;
      try {
        const storageRef = ref(storage, `institution_logos/${auth.currentUser.uid}/${Date.now()}_${file.name}`);
        const cloudUrl = await uploadToStorageWithTimeout(storageRef, file, 2500);
        if (cloudUrl) {
          finalUrl = cloudUrl;
          setCustomLogoUrl(cloudUrl);
          setSchoolLogo(cloudUrl);
        }
      } catch (err) {
        console.warn('Storage upload error, using data URL:', err);
      }

      try {
        await setDoc(
          doc(db, 'settings', auth.currentUser.uid),
          {
            schoolLogo: finalUrl,
            institutionLogo: finalUrl,
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );
      } catch (dbErr) {
        console.warn('Error saving logo in Firestore:', dbErr);
      }

      setLogoUploadSuccess(true);
      showToast('تم رفع وتحديث شعار المؤسسة التعليمية بنجاح!', 'success');
      setTimeout(() => setLogoUploadSuccess(false), 4000);
    } catch (err: any) {
      console.error('Error uploading institution logo:', err);
      setLogoUploadError('فشل رفع الشعار: ' + (err.message || 'يرجى المحاولة مرة أخرى.'));
      showToast('فشل رفع الشعار، يرجى المحاولة مرة أخرى.', 'error');
    } finally {
      setIsUploadingLogo(false);
      if (logoFileInputRef.current) logoFileInputRef.current.value = '';
    }
  };

  const handleRemoveCustomLogo = async () => {
    try {
      setIsUploadingLogo(true);
      setLogoUploadError(null);
      setCustomLogoUrl('');
      setSchoolLogo('');

      if (auth.currentUser) {
        await setDoc(
          doc(db, 'settings', auth.currentUser.uid),
          {
            schoolLogo: null,
            institutionLogo: null,
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );
      }

      setLogoUploadSuccess(true);
      showToast('تمت استعادة الشعار الرسمي الافتراضي بنجاح.', 'success');
      setTimeout(() => setLogoUploadSuccess(false), 3000);
    } catch (err: any) {
      console.error('Error removing institution logo:', err);
      setLogoUploadError('فشل حذف الشعار.');
      showToast('فشل استعادة الشعار.', 'error');
    } finally {
      setIsUploadingLogo(false);
      if (logoFileInputRef.current) logoFileInputRef.current.value = '';
    }
  };

  const handleImportXLS = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const XLSX = await import('xlsx');
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws) as Record<string, any>[];

        const batch = writeBatch(db);
        data.forEach((item) => {
          let collectionName: 'chemicals' | 'teachers' | 'equipment' = 'chemicals';
          if (item['المادة'] || item['Subject']) collectionName = 'teachers';
          else if (item['النوع'] || item['Type'] || item['تعيين الجهاز'] || item['اسم الجهاز'] || item['رقم الجرد']) {
            collectionName = 'equipment';
          }

          const docRef = doc(getUserCollection(schoolId, collectionName));

          if (collectionName === 'chemicals') {
            const nameAr = String(item['الاسم بالعربية'] || item['الاسم'] || '').trim();
            const nameEn = String(item['الاسم بالإنجليزية'] || item['Name'] || '').trim();
            const itemName = nameAr || nameEn || 'مادة غير مسماة';
            const quantity = Number(item['الكمية'] || item['Quantity']);
            batch.set(docRef, {
              nameAr: nameAr || itemName,
              nameEn: nameEn || itemName,
              formula: item['الصيغة'] || item['Formula'] || '',
              casNumber: item['CAS'] || '',
              purity: item['النقاء'] || item['Purity'] || '',
              storageTemp: item['درجة التخزين'] || item['Storage'] || '',
              expiryDate: item['تاريخ الانتهاء'] || item['Expiry'] || '',
              quantity: Number.isNaN(quantity) ? 0 : quantity,
              unit: item['الوحدة'] || item['Unit'] || 'ml',
              hazardClass: String(item['الخطورة'] || item['Hazard'] || 'safe').toLowerCase() === 'danger' ? 'danger' : 'safe',
              shelf: item['الرف'] || item['الموقع'] || item['Location'] || '',
              createdAt: serverTimestamp(),
            });
          } else if (collectionName === 'teachers') {
            const name = item['الاسم'] || item['Name'] || 'أستاذ غير مسمى';
            const subject = item['المادة'] || item['Subject'] || 'مادة غير محددة';
            batch.set(docRef, {
              name: String(name).trim() || 'أستاذ غير مسمى',
              subject: String(subject).trim() || 'مادة غير محددة',
              email: item['البريد'] || item['Email'] || '',
              levels:
                item['الأطوار'] || item['Levels']
                  ? String(item['الأطوار'] || item['Levels'])
                      .split(';')
                      .map((s) => s.trim())
                  : [],
              createdAt: serverTimestamp(),
            });
          } else if (collectionName === 'equipment') {
            const type = String(item['النوع'] || item['Type'] || 'other').toLowerCase();
            const status = String(item['الحالة'] || item['Status'] || 'functional').toLowerCase();
            const name = item['اسم الجهاز'] || item['تعيين الجهاز'] || item['الاسم'] || item['Name'] || 'جهاز غير مسمى';
            const quantity = Number(item['الكمية'] || item['الكمية الإجمالية'] || item['Total'] || 0);

            batch.set(docRef, {
              name: String(name).trim() || 'جهاز غير مسمى',
              type: type === 'زجاجيات' || type === 'glassware' ? 'glassware' : type === 'أجهزة' || type === 'tech' ? 'tech' : 'other',
              serialNumber: item['رقم الجرد'] || item['الرقم التسلسلي'] || item['Serial'] || '',
              status: status === 'سليم' || status === 'جيدة' || status === 'functional' ? 'functional' : status === 'صيانة' || status === 'maintenance' ? 'maintenance' : 'broken',
              totalQuantity: Number.isNaN(quantity) ? 0 : quantity,
              availableQuantity: Number.isNaN(quantity) ? 0 : quantity,
              brokenQuantity: 0,
              supplier: item['المورد'] || item['الممون'] || '',
              location: item['الموقع'] || '',
              notes: item['ملاحظات'] || '',
              foundationalInventory: item['سنة الاقتناء'] || item['الجرد التأسيسي'] || '',
              decennialReview: item['المراجعة العشرية'] || '',
              createdAt: serverTimestamp(),
            });
          }
        });

        await batch.commit();
        showToast(`تم استيراد ${data.length} سجل بنجاح!`, 'success');
      } catch (error) {
        console.error('Error importing XLS:', error);
        showToast('حدث خطأ أثناء استيراد الملف. يرجى التأكد من صيغة الملف.', 'error');
      } finally {
        setIsImporting(false);
        if (xlsFileInputRef.current) xlsFileInputRef.current.value = '';
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleInstitutionSelect = async (suggestion: InstitutionSuggestion) => {
    if (suggestion.commune && suggestion.directorate) {
      setSchoolAddress(`${suggestion.name}، ${suggestion.commune}، ${suggestion.directorate}`);
    }

    if (currentDirData) {
      const dirMatches =
        !suggestion.directorate ||
        currentDirData.name.includes(suggestion.directorate) ||
        suggestion.directorate.includes(currentDirData.name);

      if (dirMatches) {
        for (const [comId, com] of Object.entries(currentDirData.communes)) {
          if (suggestion.commune && !com.name.includes(suggestion.commune) && !suggestion.commune.includes(com.name)) {
            continue;
          }
          for (const [cycle, schools] of Object.entries(com.cycles)) {
            for (const school of schools) {
              if (school.name.includes(suggestion.name) || suggestion.name.includes(school.name)) {
                setSelectedDirectorate(currentDirData.id);
                setSelectedCommune(comId);
                setSelectedCycle(cycle);
                setSelectedSchool(school.code);
                setIsCustomSchool(false);
                return;
              }
            }
          }
        }
      }
    }

    try {
      const bestMatch = await findBestMatchingSchool(suggestion);
      if (bestMatch) {
        const detail = await getWilayaDetail(bestMatch.dirId);
        if (detail) setCurrentDirData(detail);
        setSelectedDirectorate(bestMatch.dirId);
        setSelectedCommune(bestMatch.comId);
        setSelectedCycle(bestMatch.cycle);
        setSelectedSchool(bestMatch.schoolCode);
        setIsCustomSchool(false);
      }
    } catch (err) {
      console.error('Error finding school best match:', err);
    }
  };

  const resetToCycleTemplate = () => {
    const template = CYCLE_TEMPLATES[selectedCycle];
    if (template) {
      setLevels(template);
    }
  };

  useEffect(() => {
    const fetchSettings = async () => {
      if (!auth.currentUser) return;
      const docRef = doc(db, 'settings', auth.currentUser.uid);
      try {
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (!hasEditedJobTitleRef.current) {
            const resolvedJob = cleanGradeName(userProfile?.grade || data.jobTitle || schoolJobTitle || 'ملحق بالمخابر');
            setJobTitle(resolvedJob);
            if (typeof window !== 'undefined') {
              localStorage.setItem('algeria_lab_job_title', resolvedJob);
            }
          }
          setGrade(data.grade || '');
          setSpecialty(data.specialty || '');
          setSchoolAddress(data.address || '');
          setEmployeeId(data.employeeId || '1010101010101010');

          const loadedAcademicMode: 'auto' | 'manual' = data.academicYearMode === 'manual' ? 'manual' : 'auto';
          const resolvedLoadedAcademic = resolveActiveAcademicYear(data.academicYear || data.schoolYear, loadedAcademicMode);
          setAcademicYearMode(loadedAcademicMode);
          setAcademicYear(resolvedLoadedAcademic);

          const loadedFiscalMode: 'auto' | 'manual' = data.fiscalYearMode === 'manual' ? 'manual' : 'auto';
          const resolvedLoadedFiscal = resolveActiveFiscalYear(data.fiscalYear, loadedFiscalMode);
          setFiscalYearMode(loadedFiscalMode);
          setFiscalYear(resolvedLoadedFiscal);

          if (data.levels) setLevels(data.levels);
          if (data.timeSlots) setTimeSlots(data.timeSlots);
          const logoUrl = data.schoolLogo || data.institutionLogo || '';
          if (logoUrl) setCustomLogoUrl(logoUrl);
          if (data.profilePhoto) setUserPhotoUrl(data.profilePhoto);

          let loadedUsername = typeof data.username === 'string' ? data.username : '';
          let loadedPhone = typeof data.phone === 'string' ? data.phone : '';

          if (!loadedPhone || !loadedUsername) {
            try {
              const userSnap = await getDoc(doc(db, 'users', auth.currentUser.uid));
              if (userSnap.exists()) {
                const uData = userSnap.data();
                if (!loadedUsername && typeof uData.username === 'string') loadedUsername = uData.username;
                if (!loadedPhone && typeof uData.phone === 'string') loadedPhone = uData.phone;
              }
            } catch { /* ignore user profile lookup fallback error */ }
          }

          const normalizedLoadedPhone = formatNormalizedPhoneE164(loadedPhone) || loadedPhone;
          const normalizedLoadedUsername = validateUsername(loadedUsername).normalized;
          setUsername(normalizedLoadedUsername);
          setPhone(normalizedLoadedPhone);
          setInitialUsername(normalizedLoadedUsername);
          setInitialPhone(normalizedLoadedPhone);

          if (auth.currentUser.email && (normalizedLoadedUsername || normalizedLoadedPhone)) {
            syncUserLoginAliases({
              uid: auth.currentUser.uid,
              email: auth.currentUser.email,
              newUsername: normalizedLoadedUsername,
              newPhone: normalizedLoadedPhone,
            }).catch(() => {});
          }

          setInitialSettings({
            directorate: data.directorate || data.directorateName || '',
            commune: data.commune || data.communeName || '',
            cycle: data.cycle || '',
            school: data.school || data.schoolName || '',
            schoolName: data.schoolName || '',
            academicYear: data.academicYear || data.schoolYear || getCurrentAcademicYear(),
          });
        } else {
          try {
            const userSnap = await getDoc(doc(db, 'users', auth.currentUser.uid));
            if (userSnap.exists()) {
              const uData = userSnap.data();
              const normalizedLoadedPhone = formatNormalizedPhoneE164(uData.phone || '') || '';
              const normalizedLoadedUsername = validateUsername(uData.username || '').normalized;
              setUsername(normalizedLoadedUsername);
              setPhone(normalizedLoadedPhone);
              setInitialUsername(normalizedLoadedUsername);
              setInitialPhone(normalizedLoadedPhone);
              if (auth.currentUser.email && (normalizedLoadedUsername || normalizedLoadedPhone)) {
                syncUserLoginAliases({
                  uid: auth.currentUser.uid,
                  email: auth.currentUser.email,
                  newUsername: normalizedLoadedUsername,
                  newPhone: normalizedLoadedPhone,
                }).catch(() => {});
              }
            }
          } catch { /* ignore user profile lookup fallback error */ }
        }
      } catch (error) {
        console.warn('Settings: failed to load initial settings', error);
      }
    };
    void fetchSettings();
  }, []);

  const checkIdentifierFieldAvailability = async (field: 'username' | 'phone') => {
    if (field === 'username') setUsernameError(null);
    if (field === 'phone') setPhoneError(null);
    setIsCheckingIdentifiers(true);
    try {
      const result = await checkIdentifierAvailability({
        uid: auth.currentUser?.uid,
        username: field === 'username' ? username : undefined,
        phone: field === 'phone' ? phone : undefined,
      });
      if (field === 'username' && result.usernameError) setUsernameError(result.usernameError);
      if (field === 'phone' && result.phoneError) setPhoneError(result.phoneError);
    } finally {
      setIsCheckingIdentifiers(false);
    }
  };

  const checkConnection = async () => {
    setIsCheckingConnection(true);
    setConnectionStatus('idle');
    try {
      await getDocFromServer(doc(db, '_connection_test_', 'ping'));
      setConnectionStatus('success');
      setTimeout(() => setConnectionStatus('idle'), 5000);
    } catch (error) {
      console.error('Connection test failed:', error);
      setConnectionStatus('error');
    } finally {
      setIsCheckingConnection(false);
    }
  };

  const fixPermissions = async () => {
    if (!auth.currentUser) return;
    setIsFixingPermissions(true);
    setFixResults([]);
    const results: PermissionFixResult[] = [];

    try {
      await getDocFromServer(doc(db, '_connection_test_', 'ping'));
      results.push({ name: 'الاتصال العام (Root)', success: true });
    } catch (err: any) {
      results.push({ name: 'الاتصال العام (Root)', success: false, error: err.message });
    }

    const writeTests = [
      {
        name: 'ملف المستخدم (User Profile)',
        path: `users/${auth.currentUser.uid}`,
        data: { _permission_test: true, lastTested: serverTimestamp(), clientTime: new Date().toISOString() },
      },
      {
        name: 'مجموعة المواد (Chemicals)',
        path: `schools/${schoolId}/chemicals/permission_test`,
        data: { name: 'Test Chemical', quantity: 1, unit: 'g' },
      },
      {
        name: 'مجموعة الإعدادات (Settings)',
        path: `schools/${schoolId}/settings/permission_test`,
        data: { school: 'Test School', directorate: 'Test Directorate' },
      },
    ];

    for (const test of writeTests) {
      try {
        await setDoc(doc(db, test.path), test.data, { merge: true });
        results.push({ name: test.name, success: true });
        if (test.path.endsWith('/permission_test')) {
          try {
            await deleteDoc(doc(db, test.path));
          } catch { /* ignore cleanup error on diagnostic doc */ }
        }
      } catch (err: any) {
        console.error(`Permission test failed for ${test.name}:`, err);
        results.push({ name: test.name, success: false, error: err.message });
      }
    }
    setFixResults(results);
    setIsFixingPermissions(false);
  };

  const handleSave = async () => {
    setUsernameError(null);
    setPhoneError(null);
    setIsSaving(true);

    const identifierCheck = await checkIdentifierAvailability({
      uid: auth.currentUser?.uid,
      username,
      phone,
    });

    if (!identifierCheck.ok) {
      if (identifierCheck.usernameError) setUsernameError(identifierCheck.usernameError);
      if (identifierCheck.phoneError) setPhoneError(identifierCheck.phoneError);
      showToast(identifierCheck.usernameError || identifierCheck.phoneError || 'يرجى التحقق من اسم المستخدم ورقم الهاتف.', 'error');
      setIsSaving(false);
      return;
    }

    const cleanUsername = identifierCheck.normalizedUsername;
    const cleanPhone = identifierCheck.normalizedPhone;
    setUsername(cleanUsername);
    setPhone(cleanPhone);

    const autoAcademic = getCurrentAcademicYear();
    const autoFiscal = getCurrentFiscalYear();
    const cleanAcademicYear = academicYearMode === 'auto' ? autoAcademic : academicYear.trim() || autoAcademic;
    const cleanFiscalYear = fiscalYearMode === 'auto' ? autoFiscal : fiscalYear.trim() || autoFiscal;
    const dirName = currentDirData?.name || selectedDirectorate || 'مديرية التربية';
    const comName = currentCommune?.name || selectedCommune || '';
    const matchedSchoolObj = schoolsList.find((s) => s.code === selectedSchool);
    const resolvedSchoolName = isCustomSchool
      ? customSchoolName || 'ثانوية عامة'
      : matchedSchoolObj?.name || (selectedSchool === '__custom__' ? customSchoolName || 'ثانوية عامة' : selectedSchool || 'ثانوية عامة');

    try {
      if (auth.currentUser) {
        try {
          await syncUserLoginAliases({
            uid: auth.currentUser.uid,
            email: auth.currentUser.email || email,
            newUsername: cleanUsername,
            newPhone: cleanPhone,
            previousUsername: initialUsername,
            previousPhone: initialPhone,
          });
          setInitialUsername(cleanUsername);
          setInitialPhone(cleanPhone);
        } catch (aliasErr: any) {
          if (aliasErr?.code === 'auth/username-already-in-use' || aliasErr?.code === 'auth/invalid-username') {
            setUsernameError(aliasErr.message);
          } else if (aliasErr?.code === 'auth/phone-already-in-use' || aliasErr?.code === 'auth/invalid-phone-number') {
            setPhoneError(aliasErr.message);
          }
          showToast(aliasErr?.message || 'اسم المستخدم أو رقم الهاتف مستخدم بالفعل من طرف حساب آخر.', 'error');
          setIsSaving(false);
          return;
        }
      }

      setAcademicYear(cleanAcademicYear);
      setFiscalYear(cleanFiscalYear);
      setContextAcademicYear(cleanAcademicYear, academicYearMode);
      setContextFiscalYear(cleanFiscalYear, fiscalYearMode);
      const resolvedPrintRank = resolveProfileLabRank([jobTitle, schoolJobTitle], printSettings.signatures.labManagerTitle);

      if (typeof window !== 'undefined') {
        localStorage.setItem('algeria_lab_academic_year', cleanAcademicYear);
        localStorage.setItem('algeria_lab_academic_year_mode', academicYearMode);
        localStorage.setItem('algeria_lab_fiscal_year', cleanFiscalYear);
        localStorage.setItem('algeria_lab_fiscal_year_mode', fiscalYearMode);
        localStorage.setItem('algeria_lab_school_name', resolvedSchoolName);
        localStorage.setItem('algeria_lab_directorate', dirName);
        if (comName) localStorage.setItem('algeria_lab_commune', comName);

        localStorage.setItem('algeria_lab_job_title', jobTitle);
        localStorage.setItem('algeria_lab_statutory_grade', jobTitle);
        localStorage.setItem('algeria_lab_grade_name', jobTitle);
        if (selectedCycle) {
          localStorage.setItem('algeria_lab_education_level', selectedCycle);
        }

        try {
          const storedPrint = localStorage.getItem('algeria_lab_print_settings');
          if (storedPrint) {
            const parsed = JSON.parse(storedPrint);
            if (!parsed.institution) parsed.institution = {};
            parsed.institution.academicYear = cleanAcademicYear;
            parsed.institution.fiscalYear = cleanFiscalYear;
            parsed.institution.school = resolvedSchoolName;
            parsed.institution.directorate = dirName;
            if (comName) parsed.institution.commune = comName;
            if (!parsed.signatures) parsed.signatures = {};
            parsed.signatures.labManagerTitle = resolvedPrintRank;
            localStorage.setItem('algeria_lab_print_settings', JSON.stringify(parsed));
          }
        } catch { /* ignore malformed print settings JSON */ }

        if (userProfile) {
          const officialGrade = findGradeByCodeOrName(jobTitle);
          setUserProfile({
            ...userProfile,
            name: displayName || userProfile.name,
            username: cleanUsername || undefined,
            phone: cleanPhone || userProfile.phone,
            grade: jobTitle,
            gradeCode: officialGrade?.code || userProfile.gradeCode,
            corps: officialGrade?.corps || userProfile.corps,
            categoryGroup: officialGrade?.categoryGroup || userProfile.categoryGroup,
          });
        }

        updatePrintSettings({
          institution: {
            ...printSettings.institution,
            academicYear: cleanAcademicYear,
            fiscalYear: cleanFiscalYear,
            school: resolvedSchoolName,
            directorate: dirName,
            ...(comName ? { commune: comName } : {}),
          },
          signatures: {
            ...printSettings.signatures,
            labManagerTitle: resolvedPrintRank,
          },
        });

        window.dispatchEvent(new CustomEvent('academic_year_changed', { detail: cleanAcademicYear }));
        window.dispatchEvent(new CustomEvent('fiscal_year_changed', { detail: cleanFiscalYear }));
        window.dispatchEvent(new Event('school_changed'));
        window.dispatchEvent(new Event('role_changed'));
        window.dispatchEvent(new Event('storage'));
      }

      if (auth.currentUser) {
        try {
          await updateProfile(auth.currentUser, { displayName });
        } catch (e) {
          console.warn('Profile name update skipped:', e);
        }

        await setDoc(
          doc(db, 'settings', auth.currentUser.uid),
          {
            username: cleanUsername,
            normalizedUsername: cleanUsername,
            phone: cleanPhone,
            normalizedPhone: cleanPhone,
            jobTitle,
            grade,
            specialty,
            academicYear: cleanAcademicYear,
            academicYearMode,
            schoolYear: cleanAcademicYear,
            fiscalYear: cleanFiscalYear,
            fiscalYearMode,
            directorate: selectedDirectorate,
            directorateName: dirName,
            commune: selectedCommune,
            communeName: comName,
            cycle: selectedCycle,
            school: selectedSchool,
            schoolName: resolvedSchoolName,
            address: schoolAddress,
            employeeId,
            levels,
            timeSlots,
            schoolLogo: customLogoUrl || null,
            institutionLogo: customLogoUrl || null,
            'printSettings.institution.academicYear': cleanAcademicYear,
            'printSettings.institution.fiscalYear': cleanFiscalYear,
            'printSettings.signatures.labManagerTitle': resolvedPrintRank,
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );

        try {
          const officialGrade = findGradeByCodeOrName(jobTitle);
          const resolvedRole = officialGrade ? getWorkspaceRoleForGrade(officialGrade) : 'director';
          await setDoc(
            doc(db, 'users', auth.currentUser.uid),
            {
              displayName,
              username: cleanUsername,
              normalizedUsername: cleanUsername,
              phone: cleanPhone,
              normalizedPhone: cleanPhone,
              grade: jobTitle,
              gradeCode: officialGrade?.code || null,
              corps: officialGrade?.corps || null,
              statutoryCategory: officialGrade?.categoryGroup || null,
              institution: resolvedSchoolName,
              directorate: dirName,
              commune: comName,
              educationLevel: selectedCycle,
              role: resolvedRole,
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
          await syncUserRoleFromAuth(auth.currentUser.uid, auth.currentUser.email);
          await refreshSchoolData();
        } catch (uErr) {
          console.warn('Could not sync users doc in settings:', uErr);
        }

        if (schoolId && schoolId !== auth.currentUser.uid) {
          try {
            await setDoc(
              doc(db, 'settings', schoolId),
              {
                schoolId,
                schoolName: resolvedSchoolName,
                directorateName: dirName,
                commune: selectedCommune,
                communeName: comName,
                academicYear: cleanAcademicYear,
                academicYearMode,
                fiscalYear: cleanFiscalYear,
                fiscalYearMode,
                schoolLogo: customLogoUrl || null,
                updatedAt: new Date().toISOString(),
              },
              { merge: true }
            );
          } catch (sErr) {
            console.warn('Shared school doc update warning:', sErr);
          }
        }

        if (newPassword) {
          if (newPassword !== confirmPassword) {
            throw new Error('كلمات المرور غير متطابقة');
          }
          await updatePassword(auth.currentUser, newPassword);
          setNewPassword('');
          setConfirmPassword('');
        }
      }

      setShowSuccess(true);
      showToast('تم تثبيت كافة التغييرات وتطبيق السنة الدراسية بنجاح على كافة الوثائق والصفحات!', 'success');
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error: any) {
      if (error?.code === 'auth/requires-recent-login') {
        showToast('يجب عليك تسجيل الخروج ثم الدخول مرة أخرى لتغيير كلمة المرور لأسباب أمنية.', 'error');
      } else if (error?.message === 'كلمات المرور غير متطابقة' || String(error?.code || '').startsWith('auth/')) {
        showToast(error?.message || 'حدث خطأ أثناء تحديث بيانات المصادقة.', 'error');
      } else if (auth.currentUser) {
        handleFirestoreError(error, OperationType.WRITE, `settings/${auth.currentUser.uid}`);
      } else {
        showToast('حدث خطأ أثناء حفظ التغييرات.', 'error');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetPassword = async () => {
    if (!auth.currentUser?.email) return;
    setIsResettingPassword(true);
    try {
      await ensureFraudDefenseInitialized();
      await sendPasswordResetEmail(auth, auth.currentUser.email);
      showToast('تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.', 'success');
    } catch (error: any) {
      console.error('Error sending reset email:', error);
      const fraudMsg = getFraudDefenseAuthErrorMessage(
        error,
        typeof window !== 'undefined' ? window.location.hostname : undefined
      );
      showToast(fraudMsg || 'حدث خطأ أثناء إرسال البريد الإلكتروني.', 'error');
    } finally {
      setIsResettingPassword(false);
    }
  };

  const linkAccount = async (providerName: 'google' | 'facebook') => {
    if (!auth.currentUser) return;
    setLinkingError(null);
    try {
      const provider = providerName === 'google' ? new GoogleAuthProvider() : new FacebookAuthProvider();
      await linkWithPopup(auth.currentUser, provider);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
        setLinkingError('تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية.');
      } else if (error.code === 'auth/credential-already-in-use') {
        setLinkingError('هذا الحساب مرتبط بالفعل بمستخدم آخر.');
      } else if (error.code === 'auth/operation-not-allowed') {
        setLinkingError(
          <span>
            تسجيل الدخول عبر فيسبوك غير مفعل. يرجى تفعيله من{' '}
            <a
              href={`https://console.firebase.google.com/project/${auth.app.options.projectId}/authentication/providers`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              Firebase Console
            </a>
            .
          </span>
        );
      } else {
        console.error(`Error linking ${providerName}:`, error);
        setLinkingError('حدث خطأ أثناء ربط الحساب. يرجى المحاولة مرة أخرى.');
      }
    }
  };

  const unlinkAccount = async (providerId: string) => {
    if (!auth.currentUser) return;
    if (auth.currentUser.providerData.length <= 1) {
      showToast('يجب أن يظل هناك وسيلة واحدة على الأقل لتسجيل الدخول.', 'error');
      return;
    }
    try {
      await unlink(auth.currentUser, providerId);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Error unlinking account:', error);
      showToast('حدث خطأ أثناء إلغاء ربط الحساب.', 'error');
    }
  };

  const handleLogout = async () => {
    logoutRole();
    clearUserScopedStorage();
    queryClient.clear();
    try {
      await signOutWithSessionCleanup(auth);
    } catch (error) {
      console.error('Error signing out:', error);
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('role_changed'));
    }
    navigate(ROUTES.LOGIN);
  };

  const handleUpdatePassword = async () => {
    if (!newPassword) {
      setPasswordChangeError('يرجى إدخال كلمة المرور الجديدة');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordChangeError('كلمات المرور غير متطابقة');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordChangeError('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
      return;
    }

    setIsUpdatingPassword(true);
    setPasswordChangeSuccess(false);
    setPasswordChangeError(null);

    try {
      if (auth.currentUser) {
        await updatePassword(auth.currentUser, newPassword);
        setPasswordChangeSuccess(true);
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => setPasswordChangeSuccess(false), 5000);
      }
    } catch (error: any) {
      console.error('Error updating password:', error);
      let msg = 'فشل تحديث كلمة المرور';
      if (error.code === 'auth/requires-recent-login') {
        msg = 'يرجى تسجيل الخروج ثم الدخول مرة أخرى لتغيير كلمة المرور (لدواعي أمنية)';
      }
      setPasswordChangeError(msg);
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const addGroup = (levelId: string) => {
    setLevels((prev) =>
      prev.map((l) => {
        if (l.id === levelId) {
          let newName = `فوج جديد ${l.groups.length + 1}`;
          if (l.name.includes('متوسط')) {
            const year = l.name.match(/\d/)?.[0] || '';
            newName = `${year} متوسط ${l.groups.length + 1}`;
          } else if (l.name.includes('ثانوي')) {
            const year = l.name.match(/\d/)?.[0] || '';
            newName = `${year} ثانوي ${l.groups.length + 1}`;
          }
          return { ...l, groups: [...l.groups, newName] };
        }
        return l;
      })
    );
  };

  const removeGroup = (levelId: string, groupIndex: number) => {
    setLevels((prev) =>
      prev.map((l) => {
        if (l.id === levelId) {
          const newGroups = [...l.groups];
          newGroups.splice(groupIndex, 1);
          return { ...l, groups: newGroups };
        }
        return l;
      })
    );
  };

  const tabs = [
    { id: 'profile', name: 'الملف الشخصي', icon: User },
    { id: 'institution', name: 'المؤسسة والتعليم', icon: School },
    { id: 'printing', name: 'إعدادات الطباعة والوثائق', icon: Printer },
    { id: 'ai', name: 'الذكاء الاصطناعي والمفتاح', icon: Sparkles },
    { id: 'database', name: 'إدارة البيانات', icon: Database },
    { id: 'system', name: 'النظام والأمان', icon: Shield },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 pb-24" dir="rtl">
      <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-4xl font-black text-primary tracking-tight mb-2">الإعدادات المركزية</h2>
          <p className="text-secondary text-lg opacity-80">تحكم كامل في بيئة العمل، الهوية المهنية، والتنظيم التربوي للمؤسسة.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <PageActionsSlot
            appearance="soft-2xl"
            buttonClassName="px-5 py-3 rounded-2xl font-bold text-sm"
            className="gap-3"
          />
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-all border border-red-100"
          >
            <LogOut size={18} />
            تسجيل الخروج
          </button>
        </div>
      </header>

      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] bg-primary text-white px-8 py-4 rounded-2xl flex items-center gap-3 shadow-2xl border border-white/10"
          >
            <CheckCircle2 size={24} className="text-primary-fixed" />
            <span className="font-bold text-lg">تم تحديث كافة الإعدادات بنجاح</span>
          </motion.div>
        )}

        {toastNotification && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={cn(
              'fixed top-8 left-1/2 -translate-x-1/2 z-[100] px-8 py-4 rounded-2xl flex items-center gap-3 shadow-2xl border text-white font-bold text-base',
              toastNotification.type === 'error' ? 'bg-red-600 border-red-400' : 'bg-primary border-white/10'
            )}
          >
            {toastNotification.type === 'error' ? (
              <AlertCircle size={22} className="text-white" />
            ) : (
              <CheckCircle2 size={22} className="text-primary-fixed" />
            )}
            <span>{toastNotification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shared hidden Excel import input triggered by DatabaseTab & SystemTab */}
      <input type="file" ref={xlsFileInputRef} onChange={handleImportXLS} className="hidden" accept=".xls,.xlsx" />

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Navigation */}
        <aside className="lg:w-72 flex-shrink-0">
          <nav className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-4 lg:pb-0 no-scrollbar">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-3 px-6 py-4 rounded-2xl font-bold transition-all whitespace-nowrap text-right w-full',
                  activeTab === tab.id
                    ? 'bg-primary text-white shadow-lg shadow-primary/20 translate-x-1'
                    : 'text-secondary hover:bg-secondary-container/30 hover:text-primary'
                )}
              >
                <tab.icon size={20} />
                {tab.name}
              </button>
            ))}
          </nav>

          <div className="mt-12 space-y-6 hidden lg:block">
            <div className="asymmetric-card bg-surface-container p-8 flex flex-col items-center text-center shadow-[0_12px_32px_rgba(65,84,55,0.08)]">
              <div className="relative mb-4">
                <div className="w-32 h-32 rounded-full overflow-hidden ring-4 ring-white shadow-lg relative">
                  <img
                    className={cn('w-full h-full object-cover antialiased bg-primary/10', isUploading && 'opacity-50')}
                    alt="Profile headshot of lab technician"
                    src={(
                      userPhotoUrl ||
                      auth.currentUser?.photoURL ||
                      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><rect width='128' height='128' fill='%232b3d22'/><circle cx='64' cy='48' r='22' fill='%23d3e9c3'/><path d='M24 114c0-22 18-36 40-36s40 14 40 36' fill='%23d3e9c3'/></svg>"
                    ).replace(/=s\d+(-c)?/g, '=s400-c')}
                    style={{ imageRendering: 'auto' }}
                    referrerPolicy="no-referrer"
                  />
                  {isUploading && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Loader2 className="animate-spin text-primary" size={24} />
                    </div>
                  )}
                </div>
                <button
                  onClick={() => avatarFileInputRef.current?.click()}
                  disabled={isUploading}
                  className="absolute bottom-1 right-1 bg-primary text-on-primary p-2 rounded-full shadow-md scale-95 active:scale-90 transition-transform disabled:opacity-50"
                >
                  <Pencil size={14} />
                </button>
                <input
                  type="file"
                  ref={avatarFileInputRef}
                  onChange={handleImageUpload}
                  className="hidden"
                  accept="image/*"
                />
              </div>
              <h3 className="text-xl font-bold text-primary">{displayName || 'أحمد بن محمد'}</h3>
              <p className="text-sm text-tertiary font-semibold px-3 py-1 bg-tertiary/10 rounded-full mt-2">
                {jobTitle || resolveActiveLabRank()}
              </p>

              <div className="mt-6 flex flex-col gap-2 w-full">
                <div className="flex justify-between items-center text-xs text-on-surface-variant bg-surface/50 p-3 rounded-lg group">
                  <span>الرمز الوظيفي للموظف:</span>
                  <div className="flex items-center gap-2">
                    {isEditingEmployeeId ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          value={employeeId}
                          onChange={(e) => setEmployeeId(e.target.value)}
                          className="w-40 bg-surface border border-primary/20 rounded px-1 py-0.5 text-[10px] focus:outline-none focus:ring-1 focus:ring-primary"
                          autoFocus
                          onBlur={() => setIsEditingEmployeeId(false)}
                          onKeyDown={(e) => e.key === 'Enter' && setIsEditingEmployeeId(false)}
                        />
                        <button
                          onClick={() => setIsEditingEmployeeId(false)}
                          className="text-primary hover:text-primary/80"
                        >
                          <CheckCircle2 size={12} />
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className="font-bold">{employeeId}</span>
                        <button
                          onClick={() => setIsEditingEmployeeId(true)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-primary hover:text-primary/80"
                        >
                          <Pencil size={12} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex justify-between items-center text-xs text-on-surface-variant bg-surface/50 p-3 rounded-lg">
                  <span>تاريخ الانضمام:</span>
                  <span className="font-bold">
                    {auth.currentUser?.metadata.creationTime
                      ? new Date(auth.currentUser.metadata.creationTime).toLocaleDateString('en-GB').split('/').reverse().join('/')
                      : '2023/10/12'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-grow">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-surface rounded-[40px] p-8 lg:p-12 shadow-xl shadow-primary/5 border border-outline-variant/10 min-h-[600px]"
          >
            {activeTab === 'profile' && (
              <ProfileTab
                displayName={displayName}
                setDisplayName={setDisplayName}
                email={email}
                username={username}
                setUsername={setUsername}
                usernameError={usernameError}
                setUsernameError={setUsernameError}
                phone={phone}
                setPhone={setPhone}
                phoneError={phoneError}
                setPhoneError={setPhoneError}
                isCheckingIdentifiers={isCheckingIdentifiers}
                onCheckIdentifier={checkIdentifierFieldAvailability}
                jobTitle={jobTitle}
                onJobTitleChange={(next) => {
                  hasEditedJobTitleRef.current = true;
                  setJobTitle(next);
                }}
                grade={grade}
                setGrade={setGrade}
                specialty={specialty}
                setSpecialty={setSpecialty}
                onLinkAccount={linkAccount}
                linkingError={linkingError}
              />
            )}

            {activeTab === 'institution' && (
              <InstitutionTab
                customLogoUrl={customLogoUrl}
                isUploadingLogo={isUploadingLogo}
                logoUploadError={logoUploadError}
                logoUploadSuccess={logoUploadSuccess}
                showLogoHeaderPreview={showLogoHeaderPreview}
                setShowLogoHeaderPreview={setShowLogoHeaderPreview}
                logoFileInputRef={logoFileInputRef}
                onCustomLogoUpload={handleCustomLogoUpload}
                onRemoveCustomLogo={handleRemoveCustomLogo}
                isLoadingSchools={isLoadingSchools}
                dirList={dirList}
                currentDirData={currentDirData}
                communesList={communesList}
                cyclesList={cyclesList}
                schoolsList={schoolsList}
                selectedDirectorate={selectedDirectorate}
                onDirectorateChange={(val) => {
                  setSelectedDirectorate(val);
                  setSelectedCommune('');
                  setSelectedCycle('');
                  setSelectedSchool('');
                  setIsCustomSchool(false);
                  setCustomSchoolName('');
                }}
                selectedCommune={selectedCommune}
                onCommuneChange={(val) => {
                  setSelectedCommune(val);
                  setSelectedCycle('');
                  setSelectedSchool('');
                  setIsCustomSchool(false);
                  setCustomSchoolName('');
                }}
                selectedCycle={selectedCycle}
                onCycleChange={(val) => {
                  setSelectedCycle(val);
                  setSelectedSchool('');
                  setIsCustomSchool(false);
                  setCustomSchoolName('');
                }}
                selectedSchool={selectedSchool}
                setSelectedSchool={setSelectedSchool}
                isCustomSchool={isCustomSchool}
                setIsCustomSchool={setIsCustomSchool}
                customSchoolName={customSchoolName}
                setCustomSchoolName={setCustomSchoolName}
                jobTitle={jobTitle}
                academicYear={academicYear}
                setAcademicYear={setAcademicYear}
                academicYearMode={academicYearMode}
                setAcademicYearMode={setAcademicYearMode}
                fiscalYear={fiscalYear}
                setFiscalYear={setFiscalYear}
                fiscalYearMode={fiscalYearMode}
                setFiscalYearMode={setFiscalYearMode}
                schoolAddress={schoolAddress}
                setSchoolAddress={setSchoolAddress}
                onInstitutionSelect={handleInstitutionSelect}
                levels={levels}
                setLevels={setLevels}
                onAddGroup={addGroup}
                onRemoveGroup={removeGroup}
                onResetToCycleTemplate={resetToCycleTemplate}
                timeSlots={timeSlots}
                setTimeSlots={setTimeSlots}
                newTimeSlot={newTimeSlot}
                setNewTimeSlot={setNewTimeSlot}
              />
            )}

            {activeTab === 'database' && (
              <DatabaseTab isImporting={isImporting} onTriggerXlsImport={() => xlsFileInputRef.current?.click()} />
            )}

            {activeTab === 'system' && (
              <SystemTab
                newPassword={newPassword}
                setNewPassword={setNewPassword}
                confirmPassword={confirmPassword}
                setConfirmPassword={setConfirmPassword}
                isResettingPassword={isResettingPassword}
                onResetPassword={handleResetPassword}
                isUpdatingPassword={isUpdatingPassword}
                passwordChangeSuccess={passwordChangeSuccess}
                passwordChangeError={passwordChangeError}
                onUpdatePassword={handleUpdatePassword}
                onLinkAccount={linkAccount}
                onUnlinkAccount={unlinkAccount}
                isImporting={isImporting}
                onTriggerXlsImport={() => xlsFileInputRef.current?.click()}
                isFixingPermissions={isFixingPermissions}
                fixResults={fixResults}
                onFixPermissions={fixPermissions}
                isCheckingConnection={isCheckingConnection}
                connectionStatus={connectionStatus}
                onCheckConnection={checkConnection}
              />
            )}

            {activeTab === 'printing' && <PrintSettingsTab profileRank={jobTitle} />}

            {activeTab === 'ai' && <UserAiKeySection onToast={showToast} />}
          </motion.div>

          <AnimatePresence>{/* Phone linking UI removed */}</AnimatePresence>
        </main>
      </div>

      {/* Floating Save Bar */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="w-full bg-primary text-white py-5 rounded-[28px] font-black shadow-[0_20px_50px_rgba(43,61,34,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-4 border border-white/10"
        >
          {isSaving ? (
            <>
              <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
              <span className="text-lg">جاري المزامنة...</span>
            </>
          ) : (
            <>
              <CheckCircle2 size={24} />
              <span className="text-lg">تثبيت كافة التغييرات</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
