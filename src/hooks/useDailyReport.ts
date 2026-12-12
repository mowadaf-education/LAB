import { useState, useEffect, useRef, useMemo } from 'react';
import { useSchool } from '../context/SchoolContext';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { doc, getDoc, setDoc, query, where, getDocs, serverTimestamp, orderBy, onSnapshot, deleteDoc, limit } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType, getUserCollection } from '../firebase';
import { useTimeSlots } from './useTimeSlots';
import { PDFService } from '../services/pdfService';
import { getWilayaDetail } from '../services/schoolDirectoryService';
import { ReportRow, Teacher, InstitutionSettings, SavedReport, DaySummaryStats, RoutingType } from '../types/reports';
import { cleanSchoolName, formatSchoolWithCommune, formatOfficialRankTitle, isDefaultFallbackLabRank, isGenericLabRolePlaceholder, normalizeLabSignersList, replaceDefaultAndLegacyLabRanks, resolveActiveLabRank } from '../lib/utils';
import { usePdfPreview } from '../context/PdfPreviewContext';
import { usePrintSettings } from '../context/PrintSettingsContext';
import { ExperimentPreset } from '../data/labExperimentPresets';
import {
  buildDailyReportArchiveHtml,
  normalizeDailyReportRows,
  selectPreferredDailyReport,
} from '../utils/reportsArchiveUtils';
import * as XLSX from 'xlsx';

