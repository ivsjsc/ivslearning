# Educator Program - Hướng Dẫn Đăng Ký & Tạo Khóa Học

## Tổng Quan

Educator Program cho phép Educators/Partners:
- Đăng ký trở thành Educator
- Tạo khóa học online
- Cấp chứng chỉ uy tín
- Quản lý học viên
- Nhận doanh thu từ khóa học

## Quy Trình Đăng Ký Educator

### 1. Đăng Ký Đơn Ứng Tuyển

User điền đơn đăng ký với thông tin:
- Họ tên
- Email
- Số điện thoại
- Tổ chức/Công ty
- Giới thiệu bản thân
- Lĩnh vực chuyên môn
- Website & Social links

**Status:** `pending` → `approved` hoặc `rejected`

### 2. Xét Duyệt Đơn

Admin xem xét đơn trong 3-5 ngày làm việc:
- Kiểm tra thông tin
- Xác minh chuyên môn
- Phê duyệt hoặc từ chối

Nếu được phê duyệt:
- User role đổi thành `educator`
- Có thể tạo khóa học

Nếu bị từ chối:
- User nhận lý do từ chối
- Có thể đăng ký lại sau

### 3. Tạo Khóa Học

Educators có thể tạo khóa học với:
- Thông tin cơ bản (title, description, category, level)
- Giá và thời lượng
- Curriculum (chương trình học)
- Learning objectives
- Target audience
- Prerequisites
- Thumbnail và video preview

**Status:** `draft` → `pending` → `approved` → `published`

### 4. Xét Duyệt Khóa Học

Admin xét duyệt khóa học:
- Kiểm tra nội dung
- Đảm bảo chất lượng
- Phê duyệt hoặc yêu cầu sửa

### 5. Xuất Bản Khóa Học

Sau khi được phê duyệt:
- Khóa học hiển thị trên platform
- Học viên có thể đăng ký
- Educator nhận doanh thu

## Cấu Trúc Dữ Liệu

### EducatorApplication

```typescript
{
  uid: string,
  displayName: string,
  email: string,
  phone?: string,
  organization?: string,
  bio?: string,
  expertise: string[],
  website?: string,
  socialLinks?: {
    linkedin?: string,
    facebook?: string,
    youtube?: string
  },
  status: 'pending' | 'approved' | 'rejected',
  submittedAt: timestamp,
  reviewedAt?: timestamp,
  reviewedBy?: string,
  rejectionReason?: string
}
```

### Course

```typescript
{
  id: string,
  educatorId: string,
  educatorName: string,
  educatorPhoto?: string,
  title: string,
  description: string,
  category: string,
  level: 'beginner' | 'intermediate' | 'advanced',
  price: number,
  currency: string,
  duration: number, // hours
  language: string,
  thumbnail?: string,
  videoPreview?: string,
  curriculum: {
    title: string,
    lessons: {
      title: string,
      description: string,
      duration: number,
      videoUrl?: string,
      materials?: string[]
    }[]
  }[],
  learningObjectives: string[],
  targetAudience: string[],
  prerequisites: string[],
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'published',
  submittedAt: timestamp,
  publishedAt?: timestamp,
  approvedAt?: timestamp,
  approvedBy?: string,
  rejectionReason?: string,
  enrollmentCount: number,
  rating: number,
  reviewCount: number,
  tags: string[]
}
```

## Firestore Rules

### educatorApplications

```javascript
match /educatorApplications/{uid} {
  allow read: if isOwner(uid) || isAdmin();
  allow create: if isOwner(uid);
  allow update: if isAdmin();
  allow delete: if isOwner(uid) || isAdmin();
}
```

### courses

```javascript
match /courses/{courseId} {
  allow read: if isAuthenticated() && 
              (resource.data.status == 'published' || 
               isOwner(resource.data.educatorId) || 
               isAdmin());
  allow create: if isAuthenticated();
  allow update: if isOwner(resource.data.educatorId) || isAdmin();
  allow delete: if isOwner(resource.data.educatorId) || isAdmin();
}
```

## API Functions

### Educator Application

- `submitEducatorApplication(application)` - Gửi đơn đăng ký
- `getEducatorApplication()` - Lấy trạng thái đơn
- `getPendingApplications()` - Admin: Lấy đơn đang chờ
- `approveEducatorApplication(uid, adminId)` - Phê duyệt đơn
- `rejectEducatorApplication(uid, adminId, reason)` - Từ chối đơn

### Course Management

