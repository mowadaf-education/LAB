import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Search,
  Printer,
  Download,
  Copy,
  Check,
  ArrowLeft,
  Plus,
  Trash2,
  Eye,
  Calendar,
  CheckCircle2,
  Sparkles,
  FolderOpen,
  FileCheck2,
  ScrollText,
  BadgeCheck,
  FileDown,
  Wand2,
  Stamp,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useSchool } from '../context/SchoolContext';
import { useUserRole } from '../context/UserRoleContext';
import { formatSchoolWithCommune, replaceDefaultAndLegacyLabRanks, resolveActiveLabRank } from '../lib/utils';
import { usePdfPreview } from '../context/PdfPreviewContext';
import { usePrintSettings } from '../context/PrintSettingsContext';
import { PageActionsSlot } from '../components/layout/PageActionsSlot';
import { PDFService } from '../services/pdfService';
import { db, auth } from '../firebase';
import { collection, addDoc, getDocs, deleteDoc, doc, serverTimestamp, query, orderBy, where } from 'firebase/firestore';
import SmartDocumentGeneratorModal from '../components/SmartDocumentGeneratorModal';
import { confirmGlobal } from '../context/FeedbackContext';
import {
  AccentColorOption,
  AdminTableRow,
  AdminTemplateItem,
  BorderStyleOption,
  DocCategory,
  DocFormatType,
  FontFamilyOption,
  FontSizeScaleOption,
  LineSpacingOption,
  PaperMarginOption,
  PaperOrientationOption,
  PaperSizeOption,
  RoutingType,
  SavedAdminDoc,
} from '../features/admin-docs/types';
import { getAdministrativeTemplates } from '../features/admin-docs/templates';
import {
  buildAdministrativeDocumentHtml,
  normalizeAdminSearch,
  sanitizeAdminTerm,
} from '../features/admin-docs/documentHtmlBuilder';
import AdminDocEditorModal from '../features/admin-docs/AdminDocEditorModal';

export type {
  DocCategory,
  RoutingType,
  DocFormatType,
  AdminTableRow,
  AdminTemplateItem,
  SavedAdminDoc,
};

