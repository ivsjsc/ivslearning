# Cấu Hình SSO (Single Sign-On) Giữa Các App Firebase

## Tổng Quan

Khi 2 app sử dụng cùng Firebase project, chúng có thể chia sẻ:
- ✅ Firebase Auth users
- ✅ Firestore data
- ✅ Storage data
- ✅ Realtime Database data

## App Hiện Tại

**Project 1: ivs-159a7**
- ivslearningtop.web.app (IVS Learning Hub)
- ivslearningtop.firebaseapp.com
- (+2 more)

**Project 2: ivs-159a7 (cùng project)**
- ilearners.web.app (Elearners)
- ilearners.firebaseapp.com
- (+2 more)

## Cách SSO Hoạt Động

```
User đăng nhập vào ivslearningtop.web.app
    ↓
Firebase Auth tạo session
    ↓
User mở ilearners.web.app
    ↓
ilearners kiểm tra Firebase Auth session
    ↓
Session tồn tại → Auto login ✅
```

## Bước 1: Đảm Cả Hai App Dùng Cùng Firebase Project

✅ **Đã đúng:**
- ivslearningtop web.app → ivs-159a7
- ilearners.web.app → ivs-159a7 (cùng project)

## Bước 2: Cấu Hình Firebase Auth Trong Cả Hai App

### App 1: ivslearningtop (IVS Learning Hub)

File: `services/firebase.ts` hoặc `.env.local`

```typescript
const firebaseConfig = {
  apiKey: "AIzaSyBaSqdYQN7yaXXdeA15OVK2Gwa54D9YSMs",
  authDomain: "ivs-159a7.firebaseapp.com",
  projectId: "ivs-159a7",
  storageBucket: "ivs-159a7.firebasestorage.app",
  messagingSenderId: "452959273724",
  appId: "1:452959273724:web:e4751aeecafe92ee040d79",
  measurementId: "G-1H5PFQ4HJ6"
};
```

### App 2: ilearners (Elearners)

Cần đảm bảo dùng **CÙNG** firebaseConfig:

```typescript
// ilearners/services/firebase.ts
const firebaseConfig = {
  apiKey: "AIzaSyBaSqdYQN7yaXXdeA15OVK2Gwa54D9YSMs",  // CÙNG
  authDomain: "ivs-159a7.firebaseapp.com",              // CÙNG
  projectId: "ivs-159a7",                              // CÙNG
  storageBucket: "ivs-159a7.firebasestorage.app",      // CÙNG
  messagingSenderId: "452959273724",                   // CÙNG
  appId: "1:452959273724:web:e4751aeecafe92ee040d79", // CÙNG
  measurementId: "G-1H5PFQ4HJ6"                        // CÙNG
};
```

## Bước 3: Cấu Hình Auth Persistence

Trong cả hai app, cấu hình Firebase Auth persistence:

```typescript
import { getAuth, setPersistence, browserLocalPersistence } from 'firebase/auth';

// App 1: ivslearningtop
const auth = getAuth(app);
await setPersistence(auth, browserLocalPersistence);

// App 2: ilearners
const auth = getAuth(app);
await setPersistence(auth, browserLocalPersistence);
```

**Lưu ý:**
- `browserLocalPersistence`: Lưu session trong localStorage (cross-tab)
- `browserSessionPersistence`: Lưu trong session memory (tab đóng thì mất)
- `inMemoryPersistence`: Không lưu (khuyên dùng cho testing)

## Bước 4: Cấu Hình Authorized Domains

Trong Firebase Console:
1. Vào Authentication > Sign-in method
2. Chọn Google/Facebook
3. Thêm cả hai domain vào authorized domains:
   - ivslearningtop.web.app
   - ivslearningtop.firebaseapp.com
   - ilearners.web.app
   - ilearners.firebaseapp.com
   - (và các domain khác)

## Bước 5: Xử Lý Cross-Domain Auth

Nếu hai app ở domain khác nhau, cần xử lý cross-domain:

### Option A: Sử dụng Firebase Auth Domain Redirect

Firebase Auth tự động redirect giữa các domain trong cùng project.

### Option B: Custom Auth State Handler

```typescript
// Trong cả hai app
useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    if (user) {
      // User đã login từ app khác
      console.log('User logged in:', user.email);
      setCurrentUser(user);
    } else {
      // User chưa login
      setCurrentUser(null);
    }
  });
  return unsubscribe;
}, []);
```

## Bước 6: Test SSO

### Test Case 1: Login từ ivslearningtop, mở ilearners

1. Đăng nhập vào ivslearningtop.web.app
2. Mở tab mới ilearners.web.app
3. Kết quả: Auto login ✅

### Test Case 2: Login từ ilearners, mở ivslearningtop

