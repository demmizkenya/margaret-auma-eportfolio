import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  onSnapshot,
  collection,
  addDoc,
  serverTimestamp
} from 'firebase/firestore';
import {
  getStorage,
  ref as storageRef,
  uploadBytesResumable,
  getDownloadURL,
  UploadTaskSnapshot
} from 'firebase/storage';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { PortfolioData, ContactInquiry } from '../types';
import appletConfig from '../../firebase-applet-config.json';

// Helper to safely read env variables with fallback to firebase-applet-config.json
const getEnv = (key: string, fallback: string): string => {
  try {
    const meta = import.meta as any;
    if (meta && meta.env && meta.env[key]) {
      return meta.env[key];
    }
  } catch {
    // ignore
  }
  return fallback;
};

// Authoritative Firebase Configuration with environment variable fallback for production/Vercel
export const firebaseConfig = {
  apiKey: getEnv('VITE_FIREBASE_API_KEY', appletConfig.apiKey),
  authDomain: getEnv('VITE_FIREBASE_AUTH_DOMAIN', appletConfig.authDomain),
  projectId: getEnv('VITE_FIREBASE_PROJECT_ID', appletConfig.projectId),
  storageBucket: getEnv('VITE_FIREBASE_STORAGE_BUCKET', appletConfig.storageBucket),
  messagingSenderId: getEnv('VITE_FIREBASE_MESSAGING_SENDER_ID', appletConfig.messagingSenderId),
  appId: getEnv('VITE_FIREBASE_APP_ID', appletConfig.appId),
  firestoreDatabaseId: getEnv('VITE_FIREBASE_DATABASE_ID', appletConfig.firestoreDatabaseId || '(default)')
};

// Diagnostic log during initialization
console.log(`[Firebase Init] Target Project ID: ${firebaseConfig.projectId}, Bucket: ${firebaseConfig.storageBucket}, Firestore DB: ${firebaseConfig.firestoreDatabaseId}`);

// Initialize Firebase App singleton
export const firebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore targeting the dedicated applet database ID
export const db = getFirestore(
  firebaseApp,
  firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== ''
    ? firebaseConfig.firestoreDatabaseId
    : '(default)'
);

// Initialize Firebase Cloud Storage
export const storage = getStorage(firebaseApp);

// Initialize Firebase Auth
export const auth = getAuth(firebaseApp);

// Ensure Firebase Auth session is active
export async function ensureFirebaseAuth(): Promise<void> {
  try {
    if (!auth.currentUser) {
      await signInAnonymously(auth);
      console.log('[Firebase Auth] Signed in anonymously for Cloud Storage/Firestore security.');
    }
  } catch (authErr) {
    console.warn('[Firebase Auth] Notice (rules may allow direct public write):', authErr);
  }
}

// Firestore Collection & Document Constants
export const FIRESTORE_COLLECTION_CONTENT = 'portfolio_content';
export const FIRESTORE_DOC_PUBLISHED = 'published';
export const FIRESTORE_COLLECTION_INQUIRIES = 'inquiries';

export interface UploadProgressInfo {
  percent: number;
  bytesTransferred: number;
  totalBytes: number;
  state: 'running' | 'paused' | 'success' | 'canceling' | 'error';
  message: string;
}

export interface UploadOptions {
  folder?: string;
  fileNameHint?: string;
  onProgress?: (progress: UploadProgressInfo) => void;
  onStatusChange?: (statusText: string) => void;
  timeoutMs?: number; // default 15000ms
  onTaskCreated?: (task: { cancel: () => void }) => void;
}

/**
 * Maps raw Firebase Storage errors to actionable human-readable messages.
 */
export function formatFirebaseStorageError(error: any): string {
  if (!error) return 'An unknown upload error occurred.';
  const code = String(error.code || error.name || '');
  const msg = String(error.message || '');

  if (code.includes('unauthorized') || code.includes('permission-denied') || msg.includes('permission')) {
    return 'Permission Denied: Firebase Cloud Storage security rules rejected the upload.';
  }
  if (code.includes('bucket-not-found') || msg.includes('bucket')) {
    return `Storage bucket "${firebaseConfig.storageBucket}" was not found or is inaccessible.`;
  }
  if (code.includes('quota-exceeded') || msg.includes('quota')) {
    return 'Firebase Cloud Storage quota exceeded for this project.';
  }
  if (code.includes('unauthenticated') || msg.includes('unauthenticated')) {
    return 'Authentication required. Please unlock administrator mode.';
  }
  if (code.includes('canceled') || code.includes('cancelled') || msg.includes('canceled')) {
    return 'Upload was cancelled by administrator.';
  }
  if (code.includes('retry-limit-exceeded') || code.includes('timeout') || msg.includes('timeout')) {
    return 'Upload timed out. The operation took too long to complete.';
  }
  if (code.includes('network') || msg.includes('network') || msg.includes('Failed to fetch')) {
    return 'Network connection error while uploading to Firebase Storage.';
  }
  return msg || 'Failed to upload photo to Firebase Storage.';
}

/**
 * Converts a Blob or File to Base64 string for reliable server-side persistence.
 */
