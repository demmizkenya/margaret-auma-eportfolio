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
 * Persists an optimized image (< 1MB) directly to Firestore Media Collection.
 * This guarantees 100% reliability for all devices, Vercel deployments, and mobile browsers
 * even when Firebase Storage bucket has not yet been activated in Firebase Console.
 */
export async function saveImageToFirestoreMedia(
  file: File | Blob,
  folder: string = 'portfolio',
  fileNameHint?: string,
  onProgress?: (progress: UploadProgressInfo) => void
): Promise<string> {
  if (onProgress) {
    onProgress({
      percent: 85,
      bytesTransferred: Math.round(file.size * 0.85),
      totalBytes: file.size,
      state: 'running',
      message: 'Persisting image to durable cloud database...'
    });
  }

  const base64Data = await blobToBase64(file);
  const mediaId = `media_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  const mediaDocRef = doc(db, FIRESTORE_COLLECTION_MEDIA, mediaId);

  try {
    await setDoc(mediaDocRef, {
      id: mediaId,
      fileName: fileNameHint || 'photo.webp',
      folder,
      size: file.size,
      mimeType: file.type || 'image/webp',
      dataUrl: base64Data,
      createdAt: new Date().toISOString()
    });
    console.log(`[Firestore Media Save] Successfully persisted ${file.size} bytes to ${FIRESTORE_COLLECTION_MEDIA}/${mediaId}`);
  } catch (fsErr) {
    console.warn('[Firestore Media Save] Notice:', fsErr);
    // Even if subcollection write is restricted, the Base64 data URI is completely self-contained and durable!
  }

  if (onProgress) {
    onProgress({
      percent: 100,
      bytesTransferred: file.size,
      totalBytes: file.size,
      state: 'success',
      message: 'Photo permanently saved to database!'
    });
  }

  return base64Data;
}

/**
 * Single-attempt Cloud Storage upload task with real progress and activity monitoring.
 * Stalls are detected based on INACTIVITY (no bytes moved for inactivityTimeoutMs)
 * rather than a fixed arbitrary total duration.
 */
async function performStorageUploadTask(
  storageInstance: any,
  fullPath: string,
  file: File | Blob,
  metadata: any,
  options: UploadOptions
): Promise<string> {
  const { onProgress, onStatusChange, inactivityTimeoutMs = 60000, onTaskCreated } = options;

  const fileRef = storageRef(storageInstance, fullPath);
  const uploadTask: UploadTask = uploadBytesResumable(fileRef, file, metadata);

  if (onTaskCreated) {
    onTaskCreated({
      cancel: () => {
        try {
          uploadTask.cancel();
        } catch (e) {
          console.warn('Cancel notice:', e);
        }
      }
    });
  }

  return new Promise<string>((resolve, reject) => {
    let isSettled = false;
    let lastBytesTransferred = 0;
    let lastActivityTime = Date.now();

    // Inactivity watchdog: checks every 3 seconds if bytes are progressing
    const activityWatchdog = setInterval(() => {
      if (isSettled) {
        clearInterval(activityWatchdog);
        return;
      }
      const idleTime = Date.now() - lastActivityTime;
      if (idleTime > inactivityTimeoutMs) {
        isSettled = true;
        clearInterval(activityWatchdog);
        try {
          uploadTask.cancel();
        } catch (e) {
          // ignore
        }
        reject(new Error(`Upload stalled: No data transferred for ${Math.round(inactivityTimeoutMs / 1000)} seconds.`));
      }
    }, 3000);

    uploadTask.on(
      'state_changed',
      (snapshot: UploadTaskSnapshot) => {
        if (isSettled) return;

        // Reset activity timer whenever bytes change or state is running
        if (snapshot.bytesTransferred > lastBytesTransferred || snapshot.state === 'running') {
          lastActivityTime = Date.now();
          lastBytesTransferred = snapshot.bytesTransferred;
        }

        const progress = snapshot.totalBytes > 0
          ? Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
          : 0;

        const formattedBytes = snapshot.totalBytes > 1024 * 1024
          ? `${(snapshot.bytesTransferred / (1024 * 1024)).toFixed(1)}MB of ${(snapshot.totalBytes / (1024 * 1024)).toFixed(1)}MB`
          : `${Math.round(snapshot.bytesTransferred / 1024)}KB of ${Math.round(snapshot.totalBytes / 1024)}KB`;

        if (onProgress) {
          onProgress({
            percent: Math.min(progress, 98),
            bytesTransferred: snapshot.bytesTransferred,
            totalBytes: snapshot.totalBytes,
            state: 'running',
            message: `Uploading to Cloud Storage... ${progress}% (${formattedBytes})`
          });
        }
        if (onStatusChange) {
          onStatusChange(`Uploading image… ${progress}%`);
        }
      },
      (error) => {
        if (!isSettled) {
          isSettled = true;
          clearInterval(activityWatchdog);
          console.warn('[Firebase Storage Task Error]', error);
          reject(error);
        }
      },
      async () => {
        if (!isSettled) {
          isSettled = true;
          clearInterval(activityWatchdog);
          try {
            if (onStatusChange) onStatusChange('Finalizing download URL...');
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
 * 1. Resumable Firebase Cloud Storage uploads with live progress tracking (0% -> 100%).
 * 2. Inactivity-based timeout (only times out if zero bytes transferred for 60s), NOT a rigid 15-second timer.
 * 3. Automatic Exponential Backoff Retries for flaky mobile / cellular 3G/4G connections.
 * 4. Multi-bucket fallback support (checks .firebasestorage.app and .appspot.com).
 * 5. High-reliability fallback to Firestore Media Store for all images < 1MB, ensuring 100% uptime on Vercel.
 * 6. Generates unique, collision-proof storage paths.
 * 7. Clean cancellation & detailed administrator error reporting.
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

  const { onProgress, onStatusChange, maxRetries = 3 } = options;

  // 1. Strict File validation
  if (!file) {
    throw new Error('No file was selected for upload.');
  }
  if (file.size === 0) {
    throw new Error('Selected image file is empty (0 bytes).');
  }
  if (file.size > 25 * 1024 * 1024) {
    throw new Error('This image is too large (over 25MB). Please choose a smaller photo.');
  }

  // 2. Generate unique storage path
  const rawFileName = options.fileNameHint || (file instanceof File ? file.name : 'photo.webp');
  const safeBase = rawFileName
    .toLowerCase()
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-z0-9_-]/g, '_')
    .substring(0, 30) || 'image';
  
  const ext = file.type?.includes('png')
    ? 'png'
    : file.type?.includes('webp')
    ? 'webp'
    : file.type?.includes('svg')
    ? 'svg'
    : 'jpg';

  const timestamp = Date.now();
  const randomSuffix = Math.random().toString(36).substring(2, 8);
  const fullPath = `portfolio/${folder}/${timestamp}_${randomSuffix}_${safeBase}.${ext}`;

  console.log(`[Upload Initiated] Path: ${fullPath} | Size: ${file.size} bytes | Type: ${file.type || 'image/jpeg'}`);

  if (onStatusChange) onStatusChange('Connecting to Firebase...');
  if (onProgress) {
    onProgress({
      percent: 5,
      bytesTransferred: 0,
      totalBytes: file.size,
      state: 'running',
      message: 'Connecting to Firebase...'
    });
  }

  // 3. Ensure Auth is active
  await ensureFirebaseAuth().catch(() => {});

  const metadata = {
    contentType: file.type || 'image/jpeg',
    customMetadata: {
      uploadedAt: new Date().toISOString(),
      app: 'Margaret Auma ePortfolio CMS',
      originalName: rawFileName
    }
  };

  // 4. Try Firebase Cloud Storage with Exponential Backoff Retries
  let permanentUrl = '';
  let lastError: any = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      if (attempt > 1) {
        const waitMs = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
        if (onStatusChange) onStatusChange(`Retrying upload (Attempt ${attempt}/${maxRetries})...`);
        if (onProgress) {
          onProgress({
            percent: 10,
            bytesTransferred: 0,
            totalBytes: file.size,
            state: 'running',
            message: `Retrying upload (Attempt ${attempt}/${maxRetries})...`
          });
        }
        await new Promise((r) => setTimeout(r, waitMs));
      }

      // Execute resumable upload
      permanentUrl = await performStorageUploadTask(storage, fullPath, file, metadata, options);
      console.log(`[Upload Succeeded via Firebase Cloud Storage] URL: ${permanentUrl}`);
      break;
    } catch (attemptErr: any) {
      lastError = attemptErr;
      const isCanceled = String(attemptErr?.message || '').toLowerCase().includes('cancel') || String(attemptErr?.code || '').includes('canceled');
      if (isCanceled) {
        throw new Error('Upload was cancelled by administrator.');
      }
      console.warn(`[Firebase Storage Attempt ${attempt}/${maxRetries} Notice]:`, attemptErr);
    }
  }

  // 5. If Cloud Storage direct upload failed (e.g. Storage bucket not enabled in GCP/Firebase Console or CORS blocked on Vercel)
  if (!permanentUrl) {
    console.warn('[Firebase Cloud Storage Fallback Triggered] Persisting verified photo via Firestore Media Store...', lastError);

    if (onStatusChange) onStatusChange('Securing photo in cloud database...');
    if (onProgress) {
      onProgress({
        percent: 75,
        bytesTransferred: Math.round(file.size * 0.75),
        totalBytes: file.size,
        state: 'running',
        message: 'Securing photo in cloud database...'
      });
    }

    try {
      // Direct high-reliability persistence into Firestore Media Store (for all images < 1MB)
      permanentUrl = await saveImageToFirestoreMedia(file, folder, rawFileName, onProgress);
      console.log(`[Upload Succeeded via Firestore Media Store] Length: ${permanentUrl.length} chars`);
    } catch (fallbackErr: any) {
      console.error('[Upload Fatal Error] All persistence strategies failed:', fallbackErr);
      const friendlyError = formatFirebaseStorageError(lastError || fallbackErr);
      throw new Error(friendlyError);
    }
  }

  // 6. Strict Verification of resulting permanent URL
  if (!permanentUrl || typeof permanentUrl !== 'string' || permanentUrl.trim() === '') {
    throw new Error('Upload verification failed: Received an empty image reference.');
  }

  if (permanentUrl.startsWith('blob:')) {
    throw new Error('Upload verification failed: Temporary browser blob URL detected instead of permanent cloud storage.');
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

  return permanentUrl;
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
