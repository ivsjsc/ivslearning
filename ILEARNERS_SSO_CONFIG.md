# Cấu Hình SSO Cho App ilearners

## Bước 1: Copy Firebase Config từ ivslearning

File: `ilearners/services/firebase.ts`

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

## Bước 2: Thêm Auth Persistence

File: `ilearners/services/firebase.ts`

```typescript
import { 
  getAuth, 
  setPersistence, 
  browserLocalPersistence 
} from 'firebase/auth';

// Sau khi khởi tạo auth
export const auth = getAuth(app);
setPersistence(auth, browserLocalPersistence).catch(console.error);
```

## Bước 3: Cập Nhật syncUserToFirestore

File: `ilearners/services/firebase.ts`

```typescript
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc,
  serverTimestamp,
  arrayUnion
} from 'firebase/firestore';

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
      appAccess: ['ilearners'], // Track app access
      ...additionalData
    };
    await setDoc(userRef, userData);
    return userData;
  } else {
    const providerIds = user.providerData
      .map(p => p.providerId)
      .filter(Boolean);
    const updates = {
      lastLogin: serverTimestamp(),
      linkedProviders: providerIds,
      photoURL: user.photoURL || userSnap.data().photoURL,
      displayName: user.displayName || userSnap.data().displayName,
      appAccess: arrayUnion('ilearners') // Add ilearners to app access
    };
    await updateDoc(userRef, updates);
    return { ...userSnap.data(), ...updates };
  }
};
```

## Bước 4: Cấu Hình Auth State Listener

File: `ilearners/App.tsx` hoặc component chính

```typescript
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './services/firebase';

useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, async (user) => {
    try {
      if (user) {
        const userData = await syncUserToFirestore(user);
        setCurrentUser(userData as IVSUser);
      } else {
        setCurrentUser(null);
      }
    } catch (error) {
      console.error('Auth state change error:', error);
      if (user) {
        setCurrentUser({
          uid: user.uid,
          email: user.email || '',
          displayName: user.displayName || 'IVS Member',
          photoURL: user.photoURL || '',
          role: UserRole.LEARNER,
          isApproved: true,
          createdAt: new Date(),
          preferences: { theme: 'dark', notifications: true },
          enrolledCourses: [],
          linkedProviders: user.providerData.map(p => p.providerId)
        } as IVSUser);
      } else {
        setCurrentUser(null);
      }
    }
    setLoadingAuth(false);
  });
  return unsubscribe;
}, []);
```

## Bước 5: Cấu Hình Firebase Console

1. Vào Firebase Console: https://console.firebase.google.com/project/ivs-159a7/authentication/providers

2. **Google Sign-in:**
   - Click vào Google
   - Thêm domain: `ilearners.web.app`
   - Thêm domain: `ilearners.firebaseapp.com`

3. **Facebook Login:**
   - Click vào Facebook
   - Thêm domain: `ilearners.web.app`
   - Thêm domain: `ilearners.firebaseapp.com`

4. **Authorized Domains:**
   - Đảm bảo cả hai domain được thêm vào list

## Bước 6: Test SSO

### Test 1: Login từ ivslearningtop, mở ilearners

1. Đăng nhập vào https://ivslearningtop.web.app
2. Mở tab mới: https://ilearners.web.app
3. Kết quả: Auto login ✅

### Test 2: Login từ ilearners, mở ivslearningtop

1. Đăng nhập vào https://ilearners.web.app
2. Mở tab mới: https://ivslearningtop.web.app
3. Kết quả: Auto login ✅

### Test 3: Logout

1. Đăng nhập vào cả hai app
2. Logout từ ivslearningtop.web.app
3. Reload ilearners.web.app
4. Kết quả: Đã logout ✅

## Kiểm Tra Data Firestore

Kiểm tra trong Firebase Console > Firestore > users > {userId}:

```json
{
  "uid": "...",
  "email": "...",
  "displayName": "...",
  "photoURL": "...",
  "appAccess": ["ivslearningtop", "ilearners"],
  "linkedProviders": ["google.com", "facebook.com"],
  "lastLogin": {...}
}
```

## Troubleshooting

### SSO không hoạt động

**Kiểm tra:**
1. Firebase config có giống nhau không?
2. Auth persistence có được set không?
3. Authorized domains có được cấu hình không?

**Debug:**
```typescript
// Trong ilearners
console.log('Firebase Config:', firebaseConfig);
console.log('Auth Persistence:', auth.persistence);
console.log('Current User:', auth.currentUser);
```

### User không auto login

**Nguyên nhân:**
- Auth state listener không được gọi
- Persistence không đúng

**Giải pháp:**
```typescript
// Đảm bảo onAuthStateChanged được gọi
useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    console.log('Auth state changed:', user?.email);
    setCurrentUser(user);
  });
  return unsubscribe;
}, []);
```

## File Cần Cập Nhật Trong ilearners

- [ ] `services/firebase.ts` - Firebase config
- [ ] `services/firebase.ts` - Auth persistence
- [ ] `services/firebase.ts` - syncUserToFirestore với appAccess
- [ ] `App.tsx` - onAuthStateChanged listener
- [ ] Firebase Console - Authorized domains

## Deploy ilearners

Sau khi cấu hình:

```bash
cd ilearners
npm run build
firebase deploy --only hosting --project ivs-159a7
```

## Kết Luận

Sau khi cấu hình xong:
- ✅ Login một lần, dùng cho cả hai app
- ✅ Chia sẻ user data giữa app
- ✅ Track app access trong Firestore
- ✅ Sync progress và achievements

Xem file `SSO_SETUP.md` để biết thêm chi tiết.
