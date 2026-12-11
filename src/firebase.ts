import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  initializeFirestore,
  getFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  setLogLevel,
  Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

// Silence internal @firebase/firestore console.error spam when offline or when GCP Token Service API is propagating
try {
  setLogLevel('silent');
} catch {
  // Ignore if setLogLevel is unavailable
}

const app = initializeApp(firebaseConfig);

let firestoreDb: Firestore;
try {
  firestoreDb = initializeFirestore(
    app,
    {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    },
    firebaseConfig.firestoreDatabaseId
  );
} catch {
  firestoreDb = getFirestore(app, firebaseConfig.firestoreDatabaseId);
}

export const db = firestoreDb;
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const CACHED_CLOUD_USER_KEY = 'officer_verified_cloud_user';

export interface CloudUserIdentity {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  firestoreTokenValid?: boolean;
}

export function getSavedCloudUser(): CloudUserIdentity | null {
  try {
    const raw = localStorage.getItem(CACHED_CLOUD_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveCloudUser(identity: CloudUserIdentity | null) {
  try {
    if (!identity) {
      localStorage.removeItem(CACHED_CLOUD_USER_KEY);
    } else {
      localStorage.setItem(CACHED_CLOUD_USER_KEY, JSON.stringify(identity));
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Verifies whether the Firebase Auth user can obtain a valid ID token for Firestore.
 * If the GCP project has `securetoken.googleapis.com` disabled, preserves the user's
 * authenticated identity locally and signs out the underlying Firebase Auth instance
 * so Firestore does not repeatedly fail on `securetoken.googleapis.com`.
 */
export async function verifyAuthTokenOrFallback(user: User): Promise<CloudUserIdentity> {
  const identity: CloudUserIdentity = {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    firestoreTokenValid: true,
  };

  try {
    await user.getIdToken();
    saveCloudUser(identity);
    return identity;
  } catch (err: any) {
    const msg = String(err?.message || err || '');
    if (
      msg.includes('token-service-api-has-not-been-used') ||
      msg.includes('securetoken.googleapis.com') ||
      msg.includes('auth/')
    ) {
      identity.firestoreTokenValid = false;
      saveCloudUser(identity);
      try {
        await signOut(auth);
      } catch {
        // Ignore signOut error
      }
      return identity;
    }
    saveCloudUser(identity);
    return identity;
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function signInWithGoogle(): Promise<CloudUserIdentity> {
  const credential = await signInWithPopup(auth, googleProvider);
  return verifyAuthTokenOrFallback(credential.user);
}

export async function signOutFromCloud() {
  saveCloudUser(null);
  try {
    await signOut(auth);
  } catch {
    // Ignore
  }
}
