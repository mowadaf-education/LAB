import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveNotificationLink } from './notificationRoutes';
import { ROUTES } from '../config/routes';

test('maps legacy inventory and experiment routes to valid ROUTES', () => {
  assert.equal(resolveNotificationLink('/inventory/equipment'), ROUTES.EQUIPMENT);
  assert.equal(resolveNotificationLink('/inventory/chemicals'), ROUTES.CHEMICALS);
  assert.equal(resolveNotificationLink('/inventory/maintenance'), ROUTES.MAINTENANCE);
  assert.equal(resolveNotificationLink('/inventory/glassware'), ROUTES.GLASSWARE_STORE);
  assert.equal(resolveNotificationLink('/inventory/tech'), ROUTES.TECH_INVENTORY);
  assert.equal(resolveNotificationLink('/experiments'), ROUTES.LAB_EXPERIMENTS);
});

test('preserves already-valid routes and optional query/hash suffixes', () => {
  assert.equal(resolveNotificationLink('/chemicals'), ROUTES.CHEMICALS);
  assert.equal(resolveNotificationLink('/equipment'), ROUTES.EQUIPMENT);
  assert.equal(resolveNotificationLink('/equipment/'), ROUTES.EQUIPMENT);
  assert.equal(resolveNotificationLink('/equipment?tab=broken'), `${ROUTES.EQUIPMENT}?tab=broken`);
});

test('normalizes missing leading slash and hash-router prefixes', () => {
  assert.equal(resolveNotificationLink('#/equipment'), ROUTES.EQUIPMENT);
  assert.equal(resolveNotificationLink('/#/chemicals'), ROUTES.CHEMICALS);
  assert.equal(resolveNotificationLink('chemicals'), ROUTES.CHEMICALS);
});

test('falls back safely to home route for unknown or empty links', () => {
  assert.equal(resolveNotificationLink(undefined), ROUTES.HOME);
  assert.equal(resolveNotificationLink(''), ROUTES.HOME);
  assert.equal(resolveNotificationLink('/non-existent-route'), ROUTES.HOME);
  assert.equal(resolveNotificationLink('/not-found'), ROUTES.HOME);
});