export function useDailyReport() {
  const { schoolId, academicYear, jobTitle } = useSchool();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const initialTabParam = searchParams.get('tab');
  const initialDateParam = searchParams.get('date');
  const initialIdParam = searchParams.get('id');
  const initialStateReport = ((location.state as { reportData?: SavedReport } | null)?.reportData) || null;
  const { openPdfPreview } = usePdfPreview();
  const { openPrintPreview } = usePrintSettings();
  const { timeSlots, loading: loadingTimeSlots } = useTimeSlots();
  const [isTimeManagerOpen, setIsTimeManagerOpen] = useState(false);
  const [pickerState, setPickerState] = useState<{ isOpen: boolean; rowId: number | null }>({
    isOpen: false,
    rowId: null
  });
  const [resourcePickerState, setResourcePickerState] = useState<{ isOpen: boolean; rowId: number | null }>({
    isOpen: false,
    rowId: null
  });
  const [isPresetModalOpen, setIsPresetModalOpen] = useState(false);
  const [presetTargetRowId, setPresetTargetRowId] = useState<number | null>(null);

  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [activeTab, setActiveTab] = useState<'new' | 'history'>(() =>
    initialTabParam === 'history' ? 'history' : 'new'
  );
  const [date, setDate] = useState(() =>
    initialStateReport?.date ||
    (initialDateParam && /^\d{4}-\d{2}-\d{2}$/.test(initialDateParam)
      ? initialDateParam
      : new Date().toISOString().split('T')[0])
  );
  const [loadedReportId, setLoadedReportId] = useState<string | null>(
    () => initialStateReport?.id || initialIdParam || null
  );
  const loadedReportDateRef = useRef<string | null>(initialStateReport?.date || initialDateParam || null);
  const [reportNumber, setReportNumber] = useState<string>('');

  // Routing ladder and administrative metadata
  const [docRouting, setDocRouting] = useState<RoutingType>('hierarchical_nazir');
  const [docDepartment, setDocDepartment] = useState('مخبر العلوم الفيزيائية و العلوم الطبيعية');
  const [docAcademicYear, setDocAcademicYear] = useState(() => academicYear || '2026/2027');

  useEffect(() => {
    if (academicYear) {
      setDocAcademicYear(academicYear);
    }
  }, [academicYear]);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'history' || tabParam === 'new') {
      setActiveTab(tabParam);
    }
    const dateParam = searchParams.get('date');
    const idParam = searchParams.get('id');
    const stateReport = ((location.state as { reportData?: SavedReport } | null)?.reportData) || null;

    if (stateReport && stateReport.date) {
      applyLoadedReportData(stateReport, stateReport.id);
      setDate(stateReport.date);
      setActiveTab('new');
      setIsLoading(false);
      return;
    }

    if (idParam && idParam !== loadedReportId) {
      if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
        setDate(dateParam);
      }
      setActiveTab('new');
      setIsLoading(true);
      void fetchReportForDate(dateParam || date, idParam).finally(() => setIsLoading(false));
      return;
    }

    if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) && dateParam !== date) {
      setDate(dateParam);
      setActiveTab('new');
      setIsLoading(true);
      void fetchReportForDate(dateParam, idParam).finally(() => setIsLoading(false));
    }
  }, [searchParams, location.state]);
  const [docLocation, setDocLocation] = useState('');
  const [docSender, setDocSender] = useState(() => resolveActiveLabRank(jobTitle));
  const [docRecipient, setDocRecipient] = useState('السيد: مدير المؤسسة — تحت إشراف السيد: الناظر');
  const [docSigners, setDocSigners] = useState<string[]>(() => [
    resolveActiveLabRank(jobTitle),
    'الناظر',
    'المدير'
  ]);

  // Special mode: Days without practical activities (يوم بدون نشاطات تطبيقية)
  const [noActivities, setNoActivities] = useState<boolean>(false);
  const [noActivitiesReason, setNoActivitiesReason] = useState<string>(
    'أعمال الصيانة الدورية وتنظيم وتصنيف عتاد المخبر وتحضير المحاليل والتجارب'
  );

  const [rows, setRows] = useState<ReportRow[]>([
    { id: 1, teacher: '', teacherSubject: '', time: '', class: '', activityType: 'عملي', activityTitle: '', equipment: '', notes: '' },
    { id: 2, teacher: '', teacherSubject: '', time: '', class: '', activityType: 'عملي', activityTitle: '', equipment: '', notes: '' },
    { id: 3, teacher: '', teacherSubject: '', time: '', class: '', activityType: 'عملي', activityTitle: '', equipment: '', notes: '' },
  ]);
  const [labNotes, setLabNotes] = useState('');
  const [supervisorNotes, setSupervisorNotes] = useState('');
  const [directorNotes, setDirectorNotes] = useState('');
  const [institution, setInstitution] = useState<InstitutionSettings | null>(null);
  const [history, setHistory] = useState<SavedReport[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [signature, setSignature] = useState<string | null>(null);
  const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
  const signatureCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Drawing signature helpers
  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = signatureCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.beginPath();
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = signatureCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = ('touches' in e) ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1e293b';

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const clearSignature = () => {
    const canvas = signatureCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const saveSignature = () => {
    const canvas = signatureCanvasRef.current;
    if (canvas) {
      setSignature(canvas.toDataURL());
      setIsSignatureModalOpen(false);
    }
  };

  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTargetReportId, setDeleteTargetReportId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [copySuccessMessage, setCopySuccessMessage] = useState<string | null>(null);

  // Routing Ladder configuration
  const handleSetRouting = (type: RoutingType, customSender?: string) => {
    setDocRouting(type);
    let recipientText: string;
    let signersList: string[];

    const activeRank = resolveActiveLabRank(jobTitle, customSender);
    const currentSender = customSender || docSender || activeRank;
    const baseSender = replaceDefaultAndLegacyLabRanks(currentSender.split('/')[0].trim(), activeRank);

    switch (type) {
      case 'hierarchical_nazir':
        recipientText = 'السيد: مدير المؤسسة — تحت إشراف السيد: الناظر';
        signersList = [baseSender, 'الناظر', 'مدير المؤسسة'];
        break;
      case 'hierarchical_cpe':
        recipientText = 'السيد: مدير المؤسسة — تحت إشراف السيد: المستشار الرئيسي للتربية';
        signersList = [baseSender, 'مستشار التربية', 'مدير المؤسسة'];
        break;
      case 'direct':
      default:
        recipientText = 'السيد: مدير المؤسسة (المسؤول المباشر)';
        signersList = [baseSender, 'مدير المؤسسة'];
        break;
    }

    setDocRecipient(recipientText);
    setDocSigners(signersList);
  };

  // Keep sender and signature bar synchronized whenever Settings rank changes
  useEffect(() => {
    const activeRank = resolveActiveLabRank(jobTitle);
    setDocSender((prev) =>
      !prev || isGenericLabRolePlaceholder(prev) || isDefaultFallbackLabRank(prev) || prev !== activeRank
        ? activeRank
        : prev
    );
    setDocSigners((prev) => {
      if (!prev || prev.length === 0) return [activeRank, 'الناظر', 'مدير المؤسسة'];
      const updated = normalizeLabSignersList(prev, activeRank);
      if (updated[0] && updated[0] !== activeRank && !updated[0].includes('مدير') && !updated[0].includes('ناظر')) {
        updated[0] = activeRank;
      }
      return updated;
    });
    setInstitution((prev) => (prev ? { ...prev, jobTitle: activeRank } : prev));
  }, [jobTitle]);

  useEffect(() => {
    const fetchInitialData = async () => {
      const activeSettingsRank = resolveActiveLabRank(jobTitle);
      if (!auth.currentUser) {
        setInstitution((prev) => prev || {
          directorate: '',
          school: '',
          commune: '',
          address: '',
          jobTitle: activeSettingsRank
        });
        setDocSender(activeSettingsRank);
        setDocSigners([activeSettingsRank, 'الناظر', 'مدير المؤسسة']);
        setIsLoading(false);
        return;
      }
      
      setIsLoading(true);
      try {
        const settingsRef = doc(db, 'settings', auth.currentUser.uid);
        const settingsSnap = await getDoc(settingsRef);
        if (settingsSnap.exists()) {
          const data = settingsSnap.data();
          
          let directorateName = data.directorateName || data.directorate || '';
          let schoolName = data.schoolName || data.school || '';

          if (!data.directorateName && data.directorate) {
            try {
              const dirData = await getWilayaDetail(data.directorate);
              if (dirData) {
                directorateName = dirData.name;
                
                if (data.commune && data.cycle && data.school) {
                  const commune = dirData.communes[data.commune];
                  if (commune) {
                    const school = commune.cycles[data.cycle]?.find((s) => s.code === data.school);
                    if (school) {
                      schoolName = `${school.name} - ${commune.name}`;
                    }
                  }
                }
              }
            } catch (err) {
              console.error('Error fetching school lookup data:', err);
            }
          }

          const communeName = data.communeName || data.commune || '';
          const defaultJob = resolveActiveLabRank(jobTitle, data.jobTitle);

          setInstitution({
            directorate: directorateName,
            school: formatSchoolWithCommune(cleanSchoolName(schoolName), communeName),
            commune: communeName,
            address: data.address || '',
            jobTitle: defaultJob
          });

          setDocLocation(communeName);
          setDocSender(defaultJob);
          setDocSigners([defaultJob, 'الناظر', 'مدير المؤسسة']);
        } else {
          setInstitution({
            directorate: '',
            school: '',
            commune: '',
            address: '',
            jobTitle: activeSettingsRank
          });
          setDocLocation('');
          setDocSender(activeSettingsRank);
          setDocSigners([activeSettingsRank, 'الناظر', 'مدير المؤسسة']);
        }

        if (initialStateReport && (!initialDateParam || initialStateReport.date === initialDateParam)) {
          applyLoadedReportData(initialStateReport, initialStateReport.id);
        } else {
          await fetchReportForDate(date, initialIdParam);
        }
      } catch (error) {
        console.error('Error fetching initial data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialData();
  }, [schoolId, jobTitle]);

  useEffect(() => {
    if (!auth.currentUser || !schoolId || schoolId === 'school_001') return;
    const q = query(getUserCollection(schoolId, 'teachers'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ 
        id: doc.id, 
        name: doc.data().name,
        subject: doc.data().subject,
        rank: doc.data().rank
      } as Teacher));
      setTeachers(items);
    }, (error) => {
      console.warn('useDailyReport teachers listener notice:', error?.code || error?.message);
    });
    return () => unsubscribe();
  }, [schoolId]);

  const historyRef = useRef<SavedReport[]>([]);

  useEffect(() => {
    if (auth.currentUser && schoolId && schoolId !== 'school_001') {
      setIsLoadingHistory(true);
      const q = query(
        getUserCollection(schoolId, 'daily_reports'),
        orderBy('date', 'desc')
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const reports = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as SavedReport[];
        historyRef.current = reports;
        setHistory(reports);
        setIsLoadingHistory(false);

        // If currently on an unsaved date or reportNumber is outdated, assign the true next sequential number
        const existingForDate = reports.find(r => r.date === date);
        if (!existingForDate && reports.length > 0) {
          const calculatedNext = getNextReportNumberFromList(reports);
          setReportNumber(prev => {
            const prevNum = parseInt(String(prev || '0').replace(/[^\d]/g, ''), 10);
            const nextNum = parseInt(calculatedNext, 10);
            if (!prev || isNaN(prevNum) || prevNum < nextNum) {
              return calculatedNext;
            }
            return prev;
          });
        }
      }, (error) => {
        console.warn('useDailyReport history listener notice:', error?.code || error?.message);
        setIsLoadingHistory(false);
      });

      return () => unsubscribe();
    }
  }, [schoolId, date]);

  const getNextReportNumberFromList = (list: SavedReport[]): string => {
    if (!list || list.length === 0) return '01';
    let max = 0;
    for (const r of list) {
      const raw = String(r.reportNumber || '').replace(/[^\d]/g, '');
      const parsed = parseInt(raw, 10);
      if (!isNaN(parsed) && parsed > max) {
        max = parsed;
      }
    }
    return (max + 1).toString().padStart(2, '0');
  };

  const generateNextReportNumber = async (reportsList?: SavedReport[]): Promise<string> => {
    let maxNumber = 0;

    // 1. Scan memory history first if available
    const listToCheck = (reportsList && reportsList.length > 0) ? reportsList : history;
    if (listToCheck && listToCheck.length > 0) {
      for (const rep of listToCheck) {
        const raw = String(rep.reportNumber || '').replace(/[^\d]/g, '');
        const num = parseInt(raw, 10);
        if (!isNaN(num) && num > maxNumber) {
          maxNumber = num;
        }
      }
    }

    if (!auth.currentUser || !schoolId) {
      return (maxNumber > 0 ? (maxNumber + 1).toString().padStart(2, '0') : '01');
    }
    
    try {
      // 2. Query all daily reports for this user from Firestore to scan all existing report numbers
      const reportsRef = getUserCollection(schoolId, 'daily_reports');
      const q = query(
        reportsRef,
        where('createdBy', '==', auth.currentUser.uid)
      );
      
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        snapshot.docs.forEach(docSnap => {
          const data = docSnap.data();
          const raw = String(data.reportNumber || '').replace(/[^\d]/g, '');
          const num = parseInt(raw, 10);
          if (!isNaN(num) && num > maxNumber) {
            maxNumber = num;
          }
        });
      }
      
      const nextNumber = (maxNumber + 1).toString().padStart(2, '0');
      return nextNumber;
    } catch (error) {
      console.error('Error generating report number:', error);
      return (maxNumber > 0 ? (maxNumber + 1).toString().padStart(2, '0') : '01');
    }
  };

  const getDayName = (dateString: string) => {
    const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    if (!dateString) return '';
    const parts = dateString.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const d = new Date(year, month, day);
      return days[d.getDay()] || '';
    }
    const d = new Date(dateString);
    return isNaN(d.getTime()) ? '' : (days[d.getDay()] || '');
  };

  const applyLoadedReportData = (
    reportData: Partial<SavedReport> & { signature?: string | null },
    reportDocId?: string | null
  ) => {
    if (reportData.date) {
      setDate(reportData.date);
      loadedReportDateRef.current = reportData.date;
    }
    setLoadedReportId(reportDocId || reportData.id || null);
    setReportNumber(reportData.reportNumber || '');
    if (reportData.routing) setDocRouting(reportData.routing);
    if (reportData.department) setDocDepartment(reportData.department);
    if (reportData.academicYear) setDocAcademicYear(reportData.academicYear);
    if (reportData.location) setDocLocation(reportData.location);
    if (reportData.sender) setDocSender(formatOfficialRankTitle(reportData.sender));
    if (reportData.recipient) setDocRecipient(String(reportData.recipient).replace(/ناظر\s*الدروس/g, 'الناظر'));

    if (reportData.signers) {
      const sanitizedSigners = reportData.signers.map((s: string, idx: number) => {
        if (idx === 0) return formatOfficialRankTitle(s);
        if (s.includes('تحت إشراف ناظر') || s.includes('ناظر')) return 'الناظر';
        if (s.includes('مدير المؤسسة') || s.includes('المدير')) return 'مدير المؤسسة';
        return s;
      });
      setDocSigners(sanitizedSigners);
    } else {
      handleSetRouting(reportData.routing || 'hierarchical_nazir');
    }

    if (reportData.noActivities !== undefined) {
      setNoActivities(Boolean(reportData.noActivities));
      if (reportData.noActivitiesReason) {
        setNoActivitiesReason(reportData.noActivitiesReason);
      }
    } else {
      setNoActivities(false);
    }

    if (reportData.signature !== undefined) {
      setSignature(reportData.signature || null);
    }

    const fetchedRows = normalizeDailyReportRows(reportData.rows);
    setRows(
      fetchedRows.length > 0
        ? fetchedRows
        : [
            { id: 1, teacher: '', teacherSubject: '', time: '', class: '', activityType: 'عملي', activityTitle: '', equipment: '', notes: '' },
            { id: 2, teacher: '', teacherSubject: '', time: '', class: '', activityType: 'عملي', activityTitle: '', equipment: '', notes: '' }
          ]
    );
    setLabNotes(reportData.labNotes || '');
    setSupervisorNotes(reportData.supervisorNotes || '');
    setDirectorNotes(reportData.directorNotes || '');
  };

  const fetchReportForDate = async (selectedDate: string, preferredReportId?: string | null) => {
    if (!auth.currentUser || !schoolId) return;

    try {
      const reportsRef = getUserCollection(schoolId, 'daily_reports');
      let matchedReport: SavedReport | null = null;

      // 1. Direct lookup by document ID if provided (most exact)
      if (preferredReportId) {
        try {
          const directSnap = await getDoc(doc(reportsRef, preferredReportId));
          if (directSnap.exists()) {
            matchedReport = { id: directSnap.id, ...directSnap.data() } as SavedReport;
          }
        } catch (err) {
          console.warn('Direct report ID lookup fallback:', err);
        }
      }

      // 2. Single-field equality query on date (avoids composite index issues and works across school members)
      if (!matchedReport && selectedDate) {
        const q = query(reportsRef, where('date', '==', selectedDate));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          const candidates = querySnapshot.docs.map(d => ({ id: d.id, ...d.data() } as SavedReport));
          matchedReport = selectPreferredDailyReport(
            candidates,
            selectedDate,
            auth.currentUser.uid,
            preferredReportId
          );
        }
      }

      // 3. Deterministic ID fallback (${uid}_${date})
      if (!matchedReport && selectedDate) {
        try {
          const fallbackSnap = await getDoc(doc(reportsRef, `${auth.currentUser.uid}_${selectedDate}`));
          if (fallbackSnap.exists()) {
            matchedReport = { id: fallbackSnap.id, ...fallbackSnap.data() } as SavedReport;
          }
        } catch (err) {
          console.warn('Deterministic ID fallback check:', err);
        }
      }

      // 4. In-memory history fallback
      if (!matchedReport && historyRef.current.length > 0) {
        matchedReport = selectPreferredDailyReport(
          historyRef.current,
          selectedDate,
          auth.currentUser.uid,
          preferredReportId
        );
      }

      if (matchedReport) {
        applyLoadedReportData(matchedReport, matchedReport.id);
      } else {
        loadedReportDateRef.current = null;
        setLoadedReportId(null);
        const nextNum = await generateNextReportNumber();
        setReportNumber(nextNum);
        setNoActivities(false);
        setRows([
          { id: 1, teacher: '', teacherSubject: '', time: '', class: '', activityType: 'عملي', activityTitle: '', equipment: '', notes: '' },
          { id: 2, teacher: '', teacherSubject: '', time: '', class: '', activityType: 'عملي', activityTitle: '', equipment: '', notes: '' },
          { id: 3, teacher: '', teacherSubject: '', time: '', class: '', activityType: 'عملي', activityTitle: '', equipment: '', notes: '' },
        ]);
        setLabNotes('');
        setSupervisorNotes('');
        setDirectorNotes('');
        handleSetRouting(docRouting);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'daily_reports');
    }
  };

  const handleDateChange = async (newDate: string) => {
    setDate(newDate);
    setIsLoading(true);
    try {
      await fetchReportForDate(newDate);
    } finally {
      setIsLoading(false);
    }
  };

  const goToToday = () => {
    const today = new Date().toISOString().split('T')[0];
    handleDateChange(today);
  };

  const goToYesterday = () => {
    const d = new Date(date);
    d.setDate(d.getDate() - 1);
    handleDateChange(d.toISOString().split('T')[0]);
  };

  const goToTomorrow = () => {
    const d = new Date(date);
    d.setDate(d.getDate() + 1);
    handleDateChange(d.toISOString().split('T')[0]);
  };

  // Row operations
  const addRow = () => {
    const newId = rows.length > 0 ? Math.max(...rows.map(r => r.id)) + 1 : 1;
    setRows([...rows, { 
      id: newId, 
      teacher: '', 
      teacherSubject: '', 
      time: timeSlots[0] || '', 
      class: '', 
      activityType: 'عملي', 
      activityTitle: '', 
      equipment: '', 
      notes: '' 
    }]);
  };

  const duplicateRow = (id: number) => {
    const index = rows.findIndex(r => r.id === id);
    if (index === -1) return;
    const target = rows[index];
    const newId = rows.length > 0 ? Math.max(...rows.map(r => r.id)) + 1 : 1;
    const newRow: ReportRow = {
      ...target,
      id: newId
    };
    const newRows = [...rows];
    newRows.splice(index + 1, 0, newRow);
    setRows(newRows);
  };

  const removeRow = (id: number) => {
    if (rows.length <= 1) {
      setRows([{ id: 1, teacher: '', teacherSubject: '', time: '', class: '', activityType: 'عملي', activityTitle: '', equipment: '', notes: '' }]);
      return;
    }
    setRows(rows.filter(r => r.id !== id));
  };

  const deleteRow = removeRow;

  const clearAllRows = () => {
    setRows([
      { id: 1, teacher: '', teacherSubject: '', time: '', class: '', activityType: 'عملي', activityTitle: '', equipment: '', notes: '' },
      { id: 2, teacher: '', teacherSubject: '', time: '', class: '', activityType: 'عملي', activityTitle: '', equipment: '', notes: '' },
      { id: 3, teacher: '', teacherSubject: '', time: '', class: '', activityType: 'عملي', activityTitle: '', equipment: '', notes: '' },
    ]);
  };

  const updateRow = (id: number, field: keyof ReportRow, value: string) => {
    setRows(rows.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const moveRow = (id: number, direction: 'up' | 'down') => {
    const index = rows.findIndex(r => r.id === id);
    if (index === -1) return;
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === rows.length - 1) return;

    const newRows = [...rows];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newRows[index], newRows[targetIndex]] = [newRows[targetIndex], newRows[index]];
    setRows(newRows);
  };

  // Toggle "No practical activities" mode
  const toggleNoActivities = (enable: boolean) => {
    setNoActivities(enable);
  };

  // Copy from previous saved report
  const copyFromPreviousReport = async () => {
    if (!auth.currentUser || !schoolId) return false;
    try {
      const q = query(
        getUserCollection(schoolId, 'daily_reports'),
        orderBy('date', 'desc'),
        limit(10)
      );
      const snap = await getDocs(q);
      const otherDocs = snap.docs.filter(d => d.data().date !== date);
      const otherDoc =
        otherDocs.find(d => d.data().createdBy === auth.currentUser?.uid) || otherDocs[0];
      if (!otherDoc) {
        setCopySuccessMessage('لم يتم العثور على تقرير سابق لنسخه.');
        setTimeout(() => setCopySuccessMessage(null), 3500);
        return false;
      }

      const prevData = otherDoc.data();
      if (prevData.rows && prevData.rows.length > 0) {
        const prevRows = prevData.rows as Array<Partial<ReportRow> & { activity?: string }>;
        const copied = prevRows.map((r, i: number) => ({
          id: i + 1,
          teacher: r.teacher || '',
          teacherSubject: r.teacherSubject || '',
          time: r.time || '',
          class: r.class || '',
          activityType: r.activityType || 'عملي',
          activityTitle: r.activityTitle || r.activity || '',
          equipment: r.equipment || '',
          notes: r.notes || ''
        }));
        setRows(copied);
      }
      if (prevData.labNotes) setLabNotes(prevData.labNotes);
      if (prevData.routing) setDocRouting(prevData.routing);
      if (prevData.recipient) setDocRecipient(prevData.recipient);
      if (prevData.signers) setDocSigners(prevData.signers);
      if (prevData.department) setDocDepartment(prevData.department);
      if (prevData.academicYear) setDocAcademicYear(prevData.academicYear);
      if (prevData.location) setDocLocation(prevData.location);
      if (prevData.noActivities !== undefined) setNoActivities(Boolean(prevData.noActivities));

      setCopySuccessMessage(`تم نسخ بيانات التقرير بنجاح من تاريخ (${prevData.date})`);
      setTimeout(() => setCopySuccessMessage(null), 4000);
      return true;
    } catch (err) {
      console.error('Error copying previous report:', err);
      return false;
    }
  };

  // Experiment presets application
  const applyExperimentPreset = (rowId: number, preset: ExperimentPreset) => {
    setRows(prev => prev.map(r => {
      if (r.id !== rowId) return r;
      return {
        ...r,
        activityTitle: preset.title,
        activityType: preset.activityType,
        equipment: preset.equipment,
        notes: r.notes ? `${r.notes} | ${preset.notes}` : preset.notes,
        teacherSubject: r.teacherSubject || preset.subject
      };
    }));
    setIsPresetModalOpen(false);
  };

  const addPresetAsNewRow = (preset: ExperimentPreset) => {
    const newId = rows.length > 0 ? Math.max(...rows.map(r => r.id)) + 1 : 1;
    const newRow: ReportRow = {
      id: newId,
      teacher: '',
      teacherSubject: preset.subject,
      time: timeSlots[0] || '',
      class: '',
      activityType: preset.activityType,
      activityTitle: preset.title,
      equipment: preset.equipment,
      notes: preset.notes
    };
    setRows(prev => [...prev, newRow]);
    setIsPresetModalOpen(false);
  };

  const addActivityRequestAsRow = (rowInput: Omit<ReportRow, 'id'>) => {
    setNoActivities(false);
    setRows(prev => {
      const emptyIdx = prev.findIndex(
        r => !r.teacher.trim() && !r.activityTitle.trim() && !r.equipment.trim()
      );
      if (emptyIdx !== -1) {
        return prev.map((r, idx) => (idx === emptyIdx ? { ...rowInput, id: r.id } : r));
      }
      const newId = prev.length > 0 ? Math.max(...prev.map(r => r.id)) + 1 : 1;
      return [...prev, { ...rowInput, id: newId }];
    });
  };

  // Notes appending helpers
  const appendLabNote = (text: string) => {
    setLabNotes(prev => prev ? `${prev}\n• ${text}` : `• ${text}`);
  };

  const appendSupervisorNote = (text: string) => {
    setSupervisorNotes(prev => prev ? `${prev}\n• ${text}` : `• ${text}`);
  };

  const appendDirectorNote = (text: string) => {
    setDirectorNotes(prev => prev ? `${prev}\n• ${text}` : `• ${text}`);
  };

  // Day summary stats
  const stats: DaySummaryStats = useMemo(() => {
    if (noActivities) {
      return {
        totalSessions: 0,
        distinctTeachersCount: 0,
        distinctClassesCount: 0,
        distinctTeachers: [],
        distinctClasses: [],
        practicalCount: 0,
        simulationCount: 0,
        exaoCount: 0,
        virtualCount: 0
      };
    }

    const validRows = rows.filter(r => (r.teacher && r.teacher.trim()) || (r.activityTitle && r.activityTitle.trim()) || (r.class && r.class.trim()));
    const teachersSet = new Set<string>();
    const classesSet = new Set<string>();
    let practical = 0;
    let simulation = 0;
    let exao = 0;
    let virtualCount = 0;

    validRows.forEach(r => {
      if (r.teacher) teachersSet.add(r.teacher);
      if (r.class) classesSet.add(r.class);
      if (r.activityType === 'عملي') practical++;
      else if (r.activityType === 'محاكاة') simulation++;
      else if (r.activityType === 'EXAO') exao++;
      else if (r.activityType === 'افتراضي') virtualCount++;
    });

    return {
      totalSessions: validRows.length,
      distinctTeachersCount: teachersSet.size,
      distinctClassesCount: classesSet.size,
      distinctTeachers: Array.from(teachersSet),
      distinctClasses: Array.from(classesSet),
      practicalCount: practical,
      simulationCount: simulation,
      exaoCount: exao,
      virtualCount
    };
  }, [rows, noActivities]);

  // Save report
  const handleSave = async (options?: { overrideNoActivities?: boolean }) => {
    if (!auth.currentUser) return;
    setIsSaving(true);
    try {
      const isNoAct = options?.overrideNoActivities !== undefined ? options.overrideNoActivities : noActivities;
      let activeNum = reportNumber;
      if (!activeNum) {
        activeNum = await generateNextReportNumber();
        setReportNumber(activeNum);
      }
      const reportId =
        loadedReportId && loadedReportDateRef.current === date
          ? loadedReportId
          : `${auth.currentUser.uid}_${date}`;
      const defaultReason = 'لا توجد أنشطة تطبيقية مبرمجة لهذا اليوم بالمخبر';
      const reasonToSave = isNoAct ? (noActivitiesReason?.trim() || defaultReason) : '';

      await setDoc(doc(getUserCollection(schoolId, 'daily_reports'), reportId), {
        date,
        reportNumber: activeNum,
        dayName: getDayName(date),
        routing: docRouting,
        department: docDepartment,
        academicYear: docAcademicYear,
        location: docLocation,
        sender: formatOfficialRankTitle(docSender),
        recipient: docRecipient,
        signers: docSigners,
        noActivities: isNoAct,
        noActivitiesReason: reasonToSave,
        rows: isNoAct ? [] : rows,
        labNotes: labNotes?.trim() || '',
        supervisorNotes: supervisorNotes?.trim() || '',
        directorNotes: directorNotes?.trim() || '',
        createdBy: auth.currentUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }, { merge: true });

      loadedReportDateRef.current = date;
      setLoadedReportId(reportId);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'daily_reports');
    } finally {
      setIsSaving(false);
    }
  };

  // Delete current report
  const handleDelete = async () => {
    if (!auth.currentUser) return;
    setIsDeleting(true);
    try {
      const reportId =
        loadedReportId && loadedReportDateRef.current === date
          ? loadedReportId
          : `${auth.currentUser.uid}_${date}`;
      await deleteDoc(doc(getUserCollection(schoolId, 'daily_reports'), reportId));

      loadedReportDateRef.current = null;
      setLoadedReportId(null);
      setRows([
        { id: 1, teacher: '', teacherSubject: '', time: '', class: '', activityType: 'عملي', activityTitle: '', equipment: '', notes: '' },
      ]);
      setNoActivities(false);
      setLabNotes('');
      setSupervisorNotes('');
      setDirectorNotes('');
      setReportNumber(await generateNextReportNumber());
      setShowDeleteConfirm(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'daily_reports');
    } finally {
      setIsDeleting(false);
    }
  };

  // Delete specific history report
  const handleDeleteHistoryReport = async (reportId: string) => {
    if (!schoolId) return;
    try {
      await deleteDoc(doc(getUserCollection(schoolId, 'daily_reports'), reportId));
      setHistory(prev => prev.filter(h => h.id !== reportId));
      setDeleteTargetReportId(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'daily_reports');
    }
  };

  // Generates pure, enhanced official HTML matching the PDF model exactly
  const generateDailyReportHtml = (options?: {
    isBlank?: boolean;
    overrideNoActivities?: boolean;
    reportData?: SavedReport;
  }) => {
    return buildDailyReportArchiveHtml({
      report: options?.reportData,
      isBlank: options?.isBlank,
      overrideNoActivities: options?.overrideNoActivities,
      date,
      reportNumber,
      department: docDepartment,
      academicYear: docAcademicYear,
      location: docLocation,
      sender: docSender,
      signers: docSigners,
      noActivities,
      noActivitiesReason,
      rows,
      labNotes,
      supervisorNotes,
      directorNotes,
      directorate: institution?.directorate,
      schoolName: institution?.school,
      commune: institution?.commune || docLocation,
      jobTitle: jobTitle || institution?.jobTitle,
      signature,
    });
  };

  // Printing & Exporting handlers - opening in the Unified In-App Preview Modal
  const handlePrint = async () => {
    await handleSave();
    const html = generateDailyReportHtml();
    openPrintPreview({
      title: `التقرير اليومي للمخبر - ${date}`,
      subtitle: `السنة الدراسية: ${docAcademicYear} · رقم التقرير: ${reportNumber || '—'}`,
      type: 'custom',
      suggestedOrientation: 'portrait',
      customHtml: html,
      headers: ['#', 'الأستاذ(ة) والمادة', 'التوقيت', 'القسم', 'عنوان النشاط والنوع', 'الأدوات والمواد المستعملة', 'ملاحظات'],
      rows: (noActivities ? [] : rows).map((r, i) => [
        i + 1,
        `${r.teacher || '—'}${r.teacherSubject ? ' (' + r.teacherSubject + ')' : ''}`,
        r.time || '—',
        r.class || '—',
        `${r.activityTitle || '—'}${r.activityType ? ' [' + r.activityType + ']' : ''}`,
        r.equipment || '—',
        r.notes || '—'
      ]),
      summaryCards: [
        { label: 'رقم التقرير', value: reportNumber || '—' },
        { label: 'الحصص المنجزة', value: noActivities ? '0' : String(rows.length) },
        { label: 'تاريخ النشاط', value: date }
      ],
      notes: labNotes || undefined
    });
  };

  const handleExportPDF = async () => {
    await handleSave();
    const resolvedSender = resolveActiveLabRank(jobTitle, docSender, institution?.jobTitle);
    const resolvedSigners = normalizeLabSignersList(docSigners, resolvedSender);
    await PDFService.generateDailyReportPDF({
      date,
      reportNumber,
      department: docDepartment,
      academicYear: docAcademicYear,
      location: docLocation,
      routing: docRouting,
      recipient: docRecipient,
      sender: resolvedSender,
      signers: resolvedSigners,
      noActivities,
      noActivitiesReason,
      schoolInfo: {
        school: institution?.school,
        commune: institution?.commune || docLocation,
        directorate: institution?.directorate,
        laboratory: docDepartment
      },
      observations: {
        labNotes,
        supervisorNotes,
        directorNotes
      },
      rows: noActivities ? [] : rows
    });
  };

  const handleExportWord = async () => {
    await handleSave();
    const resolvedSender = resolveActiveLabRank(jobTitle, docSender, institution?.jobTitle);
    const resolvedSigners = normalizeLabSignersList(docSigners, resolvedSender);
    PDFService.generateDailyReportWord({
      date,
      reportNumber,
      department: docDepartment,
      academicYear: docAcademicYear,
      location: docLocation,
      routing: docRouting,
      recipient: docRecipient,
      sender: resolvedSender,
      signers: resolvedSigners,
      noActivities,
      noActivitiesReason,
      schoolInfo: {
        school: institution?.school,
        commune: institution?.commune || docLocation,
        directorate: institution?.directorate,
        laboratory: docDepartment
      },
      observations: {
        labNotes,
        supervisorNotes,
        directorNotes
      },
      rows: noActivities ? [] : rows
    });
  };

  // Advanced Preview in PdfReviewModal
  const handlePreviewPdf = async () => {
    await handleSave();
    const resolvedSender = resolveActiveLabRank(jobTitle, docSender, institution?.jobTitle);
    const resolvedSigners = normalizeLabSignersList(docSigners, resolvedSender);
    const doc = await PDFService.generateDailyReportPDF({
      date,
      reportNumber,
      department: docDepartment,
      academicYear: docAcademicYear,
      location: docLocation,
      routing: docRouting,
      recipient: docRecipient,
      sender: resolvedSender,
      signers: resolvedSigners,
      noActivities,
      noActivitiesReason,
      schoolInfo: {
        school: institution?.school,
        commune: institution?.commune || docLocation,
        directorate: institution?.directorate,
        laboratory: docDepartment
      },
      observations: {
        labNotes,
        supervisorNotes,
        directorNotes
      },
      rows: noActivities ? [] : rows,
      save: false
    });
    const blob = doc.output('blob');
    openPdfPreview({
      file: new File([blob], `التقرير_اليومي_${date}.pdf`, { type: 'application/pdf' }),
      title: `التقرير اليومي للمخبر - ${getDayName(date)} ${date}`,
      fileName: `daily_report_${date}.pdf`,
      category: 'التقارير اليومية للمخبر',
      date: date,
      reference: reportNumber ? `رقم ${reportNumber}` : undefined,
      description: `سجل الحصص والتجارب المخبرية المنجزة ليوم ${getDayName(date)} ${date} - ${institution?.school || ''}`
    });
  };

  // Blank Form Handlers
  const downloadBlankPDF = async () => {
    const resolvedSender = resolveActiveLabRank(jobTitle, docSender, institution?.jobTitle);
    const resolvedSigners = normalizeLabSignersList(docSigners, resolvedSender);
    await PDFService.generateDailyReportPDF({
      date,
      department: docDepartment,
      academicYear: docAcademicYear,
      location: docLocation,
      routing: docRouting,
      recipient: docRecipient,
      sender: resolvedSender,
      signers: resolvedSigners,
      schoolInfo: {
        school: institution?.school,
        commune: institution?.commune || docLocation,
        directorate: institution?.directorate,
        laboratory: docDepartment
      },
      rows: [],
      isBlank: true,
      save: true
    });
  };

  const downloadBlankWord = () => {
    const resolvedSender = resolveActiveLabRank(jobTitle, docSender, institution?.jobTitle);
    const resolvedSigners = normalizeLabSignersList(docSigners, resolvedSender);
    PDFService.generateDailyReportWord({
      date,
      department: docDepartment,
      academicYear: docAcademicYear,
      location: docLocation,
      routing: docRouting,
      recipient: docRecipient,
      sender: resolvedSender,
      signers: resolvedSigners,
      schoolInfo: {
        school: institution?.school,
        commune: institution?.commune || docLocation,
        directorate: institution?.directorate,
        laboratory: docDepartment
      },
      rows: [],
      isBlank: true
    });
  };

  const printBlankReport = async () => {
    const html = generateDailyReportHtml({ isBlank: true });
    openPrintPreview({
      title: 'استمارة التقرير اليومي للمخبر (نموذج رسمي فارغ)',
      subtitle: `وزارة التربية الوطنية · ${docAcademicYear}`,
      type: 'custom',
      suggestedOrientation: 'portrait',
      customHtml: html,
      headers: ['#', 'الأستاذ(ة) والمادة', 'التوقيت', 'القسم', 'عنوان النشاط والنوع', 'الأدوات والمواد المستعملة', 'ملاحظات'],
      rows: [],
      summaryCards: [
        { label: 'رقم التقرير', value: reportNumber || '—' },
        { label: 'النوع', value: 'استمارة بيضاء للتحرير اليدوي' },
        { label: 'تاريخ الاستخراج', value: date }
      ]
    });
  };

  const printNoActivitiesReport = async () => {
    setNoActivities(true);
    await handleSave({ overrideNoActivities: true });

    const html = generateDailyReportHtml({ overrideNoActivities: true });
    openPrintPreview({
      title: `التقرير اليومي للمخبر (يوم بدون أنشطة تطبيقية) - ${date}`,
      subtitle: `السنة الدراسية: ${docAcademicYear}`,
      type: 'custom',
      suggestedOrientation: 'portrait',
      customHtml: html,
      headers: ['#', 'الأستاذ(ة) والمادة', 'التوقيت', 'القسم', 'عنوان النشاط والنوع', 'الأدوات والمواد المستعملة', 'ملاحظات'],
      rows: [],
      summaryCards: [
        { label: 'رقم التقرير', value: reportNumber || '—' },
        { label: 'الوضعية', value: 'لا توجد نشاطات تطبيقية' },
        { label: 'تاريخ اليوم', value: date }
      ],
      notes: noActivitiesReason || undefined
    });
  };

  const downloadNoActivitiesPDF = async () => {
    setNoActivities(true);
    await handleSave({ overrideNoActivities: true });
    const resolvedSender = resolveActiveLabRank(jobTitle, docSender, institution?.jobTitle);
    await PDFService.generateDailyReportPDF({
      date,
      reportNumber,
      department: docDepartment,
      academicYear: docAcademicYear,
      location: docLocation,
      routing: docRouting,
      recipient: docRecipient,
      sender: resolvedSender,
      signers: [resolvedSender, 'الناظر', 'مدير المؤسسة'],
      noActivities: true,
      noActivitiesReason: noActivitiesReason?.trim() || 'لا توجد أنشطة تطبيقية مبرمجة لهذا اليوم بالمخبر',
      schoolInfo: {
        school: institution?.school,
        commune: institution?.commune || docLocation,
        directorate: institution?.directorate,
        laboratory: docDepartment
      },
      observations: {
        labNotes: labNotes?.trim() || '',
        supervisorNotes: supervisorNotes?.trim() || '',
        directorNotes: directorNotes?.trim() || ''
      },
      rows: []
    });
  };

  const downloadNoActivitiesWord = async () => {
    setNoActivities(true);
    await handleSave({ overrideNoActivities: true });
    const resolvedSender = resolveActiveLabRank(jobTitle, docSender, institution?.jobTitle);
    PDFService.generateDailyReportWord({
      date,
      reportNumber,
      department: docDepartment,
      academicYear: docAcademicYear,
      location: docLocation,
      routing: docRouting,
      recipient: docRecipient,
      sender: resolvedSender,
      signers: [resolvedSender, 'الناظر', 'مدير المؤسسة'],
      noActivities: true,
      noActivitiesReason: noActivitiesReason?.trim() || 'لا توجد أنشطة تطبيقية مبرمجة لهذا اليوم بالمخبر',
      schoolInfo: {
        school: institution?.school,
        commune: institution?.commune || docLocation,
        directorate: institution?.directorate,
        laboratory: docDepartment
      },
      observations: {
        labNotes: labNotes?.trim() || 'تم استغلال اليوم في أعمال الصيانة الدورية وتنظيم وتصنيف عتاد المخبر وتحضير المحاليل والتجارب في ظروف عادية.',
        supervisorNotes,
        directorNotes
      },
      rows: []
    });
  };

  // History operations
  const loadReport = (report: SavedReport) => {
    applyLoadedReportData(report, report.id);
    setActiveTab('new');
  };

  const handlePreviewHistoryReport = async (report: SavedReport) => {
    const resolvedSender = resolveActiveLabRank(jobTitle, report.sender, docSender, institution?.jobTitle);
    const resolvedSigners = normalizeLabSignersList(report.signers || docSigners, resolvedSender);
    const doc = await PDFService.generateDailyReportPDF({
      date: report.date,
      reportNumber: report.reportNumber,
      department: report.department || docDepartment,
      academicYear: report.academicYear || docAcademicYear,
      location: report.location || docLocation,
      routing: report.routing || docRouting,
      recipient: report.recipient || docRecipient,
      sender: resolvedSender,
      signers: resolvedSigners,
      noActivities: report.noActivities,
      noActivitiesReason: report.noActivitiesReason,
      schoolInfo: {
        school: institution?.school,
        commune: institution?.commune || docLocation,
        directorate: institution?.directorate,
        laboratory: report.department || docDepartment
      },
      observations: {
        labNotes: report.labNotes,
        supervisorNotes: report.supervisorNotes,
        directorNotes: report.directorNotes
      },
      rows: report.rows,
      save: false
    });
    const blob = doc.output('blob');
    openPdfPreview({
      file: new File([blob], `التقرير_اليومي_${report.date}.pdf`, { type: 'application/pdf' }),
      title: `التقرير اليومي للمخبر - ${report.date}`,
      fileName: `daily_report_${report.date}.pdf`,
      category: 'أرشيف التقارير اليومية',
      date: report.date,
      reference: report.reportNumber ? `رقم ${report.reportNumber}` : undefined,
      description: `أرشيف التقرير اليومي للمخبر - ${institution?.school || ''}`
    });
  };

  const handleExportHistoryWord = (report: SavedReport) => {
    const resolvedSender = resolveActiveLabRank(jobTitle, report.sender, docSender, institution?.jobTitle);
    const resolvedSigners = normalizeLabSignersList(report.signers || docSigners, resolvedSender);
    PDFService.generateDailyReportWord({
      date: report.date,
      reportNumber: report.reportNumber,
      department: report.department || docDepartment,
      academicYear: report.academicYear || docAcademicYear,
      location: report.location || docLocation,
      routing: report.routing || docRouting,
      recipient: report.recipient || docRecipient,
      sender: resolvedSender,
      signers: resolvedSigners,
      noActivities: report.noActivities,
      noActivitiesReason: report.noActivitiesReason,
      schoolInfo: {
        school: institution?.school,
        commune: institution?.commune || docLocation,
        directorate: institution?.directorate,
        laboratory: report.department || docDepartment
      },
      observations: {
        labNotes: report.labNotes,
        supervisorNotes: report.supervisorNotes,
        directorNotes: report.directorNotes
      },
      rows: report.rows
    });
  };

  const printHistoryReport = async (report: SavedReport) => {
    const html = generateDailyReportHtml({ reportData: report });
    openPrintPreview({
      title: `التقرير اليومي للمخبر - ${report.date}`,
      subtitle: `رقم التقرير: ${report.reportNumber || '—'} · المصلحة: ${report.department || docDepartment}`,
      type: 'custom',
      suggestedOrientation: 'portrait',
      customHtml: html,
      headers: ['#', 'الأستاذ(ة) والمادة', 'التوقيت', 'القسم', 'عنوان النشاط والنوع', 'الأدوات والمواد المستعملة', 'ملاحظات'],
      rows: (report.rows || []).map((r, i: number) => [
        i + 1,
        `${r.teacher || '—'}${r.teacherSubject ? ' (' + r.teacherSubject + ')' : ''}`,
        r.time || '—',
        r.class || '—',
        `${r.activityTitle || '—'}${r.activityType ? ' [' + r.activityType + ']' : ''}`,
        r.equipment || '—',
        r.notes || '—'
      ]),
      summaryCards: [
        { label: 'رقم التقرير', value: report.reportNumber || '—' },
        { label: 'الحصص المنجزة', value: report.noActivities ? '0' : String((report.rows || []).length) },
        { label: 'تاريخ النشاط', value: report.date }
      ],
      notes: report.labNotes || undefined
    });
  };

  const exportHistorySummaryExcel = () => {
    if (history.length === 0) return;
    const officerRank = resolveActiveLabRank(jobTitle, docSender);
    const data = history.map((item, index) => ({
      'الرقم': index + 1,
      'تاريخ التقرير': item.date,
      'اليوم': item.dayName || getDayName(item.date),
      'رقم التقرير': item.reportNumber || '---',
      'الوضعية': item.noActivities ? 'يوم بدون أنشطة تطبيقية' : 'أنشطة مخبرية منجزة',
      'المصلحة': item.department || docDepartment,
      'مكان التحرير': item.location || docLocation,
      'عدد الحصص': item.noActivities ? 0 : (item.rows?.length || 0),
      'الأساتذة الحاضرون': item.noActivities ? '---' : (Array.from(new Set(item.rows?.map(r => r.teacher).filter(Boolean))).join('، ') || '---'),
      'الأقسام': item.noActivities ? '---' : (Array.from(new Set(item.rows?.map(r => r.class).filter(Boolean))).join('، ') || '---'),
      [`ملاحظات ${officerRank}`]: item.labNotes || (item.noActivities ? item.noActivitiesReason : '---'),
      'ملاحظات الناظر': item.supervisorNotes || '---',
      'ملاحظات المدير': item.directorNotes || '---'
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'سجل التقارير اليومية');
    XLSX.writeFile(workbook, `سجل_التقارير_اليومية_للمخبر_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return {
    schoolId,
    navigate,
    timeSlots,
    loadingTimeSlots,
    isTimeManagerOpen, setIsTimeManagerOpen,
    pickerState, setPickerState,
    resourcePickerState, setResourcePickerState,
    isPresetModalOpen, setIsPresetModalOpen,
    presetTargetRowId, setPresetTargetRowId,
    teachers,
    activeTab, setActiveTab,
    date, setDate: handleDateChange,
    reportNumber, setReportNumber,
    docRouting, setDocRouting,
    docDepartment, setDocDepartment,
    docAcademicYear, setDocAcademicYear,
    docLocation, setDocLocation,
    docSender, setDocSender,
    docRecipient, setDocRecipient,
    docSigners, setDocSigners,
    handleSetRouting,
    noActivities, setNoActivities: toggleNoActivities,
    noActivitiesReason, setNoActivitiesReason,
    generateDailyReportHtml,
    rows,
    labNotes, setLabNotes,
    supervisorNotes, setSupervisorNotes,
    directorNotes, setDirectorNotes,
    institution,
    history,
    isSaving,
    signature, setSignature,
    isSignatureModalOpen, setIsSignatureModalOpen,
    signatureCanvasRef,
    isDrawing,
    startDrawing,
    stopDrawing,
    draw,
    clearSignature,
    saveSignature,
    isDeleting, setIsDeleting,
    showDeleteConfirm, setShowDeleteConfirm,
    deleteTargetReportId, setDeleteTargetReportId,
    handleDeleteHistoryReport,
    isLoading,
    isLoadingHistory,
    saveSuccess,
    copySuccessMessage,
    stats,
    generateNextReportNumber,
    fetchReportForDate,
    addRow,
    duplicateRow,
    clearAllRows,
    updateRow,
    deleteRow,
    removeRow,
    moveRow,
    copyFromPreviousReport,
    applyExperimentPreset,
    addPresetAsNewRow,
    addActivityRequestAsRow,
    appendLabNote,
    appendSupervisorNote,
    appendDirectorNote,
    goToToday,
    goToYesterday,
    goToTomorrow,
    handleSave,
    handleDelete,
    handlePrint,
    handlePreviewPdf,
    handleExportPDF,
    handleExportWord,
    downloadBlankPDF,
    downloadBlankWord,
    printBlankReport,
    printNoActivitiesReport,
    downloadNoActivitiesPDF,
    downloadNoActivitiesWord,
    loadReport,
    handlePreviewHistoryReport,
    handleExportHistoryWord,
    printHistoryReport,
    exportHistorySummaryExcel,
    getDayName,
    setRows
  };
}
