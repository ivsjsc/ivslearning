/**
 * Centralized Firebase Configuration
 * This file serves as the single source of truth for Firebase configuration
 * Used by all HTML pages to avoid duplication and maintain consistency
 */

// Prefer build-time environment variables (Vite: import.meta.env)
// Fallback to a runtime-injected global (window.__FIREBASE_CONFIG) when needed.
const _env = (typeof import !== 'undefined' && typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : (window.__FIREBASE_CONFIG || {});

export const firebaseConfig = {
    apiKey: _env.VITE_FIREBASE_API_KEY || _env.apiKey || window.__firebaseApiKeyProvided || '',
    authDomain: _env.VITE_FIREBASE_AUTH_DOMAIN || _env.authDomain || '',
    projectId: _env.VITE_FIREBASE_PROJECT_ID || _env.projectId || '',
    storageBucket: _env.VITE_FIREBASE_STORAGE_BUCKET || _env.storageBucket || '',
    messagingSenderId: _env.VITE_FIREBASE_MESSAGING_SENDER_ID || _env.messagingSenderId || '',
    appId: _env.VITE_FIREBASE_APP_ID || _env.appId || '',
    measurementId: _env.VITE_FIREBASE_MEASUREMENT_ID || _env.measurementId || ''
};

/**
 * Export as global for non-module script contexts
 * This ensures backward compatibility with existing scripts
 */
window.firebaseConfig = firebaseConfig;
