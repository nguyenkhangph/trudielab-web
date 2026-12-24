# Mở phần đăng nhập, thanh toán và học

Trang bán đã chạy ngay khi đưa mã nguồn lên Vercel. Khi chưa nối cơ sở dữ liệu, form đăng ký gửi qua email.
Làm xong các bước dưới đây thì form tự đổi thành tạo tài khoản và thanh toán. Không cần sửa mã nguồn.

Không chép giá trị bí mật vào GitHub (repo này công khai) hay vào khung chat.

## 1. Vercel
- Nâng gói Pro: gói Hobby chỉ dành cho dự án cá nhân, không kinh doanh.
- Dự án `trudielab-web` > Storage > Create Database > Neon (Postgres), vùng Singapore, Connect vào dự án. Biến `DATABASE_URL` tự có. Bảng tự tạo ở lần chạy đầu.
- Settings > Environment Variables: thêm `QUAN_LY_MAT_KHAU` (tự đặt, ít nhất 12 ký tự). Email quản lý nằm ở `QUAN_LY_EMAIL`.
- Deployments > bản mới nhất > Redeploy để nhận biến mới. Mỗi lần thêm biến đều cần Redeploy.

## 2. Nạp bài học
Vào `/quan-ly/`, đăng nhập, bấm "Chọn thư mục Du_lieu_khoa_hoc". Trang tự nạp 30 bài và 31 file bộ mẫu.

## 3. Bunny Stream (chứa video)
- Tạo Video Library, kéo thả 30 file trong `Du_lieu_khoa_hoc/video` lên, giữ nguyên tên N1.mp4, S1.mp4...
- Security: tắt "Enable direct play", bật "Embed view token authentication" và "CDN token authentication", thêm `www.trudielab.com` vào Allowed domains.
- Thêm vào Vercel: `BUNNY_LIBRARY_ID`, `BUNNY_TOKEN_KEY`, `BUNNY_API_KEY`, rồi Redeploy.
- Ở `/quan-ly/` bấm "Lấy video từ Bunny".

## 4. SePay (nhận tiền tự động)
- Tạo tài khoản sepay.vn, nối ngân hàng nhận tiền.
- Tạo webhook: sự kiện "Tiền vào", địa chỉ `https://www.trudielab.com/api/sepay` (phải có `www`), xác thực HMAC-SHA256. Chép Secret Key.
- Thêm vào Vercel: `NGAN_HANG`, `SO_TAI_KHOAN`, `CHU_TAI_KHOAN`, `SEPAY_WEBHOOK_SECRET`, rồi Redeploy.

## 5. Mua thử
Đặt `EMAIL_THU` là một email riêng, Redeploy, rồi đăng ký bằng đúng email đó: chỉ email này mua được giá 2.000đ, kể cả trước ngày mở bán. Xong thì xóa biến và Redeploy, vào `/quan-ly/` bấm Khóa, chọn "Khóa, đã hoàn tiền" để trả lại suất. Nên thử lại mỗi khi đổi ngân hàng hoặc webhook.

## Trang cần nhớ
`/khoa-hoc/` trang bán, `/hoc/` trang học, `/quan-ly/` quản lý đơn. Số Zalo hỗ trợ điền ở `src/khoa-hoc/cau-hinh.js`.

## Chạy trên máy
    npm install
    node --env-file=.env.local cong-cu/may-chu-thu.mjs     (API, cần .env.local)
    npm run dev                                            (trang web)
