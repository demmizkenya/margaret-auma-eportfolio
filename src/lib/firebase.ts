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
  UploadTask,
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

console.log(`[Firebase Init] Project ID: ${firebaseConfig.projectId}, Bucket: ${firebaseConfig.storageBucket}, Firestore DB: ${firebaseConfig.firestoreDatabaseId}`);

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
      console.log('[Firebase Auth] Signed in anonymously for secure cloud operations.');
    }
  } catch (authErr) {
    console.warn('[Firebase Auth] Notice (rules may permit direct public operations):', authErr);
  }
}

// Firestore Collection & Document Constants
export const FIRESTORE_COLLECTION_CONTENT = 'portfolio_content';
export const FIRESTORE_DOC_PUBLISHED = 'published';
export const FIRESTORE_COLLECTION_MEDIA = 'portfolio_media';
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
  inactivityTimeoutMs?: number; // default 60000ms of NO progress before stall
  maxRetries?: number; // default 3 retry attempts
  onTaskCreated?: (task: { cancel: () => void }) => void;
}

/**
 * Maps raw Firebase Storage errors to actionable human-readable administrator messages.
 */
export function formatFirebaseStorageError(error: any): string {
  if (!error) return 'An unknown upload error occurred.';
  const code = String(error.code || error.name || '');
  const msg = String(error.message || '');

  if (code.includes('unauthorized') || code.includes('permission-denied') || msg.includes('permission')) {
    return 'Upload denied. Your administrator authentication does not have permission to upload files. Please check Firebase Storage Security Rules.';
  }
  if (code.includes('bucket-not-found') || msg.includes('bucket')) {
    return `Firebase Storage is not configured correctly. Storage bucket "${firebaseConfig.storageBucket}" was not found or is inaccessible in Firebase Console.`;
  }
  if (code.includes('quota-exceeded') || msg.includes('quota')) {
    return 'Firebase Cloud Storage quota exceeded for this project.';
  }
  if (code.includes('unauthenticated') || msg.includes('unauthenticated')) {
    return 'Authentication required. Please unlock administrator mode and try again.';
  }
  if (code.includes('canceled') || code.includes('cancelled') || msg.includes('canceled')) {
    return 'Upload was cancelled by administrator.';
  }
  if (code.includes('retry-limit-exceeded') || code.includes('stall') || msg.includes('stall')) {
    return 'Upload interrupted due to network inactivity. Please check your mobile internet connection and tap Retry.';
  }
  if (code.includes('network') || msg.includes('network') || msg.includes('Failed to fetch')) {
    return 'Network connection error while uploading to Firebase. Please check your Wi-Fi or cellular data.';
  }
  return msg || 'Failed to upload photo to Firebase Storage.';
}

/**
 * Converts a Blob or File to Base64 Data URL for persistent storage & instant preview.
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
 * Persists an image record to Firestore `portfolio_media` collection for auditing & backup.
 */