- `createCourse(course)` - Tạo khóa học mới
- `updateCourse(courseId, updates)` - Cập nhật khóa học
- `submitCourseForReview(courseId)` - Gửi để xét duyệt
- `getEducatorCourses()` - Lấy khóa học của educator
- `getPendingCourses()` - Admin: Lấy khóa học đang chờ
- `approveCourse(courseId, adminId)` - Phê duyệt khóa học
- `rejectCourse(courseId, adminId, reason)` - Từ chối khóa học
- `deleteCourse(courseId)` - Xóa khóa học
- `getPublishedCourses()` - Lấy khóa học đã xuất bản
- `getCourseById(courseId)` - Lấy khóa học theo ID

## UI Components

### EducatorApplicationForm

Form đăng ký Educator với 3 bước:
1. **Thông tin cơ bản** - Tên, email, phone, tổ chức
2. **Chuyên môn** - Bio, expertise, social links
3. **Xác nhận** - Xem lại và gửi

### CourseCreator (đang phát triển)

Form tạo khóa học với:
- Thông tin cơ bản
- Curriculum builder
- Upload materials
- Preview và submit

## Quy Trình Xét Duyệt

### Educator Application

1. User gửi đơn → Status: `pending`
2. Admin nhận thông báo
3. Admin xem xét thông tin
4. Admin phê duyệt → Status: `approved` → Role: `educator`
5. Admin từ chối → Status: `rejected` + rejectionReason

### Course

1. Educator tạo khóa học → Status: `draft`
2. Educator submit → Status: `pending`
3. Admin nhận thông báo
4. Admin xem xét nội dung
5. Admin phê duyệt → Status: `approved` → `published`
6. Admin từ chối → Status: `rejected` + rejectionReason
7. Educator sửa lại và resubmit

## Tiêu Chí Xét Duyệt

### Educator

- Có chuyên môn trong lĩnh vực đăng ký
- Có kinh nghiệm giảng dạy
- Có bằng cấp/chứng chỉ liên quan
- Có uy tín trong ngành
- Có khả năng tạo nội dung chất lượng

### Course

- Nội dung chất lượng, có cấu trúc
- Curriculum rõ ràng, logic
- Learning objectives cụ thể
- Phù hợp target audience
- Có materials hỗ trợ
- Video/Thumbnail chất lượng
- Giá hợp lý

## Chứng Chỉ

Sau khi hoàn thành khóa học:
- Học viên nhận chứng chỉ digital
- Có QR code để verify
- Có thể chia sẻ trên LinkedIn
- Được IVS xác nhận

## Doanh Thu

Educators nhận doanh thu từ:
- Phí đăng ký khóa học
- % doanh thu tùy thuộc vào level
- Thanh toán định kỳ
- Báo cáo doanh thu chi tiết

## Bước Tiếp Theo

1. **Thêm CourseCreator component** - UI tạo khóa học
2. **Thêm Educator Dashboard** - Quản lý khóa học
3. **Thêm Admin Panel** - Xét duyệt đơn và khóa học
4. **Thêm Certificate System** - Cấp chứng chỉ
5. **Thêm Payment System** - Thanh toán và doanh thu
6. **Thêm Analytics** - Thống kê và báo cáo

## Testing

### Test Educator Application

```typescript
import { submitEducatorApplication } from './services/educatorService';

await submitEducatorApplication({
  displayName: 'Nguyễn Văn A',
  email: 'nguyenvana@example.com',
  bio: 'Giảng viên tiếng Anh với 5 năm kinh nghiệm',
  expertise: ['Tiếng Anh', 'IELTS', 'TOEIC']
});
```

### Test Course Creation

```typescript
import { createCourse } from './services/educatorService';

await createCourse({
  title: 'IELTS 6.0 in 3 Months',
  description: 'Khóa học luyện thi IELTS toàn diện',
  category: 'English',
  level: 'intermediate',
  price: 2000000,
  currency: 'VND',
  duration: 60,
  language: 'Vietnamese',
  curriculum: [
    {
      title: 'Module 1: Listening',
      lessons: [
        {
          title: 'Introduction to IELTS Listening',
          description: 'Overview of listening test',
          duration: 30
        }
      ]
    }
  ],
  learningObjectives: ['Đạt IELTS 6.0', 'Cải thiện 4 kỹ năng'],
  targetAudience: ['Học sinh THPT', 'Sinh viên'],
  prerequisites: ['Tiếng Anh cơ bản'],
  tags: ['IELTS', 'Tiếng Anh', 'Luyện thi']
});
```

## Support

Nếu cần hỗ trợ:
- Email: info@ivsacademy.edu.vn
- Documentation: Xem EDUCATOR_PROGRAM.md
- Firebase Console: https://console.firebase.google.com/project/ivs-159a7
