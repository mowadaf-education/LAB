import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import fs from 'fs';
import path from 'path';

let cachedAuth: Auth | null = null;
let cachedFirestore: Firestore | null = null;

export interface FirebaseAppletWebConfig {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId?: string;
}

export function getFirebaseWebConfig(): FirebaseAppletWebConfig {
  let projectId = 'education-dz-lab';
  let apiKey = '';
  let firestoreDatabaseId: string | undefined;

  try {
    const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const config = JSON.parse(fs.readFileSync(configPath, 'utf8')) as {
        projectId?: unknown;
        apiKey?: unknown;
        firestoreDatabaseId?: unknown;
      };
      if (typeof config.projectId === 'string' && config.projectId.trim()) {
        projectId = config.projectId.trim();
      }
      if (typeof config.apiKey === 'string' && config.apiKey.trim()) {
        apiKey = config.apiKey.trim();
      }
      if (typeof config.firestoreDatabaseId === 'string' && config.firestoreDatabaseId.trim()) {
        firestoreDatabaseId = config.firestoreDatabaseId.trim();
      }
    }
  } catch (e) {
    console.warn('Could not read firebase-applet-config.json, using default projectId', e);
  }

  return { projectId, apiKey, firestoreDatabaseId };
}

function ensureAdminInitialized() {
  if (!getApps().length) {
    const { projectId } = getFirebaseWebConfig();
    initializeApp({ projectId });
  }
}

export function getAdminAuth(): Auth {
  if (!cachedAuth) {
    ensureAdminInitialized();
    cachedAuth = getAuth();
  }
  return cachedAuth;
}

export function getAdminFirestore(): Firestore {
  if (!cachedFirestore) {
    ensureAdminInitialized();
    let dbId: string | undefined;
    try {
      const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
      if (fs.existsSync(configPath)) {
        const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        dbId = config.firestoreDatabaseId;
      }
    } catch (e) {
      console.warn('Notice reading databaseId for admin firestore:', e);
    }
    cachedFirestore = dbId ? getFirestore(getApps()[0], dbId) : getFirestore();
  }
  return cachedFirestore;
}

export const adminAuth = {
  verifyIdToken: async (token: string) => {
    const auth = getAdminAuth();
    return auth.verifyIdToken(token);
  },
};