export default function AdministrativeDocuments() {
  const navigate = useNavigate();
  const { schoolId, schoolName, directorate, commune, academicYear, jobTitle } = useSchool();
  const { userProfile } = useUserRole();
  const activeLabRank = resolveActiveLabRank(jobTitle, userProfile?.grade);
  const templates = useMemo(() => getAdministrativeTemplates(activeLabRank), [activeLabRank]);
  const country = 'الجمهورية الجزائرية الديمقراطية الشعبية';
  const ministry = 'وزارة التربية الوطنية';
  const { openPdfPreview } = usePdfPreview();
  const { openPrintPreview } = usePrintSettings();

  const [activeTab, setActiveTab] = useState<DocCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<AdminTemplateItem | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isSmartGeneratorOpen, setIsSmartGeneratorOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const [savedDocs, setSavedDocs] = useState<SavedAdminDoc[]>([]);
  const [, setLoadingSaved] = useState(false);

  const [docDate, setDocDate] = useState(new Date().toISOString().split('T')[0]);
  const [docRef, setDocRef] = useState('');
  const [docSender, setDocSender] = useState('');
  const [docRecipient, setDocRecipient] = useState('');
  const [docDepartment, setDocDepartment] = useState('مخبر العلوم الفيزيائية و العلوم الطبيعية');
  const [docAcademicYear, setDocAcademicYear] = useState(() => academicYear || '2026/2027');

  useEffect(() => {
    if (academicYear) {
      setDocAcademicYear(academicYear);
    }
  }, [academicYear]);

  const [docLocation, setDocLocation] = useState(commune || '');
  const [docRouting, setDocRouting] = useState<RoutingType>('hierarchical_nazir');
  const [docSubject, setDocSubject] = useState('');
  const [docContent, setDocContent] = useState('');
  const [docNotes, setDocNotes] = useState('');
  const [docRows, setDocRows] = useState<AdminTableRow[]>([]);
  const [docSigners, setDocSigners] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const [docFormatType, setDocFormatType] = useState<DocFormatType>('correspondence');
  const [showCorrespondenceMeta, setShowCorrespondenceMeta] = useState(true);
  const [showSubject, setShowSubject] = useState(true);
  const [showReference, setShowReference] = useState(true);
  const [showApprovalBox, setShowApprovalBox] = useState(false);
  const [showStampSpace, setShowStampSpace] = useState(true);
  const [paperOrientation, setPaperOrientation] = useState<PaperOrientationOption>('portrait');
  const [paperMargins, setPaperMargins] = useState<PaperMarginOption>('standard');
  const [paperSize, setPaperSize] = useState<PaperSizeOption>('A4');
  const [showBottomReleaseDate, setShowBottomReleaseDate] = useState<boolean>(true);
  const [showTopHeaderDate, setShowTopHeaderDate] = useState<boolean>(false);
  const [fontFamily, setFontFamily] = useState<FontFamilyOption>('amiri');
  const [fontSizeScale, setFontSizeScale] = useState<FontSizeScaleOption>('standard');
  const [lineSpacing, setLineSpacing] = useState<LineSpacingOption>('1.6');
  const [borderStyle, setBorderStyle] = useState<BorderStyleOption>('subtle');
  const [accentColor, setAccentColor] = useState<AccentColorOption>('emerald');
  const [closingFormula, setClosingFormula] = useState<string>('تفضلوا بقبول أسمى عبارات التقدير والاحترام');
  const [docTableHeaders, setDocTableHeaders] = useState<string[]>([]);
  const [editorActiveTab, setEditorActiveTab] = useState<'edit' | 'paper_details' | 'preview'>('edit');
  const [showSplitPreview, setShowSplitPreview] = useState<boolean>(true);
  const [previewZoom, setPreviewZoom] = useState<number>(0.9);

  const [stampGriffeName, setStampGriffeName] = useState<string>(() => userProfile?.name || '');
  const [stampGriffeGrade, setStampGriffeGrade] = useState<string>(() => activeLabRank);
  const [stampServiceSchool, setStampServiceSchool] = useState<string>('');
  const [stampServiceDept, setStampServiceDept] = useState<string>('مخبر العلوم الفيزيائية و العلوم الطبيعية');
  const [includeStampVisualDiagram, setIncludeStampVisualDiagram] = useState<boolean>(true);

  useEffect(() => {
    setStampGriffeGrade(activeLabRank);
  }, [activeLabRank]);

  const handleSelectFormatType = (fmt: DocFormatType) => {
    setDocFormatType(fmt);
    if (fmt === 'voucher_form') {
      setShowCorrespondenceMeta(false);
      setShowApprovalBox(true);
      setBorderStyle('official_double');
      setClosingFormula('بدون عبارة ختامية');
    } else if (fmt === 'minutes_pv') {
      setShowCorrespondenceMeta(false);
      setShowApprovalBox(false);
      setBorderStyle('official_double');
      setClosingFormula('بدون عبارة ختامية');
    } else if (fmt === 'report') {
      setShowCorrespondenceMeta(false);
      setShowApprovalBox(false);
      setBorderStyle('subtle');
      setClosingFormula('وفي انتظار اتخاذ الإجراءات المناسبة، تقبلوا منا أسمى عبارات التقدير');
    } else if (fmt === 'circular_memo') {
      setShowCorrespondenceMeta(false);
      setShowApprovalBox(false);
      setBorderStyle('subtle');
      setClosingFormula('لأجل الإعلام والمتابعة وحسن التنفيذ');
    } else if (fmt === 'certificate') {
      setShowCorrespondenceMeta(false);
      setShowApprovalBox(false);
      setBorderStyle('official_double');
      setClosingFormula('سلمت هذه الشهادة للمعني بناء على طلبه للإدلاء بها واستعمالها في حدود ما يسمح به القانون');
    } else {
      setShowCorrespondenceMeta(true);
      setShowApprovalBox(false);
      setBorderStyle('subtle');
      setClosingFormula('تفضلوا بقبول أسمى عبارات التقدير والاحترام');
    }
  };

  const formattedSchool = formatSchoolWithCommune(schoolName, commune);

  useEffect(() => {
    loadSavedDocuments();
  }, []);

  const sanitizeTerm = (val?: string) => sanitizeAdminTerm(val, activeLabRank);

  const normalizeSavedDoc = (savedDoc: SavedAdminDoc): SavedAdminDoc => ({
    ...savedDoc,
    title: sanitizeTerm(savedDoc.title),
    sender: sanitizeTerm(savedDoc.sender),
    recipient: sanitizeTerm(savedDoc.recipient),
    subject: sanitizeTerm(savedDoc.subject),
    content: sanitizeTerm(savedDoc.content),
    notes: savedDoc.notes ? sanitizeTerm(savedDoc.notes) : savedDoc.notes,
    signers: Array.isArray(savedDoc.signers) ? savedDoc.signers.map(s => sanitizeTerm(s)) : savedDoc.signers
  });

  const loadSavedDocuments = async () => {
    setLoadingSaved(true);
    try {
      const local = localStorage.getItem('local_admin_documents');
      const combined: SavedAdminDoc[] = local ? JSON.parse(local) : [];

      const currentUid = auth.currentUser?.uid;
      if (currentUid) {
        try {
          const q = query(
            collection(db, 'user_admin_documents'),
            where('userId', '==', currentUid),
            orderBy('createdAt', 'desc')
          );
          const snap = await getDocs(q);
          const remote = snap.docs.map(d => ({ id: d.id, ...d.data() } as SavedAdminDoc));
          const ids = new Set(combined.map(d => d.id));
          remote.forEach(r => {
            if (!ids.has(r.id)) combined.push(r);
          });
        } catch {
          // Firestore may be offline or composite index pending
        }
      }

      setSavedDocs(combined.map(normalizeSavedDoc));
    } catch (e) {
      console.warn('Error loading saved documents:', e);
    } finally {
      setLoadingSaved(false);
    }
  };

  const showNotification = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleSetRouting = (type: RoutingType, customSender?: string) => {
    setDocRouting(type);
    let recipientText: string;
    let signersList: string[];

    const currentSender = customSender || docSender;
    const baseSender = currentSender ? replaceDefaultAndLegacyLabRanks(currentSender.split('/')[0].trim(), activeLabRank) : activeLabRank;

    switch (type) {
      case 'hierarchical_nazir':
        recipientText = 'السيد: مدير المؤسسة — تحت إشراف السيد: الناظر';
        signersList = [baseSender, 'تحت إشراف الناظر', 'مدير المؤسسة'];
        break;
      case 'hierarchical_cpe':
        recipientText = 'السيد: مدير المؤسسة — تحت إشراف السيد: المستشار الرئيسي للتربية';
        signersList = [baseSender, 'تحت إشراف المستشار الرئيسي للتربية', 'مدير المؤسسة'];
        break;
      case 'financial':
        recipientText = 'السيد: مدير المؤسسة — عن طريق السيد: المقتصد (المسير المالي)';
        signersList = [baseSender, 'المصالح الاقتصادية (المقتصد)', 'مدير المؤسسة'];
        break;
      case 'direct':
      default:
        recipientText = 'السيد: مدير المؤسسة';
        signersList = [baseSender, 'مدير المؤسسة'];
        break;
    }

    setDocRecipient(recipientText);
    setDocSigners(signersList);
    showNotification(`تم ضبط التوجيه الإداري: ${
      type === 'hierarchical_nazir' ? 'عبر السلّم الإداري (تحت إشراف الناظر)' :
      type === 'hierarchical_cpe' ? 'تحت إشراف مستشار التربية' :
      type === 'financial' ? 'عبر المصالح الاقتصادية' : 'مباشر إلى السيد المدير'
    }`, 'info');
  };

  const handleOpenTemplate = (template: AdminTemplateItem, overrideRouting?: RoutingType) => {
    setSelectedTemplate(template);
    setDocDate(new Date().toISOString().split('T')[0]);
    setDocRef(`مخ/${new Date().getFullYear()}/${Math.floor(100 + Math.random() * 900)}`);
    setDocSender(template.senderDefault);
    const chosenRouting = overrideRouting || template.routingType || 'direct';
    setDocRouting(chosenRouting);

    const baseSender = template.senderDefault ? template.senderDefault.split('/')[0].trim() : activeLabRank;
    if (chosenRouting === 'hierarchical_nazir') {
      setDocRecipient('السيد: مدير المؤسسة — تحت إشراف السيد: الناظر');
      setDocSigners([baseSender, 'تحت إشراف الناظر', 'مدير المؤسسة']);
    } else if (chosenRouting === 'hierarchical_cpe') {
      setDocRecipient('السيد: مدير المؤسسة — تحت إشراف السيد: المستشار الرئيسي للتربية');
      setDocSigners([baseSender, 'تحت إشراف المستشار الرئيسي للتربية', 'مدير المؤسسة']);
    } else if (chosenRouting === 'financial') {
      setDocRecipient('السيد: مدير المؤسسة — عن طريق السيد: المقتصد (المسير المالي)');
      setDocSigners([baseSender, 'المصالح الاقتصادية (المقتصد)', 'مدير المؤسسة']);
    } else {
      setDocRecipient(template.recipientDefault || 'السيد: مدير المؤسسة');
      setDocSigners([...template.signers]);
    }

    setDocDepartment(template.departmentDefault || 'مخبر العلوم الفيزيائية و العلوم الطبيعية');
    setDocAcademicYear(template.academicYearDefault || academicYear || '2026 / 2027');
    setDocLocation(template.locationDefault || commune || '');
    setDocSubject(template.subjectDefault);
    setDocContent(template.contentDefault);
    setDocNotes(template.notesDefault || '');
    setDocRows(template.defaultRows ? JSON.parse(JSON.stringify(template.defaultRows)) : []);
    setDocTableHeaders(template.tableHeaders ? [...template.tableHeaders] : ['الرقم', 'البيان والتسمية', 'الكمية', 'الملاحظات']);

    const fmt = template.formatType || (template.category === 'minutes' ? 'minutes_pv' : template.category === 'forms' ? 'voucher_form' : template.category === 'reports' ? 'report' : 'correspondence');
    setDocFormatType(fmt);
    setShowCorrespondenceMeta(template.showCorrespondenceMeta !== undefined ? template.showCorrespondenceMeta : (fmt === 'correspondence'));
    setShowSubject(template.showSubject !== undefined ? template.showSubject : true);
    setShowReference(template.showReference !== undefined ? template.showReference : true);
    setShowApprovalBox(template.showApprovalBox !== undefined ? template.showApprovalBox : (fmt === 'voucher_form' || template.category === 'forms'));
    setShowStampSpace(template.showStampSpace !== undefined ? template.showStampSpace : true);
    setPaperOrientation(template.orientationDefault || 'portrait');
    setPaperMargins('standard');
    setPaperSize('A4');
    setShowBottomReleaseDate(true);
    setShowTopHeaderDate(false);
    setFontFamily('amiri');
    setFontSizeScale('standard');
    setLineSpacing('1.6');
    setBorderStyle(fmt === 'minutes_pv' || fmt === 'voucher_form' ? 'official_double' : 'subtle');
    setAccentColor('emerald');
    setClosingFormula(template.closingFormulaDefault || (fmt === 'correspondence' ? 'تفضلوا بقبول أسمى عبارات التقدير والاحترام' : 'بدون عبارة ختامية'));

    if (template.id.includes('stamp') || template.id.includes('griffe') || template.subjectDefault.includes('ختم')) {
      const rawSender = template.senderDefault || '';
      const namePart = rawSender.includes('/') ? rawSender.split('/')[0].trim() : rawSender;
      const baseName = namePart && !namePart.includes('الملحق') && !namePart.includes('الموظف') && !namePart.includes('المسؤول') ? namePart : (userProfile?.name || '');
      setStampGriffeName(baseName);
      setStampGriffeGrade(activeLabRank);
      setStampServiceSchool(formattedSchool || '');
      setStampServiceDept(template.departmentDefault || 'مخبر العلوم الفيزيائية و العلوم الطبيعية');
      setIncludeStampVisualDiagram(true);
    } else {
      setStampGriffeName(template.senderDefault ? template.senderDefault.split('/')[0].trim() : '');
      setStampGriffeGrade(activeLabRank);
      setStampServiceSchool(formattedSchool || '');
      setStampServiceDept(template.departmentDefault || 'مخبر العلوم الفيزيائية و العلوم الطبيعية');
      setIncludeStampVisualDiagram(false);
    }

    setEditorActiveTab('edit');
    setIsEditorOpen(true);
  };

  const handleOpenSavedDoc = (savedDoc: SavedAdminDoc) => {
    const parentTpl = templates.find(t => t.id === savedDoc.templateId) || {
      id: savedDoc.templateId || 'custom',
      category: (savedDoc.category as AdminTemplateItem['category']) || 'requests',
      formatType: savedDoc.formatType || 'correspondence',
      title: savedDoc.title,
      subTitle: 'وثيقة إدارية محفوظة',
      tag: 'وثيقة مخصصة',
      routingType: (savedDoc.routing as RoutingType) || 'direct',
      recipientDefault: savedDoc.recipient,
      senderDefault: savedDoc.sender,
      departmentDefault: savedDoc.department || 'مخبر العلوم الفيزيائية و العلوم الطبيعية',
      academicYearDefault: savedDoc.academicYear || '2026 / 2027',
      locationDefault: savedDoc.location || '',
      subjectDefault: savedDoc.subject,
      contentDefault: savedDoc.content,
      notesDefault: savedDoc.notes,
      hasTable: Boolean(savedDoc.rows && savedDoc.rows.length > 0),
      tableHeaders: savedDoc.tableHeaders || ['الرقم', 'البيان والتعيين', 'الكمية / المواصفة', 'الملاحظات'],
      defaultRows: savedDoc.rows,
      signers: savedDoc.signers
    };

    const normalizedDoc = normalizeSavedDoc(savedDoc);
    setSelectedTemplate(parentTpl);
    setDocDate(normalizedDoc.date || new Date().toISOString().split('T')[0]);
    setDocRef(normalizedDoc.reference || '');
    setDocSender(normalizedDoc.sender || '');
    setDocRecipient(normalizedDoc.recipient || '');
    setDocDepartment(normalizedDoc.department || 'مخبر العلوم الفيزيائية و العلوم الطبيعية');
    setDocAcademicYear(normalizedDoc.academicYear || '2026 / 2027');
    setDocLocation(normalizedDoc.location || commune || '');
    setDocRouting((normalizedDoc.routing as RoutingType) || 'direct');
    setDocSubject(normalizedDoc.subject || '');
    setDocContent(normalizedDoc.content || '');
    setDocNotes(normalizedDoc.notes || '');
    setDocRows(normalizedDoc.rows || []);
    setDocSigners(normalizedDoc.signers || [activeLabRank, 'مدير المؤسسة']);
    setDocTableHeaders(normalizedDoc.tableHeaders || parentTpl.tableHeaders || ['الرقم', 'البيان والتعيين', 'الكمية / المواصفة', 'الملاحظات']);

    const fmt = savedDoc.formatType || parentTpl.formatType || 'correspondence';
    setDocFormatType(fmt);
    setShowCorrespondenceMeta(savedDoc.showCorrespondenceMeta !== undefined ? savedDoc.showCorrespondenceMeta : (fmt === 'correspondence'));
    setShowSubject(savedDoc.showSubject !== undefined ? savedDoc.showSubject : true);
    setShowReference(savedDoc.showReference !== undefined ? savedDoc.showReference : true);
    setShowApprovalBox(savedDoc.showApprovalBox !== undefined ? savedDoc.showApprovalBox : false);
    setShowStampSpace(savedDoc.showStampSpace !== undefined ? savedDoc.showStampSpace : true);
    setPaperOrientation(savedDoc.paperOrientation || 'portrait');
    setPaperMargins(savedDoc.paperMargins || 'standard');
    setPaperSize(savedDoc.paperSize || 'A4');
    setShowBottomReleaseDate(savedDoc.showBottomReleaseDate !== undefined ? savedDoc.showBottomReleaseDate : true);
    setShowTopHeaderDate(savedDoc.showTopHeaderDate !== undefined ? savedDoc.showTopHeaderDate : false);
    setFontFamily(savedDoc.fontFamily || 'amiri');
    setFontSizeScale(savedDoc.fontSizeScale || 'standard');
    setLineSpacing(savedDoc.lineSpacing || '1.6');
    setBorderStyle(savedDoc.borderStyle || 'subtle');
    setAccentColor(savedDoc.accentColor || 'emerald');
    setClosingFormula(savedDoc.closingFormula || 'بدون عبارة ختامية');

    if (savedDoc.templateId.includes('stamp') || savedDoc.templateId.includes('griffe') || (savedDoc.subject && savedDoc.subject.includes('ختم'))) {
      const rawSender = savedDoc.sender || '';
      const namePart = rawSender.includes('/') ? rawSender.split('/')[0].trim() : rawSender;
      const baseName = namePart && !namePart.includes('الملحق') && !namePart.includes('الموظف') && !namePart.includes('المسؤول') ? namePart : (userProfile?.name || '');
      setStampGriffeName(baseName);
      setStampGriffeGrade(activeLabRank);
      setStampServiceSchool(formattedSchool || '');
      setStampServiceDept(savedDoc.department || 'مخبر العلوم الفيزيائية و العلوم الطبيعية');
      setIncludeStampVisualDiagram(true);
    } else {
      setStampGriffeName(savedDoc.sender ? savedDoc.sender.split('/')[0].trim() : '');
      setStampGriffeGrade(activeLabRank);
      setStampServiceSchool(formattedSchool || '');
      setStampServiceDept(savedDoc.department || 'مخبر العلوم الفيزيائية و العلوم الطبيعية');
      setIncludeStampVisualDiagram(false);
    }

    setEditorActiveTab('edit');
    setIsEditorOpen(true);
  };

  const handleDeleteSavedDoc = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const confirmed = await confirmGlobal({
      title: 'حذف الوثيقة المحفوظة',
      message: 'هل أنت متأكد من حذف هذه الوثيقة المحفوظة؟',
      confirmLabel: 'حذف الوثيقة',
      tone: 'danger'
    });
    if (!confirmed) return;

    try {
      const updated = savedDocs.filter(d => d.id !== id);
      setSavedDocs(updated);
      localStorage.setItem('local_admin_documents', JSON.stringify(updated));

      try {
        await deleteDoc(doc(db, 'user_admin_documents', id));
      } catch {
        // Ignore offline remote delete failure
      }

      showNotification('تم حذف الوثيقة بنجاح من الأرشيف', 'info');
    } catch (err) {
      console.error('Error deleting doc:', err);
    }
  };

  const handleAddRow = () => {
    const nextNum = (docRows.length + 1).toString();
    const headers = docTableHeaders.length > 0 ? docTableHeaders : (selectedTemplate?.tableHeaders || ['الرقم', 'البيان', 'المرجع', 'الكمية']);
    const hasFive = headers.length >= 5;
    setDocRows([...docRows, { col1: nextNum, col2: '', col3: '', col4: '', ...(hasFive ? { col5: '' } : {}) }]);
  };

  const handleRemoveRow = (index: number) => {
    setDocRows(docRows.filter((_, i) => i !== index));
  };

  const handleUpdateRow = (index: number, field: 'col1' | 'col2' | 'col3' | 'col4' | 'col5', val: string) => {
    const newRows = [...docRows];
    newRows[index] = { ...newRows[index], [field]: val };
    setDocRows(newRows);
  };

  const handleSaveDocument = async () => {
    if (!selectedTemplate) return;
    setIsSaving(true);
    try {
      const newDoc: SavedAdminDoc = {
        id: `doc_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        templateId: selectedTemplate.id,
        title: selectedTemplate.title,
        category: selectedTemplate.category,
        formatType: docFormatType,
        date: docDate,
        reference: docRef,
        sender: docSender,
        recipient: docRecipient,
        department: docDepartment,
        academicYear: docAcademicYear,
        location: docLocation,
        routing: docRouting,
        subject: docSubject,
        content: docContent,
        notes: docNotes,
        closingFormula: closingFormula,
        rows: docRows,
        tableHeaders: docTableHeaders,
        signers: docSigners,
        showCorrespondenceMeta,
        showSubject,
        showReference,
        showApprovalBox,
        showStampSpace,
        paperOrientation,
        paperMargins,
        paperSize,
        fontFamily,
        fontSizeScale,
        lineSpacing,
        borderStyle,
        accentColor,
        showBottomReleaseDate,
        showTopHeaderDate,
        createdAt: new Date().toISOString()
      };

      const updated = [newDoc, ...savedDocs];
      setSavedDocs(updated);
      localStorage.setItem('local_admin_documents', JSON.stringify(updated));

      const currentUid = auth.currentUser?.uid;
      if (currentUid) {
        try {
          await addDoc(collection(db, 'user_admin_documents'), {
            ...newDoc,
            userId: currentUid,
            schoolId: schoolId || currentUid,
            createdAt: serverTimestamp()
          });
        } catch {
          // Ignore offline remote save failure
        }
      }

      showNotification('تم حفظ الوثيقة بجميع خصائص الورقة بنجاح في أرشيفك الشخصي!', 'success');
    } catch (err) {
      console.error('Error saving document:', err);
      showNotification('تعذر الحفظ في السحابة، تم الحفظ محلياً.', 'info');
    } finally {
      setIsSaving(false);
    }
  };

  const generateOfficialHtml = () => {
    if (!selectedTemplate) return '';
    return buildAdministrativeDocumentHtml({
      selectedTemplate,
      activeLabRank,
      country,
      ministry,
      directorate,
      formattedSchool,
      docFormatType,
      docDate,
      docRef,
      docSender,
      docRecipient,
      docDepartment,
      docAcademicYear,
      docLocation,
      docSubject,
      docContent,
      docNotes,
      docRows,
      docTableHeaders,
      docSigners,
      showCorrespondenceMeta,
      showSubject,
      showReference,
      showApprovalBox,
      showStampSpace,
      paperOrientation,
      paperMargins,
      paperSize,
      showBottomReleaseDate,
      showTopHeaderDate,
      fontFamily,
      fontSizeScale,
      lineSpacing,
      borderStyle,
      accentColor,
      closingFormula,
      stampGriffeName,
      stampGriffeGrade,
      stampServiceSchool,
      stampServiceDept,
      includeStampVisualDiagram,
    });
  };

  const buildPdfServicePayload = (templateItem?: AdminTemplateItem, customData?: Partial<SavedAdminDoc>) => {
    const tpl = templateItem || selectedTemplate;
    if (!tpl) return null;

    const sender = sanitizeTerm(customData?.sender || (templateItem ? templateItem.senderDefault : docSender) || tpl.senderDefault);
    const recipient = sanitizeTerm(customData?.recipient || (templateItem ? templateItem.recipientDefault : docRecipient) || tpl.recipientDefault);
    const dept = customData?.department || (templateItem ? templateItem.departmentDefault : docDepartment) || 'مخبر العلوم الفيزيائية و العلوم الطبيعية';
    const docAcadYear = customData?.academicYear || (templateItem ? templateItem.academicYearDefault : docAcademicYear) || '2026 / 2027';
    const location = customData?.location || (templateItem ? templateItem.locationDefault : docLocation) || commune || '';
    const subject = sanitizeTerm(customData?.subject || (templateItem ? templateItem.subjectDefault : docSubject) || tpl.subjectDefault);
    const content = sanitizeTerm(customData?.content || (templateItem ? templateItem.contentDefault : docContent) || tpl.contentDefault);
    const notesRaw = customData?.notes !== undefined ? customData.notes : (templateItem ? templateItem.notesDefault : docNotes);
    const notes = notesRaw ? sanitizeTerm(notesRaw) : notesRaw;
    const date = customData?.date || (templateItem ? new Date().toISOString().split('T')[0] : docDate);
    const ref = customData?.reference || (templateItem ? '' : docRef);
    const rows = customData?.rows || (templateItem ? templateItem.defaultRows : docRows) || [];
    const signers = (customData?.signers || (templateItem ? templateItem.signers : docSigners) || tpl.signers).map(s => sanitizeTerm(s));
    const tableHeaders = (docTableHeaders && docTableHeaders.length > 0) ? docTableHeaders : (tpl.tableHeaders || ['الرقم', 'البيان والتسمية', 'الكمية', 'الملاحظات']);
    const fmt = customData?.formatType || (templateItem ? templateItem.formatType : docFormatType) || 'correspondence';
    const showCorresp = customData?.showCorrespondenceMeta !== undefined ? customData.showCorrespondenceMeta : showCorrespondenceMeta;
    const showAppr = customData?.showApprovalBox !== undefined ? customData.showApprovalBox : showApprovalBox;
    const showStmp = customData?.showStampSpace !== undefined ? customData.showStampSpace : showStampSpace;
    const orient = customData?.paperOrientation || paperOrientation;
    const margins = customData?.paperMargins || paperMargins;
    const size = customData?.paperSize || paperSize;
    const bottomRelease = customData?.showBottomReleaseDate !== undefined ? customData.showBottomReleaseDate : showBottomReleaseDate;
    const topDate = customData?.showTopHeaderDate !== undefined ? customData.showTopHeaderDate : showTopHeaderDate;
    const closeForm = customData?.closingFormula || closingFormula;

    return {
      tpl,
      payload: {
        title: tpl.title,
        formatType: fmt,
        reference: ref,
        category: tpl.tag,
        date,
        sender,
        recipient,
        department: dept,
        academicYear: docAcadYear,
        location,
        subject,
        content,
        notes,
        closingFormula: closeForm,
        hasTable: Boolean(tpl.hasTable && rows.length > 0),
        tableHeaders,
        tableRows: rows.map(r => (tableHeaders.length >= 5 || r.col5 !== undefined) ? [r.col1, r.col2, r.col3, r.col4, r.col5 || ''] : [r.col1, r.col2, r.col3, r.col4]),
        signers,
        showCorrespondenceMeta: showCorresp,
        showSubject,
        showReference,
        showApprovalBox: showAppr,
        showStampSpace: showStmp,
        orientation: orient,
        paperSize: size,
        margins,
        fontSizeScale,
        showBottomReleaseDate: bottomRelease,
        showTopHeaderDate: topDate,
        schoolInfo: {
          country,
          ministry,
          directorate,
          school: schoolName,
          commune
        },
      }
    };
  };

  const handlePrint = async () => {
    const html = generateOfficialHtml();
    if (!html) return;
    openPrintPreview({
      title: selectedTemplate?.title || 'وثيقة إدارية رسمية',
      subtitle: `${selectedTemplate?.subTitle || ''} · ${schoolName}`,
      type: 'custom',
      suggestedOrientation: paperOrientation,
      suggestedPaperSize: paperSize.toLowerCase() as 'a4' | 'a3' | 'a5' | 'letter',
      customHtml: html
    });
  };

  const handlePreviewPdf = async (templateItem?: AdminTemplateItem, customData?: Partial<SavedAdminDoc>) => {
    const built = buildPdfServicePayload(templateItem, customData);
    if (!built) return;
    try {
      const pdfBlob = await PDFService.generateAdministrativeDocumentPDF({
        ...built.payload,
        fileName: `${built.tpl.title}.pdf`
      });
      openPdfPreview({
        file: new File([pdfBlob], `${built.tpl.title}.pdf`, { type: 'application/pdf' }),
        title: built.tpl.title,
        fileName: `${built.tpl.title}.pdf`,
        category: built.tpl.tag
      });
    } catch (err) {
      console.error('PDF Preview error:', err);
      showNotification('حدث خطأ أثناء إعداد معاينة PDF', 'error');
    }
  };

  const handleDownloadPdf = async (templateItem?: AdminTemplateItem, customData?: Partial<SavedAdminDoc>) => {
    const built = buildPdfServicePayload(templateItem, customData);
    if (!built) return;
    try {
      await PDFService.generateAdministrativeDocumentPDF({
        ...built.payload,
        fileName: `${built.tpl.title}.pdf`,
        save: true
      });
      showNotification(`تم تنزيل وثيقة "${built.tpl.title}" بصيغة PDF بنجاح!`, 'success');
    } catch (err) {
      console.error('PDF Download error:', err);
      showNotification('حدث خطأ أثناء تنزيل ملف PDF', 'error');
    }
  };

  const handleDownloadWord = (templateItem?: AdminTemplateItem, customData?: Partial<SavedAdminDoc>) => {
    const built = buildPdfServicePayload(templateItem, customData);
    if (!built) return;
    try {
      PDFService.generateAdministrativeDocumentWord({
        ...built.payload,
        fileName: `${built.tpl.title}.docx`
      });
      showNotification(`تم تنزيل وثيقة "${built.tpl.title}" بصيغة Word (.docx) بنجاح بنفس تفاصيل وهيئة الـ PDF!`, 'success');
    } catch (err) {
      console.error('Word export error:', err);
      showNotification('حدث خطأ أثناء تنزيل ملف Word', 'error');
    }
  };

  const handleCopyText = (template: AdminTemplateItem) => {
    const text = `
الجمهورية الجزائرية الديمقراطية الشعبية
وزارة التربية الوطنية
${directorate || 'مديرية التربية'} - ${formattedSchool}
التاريخ: ${new Date().toLocaleDateString('ar-DZ')}

${template.title}
---------------------------------------------
من: ${template.senderDefault}
إلى: ${template.recipientDefault}
الموضوع: ${template.subjectDefault}

${template.contentDefault}

${template.notesDefault ? `ملاحظة: ${template.notesDefault}` : ''}
الموقعون: ${template.signers.join(' - ')}
    `.trim();

    navigator.clipboard.writeText(text);
    setCopiedId(template.id);
    setTimeout(() => setCopiedId(null), 2500);
    showNotification('تم نسخ نص النموذج إلى الحافظة بنجاح!', 'success');
  };

  const filteredTemplates = useMemo(() => {
    const normQuery = normalizeAdminSearch(searchQuery);
    const queryTokens = normQuery.split(/\s+/).filter(Boolean);

    return templates.filter(t => {
      let matchesCategory: boolean;
      if (activeTab === 'all') {
        matchesCategory = true;
      } else if (activeTab === 'stamps') {
        matchesCategory = Boolean(t.isStamp || t.id.includes('stamp') || t.id.includes('griffe') || t.tag.includes('أختام') || t.tag.includes('ختم'));
      } else {
        matchesCategory = t.category === activeTab;
      }

      if (!matchesCategory) return false;
      if (queryTokens.length === 0) return true;

      const searchable = normalizeAdminSearch([
        t.title,
        t.subTitle,
        t.subjectDefault,
        t.tag,
        t.id,
        t.recipientDefault,
        t.senderDefault,
        t.contentDefault,
        ...(t.keywords || [])
      ].join(' '));

      return queryTokens.every(token => searchable.includes(token));
    });
  }, [activeTab, searchQuery, templates]);

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 md:px-6 pb-24 rtl font-sans" dir="rtl">
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl shadow-xl border flex items-center gap-3 text-sm font-bold backdrop-blur-md ${
              notification.type === 'success'
                ? 'bg-emerald-500/95 text-white border-emerald-400'
                : notification.type === 'error'
                ? 'bg-error/95 text-white border-error/50'
                : 'bg-primary/95 text-white border-primary/50'
            }`}
          >
            <CheckCircle2 size={18} />
            <span>{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-outline-variant/30 pb-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-surface-container rounded-full text-secondary transition-colors"
              title="رجوع"
            >
              <ArrowLeft size={22} />
            </button>
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-800 dark:text-amber-300 flex items-center justify-center shadow-inner">
              <ScrollText size={28} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl md:text-3xl font-black text-primary">
                  نماذج وثائق ومراسلات إدارية
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-black border border-amber-500/30 flex items-center gap-1">
                  <BadgeCheck size={13} />
                  <span>معايير وزارة التربية الوطنية</span>
                </span>
              </div>
              <p className="text-secondary text-sm mt-0.5">
                مكتبة شاملة للوثائق المقننة: طلبات شراء وصيانة، تقارير حوادث، محاضر استلام وإتلاف، واستمارات تسيير المخابر.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <button
            onClick={() => setIsSmartGeneratorOpen(true)}
            className="px-5 py-3.5 bg-gradient-to-r from-amber-500 via-emerald-600 to-teal-700 hover:from-amber-600 hover:to-teal-800 text-white rounded-2xl font-black shadow-lg shadow-emerald-700/20 hover:shadow-xl transition-all flex items-center gap-2 text-sm active:scale-95 border border-white/20"
            title="توليد مراسلة وسند طلب مصلحي ذكي بالذكاء الاصطناعي مع إمكانية التعديل"
          >
            <Sparkles size={18} className="animate-pulse" />
            <span>المولّد الذكي للوثائق (AI)</span>
            <span className="px-1.5 py-0.5 rounded-md bg-white/25 text-[10px] font-black uppercase tracking-wider">
              جديد
            </span>
          </button>

          <button
            onClick={() => {
              handleOpenTemplate({
                id: `custom_${Date.now()}`,
                category: 'requests',
                title: 'وثيقة ومراسلة إدارية مخصصة',
                subTitle: 'نموذج فارغ قابل للتعديل والطباعة المباشرة',
                tag: 'وثيقة مخصصة',
                recipientDefault: 'السيد: مدير المؤسسة التربوية',
                senderDefault: `${activeLabRank} / أستاذ المادة`,
                subjectDefault: 'الموضوع: ............................................',
                contentDefault: 'يشرفني أن أتقدم إلى سيادتكم المحترمة بهذه المراسلة قصد .................................................',
                hasTable: true,
                tableHeaders: ['الرقم', 'البيان', 'الكمية', 'ملاحظات'],
                defaultRows: [{ col1: '01', col2: '', col3: '', col4: '' }],
                signers: [`المحرر / ${activeLabRank}`, 'المقتصد', 'مدير المؤسسة']
              });
            }}
            className="px-5 py-3.5 bg-surface text-primary border border-outline-variant/40 hover:bg-surface-container rounded-2xl font-bold transition-all flex items-center gap-2 text-sm shadow-xs"
          >
            <Plus size={18} />
            <span>وثيقة فارغة</span>
          </button>

          <PageActionsSlot
            appearance="soft-2xl"
            buttonClassName="px-5 py-3.5 bg-surface text-primary border border-outline-variant/40 hover:bg-surface-container rounded-2xl font-bold text-sm shadow-xs"
          />
        </div>
      </header>

      <div className="bg-surface rounded-3xl p-4 border border-outline-variant/40 shadow-xs flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="flex gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 no-scrollbar">
          <button
            onClick={() => setActiveTab('all')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap ${
              activeTab === 'all'
                ? 'bg-primary text-on-primary shadow-xs'
                : 'bg-surface-container hover:bg-surface-container-highest text-secondary'
            }`}
          >
            <span>جميع النماذج</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-black/15 font-mono">{templates.length}</span>
          </button>

          <button
            onClick={() => setActiveTab('stamps')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap ${
              activeTab === 'stamps'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-blue-500/10 hover:bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-500/30'
            }`}
          >
            <Stamp size={14} className={activeTab === 'stamps' ? 'text-white' : 'text-blue-600 dark:text-blue-400'} />
            <span>أختام الإدارة والمصلحة (Griffe & Cachet)</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-black/15 font-mono">
              {templates.filter(t => t.isStamp || t.id.includes('stamp') || t.id.includes('griffe') || t.tag.includes('ختم')).length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('requests')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap ${
              activeTab === 'requests'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-surface-container hover:bg-surface-container-highest text-secondary'
            }`}
          >
            <span>الطلبات الإدارية</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-black/15 font-mono">
              {templates.filter(t => t.category === 'requests').length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('reports')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap ${
              activeTab === 'reports'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-surface-container hover:bg-surface-container-highest text-secondary'
            }`}
          >
            <span>التقارير وحوادث المخبر</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-black/15 font-mono">
              {templates.filter(t => t.category === 'reports').length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('minutes')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap ${
              activeTab === 'minutes'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-surface-container hover:bg-surface-container-highest text-secondary'
            }`}
          >
            <span>المحاضر الرسمية</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-black/15 font-mono">
              {templates.filter(t => t.category === 'minutes').length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('forms')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap ${
              activeTab === 'forms'
                ? 'bg-cyan-600 text-white shadow-xs'
                : 'bg-surface-container hover:bg-surface-container-highest text-secondary'
            }`}
          >
            <span>الاستمارات وبطاقات التسيير</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-black/15 font-mono">
              {templates.filter(t => t.category === 'forms').length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('saved')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap ${
              activeTab === 'saved'
                ? 'bg-tertiary text-on-tertiary shadow-xs'
                : 'bg-surface-container hover:bg-surface-container-highest text-secondary'
            }`}
          >
            <FolderOpen size={14} />
            <span>وثائقي المحفوظة</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-black/15 font-mono">
              {savedDocs.length}
            </span>
          </button>
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 text-outline" size={17} />
          <input
            type="text"
            placeholder="بحث في أسماء ومواضيع النماذج..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-container-high px-10 py-2.5 rounded-xl border-none focus:ring-2 focus:ring-primary outline-none text-xs font-bold"
          />
        </div>
      </div>

      <div className="bg-gradient-to-l from-emerald-900/10 via-primary/5 to-amber-500/10 border-2 border-emerald-600/30 rounded-3xl p-5 md:p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-5">
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-amber-500 text-white flex items-center justify-center shrink-0 shadow-md">
            <Sparkles size={24} className="animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-lg font-black text-primary">المولّد الذكي للوثائق والمراسلات الإدارية</h3>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-600/15 text-emerald-800 dark:text-emerald-300 text-xs font-black border border-emerald-600/30">
                AI Smart Generator
              </span>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[11px] font-black border border-amber-500/30">
                مع إمكانية التعديل الشامل
              </span>
            </div>
            <p className="text-secondary text-xs sm:text-sm mt-1 max-w-3xl leading-relaxed">
              حوّل أي طلب عادي إلى مراسلة داخلية أو سند طلب مصلحي رسمي متكامل وفق معايير وزارة التربية الوطنية: ترويسة الدولة، جدول بنود منسق (الرقم، التعيين، المرجع، الوحدة، الكمية، الغرض)، تأشيرات المصادقة، والربط المباشر بـ Google Docs و Word و PDF.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsSmartGeneratorOpen(true)}
          className="px-6 py-3.5 bg-gradient-to-r from-emerald-700 to-teal-800 hover:from-emerald-800 hover:to-teal-900 text-white rounded-2xl font-black text-sm flex items-center gap-2 shadow-md hover:shadow-lg transition-all shrink-0 active:scale-95 border border-white/20 whitespace-nowrap"
        >
          <Wand2 size={18} />
          <span>فتح المولّد الذكي والتعديل</span>
        </button>
      </div>

      {activeTab === 'saved' ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-primary flex items-center gap-2">
              <FolderOpen className="text-tertiary" size={20} />
              <span>الأرشيف الشخصي للوثائق المحررة ({savedDocs.length})</span>
            </h3>
            <span className="text-xs text-secondary">
              تُحفظ الوثائق التي قمت بتعديلها محلياً وسحابياً لإعادة طباعتها أو مراجعتها أي وقت.
            </span>
          </div>

          {savedDocs.length === 0 ? (
            <div className="bg-surface-container-low rounded-3xl p-16 text-center border border-dashed border-outline-variant">
              <FileCheck2 size={48} className="mx-auto text-outline mb-3 opacity-40" />
              <h4 className="text-xl font-bold text-secondary mb-1">لا توجد وثائق محفوظة بعد</h4>
              <p className="text-xs text-secondary/80 max-w-sm mx-auto">
                اختر أي نموذج من الأقسام أعلاه، عدّل بياناته، ثم اضغط على زر "حفظ الوثيقة في أرشيفي" ليظهر هنا.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedDocs.map(docItem => (
                <div
                  key={docItem.id}
                  onClick={() => handleOpenSavedDoc(docItem)}
                  className="bg-surface rounded-2xl p-5 border border-outline-variant/60 shadow-xs hover:shadow-md hover:border-primary/50 transition-all flex flex-col justify-between cursor-pointer group"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold">
                        {docItem.reference || 'وثيقة محررة'}
                      </span>
                      <span className="text-[11px] text-outline flex items-center gap-1 font-mono">
                        <Calendar size={12} />
                        {docItem.date}
                      </span>
                    </div>

                    <h4 className="text-base font-black text-primary group-hover:text-primary transition-colors">
                      {docItem.title}
                    </h4>

                    <p className="text-xs text-secondary font-medium line-clamp-2">
                      {docItem.subject || docItem.content}
                    </p>

                    <div className="text-[11px] text-secondary/70 pt-1 border-t border-outline-variant/30 flex items-center justify-between">
                      <span className="truncate max-w-[180px]">إلى: {docItem.recipient}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 mt-3 border-t border-outline-variant/30">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenSavedDoc(docItem);
                        }}
                        className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"
                      >
                        <Eye size={13} />
                        معاينة وتحرير
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const matchedTpl = templates.find(t => t.id === docItem.templateId) || {
                            id: docItem.templateId,
                            category: docItem.category as AdminTemplateItem['category'],
                            title: docItem.title,
                            subTitle: '',
                            tag: docItem.category,
                            recipientDefault: docItem.recipient,
                            senderDefault: docItem.sender,
                            subjectDefault: docItem.subject,
                            contentDefault: docItem.content,
                            signers: docItem.signers || [activeLabRank, 'المدير'],
                            hasTable: !!(docItem.rows && docItem.rows.length > 0)
                          };
                          handleDownloadWord(matchedTpl, docItem);
                        }}
                        className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:underline"
                        title="تحميل كملف Word بنفس تفاصيل وهيئة الـ PDF"
                      >
                        <FileDown size={13} />
                        <span>Word</span>
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const matchedTpl = templates.find(t => t.id === docItem.templateId) || {
                            id: docItem.templateId,
                            category: docItem.category as AdminTemplateItem['category'],
                            title: docItem.title,
                            subTitle: '',
                            tag: docItem.category,
                            recipientDefault: docItem.recipient,
                            senderDefault: docItem.sender,
                            subjectDefault: docItem.subject,
                            contentDefault: docItem.content,
                            signers: docItem.signers || [activeLabRank, 'المدير'],
                            hasTable: !!(docItem.rows && docItem.rows.length > 0)
                          };
                          handleDownloadPdf(matchedTpl, docItem);
                        }}
                        className="text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1 hover:underline"
                        title="تحميل كملف PDF"
                      >
                        <Download size={13} />
                        <span>PDF</span>
                      </button>
                    </div>

                    <button
                      onClick={(e) => handleDeleteSavedDoc(docItem.id, e)}
                      className="p-1.5 text-error/60 hover:text-error hover:bg-error/10 rounded-lg transition-colors"
                      title="حذف من الأرشيف"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {(activeTab === 'stamps' || ((activeTab === 'all' || activeTab === 'requests') && !searchQuery)) && (
            <div className="bg-gradient-to-br from-blue-950/10 via-indigo-950/5 to-blue-900/10 border-2 border-blue-600/30 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-blue-200/40 dark:border-blue-900/40 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-md">
                    <Stamp size={26} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg font-black text-blue-950 dark:text-blue-100">
                        نماذج وطلبات أختام الإدارة والمصلحة الرسمية
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-blue-600/20 text-blue-800 dark:text-blue-300 text-[11px] font-black border border-blue-600/30">
                        Griffe & Cachet de service
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 text-[10.5px] font-bold">
                        السلم المالي (المقتصد)
                      </span>
                    </div>
                    <p className="text-xs text-blue-900/80 dark:text-blue-200/80 mt-1 max-w-3xl leading-relaxed">
                      نماذج إدارية مقننة موجهة للسيد مدير المؤسسة عن طريق السيد المقتصد لإعداد وصنع ختم الإمضاء الشخصي (Griffe de signature) 38×14 مم وختم المصلحة المستطيل 47×18 مم، مع بطاقة المواصفات الفنية للمطبعة/المورد.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      const t = templates.find(x => x.id === 'req-signature-griffe-and-service-stamp');
                      if (t) handleOpenTemplate(t, 'financial');
                    }}
                    className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all"
                  >
                    <FileText size={15} />
                    <span>فتح الطلب الشامل (الختمين معاً)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('stamps')}
                    className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                      activeTab === 'stamps'
                        ? 'bg-blue-100 dark:bg-blue-900/60 text-blue-950 dark:text-blue-100 border-blue-400'
                        : 'bg-surface text-blue-700 dark:text-blue-300 border-blue-300/50 hover:bg-blue-50'
                    }`}
                  >
                    عرض النماذج الـ 4
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {templates.filter(t => t.isStamp).map((stampTpl) => (
                  <div
                    key={stampTpl.id}
                    onClick={() => handleOpenTemplate(stampTpl, stampTpl.routingType || 'financial')}
                    className="bg-white/90 dark:bg-slate-900/90 rounded-2xl p-4 border border-blue-200 dark:border-blue-900/70 hover:border-blue-500 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group space-y-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800">
                          {stampTpl.tag}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {stampTpl.id.includes('sheet') ? 'بطاقة تقنية' : 'طلب مالي'}
                        </span>
                      </div>
                      <h4 className="text-xs font-black text-slate-900 dark:text-slate-100 group-hover:text-blue-600 transition-colors leading-snug line-clamp-2">
                        {stampTpl.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                        {stampTpl.subTitle}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1 text-[11px]">
                      <span className="font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1 group-hover:underline">
                        <FileText size={12} />
                        تعديل وطباعة
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownloadWord(stampTpl);
                        }}
                        className="px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-blue-950 dark:hover:bg-blue-900 text-blue-700 dark:text-blue-300 text-[10px] font-bold"
                        title="تحميل كملف Word"
                      >
                        Word
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {filteredTemplates.length === 0 && (
            <div className="bg-surface rounded-3xl p-12 text-center border border-dashed border-outline-variant max-w-xl mx-auto space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-blue-500/10 text-blue-600 flex items-center justify-center mx-auto">
                <Search size={28} />
              </div>
              <div className="space-y-1">
                <h4 className="text-lg font-black text-primary">لم يتم العثور على أي نموذج مطابق لبحثك</h4>
                <p className="text-xs text-secondary leading-relaxed">
                  جرّب البحث بكلمات أخرى، أو اضغط أدناه لعرض نماذج أختام الإدارة والمصلحة أو جميع النماذج.
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 pt-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveTab('stamps');
                  }}
                  className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all"
                >
                  <Stamp size={14} />
                  <span>عرض نماذج أختام الإدارة والمصلحة (4)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveTab('all');
                  }}
                  className="px-4 py-2.5 bg-surface-container hover:bg-surface-container-high text-primary rounded-xl text-xs font-bold transition-all"
                >
                  عرض جميع النماذج
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates.map((template, idx) => {
              const isCopied = copiedId === template.id;

              return (
                <motion.div
                  key={template.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className="bg-surface rounded-3xl p-6 border border-outline-variant/60 shadow-xs hover:shadow-md hover:border-primary/40 transition-all flex flex-col justify-between group relative overflow-hidden"
                >
                  <div className="space-y-3 mb-5">
                    <div className="flex items-center justify-between">
                      <span className={`px-3 py-1 rounded-full text-[11px] font-black tracking-wide ${
                        template.category === 'requests'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : template.category === 'reports'
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          : template.category === 'minutes'
                          ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                          : 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                      }`}>
                        {template.tag}
                      </span>

                      <button
                        onClick={() => handleCopyText(template)}
                        className="p-1.5 hover:bg-surface-container rounded-xl text-secondary hover:text-primary transition-colors text-xs flex items-center gap-1 font-bold"
                        title="نسخ نص النموذج"
                      >
                        {isCopied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                        <span className="text-[10px]">{isCopied ? 'تم النسخ' : 'نسخ'}</span>
                      </button>
                    </div>

                    <h3 className="text-lg font-black text-primary group-hover:text-primary transition-colors leading-tight">
                      {template.title}
                    </h3>

                    <p className="text-xs text-secondary/80 leading-relaxed">
                      {template.subTitle}
                    </p>

                    <div className="bg-surface-container-low p-2.5 rounded-xl border border-outline-variant/30 text-[11px] text-secondary space-y-1">
                      <div className="truncate">
                        <strong>المرسل إليه:</strong> {template.recipientDefault}
                      </div>
                      <div className="truncate">
                        <strong>الموضوع:</strong> {template.subjectDefault}
                      </div>
                    </div>

                    <div className="bg-surface-container/60 p-2 rounded-xl border border-outline-variant/30 space-y-1">
                      <span className="text-[10px] font-bold text-secondary flex items-center justify-between">
                        <span>مسار التوجيه المعتمد:</span>
                        <span className="text-[9px] text-primary font-black">المدير أو السلم الإداري</span>
                      </span>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenTemplate(template, 'direct');
                          }}
                          className="py-1 px-2 rounded-lg bg-surface hover:bg-surface-container-high border border-outline-variant/40 text-[10px] font-bold text-primary flex items-center justify-center gap-1 transition-all shadow-2xs"
                          title="فتح الوثيقة موجهة مباشرة للسيد مدير المؤسسة"
                        >
                          <span>🏢</span>
                          <span>مباشر للمدير</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenTemplate(template, 'hierarchical_nazir');
                          }}
                          className="py-1 px-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-[10px] font-bold text-emerald-800 dark:text-emerald-300 flex items-center justify-center gap-1 transition-all shadow-2xs"
                          title="فتح الوثيقة عن طريق السلم الإداري (تحت إشراف الناظر)"
                        >
                          <span>🪜</span>
                          <span>تحت إشراف الناظر</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-outline-variant/40 flex items-center gap-1.5 flex-wrap">
                    <button
                      onClick={() => handleOpenTemplate(template)}
                      className="flex-1 min-w-[110px] py-2 bg-primary text-on-primary hover:opacity-95 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all"
                    >
                      <FileText size={14} />
                      <span>تعديل وطباعة</span>
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownloadWord(template);
                      }}
                      className="p-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-700 dark:text-blue-300 rounded-xl transition-colors flex items-center gap-1 text-xs font-bold"
                      title="تحميل كملف Word بنفس تفاصيل وهيئة الـ PDF (.docx)"
                    >
                      <FileDown size={14} />
                      <span>Word</span>
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownloadPdf(template);
                      }}
                      className="p-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 rounded-xl transition-colors flex items-center gap-1 text-xs font-bold"
                      title="تحميل كملف PDF رسمي (.pdf)"
                    >
                      <Download size={14} />
                      <span>PDF</span>
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePreviewPdf(template);
                      }}
                      className="p-2 bg-teal-500/10 hover:bg-teal-500/20 text-teal-700 dark:text-teal-300 rounded-xl transition-colors"
                      title="معاينة PDF في المتصفح"
                    >
                      <Eye size={15} />
                    </button>

                    <button
                      onClick={() => {
                        handleOpenTemplate(template);
                        setTimeout(handlePrint, 300);
                      }}
                      className="p-2 bg-surface-container hover:bg-surface-container-highest text-primary rounded-xl transition-colors"
                      title="طباعة سريعة"
                    >
                      <Printer size={15} />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      <AdminDocEditorModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        selectedTemplate={selectedTemplate}
        activeLabRank={activeLabRank}
        country={country}
        ministry={ministry}
        directorate={directorate}
        formattedSchool={formattedSchool}
        docFormatType={docFormatType}
        onSelectFormatType={handleSelectFormatType}
        docRouting={docRouting}
        onSetRouting={(type) => handleSetRouting(type)}
        docDepartment={docDepartment}
        setDocDepartment={setDocDepartment}
        docAcademicYear={docAcademicYear}
        setDocAcademicYear={setDocAcademicYear}
        docLocation={docLocation}
        setDocLocation={setDocLocation}
        docDate={docDate}
        setDocDate={setDocDate}
        docRef={docRef}
        setDocRef={setDocRef}
        docSender={docSender}
        setDocSender={setDocSender}
        docRecipient={docRecipient}
        setDocRecipient={setDocRecipient}
        docSubject={docSubject}
        setDocSubject={setDocSubject}
        docContent={docContent}
        setDocContent={setDocContent}
        docNotes={docNotes}
        setDocNotes={setDocNotes}
        docRows={docRows}
        setDocRows={setDocRows}
        docTableHeaders={docTableHeaders}
        setDocTableHeaders={setDocTableHeaders}
        docSigners={docSigners}
        setDocSigners={setDocSigners}
        onAddRow={handleAddRow}
        onRemoveRow={handleRemoveRow}
        onUpdateRow={handleUpdateRow}
        showBottomReleaseDate={showBottomReleaseDate}
        setShowBottomReleaseDate={setShowBottomReleaseDate}
        showCorrespondenceMeta={showCorrespondenceMeta}
        setShowCorrespondenceMeta={setShowCorrespondenceMeta}
        showSubject={showSubject}
        setShowSubject={setShowSubject}
        showReference={showReference}
        setShowReference={setShowReference}
        showApprovalBox={showApprovalBox}
        setShowApprovalBox={setShowApprovalBox}
        showStampSpace={showStampSpace}
        setShowStampSpace={setShowStampSpace}
        paperOrientation={paperOrientation}
        setPaperOrientation={setPaperOrientation}
        paperMargins={paperMargins}
        setPaperMargins={setPaperMargins}
        paperSize={paperSize}
        setPaperSize={setPaperSize}
        fontFamily={fontFamily}
        setFontFamily={setFontFamily}
        fontSizeScale={fontSizeScale}
        setFontSizeScale={setFontSizeScale}
        lineSpacing={lineSpacing}
        setLineSpacing={setLineSpacing}
        borderStyle={borderStyle}
        setBorderStyle={setBorderStyle}
        accentColor={accentColor}
        setAccentColor={setAccentColor}
        closingFormula={closingFormula}
        setClosingFormula={setClosingFormula}
        stampGriffeGrade={stampGriffeGrade}
        setStampGriffeGrade={setStampGriffeGrade}
        stampGriffeName={stampGriffeName}
        setStampGriffeName={setStampGriffeName}
        stampServiceSchool={stampServiceSchool}
        setStampServiceSchool={setStampServiceSchool}
        stampServiceDept={stampServiceDept}
        setStampServiceDept={setStampServiceDept}
        includeStampVisualDiagram={includeStampVisualDiagram}
        setIncludeStampVisualDiagram={setIncludeStampVisualDiagram}
        editorActiveTab={editorActiveTab}
        setEditorActiveTab={setEditorActiveTab}
        showSplitPreview={showSplitPreview}
        setShowSplitPreview={setShowSplitPreview}
        previewZoom={previewZoom}
        setPreviewZoom={setPreviewZoom}
        isSaving={isSaving}
        onSaveDocument={handleSaveDocument}
        onPreviewPdf={() => handlePreviewPdf()}
        onDownloadPdf={() => handleDownloadPdf()}
        onDownloadWord={() => handleDownloadWord()}
        onPrint={handlePrint}
        generateOfficialHtml={generateOfficialHtml}
        onNotify={showNotification}
      />

      <SmartDocumentGeneratorModal
        isOpen={isSmartGeneratorOpen}
        onClose={() => setIsSmartGeneratorOpen(false)}
        onSaveDocument={(newDoc) => {
          const updated = [newDoc, ...savedDocs];
          setSavedDocs(updated);
          localStorage.setItem('local_admin_documents', JSON.stringify(updated));
          const currentUid = auth.currentUser?.uid;
          if (currentUid) {
            try {
              addDoc(collection(db, 'user_admin_documents'), {
                ...newDoc,
                userId: currentUid,
                schoolId: schoolId || currentUid,
                createdAt: serverTimestamp()
              });
            } catch {
              // Ignore offline remote save failure
            }
          }
          showNotification('تمت إضافة الوثيقة الذكية إلى أرشيفك الشخصي بنجاح!', 'success');
        }}
      />
    </div>
  );
}
