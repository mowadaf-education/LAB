import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatGeminiHttpError,
  isCorsOriginAllowed,
  isStaticHostingHostname,
  shouldAttemptExpressEndpoint,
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

test('formatGeminiHttpError provides actionable Arabic diagnostics for 405 and 401', () => {
  const err405 = formatGeminiHttpError(405, '', true);
  assert.match(err405, /GitHub Pages/);
  assert.match(err405, /تسجيل الدخول لتفعيل التحليل السحابي/);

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