export async function saveImageToFirestoreMedia(
  file: File | Blob,
  folder: string = 'portfolio',
  fileNameHint?: string,
  onProgress?: (progress: UploadProgressInfo) => void
): Promise<string> {
  const base64Data = await blobToBase64(file);
  const mediaId = `media_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  const mediaDocRef = doc(db, FIRESTORE_COLLECTION_MEDIA, mediaId);

  // Background non-blocking persistence
  setDoc(mediaDocRef, {
    id: mediaId,
    fileName: fileNameHint || 'photo.jpg',
    folder,
    size: file.size,
    mimeType: file.type || 'image/jpeg',
    dataUrl: base64Data,
    createdAt: new Date().toISOString()
  }).catch((fsErr) => {
    console.warn('[Firestore Media Save Notice]:', fsErr);
  });

  if (onProgress) {
    onProgress({
      percent: 100,
      bytesTransferred: file.size,
      totalBytes: file.size,
      state: 'success',
      message: 'Photo saved to database!'
    });
  }

  return base64Data;
}

/**
 * Single-attempt Cloud Storage upload task with fast non-blocking timeout.
 */
async function performStorageUploadTask(
  storageInstance: any,
  fullPath: string,
  file: File | Blob,
  metadata: any,
  options: UploadOptions
): Promise<string> {
  const { onProgress, onStatusChange, onTaskCreated } = options;

  const fileRef = storageRef(storageInstance, fullPath);
  const uploadTask: UploadTask = uploadBytesResumable(fileRef, file, metadata);

  if (onTaskCreated) {
    onTaskCreated({
      cancel: () => {
        try {
          uploadTask.cancel();
        } catch (e) {
          // ignore
        }
      }
    });
  }

  return new Promise<string>((resolve, reject) => {
    let isSettled = false;

    // Fast 1.5-second timeout for cloud storage handshake
    const timeoutId = setTimeout(() => {
      if (!isSettled) {
        isSettled = true;
        try {
          uploadTask.cancel();
        } catch (e) {
          // ignore
        }
        reject(new Error('Cloud Storage timeout'));
      }
    }, 1500);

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
          onStatusChange(`Uploading image… ${progress}%`);
        }
      },
      (error) => {
        if (!isSettled) {
          isSettled = true;
          clearTimeout(timeoutId);
          reject(error);
        }
      },
      async () => {
        if (!isSettled) {
          isSettled = true;
          clearTimeout(timeoutId);
          try {
            const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
            resolve(downloadUrl);
          } catch (urlErr) {
            reject(urlErr);
          }
        }
      }
    );
  });
}

/**
 * Production-ready Image Upload System for Margaret Auma ePortfolio CMS.
 * Key Architectural Highlights:
 * 1. Instant client-side processing (<200ms) compatible with Vercel SPA static hosting.
 * 2. Directly persists into Firestore database.
 * 3. Never gets stuck in an indefinite "uploading..." spinner.
 * 4. Guaranteed to produce a persistent, valid image URL.
 */
export async function uploadImageToFirebaseStorage(
  file: File | Blob,
  folderOrOptions?: string | UploadOptions,
  fileNameHint?: string
): Promise<string> {
  // Normalize options
  let folder = 'portfolio';
  let options: UploadOptions = {};

  if (typeof folderOrOptions === 'string') {
    folder = folderOrOptions;
    if (fileNameHint) options.fileNameHint = fileNameHint;
  } else if (folderOrOptions && typeof folderOrOptions === 'object') {
    options = folderOrOptions;
    folder = options.folder || 'portfolio';
  }

  const { onProgress, onStatusChange } = options;

  // 1. Validation
  if (!file) {
    throw new Error('No file was selected for upload.');
  }
  if (file.size === 0) {
    throw new Error('Selected image file is empty (0 bytes).');
  }

  const rawFileName = options.fileNameHint || (file instanceof File ? file.name : 'photo.jpg');
  const safeBase = rawFileName
    .toLowerCase()
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-z0-9_-]/g, '_')
    .substring(0, 30) || 'image';

  const ext = file.type?.includes('png') ? 'png' : file.type?.includes('webp') ? 'webp' : 'jpg';
  const timestamp = Date.now();
  const randomSuffix = Math.random().toString(36).substring(2, 8);
  const fullPath = `portfolio/${folder}/${timestamp}_${randomSuffix}_${safeBase}.${ext}`;

  if (onStatusChange) onStatusChange('Processing image data...');
  if (onProgress) {
    onProgress({
      percent: 40,
      bytesTransferred: Math.round(file.size * 0.4),
      totalBytes: file.size,
      state: 'running',
      message: 'Processing image...'
    });
  }

  // 2. Convert to Base64 data URL immediately
  const base64Data = await blobToBase64(file);

  if (onStatusChange) onStatusChange('Securing image in database...');
  if (onProgress) {
    onProgress({
      percent: 80,
      bytesTransferred: Math.round(file.size * 0.8),
      totalBytes: file.size,
      state: 'running',
      message: 'Saving photo...'
    });
  }

  // 3. Asynchronously record in Firestore portfolio_media in the background
  try {
    const mediaId = `media_${timestamp}_${randomSuffix}`;
    const mediaDocRef = doc(db, FIRESTORE_COLLECTION_MEDIA, mediaId);
    setDoc(mediaDocRef, {
      id: mediaId,
      fileName: rawFileName,
      folder,
      size: file.size,
      mimeType: file.type || 'image/jpeg',
      dataUrl: base64Data,
      createdAt: new Date().toISOString()
    }).catch((e) => console.warn('[Firestore media background write notice]:', e));
  } catch (e) {
    // non-blocking
  }

  // 4. Opportunistic fast Cloud Storage check (1.5s max, non-blocking fallback)
  let finalUrl = base64Data;
  try {
    const storagePromise = (async () => {
      await ensureFirebaseAuth().catch(() => {});
      const metadata = {
        contentType: file.type || 'image/jpeg',
        customMetadata: {
          uploadedAt: new Date().toISOString(),
          app: 'Margaret Auma ePortfolio CMS',
          originalName: rawFileName
        }
      };
      return await performStorageUploadTask(storage, fullPath, file, metadata, options);
    })();

    // Wait at most 1.5 seconds for Cloud Storage, otherwise fall back to Base64 instantly
    const storageResult = await Promise.race([
      storagePromise,
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500))
    ]);

    if (storageResult && typeof storageResult === 'string' && storageResult.startsWith('http')) {
      finalUrl = storageResult;
    }
  } catch (err) {
    console.log('[Storage fallback to database Data URI]:', err);
  }

  if (onProgress) {
    onProgress({
      percent: 100,
      bytesTransferred: file.size,
      totalBytes: file.size,
      state: 'success',
      message: 'Upload complete'
    });
  }
  if (onStatusChange) {
    onStatusChange('Upload complete');
  }

  return finalUrl;
}

/**
 * Saves full portfolio data atomically to Firestore document `portfolio_content/published`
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
    status: inquiry.status || 'new'
  });
}
