/* eslint-disable react-refresh/only-export-components */
// Chỉ dùng lúc build: đổi từng trang thành HTML có sẵn chữ (xem cong-cu/dung-san.mjs)
import { renderToString } from 'react-dom/server'
import TrangChu from './trang-chu/TrangChu.jsx'
import KhoaHoc from './khoa-hoc/KhoaHoc.jsx'
import KhoaVideo from './khoa-video/KhoaVideo.jsx'
import KhoaKeToan from './khoa-ke-toan/KhoaKeToan.jsx'
import TrangSoTay from './so-tay/TrangSoTay.jsx'
import ChinhSach from './chinh-sach/ChinhSach.jsx'
import BaiViet, { DanhSach } from './bai-viet/BaiViet.jsx'
import B1 from './khoa-hoc/bai.json'
import B2 from './khoa-video/bai.json'
import B3 from './khoa-ke-toan/bai.json'

export { DS } from './bai-viet/ds.js'
export { BAI } from './bai-viet/bai.js'
export { CAC_KHOA } from './chung/cac-khoa.js'
export const BAI_HOC = { 1: B1, 2: B2, 3: B3 }
const TRANG = { '': TrangChu, 'khoa-hoc': KhoaHoc, 'khoa-video': KhoaVideo, 'khoa-ke-toan': KhoaKeToan, 'so-tay': TrangSoTay, 'chinh-sach': ChinhSach, 'bai-viet': DanhSach }
export const CAC_TRANG = Object.keys(TRANG)
export const ve = (trang) => { const T = TRANG[trang]; return renderToString(<T />) }
export const veBai = (duong) => renderToString(<BaiViet duong={duong} />)
