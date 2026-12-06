import test from 'node:test';
import assert from 'node:assert/strict';
import { ROUTES } from './routes.ts';
import {
  isPublicNonWorkspaceRoute,
  normalizeRoutePath,
  PAGE_AI_ROUTE_CATALOG,
  resolvePageAiSpec,
} from './pageAiCatalog.ts';

test('Every authenticated route in ROUTES resolves to an explicit AI spec with quick actions', () => {
  const allRoutes = Array.from(new Set(Object.values(ROUTES)));
  const missingSpecs: string[] = [];

  for (const route of allRoutes) {
    if (isPublicNonWorkspaceRoute(route)) continue;
    const spec = PAGE_AI_ROUTE_CATALOG[route];
    if (!spec) {
      missingSpecs.push(route);
      continue;
    }
    assert.ok(spec.titleAr.trim().length > 0, `Route ${route} should have Arabic title`);
    assert.ok(spec.quickActions.length > 0, `Route ${route} should have tailored quick actions`);
    assert.ok(spec.capabilities.includes('voice'), `Route ${route} should support voice dictation`);
    assert.ok(spec.capabilities.includes('tts'), `Route ${route} should support spoken responses`);
  }

  assert.deepEqual(missingSpecs, [], `Uncovered workspace routes: ${missingSpecs.join(', ')}`);
});

test('Public auth and legal routes are cleanly excluded from workspace AI injection', () => {
  assert.equal(isPublicNonWorkspaceRoute(ROUTES.LOGIN), true);
  assert.equal(isPublicNonWorkspaceRoute(ROUTES.SIGNUP), true);
  assert.equal(isPublicNonWorkspaceRoute(ROUTES.PRIVACY_POLICY), true);
  assert.equal(isPublicNonWorkspaceRoute(ROUTES.TERMS_OF_SERVICE), true);
  assert.equal(isPublicNonWorkspaceRoute(ROUTES.DATA_DELETION), true);
  assert.equal(isPublicNonWorkspaceRoute(ROUTES.HOME), false);
  assert.equal(isPublicNonWorkspaceRoute(ROUTES.CHEMICALS), false);
});

test('resolvePageAiSpec normalizes query strings and unknown subroutes gracefully', () => {
  assert.equal(normalizeRoutePath('/chemicals?tab=low'), '/chemicals');
  const chemSpec = resolvePageAiSpec('/chemicals?tab=low');
  assert.equal(chemSpec.domain, 'inventory');
  assert.equal(chemSpec.supportsCamera, true);

  const simSpec = resolvePageAiSpec(ROUTES.VIRTUAL_MICROSCOPE);
  assert.equal(simSpec.domain, 'scientific');
  assert.equal(simSpec.supportsStemTutor, true);

  const fallbackSpec = resolvePageAiSpec('/custom-unknown-page');
  assert.ok(fallbackSpec.quickActions.length >= 1);
  assert.ok(fallbackSpec.titleAr.length > 0);
});
