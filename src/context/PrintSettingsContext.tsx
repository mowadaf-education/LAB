import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { PrintSettings, DEFAULT_PRINT_SETTINGS, PrintPreviewData } from '../types/printSettings';
import { useSchool } from './SchoolContext';
import { useUserRole } from './UserRoleContext';
import { PrintService } from '../services/printService';
import { auth, authPersistenceReady, db } from '../firebase';
import { attachAuthStateObserver } from '../utils/authPersistence';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import {
  resolveActiveAcademicYear,
  resolveActiveFiscalYear,
  resolveProfileLabRank,
} from '../lib/utils';

const STORAGE_KEY = 'algeria_lab_print_settings';

interface PrintSettingsContextType {
  settings: PrintSettings;
  updateSettings: (partial: Partial<PrintSettings> | ((prev: PrintSettings) => PrintSettings)) => void;
  resetSettings: () => void;
  saveSettingsToCloud: () => Promise<boolean>;
  isSaving: boolean;
  printTestPage: () => Promise<void>;
  printReport: (data: PrintPreviewData, overrideSettings?: Partial<PrintSettings>) => Promise<void>;
  directPrint: (data: PrintPreviewData, overrideSettings?: Partial<PrintSettings>) => Promise<void>;
  printHtml: (html: string, options?: { title?: string }) => Promise<void>;
  openPrintPreview: (data: PrintPreviewData) => void;
  closePrintPreview: () => void;
  isPreviewOpen: boolean;
  previewData: PrintPreviewData | null;
  isPrintSettingsModalOpen: boolean;
  openPrintSettingsModal: () => void;
  closePrintSettingsModal: () => void;
}

const PrintSettingsContext = createContext<PrintSettingsContextType | undefined>(undefined);

const normalizeNazirTitle = (title?: string): string => {
  if (!title) return 'الناظر';
  return title.replace(/ناظر\s*الدروس/g, 'الناظر');
};

