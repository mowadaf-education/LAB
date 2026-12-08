import { useState, useEffect } from 'react';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { auth, authPersistenceReady, db, handleFirestoreError, OperationType } from '../firebase';
import { attachAuthStateObserver } from '../utils/authPersistence';

export const DEFAULT_TIME_SLOTS = [
  '08:00 - 09:00',
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:00 - 12:00',
  '13:00 - 14:00',
  '14:00 - 15:00',
  '15:00 - 16:00',
  '16:00 - 17:00',
  '08:00 - 10:00',
  '10:00 - 12:00',
  '13:00 - 15:00',
  '15:00 - 17:00'
];

export function useTimeSlots() {
  const [authUid, setAuthUid] = useState<string | null>(() => auth.currentUser?.uid || null);
  const [timeSlots, setTimeSlots] = useState<string[]>(DEFAULT_TIME_SLOTS);
  const [loading, setLoading] = useState(true);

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
    if (!authUid) {
      setTimeSlots(DEFAULT_TIME_SLOTS);
      setLoading(false);
      return;
    }

    setLoading(true);
    const docRef = doc(db, 'settings', authUid);
    
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.timeSlots && Array.isArray(data.timeSlots)) {
          setTimeSlots(data.timeSlots);
        }
      }
      setLoading(false);
    }, (error) => {
      console.warn('useTimeSlots listener notice:', error?.code || error?.message);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [authUid]);

  const saveTimeSlots = async (newSlots: string[]) => {
    if (!auth.currentUser) return;

    try {
      const docRef = doc(db, 'settings', auth.currentUser.uid);
      await setDoc(docRef, { timeSlots: newSlots }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `settings/${auth.currentUser.uid}`);
    }
  };

  return { timeSlots, saveTimeSlots, loading };
}
