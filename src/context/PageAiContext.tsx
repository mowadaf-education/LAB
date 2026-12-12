import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { auth, authPersistenceReady } from '../firebase';
import { attachAuthStateObserver } from '../utils/authPersistence';
import { useUserRole } from './UserRoleContext';
import {
  AiProposalPayload,
  askStemTutorWithAI,
  inspectInventoryImageWithAI,
  InventoryImageInspectionResult,
  PageCopilotTurnResult,
  runPageCopilotTurn,
  StemTutorResponse,
} from '../services/geminiService';
import {
  normalizeRoutePath,
  PageAiQuickAction,
  PageAiRouteSpec,
  resolvePageAiSpec,
} from '../config/pageAiCatalog';

export interface PageAiRegistration {
  routePath?: string;
  pageId: string;
  titleAr?: string;
  snapshotSummary?: Record<string, unknown>;
  editableFieldsHint?: Array<{ key: string; label: string; currentValue?: string }>;
  customQuickActions?: PageAiQuickAction[];
  supportsCamera?: boolean;
  supportsStemTutor?: boolean;
  stemState?: Record<string, unknown>;
  onApplyProposal?: (proposal: AiProposalPayload, selectedKeys: string[]) => Promise<void> | void;
  onApplyImageInspection?: (
    inspection: InventoryImageInspectionResult,
    editedFields: Record<string, string>
  ) => Promise<void> | void;
}

export interface CopilotMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  spokenSummaryAr?: string;
  followUpPrompts?: string[];
  proposal?: AiProposalPayload | null;
  imagePreviewUrl?: string;
  keySource?: 'personal' | 'shared';
  errorCode?: string;
  createdAt: number;
}

interface ActiveProposalModalState {
  source: 'copilot' | 'camera';
  proposal: AiProposalPayload;
  inspection?: InventoryImageInspectionResult | null;
}

interface PageAiContextValue {
  activeSpec: PageAiRouteSpec;
  registration: PageAiRegistration | null;
  registerPage: (reg: PageAiRegistration) => void;
  unregisterPage: (pageId: string) => void;
  isCopilotOpen: boolean;
  openCopilot: (initialPrompt?: string) => void;
  closeCopilot: () => void;
  isCameraModalOpen: boolean;
  openCameraModal: () => void;
  closeCameraModal: () => void;
  isArScannerOpen: boolean;
  openArScanner: () => void;
  closeArScanner: () => void;
  isStemTutorOpen: boolean;
  openStemTutor: (initialQuestion?: string) => void;
  closeStemTutor: () => void;
  messages: CopilotMessage[];
  clearMessages: () => void;
  isGenerating: boolean;
  lastErrorCode?: string;
  sendCopilotPrompt: (
    prompt: string,
    options?: { imageBase64?: string; imageMimeType?: string; imagePreviewUrl?: string }
  ) => Promise<PageCopilotTurnResult | null>;
  runCameraInspection: (imageBase64: string, mimeType: string, contextHint?: string) => Promise<InventoryImageInspectionResult | null>;
  stemAnswer: StemTutorResponse | null;
  isStemLoading: boolean;
  askStemTutor: (question: string) => Promise<StemTutorResponse | null>;
  activeProposalState: ActiveProposalModalState | null;
  openProposalPreview: (proposal: AiProposalPayload, inspection?: InventoryImageInspectionResult | null) => void;
  closeProposalPreview: () => void;
  confirmActiveProposal: (editedValues: Record<string, string>, selectedKeys: string[]) => Promise<void>;
  isApplyingProposal: boolean;
  pendingQuickPrompt: string | null;
  consumePendingQuickPrompt: () => void;
  activeSpeechMessageId: string | null;
  setActiveSpeechMessageId: (id: string | null) => void;
}

const PageAiContext = createContext<PageAiContextValue | undefined>(undefined);

function summarizeDomFallback(): Record<string, unknown> {
  if (typeof document === 'undefined') return {};
  try {
    const mainEl = document.querySelector('main');
    if (!mainEl) return {};
    const headings = Array.from(mainEl.querySelectorAll('h1, h2, h3'))
      .slice(0, 8)
      .map((el) => (el.textContent || '').trim())
      .filter(Boolean);
    const tableRowsCount = mainEl.querySelectorAll('tbody tr').length;
    const formFieldsCount = mainEl.querySelectorAll('input, select, textarea').length;
    return {
      visibleHeadings: headings,
      visibleTableRowsCount: tableRowsCount,
      visibleFormControlsCount: formFieldsCount,
    };
  } catch {
    return {};
  }
}

