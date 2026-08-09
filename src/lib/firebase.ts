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
  uploadBytes,
  getDownloadURL
} from 'firebase/storage';
import { getAuth } from 'firebase/auth';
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

// Firestore Collection & Document Constants
export const FIRESTORE_COLLECTION_CONTENT = 'portfolio_content';
export const FIRESTORE_DOC_PUBLISHED = 'published';
export const FIRESTORE_COLLECTION_INQUIRIES = 'inquiries';

/**
 * Uploads an image file to Firebase Cloud Storage and returns its permanent download URL.
 * Generates an immutable timestamped path to prevent browser cache collision.
 */
export async function uploadImageToFirebaseStorage(
  file: File | Blob,
  folder: string = 'media',
  fileNameHint?: string
): Promise<string> {
  const timestamp = Date.now();
  const safeName = (fileNameHint || (file instanceof File ? file.name : 'upload.jpg'))
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '_');
  
  const fullPath = `portfolio/${folder}/${timestamp}_${safeName}`;
  const fileRef = storageRef(storage, fullPath);

  // Set appropriate content type
  const metadata = {
    contentType: file.type || 'image/jpeg',
    customMetadata: {
      uploadedAt: new Date().toISOString(),
      app: 'Margaret Auma Community Health Portfolio'
    }
  };

  try {
    const snapshot = await uploadBytes(fileRef, file, metadata);
    const downloadUrl = await getDownloadURL(snapshot.ref);
    return downloadUrl;
  } catch (storageError: any) {
    console.warn('Firebase Storage upload notice, attempting server fallback:', storageError);
    // If client SDK encounters CORS or bucket rules, try server upload endpoint
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('folder', folder);
      const res = await fetch('/api/upload-image', {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        const json = await res.json();
        if (json.url) return json.url;
      }
    } catch (e) {
      console.error('Server fallback upload error:', e);
    }
    throw new Error(storageError.message || 'Failed to upload image to Firebase Storage.');
  }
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
