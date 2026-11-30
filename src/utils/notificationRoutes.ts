import { ROUTES } from '../config/routes';

const REGISTERED_ROUTES = new Set<string>(Object.values(ROUTES));

const LEGACY_ROUTE_ALIASES: Record<string, string> = {
  '/inventory/equipment': ROUTES.EQUIPMENT,
  '/inventory/chemicals': ROUTES.CHEMICALS,
  '/inventory/glassware': ROUTES.GLASSWARE_STORE,
  '/inventory/maintenance': ROUTES.MAINTENANCE,
  '/inventory/tech': ROUTES.TECH_INVENTORY,
  '/experiments': ROUTES.LAB_EXPERIMENTS,
};

/**
 * Resolves a notification or search destination path to a valid registered route
 * so clicking "عرض التفاصيل" never redirects to /#/not-found.
 */
export function resolveNotificationLink(rawLink?: string | null): string {
  if (!rawLink || typeof rawLink !== 'string') {
    return ROUTES.HOME;
  }

  let trimmed = rawLink.trim();
  if (!trimmed) {
    return ROUTES.HOME;
  }

  // Strip accidental HashRouter prefixes (e.g. "#/equipment" or "/#/equipment")
  trimmed = trimmed.replace(/^\/?#/, '');

  if (!trimmed.startsWith('/')) {
    trimmed = `/${trimmed}`;
  }

  const match = trimmed.match(/^([^?#]+)(.*)$/);
  const rawPath = match ? match[1] : trimmed;
  const suffix = match ? match[2] : '';

  const normalizedPath = rawPath.length > 1 ? rawPath.replace(/\/+$/, '') : rawPath;
  const mappedPath = LEGACY_ROUTE_ALIASES[normalizedPath] ?? normalizedPath;

  if (REGISTERED_ROUTES.has(mappedPath)) {
    return `${mappedPath}${suffix}`;
  }

  return ROUTES.HOME;
}
