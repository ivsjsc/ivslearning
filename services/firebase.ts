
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

// Cấu hình Firebase thực tế (Cần thay thế các giá trị này bằng config từ Firebase Console của bạn)
const firebaseConfig = {
  apiKey: process.env.API_KEY,
  authDomain: "ivslearning-top.firebaseapp.com",
  projectId: "ivslearning-top",
  storageBucket: "ivslearning-top.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};

const app = initializeApp(firebaseConfig);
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
