# IVS Learning • Học kỹ năng số cộng đồng

Bản trình duyệt ngày 29/12/2026, cơ sở d36581e. Chỉ dành cho đánh giá. Nhánh GitHub công khai nên tuyệt đối không nhập thông tin nội bộ hoặc dữ liệu dân cư vào kho. Không có xác nhận triển khai từ địa phương.

## Rà soát

Đã kiểm kê 295 tệp gốc, đọc README và rà các điểm vào, cấu hình, dịch vụ và Rules. Đánh giá tĩnh ứng dụng cũ, chưa chạy toàn bộ luồng có tài khoản hay xác nhận tài nguyên đang hoạt động trên cloud.

| Quyết định | Hiện trạng và cách xử lý |
|---|---|
| Giữ lại | React 19, TypeScript, Lucide, kiểu Course trong types.ts, hai hình SVG trong images/illustrations. Dùng esbuild để đóng gói riêng. |
| Cải tiến | App.tsx có dashboard, nhiệm vụ, khóa học, Firestore, Storage và danh mục hệ sinh thái có mục demo. Thay điều hướng nhiều vai trò bằng nhu cầu, tiến độ tự chọn trên máy. Không dùng hook ghi mặc định. |
| Xây mới | community/ là điểm vào riêng với 10 bài, câu hỏi, chỉ dẫn Aivy theo bước, cấu hình địa bàn, quản trị bằng Git và xuất HTML. Chỉ luồng này đã chạy kiểm thử. |
| Loại khỏi giao diện cộng đồng | SSO, tài khoản, học phí, chứng chỉ, phân tích tài khoản, quảng bá ứng dụng, quản trị hệ thống. Giữ nguyên nguồn gốc. |

- index.tsx và App.tsx đi cùng ứng dụng Vite. Pages/ và public/ còn có HTML, JS, dữ liệu và màn hình auth, admin, courses riêng. Không dùng public/ làm thư mục phát hành preview. README mô tả PostgreSQL, NestJS, OTP, VNPay và đồng bộ Academy. schema*.sql, openapi.yaml, api_free.yaml và tài liệu LTI không chứng minh backend đã vận hành.
- services/firebase.ts và public/js/firebase-init.js trỏ ivs-159a7, một số JS khác lấy cấu hình môi trường. firebase.json đặt Hosting site ivs-159a7, dist, rewrite index.html, Firestore asia-southeast2, App Hosting studio và backend-studio-ivssever. Không thấy .firebaserc trong bản checkout. Có tham chiếu ivslearning.top, ilearners.web.app, ivscentercare.web.app và ivsacademy.edu.vn. Không coi đây là xác nhận DNS, đích deploy, quan hệ với TeacherMatch, CenterCare, LearningCare hay LMS. Cần chủ hệ thống đối chiếu console, alias, domain và từng môi trường trước khi nối.
- functions/index.js có mã token, hồ sơ, claims, Grok, API. ivslearningtop/src/index.ts có helloWorld. Chưa xác nhận endpoint triển khai, quyền hoặc hạn mức. services/geminiService.ts và multiAIService.ts tham chiếu VITE_GEMINI_API_KEY phía trình duyệt. Không đưa vào bundle mới. Nếu từng phát hành khóa thật cần rà soát và thay khóa phía máy chủ. Aivy ở đây chỉ là kịch bản, chưa có AI sinh câu trả lời.
- Rủi ro ưu tiên cao trong firestore.rules dòng 22–43 và 97–110. Quyền admin dựa vào role trong hồ sơ mà chủ hồ sơ có quyền ghi, tạo hồ sơ quá rộng, dữ liệu Aivy mở cho người đã xác thực. storage.rules cho đọc công khai avatars và public, giới hạn users theo UID. Chưa xác minh Rules đang áp dụng. Trước khi dùng lại, giới hạn trường hồ sơ, quản lý role phía máy chủ, khóa theo chủ sở hữu, kiểm tra loại và dung lượng tệp. Chạy Emulator với khách, A, B và quản trị để chặn tự đổi role, đọc/ghi chéo hồ sơ, chat, tin nhắn và tệp riêng. Không thay Rules trong đợt này.

## Chạy và kiểm thử

Mở IVS-Hoc-So.html đã nhận bằng trình duyệt. Hoặc từ gốc kho với Node 24, chạy các lệnh sau trong bản checkout thử nghiệm sạch. Không cần .env hoặc tài khoản.

```sh
npm ci --ignore-scripts
cd community
node build.mjs
python -m http.server 8080 --bind 127.0.0.1
```

