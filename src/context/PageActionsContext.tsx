import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { PageActionAppearance } from '../utils/universalPageActionsUtils';

export type PageActionIconKey =
  | 'print'
  | 'preview'
  | 'pdf'
  | 'word'
  | 'excel'
  | 'json'
  | 'upload'
  | 'download'
  | 'cards'
  | 'settings'
  | 'template'
  | 'sparkle'
  | 'list';

export type PageActionTone = 'default' | 'primary' | 'emerald' | 'sky' | 'amber';

export interface ExtraPageActionItem {
  id: string;
  label: string;
  description?: string;
  icon?: PageActionIconKey;
  tone?: PageActionTone;
  badge?: string | number;
  disabled?: boolean;
  onClick: () => void | Promise<void>;
}

export interface PageActionsConfig {
  pageId?: string;
  title?: string;
  subtitle?: string;
  priority?: number;
  // Print & Preview handlers (optional — automatic live-page fallback when omitted)
  onPrintPreview?: () => void | Promise<void>;
  printPreviewLabel?: string;
  onPdfPreview?: () => void | Promise<void>;
  pdfPreviewLabel?: string;
  onDirectPrint?: () => void | Promise<void>;
  directPrintLabel?: string;
  extraPrintItems?: ExtraPageActionItem[];
  // Export & Import handlers (optional — automatic live-page fallback when omitted)
  onExportExcel?: () => void | Promise<void>;
  exportExcelLabel?: string;
  onExportPdf?: () => void | Promise<void>;
  exportPdfLabel?: string;
  onExportWord?: () => void | Promise<void>;
  exportWordLabel?: string;
  onExportJson?: () => void | Promise<void>;
  exportJsonLabel?: string;
  onImportFile?: () => void | Promise<void>;
  importLabel?: string;
  isImporting?: boolean;
  isExporting?: boolean;
  extraExportItems?: ExtraPageActionItem[];
  extraImportItems?: ExtraPageActionItem[];
}

export interface PageActionsSnapshot {
  pageId?: string;
  title?: string;
  subtitle?: string;
  hasCustomPrintPreview: boolean;
  printPreviewLabel?: string;
  hasCustomPdfPreview: boolean;
  pdfPreviewLabel?: string;
  hasCustomDirectPrint: boolean;
  directPrintLabel?: string;
  extraPrintItems: ExtraPageActionItem[];
  hasCustomExportExcel: boolean;
  exportExcelLabel?: string;
  hasCustomExportPdf: boolean;
  exportPdfLabel?: string;
  hasCustomExportWord: boolean;
  exportWordLabel?: string;
  hasCustomExportJson: boolean;
  exportJsonLabel?: string;
  hasCustomImportFile: boolean;
  importLabel?: string;
  isImporting: boolean;
  isExporting: boolean;
  extraExportItems: ExtraPageActionItem[];
  extraImportItems: ExtraPageActionItem[];
}

export interface PageActionsSlotOptions {
  appearance?: PageActionAppearance;
  buttonClassName?: string;
  activeButtonClassName?: string;
  priority?: number;
}

export interface ActivePageActionsSlot {
  token: symbol;
  element: HTMLElement;
  priority: number;
  order: number;
  appearance: PageActionAppearance;
  buttonClassName?: string;
  activeButtonClassName?: string;
}

interface InternalEntry {
  token: symbol;
  priority: number;
  order: number;
  configRef: React.MutableRefObject<PageActionsConfig>;
  signature: string;
}

interface PageActionsContextType {
  snapshot: PageActionsSnapshot | null;
  activeSlot: ActivePageActionsSlot | null;
  invokeHandler: (
    key:
      | 'onPrintPreview'
      | 'onPdfPreview'
      | 'onDirectPrint'
      | 'onExportExcel'
      | 'onExportPdf'
      | 'onExportWord'
      | 'onExportJson'
      | 'onImportFile'
  ) => boolean;
  invokeExtraItem: (
    group: 'extraPrintItems' | 'extraExportItems' | 'extraImportItems',
    id: string
  ) => void;
  registerEntry: (
    token: symbol,
    priority: number,
    configRef: React.MutableRefObject<PageActionsConfig>,
    signature: string
  ) => void;
  updateEntryMeta: (token: symbol, priority: number, signature: string) => void;
  unregisterEntry: (token: symbol) => void;
  registerSlot: (token: symbol, element: HTMLElement, options?: PageActionsSlotOptions) => void;
  unregisterSlot: (token: symbol) => void;
}

