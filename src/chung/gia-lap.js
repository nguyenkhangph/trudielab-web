// CHỈ dùng cho bản xem thử (VITE_XEM_THU=1). Không vào bản chạy thật.
import BAI from '../khoa-hoc/bai.json'
const K = 'tl-xem-thu'
let nho = { nguoi: null, daMua: false, tienDo: {} }
const doc = () => { try { return JSON.parse(localStorage.getItem(K)) || nho } catch { return nho } }
const ghi = (x) => { nho = x; try { localStorage.setItem(K, JSON.stringify(x)) } catch { /* chỉ nhớ tạm */ } }
const MAU = {
  S1: [['Chỉnh bằng một câu', 'Rút gọn còn một nửa và thêm ưu đãi miễn phí vận chuyển nội thành.']],
}
export async function goi(duong, than) {
  const s = doc(), [d, q] = duong.split('?'), ma = new URLSearchParams(q).get('ma')
  if (d === 'dang-ky' || d === 'dang-nhap') { ghi({ ...s, nguoi: { ten: than.ten || 'Người xem thử', email: than.email } }); return { ok: true } }
  if (d === 'nhan-so-tay') return { link: './so-tay/So_tay_5_bai_TrudieLab.pdf' }
  if (d === 'dang-xuat') { ghi({ nguoi: null, daMua: false, tienDo: {} }); return { ok: true } }
  if (d === 'san-sang') return { dangKy: true, thanhToan: true, gia: 690000, suatCon: 100, khoa2: { gia: 490000, suatCon: 100, moBan: true }, khoa3: { gia: 590000, suatCon: 50, moBan: true } }
  if (d === 'toi') return { ...s, conHoanTien: s.daMua }
  if (d === 'don-hang') return s.daMua ? { daTra: true } : { ma: 'TL123456', soTien: 690000, nganHang: 'Ngân hàng mẫu', soTaiKhoan: '0000 0000 00', chuTaiKhoan: 'TEN CHU TAI KHOAN', qr: null }
  if (d === 'gia-lap-tra-tien') { ghi({ ...s, daMua: true }); return { ok: true } }
  if (d === 'xong') { ghi({ ...s, tienDo: { ...s.tienDo, [than.ma]: than.xong } }); return { ok: true } }
  if (d === 'bai') {
    const b = BAI.find((x) => x.ma === ma)
    return { ma, ten: b.ten, cb: b.cb, nc: b.nc, lenh: MAU[ma] || [['Câu lệnh của bài', 'Bản chạy thật hiện đủ câu lệnh của bài này để chép.']], loi: [['Lỗi hay gặp', 'Bản chạy thật hiện đủ các lỗi của bài']], baiTap: 'Bản chạy thật hiện bài tập của bài này.', chot: '', video: null, videoThu: ['N1', 'S1'].includes(ma) }
  }
  return { ok: true }
}
