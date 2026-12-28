// Chữ hiển thị của khóa AI cho kế toán. Giá thật để tính tiền nằm ở GIA3_SOM, GIA3_THUONG, SO_SUAT3 trên máy chủ: sửa thì sửa cả hai nơi.
export const GIA_SOM = '590.000đ'
export const GIA_THUONG = '890.000đ'
export const GIAM = '300.000đ'
export const SO_SUAT = 50
export const NHOM = [
  { ma: 1, ten: 'Bắt đầu', cho: 'Chỉnh Claude một lần, soát thử một báo cáo.', bai: ['K00', 'K01'] },
  { ma: 2, ten: 'Đối chiếu bảng kê thuế', cho: 'Bảng của công ty với bảng tải từ trang thuế.', bai: ['K02', 'K03', 'K04'] },
  { ma: 3, ten: 'Soát báo cáo tài chính', cho: 'Báo cáo, sổ cái, tờ khai, số năm trước.', bai: ['K05', 'K06', 'K07', 'K08'] },
  { ma: 4, ten: 'Gửi sếp', cho: 'Kiểm lại lời AI, viết giải trình, có danh sách tự soát.', bai: ['K09', 'K10'] },
]
export const nhomCua = (bai) => NHOM.find((x) => x.bai.includes(bai.ma)).ma