export interface PageActionsRegistryContextType {
  registerEntry: (
    token: symbol,
    priority: number,
    configRef: React.MutableRefObject<PageActionsConfig>,
    signature: string
  ) => void;
  updateEntryMeta: (token: symbol, priority: number, signature: string) => void;
  unregisterEntry: (token: symbol) => void;
  registerSlot: (token: symbol, element: HTMLElement, options?: PageActionsSlotOptions) => void;
  unregisterSlot: (token: symbol) => void;
}

export const PageActionsContext = createContext<PageActionsContextType | undefined>(undefined);
export const PageActionsRegistryContext = createContext<PageActionsRegistryContextType | undefined>(undefined);

function serializeItemsMeta(items?: ExtraPageActionItem[]): string {
  if (!items || items.length === 0) return '';
  return items
    .map((item) => `${item.id}:${item.label}:${item.badge ?? ''}:${item.disabled ? 1 : 0}:${item.tone ?? ''}`)
    .join('|');
}

function buildConfigSignature(config: PageActionsConfig): string {
  return [
    config.pageId ?? '',
    config.title ?? '',
    config.subtitle ?? '',
    config.priority ?? 1,
    config.onPrintPreview ? 1 : 0,
    config.printPreviewLabel ?? '',
    config.onPdfPreview ? 1 : 0,
    config.pdfPreviewLabel ?? '',
    config.onDirectPrint ? 1 : 0,
    config.directPrintLabel ?? '',
    config.onExportExcel ? 1 : 0,
    config.exportExcelLabel ?? '',
    config.onExportPdf ? 1 : 0,
    config.exportPdfLabel ?? '',
    config.onExportWord ? 1 : 0,
    config.exportWordLabel ?? '',
    config.onExportJson ? 1 : 0,
    config.exportJsonLabel ?? '',
    config.onImportFile ? 1 : 0,
    config.importLabel ?? '',
    config.isImporting ? 1 : 0,
    config.isExporting ? 1 : 0,
    serializeItemsMeta(config.extraPrintItems),
    serializeItemsMeta(config.extraExportItems),
    serializeItemsMeta(config.extraImportItems),
  ].join('~');
}

