# IVS Learning · Nền tảng học tập

## Bắt đầu từ nhu cầu học

Người học cần tìm khóa học, tham gia và theo dõi kết quả. Để đối chiếu giao diện với thiết kế dữ liệu, xem [ứng dụng React](App.tsx), [hợp đồng API](openapi.yaml) và [lược đồ SQL](schema.sql). Phần [quyền truy cập Firestore](firestore.rules) cần được kiểm tra riêng theo môi trường.

### Chạy thử giao diện

Dùng Node.js và npm. Chạy `npm ci`, `npm run dev` và kiểm tra bản dựng bằng `npm run build`. Chỉ dùng tài khoản thử nghiệm. Các bước tích hợp bên dưới là kế hoạch triển khai, chưa xác nhận trạng thái vận hành.

## Đã tạo cho bạn
1. schema.sql - chạy trên PostgreSQL 15+
2. .env.example - cấu hình đầy đủ
3. openapi.yaml - 10 endpoint cốt lõi
4. Prototype HTML đã cập nhật footer

## Bước thực hiện ngay (30-45 phút)
### 1) Database
psql -U postgres -c "CREATE DATABASE ivslearning;"
psql -U postgres -d ivslearning -f schema.sql

### 2) Backend khởi tạo nhanh (NestJS)
npx @nestjs/cli new ivs-api
cd ivs-api
npm i @nestjs/config @nestjs/jwt pg typeorm bcrypt

Copy .env.example -> .env, điền DATABASE_URL

### 3) Cấu hình 3 luồng
- AuthModule: register với role, gửi OTP qua SMS_PROVIDER
- StudentModule: goals -> lưu vào users.goals, gọi AI gợi ý 3 khóa
- TeacherModule: upload rubric JSON, bật ai_grading_enabled
- PartnerModule: sync với ivsacademy.edu.vn qua webhook

### 4) AI Tutor
Trong /ai/chat:
- Kiểm tra ai_usage_daily < 50000
- Gọi AI_PROVIDER với system prompt tiếng Việt theo course_id
- Lưu vào ai_chats, trả về message

### 5) Thanh toán VNPay
- Tạo order -> payments status pending
- Return URL cập nhật enrollments, gửi notification qua Zalo OA

### 6) Kết nối với hệ thống hiện có
- Thêm link footer đã cập nhật
- Tạo cron sync mỗi đêm với https://ivsacademy.edu.vn/learning-materials.html

## Checklist cấu hình bắt buộc
[ ] JWT_SECRET 32 ký tự
[ ] S3 bucket public read cho video
[ ] AI daily limit 50k token
[ ] 2FA cho role admin
[ ] Backup DB 2h sáng hàng ngày
[ ] Zalo OA template: nhắc học, chấm xong, sắp hết hạn

Liên hệ hợp tác: https://minhtriet.online