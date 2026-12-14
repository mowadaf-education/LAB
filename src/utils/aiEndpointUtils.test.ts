import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatGeminiHttpError,
  getConfiguredApiBaseUrl,
  isCorsOriginAllowed,
  isStaticHostingHostname,
  resolveExpressApiUrl,
  shouldAttemptConfiguredExpressApi,
  shouldAttemptExpressEndpoint,
  shouldDelegateExpressToCloudFunctions,
} from './aiEndpointUtils';

test('detects static GitHub Pages hostnames accurately', () => {
  assert.equal(isStaticHostingHostname('mowadaf-education.github.io'), true);
  assert.equal(isStaticHostingHostname('example.gitlab.io'), true);
  assert.equal(isStaticHostingHostname('localhost'), false);
  assert.equal(isStaticHostingHostname('ais-pre-taasz6avz63v2tmlffkref-711250098837.europe-west2.run.app'), false);
});

test('shouldAttemptExpressEndpoint skips same-origin /api on GitHub Pages static hosts', () => {
  assert.equal(shouldAttemptExpressEndpoint('mowadaf-education.github.io'), false);
  assert.equal(shouldAttemptExpressEndpoint('localhost'), true);
  assert.equal(
    shouldAttemptExpressEndpoint('ais-pre-taasz6avz63v2tmlffkref-711250098837.europe-west2.run.app'),
    true
  );
});

test('shouldAttemptConfiguredExpressApi and resolveExpressApiUrl enable static hosts when VITE_API_BASE_URL is configured', () => {
  assert.equal(shouldAttemptConfiguredExpressApi('mowadaf-education.github.io', ''), false);
  assert.equal(
    shouldAttemptConfiguredExpressApi('mowadaf-education.github.io', 'https://api.example.run.app/'),
    true
  );
  assert.equal(getConfiguredApiBaseUrl('https://api.example.run.app/'), 'https://api.example.run.app');
  assert.equal(getConfiguredApiBaseUrl('http://insecure.example.com'), '');
  assert.equal(
    resolveExpressApiUrl('/api/auth/session', 'https://api.example.run.app/', 'mowadaf-education.github.io'),
    'https://api.example.run.app/api/auth/session'
  );
  assert.equal(
    resolveExpressApiUrl('/api/gemini', 'https://ais-pre-abc.europe-west2.run.app', 'ais-dev-abc.europe-west2.run.app'),
    '/api/gemini'
  );
  assert.equal(resolveExpressApiUrl('/api/auth/session', ''), '/api/auth/session');
});

test('shouldDelegateExpressToCloudFunctions handles 404/405, non-JSON responses, and 503 vault delegation', () => {
  assert.equal(shouldDelegateExpressToCloudFunctions(405, '', true), true);
  assert.equal(shouldDelegateExpressToCloudFunctions(404, '', true), true);
  assert.equal(shouldDelegateExpressToCloudFunctions(200, '', false), true);
  assert.equal(shouldDelegateExpressToCloudFunctions(503, 'VAULT_DELEGATE_TO_FUNCTIONS', true), true);
  assert.equal(shouldDelegateExpressToCloudFunctions(503, 'AI_SERVICE_BUSY', true), false);
  assert.equal(shouldDelegateExpressToCloudFunctions(401, '', true), false);
});

test('formatGeminiHttpError provides actionable Arabic diagnostics for 405, 401, and invalid personal key', () => {
  const err405 = formatGeminiHttpError(405, '', true);
  assert.match(err405, /GitHub Pages/);
  assert.match(err405, /تسجيل الدخول لتفعيل التحليل السحابي/);

  const err401 = formatGeminiHttpError(401, 'Unauthorized', false);
  assert.match(err401, /تسجيل الدخول/);

  const errUserKey = formatGeminiHttpError(400, '', false, 'USER_KEY_INVALID');
  assert.match(errUserKey, /مفتاح Gemini الشخصي/);
});

test('isCorsOriginAllowed permits GitHub Pages, Cloud Run, localhost, and configured APP_URL', () => {
  assert.equal(isCorsOriginAllowed('https://mowadaf-education.github.io'), true);
  assert.equal(isCorsOriginAllowed('https://ais-pre-abc.europe-west2.run.app'), true);
  assert.equal(isCorsOriginAllowed('http://localhost:3000'), true);
  assert.equal(isCorsOriginAllowed('https://custom.edu.dz', ['https://custom.edu.dz/app']), true);
  assert.equal(isCorsOriginAllowed('https://evil.example.com', ['https://custom.edu.dz']), false);
});
