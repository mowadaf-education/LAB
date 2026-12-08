import { useState, useEffect } from 'react';
import { onSnapshot, query, orderBy } from 'firebase/firestore';
import { auth, authPersistenceReady, getUserCollection } from '../firebase';
import { attachAuthStateObserver } from '../utils/authPersistence';
import { useSchool } from '../context/SchoolContext';

export interface ResourceItem {
  id: string;
  name: string;
  type: 'equipment' | 'chemical';
  category?: string;
  unit?: string;
}

export function useResources() {
  const { schoolId } = useSchool();
  const [authUid, setAuthUid] = useState<string | null>(() => auth.currentUser?.uid || null);
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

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
    if (!authUid || !schoolId || schoolId === 'school_001') {
      setResources([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const equipmentRef = getUserCollection(schoolId, 'equipment');
    const chemicalsRef = getUserCollection(schoolId, 'chemicals');

    const unsubEquipment = onSnapshot(query(equipmentRef, orderBy('name')), (snapshot) => {
      const equipItems = snapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.data().name,
        type: 'equipment' as const,
        category: doc.data().type
      }));
      
      setResources(prev => {
        const others = prev.filter(p => p.type !== 'equipment');
        return [...others, ...equipItems].sort((a, b) => a.name.localeCompare(b.name));
      });
      setIsLoading(false);
    }, (error) => {
      console.warn('useResources equipment listener notice:', error?.code || error?.message);
      setIsLoading(false);
    });

    const unsubChemicals = onSnapshot(query(chemicalsRef, orderBy('name')), (snapshot) => {
      const chemItems = snapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.data().name,
        type: 'chemical' as const,
        category: doc.data().category,
        unit: doc.data().unit
      }));

      setResources(prev => {
        const others = prev.filter(p => p.type !== 'chemical');
        return [...others, ...chemItems].sort((a, b) => a.name.localeCompare(b.name));
      });
      setIsLoading(false);
    }, (error) => {
      console.warn('useResources chemicals listener notice:', error?.code || error?.message);
      setIsLoading(false);
    });

    return () => {
      unsubEquipment();
      unsubChemicals();
    };
  }, [schoolId, authUid]);

  return { resources, isLoading };
}