export function PageActionsProvider({ children }: { children: React.ReactNode }) {
  const entriesRef = useRef<InternalEntry[]>([]);
  const orderCounterRef = useRef(0);
  const slotsRef = useRef<ActivePageActionsSlot[]>([]);
  const slotOrderCounterRef = useRef(0);
  const [, setVersion] = useState(0);
  const [slotVersion, setSlotVersion] = useState(0);

  const pickActiveEntry = (): InternalEntry | null => {
    const list = entriesRef.current;
    if (list.length === 0) return null;
    let best = list[0];
    for (let i = 1; i < list.length; i++) {
      const candidate = list[i];
      if (
        candidate.priority > best.priority ||
        (candidate.priority === best.priority && candidate.order > best.order)
      ) {
        best = candidate;
      }
    }
    return best;
  };

  const pickActiveSlot = (): ActivePageActionsSlot | null => {
    const list = slotsRef.current.filter((s) => s.element && s.element.isConnected);
    if (list.length === 0) return null;
    let best = list[0];
    for (let i = 1; i < list.length; i++) {
      const candidate = list[i];
      if (
        candidate.priority > best.priority ||
        (candidate.priority === best.priority && candidate.order > best.order)
      ) {
        best = candidate;
      }
    }
    return best;
  };

  const registerEntry = useCallback(
    (
      token: symbol,
      priority: number,
      configRef: React.MutableRefObject<PageActionsConfig>,
      signature: string
    ) => {
      const existing = entriesRef.current.find((e) => e.token === token);
      if (existing) {
        if (
          existing.priority === priority &&
          existing.signature === signature &&
          existing.configRef === configRef
        ) {
          return;
        }
        existing.priority = priority;
        existing.configRef = configRef;
        existing.signature = signature;
      } else {
        orderCounterRef.current += 1;
        entriesRef.current.push({
          token,
          priority,
          order: orderCounterRef.current,
          configRef,
          signature,
        });
      }
      setVersion((v) => v + 1);
    },
    []
  );

  const updateEntryMeta = useCallback((token: symbol, priority: number, signature: string) => {
    const existing = entriesRef.current.find((e) => e.token === token);
    if (!existing) return;
    if (existing.priority !== priority || existing.signature !== signature) {
      existing.priority = priority;
      existing.signature = signature;
      setVersion((v) => v + 1);
    }
  }, []);

  const unregisterEntry = useCallback((token: symbol) => {
    const beforeLen = entriesRef.current.length;
    entriesRef.current = entriesRef.current.filter((e) => e.token !== token);
    if (entriesRef.current.length !== beforeLen) {
      setVersion((v) => v + 1);
    }
  }, []);

  const registerSlot = useCallback(
    (token: symbol, element: HTMLElement, options: PageActionsSlotOptions = {}) => {
      const priority = options.priority ?? 1;
      const appearance = options.appearance ?? 'default';
      const existing = slotsRef.current.find((s) => s.token === token);
      if (existing) {
        if (
          existing.element === element &&
          existing.priority === priority &&
          existing.appearance === appearance &&
          existing.buttonClassName === options.buttonClassName &&
          existing.activeButtonClassName === options.activeButtonClassName
        ) {
          return;
        }
        existing.element = element;
        existing.priority = priority;
        existing.appearance = appearance;
        existing.buttonClassName = options.buttonClassName;
        existing.activeButtonClassName = options.activeButtonClassName;
      } else {
        slotOrderCounterRef.current += 1;
        slotsRef.current.push({
          token,
          element,
          priority,
          order: slotOrderCounterRef.current,
          appearance,
          buttonClassName: options.buttonClassName,
          activeButtonClassName: options.activeButtonClassName,
        });
      }
      setSlotVersion((v) => v + 1);
    },
    []
  );

  const unregisterSlot = useCallback((token: symbol) => {
    const beforeLen = slotsRef.current.length;
    slotsRef.current = slotsRef.current.filter((s) => s.token !== token);
    if (slotsRef.current.length !== beforeLen) {
      setSlotVersion((v) => v + 1);
    }
  }, []);

  const activeEntry = pickActiveEntry();
  const activeConfig = activeEntry?.configRef.current;
  const activeSignature = activeEntry?.signature ?? '';
  const activeSlot = useMemo(() => pickActiveSlot(), [slotVersion]);

  const snapshot: PageActionsSnapshot | null = useMemo(() => {
    if (!activeConfig) return null;
    return {
      pageId: activeConfig.pageId,
      title: activeConfig.title,
      subtitle: activeConfig.subtitle,
      hasCustomPrintPreview: Boolean(activeConfig.onPrintPreview),
      printPreviewLabel: activeConfig.printPreviewLabel,
      hasCustomPdfPreview: Boolean(activeConfig.onPdfPreview),
      pdfPreviewLabel: activeConfig.pdfPreviewLabel,
      hasCustomDirectPrint: Boolean(activeConfig.onDirectPrint),
      directPrintLabel: activeConfig.directPrintLabel,
      extraPrintItems: activeConfig.extraPrintItems || [],
      hasCustomExportExcel: Boolean(activeConfig.onExportExcel),
      exportExcelLabel: activeConfig.exportExcelLabel,
      hasCustomExportPdf: Boolean(activeConfig.onExportPdf),
      exportPdfLabel: activeConfig.exportPdfLabel,
      hasCustomExportWord: Boolean(activeConfig.onExportWord),
      exportWordLabel: activeConfig.exportWordLabel,
      hasCustomExportJson: Boolean(activeConfig.onExportJson),
      exportJsonLabel: activeConfig.exportJsonLabel,
      hasCustomImportFile: Boolean(activeConfig.onImportFile),
      importLabel: activeConfig.importLabel,
      isImporting: Boolean(activeConfig.isImporting),
      isExporting: Boolean(activeConfig.isExporting),
      extraExportItems: activeConfig.extraExportItems || [],
      extraImportItems: activeConfig.extraImportItems || [],
    };
     
  }, [activeEntry?.token, activeSignature]);

  const invokeHandler = useCallback((
    key:
      | 'onPrintPreview'
      | 'onPdfPreview'
      | 'onDirectPrint'
      | 'onExportExcel'
      | 'onExportPdf'
      | 'onExportWord'
      | 'onExportJson'
      | 'onImportFile'
  ): boolean => {
    const entry = pickActiveEntry();
    const fn = entry?.configRef.current?.[key];
    if (typeof fn === 'function') {
      void fn();
      return true;
    }
    return false;
  }, []);

  const invokeExtraItem = useCallback((
    group: 'extraPrintItems' | 'extraExportItems' | 'extraImportItems',
    id: string
  ) => {
    const entry = pickActiveEntry();
    const list = entry?.configRef.current?.[group];
    const target = list?.find((item) => item.id === id);
    if (target && !target.disabled) {
      void target.onClick();
    }
  }, []);

  const registryValue = useMemo<PageActionsRegistryContextType>(
    () => ({
      registerEntry,
      updateEntryMeta,
      unregisterEntry,
      registerSlot,
      unregisterSlot,
    }),
    [registerEntry, updateEntryMeta, unregisterEntry, registerSlot, unregisterSlot]
  );

  const contextValue = useMemo<PageActionsContextType>(
    () => ({
      snapshot,
      activeSlot,
      invokeHandler,
      invokeExtraItem,
      registerEntry,
      updateEntryMeta,
      unregisterEntry,
      registerSlot,
      unregisterSlot,
    }),
    [
      snapshot,
      activeSlot,
      invokeHandler,
      invokeExtraItem,
      registerEntry,
      updateEntryMeta,
      unregisterEntry,
      registerSlot,
      unregisterSlot,
    ]
  );

  return (
    <PageActionsRegistryContext.Provider value={registryValue}>
      <PageActionsContext.Provider value={contextValue}>{children}</PageActionsContext.Provider>
    </PageActionsRegistryContext.Provider>
  );
}

