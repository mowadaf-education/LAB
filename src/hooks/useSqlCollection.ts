import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryClient } from '../lib/queryClient';
import { auth, getUserCollection } from '../firebase';
import { getDocs } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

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

// Auto-purge caches when signed out to prevent cross-account data leaks
if (typeof window !== 'undefined') {
  onAuthStateChanged(auth, (user) => {
    if (!user) {
      clearOfflineCache();
    }
  });
}

function getCacheKey(key: string): string | null {
  const user = auth.currentUser;
  if (!user) return null;
  return `offline_cache_${user.uid}_${key}`;
}

function getActiveSchoolId(): string | null {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('algeria_lab_school_id');
    if (stored && stored !== 'school_001' && stored.trim() !== '') {
      return stored.trim();
    }
  }
  return auth.currentUser?.uid || null;
}

const EMPTY_ARRAY: any[] = [];

/**
 * Firestore-only collection hook (retaining signature compatibility while removing legacy SQL/REST calls).
 */
export function useSqlCollection<T>(key: string, _endpoint?: string) {
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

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

  const { data, isLoading, error, refetch } = useQuery<T[]>({
    queryKey: [key, auth.currentUser?.uid],
    queryFn: async () => {
      const cacheKey = getCacheKey(key);
      let firestoreResponded = false;

      try {
        if (auth.currentUser) {
          const activeSchoolId = getActiveSchoolId() || auth.currentUser.uid;
          const colRef = getUserCollection(activeSchoolId, key);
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

          if (activeSchoolId !== auth.currentUser.uid) {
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
      const cacheKey = getCacheKey(key);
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
