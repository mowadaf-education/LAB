import test from 'node:test';
import assert from 'node:assert/strict';
import { ROUTES } from '../config/routes';
import { evaluateRouteProtectionDecision } from './routeProtection';

test('evaluateRouteProtectionDecision holds in loading state before authStateReady settles, preventing premature login redirect on reload', () => {
  const decisionBeforeAuthReady = evaluateRouteProtectionDecision({
    authReady: false,
    userUid: null,
    roleLoading: false,
    isAllowed: false,
    currentPathname: ROUTES.ADMIN,
    fallbackPath: ROUTES.HOME,
  });

  assert.deepEqual(decisionBeforeAuthReady, { action: 'loading' });
});

test('evaluateRouteProtectionDecision redirects to /login only after authReady is true and user is null', () => {
  const decisionAfterAuthReady = evaluateRouteProtectionDecision({
    authReady: true,
    userUid: null,
    roleLoading: false,
    isAllowed: true,
    currentPathname: ROUTES.HOME,
    fallbackPath: ROUTES.HOME,
  });

  assert.deepEqual(decisionAfterAuthReady, {
    action: 'redirect_login',
    targetPath: ROUTES.LOGIN,
  });
});

test('evaluateRouteProtectionDecision waits for roleLoading before redirecting or allowing authenticated users', () => {
  const waitingForRole = evaluateRouteProtectionDecision({
    authReady: true,
    userUid: 'user-123',
    roleLoading: true,
    isAllowed: false,
    currentPathname: ROUTES.ADMIN,
    fallbackPath: ROUTES.TEACHER_PORTAL,
  });
  assert.deepEqual(waitingForRole, { action: 'loading' });

  const disallowedRole = evaluateRouteProtectionDecision({
    authReady: true,
    userUid: 'user-123',
    roleLoading: false,
    isAllowed: false,
    currentPathname: ROUTES.ADMIN,
    fallbackPath: ROUTES.TEACHER_PORTAL,
  });
  assert.deepEqual(disallowedRole, {
    action: 'redirect_fallback',
    targetPath: ROUTES.TEACHER_PORTAL,
  });

  const allowedUser = evaluateRouteProtectionDecision({
    authReady: true,
    userUid: 'user-123',
    roleLoading: false,
    isAllowed: true,
    currentPathname: ROUTES.TEACHER_PORTAL,
    fallbackPath: ROUTES.TEACHER_PORTAL,
  });
  assert.deepEqual(allowedUser, { action: 'allow' });
});
