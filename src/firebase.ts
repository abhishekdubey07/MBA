import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
} from 'firebase/firestore';
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
} from 'firebase/storage';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

// CRITICAL: Always pass the explicit named database ID from firebase-applet-config.json
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const storage = getStorage(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const ADMIN_EMAIL = 'yodha740@gmail.com';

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

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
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

// Validate connection once at startup
export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'appMeta', 'publicStats'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    return true;
  }
}

export async function loginWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function logoutUser() {
  return signOut(auth);
}

/**
 * Converts a citizen's Name/Username into a deterministic Firebase Auth email identifier.
 * If the user enters a real email containing "@", it is passed through directly.
 */
export function nameToAuthEmail(nameOrEmail: string): string {
  const trimmed = nameOrEmail.trim();
  if (trimmed.includes('@')) {
    return trimmed.toLowerCase();
  }
  const slug = trimmed
    .toLowerCase()
    .replace(/\s+/g, '.')
    .replace(/[^a-z0-9._-]/g, '')
    .replace(/\.{2,}/g, '.')
    .replace(/^\.+|\.+$/g, '');
  if (slug.length < 3) {
    throw new Error('Please enter a name with at least 3 English letters or numbers (or use an email).');
  }
  return `${slug}@users.missionbadlega.in`;
}

export async function signUpWithNamePassword(name: string, password: string) {
  const cleanName = name.trim().slice(0, 120);
  const email = nameToAuthEmail(cleanName);
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (cleanName) {
    await updateProfile(cred.user, { displayName: cleanName });
  }
  return cred;
}

export async function signInWithNamePassword(name: string, password: string) {
  const email = nameToAuthEmail(name);
  return signInWithEmailAndPassword(auth, email, password);
}

/**
 * Uploads an image file to Firebase Storage under /civic-evidence/{uid}/{filename}.
 * Keep Storage security rules configured in Firebase Console. Never stores raw base64 in Firestore.
 */
export async function uploadCivicPhoto(file: File, folder: string): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required before uploading evidence photos.');
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 64);
  const path = `civic-evidence/${folder}/${uid}/${Date.now()}_${safeName}`;
  const storageRef = ref(storage, path);

  const uploadTask = (async () => {
    await uploadBytes(storageRef, file, { contentType: file.type || 'image/jpeg' });
    return getDownloadURL(storageRef);
  })();

  const timeoutTask = new Promise<never>((_, reject) => {
    window.setTimeout(() => reject(new Error('Storage upload timed out')), 6000);
  });

  return Promise.race([uploadTask, timeoutTask]);
}

export { firebaseConfig };
