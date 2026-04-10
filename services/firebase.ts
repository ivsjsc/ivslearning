
import { initializeApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';
import { 
  getAuth, 
  GoogleAuthProvider, 
  FacebookAuthProvider, 
  signInWithPopup,
  linkWithPopup,
  unlink,
  User,
  setPersistence,
  browserLocalPersistence
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc,
  serverTimestamp,
  arrayUnion
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { UserRole } from '../types';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBaSqdYQN7yaXXdeA15OVK2Gwa54D9YSMs",
  authDomain: "ivs-159a7.firebaseapp.com",
  projectId: "ivs-159a7",
  storageBucket: "ivs-159a7.firebasestorage.app",
  messagingSenderId: "452959273724",
  appId: "1:452959273724:web:e4751aeecafe92ee040d79",
  measurementId: "G-1H5PFQ4HJ6"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export { analytics };

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Set auth persistence for SSO between apps
setPersistence(auth, browserLocalPersistence).catch(console.error);

export const googleProvider = new GoogleAuthProvider();
export const facebookProvider = new FacebookAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
facebookProvider.setCustomParameters({ display: 'popup' });
facebookProvider.addScope('email');
facebookProvider.addScope('public_profile');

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
  try {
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
        appAccess: ['ivslearningtop'], // Track app access for SSO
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
        linkedProviders: providerIds,
        photoURL: user.photoURL || userSnap.data().photoURL,
        displayName: user.displayName || userSnap.data().displayName,
        appAccess: arrayUnion('ivslearningtop') // Add app to access list
      };
      await updateDoc(userRef, updates);
      return { ...userSnap.data(), ...updates };
    }
  } catch (error: any) {
    console.error('Firestore sync error:', error);
    // Return user data from auth even if Firestore sync fails
    return {
      uid: user.uid,
      email: user.email || '',
      displayName: user.displayName || 'IVS Member',
      photoURL: user.photoURL || '',
      linkedProviders: user.providerData.map(p => p.providerId).filter(Boolean),
    };
  }
};