1. Đăng nhập vào ilearners.web.app
2. Mở tab mới ivslearningtop.web.app
3. Kết quả: Auto login ✅

### Test Case 3: Logout từ một app

1. Đăng nhập vào cả hai app
2. Logout từ ivslearningtop.web.app
3. Mở lại ilearners.web.app
4. Kết quả: Đã logout ✅ (nếu dùng `onAuthStateChanged`)

## Bước 7: Đồng Bộ User Data

### Firestore Data Structure

```
users/
  {userId}/
    email: string
    displayName: string
    photoURL: string
    role: string
    appAccess: string[]  // ['ivslearningtop', 'ilearners']
    createdAt: timestamp
```

### Example: Track App Access

```typescript
// Khi user login vào app
const handleLogin = async (user: User) => {
  const userRef = doc(db, 'users', user.uid);
  await updateDoc(userRef, {
    lastLogin: serverTimestamp(),
    appAccess: arrayUnion('ivslearningtop')  // hoặc 'ilearners'
  });
};
```

## Bước 8: Cấu Hình Firebase Security Rules

Để đảm bảo data an toàn giữa các app:

```javascript
// firestore.rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      // User có thể đọc/write data của chính mình
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // App-specific data
    match /ivslearningtop/{document=**} {
      allow read, write: if request.auth != null;
    }
    
    match /ilearners/{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Troubleshooting

### Issue 1: SSO không hoạt động

**Nguyên nhân:**
- Auth persistence không đúng
- Domain không được authorized
- Firebase config khác nhau

**Giải pháp:**
```typescript
// Kiểm tra Firebase config
console.log('Firebase Config:', firebaseConfig);

// Đảm bảo persistence là local
await setPersistence(auth, browserLocalPersistence);
```

### Issue 2: User logout ở một app nhưng vẫn login ở app khác

**Nguyên nhân:**
- Auth state không sync
- Không dùng `onAuthStateChanged`

**Giải pháp:**
```typescript
// Trong cả hai app, lắng nghe auth state
useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    setCurrentUser(user);
  });
  return unsubscribe;
}, []);
```

### Issue 3: Data không sync giữa app

**Nguyên nhân:**
- Firestore collection khác nhau
- Security rules chặn

**Giải pháp:**
- Dùng cùng Firestore collection
- Cấu hình security rules đúng

## Best Practices

1. **Cùng Firebase Config:**
   - Đảm bảo cả hai app dùng cùng config
   - Không hardcode, dùng environment variables

2. **Auth Persistence:**
   - Dùng `browserLocalPersistence` cho SSO
   - Test cross-tab behavior

3. **User Data Sync:**
   - Track app access trong user document
   - Sync lastLogin timestamp

4. **Security:**
   - Cấu hình authorized domains
   - Cấu hình security rules
   - Validate user permissions

5. **Logout Behavior:**
   - Xác định logout global hoặc per-app
   - Cung cấp option cho user

## Code Example: Full SSO Setup

### File: `services/firebase.ts` (cả hai app)

```typescript
import { initializeApp } from 'firebase/app';
import { getAuth, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Cùng config cho cả hai app
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: "ivs-159a7.firebaseapp.com",
  projectId: "ivs-159a7",
  storageBucket: "ivs-159a7.firebasestorage.app",
  messagingSenderId: "452959273724",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Cấu hình persistence cho SSO
await setPersistence(auth, browserLocalPersistence);

export { auth, app };
export const db = getFirestore(app);
```

### File: `App.tsx` (cả hai app)

```typescript
useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    if (user) {
      // Sync user data
      syncUserToFirestore(user, { appName: 'ivslearningtop' }); // hoặc 'ilearners'
      setCurrentUser(user);
    } else {
      setCurrentUser(null);
    }
    setLoadingAuth(false);
  });
  return unsubscribe;
}, []);
```

## Kết Luận

SSO giữa các app trong cùng Firebase project là **tính năng mặc định** của Firebase. Chỉ cần:

1. ✅ Cùng Firebase project (đã có)
2. ✅ Cùng Firebase config (cần kiểm tra)
3. ✅ Auth persistence: browserLocalPersistence
4. ✅ Authorized domains trong Firebase Console
5. ✅ Lắng nghe onAuthStateChanged trong cả hai app

Sau khi cấu hình, user có thể:
- Login một lần, dùng cho cả hai app
- Logout một lần, logout cả hai app
- Chia sẻ user data giữa app
- Đồng bộ progress và achievements

## Tài Liệu Tham Khảo

- Firebase Auth: https://firebase.google.com/docs/auth
- Auth Persistence: https://firebase.google.com/docs/auth/web/auth-state-persistence
- Firestore Security Rules: https://firebase.google.com/docs/firestore/security/rules