export function usePageActions() {
  const ctx = useContext(PageActionsContext);
  if (!ctx) {
    throw new Error('usePageActions must be used within a PageActionsProvider');
  }
  return ctx;
}

export function useRegisterPageActions(config: PageActionsConfig, enabled = true) {
  const registry = useContext(PageActionsRegistryContext);
  const tokenRef = useRef<symbol | null>(null);
  if (!tokenRef.current) {
    tokenRef.current = Symbol(config.pageId || 'page-actions');
  }

  const configRef = useRef<PageActionsConfig>(config);
  configRef.current = config;

  const priority = config.priority ?? 1;
  const signature = buildConfigSignature(config);
  const latestMetaRef = useRef({ priority, signature });
  latestMetaRef.current = { priority, signature };

  useEffect(() => {
    if (!registry || !enabled) return;
    const token = tokenRef.current!;
    const { priority: initPriority, signature: initSignature } = latestMetaRef.current;
    registry.registerEntry(token, initPriority, configRef, initSignature);
    return () => {
      registry.unregisterEntry(token);
    };
  }, [registry, enabled]);

  useEffect(() => {
    if (!registry || !enabled) return;
    registry.updateEntryMeta(tokenRef.current!, priority, signature);
  }, [registry, enabled, priority, signature]);
}