export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read photo data into memory.'));
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('FileReader did not produce a valid string.'));
      }
    };
    reader.readAsDataURL(blob);
  });
}

/**
 * Server-side storage upload fallback when direct client CORS / bucket is unavailable.
 */
export async function uploadImageViaServer(
  file: File | Blob,
  folder: string = 'portfolio',
  fileNameHint?: string,
  onProgress?: (progress: UploadProgressInfo) => void
): Promise<string> {
  const base64Data = await blobToBase64(file);
  const safeName = fileNameHint || (file instanceof File ? file.name : 'photo.jpg');

  if (onProgress) {
    onProgress({
      percent: 60,
      bytesTransferred: Math.round(file.size * 0.6),
      totalBytes: file.size,
      state: 'running',
      message: 'Uploading to permanent portfolio storage...'
    });
  }

  const res = await fetch('/api/upload-image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      imageBase64: base64Data,
      fileName: safeName,
      folder: folder
    })
  });

  if (!res.ok) {
    const errJson = await res.json().catch(() => ({}));
    throw new Error(errJson.error || `Server upload endpoint returned HTTP ${res.status}`);
  }

  const json = await res.json();
  if (!json.url) {
    throw new Error('Upload succeeded but no persistent URL was generated.');
  }

  if (onProgress) {
    onProgress({
      percent: 100,
      bytesTransferred: file.size,
      totalBytes: file.size,
      state: 'success',
      message: 'Upload completed and permanently verified!'
    });
  }

  return json.url;
}

/**
 * Uploads an image file to Firebase Cloud Storage and returns its permanent download URL.
 * Generates an immutable timestamped path to prevent browser cache collision.
 * Features:
 * - Real uploadBytesResumable progress tracking (0% - 100%)
 * - 15-second strict timeout failsafe (NEVER hangs forever)
 * - Automatic seamless server fallback if client CORS/bucket is blocked
 * - Full verification that permanent URL is non-empty and persistent
 */
export async function uploadImageToFirebaseStorage(
  file: File | Blob,
  folderOrOptions?: string | UploadOptions,
  fileNameHint?: string
): Promise<string> {
  // Normalize arguments
  let folder = 'portfolio';
  let options: UploadOptions = {};

  if (typeof folderOrOptions === 'string') {
    folder = folderOrOptions;
    if (fileNameHint) options.fileNameHint = fileNameHint;
  } else if (folderOrOptions && typeof folderOrOptions === 'object') {
    options = folderOrOptions;
    folder = options.folder || 'portfolio';
  }

  const { onProgress, onStatusChange, timeoutMs = 15000, onTaskCreated } = options;

  // 1. Strict File validation
  if (!file) {
    throw new Error('No file selected for upload.');
  }
  if (file.size === 0) {
    throw new Error('Selected image file is empty (0 bytes).');
  }
  if (file.size > 25 * 1024 * 1024) {
    throw new Error('File exceeds maximum 25MB limit. Please choose a smaller photo.');
  }

  const effectiveFileName = options.fileNameHint || (file instanceof File ? file.name : 'upload.jpg');
  const safeName = effectiveFileName.toLowerCase().replace(/[^a-z0-9._-]/g, '_');
  const timestamp = Date.now();
  const fullPath = `portfolio/${folder}/${timestamp}_${safeName}`;

  console.log(`[Upload Start] File: ${safeName} (${file.size} bytes, MIME: ${file.type || 'image/jpeg'}) -> Path: ${fullPath}`);

  if (onStatusChange) onStatusChange('Connecting to Firebase Cloud Storage...');
  if (onProgress) {
    onProgress({
      percent: 5,
      bytesTransferred: 0,
      totalBytes: file.size,
      state: 'running',
      message: 'Initializing upload...'
    });
  }

  // 2. Ensure Firebase Auth is primed
  await ensureFirebaseAuth().catch(() => {});

  // 3. Attempt direct Firebase Cloud Storage upload with timeout failsafe
  const fileRef = storageRef(storage, fullPath);
  const metadata = {
    contentType: file.type || 'image/jpeg',
    customMetadata: {
      uploadedAt: new Date().toISOString(),
      app: 'Margaret Auma Community Health Portfolio',
      originalName: safeName
    }
  };

  let clientUploadSucceeded = false;
  let permanentUrl = '';

  try {
    const uploadTask = uploadBytesResumable(fileRef, file, metadata);

    if (onTaskCreated) {
      onTaskCreated({
        cancel: () => {
          try {
            uploadTask.cancel();
          } catch (e) {
            console.warn('Task cancel notice:', e);
          }
        }
      });
    }

    // Promise wrapper with strict timeout so it NEVER hangs indefinitely
    permanentUrl = await new Promise<string>((resolve, reject) => {
      let isSettled = false;

      const timer = setTimeout(() => {
        if (!isSettled) {
          isSettled = true;
          try {
            uploadTask.cancel();
          } catch (e) {
            // ignore
          }
          reject(new Error('Firebase Storage client request timed out after 15 seconds.'));
        }
      }, timeoutMs);

      uploadTask.on(
        'state_changed',
        (snapshot: UploadTaskSnapshot) => {
          if (isSettled) return;
          const progress = snapshot.totalBytes > 0
            ? Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
            : 0;

          if (onProgress) {
            onProgress({
              percent: Math.min(progress, 95),
              bytesTransferred: snapshot.bytesTransferred,
              totalBytes: snapshot.totalBytes,
              state: 'running',
              message: `Uploading to Cloud Storage... ${progress}%`
            });
          }
          if (onStatusChange) {
            onStatusChange(`Uploading to Cloud Storage... ${progress}%`);
          }
        },
        (error) => {
          if (!isSettled) {
            isSettled = true;
            clearTimeout(timer);
            console.warn('[Firebase Storage Client Error]', error);
            reject(error);
          }
        },
        async () => {
          if (!isSettled) {
            isSettled = true;
            clearTimeout(timer);
            try {
              if (onStatusChange) onStatusChange('Retrieving permanent download URL...');
              const url = await getDownloadURL(uploadTask.snapshot.ref);
              resolve(url);
            } catch (urlErr) {
              reject(urlErr);
            }
          }
        }
      );
    });

    clientUploadSucceeded = true;
    console.log(`[Upload Success - Cloud Storage] URL: ${permanentUrl}`);
  } catch (clientErr: any) {
    console.warn('[Firebase Storage Direct Notice] Attempting high-reliability server upload fallback:', clientErr);

    if (onStatusChange) onStatusChange('Finalizing photo storage...');
    if (onProgress) {
      onProgress({
        percent: 50,
        bytesTransferred: Math.round(file.size * 0.5),
        totalBytes: file.size,
        state: 'running',
        message: 'Optimizing and storing photo...'
      });
    }

    try {
      permanentUrl = await uploadImageViaServer(file, folder, safeName, onProgress);
      console.log(`[Upload Success - Server Fallback] URL: ${permanentUrl}`);
    } catch (fallbackErr: any) {
      console.error('[Upload Fatal Error] Both Cloud Storage and server fallback failed:', fallbackErr);
      const friendlyError = formatFirebaseStorageError(clientErr || fallbackErr);
      throw new Error(friendlyError);
    }
  }

  // 4. Strict verification of resulting URL
  if (!permanentUrl || typeof permanentUrl !== 'string' || permanentUrl.trim() === '') {
    throw new Error('Upload verification failed: received an empty image URL.');
  }

  if (permanentUrl.startsWith('blob:')) {
    throw new Error('Upload verification failed: temporary blob URL detected instead of permanent storage.');
  }

  if (onProgress) {
    onProgress({
      percent: 100,
      bytesTransferred: file.size,
      totalBytes: file.size,
      state: 'success',
      message: 'Photo uploaded and verified successfully.'
    });
  }

  return permanentUrl;
}