export function PageAiProvider({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { currentRole, roleConfig } = useUserRole();

  const normalizedRoute = useMemo(() => normalizeRoutePath(location.pathname), [location.pathname]);
  const baseSpec = useMemo(() => resolvePageAiSpec(normalizedRoute), [normalizedRoute]);

  const [registration, setRegistration] = useState<PageAiRegistration | null>(null);
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);
  const [isArScannerOpen, setIsArScannerOpen] = useState(false);
  const [isStemTutorOpen, setIsStemTutorOpen] = useState(false);

  const [messagesByRoute, setMessagesByRoute] = useState<Record<string, CopilotMessage[]>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [lastErrorCode, setLastErrorCode] = useState<string | undefined>(undefined);
  const [pendingQuickPrompt, setPendingQuickPrompt] = useState<string | null>(null);

  const [stemAnswerByRoute, setStemAnswerByRoute] = useState<Record<string, StemTutorResponse | null>>({});
  const [isStemLoading, setIsStemLoading] = useState(false);

  const [activeProposalState, setActiveProposalState] = useState<ActiveProposalModalState | null>(null);
  const [isApplyingProposal, setIsApplyingProposal] = useState(false);
  const [activeSpeechMessageId, setActiveSpeechMessageId] = useState<string | null>(null);

  const currentRouteRef = useRef(normalizedRoute);
  currentRouteRef.current = normalizedRoute;
  const messagesByRouteRef = useRef(messagesByRoute);
  messagesByRouteRef.current = messagesByRoute;

  // Clear ephemeral AI history & modals on sign-out / account switch
  useEffect(() => {
    return attachAuthStateObserver(
      auth,
      (user) => {
        if (!user) {
          setMessagesByRoute({});
          setStemAnswerByRoute({});
          setActiveProposalState(null);
          setIsCopilotOpen(false);
          setIsCameraModalOpen(false);
          setIsArScannerOpen(false);
          setIsStemTutorOpen(false);
          setLastErrorCode(undefined);
        }
      },
      { persistenceReady: authPersistenceReady }
    );
  }, []);

  // Reset route registration on route change if stale
  useEffect(() => {
    setRegistration((prev) => {
      if (!prev) return null;
      if (prev.routePath && normalizeRoutePath(prev.routePath) !== normalizedRoute) {
        return null;
      }
      return prev;
    });
    setLastErrorCode(undefined);
  }, [normalizedRoute]);

  const registerPage = useCallback((reg: PageAiRegistration) => {
    setRegistration({
      ...reg,
      routePath: reg.routePath ? normalizeRoutePath(reg.routePath) : currentRouteRef.current,
    });
  }, []);

  const unregisterPage = useCallback((pageId: string) => {
    setRegistration((prev) => (prev && prev.pageId === pageId ? null : prev));
  }, []);

  const activeSpec: PageAiRouteSpec = useMemo(() => {
    if (!registration) return baseSpec;
    return {
      ...baseSpec,
      titleAr: registration.titleAr || baseSpec.titleAr,
      supportsCamera: registration.supportsCamera ?? baseSpec.supportsCamera,
      supportsStemTutor: registration.supportsStemTutor ?? baseSpec.supportsStemTutor,
      quickActions:
        registration.customQuickActions && registration.customQuickActions.length > 0
          ? registration.customQuickActions
          : baseSpec.quickActions,
    };
  }, [baseSpec, registration]);

  const messages = messagesByRoute[normalizedRoute] || [];
  const stemAnswer = stemAnswerByRoute[normalizedRoute] || null;

  const clearMessages = useCallback(() => {
    setMessagesByRoute((prev) => ({
      ...prev,
      [normalizedRoute]: [],
    }));
  }, [normalizedRoute]);

  const sendCopilotPrompt = useCallback(
    async (
      prompt: string,
      options?: { imageBase64?: string; imageMimeType?: string; imagePreviewUrl?: string }
    ): Promise<PageCopilotTurnResult | null> => {
      const cleanPrompt = prompt.trim();
      if (!cleanPrompt) return null;

      const targetRoute = normalizedRoute;
      const userMsg: CopilotMessage = {
        id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        role: 'user',
        text: cleanPrompt,
        imagePreviewUrl: options?.imagePreviewUrl,
        createdAt: Date.now(),
      };

      setMessagesByRoute((prev) => ({
        ...prev,
        [targetRoute]: [...(prev[targetRoute] || []), userMsg],
      }));
      setIsGenerating(true);
      setLastErrorCode(undefined);

      try {
        const snapshotSummary = {
          ...(summarizeDomFallback()),
          ...(registration?.snapshotSummary || {}),
          ...(registration?.stemState ? { activeSimulationState: registration.stemState } : {}),
        };

        const existingHistory = (messagesByRouteRef.current[targetRoute] || []).map((m) => ({
          role: m.role,
          text: m.text,
        }));

        const res = await runPageCopilotTurn({
          pageTitle: activeSpec.titleAr,
          pageDomain: activeSpec.domain,
          routePath: targetRoute,
          userRole: `${roleConfig?.label || currentRole} (${currentRole})`,
          userPrompt: cleanPrompt,
          snapshotSummary,
          history: existingHistory,
          imageBase64: options?.imageBase64,
          imageMimeType: options?.imageMimeType,
          editableFieldsHint: registration?.editableFieldsHint,
        });

        const assistantMsg: CopilotMessage = {
          id: `a_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          role: 'assistant',
          text: res.replyAr,
          spokenSummaryAr: res.spokenSummaryAr,
          followUpPrompts: res.followUpPrompts,
          proposal: res.proposal,
          keySource: res.keySource,
          createdAt: Date.now(),
        };

        setMessagesByRoute((prev) => ({
          ...prev,
          [targetRoute]: [...(prev[targetRoute] || []), assistantMsg],
        }));

        if (res.proposal && res.proposal.fields && res.proposal.fields.length > 0) {
          setActiveProposalState({
            source: 'copilot',
            proposal: res.proposal,
          });
        }

        return res;
      } catch (err: any) {
        const errCode = err?.code;
        setLastErrorCode(errCode);
        const errorMsg: CopilotMessage = {
          id: `e_${Date.now()}`,
          role: 'assistant',
          text: err?.message || 'تعذر الاتصال بالمساعد الذكي. يرجى المحاولة مرة أخرى.',
          errorCode: errCode,
          createdAt: Date.now(),
        };
        setMessagesByRoute((prev) => ({
          ...prev,
          [targetRoute]: [...(prev[targetRoute] || []), errorMsg],
        }));
        return null;
      } finally {
        setIsGenerating(false);
      }
    },
    [normalizedRoute, registration, activeSpec, roleConfig, currentRole]
  );

  const openCopilot = useCallback(
    (initialPrompt?: string) => {
      setIsCopilotOpen(true);
      if (initialPrompt && initialPrompt.trim()) {
        setPendingQuickPrompt(initialPrompt.trim());
      }
    },
    []
  );

  const closeCopilot = useCallback(() => setIsCopilotOpen(false), []);
  const consumePendingQuickPrompt = useCallback(() => setPendingQuickPrompt(null), []);

  const openCameraModal = useCallback(() => setIsCameraModalOpen(true), []);
  const closeCameraModal = useCallback(() => setIsCameraModalOpen(false), []);

  const openArScanner = useCallback(() => setIsArScannerOpen(true), []);
  const closeArScanner = useCallback(() => setIsArScannerOpen(false), []);

  const openStemTutor = useCallback(
    (initialQuestion?: string) => {
      setIsStemTutorOpen(true);
      if (initialQuestion && initialQuestion.trim()) {
        setPendingQuickPrompt(initialQuestion.trim());
      }
    },
    []
  );
  const closeStemTutor = useCallback(() => setIsStemTutorOpen(false), []);

  const runCameraInspection = useCallback(
    async (
      imageBase64: string,
      mimeType: string,
      contextHint?: string
    ): Promise<InventoryImageInspectionResult | null> => {
      setLastErrorCode(undefined);
      try {
        const result = await inspectInventoryImageWithAI({
          imageBase64,
          mimeType,
          pageTitle: activeSpec.titleAr,
          contextHint: contextHint || activeSpec.stemContextHint || activeSpec.domain,
        });

        const fields =
          result.fields && result.fields.length > 0
            ? result.fields
            : [
                { key: 'nameAr', label: 'التسمية المقترحة', proposedValue: result.detectedNameAr },
                { key: 'nameFr', label: 'التسمية العلمية', proposedValue: result.detectedNameFr },
                { key: 'status', label: 'الحالة المرصودة', proposedValue: result.conditionStatus },
                { key: 'quantity', label: 'الكمية المقدرة', proposedValue: result.suggestedQuantity },
                { key: 'location', label: 'موقع التخزين المقترح', proposedValue: result.suggestedLocation },
                { key: 'notes', label: 'ملاحظات السلامة والفحص', proposedValue: result.hazardNotes || result.confidenceNote },
              ];

        setActiveProposalState({
          source: 'camera',
          inspection: result,
          proposal: {
            title: `نتائج الفحص البصري — ${result.detectedNameAr}`,
            summary: result.confidenceNote || 'تحقق من الحقول المستخرجة من الصورة وعدّلها قبل الحفظ أو النسخ.',
            targetType: 'form_fill',
            fields,
            draftText: `${result.detectedNameAr} (${result.detectedNameFr})\nالحالة: ${result.conditionStatus}\nالموقع المقترح: ${result.suggestedLocation}\nالملاحظات: ${result.hazardNotes}`,
          },
        });
        setIsCameraModalOpen(false);
        return result;
      } catch (err: any) {
        setLastErrorCode(err?.code);
        throw err;
      }
    },
    [activeSpec]
  );

  const askStemTutor = useCallback(
    async (question: string): Promise<StemTutorResponse | null> => {
      const cleanQ = question.trim();
      if (!cleanQ) return null;
      const targetRoute = normalizedRoute;
      setIsStemLoading(true);
      setLastErrorCode(undefined);
      try {
        const stateSnapshot = {
          ...(summarizeDomFallback()),
          ...(registration?.stemState || {}),
          ...(registration?.snapshotSummary || {}),
        };
        const res = await askStemTutorWithAI({
          moduleTitle: `${activeSpec.titleAr}${activeSpec.stemContextHint ? ` (${activeSpec.stemContextHint})` : ''}`,
          question: cleanQ,
          simulationState: stateSnapshot,
        });
        setStemAnswerByRoute((prev) => ({
          ...prev,
          [targetRoute]: res,
        }));
        return res;
      } catch (err: any) {
        setLastErrorCode(err?.code);
        throw err;
      } finally {
        setIsStemLoading(false);
      }
    },
    [normalizedRoute, registration, activeSpec]
  );

  const openProposalPreview = useCallback(
    (proposal: AiProposalPayload, inspection?: InventoryImageInspectionResult | null) => {
      setActiveProposalState({
        source: inspection ? 'camera' : 'copilot',
        proposal,
        inspection: inspection || null,
      });
    },
    []
  );

  const closeProposalPreview = useCallback(() => {
    setActiveProposalState(null);
  }, []);

  const confirmActiveProposal = useCallback(
    async (editedValues: Record<string, string>, selectedKeys: string[]) => {
      if (!activeProposalState) return;
      setIsApplyingProposal(true);
      try {
        const updatedProposal: AiProposalPayload = {
          ...activeProposalState.proposal,
          fields: activeProposalState.proposal.fields.map((f) => ({
            ...f,
            proposedValue: editedValues[f.key] !== undefined ? editedValues[f.key] : f.proposedValue,
          })),
        };

        if (activeProposalState.source === 'camera' && activeProposalState.inspection && registration?.onApplyImageInspection) {
          await registration.onApplyImageInspection(activeProposalState.inspection, editedValues);
        } else if (registration?.onApplyProposal) {
          await registration.onApplyProposal(updatedProposal, selectedKeys);
        }
        setActiveProposalState(null);
      } finally {
        setIsApplyingProposal(false);
      }
    },
    [activeProposalState, registration]
  );

  const value: PageAiContextValue = {
    activeSpec,
    registration,
    registerPage,
    unregisterPage,
    isCopilotOpen,
    openCopilot,
    closeCopilot,
    isCameraModalOpen,
    openCameraModal,
    closeCameraModal,
    isArScannerOpen,
    openArScanner,
    closeArScanner,
    isStemTutorOpen,
    openStemTutor,
    closeStemTutor,
    messages,
    clearMessages,
    isGenerating,
    lastErrorCode,
    sendCopilotPrompt,
    runCameraInspection,
    stemAnswer,
    isStemLoading,
    askStemTutor,
    activeProposalState,
    openProposalPreview,
    closeProposalPreview,
    confirmActiveProposal,
    isApplyingProposal,
    pendingQuickPrompt,
    consumePendingQuickPrompt,
    activeSpeechMessageId,
    setActiveSpeechMessageId,
  };

  return <PageAiContext.Provider value={value}>{children}</PageAiContext.Provider>;
}

export function usePageAi(): PageAiContextValue {
  const ctx = useContext(PageAiContext);
  if (!ctx) {
    throw new Error('usePageAi must be used within PageAiProvider');
  }
  return ctx;
}

export function useRegisterPageAi(config: PageAiRegistration) {
  const { registerPage, unregisterPage } = usePageAi();
  const configRef = useRef(config);
  configRef.current = config;

  const serializedSummary = useMemo(
    () => JSON.stringify(config.snapshotSummary || {}),
    [config.snapshotSummary]
  );
  const serializedStem = useMemo(
    () => JSON.stringify(config.stemState || {}),
    [config.stemState]
  );
  const serializedFields = useMemo(
    () => JSON.stringify(config.editableFieldsHint || []),
    [config.editableFieldsHint]
  );

  useEffect(() => {
    registerPage(configRef.current);
  }, [
    registerPage,
    config.pageId,
    config.titleAr,
    config.routePath,
    config.supportsCamera,
    config.supportsStemTutor,
    serializedSummary,
    serializedStem,
    serializedFields,
  ]);

  useEffect(() => {
    const id = config.pageId;
    return () => unregisterPage(id);
  }, [unregisterPage, config.pageId]);
}
