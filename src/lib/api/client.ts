import { auth } from '../../firebase';
import { resolveExpressApiUrl, shouldAttemptConfiguredExpressApi } from '../../utils/aiEndpointUtils';

export async function fetchWithAuth(url: string, options: RequestInit = {}) {
  let user = auth.currentUser;
  if (!user && typeof auth.authStateReady === 'function') {
    await auth.authStateReady();
    user = auth.currentUser;
  }

  const runtimeHost = typeof window !== 'undefined' ? window.location?.hostname : '';
  const hasServerApi = shouldAttemptConfiguredExpressApi(runtimeHost);

  if (!user && !hasServerApi) {
    throw new Error('User not authenticated');
  }

  const headers = new Headers(options.headers || {});
  if (user) {
    const token = await user.getIdToken();
    headers.set('Authorization', `Bearer ${token}`);
  }
  headers.set('X-Requested-With', 'XMLHttpRequest');
  if (!headers.has('Content-Type') && options.method && options.method !== 'GET') {
    headers.set('Content-Type', 'application/json');
  }

  // Pass active school ID header if stored locally, to be validated against server records
  if (!headers.has('x-school-id')) {
    try {
      const storedSchool =
        localStorage.getItem('algeria_lab_school_id') || localStorage.getItem('active_school_id');
      const activeSchool = storedSchool && storedSchool !== 'school_001' && storedSchool.trim() !== '' ? storedSchool.trim() : null;
      if (activeSchool) {
        headers.set('x-school-id', activeSchool);
      } else {
        const localSettings = localStorage.getItem('lab_settings');
        if (localSettings) {
          const parsed = JSON.parse(localSettings);
          const schoolClaim = parsed.schoolId || parsed.school;
          if (schoolClaim) {
            headers.set('x-school-id', schoolClaim);
          }
        }
      }
    } catch {
      // Ignore
    }
  }

  const targetUrl = resolveExpressApiUrl(url);
  const response = await fetch(targetUrl, {
    ...options,
    credentials: 'include',
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}
