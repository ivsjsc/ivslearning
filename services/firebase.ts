
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  FacebookAuthProvider, 
  signInWithPopup,
  linkWithPopup,
  unlink,
  User
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc,
  serverTimestamp 
} from 'firebase/firestore';
import { UserRole } from '../types';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.authDomain &&
  firebaseConfig.projectId &&
  firebaseConfig.appId
);

if (!isFirebaseConfigured) {
  console.warn('Missing Firebase config. Set VITE_FIREBASE_* environment variables.');
}

const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : initializeApp({
  apiKey: 'missing',
  authDomain: 'missing',
  projectId: 'missing',
  storageBucket: 'missing',
  messagingSenderId: 'missing',
  appId: 'missing'
});
// Initialize Analytics only in browser
let analytics: any = null;
try {
  // Dynamic import to avoid errors in non-browser environments
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { getAnalytics } = require('firebase/analytics');
  if (typeof window !== 'undefined') {
    analytics = getAnalytics(app);
  }
} catch (e) {
  // Analytics not available in this environment
}

export const auth = getAuth(app);
export const db = getFirestore(app);

export const googleProvider = new GoogleAuthProvider();
export const facebookProvider = new FacebookAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
facebookProvider.setCustomParameters({ display: 'popup' });

export const signInWithGoogle = async () => {
  return signInWithPopup(auth, googleProvider);
};

// Firestore User Sync Helper
export const syncUserToFirestore = async (
  user: User,
  additionalData?: any,
  role: UserRole = UserRole.LEARNER
) => {
  const userRef = doc(db, 'users', user.uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    const providerIds = user.providerData
      .map(p => p.providerId)
      .filter(Boolean);
    const userData = {
      uid: user.uid,
      email: user.email || '',
      displayName: user.displayName || 'IVS Member',
      photoURL: user.photoURL || '',
      role,
      isApproved: true,
      createdAt: serverTimestamp(),
      preferences: { theme: 'dark', notifications: true },
      enrolledCourses: [],
      linkedProviders: providerIds,
      ...additionalData
    };
    await setDoc(userRef, userData);
    return userData;
  } else {
    // Cập nhật thông tin đăng nhập và các provider liên kết
    const providerIds = user.providerData
      .map(p => p.providerId)
      .filter(Boolean);
    const updates = {
      lastLogin: serverTimestamp(),
      linkedProviders: providerIds
    };
    await updateDoc(userRef, updates);
    return { ...userSnap.data(), ...updates };
  }
};
