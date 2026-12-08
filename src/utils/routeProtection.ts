import { ROUTES } from '../config/routes';

export type RouteProtectionDecision =
  | { action: 'loading' }
  | { action: 'redirect_login'; targetPath: string }
  | { action: 'redirect_fallback'; targetPath: string }
  | { action: 'allow' };

export interface RouteProtectionInput {
  authReady: boolean;
  userUid: string | null | undefined;
  roleLoading: boolean;
  isAllowed: boolean;
  currentPathname: string;
  fallbackPath?: string | null;
}

/**
 * Pure route guard evaluator: never redirects until both `authStateReady()`
 * (`authReady === true`) and role hydration (`roleLoading === false`) settle.
 */
export function evaluateRouteProtectionDecision(
  input: RouteProtectionInput
): RouteProtectionDecision {
  if (!input.authReady || input.roleLoading) {
    return { action: 'loading' };
  }

  if (!input.userUid) {
    return { action: 'redirect_login', targetPath: ROUTES.LOGIN };
  }

  if (!input.isAllowed) {
    const resolvedFallback = input.fallbackPath || ROUTES.HOME;
    if (resolvedFallback !== input.currentPathname) {
      return { action: 'redirect_fallback', targetPath: resolvedFallback };
    }
  }

  return { action: 'allow' };
}
