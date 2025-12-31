
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  FacebookAuthProvider, 
  signInWithPopup, 
  linkWithPopup,
  unlink,
  onAuthStateChanged,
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

// Firebase configuration for project ivs-159a7
const firebaseConfig = {
  apiKey: "AIzaSyAOxCF0PhA6s3DtvETux-kXGTXRTlpL4vs",
  authDomain: "ivs-159a7.firebaseapp.com",
  projectId: "ivs-159a7",
  storageBucket: "ivs-159a7.firebasestorage.app",
  messagingSenderId: "452959273724",
  appId: "1:452959273724:web:e4751aeecafe92ee040d79",
  measurementId: "G-1H5PFQ4HJ6"
};

const app = initializeApp(firebaseConfig);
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

// Firestore User Sync Helper
export const syncUserToFirestore = async (user: User, additionalData?: any) => {
  const userRef = doc(db, 'users', user.uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    // Tạo user mới mặc định là Learner
    const userData = {
      uid: user.uid,
      email: user.email || '',
      displayName: user.displayName || 'IVS Member',
      photoURL: user.photoURL || '',
      role: 'learner',
      isApproved: true,
      createdAt: serverTimestamp(),
      preferences: { theme: 'dark', notifications: true },
      enrolledCourses: [],
      linkedProviders: user.providerData.map(p => p.providerId),
      ...additionalData
    };
    await setDoc(userRef, userData);
    return userData;
  } else {
    // Cập nhật thông tin đăng nhập và các provider liên kết
    const updates = {
      lastLogin: serverTimestamp(),
      linkedProviders: user.providerData.map(p => p.providerId)
    };
    await updateDoc(userRef, updates);
    return { ...userSnap.data(), ...updates };
  }
};
