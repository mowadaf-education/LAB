import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryClient } from '../lib/queryClient';
import { auth, authPersistenceReady, getUserCollection } from '../firebase';
import { getDocs } from 'firebase/firestore';
import { attachAuthStateObserver } from '../utils/authPersistence';
import { useSchool } from '../context/SchoolContext';

/**
 * Clears offline cache entries from localStorage.
 * If userId is specified, removes only that user's cached items; otherwise removes all offline caches.
 */
export function clearOfflineCache(userId?: string) {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('offline_cache_')) {
        if (!userId || k.startsWith(`offline_cache_${userId}_`)) {
          keysToRemove.push(k);
        }
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch {
    // Ignore storage errors
  }
}

// Auto-purge caches when signed out, only after persistence & authStateReady() settle
if (typeof window !== 'undefined') {
  attachAuthStateObserver(
    auth,
    (user) => {
      if (!user) {
        clearOfflineCache();
        queryClient.clear();
      }
    },
    { persistenceReady: authPersistenceReady, waitForReady: true }
  );
}

function getCacheKey(key: string, uid?: string | null): string | null {
  const activeUid = uid || auth.currentUser?.uid;
  if (!activeUid) return null;
  return `offline_cache_${activeUid}_${key}`;
}

const EMPTY_ARRAY: unknown[] = [];

/**
 * Firestore-only collection hook (retaining signature compatibility while removing legacy SQL/REST calls).
 */
export function useSqlCollection<T>(key: string, _endpoint?: string) {
  const { schoolId, loadedUid } = useSchool();
  const [authUid, setAuthUid] = useState<string | null>(() => auth.currentUser?.uid || null);
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    return attachAuthStateObserver(
      auth,
      (u) => {
        setAuthUid(u?.uid || null);
      },
      { persistenceReady: authPersistenceReady }
    );
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const effectiveSchoolId =
    schoolId && schoolId !== 'school_001' ? schoolId : authUid;
  const isReady = Boolean(authUid) && loadedUid === authUid && Boolean(effectiveSchoolId);

  const { data, isLoading, error, refetch } = useQuery<T[]>({
    queryKey: [key, authUid, effectiveSchoolId],
    enabled: isReady,
    queryFn: async () => {
      if (!authUid || !effectiveSchoolId) return [];
      const cacheKey = getCacheKey(key, authUid);
      let firestoreResponded = false;

      try {
        if (auth.currentUser) {
          const colRef = getUserCollection(effectiveSchoolId, key);
          const snap = await getDocs(colRef);
          firestoreResponded = true;

          if (!snap.empty) {
            const firestoreItems = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as T[];
            if (cacheKey) {
              try {
                localStorage.setItem(cacheKey, JSON.stringify(firestoreItems));
              } catch {
                // Ignore quota
              }
            }
            return firestoreItems;
          }

          if (effectiveSchoolId !== auth.currentUser.uid) {
            const uidSnap = await getDocs(getUserCollection(auth.currentUser.uid, key));
            if (!uidSnap.empty) {
              const uidItems = uidSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as T[];
              if (cacheKey) {
                try {
                  localStorage.setItem(cacheKey, JSON.stringify(uidItems));
                } catch {
                  // Ignore quota
                }
              }
              return uidItems;
            }
          }
        }
      } catch (fsErr) {
        console.warn(`Firestore query error in useSqlCollection(${key}):`, fsErr);
      }

      if (firestoreResponded) {
        if (cacheKey) {
          try {
            localStorage.setItem(cacheKey, JSON.stringify([]));
          } catch {
            // Ignore quota
          }
        }
        return [];
      }

      if (cacheKey) {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          try {
            const parsed = JSON.parse(cached) as T[];
            if (Array.isArray(parsed) && parsed.length > 0) {
              return parsed;
            }
          } catch {
            // Ignore parse error
          }
        }
      }

      return [];
    },
    placeholderData: () => {
      if (!isReady) return undefined;
      const cacheKey = getCacheKey(key, authUid);
      if (!cacheKey) return undefined;
      try {
        const cached = localStorage.getItem(cacheKey);
        return cached ? (JSON.parse(cached) as T[]) : undefined;
      } catch {
        return undefined;
      }
    },
    staleTime: 1000 * 60 * 5,
    retry: (failureCount, err) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) return false;
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('permission') || msg.includes('User not authenticated')) return false;
      return failureCount < 2;
    },
  });

  const finalData = data;
  const invalidate = () => queryClient.invalidateQueries({ queryKey: [key] });

  return {
    data: (finalData ?? EMPTY_ARRAY) as T[],
    loading: isLoading && !finalData,
    error,
    refetch,
    invalidate,
    isOffline,
  };
}