export function PrintSettingsProvider({ children }: { children: React.ReactNode }) {
  const { schoolName, directorate, commune, jobTitle, academicYear, fiscalYear, schoolLogo } = useSchool();
  const { userProfile } = useUserRole();
  const activeProfileRank = useMemo(
    () => resolveProfileLabRank([userProfile?.grade, jobTitle]),
    [userProfile?.grade, jobTitle]
  );
  const latestProfileRankRef = useRef({ profileGrade: userProfile?.grade, jobTitle });
  latestProfileRankRef.current = { profileGrade: userProfile?.grade, jobTitle };
  const [isSaving, setIsSaving] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewData, setPreviewData] = useState<PrintPreviewData | null>(null);
  const [isPrintSettingsModalOpen, setIsPrintSettingsModalOpen] = useState(false);

  // Initialize settings from localStorage or defaults
  const [settings, setSettings] = useState<PrintSettings>(() => {
    const initialProfileRank = resolveProfileLabRank([userProfile?.grade, jobTitle]);
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          const mergedSignatures = {
            ...DEFAULT_PRINT_SETTINGS.signatures,
            ...(parsed.signatures || {})
          };
          mergedSignatures.nazirTitle = normalizeNazirTitle(mergedSignatures.nazirTitle);
          mergedSignatures.labManagerTitle = resolveProfileLabRank(
            [userProfile?.grade, jobTitle],
            mergedSignatures.labManagerTitle
          );
          return {
            ...DEFAULT_PRINT_SETTINGS,
            ...parsed,
            institution: {
              ...DEFAULT_PRINT_SETTINGS.institution,
              ...(parsed.institution || {})
            },
            layout: {
              ...DEFAULT_PRINT_SETTINGS.layout,
              ...(parsed.layout || {})
            },
            appearance: {
              ...DEFAULT_PRINT_SETTINGS.appearance,
              ...(parsed.appearance || {})
            },
            signatures: mergedSignatures,
            qrSticker: {
              ...DEFAULT_PRINT_SETTINGS.qrSticker,
              ...(parsed.qrSticker || {})
            }
          };
        }
      } catch (e) {
        console.warn('Error reading print settings from localStorage:', e);
      }
    }
    return {
      ...DEFAULT_PRINT_SETTINGS,
      signatures: {
        ...DEFAULT_PRINT_SETTINGS.signatures,
        labManagerTitle: initialProfileRank
      }
    };
  });

  // Sync institution defaults and active lab rank from UserRoleContext + SchoolContext
  useEffect(() => {
    setSettings(prev => {
      let next = prev;
      if (schoolName && schoolName !== 'ثانوية عامة') {
        if (prev.institution.school === DEFAULT_PRINT_SETTINGS.institution.school || !prev.institution.school) {
          next = {
            ...next,
            institution: {
              ...next.institution,
              school: schoolName,
              commune: commune || next.institution.commune || '',
              directorate: directorate && directorate !== 'مديرية التربية' ? directorate : next.institution.directorate,
              customLogoUrl: schoolLogo || next.institution.customLogoUrl || ''
            }
          };
        } else if (schoolLogo && prev.institution.customLogoUrl !== schoolLogo) {
          next = {
            ...next,
            institution: {
              ...next.institution,
              customLogoUrl: schoolLogo
            }
          };
        }
      } else if (schoolLogo && prev.institution.customLogoUrl !== schoolLogo) {
        next = {
          ...next,
          institution: {
            ...next.institution,
            customLogoUrl: schoolLogo
          }
        };
      }

      const currentSigTitle = next.signatures.labManagerTitle;
      if (activeProfileRank && currentSigTitle !== activeProfileRank) {
        next = {
          ...next,
          signatures: {
            ...next.signatures,
            labManagerTitle: activeProfileRank
          }
        };
      }

      return next;
    });
  }, [schoolName, directorate, commune, activeProfileRank, schoolLogo]);

  // Synchronize academic year and fiscal year from SchoolContext into PrintSettings
  useEffect(() => {
    if (academicYear || fiscalYear) {
      setSettings(prev => {
        const nextAcademic = academicYear || prev.institution.academicYear;
        const nextFiscal = fiscalYear || prev.institution.fiscalYear;
        if (prev.institution.academicYear !== nextAcademic || prev.institution.fiscalYear !== nextFiscal) {
          const updated = {
            ...prev,
            institution: {
              ...prev.institution,
              academicYear: nextAcademic,
              fiscalYear: nextFiscal
            }
          };
          if (typeof window !== 'undefined') {
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            } catch { /* ignore storage quota errors */ }
          }
          return updated;
        }
        return prev;
      });
    }
  }, [academicYear, fiscalYear]);

  // Load from Firestore whenever auth user signs in, and reset defaults on sign-out
  useEffect(() => {
    let active = true;
    const loadCloudSettings = async (userUid: string) => {
      try {
        const docRef = doc(db, 'settings', userUid);
        const snap = await getDoc(docRef);
        if (!active || auth.currentUser?.uid !== userUid) return;
        if (snap.exists()) {
          const data = snap.data();
          if (data.printSettings) {
            const canonicalYear = resolveActiveAcademicYear(
              data.academicYear || data.schoolYear || academicYear,
              data.academicYearMode
            );
            const canonicalFiscal = resolveActiveFiscalYear(
              data.fiscalYear || fiscalYear,
              data.fiscalYearMode
            );
            setSettings(prev => ({
              ...prev,
              ...data.printSettings,
              institution: {
                ...prev.institution,
                ...(data.printSettings.institution || {}),
                academicYear: canonicalYear,
                fiscalYear: canonicalFiscal
              },
              layout: {
                ...prev.layout,
                ...(data.printSettings.layout || {})
              },
              appearance: {
                ...prev.appearance,
                ...(data.printSettings.appearance || {})
              },
              signatures: {
                ...prev.signatures,
                ...(data.printSettings.signatures || {}),
                nazirTitle: normalizeNazirTitle(data.printSettings.signatures?.nazirTitle || prev.signatures.nazirTitle),
                labManagerTitle: resolveProfileLabRank(
                  [latestProfileRankRef.current.profileGrade, data.jobTitle, latestProfileRankRef.current.jobTitle],
                  data.printSettings.signatures?.labManagerTitle,
                  prev.signatures.labManagerTitle
                )
              },
              qrSticker: {
                ...prev.qrSticker,
                ...(data.printSettings.qrSticker || {})
              }
            }));
          }
        }
      } catch (err) {
        console.warn('Failed to load cloud print settings:', err);
      }
    };

    const unsub = attachAuthStateObserver(
      auth,
      (user) => {
        if (user) {
          loadCloudSettings(user.uid);
        } else if (active) {
          setSettings({
            ...DEFAULT_PRINT_SETTINGS,
            signatures: {
              ...DEFAULT_PRINT_SETTINGS.signatures,
              labManagerTitle: resolveProfileLabRank([latestProfileRankRef.current.profileGrade, latestProfileRankRef.current.jobTitle])
            }
          });
        }
      },
      { persistenceReady: authPersistenceReady }
    );

    return () => {
      active = false;
      unsub();
    };
  }, []);

  // Save to localStorage whenever settings change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {
      console.warn('Failed to save print settings to localStorage:', e);
    }
  }, [settings]);

  const updateSettings = useCallback((partial: Partial<PrintSettings> | ((prev: PrintSettings) => PrintSettings)) => {
    setSettings(prev => {
      if (typeof partial === 'function') {
        return partial(prev);
      }
      return {
        ...prev,
        ...partial,
        institution: {
          ...prev.institution,
          ...(partial.institution || {})
        },
        layout: {
          ...prev.layout,
          ...(partial.layout || {})
        },
        appearance: {
          ...prev.appearance,
          ...(partial.appearance || {})
        },
        signatures: {
          ...prev.signatures,
          ...(partial.signatures || {})
        },
        qrSticker: {
          ...prev.qrSticker,
          ...(partial.qrSticker || {})
        },
        lastUpdated: new Date().toISOString()
      };
    });
  }, []);

  const resetSettings = useCallback(() => {
    const reset = {
      ...DEFAULT_PRINT_SETTINGS,
      institution: {
        ...DEFAULT_PRINT_SETTINGS.institution,
        school: schoolName !== 'ثانوية عامة' ? schoolName : DEFAULT_PRINT_SETTINGS.institution.school,
        commune: commune || '',
        directorate: directorate !== 'مديرية التربية' ? directorate : DEFAULT_PRINT_SETTINGS.institution.directorate
      },
      signatures: {
        ...DEFAULT_PRINT_SETTINGS.signatures,
        labManagerTitle: resolveProfileLabRank([userProfile?.grade, jobTitle], DEFAULT_PRINT_SETTINGS.signatures.labManagerTitle)
      }
    };
    setSettings(reset);
  }, [schoolName, directorate, commune, jobTitle, userProfile?.grade]);

  const saveSettingsToCloud = useCallback(async (): Promise<boolean> => {
    const user = auth.currentUser;
    if (!user) return false;

    setIsSaving(true);
    try {
      const docRef = doc(db, 'settings', user.uid);
      await setDoc(docRef, { printSettings: settings }, { merge: true });
      return true;
    } catch (err) {
      console.error('Failed to save print settings to Firestore:', err);
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [settings]);

  const printTestPage = useCallback(async () => {
    await PrintService.printTestPage(settings);
  }, [settings]);

  const printHtml = useCallback(async (html: string, options?: { title?: string }) => {
    await PrintService.printHtml(html, options);
  }, []);

  const printReport = useCallback(async (data: PrintPreviewData, overrideSettings?: Partial<PrintSettings>) => {
    const effectiveSettings: PrintSettings = overrideSettings
      ? {
          ...settings,
          ...overrideSettings,
          institution: { ...settings.institution, ...(overrideSettings.institution || {}) },
          layout: { ...settings.layout, ...(overrideSettings.layout || {}) },
          appearance: { ...settings.appearance, ...(overrideSettings.appearance || {}) },
          signatures: { ...settings.signatures, ...(overrideSettings.signatures || {}) }
        }
      : settings;

    const html = PrintService.generateReportHtml(data, effectiveSettings);
    await PrintService.printHtml(html, { title: data.title });
  }, [settings]);

  const directPrint = useCallback(async (data: PrintPreviewData, overrideSettings?: Partial<PrintSettings>) => {
    await printReport(data, overrideSettings);
  }, [printReport]);

  const openPrintPreview = useCallback((data: PrintPreviewData) => {
    setPreviewData(data);
    setIsPreviewOpen(true);
  }, []);

  const closePrintPreview = useCallback(() => {
    setIsPreviewOpen(false);
    setPreviewData(null);
  }, []);

  const openPrintSettingsModal = useCallback(() => {
    setIsPrintSettingsModalOpen(true);
  }, []);

  const closePrintSettingsModal = useCallback(() => {
    setIsPrintSettingsModalOpen(false);
  }, []);

  const contextValue = useMemo(() => ({
    settings,
    updateSettings,
    resetSettings,
    saveSettingsToCloud,
    isSaving,
    printTestPage,
    printReport,
    directPrint,
    printHtml,
    openPrintPreview,
    closePrintPreview,
    isPreviewOpen,
    previewData,
    isPrintSettingsModalOpen,
    openPrintSettingsModal,
    closePrintSettingsModal
  }), [
    settings,
    updateSettings,
    resetSettings,
    saveSettingsToCloud,
    isSaving,
    printTestPage,
    printReport,
    directPrint,
    printHtml,
    openPrintPreview,
    closePrintPreview,
    isPreviewOpen,
    previewData,
    isPrintSettingsModalOpen,
    openPrintSettingsModal,
    closePrintSettingsModal
  ]);

  return (
    <PrintSettingsContext.Provider value={contextValue}>
      {children}
    </PrintSettingsContext.Provider>
  );
}

export function usePrintSettings() {
  const context = useContext(PrintSettingsContext);
  if (!context) {
    throw new Error('usePrintSettings must be used within a PrintSettingsProvider');
  }
  return context;
}
