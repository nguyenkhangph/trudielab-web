import { GIA_SOM, GIA_THUONG } from '../khoa-hoc/cau-hinh.js'
import * as V from '../khoa-video/cau-hinh.js'
import * as T from '../khoa-ke-toan/cau-hinh.js'

// Danh sách khóa dùng chung cho trang chủ, các trang bán và phòng học. Thêm khóa mới thì thêm một mục ở đây.
export const CAC_KHOA = [
  { ma: 1, ten: 'AI cho người đi làm', ngan: 'Người đi làm', trang: '/khoa-hoc/', tenDai: 'AI cho người đi làm', anh: '/khoa-hoc/the-khoa.webp', mo: '30 video, mỗi bài xong một việc văn phòng: báo giá, công văn, đối chiếu công nợ, tính giá bán.', gia: GIA_SOM, thuong: GIA_THUONG, nut: 'Xem khóa và 2 bài miễn phí' },
  { ma: 2, ten: 'Làm video AI', ngan: 'Làm video', trang: '/khoa-video/', tenDai: 'Làm video AI với Claude', anh: '/khoa-video/the-khoa.webp', mo: '24 bài tự làm video bán hàng, không cần máy quay, không cần diễn viên.', gia: V.GIA_SOM, thuong: V.GIA_THUONG, nut: 'Xem video mẫu và 2 bài miễn phí' },
  { ma: 3, ten: 'AI cho kế toán', ngan: 'Kế toán', trang: '/khoa-ke-toan/', sapMo: true, tenDai: 'AI cho kế toán', anh: '/khoa-ke-toan/the-khoa.webp', mo: '10 bài tự soát bảng kê thuế và báo cáo tài chính trước khi gửi sếp.', gia: T.GIA_SOM, thuong: T.GIA_THUONG, nut: 'Xem 10 bài và học thử' },
]