Mở http://127.0.0.1:8080/preview.html. Chỉ dùng localhost cho thử GPS hoặc HTTPS sau phê duyệt. Có thể mở file trực tiếp để học, quyền GPS và lưu trữ tùy trình duyệt. Các trang tham khảo cần mạng. Chạy riêng python test.py trong community với Python Playwright và Chromium đã cài, đặt CHROME nếu dùng đường dẫn tùy chỉnh. Môi trường kiểm thử dùng React 19, lucide-react 0.562.0 và esbuild 0.28.2 cài riêng, chưa chạy npm ci toàn kho với esbuild 0.25.12.

| Kiểm thử Chromium | 390 × 844 | 1440 × 950 |
|---|---|---|
| Khách mở đủ 10 bài, chọn sai rồi đúng, mở Aivy | Đạt | Đạt |
| Không hỏi GPS ban đầu, mô phỏng từ chối rồi chọn Long Phước | Đạt | Đạt |
| Chữ lớn trang chủ, không tràn ngang ở các màn hình đã kiểm | Đạt | Đạt |
| Phát video bài 1, lưu đủ 10 bài, tải lại, xóa | Đạt | Đạt |
| Không phát sinh request HTTP khi học nội bộ, không có lỗi trang | Đạt | Đạt |

Chưa kiểm tra thiết bị vật lý, Safari, GPS thật, đọc màn hình, liên kết đối tác hoặc phân quyền cloud. Hai hình minh họa và một video chữ 12 giây chỉ là mẫu. Cần bổ sung ảnh chụp có quyền sử dụng và video thuyết minh trước khi mở rộng.

## Biên tập và bàn giao

1. Người soạn cập nhật content.json. Mỗi bài gồm ID cố định, nhóm từ 0, tiêu đề, chỉ số nguồn từ 0, ba bước, thực hành, câu hỏi, đáp án đúng và đáp án sai. Bổ sung biểu tượng tương ứng ID trong main.tsx khi thêm bài. Không tái dùng ID. Đặt review.json theo ID, date dạng YYYY-MM-DD và status draft. Bản dựng chỉ lấy preview. Đây là bộ lọc hiển thị, không bảo mật bản nháp trên GitHub.
2. Người duyệt độc lập đọc nguồn gốc, thử thao tác, rà quyền hình ảnh, ngày và ngôn ngữ. Ghi người duyệt trong PR, chỉ chuyển preview để trình xem. Kiểm soát ghi bằng quyền GitHub và đề nghị bật review bắt buộc. Chưa có CMS hay nút phát hành. Bài lỗi đổi về draft và dựng lại, thu hồi bản cũ đã chia sẻ.
3. Tách mỗi địa phương bằng bản sao content.json, chỉ giữ một khu vực trong areas. Thay điểm, tọa độ, lớp sau xác nhận, cập nhật nhãn mẫu khi được phép. Tọa độ hiện đều giả lập, gợi ý trong 20 km theo đường thẳng gần đúng. t1 và t2 chỉ điền URL HTTPS đã kiểm chứng, bỏ trống thì ẩn. Không xây T1/T2. Giao JSON, review, nguồn, video, HTML đã thử và mã commit. Tiến độ chỉ trên máy, không xuất tập trung. Không dùng máy chung để lưu nếu chưa xóa sau buổi học.
4. Đề xuất thí điểm sau khi Long Phước đồng ý. Tuần 1 cùng Tổ công nghệ số cộng đồng xác nhận điểm và nội dung, tập huấn 60 phút cho hai hướng dẫn viên. Tuần 2 mời 10–15 người, ưu tiên người lớn tuổi, thực hành tăng cỡ chữ, nhận biết cuộc gọi giả và tra thủ tục trong 45 phút. Không thực hiện giao dịch, không cầm mật khẩu, chỉ đếm kết quả ẩn danh. Tuần 3 sửa bài khó và thử lại. Mục tiêu đề xuất 80% tự hoàn thành hai bài và không có sự cố dữ liệu.
5. Tuần 4 bàn giao nếu đạt và có phê duyệt. Tổ địa phương kiểm tra lịch hằng tuần, người phụ trách nội dung rà nguồn hằng tháng và ngay khi có thay đổi. IVS hỗ trợ dựng bản mới, thử lại hai kích thước, lưu phiên bản trước để khôi phục. Dừng phát hành khi sai nguồn, sai địa chỉ hoặc có sự cố quyền. Chưa merge, triển khai hay thay đổi tài nguyên production.
