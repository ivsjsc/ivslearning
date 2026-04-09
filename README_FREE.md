
# IVSLearning FREE - Triển khai ngay

## Mục tiêu
- Học viên vào học MIỄN PHÍ, không thanh toán
- Cơ sở giáo dục (trường, trung tâm) tự tạo khóa học
- Hoàn thành 100% → hệ thống tự cấp chứng chỉ PDF có mã xác minh

## File đã tạo
1. schema_free.sql - database không có payment
2. api_free.yaml - 10 endpoint cốt lõi
3. certificate_template.html - mẫu chứng chỉ

## Cài đặt 15 phút
1. Tạo DB:
   createdb ivslearning
   psql ivslearning < schema_free.sql

2. Tạo user demo:
   INSERT INTO users(email,password_hash,full_name,role) VALUES
   ('truong@demo.vn', crypt('123456', gen_salt('bf')), 'Trung tâm Demo', 'institution');
   INSERT INTO institutions(user_id, org_name, verification_status) 
   SELECT id, 'Trung tâm Demo', 'verified' FROM users WHERE email='truong@demo.vn';

3. Backend logic cần code:
   - POST /enroll: INSERT enrollments, progress_percent=0
   - POST /progress: UPDATE lesson_progress, tính lại progress_percent
   - Khi progress_percent=100:
     * Tạo certificate_code = generate_cert_code()
     * Render certificate_template.html thay {{FULL_NAME}}, {{COURSE_TITLE}}
     * Lưu pdf_url, tạo verify_url = https://ivslearning.top/verify/{code}

## Luồng người dùng
### Cơ sở giáo dục:
Đăng ký role=institution → Cập nhật org_name, logo → Tạo course (draft) → Thêm modules/lessons → Publish

### Học viên:
Đăng ký role=student → Xem danh sách courses → Enroll 1-click → Học từng lesson → AI Tutor hỗ trợ → Hoàn thành → Nhận chứng chỉ

## Tích hợp sẵn
- Footer liên kết ivsacademy.edu.vn và minhtriet.online
- institutions.ivsacademy_link mặc định trỏ về https://ivsacademy.edu.vn/learning-materials.html
- Certificate có QR verify công khai

Không cần VNPay, không cần MoMo. Toàn bộ miễn phí.
