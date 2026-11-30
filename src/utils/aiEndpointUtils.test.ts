import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildApiEndpointUrl,
  formatGeminiHttpError,
  isCorsOriginAllowed,
  isStaticHostingHostname,
  normalizeApiBaseUrl,
  shouldAttemptExpressEndpoint,
} from './aiEndpointUtils';

test('detects static GitHub Pages hostnames accurately', () => {
  assert.equal(isStaticHostingHostname('mowadaf-education.github.io'), true);
  assert.equal(isStaticHostingHostname('example.gitlab.io'), true);
  assert.equal(isStaticHostingHostname('localhost'), false);
  assert.equal(isStaticHostingHostname('ais-pre-taasz6avz63v2tmlffkref-711250098837.europe-west2.run.app'), false);
});

test('shouldAttemptExpressEndpoint skips same-origin /api on GitHub Pages unless VITE_API_BASE_URL is configured', () => {
  assert.equal(shouldAttemptExpressEndpoint('', 'mowadaf-education.github.io'), false);
  assert.equal(
    shouldAttemptExpressEndpoint('https://backend.example.com/', 'mowadaf-education.github.io'),
    true
  );
  assert.equal(shouldAttemptExpressEndpoint('', 'localhost'), true);
  assert.equal(
    shouldAttemptExpressEndpoint('', 'ais-pre-taasz6avz63v2tmlffkref-711250098837.europe-west2.run.app'),
    true
  );
});

test('buildApiEndpointUrl normalizes slashes properly', () => {
  assert.equal(normalizeApiBaseUrl('https://api.example.com///'), 'https://api.example.com');
  assert.equal(
    buildApiEndpointUrl('/api/gemini/glassware-identify', 'https://api.example.com/'),
    'https://api.example.com/api/gemini/glassware-identify'
  );
  assert.equal(buildApiEndpointUrl('api/gemini', ''), '/api/gemini');
});

test('formatGeminiHttpError provides actionable Arabic diagnostics for 405 and 401', () => {
  const err405 = formatGeminiHttpError(405, '', true);
  assert.match(err405, /GitHub Pages/);
  assert.match(err405, /VITE_API_BASE_URL/);

  const err401 = formatGeminiHttpError(401, 'Unauthorized', false);
  assert.match(err401, /تسجيل الدخول/);
});

test('isCorsOriginAllowed permits GitHub Pages, Cloud Run, localhost, and configured APP_URL', () => {
  assert.equal(isCorsOriginAllowed('https://mowadaf-education.github.io'), true);
  assert.equal(isCorsOriginAllowed('https://ais-pre-abc.europe-west2.run.app'), true);
  assert.equal(isCorsOriginAllowed('http://localhost:3000'), true);
  assert.equal(isCorsOriginAllowed('https://custom.edu.dz', ['https://custom.edu.dz/app']), true);
  assert.equal(isCorsOriginAllowed('https://evil.example.com', ['https://custom.edu.dz']), false);
});
