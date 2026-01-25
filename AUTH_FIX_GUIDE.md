# 🔐 IVS Learning - Authentication Fix Guide

## What Was Fixed

### 1. **Firebase API Key Configuration**
- **File**: `/public/js/firebase-init.js`
- **Issue**: API key was empty (`""`), preventing Firebase Auth initialization
- **Fix**: Added proper Firebase API key: `AIzaSyAOxCF0PhA6s3DtvETux-kXGTXRTlpL4vs`
- **Impact**: Firebase Auth now initializes correctly on all static HTML pages

### 2. **Firebase Initialization Auto-Start**
- **File**: `/public/js/firebase-init.js`
- **Fix**: Changed initialization from conditional check to automatic execution
- **Impact**: Firebase services (Auth, Firestore) load automatically on page load

### 3. **Auth Page Integration**
- **File**: `/IVSLearning/auth.html`
- **Fix**: Added `<script defer src="/js/firebase-init.js"></script>` before auth.js
- **Impact**: Firebase is now available when auth.js runs

### 4. **Auth Form Error Handling**
- **File**: `/public/js/auth.js`
- **Fixes**:
  - Added firebase-ready event listener as fallback
  - Added null checks for form elements
  - Improved error messages for all cases
  - Added timeout detection for Firebase init failures

### 5. **React SPA Login Improvements**
- **File**: `/App.tsx`
- **Fixes**:
  - Better error handling for Google/Facebook login
  - Detect popup closure vs other errors
  - Automatic Firestore sync after successful login
  - Better error messages

---

## Testing Checklist

### ✅ Test Email/Password Login (Static Pages)
1. Navigate to `IVSLearning/auth.html`
2. **Register**: Create account with email + password
   - Should show "Đăng ký thành công!"
   - New user should appear in Firestore
3. **Login**: Use registered email + password
   - Should show "Đăng nhập thành công!"
   - Should redirect to `dashboard.html`
4. **Forgot Password**: Click "Quên mật khẩu"
   - Should send password reset email

### ✅ Test React SPA Login
1. Run `npm run dev`
2. Navigate to `http://localhost:5173`
3. Click **Đăng nhập** button
4. Test **Google Login**:
   - Click Google icon
   - Complete OAuth flow
   - Should see user profile in Firestore
5. Test **Facebook Login**:
   - Click Facebook icon
   - Complete OAuth flow
   - Should see user profile in Firestore

### ✅ Test User Profile Sync
- After any login method, verify:
  - User document created in Firestore (`users/{uid}`)
  - Has fields: `email`, `displayName`, `role`, `createdAt`
  - `linkedProviders` list is populated

### ✅ Test Account Linking
1. Login with Google
2. Go to **Profile** → **Account Linking**
3. Click **Link Facebook Account**
4. Should see both providers linked

---

## Firebase Firestore Structure

After login, verify user document exists:

```
Firestore: ivs-159a7
  └─ users/
      └─ {uid}/
          ├─ uid: string
          ├─ email: string
          ├─ displayName: string
          ├─ photoURL: string
          ├─ role: "learner" | "educator" | "admin"
          ├─ isApproved: boolean
          ├─ createdAt: timestamp
          ├─ lastLogin: timestamp
          ├─ linkedProviders: string[]
          ├─ enrolledCourses: string[]
          └─ preferences: object
```

---

## Common Issues & Solutions

### Issue: "Firebase Auth not initialized"
**Cause**: `firebase-init.js` didn't load properly
**Solution**:
- Check browser DevTools Console for errors
- Verify `/public/js/firebase-init.js` is being loaded
- Check that API key is not empty

### Issue: Login popup doesn't appear (Google/Facebook)
**Cause**: 
- Popup blocked by browser
- OAuth credentials not configured properly
Solution**:
- Allow popups in browser settings
- Verify Google/Facebook OAuth apps are configured in Firebase Console

### Issue: User not saved in Firestore after login
**Cause**: `syncUserToFirestore()` failed
**Solution**:
- Check Firestore rules allow write access
- Verify user has proper permissions
- Check browser console for specific errors

### Issue: "Mật khẩu quá yếu" error on registration
**Cause**: Password less than 6 characters
**Solution**: Use password with at least 6 characters (Firebase default)

---

## File Changes Summary

| File | Changes | Status |
|------|---------|--------|
| `/public/js/firebase-init.js` | Added API key, auto-init, better logging | ✅ Fixed |
| `/public/js/auth.js` | Event listeners, error handling, null checks | ✅ Fixed |
| `/IVSLearning/auth.html` | Added firebase-init.js script tag | ✅ Fixed |
| `/App.tsx` | Better error handling for social login | ✅ Fixed |
| `/services/firebase.ts` | No changes needed (already correct) | ✅ OK |

---

## Next Steps

1. **Deploy changes** to production
2. **Test all login flows** using this guide
3. **Monitor Firestore** for user creation
4. **Check browser console** for any errors
5. **Gather user feedback** on login experience

---

## Support

For issues, check:
- Browser DevTools Console (F12)
- Network tab for failed requests
- Firestore Console for user data
- Firebase Authentication logs

