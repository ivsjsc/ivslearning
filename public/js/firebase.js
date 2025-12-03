// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const _env = (typeof import !== 'undefined' && typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : (window.__FIREBASE_CONFIG || {});

const firebaseConfig = {
  apiKey: _env.VITE_FIREBASE_API_KEY || _env.apiKey || window.__firebaseApiKeyProvided || '',
  authDomain: _env.VITE_FIREBASE_AUTH_DOMAIN || _env.authDomain || '',
  projectId: _env.VITE_FIREBASE_PROJECT_ID || _env.projectId || '',
  storageBucket: _env.VITE_FIREBASE_STORAGE_BUCKET || _env.storageBucket || '',
  messagingSenderId: _env.VITE_FIREBASE_MESSAGING_SENDER_ID || _env.messagingSenderId || '',
  appId: _env.VITE_FIREBASE_APP_ID || _env.appId || '',
  measurementId: _env.VITE_FIREBASE_MEASUREMENT_ID || _env.measurementId || ''
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);

// Export for use in other files
export { app, analytics, auth };