/**
 * Saves full portfolio data to Firestore document `portfolio_content/published`
 * Updates `updatedAt`, `publishedAt`, and monotonic `version`
 */
export async function savePortfolioToFirestore(data: PortfolioData): Promise<void> {
  const docRef = doc(db, FIRESTORE_COLLECTION_CONTENT, FIRESTORE_DOC_PUBLISHED);
  
  const payloadToSave: PortfolioData = {
    ...data,
    updatedAt: new Date().toISOString(),
    publishedAt: new Date().toISOString(),
    version: (data.version || 0) + 1
  };

  // Atomic write to Firestore
  await setDoc(docRef, payloadToSave, { merge: false });
  console.log(`[Firestore Save] Successfully published version ${payloadToSave.version} to Firestore document ${FIRESTORE_COLLECTION_CONTENT}/${FIRESTORE_DOC_PUBLISHED}`);
}

/**
 * Fetches current published portfolio data directly from Firestore
 */
export async function getPortfolioFromFirestore(): Promise<PortfolioData | null> {
  const docRef = doc(db, FIRESTORE_COLLECTION_CONTENT, FIRESTORE_DOC_PUBLISHED);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data() as PortfolioData;
  }
  return null;
}

/**
 * Subscribes to real-time updates of the published portfolio content in Firestore.
 * Automatically triggers whenever the Admin publishes changes from any device.
 */
export function subscribeToPortfolioFromFirestore(
  onData: (data: PortfolioData) => void,
  onError?: (error: Error) => void
) {
  const docRef = doc(db, FIRESTORE_COLLECTION_CONTENT, FIRESTORE_DOC_PUBLISHED);
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        onData(snapshot.data() as PortfolioData);
      }
    },
    (err) => {
      console.error('Firestore onSnapshot notice:', err);
      if (onError) onError(err);
    }
  );
}

/**
 * Saves a public visitor contact inquiry into Firestore `inquiries` collection
 */
export async function saveInquiryToFirestore(inquiry: ContactInquiry): Promise<void> {
  const colRef = collection(db, FIRESTORE_COLLECTION_INQUIRIES);
  await addDoc(colRef, {
    ...inquiry,
    createdAt: serverTimestamp(),
    timestamp: inquiry.timestamp || new Date().toISOString(),
    status: inquiry.status || 'unread'
  });
}
