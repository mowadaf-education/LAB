import { useState, useEffect, useRef } from 'react';
import { useSchool } from '../context/SchoolContext';
import { useUserRole } from '../context/UserRoleContext';
import { usePrintSettings } from '../context/PrintSettingsContext';
import {
  Settings,
  User,
  Shield,
  Database,
  CloudUpload,
  FileUp,
  History,
  Globe,
  LogOut,
  Check,
  CheckCircle2,
  Map as MapIcon,
  Users,
  School,
  MapPin,
  Plus,
  Trash2,
  Lock,
  Pencil,
  Loader2,
  Mail,
  Facebook,
  Chrome,
  AlertCircle,
  Clock,
  ShieldAlert,
  ShieldCheck,
  Printer,
  UploadCloud,
  Sparkles,
  Eye,
  Calendar,
  AtSign,
  Phone
} from 'lucide-react';
import ministryLogo from '/ministry-logo.png';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import PrintSettingsTab from '../components/settings/PrintSettingsTab';
import UserAiKeySection from '../components/settings/UserAiKeySection';
import { auth, db, storage, handleFirestoreError, OperationType, getUserCollection, ensureFraudDefenseInitialized } from '../firebase';
import { getFraudDefenseAuthErrorMessage } from '../utils/fraudDefense';
import { formatNormalizedPhoneE164, validatePhoneNumber, validateUsername } from '../utils/authIdentifier';
import { checkIdentifierAvailability, syncUserLoginAliases } from '../services/authIdentifierService';
import { 
  updateProfile, 
  signOut, 
  updatePassword, 
  linkWithPopup, 
  GoogleAuthProvider, 
  FacebookAuthProvider, 
  sendPasswordResetEmail, 
  unlink
} from 'firebase/auth';
import { doc, getDoc, setDoc, writeBatch, serverTimestamp, getDocFromServer, deleteDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { ROUTES } from '../config/routes';
import * as XLSX from 'xlsx';
import {
  cn,
  getCurrentAcademicYear,
  getCurrentFiscalYear,
  resolveActiveAcademicYear,
  resolveActiveFiscalYear,
  resolveActiveLabRank,
  resolveProfileLabRank,
} from '../lib/utils';
import LocationCard, { InstitutionSuggestion } from '../components/LocationCard';
import { OFFICIAL_GRADES, OFFICIAL_PERSONNEL_CATEGORIES, cleanGradeName, findGradeByCodeOrName, getWorkspaceRoleForGrade } from '../constants/grades';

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
  const { userProfile, setUserProfile, syncUserRoleFromAuth } = useUserRole();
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
    if (contextAcademicYear) {
      setAcademicYear(contextAcademicYear);
    }
    if (contextAcademicYearMode) {
      setAcademicYearMode(contextAcademicYearMode);
    }
  }, [contextAcademicYear, contextAcademicYearMode]);

  useEffect(() => {
    if (contextFiscalYear) {
      setFiscalYear(contextFiscalYear);
    }
    if (contextFiscalYearMode) {
      setFiscalYearMode(contextFiscalYearMode);
    }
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
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success', duration = 4000) => {
    setToastNotification({ message, type });
    setTimeout(() => setToastNotification(null), duration);
  };

  // Sync userPhotoUrl when auth state changes
  useEffect(() => {
    if (auth.currentUser?.photoURL) {
      setUserPhotoUrl(auth.currentUser.photoURL);
    }
  }, [auth.currentUser?.photoURL]);

  // Customized Institution Logo State
  const [customLogoUrl, setCustomLogoUrl] = useState<string>(schoolLogo || '');
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [logoUploadError, setLogoUploadError] = useState<string | null>(null);
  const [logoUploadSuccess, setLogoUploadSuccess] = useState(false);
  const [showLogoHeaderPreview, setShowLogoHeaderPreview] = useState(false);
  const logoFileInputRef = useRef<HTMLInputElement>(null);

  // Sync customLogoUrl when schoolLogo updates from context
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

  // Time Slots State
  const [timeSlots, setTimeSlots] = useState<string[]>([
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
    '15:00 - 17:00'
  ]);
  const [newTimeSlot, setNewTimeSlot] = useState('');

  // Institution State
  const [selectedDirectorate, setSelectedDirectorate] = useState('');
  const [selectedCommune, setSelectedCommune] = useState('');
  const [selectedCycle, setSelectedCycle] = useState('');
  const [selectedSchool, setSelectedSchool] = useState('');
  const [customSchoolName, setCustomSchoolName] = useState('');
  const [isCustomSchool, setIsCustomSchool] = useState(false);
  const [schoolAddress, setSchoolAddress] = useState('');
  
  // Data loaded from Algerian educational database
  const [schoolsDb, setSchoolsDb] = useState<any>(null);
  const [dirList, setDirList] = useState<{ id: string; name: string; wilayaNum: number }[]>([]);
  const [isLoadingSchools, setIsLoadingSchools] = useState(true);
  const [initialSettings, setInitialSettings] = useState<any>(null);

  useEffect(() => {
    let isMounted = true;
    import('../data/schools').then(({ SCHOOL_DB }) => {
      if (!isMounted) return;
      setSchoolsDb(SCHOOL_DB);

      // Build sorted directorates list by official Wilaya numbering (01 to 58)
      const list = Object.entries(SCHOOL_DB).map(([id, data]) => {
        const wilayaNum = parseInt(id.slice(0, 2), 10) || 99;
        return {
          id,
          name: data.name,
          wilayaNum
        };
      }).sort((a, b) => a.wilayaNum - b.wilayaNum || a.name.localeCompare(b.name, 'ar'));

      setDirList(list);
      setIsLoadingSchools(false);
    }).catch(err => {
      console.error('Failed to load schools database:', err);
      setIsLoadingSchools(false);
    });

    return () => { isMounted = false; };
  }, []);

  // Current directorate data derived reactively from schoolsDb
  const currentDirData = (schoolsDb && selectedDirectorate)
    ? (schoolsDb[selectedDirectorate] || Object.values(schoolsDb).find((d: any) => d.name === selectedDirectorate || d.name.includes(selectedDirectorate)))
    : null;

  // Communes list derived from current directorate
  const communesList = currentDirData?.communes
    ? Object.entries(currentDirData.communes).map(([id, com]: [string, any]) => ({
        id,
        name: com.name,
        cycles: com.cycles
      })).sort((a, b) => a.name.localeCompare(b.name, 'ar'))
    : [];

  // Current commune data
  const currentCommune = currentDirData?.communes?.[selectedCommune]
    || (currentDirData?.communes && Object.values(currentDirData.communes).find((c: any) => c.name === selectedCommune));

  // Cycles list derived from current commune
  const cyclesList = currentCommune?.cycles
    ? Object.keys(currentCommune.cycles)
    : ['ابتدائي', 'متوسط', 'ثانوي'];

  // Schools list derived from current commune and cycle
  const schoolsList: any[] = (currentCommune?.cycles && selectedCycle && currentCommune.cycles[selectedCycle])
    ? [...currentCommune.cycles[selectedCycle]].sort((a: any, b: any) => a.name.localeCompare(b.name, 'ar'))
    : [];

  // Reconcile initial Firestore settings with schoolsDb once loaded
  useEffect(() => {
    if (!schoolsDb || !initialSettings) return;

    // 1. Resolve directorate
    let dirKey = '';
    if (initialSettings.directorate) {
      if (schoolsDb[initialSettings.directorate]) {
        dirKey = initialSettings.directorate;
      } else {
        const found = Object.entries(schoolsDb).find(([_, v]: [string, any]) => 
          v.name === initialSettings.directorate || v.name.includes(initialSettings.directorate) || initialSettings.directorate.includes(v.name)
        );
        if (found) dirKey = found[0];
      }
    }

    if (dirKey) {
      setSelectedDirectorate(dirKey);
      const dirData = schoolsDb[dirKey];

      // 2. Resolve commune
      let comKey = '';
      if (dirData?.communes && initialSettings.commune) {
        if (dirData.communes[initialSettings.commune]) {
          comKey = initialSettings.commune;
        } else {
          const foundCom = Object.entries(dirData.communes).find(([_, v]: [string, any]) => 
            v.name === initialSettings.commune || v.name.includes(initialSettings.commune)
          );
          if (foundCom) comKey = foundCom[0];
        }
      }

      if (comKey) {
        setSelectedCommune(comKey);

        // 3. Resolve cycle
        if (initialSettings.cycle) {
          setSelectedCycle(initialSettings.cycle);

          // 4. Resolve school
          const comData = dirData.communes[comKey];
          const cycleSchools = comData?.cycles?.[initialSettings.cycle] || [];
          const foundSchool = cycleSchools.find((s: any) => 
            s.code === initialSettings.school || s.name === initialSettings.school || (initialSettings.schoolName && s.name === initialSettings.schoolName)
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
  }, [schoolsDb, initialSettings]);

  /**
   * Compresses an image file client-side to an ultra-fast, lightweight Data URL.
   * Preserves transparency for PNG/SVG and optimizes JPEG for other formats.
   */
  const compressImageFile = async (
    file: File, 
    maxWidth = 400, 
    maxHeight = 400, 
    quality = 0.85
  ): Promise<string> => {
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
          } catch (canvasErr) {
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

  /**
   * Attempts to upload to Firebase Storage with a strict 2.5s timeout.
   * If it times out or errors, returns null so the caller immediately falls back
   * to the optimized Data URL without hanging or keeping the UI stuck in "Loading".
   */
  const uploadToStorageWithTimeout = async (storageRef: any, file: File, timeoutMs = 2500): Promise<string | null> => {
    try {
      const uploadPromise = uploadBytes(storageRef, file).then(async () => {
        return await getDownloadURL(storageRef);
      });

      const timeoutPromise = new Promise<null>((resolve) => {
        setTimeout(() => resolve(null), timeoutMs);
      });

      const result = await Promise.race([uploadPromise, timeoutPromise]);
      return result;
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

      // 1. Instantly compress client-side to an ultra-optimized Data URL
      const dataUrl = await compressImageFile(file, 400, 400, 0.85);

      // 2. Set local React state immediately so user sees the new photo with zero delay!
      if (dataUrl) {
        setUserPhotoUrl(dataUrl);
      }

      // 3. Try Firebase Cloud Storage with strict 2.5s timeout (non-blocking fallback)
      let finalUrl = dataUrl;
      try {
        const storageRef = ref(storage, `profiles/${auth.currentUser.uid}/${Date.now()}_${file.name}`);
        const cloudUrl = await uploadToStorageWithTimeout(storageRef, file, 2500);
        if (cloudUrl) {
          finalUrl = cloudUrl;
          setUserPhotoUrl(cloudUrl);
        }
      } catch (e) {
        console.warn('Storage upload error, using data URL:', e);
      }

      // 4. Update Firebase Auth profile
      try {
        await updateProfile(auth.currentUser, {
          photoURL: finalUrl
        });
      } catch (err) {
        console.warn('Failed to update auth profile photo:', err);
      }

      // 5. Update Firestore users collection
      try {
        await setDoc(doc(db, 'users', auth.currentUser.uid), {
          photoURL: finalUrl
        }, { merge: true });
      } catch (err) {
        console.warn('Failed to update users doc photo:', err);
      }

      // 6. Update Firestore settings collection
      try {
        await setDoc(doc(db, 'settings', auth.currentUser.uid), {
          profilePhoto: finalUrl
        }, { merge: true });
      } catch (err) {
        console.warn('Failed to update settings doc photo:', err);
      }

    } catch (error) {
      console.error('Error uploading image:', error);
      showToast('تعذر معالجة الصورة، يرجى اختيار ملف صورة صالح.', 'error');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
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

      // 1. Instantly compress client-side preserving transparency
      const dataUrl = await compressImageFile(file, 500, 500, 0.9);

      // 2. Set local React & Context states immediately so user sees the logo change instantly!
      if (dataUrl) {
        setCustomLogoUrl(dataUrl);
        setSchoolLogo(dataUrl);
      }

      // 3. Try Firebase Cloud Storage with strict 2.5s timeout (non-blocking fallback)
      let finalUrl = dataUrl;
      try {
        const storageRef = ref(storage, `institution_logos/${auth.currentUser.uid}/${Date.now()}_${file.name}`);
        const cloudUrl = await uploadToStorageWithTimeout(storageRef, file, 2500);
        if (cloudUrl) {
          finalUrl = cloudUrl;
          setCustomLogoUrl(cloudUrl);
          setSchoolLogo(cloudUrl);
        }
      } catch (e) {
        console.warn('Storage upload error, using data URL:', e);
      }

      // 4. Save to Firestore
      try {
        await setDoc(doc(db, 'settings', auth.currentUser.uid), {
          schoolLogo: finalUrl,
          institutionLogo: finalUrl,
          updatedAt: new Date().toISOString()
        }, { merge: true });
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
        await setDoc(doc(db, 'settings', auth.currentUser.uid), {
          schoolLogo: null,
          institutionLogo: null,
          updatedAt: new Date().toISOString()
        }, { merge: true });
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
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws) as any[];

        const batch = writeBatch(db);
        data.forEach((item) => {
          // Determine collection based on headers or a specific field
          let collectionName: 'chemicals' | 'teachers' | 'equipment' = 'chemicals';
          if (item['المادة'] || item['Subject']) collectionName = 'teachers';
          else if (item['النوع'] || item['Type'] || item['تعيين الجهاز'] || item['اسم الجهاز'] || item['رقم الجرد']) collectionName = 'equipment';

          const docRef = doc(getUserCollection(schoolId, collectionName));
          
          if (collectionName === 'chemicals') {
            const nameAr = String(item['الاسم بالعربية'] || item['الاسم'] || '').trim();
            const nameEn = String(item['الاسم بالإنجليزية'] || item['Name'] || '').trim();
            const displayName = nameAr || nameEn || 'مادة غير مسماة';
            const quantity = Number(item['الكمية'] || item['Quantity']);
            batch.set(docRef, {
              nameAr: nameAr || displayName,
              nameEn: nameEn || displayName,
              formula: item['الصيغة'] || item['Formula'] || '',
              casNumber: item['CAS'] || '',
              purity: item['النقاء'] || item['Purity'] || '',
              storageTemp: item['درجة التخزين'] || item['Storage'] || '',
              expiryDate: item['تاريخ الانتهاء'] || item['Expiry'] || '',
              quantity: isNaN(quantity) ? 0 : quantity,
              unit: item['الوحدة'] || item['Unit'] || 'ml',
              hazardClass: String(item['الخطورة'] || item['Hazard'] || 'safe').toLowerCase() === 'danger' ? 'danger' : 'safe',
              shelf: item['الرف'] || item['الموقع'] || item['Location'] || '',
              createdAt: serverTimestamp()
            });
          } else if (collectionName === 'teachers') {
            const name = item['الاسم'] || item['Name'] || 'أستاذ غير مسمى';
            const subject = item['المادة'] || item['Subject'] || 'مادة غير محددة';
            batch.set(docRef, {
              name: String(name).trim() || 'أستاذ غير مسمى',
              subject: String(subject).trim() || 'مادة غير محددة',
              email: item['البريد'] || item['Email'] || '',
              levels: item['الأطوار'] || item['Levels'] ? String(item['الأطوار'] || item['Levels']).split(';').map(s => s.trim()) : [],
              createdAt: serverTimestamp()
            });
          } else if (collectionName === 'equipment') {
            const type = (item['النوع'] || item['Type'] || 'other').toLowerCase();
            const status = (item['الحالة'] || item['Status'] || 'functional').toLowerCase();
            const name = item['اسم الجهاز'] || item['تعيين الجهاز'] || item['الاسم'] || item['Name'] || 'جهاز غير مسمى';
            const quantity = Number(item['الكمية'] || item['الكمية الإجمالية'] || item['Total'] || 0);

            batch.set(docRef, {
              name: String(name).trim() || 'جهاز غير مسمى',
              type: type === 'زجاجيات' || type === 'glassware' ? 'glassware' : type === 'أجهزة' || type === 'tech' ? 'tech' : 'other',
              serialNumber: item['رقم الجرد'] || item['الرقم التسلسلي'] || item['Serial'] || '',
              status: status === 'سليم' || status === 'جيدة' || status === 'functional' ? 'functional' : status === 'صيانة' || status === 'maintenance' ? 'maintenance' : 'broken',
              totalQuantity: isNaN(quantity) ? 0 : quantity,
              availableQuantity: isNaN(quantity) ? 0 : quantity,
              brokenQuantity: 0,
              supplier: item['المورد'] || item['الممون'] || '',
              location: item['الموقع'] || '',
              notes: item['ملاحظات'] || '',
              foundationalInventory: item['سنة الاقتناء'] || item['الجرد التأسيسي'] || '',
              decennialReview: item['المراجعة العشرية'] || '',
              createdAt: serverTimestamp()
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
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleInstitutionSelect = async (suggestion: InstitutionSuggestion) => {
    // Update address if we have it
    if (suggestion.commune && suggestion.directorate) {
      setSchoolAddress(`${suggestion.name}، ${suggestion.commune}، ${suggestion.directorate}`);
    }

    // Direct local match in schoolsDb
    if (schoolsDb) {
      for (const [dirId, dir] of Object.entries(schoolsDb) as any[]) {
        if (suggestion.directorate && !dir.name.includes(suggestion.directorate) && !suggestion.directorate.includes(dir.name)) {
          continue;
        }
        for (const [comId, com] of Object.entries(dir.communes) as any[]) {
          if (suggestion.commune && !com.name.includes(suggestion.commune) && !suggestion.commune.includes(com.name)) {
            continue;
          }
          for (const [cycle, schools] of Object.entries(com.cycles) as any[]) {
            for (const school of schools) {
              if (school.name.includes(suggestion.name) || suggestion.name.includes(school.name)) {
                setSelectedDirectorate(dirId);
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

    // Fallback to server search if available
    try {
      const response = await fetch('/api/schools/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ suggestion })
      });
      if (response.ok) {
        const { bestMatch } = await response.json();
        if (bestMatch) {
          setSelectedDirectorate(bestMatch.dirId);
          setSelectedCommune(bestMatch.comId);
          setSelectedCycle(bestMatch.cycle);
          setSelectedSchool(bestMatch.schoolCode);
          setIsCustomSchool(false);
        }
      }
    } catch (err) {
      console.error('Error finding school best match:', err);
    }
  };

  // Educational Map State
  const [levels, setLevels] = useState([
    { 
      id: '1', 
      name: 'السنة الأولى ثانوي', 
      groups: [
        'أولى ثانوي جذع مشترك علوم وتكنولوجيا',
        'أولى ثانوي جذع مشترك آداب'
      ] 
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
        'ثانية ثانوي لغات أجنبية إيطالية'
      ] 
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
        'ثالثة ثانوي لغات أجنبية إيطالية'
      ] 
    },
  ]);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState(false);
  const [passwordChangeError, setPasswordChangeError] = useState<string | null>(null);

  // Account Linking State
  const [linkingError, setLinkingError] = useState<React.ReactNode | null>(null);

  const CYCLE_TEMPLATES: Record<string, any[]> = {
    'متوسط': [
      { id: 'm1', name: 'السنة الأولى متوسط', groups: ['أولى متوسط 1', 'أولى متوسط 2', 'أولى متوسط 3'] },
      { id: 'm2', name: 'السنة الثانية متوسط', groups: ['ثانية متوسط 1', 'ثانية متوسط 2', 'ثانية متوسط 3'] },
      { id: 'm3', name: 'السنة الثالثة متوسط', groups: ['ثالثة متوسط 1', 'ثالثة متوسط 2', 'ثالثة متوسط 3'] },
      { id: 'm4', name: 'السنة الرابعة متوسط', groups: ['رابعة متوسط 1', 'رابعة متوسط 2', 'رابعة متوسط 3'] },
    ],
    'ثانوي': [
      { 
        id: 's1', 
        name: 'السنة الأولى ثانوي', 
        groups: [
          'أولى ثانوي جذع مشترك علوم وتكنولوجيا',
          'أولى ثانوي جذع مشترك آداب'
        ] 
      },
      { 
        id: 's2', 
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
          'ثانية ثانوي لغات أجنبية إيطالية'
        ] 
      },
      { 
        id: 's3', 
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
          'ثالثة ثانوي لغات أجنبية إيطالية'
        ] 
      },
    ]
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
          if (logoUrl) {
            setCustomLogoUrl(logoUrl);
          }
          if (data.profilePhoto) {
            setUserPhotoUrl(data.profilePhoto);
          }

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
            } catch {}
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
            academicYear: data.academicYear || data.schoolYear || getCurrentAcademicYear()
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
          } catch {}
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `settings/${auth.currentUser.uid}`);
      }
    };
    fetchSettings();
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
      if (field === 'username' && result.usernameError) {
        setUsernameError(result.usernameError);
      }
      if (field === 'phone' && result.phoneError) {
        setPhoneError(result.phoneError);
      }
    } finally {
      setIsCheckingIdentifiers(false);
    }
  };

  const [isCheckingConnection, setIsCheckingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [isFixingPermissions, setIsFixingPermissions] = useState(false);
  const [fixResults, setFixResults] = useState<{name: string, success: boolean, error?: string}[]>([]);

  const checkConnection = async () => {
    setIsCheckingConnection(true);
    setConnectionStatus('idle');
    try {
      // Use getDocFromServer for a real network test
      await getDocFromServer(doc(db, '_connection_test_', 'ping'));
      setConnectionStatus('success');
      setTimeout(() => setConnectionStatus('idle'), 5000);
    } catch (error: any) {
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
    const tests = [
      { name: 'الاتصال العام (Root)', path: '_connection_test_/ping', data: { _permission_test: true, lastTested: serverTimestamp(), clientTime: new Date().toISOString() } },
      { name: 'ملف المستخدم (User Profile)', path: `users/${auth.currentUser.uid}`, data: { _permission_test: true, lastTested: serverTimestamp(), clientTime: new Date().toISOString() } },
      { name: 'مجموعة المواد (Chemicals)', path: `schools/${schoolId}/chemicals/permission_test`, data: { name: 'Test Chemical', quantity: 1, unit: 'g' } },
      { name: 'مجموعة الإعدادات (Settings)', path: `schools/${schoolId}/settings/permission_test`, data: { school: 'Test School', directorate: 'Test Directorate' } },
    ];

    const results = [];
    for (const test of tests) {
      try {
        await setDoc(doc(db, test.path), test.data, { merge: true });
        results.push({ name: test.name, success: true });
        // Clean up the dummy data right after
        if (test.path.endsWith('/permission_test')) {
            try { await deleteDoc(doc(db, test.path)); } catch (e) {}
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
      showToast(
        identifierCheck.usernameError || identifierCheck.phoneError || 'يرجى التحقق من اسم المستخدم ورقم الهاتف.',
        'error'
      );
      setIsSaving(false);
      return;
    }

    const cleanUsername = identifierCheck.normalizedUsername;
    const cleanPhone = identifierCheck.normalizedPhone;
    setUsername(cleanUsername);
    setPhone(cleanPhone);

    const autoAcademic = getCurrentAcademicYear();
    const autoFiscal = getCurrentFiscalYear();
    const cleanAcademicYear = academicYearMode === 'auto' ? autoAcademic : (academicYear.trim() || autoAcademic);
    const cleanFiscalYear = fiscalYearMode === 'auto' ? autoFiscal : (fiscalYear.trim() || autoFiscal);
    const dirName = currentDirData?.name || selectedDirectorate || 'مديرية التربية';
    const comName = currentCommune?.name || selectedCommune || '';
    const matchedSchoolObj = schoolsList.find((s: any) => s.code === selectedSchool);
    const resolvedSchoolName = isCustomSchool 
      ? (customSchoolName || 'ثانوية عامة') 
      : (matchedSchoolObj?.name || (selectedSchool === '__custom__' ? (customSchoolName || 'ثانوية عامة') : (selectedSchool || 'ثانوية عامة')));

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
      // 1. Instantly apply to Context and LocalStorage so all pages and documents update immediately
      setAcademicYear(cleanAcademicYear);
      setFiscalYear(cleanFiscalYear);
      setContextAcademicYear(cleanAcademicYear, academicYearMode);
      setContextFiscalYear(cleanFiscalYear, fiscalYearMode);
      const resolvedPrintRank = resolveProfileLabRank(
        [jobTitle, schoolJobTitle],
        printSettings.signatures.labManagerTitle
      );
      if (typeof window !== 'undefined') {
        localStorage.setItem('algeria_lab_academic_year', cleanAcademicYear);
        localStorage.setItem('algeria_lab_academic_year_mode', academicYearMode);
        localStorage.setItem('algeria_lab_fiscal_year', cleanFiscalYear);
        localStorage.setItem('algeria_lab_fiscal_year_mode', fiscalYearMode);
        localStorage.setItem('algeria_lab_school_name', resolvedSchoolName);
        localStorage.setItem('algeria_lab_directorate', dirName);
        if (comName) localStorage.setItem('algeria_lab_commune', comName);

        // Store selected rank & education level in localStorage BEFORE syncing print settings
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
        } catch (e) {}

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

        // Broadcast change to all listening components, pages, and tabs
        window.dispatchEvent(new CustomEvent('academic_year_changed', { detail: cleanAcademicYear }));
        window.dispatchEvent(new CustomEvent('fiscal_year_changed', { detail: cleanFiscalYear }));
        window.dispatchEvent(new Event('school_changed'));
        window.dispatchEvent(new Event('role_changed'));
        window.dispatchEvent(new Event('storage'));
      }

      // 2. Persist to Firestore & Auth if logged in
      if (auth.currentUser) {
        try {
          await updateProfile(auth.currentUser, { displayName });
        } catch (e) {
          console.warn('Profile name update skipped:', e);
        }

        await setDoc(doc(db, 'settings', auth.currentUser.uid), {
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
          updatedAt: new Date().toISOString()
        }, { merge: true });

        // Synchronize users/{uid} collection with official statutory grade & role
        try {
          const officialGrade = findGradeByCodeOrName(jobTitle);
          const resolvedRole = officialGrade ? getWorkspaceRoleForGrade(officialGrade) : 'director';
          await setDoc(doc(db, 'users', auth.currentUser.uid), {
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
            updatedAt: serverTimestamp()
          }, { merge: true });
          await syncUserRoleFromAuth(auth.currentUser.uid, auth.currentUser.email);
          await refreshSchoolData();
        } catch (uErr) {
          console.warn('Could not sync users doc in settings:', uErr);
        }

        // Also update shared school document if active
        if (schoolId && schoolId !== auth.currentUser.uid) {
          try {
            await setDoc(doc(db, 'settings', schoolId), {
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
              updatedAt: new Date().toISOString()
            }, { merge: true });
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
      } else {
        if (auth.currentUser) {
          handleFirestoreError(error, OperationType.WRITE, `settings/${auth.currentUser.uid}`);
        } else {
          showToast('حدث خطأ أثناء حفظ التغييرات.', 'error');
        }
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
      let provider;
      if (providerName === 'google') provider = new GoogleAuthProvider();
      else provider = new FacebookAuthProvider();
      
      await linkWithPopup(auth.currentUser, provider);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
        setLinkingError('تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية.');
      } else {
        console.error(`Error linking ${providerName}:`, error);
        if (error.code === 'auth/credential-already-in-use') {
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
          setLinkingError('حدث خطأ أثناء ربط الحساب. يرجى المحاولة مرة أخرى.');
        }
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
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error signing out:', error);
    }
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
    setLevels(levels.map(l => {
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
    }));
  };

  const removeGroup = (levelId: string, groupIndex: number) => {
    setLevels(levels.map(l => {
      if (l.id === levelId) {
        const newGroups = [...l.groups];
        newGroups.splice(groupIndex, 1);
        return { ...l, groups: newGroups };
      }
      return l;
    }));
  };

  const [activeTab, setActiveTab] = useState('profile');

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
        <div className="flex items-center gap-4">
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
              "fixed top-8 left-1/2 -translate-x-1/2 z-[100] px-8 py-4 rounded-2xl flex items-center gap-3 shadow-2xl border text-white font-bold text-base",
              toastNotification.type === 'error' ? "bg-red-600 border-red-400" : "bg-primary border-white/10"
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

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Navigation */}
        <aside className="lg:w-72 flex-shrink-0">
          <nav className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-4 lg:pb-0 no-scrollbar">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-3 px-6 py-4 rounded-2xl font-bold transition-all whitespace-nowrap text-right w-full",
                  activeTab === tab.id 
                    ? "bg-primary text-white shadow-lg shadow-primary/20 translate-x-1" 
                    : "text-secondary hover:bg-secondary-container/30 hover:text-primary"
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
                    className={cn("w-full h-full object-cover antialiased bg-primary/10", isUploading && "opacity-50")} 
                    alt="Profile headshot of lab technician" 
                    src={(userPhotoUrl || auth.currentUser?.photoURL || "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><rect width='128' height='128' fill='%232b3d22'/><circle cx='64' cy='48' r='22' fill='%23d3e9c3'/><path d='M24 114c0-22 18-36 40-36s40 14 40 36' fill='%23d3e9c3'/></svg>").replace(/=s\d+(-c)?/g, '=s400-c')} 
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
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="absolute bottom-1 right-1 bg-primary text-on-primary p-2 rounded-full shadow-md scale-95 active:scale-90 transition-transform disabled:opacity-50"
                >
                  <Pencil size={14} />
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  className="hidden" 
                  accept="image/*"
                />
              </div>
              <h3 className="text-xl font-bold text-primary">{displayName || 'أحمد بن محمد'}</h3>
              <p className="text-sm text-tertiary font-semibold px-3 py-1 bg-tertiary/10 rounded-full mt-2">{jobTitle || resolveActiveLabRank()}</p>
              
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
              <div className="space-y-12">
                <section>
                  <h3 className="text-2xl font-black text-primary mb-8 flex items-center gap-3">
                    <User className="text-secondary" />
                    المعلومات الأساسية
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-sm font-black text-secondary mr-2">الاسم الكامل</label>
                      <input 
                        className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all text-on-surface font-bold" 
                        type="text" 
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="أدخل اسمك الكامل"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-sm font-black text-secondary mr-2">البريد الإلكتروني</label>
                      <input 
                        className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 opacity-50 cursor-not-allowed text-on-surface font-bold" 
                        type="email" 
                        value={email}
                        disabled
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-sm font-black text-secondary mr-2 flex items-center gap-2" htmlFor="settings-username">
                        <AtSign size={15} className="text-primary" />
                        <span>اسم المستخدم</span>
                      </label>
                      <input 
                        id="settings-username"
                        className={cn(
                          "w-full bg-background border-2 rounded-[20px] px-6 py-4 focus:ring-0 transition-all text-on-surface font-bold dir-ltr text-right",
                          usernameError ? "border-red-500 focus:border-red-500" : "border-transparent focus:border-primary"
                        )}
                        type="text" 
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          if (usernameError) setUsernameError(null);
                        }}
                        onBlur={() => checkIdentifierFieldAvailability('username')}
                        placeholder="ahmed.lab"
                        disabled={isCheckingIdentifiers && !username}
                      />
                      {usernameError ? (
                        <p className="text-xs font-bold text-red-600 mr-2 flex items-center gap-1.5">
                          <AlertCircle size={13} />
                          <span>{usernameError}</span>
                        </p>
                      ) : (
                        <p className="text-[11px] text-on-surface/60 mr-2">
                          يقبل أحرف إنجليزية، أرقام، أو ( . _ - ) من 3 إلى 32 حرفاً ويمنع تكراره بين الحسابات.
                        </p>
                      )}
                    </div>
                    <div className="space-y-3">
                      <label className="text-sm font-black text-secondary mr-2 flex items-center gap-2" htmlFor="settings-phone">
                        <Phone size={15} className="text-primary" />
                        <span>رقم الهاتف</span>
                      </label>
                      <input 
                        id="settings-phone"
                        className={cn(
                          "w-full bg-background border-2 rounded-[20px] px-6 py-4 focus:ring-0 transition-all text-on-surface font-bold font-mono dir-ltr text-right",
                          phoneError ? "border-red-500 focus:border-red-500" : "border-transparent focus:border-primary"
                        )}
                        type="tel" 
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (phoneError) setPhoneError(null);
                        }}
                        onBlur={() => checkIdentifierFieldAvailability('phone')}
                        placeholder="0555 12 34 56 أو +213 555 12 34 56"
                      />
                      {phoneError ? (
                        <p className="text-xs font-bold text-red-600 mr-2 flex items-center gap-1.5">
                          <AlertCircle size={13} />
                          <span>{phoneError}</span>
                        </p>
                      ) : phone.trim() && validatePhoneNumber(phone).valid ? (
                        <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 mr-2 flex items-center gap-1.5">
                          <Check size={13} />
                          <span>الصيغة الموحدة للحفظ والدخول: <span className="font-mono dir-ltr inline-block">{formatNormalizedPhoneE164(phone)}</span></span>
                        </p>
                      ) : (
                        <p className="text-[11px] text-on-surface/60 mr-2">
                          يتم توحيد الصيغة تلقائياً (مثلاً 0555... و +213 555... متطابقتان) مع منع تكرار الرقم.
                        </p>
                      )}
                    </div>
                  </div>
                </section>

                <section className="pt-12 border-t border-outline-variant/20">
                  <h3 className="text-2xl font-black text-primary mb-8 flex items-center gap-3">
                    <Shield className="text-secondary" />
                    الصفة المهنية
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between mr-2">
                        <label className="text-sm font-black text-secondary">الرتبة / الصفة الوظيفية الرسمية</label>
                        <span className="text-[11px] font-bold text-primary px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/20">
                          المرسوم التنفيذي رقم 25-54
                        </span>
                      </div>
                      <select 
                        className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all text-on-surface font-bold appearance-none cursor-pointer"
                        value={cleanGradeName(jobTitle)}
                        onChange={(e) => {
                          hasEditedJobTitleRef.current = true;
                          setJobTitle(cleanGradeName(e.target.value));
                        }}
                      >
                        <option value="">اختر الرتبة / الصفة الوظيفية الرسمية...</option>
                        {OFFICIAL_PERSONNEL_CATEGORIES.map((cat) => {
                          const catGrades = OFFICIAL_GRADES.filter(g => g.categoryGroup === cat.title);
                          return (
                            <optgroup key={cat.id} label={`── ${cat.title} ──`}>
                              {catGrades.map((g) => {
                                const pureName = cleanGradeName(g.name);
                                return (
                                  <option key={g.code} value={pureName}>
                                    {pureName}
                                  </option>
                                );
                              })}
                            </optgroup>
                          );
                        })}
                      </select>
                      {jobTitle && (
                        <p className="text-xs font-bold text-primary flex items-center gap-1.5 mt-1 mr-2">
                          <Check size={13} className="text-emerald-500" />
                          <span>الصفة المعتمدة: <strong>{cleanGradeName(jobTitle)}</strong></span>
                        </p>
                      )}
                    </div>
                    <div className="space-y-3">
                      <label className="text-sm font-black text-secondary mr-2">الدرجة / السلم</label>
                      <select 
                        className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all text-on-surface font-bold appearance-none"
                        value={grade}
                        onChange={(e) => setGrade(e.target.value)}
                      >
                        <option value="">اختر الدرجة...</option>
                        {[...Array(13)].map((_, i) => (
                          <option key={i} value={i === 0 ? "متدرب" : i.toString()}>
                            {i === 0 ? "متدرب / جديد" : `الدرجة ${i}`}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-3">
                      <label className="text-sm font-black text-secondary mr-2">التخصص الأكاديمي</label>
                      <textarea 
                        className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all text-on-surface font-bold min-h-[60px] resize-none" 
                        value={specialty}
                        onChange={(e) => setSpecialty(e.target.value)}
                        placeholder="مثال: فيزياء، كيمياء، علوم طبيعية"
                      />
                    </div>
                  </div>
                </section>

                <section className="pt-12 border-t border-outline-variant/20">
                  <h3 className="text-2xl font-black text-primary mb-8 flex items-center gap-3">
                    <Users className="text-secondary" />
                    ربط الحسابات الاجتماعية
                  </h3>
                  <div className="flex flex-wrap gap-4">
                    <button 
                      onClick={() => linkAccount('google')}
                      disabled={auth.currentUser?.providerData.some(p => p.providerId === 'google.com')}
                      className={cn(
                        "flex items-center gap-3 px-6 py-3 rounded-2xl font-bold transition-all border-2",
                        auth.currentUser?.providerData.some(p => p.providerId === 'google.com')
                          ? "bg-green-50 border-green-100 text-green-700 cursor-default"
                          : "bg-surface border-outline-variant/30 text-primary hover:border-primary/30"
                      )}
                    >
                      <Chrome size={18} className={auth.currentUser?.providerData.some(p => p.providerId === 'google.com') ? "text-green-600" : "text-[#4285F4]"} />
                      {auth.currentUser?.providerData.some(p => p.providerId === 'google.com') ? 'تم ربط Google' : 'ربط Google'}
                    </button>

                    <button 
                      onClick={() => linkAccount('facebook')}
                      disabled={auth.currentUser?.providerData.some(p => p.providerId === 'facebook.com')}
                      className={cn(
                        "flex items-center gap-3 px-6 py-3 rounded-2xl font-bold transition-all border-2",
                        auth.currentUser?.providerData.some(p => p.providerId === 'facebook.com')
                          ? "bg-blue-50 border-blue-100 text-blue-700 cursor-default"
                          : "bg-surface border-outline-variant/30 text-primary hover:border-primary/30"
                      )}
                    >
                      <Facebook size={18} className={auth.currentUser?.providerData.some(p => p.providerId === 'facebook.com') ? "text-blue-600" : "text-[#1877F2]"} />
                      {auth.currentUser?.providerData.some(p => p.providerId === 'facebook.com') ? 'تم ربط Facebook' : 'ربط Facebook'}
                    </button>
                  </div>
                  {linkingError && (
                    <div className="mt-6 p-4 bg-red-50 text-red-600 rounded-2xl flex items-center gap-3 text-sm font-bold">
                      <AlertCircle size={18} />
                      {linkingError}
                    </div>
                  )}
                </section>
              </div>
            )}

            {activeTab === 'institution' && (
              <div className="space-y-16">
                <section>
                  <h3 className="text-2xl font-black text-primary mb-8 flex items-center gap-3">
                    <School className="text-secondary" />
                    بيانات المؤسسة التعليمية
                  </h3>

                  {/* Custom Institution Logo Section */}
                  <div className="mb-10 p-6 md:p-8 bg-surface rounded-3xl border border-outline-variant/40 shadow-sm relative overflow-hidden">
                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                      
                      {/* Logo Preview & Info */}
                      <div className="flex items-center gap-5">
                        <div className="relative group/logo w-24 h-24 md:w-28 md:h-28 rounded-2xl bg-white border-2 border-outline-variant/40 p-2.5 flex items-center justify-center shadow-sm flex-shrink-0 overflow-hidden">
                          <img 
                            src={customLogoUrl || ministryLogo} 
                            alt="شعار المؤسسة التعليمية" 
                            className="w-full h-full object-contain transition-transform group-hover/logo:scale-105"
                          />
                          {isUploadingLogo && (
                            <div className="absolute inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center rounded-2xl">
                              <Loader2 className="animate-spin text-white" size={28} />
                            </div>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-lg font-black text-primary">
                              شعار المؤسسة التعليمية المخصص
                            </h4>
                            {customLogoUrl ? (
                              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                                <CheckCircle2 size={12} /> شعار مخصص نشط
                              </span>
                            ) : (
                              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-surface-container text-secondary border border-outline-variant/30">
                                الشعار الوزاري الافتراضي
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-secondary leading-relaxed max-w-xl">
                            يمكنك رفع الشعار الخاص بمؤسستك (ثانوية، متوسطة، مجمع مدرسي) ليظهر تلقائياً في الترويسات الرسمية، بطاقات الجرد، وسندات طلبيات الشراء والمطبوعات.
                          </p>
                          <div className="text-[11px] text-on-surface/50 font-medium">
                            الصيغ المدعومة: PNG (مع خلفية شفافة مفضلة)، SVG، JPG، WEBP (أقل من 3 ميغابايت)
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                        <input 
                          type="file" 
                          ref={logoFileInputRef}
                          accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml"
                          onChange={handleCustomLogoUpload}
                          className="hidden"
                        />

                        <button
                          type="button"
                          disabled={isUploadingLogo}
                          onClick={() => logoFileInputRef.current?.click()}
                          className="flex-1 lg:flex-initial px-5 py-3 rounded-2xl font-bold text-xs bg-primary text-on-primary hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-sm shadow-primary/20 disabled:opacity-50"
                        >
                          <UploadCloud size={17} />
                          <span>{customLogoUrl ? 'تغيير الشعار' : 'رفع شعار المؤسسة'}</span>
                        </button>

                        {customLogoUrl && (
                          <button
                            type="button"
                            disabled={isUploadingLogo}
                            onClick={handleRemoveCustomLogo}
                            className="px-4 py-3 rounded-2xl font-bold text-xs text-red-600 bg-red-50 hover:bg-red-100 transition-all border border-red-100 flex items-center justify-center gap-1.5 disabled:opacity-50"
                            title="حذف الشعار والعودة للافتراضي"
                          >
                            <Trash2 size={16} />
                            <span>استعادة الافتراضي</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setShowLogoHeaderPreview(!showLogoHeaderPreview)}
                          className="px-3.5 py-3 rounded-2xl font-bold text-xs bg-surface-container hover:bg-surface-container-high text-secondary transition-all border border-outline-variant/30 flex items-center gap-1.5"
                          title="معاينة الترويسة الرسمية بالشعار"
                        >
                          <Eye size={15} />
                          <span>{showLogoHeaderPreview ? 'إخفاء المعاينة' : 'معاينة الترويسة'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Messages */}
                    {logoUploadSuccess && (
                      <div className="mt-4 p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 border border-emerald-200">
                        <CheckCircle2 size={16} className="text-emerald-600" />
                        تم تحديث واعتماد شعار المؤسسة التعليمية بنجاح!
                      </div>
                    )}

                    {logoUploadError && (
                      <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-xl text-xs font-bold flex items-center gap-2 border border-red-200">
                        <AlertCircle size={16} className="text-red-600" />
                        {logoUploadError}
                      </div>
                    )}

                    {/* Live Official Header Preview */}
                    {showLogoHeaderPreview && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-6 pt-6 border-t border-outline-variant/30"
                      >
                        <div className="text-xs font-bold text-secondary mb-3 flex items-center gap-1.5">
                          <Sparkles size={14} className="text-primary" />
                          محاكاة ظهور الشعار في أعلى الوثائق والتقارير المطبوعة:
                        </div>
                        <div className="p-4 md:p-6 bg-white rounded-2xl border-2 border-dashed border-outline-variant/60 text-neutral-800 shadow-inner">
                          <div className="text-center font-serif text-xs md:text-sm font-bold text-neutral-900 mb-0.5">
                            الجمهورية الجزائرية الديمقراطية الشعبية
                          </div>
                          <div className="text-center font-serif text-xs md:text-sm font-bold text-primary mb-3">
                            وزارة التربية الوطنية
                          </div>

                          <div className="flex justify-between items-center text-[11px] md:text-xs">
                            <div className="text-right leading-relaxed font-bold">
                              <div>مديرية التربية لولاية: {currentDirData?.name || selectedDirectorate || 'الولاية'}</div>
                              <div className="text-primary">{customSchoolName || (schoolsList.find((s: any) => s.code === selectedSchool)?.name) || 'اسم المؤسسة التعليمية'}</div>
                              <div className="text-neutral-500">مخبر العلوم الفيزيائية و العلوم الطبيعية</div>
                            </div>

                            <div className="w-16 h-16 md:w-20 md:h-20 p-1 flex items-center justify-center">
                              <img 
                                src={customLogoUrl || ministryLogo} 
                                alt="شعار المؤسسة" 
                                className="max-w-full max-h-full object-contain"
                              />
                            </div>

                            <div className="text-left leading-relaxed font-bold" dir="rtl">
                              <div>السنة الدراسية: {academicYear || getCurrentAcademicYear()}</div>
                              <div className="text-neutral-500">السنة المالية: {fiscalYear || getCurrentFiscalYear()} · {jobTitle}</div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* مديرية التربية */}
                    <div className="space-y-3">
                      <label className="text-sm font-black text-secondary mr-2 flex items-center justify-between">
                        <span>مديرية التربية</span>
                        {isLoadingSchools && <Loader2 className="animate-spin text-primary" size={14} />}
                      </label>
                      <select 
                        className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold appearance-none cursor-pointer"
                        value={selectedDirectorate}
                        disabled={isLoadingSchools}
                        onChange={(e) => {
                          setSelectedDirectorate(e.target.value);
                          setSelectedCommune('');
                          setSelectedCycle('');
                          setSelectedSchool('');
                          setIsCustomSchool(false);
                          setCustomSchoolName('');
                        }}
                      >
                        <option value="">{isLoadingSchools ? 'جاري تحميل مديريات التربية...' : 'اختر المديرية...'}</option>
                        {dirList.map((dir) => (
                          <option key={dir.id} value={dir.id}>{dir.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* البلدية */}
                    <div className="space-y-3">
                      <label className="text-sm font-black text-secondary mr-2 flex items-center justify-between">
                        <span>البلدية</span>
                        {communesList.length > 0 && (
                          <span className="text-xs text-on-surface/50 font-medium">({communesList.length} بلدية)</span>
                        )}
                      </label>
                      <select 
                        className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold appearance-none disabled:opacity-40 cursor-pointer"
                        disabled={!selectedDirectorate || communesList.length === 0}
                        value={selectedCommune}
                        onChange={(e) => {
                          setSelectedCommune(e.target.value);
                          setSelectedCycle('');
                          setSelectedSchool('');
                          setIsCustomSchool(false);
                          setCustomSchoolName('');
                        }}
                      >
                        <option value="">{selectedDirectorate ? 'اختر البلدية...' : 'يرجى اختيار المديرية أولاً...'}</option>
                        {communesList.map((com) => (
                          <option key={com.id} value={com.id}>{com.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* الطور التعليمي */}
                    <div className="space-y-3">
                      <label className="text-sm font-black text-secondary mr-2">الطور التعليمي</label>
                      <select 
                        className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold appearance-none disabled:opacity-40 cursor-pointer"
                        disabled={!selectedCommune}
                        value={selectedCycle}
                        onChange={(e) => {
                          setSelectedCycle(e.target.value);
                          setSelectedSchool('');
                          setIsCustomSchool(false);
                          setCustomSchoolName('');
                        }}
                      >
                        <option value="">{selectedCommune ? 'اختر الطور...' : 'يرجى اختيار البلدية أولاً...'}</option>
                        {cyclesList.map((cycle) => (
                          <option key={cycle} value={cycle}>{cycle}</option>
                        ))}
                      </select>
                    </div>

                    {/* المؤسسة التعليمية */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between mr-2">
                        <label className="text-sm font-black text-secondary">المؤسسة التعليمية</label>
                        {selectedCycle && (
                          <button
                            type="button"
                            onClick={() => {
                              setIsCustomSchool(!isCustomSchool);
                              if (!isCustomSchool) {
                                setSelectedSchool('__custom__');
                              } else {
                                setSelectedSchool('');
                              }
                            }}
                            className="text-xs text-primary hover:underline font-bold"
                          >
                            {isCustomSchool ? 'اختيار من القائمة الرسمية' : 'مؤسسة غير مدرجة؟ كتابة يدوية'}
                          </button>
                        )}
                      </div>

                      {!isCustomSchool ? (
                        <select 
                          className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold appearance-none disabled:opacity-40 cursor-pointer"
                          disabled={!selectedCycle || schoolsList.length === 0}
                          value={selectedSchool}
                          onChange={(e) => {
                            if (e.target.value === '__custom__') {
                              setIsCustomSchool(true);
                              setSelectedSchool('__custom__');
                            } else {
                              setSelectedSchool(e.target.value);
                            }
                          }}
                        >
                          <option value="">{selectedCycle ? `اختر المؤسسة (${schoolsList.length} مؤسسة)...` : 'يرجى اختيار الطور أولاً...'}</option>
                          {schoolsList.map((sch: any) => (
                            <option key={sch.code} value={sch.code}>{sch.name}</option>
                          ))}
                          <option value="__custom__">-- إدخال اسم المؤسسة يدوياً --</option>
                        </select>
                      ) : (
                        <input
                          type="text"
                          className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold"
                          placeholder="اكتب اسم المؤسسة التعليمية كاملاً (مثال: ثانوية العربي التبسي)..."
                          value={customSchoolName}
                          onChange={(e) => setCustomSchoolName(e.target.value)}
                        />
                      )}
                    </div>

                    {/* السنة الدراسية الحالية (تلقائية تبدأ في سبتمبر) */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between mr-2 gap-2 flex-wrap">
                        <label className="text-sm font-black text-secondary flex items-center gap-2">
                          <Calendar size={16} className="text-primary" />
                          <span>السنة الدراسية الحالية</span>
                        </label>
                        {academicYearMode === 'auto' ? (
                          <span className="text-[11px] font-bold text-primary px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/20">
                            آلي (يبدأ في سبتمبر — {getCurrentAcademicYear()})
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setAcademicYearMode('auto');
                              setAcademicYear(getCurrentAcademicYear());
                            }}
                            className="text-[11px] font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-200 transition-colors"
                          >
                            يدوي — استعادة الضبط الآلي ({getCurrentAcademicYear()})
                          </button>
                        )}
                      </div>
                      <input 
                        type="text"
                        className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold text-base"
                        placeholder={`مثال: ${getCurrentAcademicYear()}`}
                        value={academicYear}
                        onChange={(e) => {
                          const val = e.target.value;
                          setAcademicYear(val);
                          setAcademicYearMode(val.trim() === getCurrentAcademicYear() ? 'auto' : 'manual');
                        }}
                      />
                      <p className="text-[11px] text-on-surface/60 font-medium mr-2">
                        تتحدث آلياً في بداية سبتمبر من كل سنة (مثال: 01/09/2026 ← {getCurrentAcademicYear()}) وتُطبّق على كافة الوثائق والمحاضر.
                      </p>
                    </div>

                    {/* السنة المالية الحالية (تلقائية تبدأ في جانفي) */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between mr-2 gap-2 flex-wrap">
                        <label className="text-sm font-black text-secondary flex items-center gap-2">
                          <Calendar size={16} className="text-primary" />
                          <span>السنة المالية الحالية</span>
                        </label>
                        {fiscalYearMode === 'auto' ? (
                          <span className="text-[11px] font-bold text-emerald-700 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200">
                            آلي (تبدأ في جانفي — {getCurrentFiscalYear()})
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setFiscalYearMode('auto');
                              setFiscalYear(getCurrentFiscalYear());
                            }}
                            className="text-[11px] font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-200 transition-colors"
                          >
                            يدوي — استعادة الضبط الآلي ({getCurrentFiscalYear()})
                          </button>
                        )}
                      </div>
                      <input 
                        type="text"
                        className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold text-base"
                        placeholder={`مثال: ${getCurrentFiscalYear()}`}
                        value={fiscalYear}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFiscalYear(val);
                          setFiscalYearMode(val.trim() === getCurrentFiscalYear() ? 'auto' : 'manual');
                        }}
                      />
                      <p className="text-[11px] text-on-surface/60 font-medium mr-2">
                        تتحدث آلياً في بداية جانفي من كل سنة ({getCurrentFiscalYear()}) وتُعتمد في الميزانية وسندات الطلب وإطار غلق بطاقات المخزون.
                      </p>
                    </div>
                  </div>

                  <div className="mt-8 space-y-3">
                    <label className="text-sm font-black text-secondary mr-2 flex items-center gap-2">
                      <MapPin size={16} />
                      العنوان الجغرافي الدقيق
                    </label>
                    <textarea 
                      className="w-full bg-background border-2 border-transparent rounded-[24px] px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold min-h-[100px] resize-none"
                      placeholder="أدخل عنوان المؤسسة بالتفصيل..."
                      value={schoolAddress}
                      onChange={(e) => setSchoolAddress(e.target.value)}
                    />
                  </div>

                  <div className="mt-12">
                    <LocationCard 
                      onSelect={handleInstitutionSelect} 
                      communeName={currentDirData && currentDirData.communes && currentDirData.communes[selectedCommune] ? currentDirData.communes[selectedCommune].name : undefined}
                    />
                  </div>
                </section>

                <section className="pt-12 border-t border-outline-variant/20">
                  <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div>
                      <h3 className="text-2xl font-black text-primary flex items-center gap-3">
                        <MapIcon className="text-secondary" />
                        الخريطة التربوية
                      </h3>
                      <p className="text-secondary text-sm font-bold mt-1">تنظيم المستويات والأفواج التربوية للموسم الدراسي الحالي.</p>
                    </div>
                    {selectedCycle && (
                      <button
                        onClick={resetToCycleTemplate}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-secondary-container text-primary font-black text-xs hover:bg-primary hover:text-white transition-all shadow-sm"
                      >
                        <History size={14} />
                        تحيين حسب الطور ({selectedCycle})
                      </button>
                    )}
                  </header>

                  <div className="grid grid-cols-1 gap-6">
                    {levels.map((level) => (
                      <motion.div 
                        layout
                        key={level.id} 
                        className="bg-background rounded-[32px] p-8 border border-outline-variant/30"
                      >
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                          <h4 className="text-lg font-black text-primary">{level.name}</h4>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-3 bg-surface px-4 py-2 rounded-2xl border border-outline-variant/50 shadow-sm">
                              <span className="text-[10px] font-black text-secondary uppercase tracking-wider">الأفواج</span>
                              <input 
                                type="number"
                                min="0"
                                max="20"
                                value={level.groups.length}
                                onChange={(e) => {
                                  const count = parseInt(e.target.value) || 0;
                                  const currentCount = level.groups.length;
                                  if (count > currentCount) {
                                    for (let i = 0; i < count - currentCount; i++) addGroup(level.id);
                                  } else if (count < currentCount) {
                                    setLevels(levels.map(l => l.id === level.id ? { ...l, groups: l.groups.slice(0, count) } : l));
                                  }
                                }}
                                className="w-10 text-center font-black text-primary bg-transparent border-none focus:ring-0 p-0"
                              />
                            </div>
                            <button 
                              onClick={() => addGroup(level.id)}
                              className="p-2 bg-primary text-white rounded-xl hover:scale-110 active:scale-90 transition-all shadow-md"
                            >
                              <Plus size={20} />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                          {level.groups.map((group, idx) => (
                            <motion.div 
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              key={idx} 
                              className="bg-surface border border-outline-variant/40 p-1 pr-4 rounded-2xl flex items-center justify-between group shadow-sm hover:border-primary/30 transition-all"
                            >
                              <input 
                                type="text"
                                value={group}
                                onChange={(e) => {
                                  setLevels(levels.map(l => {
                                    if (l.id === level.id) {
                                      const newGroups = [...l.groups];
                                      newGroups[idx] = e.target.value;
                                      return { ...l, groups: newGroups };
                                    }
                                    return l;
                                  }));
                                }}
                                className="text-primary bg-transparent border-none focus:ring-0 p-0 w-full font-bold text-sm"
                              />
                              <button 
                                onClick={() => removeGroup(level.id, idx)}
                                className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                              >
                                <Trash2 size={16} />
                              </button>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </section>

                <section className="pt-12 border-t border-outline-variant/20">
                  <h3 className="text-2xl font-black text-primary mb-8 flex items-center gap-3">
                    <Clock className="text-secondary" />
                    مواقيت الحصص التعليمية
                  </h3>
                  <p className="text-secondary text-sm font-bold mb-6">تخصيص قائمة المواقيت المستخدمة في التقارير وسجلات المتابعة.</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <div className="flex gap-3">
                        <input 
                          type="text" 
                          placeholder="مثال: 08:00 - 09:30"
                          className="flex-1 bg-background border-2 border-transparent rounded-2xl px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold"
                          value={newTimeSlot}
                          onChange={(e) => setNewTimeSlot(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              if (newTimeSlot && !timeSlots.includes(newTimeSlot)) {
                                setTimeSlots([...timeSlots, newTimeSlot]);
                                setNewTimeSlot('');
                              }
                            }
                          }}
                        />
                        <button 
                          type="button"
                          onClick={() => {
                            if (newTimeSlot && !timeSlots.includes(newTimeSlot)) {
                              setTimeSlots([...timeSlots, newTimeSlot]);
                              setNewTimeSlot('');
                            }
                          }}
                          className="bg-primary text-white p-4 rounded-2xl shadow-lg hover:opacity-90 transition-all active:scale-95"
                        >
                          <Plus size={24} />
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        {timeSlots.map((slot, index) => (
                          <div 
                            key={index}
                            className="flex items-center gap-2 bg-background px-4 py-2 rounded-xl border border-outline-variant/20 group"
                          >
                            <span className="font-bold text-primary">{slot}</span>
                            <button 
                              type="button"
                              onClick={() => setTimeSlots(timeSlots.filter((_, i) => i !== index))}
                              className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 rounded-lg p-1"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="bg-blue-50 p-6 rounded-[32px] border border-blue-100">
                      <h4 className="font-black text-blue-900 mb-2 flex items-center gap-2">
                        <AlertCircle size={18} />
                        نصيحة تقنية
                      </h4>
                      <p className="text-sm text-blue-800 leading-relaxed">
                        تظهر هذه المواقيت كقائمة منسدلة (Datalist) عند إدخال الوقت في التقارير اليومية وسجل استعمال الوسائل، مما يسهل عملية الإدخال السريع مع الحفاظ على إمكانية كتابة توقيت مخصص يدوياً.
                      </p>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {activeTab === 'database' && (
              <div className="space-y-12">
                <section>
                  <div className="flex justify-between items-center mb-8">
                    <h3 className="text-2xl font-black text-primary flex items-center gap-3">
                      <Database className="text-secondary" />
                      إدارة قاعدة البيانات
                    </h3>
                    <Link 
                      to="/database-management"
                      className="text-sm font-bold text-primary hover:underline flex items-center gap-2"
                    >
                      <Settings size={14} />
                      فتح لوحة التحكم الكاملة
                    </Link>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-background p-8 rounded-[32px] border border-outline-variant/30 space-y-4">
                      <h4 className="font-black text-primary flex items-center gap-2">
                        <History size={18} />
                        النسخ الاحتياطي
                      </h4>
                      <p className="text-sm text-secondary font-bold leading-relaxed">
                        قم بحماية بياناتك من خلال إنشاء نسخ احتياطية دورية. يمكنك تحميل قاعدة البيانات بالكامل بصيغة JSON.
                      </p>
                      <div className="pt-4 flex gap-3">
                        <Link to={ROUTES.BACKUP_CENTER} className="flex-1 bg-primary text-white py-3 rounded-xl font-bold text-center hover:opacity-90 transition-all">
                          مركز النسخ
                        </Link>
                        <button 
                          onClick={() => {
                            window.location.hash = '#/database-management';
                          }}
                          className="flex-1 bg-surface border border-outline-variant/50 text-primary py-3 rounded-xl font-bold hover:bg-background transition-all"
                        >
                          تصدير سريع
                        </button>
                      </div>
                    </div>

                    <div className="bg-background p-8 rounded-[32px] border border-outline-variant/30 space-y-4">
                      <h4 className="font-black text-primary flex items-center gap-2">
                        <CloudUpload size={18} />
                        استيراد البيانات
                      </h4>
                      <p className="text-sm text-secondary font-bold leading-relaxed">
                        هل لديك بيانات سابقة في ملف Excel؟ يمكنك استيراد المواد الكيميائية، الأجهزة، والأساتذة دفعة واحدة.
                      </p>
                      <div className="pt-4">
                        <button 
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full bg-secondary-container text-primary py-3 rounded-xl font-bold hover:bg-primary hover:text-white transition-all"
                        >
                          اختيار ملف Excel (.xlsx)
                        </button>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="pt-12 border-t border-outline-variant/20">
                  <h3 className="text-2xl font-black text-primary mb-8 flex items-center gap-3">
                    <ShieldAlert size={24} className="text-red-600" />
                    صيانة البيانات
                  </h3>
                  <div className="bg-red-50 p-8 rounded-[32px] border border-red-100 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="text-right">
                      <h4 className="text-lg font-black text-red-700 mb-1">تفريغ قاعدة البيانات</h4>
                      <p className="text-sm text-red-600/70 font-bold">حذف جميع السجلات والمواد المسجلة بشكل نهائي.</p>
                    </div>
                    <Link 
                      to="/database-management"
                      className="px-8 py-4 bg-red-600 text-white rounded-2xl font-black shadow-lg shadow-red-200 hover:bg-red-700 transition-all active:scale-95"
                    >
                      بدء عملية المسح
                    </Link>
                  </div>
                </section>
              </div>
            )}

            {activeTab === 'system' && (
              <div className="space-y-12">
                <section>
                  <div className="flex justify-between items-center mb-8">
                    <h3 className="text-2xl font-black text-primary flex items-center gap-3">
                      <Lock className="text-secondary" />
                      أمان الحساب
                    </h3>
                    <button 
                      onClick={handleResetPassword}
                      disabled={isResettingPassword}
                      className="text-sm font-bold text-primary hover:underline flex items-center gap-2"
                    >
                      {isResettingPassword ? <Loader2 size={14} className="animate-spin" /> : <Mail size={14} />}
                      إرسال رابط إعادة تعيين كلمة المرور
                    </button>
                  </div>
                  <div className="bg-background p-8 rounded-[32px] border border-outline-variant/30">
                    <p className="text-sm font-bold text-secondary mb-6">تغيير كلمة المرور الخاصة بك بانتظام يعزز أمان بياناتك.</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-3">
                          <label className="text-sm font-black text-secondary mr-2">كلمة المرور الجديدة</label>
                          <input 
                            className="w-full bg-surface border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold" 
                            type="password" 
                            placeholder="••••••••"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                          />
                        </div>
                        <div className="space-y-3">
                          <label className="text-sm font-black text-secondary mr-2">تأكيد كلمة المرور</label>
                          <input 
                            className="w-full bg-surface border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold" 
                            type="password" 
                            placeholder="••••••••"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="mt-10 flex flex-col items-center gap-6">
                        <AnimatePresence>
                          {passwordChangeSuccess && (
                            <motion.div 
                              initial={{ opacity: 0, y: -10 }} 
                              animate={{ opacity: 1, y: 0 }} 
                              className="w-full max-w-sm bg-green-50 text-green-700 p-4 rounded-2xl border border-green-100 flex items-center justify-center gap-2 font-bold text-sm"
                            >
                              <CheckCircle2 size={18} />
                              تم تغيير كلمة المرور بنجاح
                            </motion.div>
                          )}
                          {passwordChangeError && (
                            <motion.div 
                              initial={{ opacity: 0, y: -10 }} 
                              animate={{ opacity: 1, y: 0 }} 
                              className="w-full max-w-sm bg-red-50 text-red-700 p-4 rounded-2xl border border-red-100 flex items-center justify-center gap-2 font-bold text-sm"
                            >
                              <ShieldAlert size={18} />
                              {passwordChangeError}
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <button 
                          onClick={handleUpdatePassword}
                          disabled={isUpdatingPassword || !newPassword}
                          className="flex items-center gap-4 px-12 py-5 bg-primary text-white rounded-3xl font-black shadow-[0_15px_40px_rgba(43,61,34,0.3)] hover:scale-[1.03] active:scale-[0.97] transition-all disabled:opacity-50"
                        >
                          {isUpdatingPassword ? (
                            <Loader2 size={24} className="animate-spin" />
                          ) : (
                            <ShieldCheck size={24} />
                          )}
                          تحديث وحفظ كلمة المرور الجديدة
                        </button>
                      </div>
                  </div>
                </section>

                <section className="pt-12 border-t border-outline-variant/20">
                  <h3 className="text-2xl font-black text-primary mb-8 flex items-center gap-3">
                    <Users className="text-secondary" />
                    ربط الحسابات
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Google */}
                    <div className="bg-background p-6 rounded-3xl border border-outline-variant/30 flex flex-col items-center text-center gap-4">
                      <div className="w-12 h-12 bg-surface rounded-2xl flex items-center justify-center shadow-sm">
                        <Chrome className="text-[#4285F4]" size={24} />
                      </div>
                      <div>
                        <h4 className="font-bold text-primary">Google</h4>
                        <p className="text-xs text-secondary mt-1">
                          {auth.currentUser?.providerData.some(p => p.providerId === 'google.com') 
                            ? 'مرتبط بنجاح' 
                            : 'غير مرتبط'}
                        </p>
                      </div>
                      {auth.currentUser?.providerData.some(p => p.providerId === 'google.com') ? (
                        <button 
                          onClick={() => unlinkAccount('google.com')}
                          className="w-full py-2 bg-red-50 text-red-600 rounded-xl text-sm font-bold hover:bg-red-100 transition-all"
                        >
                          إلغاء الربط
                        </button>
                      ) : (
                        <button 
                          onClick={() => linkAccount('google')}
                          className="w-full py-2 bg-[#4285F4] text-white rounded-xl text-sm font-bold hover:bg-[#3367d6] transition-all"
                        >
                          ربط الحساب
                        </button>
                      )}
                    </div>

                    {/* Facebook */}
                    <div className="bg-background p-6 rounded-3xl border border-outline-variant/30 flex flex-col items-center text-center gap-4">
                      <div className="w-12 h-12 bg-surface rounded-2xl flex items-center justify-center shadow-sm">
                        <Facebook className="text-[#1877F2]" size={24} />
                      </div>
                      <div>
                        <h4 className="font-bold text-primary">Facebook</h4>
                        <p className="text-xs text-secondary mt-1">
                          {auth.currentUser?.providerData.some(p => p.providerId === 'facebook.com') 
                            ? 'مرتبط بنجاح' 
                            : 'غير مرتبط'}
                        </p>
                      </div>
                      {auth.currentUser?.providerData.some(p => p.providerId === 'facebook.com') ? (
                        <button 
                          onClick={() => unlinkAccount('facebook.com')}
                          className="w-full py-2 bg-red-50 text-red-600 rounded-xl text-sm font-bold hover:bg-red-100 transition-all"
                        >
                          إلغاء الربط
                        </button>
                      ) : (
                        <button 
                          onClick={() => linkAccount('facebook')}
                          className="w-full py-2 bg-[#1877F2] text-white rounded-xl text-sm font-bold hover:bg-[#166fe5] transition-all"
                        >
                          ربط الحساب
                        </button>
                      )}
                    </div>
                  </div>
                </section>

                <section className="pt-12 border-t border-outline-variant/20">
                  <h3 className="text-2xl font-black text-primary mb-8 flex items-center gap-3">
                    <Database className="text-secondary" />
                    قاعدة البيانات والنسخ الاحتياطي
                  </h3>
                  <div className="bg-primary text-white p-10 rounded-[40px] relative overflow-hidden group shadow-2xl">
                    <div className="relative z-10">
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                        <div className="space-y-4">
                          <div className="flex items-center gap-4">
                            <div className="p-3 bg-surface/10 rounded-2xl backdrop-blur-md">
                              <History size={24} className="text-primary-fixed" />
                            </div>
                            <div>
                              <p className="text-xs font-black opacity-60 uppercase tracking-widest">آخر مزامنة</p>
                              <p className="text-lg font-bold">منذ 12 دقيقة (تلقائياً)</p>
                            </div>
                          </div>
                          <p className="text-sm opacity-70 max-w-md leading-relaxed">يتم حفظ كافة التغييرات التي تجريها في السحابة بشكل فوري. يمكنك أيضاً إنشاء نسخة يدوية للتحميل.</p>
                        </div>
                        <div className="flex flex-col md:flex-row gap-4">
                          <input 
                            type="file" 
                            ref={fileInputRef} 
                            onChange={handleImportXLS} 
                            className="hidden" 
                            accept=".xls,.xlsx"
                          />
                          <button 
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isImporting}
                            className="bg-surface/10 text-white px-8 py-5 rounded-[24px] font-black flex items-center gap-3 hover:bg-surface/20 transition-all shadow-xl hover:-translate-y-1 active:translate-y-0 disabled:opacity-50"
                          >
                            {isImporting ? (
                              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                              <FileUp size={24} />
                            )}
                            استيراد من XLS
                          </button>
                          <button className="bg-primary-fixed text-primary px-8 py-5 rounded-[24px] font-black flex items-center gap-3 hover:bg-surface transition-all shadow-xl hover:-translate-y-1 active:translate-y-0">
                            <CloudUpload size={24} />
                            تصدير نسخة احتياطية (.json)
                          </button>
                        </div>
                      </div>
                    </div>
                    <Database className="absolute -bottom-12 -left-12 text-white/5 w-64 h-64 rotate-12 group-hover:rotate-0 transition-transform duration-1000" />
                  </div>
                </section>

                <section className="pt-12 border-t border-outline-variant/20">
                  <div className="flex justify-between items-center mb-8">
                    <h3 className="text-2xl font-black text-primary flex items-center gap-3">
                      <ShieldAlert className="text-red-500" />
                      مصحح الصلاحيات المتقدم
                    </h3>
                    
                    <button
                      onClick={fixPermissions}
                      disabled={isFixingPermissions}
                      className="bg-red-500 text-white px-6 py-3 rounded-2xl font-bold shadow-lg hover:bg-red-600 transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                      {isFixingPermissions ? <Loader2 size={18} className="animate-spin" /> : <Settings size={18} />}
                      بدء فحص وإصلاح الصلاحيات
                    </button>
                  </div>

                  <div className="bg-background p-8 rounded-[32px] border-2 border-red-100/50">
                    <p className="text-sm font-bold text-secondary mb-6">سيقوم نظام الفحص بمحاولة كتابة بيانات تجريبية في المسارات المطلوبة للكشف عن أي عوائق في الصلاحيات.</p>
                    
                    <div className="space-y-4">
                      {fixResults.map((res, i) => (
                        <div key={i} className="flex items-center justify-between bg-surface p-4 rounded-2xl border border-outline-variant/20">
                          <div className="flex items-center gap-3">
                            {res.success ? (
                              <CheckCircle2 size={20} className="text-green-500" />
                            ) : (
                              <AlertCircle size={20} className="text-red-500" />
                            )}
                            <span className="font-bold text-primary">{res.name}</span>
                          </div>
                          {!res.success && (
                            <span className="text-[10px] bg-red-50 text-red-600 px-3 py-1 rounded-full font-mono">
                              {res.error}
                            </span>
                          )}
                          {res.success && (
                            <span className="text-[10px] bg-green-50 text-green-600 px-3 py-1 rounded-full font-bold">
                              جاهز للعمل
                            </span>
                          )}
                        </div>
                      ))}
                      {fixResults.length === 0 && !isFixingPermissions && (
                        <div className="text-center py-6 opacity-30">
                          <Shield size={48} className="mx-auto mb-2" />
                          <p className="text-xs font-bold">اضغط على الزر أعلاه لبدء الاختبار</p>
                        </div>
                      )}
                    </div>
                  </div>
                </section>

                <section className="pt-12 border-t border-outline-variant/20">
                  <h3 className="text-2xl font-black text-primary mb-8 flex items-center gap-3">
                    <Database className="text-secondary" />
                    حالة الاتصال بقاعدة البيانات
                  </h3>
                  <div className="bg-background p-8 rounded-[32px] border-2 border-dashed border-outline-variant/30">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                      <div className="text-right">
                        <h4 className="text-lg font-black text-primary mb-1">اختبار الاتصال بـ Firestore</h4>
                        <p className="text-sm text-secondary opacity-80">تأكد من أن قاعدة البيانات مفعلة وتعمل بشكل صحيح في Firebase Console.</p>
                      </div>
                      <button
                        onClick={checkConnection}
                        disabled={isCheckingConnection}
                        className={cn(
                          "px-8 py-4 rounded-2xl font-black transition-all flex items-center gap-3 shadow-lg active:scale-95",
                          connectionStatus === 'success' ? "bg-green-600 text-white" :
                          connectionStatus === 'error' ? "bg-red-600 text-white" :
                          "bg-primary text-white hover:opacity-90"
                        )}
                      >
                        {isCheckingConnection ? (
                          <>
                            <Loader2 size={20} className="animate-spin" />
                            جاري الاختبار...
                          </>
                        ) : connectionStatus === 'success' ? (
                          <>
                            <CheckCircle2 size={20} />
                            متصل بنجاح
                          </>
                        ) : connectionStatus === 'error' ? (
                          <>
                            <AlertCircle size={20} />
                            فشل الاتصال
                          </>
                        ) : (
                          <>
                            <Globe size={20} />
                            اختبار الآن
                          </>
                        )}
                      </button>
                    </div>
                    {connectionStatus === 'error' && (
                      <div className="mt-6 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-700 text-sm font-bold">
                        <p className="mb-2">يبدو أن قاعدة البيانات غير مفعلة. يرجى اتباع الخطوات التالية:</p>
                        <ol className="list-decimal list-inside space-y-1">
                          <li>افتح <a href={`https://console.firebase.google.com/project/${auth.app.options.projectId}/firestore`} target="_blank" rel="noopener noreferrer" className="underline">Firebase Console</a></li>
                          <li>اضغط على "Create database"</li>
                          <li>اختر "Production mode"</li>
                          <li>قم بنشر القواعد (Rules) الموجودة في ملف firestore.rules</li>
                        </ol>
                      </div>
                    )}
                  </div>
                </section>

                <section className="pt-12 border-t border-outline-variant/20">
                  <h3 className="text-2xl font-black text-primary mb-8 flex items-center gap-3">
                    <Globe className="text-secondary" />
                    تفضيلات النظام
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-sm font-black text-secondary ms-1">لغة الواجهة</label>
                      <select className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold appearance-none text-start">
                        <option>العربية (الافتراضية)</option>
                        <option>Français (قريباً)</option>
                        <option>English (قريباً)</option>
                      </select>
                    </div>
                    <div className="space-y-3">
                      <label className="text-sm font-black text-secondary ms-1">الوضع الليلي</label>
                      <div className="flex items-center gap-4 bg-background p-4 rounded-[20px] border-2 border-transparent">
                        <div className="w-12 h-6 bg-outline-variant rounded-full relative cursor-not-allowed opacity-50">
                          <div className="absolute start-1 top-1 w-4 h-4 bg-surface rounded-full" />
                        </div>
                        <span className="text-sm font-bold text-secondary opacity-50">غير متاح حالياً</span>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {activeTab === 'printing' && (
              <PrintSettingsTab profileRank={jobTitle} />
            )}

            {activeTab === 'ai' && (
              <UserAiKeySection onToast={showToast} />
            )}
          </motion.div>

          <AnimatePresence>
            {/* Phone linking UI removed */}
          </AnimatePresence>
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
