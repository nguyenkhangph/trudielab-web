// Sửa chữ hiển thị trên trang bán ở đây.
// Giá thật để tính tiền nằm ở biến GIA_SOM, GIA_THUONG, SO_SUAT, MO_BAN trên máy chủ (.env.example): sửa thì sửa cả hai nơi.
export const GIA_SOM = '690.000đ'
export const GIA_THUONG = '1.290.000đ'
// Giá gạch đi luôn là GIA_THUONG, tức giá sẽ thu thật sau khi hết suất. Không gạch một mức chưa từng thu.
const soTien = (x) => Number(x.replace(/\D/g, ''))
export const GIAM = (soTien(GIA_THUONG) - soTien(GIA_SOM)).toLocaleString('vi-VN') + 'đ'
export const SO_SUAT = 100
export const EMAIL = 'trudielab.ai@gmail.com'
// Số Zalo hỗ trợ học viên, ví dụ '0912345678'. Để trống thì trang chưa hiện nút Zalo.
export const ZALO = '0398568035'
export const LINK_ZALO = `https://zalo.me/${ZALO}`
export const SDT = ZALO.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3')

export const NHOM = [
  { ma: 'N', ten: 'Nền tảng', cho: 'Sáu bài học trước, dành cho mọi vị trí.' },
  { ma: 'S', ten: 'Bán hàng và CSKH', cho: 'Báo giá, trả lời khách, xử lý từ chối, chăm khách cũ.' },
  { ma: 'V', ten: 'Văn phòng', cho: 'Hành chính, kế toán, nhân sự.' },
  { ma: 'M', ten: 'Marketing', cho: 'Lịch bài, bài đăng, kịch bản video, tin nhắn chăm khách.' },
  { ma: 'O', ten: 'Bán online', cho: 'Shopee, TikTok Shop, livestream, kho và lãi lỗ.' },
]
// Hiện cạnh mã QR để người mua yên tâm về tên người nhận. Đổi tài khoản nhận tiền thì sửa dòng này.
export const TEN_NHAN = 'Đinh Thị Ngọc Trúc, TrudieLab'
