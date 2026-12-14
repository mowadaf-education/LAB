import React, { useContext, useLayoutEffect, useRef } from 'react';
import { PageActionsRegistryContext } from '../../context/PageActionsContext';
import type { PageActionAppearance } from '../../utils/universalPageActionsUtils';
import { cn } from '../../lib/utils';

export interface PageActionsSlotProps {
  appearance?: PageActionAppearance;
  buttonClassName?: string;
  activeButtonClassName?: string;
  className?: string;
  priority?: number;
  enabled?: boolean;
}

/**
 * Lightweight mount target placed alongside each page's action buttons.
 * UnifiedPageActions portals into this slot and inherits the page's exact button style.
 */
export function PageActionsSlot({
  appearance = 'default',
  buttonClassName,
  activeButtonClassName,
  className,
  priority = 1,
  enabled = true,
}: PageActionsSlotProps) {
  const registry = useContext(PageActionsRegistryContext);
  const slotRef = useRef<HTMLDivElement>(null);
  const tokenRef = useRef<symbol | null>(null);
  if (!tokenRef.current) {
    tokenRef.current = Symbol('page-actions-slot');
  }

  useLayoutEffect(() => {
    const el = slotRef.current;
    if (!registry || !el || !enabled) return;
    const token = tokenRef.current!;
    registry.registerSlot(token, el, {
      appearance,
      buttonClassName,
      activeButtonClassName,
      priority,
    });
    return () => {
      registry.unregisterSlot(token);
    };
  }, [registry, enabled, appearance, buttonClassName, activeButtonClassName, priority]);

  if (!enabled) return null;

  return (
    <div
      ref={slotRef}
      data-testid="page-actions-slot"
      className={cn('inline-flex flex-wrap items-center gap-2.5 shrink-0 no-print empty:hidden', className)}
    />
  );
}

export default PageActionsSlot;
