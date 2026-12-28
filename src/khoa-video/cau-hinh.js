// Chữ hiển thị của khóa Làm video AI. Giá thật để tính tiền nằm ở GIA2_SOM, GIA2_THUONG, SO_SUAT2, GIAM_KHACH_CU trên máy chủ: sửa thì sửa cả hai nơi.
export const GIA_SOM = '490.000đ'
export const GIA_THUONG = '990.000đ'
export const GIAM = '500.000đ'
export const GIAM_KHACH_CU = '100.000đ'
export const SO_SUAT = 100
export const NHOM = [
  { ma: 1, tu: 1, den: 5, ten: 'Nền tảng', cho: 'Từ kịch bản tới video hoàn chỉnh. Nên học trước.' },
  { ma: 2, tu: 6, den: 13, ten: 'Dự án bán hàng', cho: 'Tám ngành, mỗi bài một video mẫu.' },
  { ma: 3, tu: 14, den: 17, ten: 'Doanh nghiệp', cho: 'Giới thiệu công ty, tuyển người, đào tạo, báo cáo.' },
  { ma: 4, tu: 18, den: 24, ten: 'Xây kênh và kiếm tiền', cho: 'Kênh không cần lộ mặt, liên kết, quảng cáo, lịch đăng.' },
]
export const nhomCua = (bai) => { const n = Number(bai.ma.slice(1)); return NHOM.find((x) => n >= x.tu && n <= x.den).ma }
