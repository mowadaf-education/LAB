import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { useUserRole } from '../context/UserRoleContext';
import { useSystemConfig } from '../context/SystemConfigContext';
import { ROUTES } from '../config/routes';
import { auth, authPersistenceReady, isProjectOwner } from '../firebase';
import { waitForAuthStateReady } from '../utils/authPersistence';
import { evaluateRouteProtectionDecision } from '../utils/routeProtection';

interface RoleProtectedRouteProps {
  children: React.ReactNode;
}

/**
 * Route protection wrapper enforcing:
 * 1) Awaiting Firebase auth persistence + authStateReady() before any redirect
 * 2) Authenticated user presence (redirects to /login only after auth settles)
 * 3) Owner-exclusive access for /admin and dynamic RBAC + feature flags
 */
export default function RoleProtectedRoute({ children }: RoleProtectedRouteProps) {
  const { currentRole, roleConfig, roleLoading } = useUserRole();
  const { isRouteEffectivelyAllowed } = useSystemConfig();
  const location = useLocation();
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authUser, setAuthUser] = useState<User | null>(() => auth.currentUser);

  useEffect(() => {
    let isActive = true;
    let unsub: (() => void) | null = null;

    const initRouteGuard = async () => {
      try {
        await authPersistenceReady;
        const settledUser = await waitForAuthStateReady(auth);
        if (!isActive) return;
        setAuthUser(settledUser);
      } catch {
        if (!isActive) return;
        setAuthUser(auth.currentUser ?? null);
      } finally {
        if (isActive) {
          setAuthReady(true);
        }
      }

      if (!isActive) return;
      unsub = onAuthStateChanged(auth, (u) => {
        setAuthUser(u);
        setAuthReady(true);
      });
    };

    void initRouteGuard();

    return () => {
      isActive = false;
      unsub?.();
    };
  }, []);

  const activeUser = authUser || auth.currentUser;
  const isOwner = isProjectOwner(activeUser);
  const isAllowed = isRouteEffectivelyAllowed(currentRole, location.pathname, isOwner);

  const decision = evaluateRouteProtectionDecision({
    authReady,
    userUid: activeUser?.uid,
    roleLoading,
    isAllowed,
    currentPathname: location.pathname,
    fallbackPath: roleConfig?.defaultPath || ROUTES.HOME,
  });

  if (decision.action === 'loading') {
    return null;
  }

  if (decision.action === 'redirect_login' || decision.action === 'redirect_fallback') {
    return <Navigate to={decision.targetPath} replace />;
  }

  return <>{children}</>;
}
