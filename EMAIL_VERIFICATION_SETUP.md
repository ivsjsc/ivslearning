# Cấu Hình Email Verification trong Firebase Console

## Cách Thiết Lập Nội Dung Email Verify

### 1. Đi đến Firebase Console
- Truy cập: https://console.firebase.google.com/
- Chọn project: `ivs-159a7`

### 2. Vào Authentication Settings
- Chọn **Authentication** từ menu bên trái
- Chọn tab **Templates**
- Chọn **Email verification** từ danh sách templates

### 3. Tùy Chỉnh Nội Dung Email

#### Tùy chọn 1: Sử dụng template mặc định
- Firebase có template mặc định với nội dung cơ bản
- Đã bao gồm link xác minh
- Không cần chỉnh sửa

#### Tùy chọn 2: Custom template (Khuyên dùng)
- Click vào **Customize** hoặc **Edit**
- Có thể chỉnh sửa:
  - **Subject (Tiêu đề)**: "Xác minh email của bạn - IVS Learning"
  - **Body (Nội dung)**: Có thể thêm logo, custom text
  - **Action text**: Text trên nút xác minh

#### Template gợi ý:

```
Subject: Xác minh địa chỉ email của bạn - IVS Learning

Body:
Chào bạn,

Cảm ơn bạn đã đăng ký tài khoản tại IVS Learning!

Để hoàn tất đăng ký và kích hoạt tài khoản, vui lòng xác minh địa chỉ email của bạn bằng cách click vào nút bên dưới:

[XÁC NHẬN EMAIL]

Nếu bạn không tạo tài khoản này, vui lòng bỏ qua email này.

---
Lưu ý quan trọng:
- Email xác minh có thể nằm trong: Inbox, Thư rác (Spam), Thư quảng cáo
- Nếu không tìm thấy, hãy thử tìm kiếm "IVS Learning" hoặc "verify"
- Link xác minh sẽ hết hạn sau 24 giờ

IVS Learning Team
https://ivslearningtop.web.app
```

### 4. Cấu Hình Tùy Chọn Nâng Cao

#### Action URL (Tùy chọn)
- Để trống để sử dụng URL mặc định của Firebase
- Hoặc custom URL nếu muốn redirect về trang cụ thể sau khi verify

#### Email Footer
- Thêm thông tin contact
- Link privacy policy, terms of service
- Social media links

### 5. Lưu và Test
- Click **Save** để lưu template
- Test bằng cách:
  1. Tạo tài khoản mới
  2. Kiểm tra email nhận được
  3. Click link xác minh
  4. Verify account được xác minh thành công

## Cấu Hình Email Provider (Tùy chọn)

### Sử dụng Gmail SMTP (Khuyên dùng cho production)
1. Vào Firebase Console > Authentication > Templates
2. Chọn tab **Email provider**
3. Click **Configure**
4. Nhập thông tin SMTP:
   - SMTP Server: smtp.gmail.com
   - Port: 587 (TLS) hoặc 465 (SSL)
   - Username: your-email@gmail.com
   - Password: App Password (không phải password thường)
5. Lưu cấu hình

### Lấy App Password từ Gmail
1. Vào Google Account > Security
2. Bật 2-Factor Authentication
3. Chọn App Passwords
4. Tạo mới với tên "Firebase"
5. Copy password (16 ký tự)
6. Dùng password này trong Firebase SMTP config

## Troubleshooting

### Email không gửi được
- Kiểm tra SMTP config
- Đảm bảo email provider được enable trong Firebase
- Kiểm tra quota gửi email (Firebase free tier: 3000 email/ngày)

### Email vào thư rác
- Thêm domain vào whitelist
- Đảm bảo SPF, DKIM records được cấu hình
- Sử dụng custom domain email thay vì Gmail

### Link xác minh hết hạn
- Mặc định: 24 giờ
- Có thể điều chỉnh trong Firebase Console
- User cần gửi lại email nếu link hết hạn

## Best Practices

1. **Giữ email ngắn gọn và rõ ràng**
2. **Thêm branding (logo, màu sắc)**
3. **Nhắc user kiểm tra thư rác**
4. **Cung cấp link support nếu cần**
5. **Test trên nhiều email providers (Gmail, Outlook, Yahoo)**
6. **Monitor email delivery rate trong Firebase Console**

## Cấu Hình Hiện Tại

- Project: ivs-159a7
- Email Provider: Firebase default
- Template: Default (có thể custom theo hướng dẫn trên)
- Verification URL: Firebase default
