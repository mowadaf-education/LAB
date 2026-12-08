import { useEffect, useRef, useState } from 'react';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db, auth, authPersistenceReady } from '../firebase';
import { attachAuthStateObserver } from '../utils/authPersistence';
import { useSchool } from '../context/SchoolContext';
import { useUserRole } from '../context/UserRoleContext';

export default function FirebaseSetup({ onComplete }: { onComplete?: () => void }): null {
  const { schoolId, loadedUid } = useSchool();
  const { currentRole, syncedUid } = useUserRole();
  const [authUid, setAuthUid] = useState<string | null>(() => auth.currentUser?.uid || null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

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
    let isMounted = true;

    const completeSetup = () => {
      if (isMounted && onCompleteRef.current) {
        onCompleteRef.current();
      }
    };

    const setupData = async () => {
      const currentUser = auth.currentUser;
      if (!currentUser || !authUid) {
        completeSetup();
        return;
      }

      // Wait until SchoolContext and UserRoleContext have resolved for this UID
      if (loadedUid !== authUid || syncedUid !== authUid) {
        return;
      }

      if (!schoolId || schoolId === 'school_001') {
        completeSetup();
        return;
      }

      try {
        const memberRef = doc(db, 'schools', schoolId, 'members', currentUser.uid);
        const memberSnap = await getDoc(memberRef);

        if (!memberSnap.exists()) {
          await setDoc(
            memberRef,
            {
              uid: currentUser.uid,
              email: currentUser.email,
              role: currentRole || 'lab_manager',
              displayName:
                currentUser.displayName ||
                currentUser.phoneNumber ||
                currentUser.email?.split('@')[0] ||
                'Member',
              joinedAt: new Date().toISOString(),
            },
            { merge: true }
          );
        }
      } catch (error: any) {
        console.warn('FirebaseSetup: Bootstrap member notice:', error?.code || error?.message);
      } finally {
        completeSetup();
      }
    };

    setupData();

    // Safety timeout: If setup takes longer than 6 seconds, force complete
    const timeout = setTimeout(() => {
      completeSetup();
    }, 6000);

    return () => {
      isMounted = false;
      clearTimeout(timeout);
    };
  }, [authUid, schoolId, loadedUid, syncedUid, currentRole]);

  return null;
}
