# Firestore Security Rules - Documentation

## Tổng Quan

Firestore rules đã được tối ưu hóa với:
- **Helper functions** tái sử dụng
- **Role-based access control** (RBAC)
- **Validation functions** cho email và phone
- **Deny by default** policy
- **Giữ nguyên tất cả rules cũ**

## Helper Functions

### `isAuthenticated()`
Kiểm tra user đã đăng nhập chưa.
```javascript
function isAuthenticated() {
  return request.auth != null;
}
```

### `isOwner(uid)`
Kiểm tra user là chủ sở hữu của tài liệu.
```javascript
function isOwner(uid) {
  return isAuthenticated() && request.auth.uid == uid;
}
```

### `isTeacher()`
Kiểm tra user có role là teacher.
```javascript
function isTeacher() {
  return isAuthenticated() && 
         exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'teacher';
}
```

### `isAdmin()`
Kiểm tra user có role là admin.
```javascript
function isAdmin() {
  return isAuthenticated() && 
         exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
}
```

### `validateEmail(email)`
Validates email format.
```javascript
function validateEmail(email) {
  return email is string && email.matches('^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$');
}
```

### `validatePhone(phone)`
Validates phone number format.
```javascript
function validatePhone(phone) {
  return phone is string && phone.matches('^\\+?[0-9\\s\\-\\(\\)]{7,20}$');
}
```

## Collections & Rules

### 1. Users Collection

**Path:** `/users/{uid}`

**Read Permissions:**
- Owner có thể đọc profile của chính mình
- Admin có thể đọc tất cả profiles
- Teacher có thể đọc student profiles
- Public profiles có thể được đọc bởi authenticated users

**Write Permissions:**
- **Create:** Owner có thể tạo profile với valid email hoặc phone
- **Update:** Owner có thể update, nhưng không thể thay đổi role hoặc isPremium
- **Delete:** Owner hoặc Admin có thể xóa

**Subcollections:**

#### `/users/{uid}/learning/{document=**}`
- Owner và Admin có thể read/write

#### `/users/{uid}/achievements/{document=**}`
- Owner, Admin, và Teacher (đối với students) có thể read
- Owner và Admin có thể write

#### `/users/{uid}/settings/{document=**}`
- Owner và Admin có thể read/write

#### `/users/{uid}/schedule/{document=**}`
- Owner và Admin có thể read/write

#### `/users/{uid}/bookmarks/{document=**}`
- Owner và Admin có thể read/write

#### `/users/{uid}/submissions/{document=**}`
- Owner, Teacher, và Admin có thể read
- Owner và Admin có thể write

### 2. Tasks Collection

**Path:** `/tasks/{taskId}`

**Permissions:**
- Authenticated users có thể read/write

### 3. Chat History Collection

**Path:** `/chats/{userId}`

**Permissions:**
- Authenticated users có thể read/write

### 4. Aivy Collections

#### `/aivyUsers/{userId}`
- Owner có thể read/write profile của chính mình

#### `/aivyChats/{userId}/messages/{messageId}`
- Owner có thể read/write messages của chính mình

### 5. Curriculum Collection

**Path:** `/curriculum/{document=**}`

**Permissions:**
- Authenticated users có thể read
- Admin có thể write

### 6. Achievements Catalog

**Path:** `/achievementsCatalog/{document=**}`

**Permissions:**
- Authenticated users có thể read
- Admin có thể write

### 7. Config Collection

**Path:** `/config/{document=**}`

**Permissions:**
- Authenticated users có thể read
- Admin có thể write

### 8. Analytics Collection

**Path:** `/analytics/{uid}`

**Permissions:**
- Owner có thể write
- Owner, Teacher, và Admin có thể read

### 9. Notifications Collection

**Path:** `/notifications/{uid}`

**Permissions:**
- Owner và Admin có thể read/write
- Authenticated users có thể create

## Security Features

### 1. Privilege Escalation Prevention
Ngăn user tự nâng role hoặc isPremium:
```javascript
allow update: if isOwner(uid)
              && request.resource.data.uid == uid
              && request.resource.data.role == resource.data.role
              && request.resource.data.isPremium == resource.data.isPremium;
```

### 2. Email & Phone Validation
Yêu cầu valid email hoặc phone khi tạo user:
```javascript
allow create: if isOwner(uid)
              && request.resource.data.uid == uid
              && (
                (request.resource.data.email is string && validateEmail(request.resource.data.email))
                || (request.resource.data.phoneNumber is string && validatePhone(request.resource.data.phoneNumber))
                || (request.resource.data.email == null && request.resource.data.phoneNumber == null)
              );
```

### 3. Deny by Default
Tất cả các paths không được định nghĩa sẽ bị deny:
```javascript
match /{document=**} {
  allow read, write: if false;
}
```

## Role-Based Access Control

### Roles:
- **student:** Mặc định cho user mới
- **teacher:** Có thể đọc student profiles và submissions
- **admin:** Full access

### Permission Matrix:

| Collection | Student | Teacher | Admin |
|-----------|---------|---------|-------|
| users (own) | R/W | R/W | R/W |
| users (students) | - | R | R/W |
| users (all) | - | - | R/W |
| tasks | R/W | R/W | R/W |
| chats | R/W | R/W | R/W |
| aivyUsers (own) | R/W | R/W | R/W |
| curriculum | R | R | R/W |
| achievementsCatalog | R | R | R/W |
| config | R | R | R/W |
| analytics (own) | R/W | R | R/W |
| notifications (own) | R/W | R/W | R/W |

## Testing Rules

### Test với Firebase Console:
1. Vào Firebase Console > Firestore > Rules
2. Nhấn "Simulate read" hoặc "Simulate write"
3. Chọn authentication method và user
4. Nhập document path
5. Xem kết quả

### Test với Firebase Emulator:
```bash
firebase emulators:start
firebase emulators:exec "firebase firestore:rules"
```

## Best Practices

1. **Luôn deny by default** - Chỉ allow những gì cần thiết
2. **Sử dụng helper functions** - Tránh lặp code
3. **Validate data** - Kiểm tra email, phone, và các field quan trọng
4. **Prevent privilege escalation** - Không cho user tự thay đổi role
5. **Test rules** - Test trước khi deploy
6. **Monitor logs** - Kiểm tra Cloud Firestore logs

## Migration Notes

- **Giữ nguyên tất cả rules cũ:** users, tasks, chats, aivyUsers, aivyChats
- **Thêm mới:** Helpers, role-based access, validation, deny-by-default
- **Không breaking changes:** Tất cả functionality hiện tại vẫn hoạt động

## Troubleshooting

### Error: "Missing or insufficient permissions"
- Kiểm tra user đã authenticated chưa
- Kiểm tra user có đúng role không
- Kiểm tra user có phải owner của document không

### Error: "Permission denied"
- Kiểm tra rules cho collection đó
- Kiểm tra user có đủ quyền không
- Kiểm tra document path có đúng không

## Deployment

Deploy rules lên Firebase:
```bash
firebase deploy --only firestore:rules
```

Kiểm tra status:
```bash
firebase firestore:rules
```

## Version History

- **v2.0** - Optimized with helpers, RBAC, validation (2025-04-10)
- **v1.0** - Basic rules (initial)

## Support

Nếu có vấn đề với rules, hãy kiểm tra:
1. Firebase Console > Firestore > Rules
2. Cloud Firestore logs
3. Authentication state
4. User role trong Firestore
