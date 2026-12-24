const XEM_THU = import.meta.env.VITE_XEM_THU === '1'
// Bản xem thử không có máy chủ: dùng dữ liệu giả lập để bấm thử toàn bộ luồng
const gia = XEM_THU ? import('./gia-lap.js') : null

export async function goi(duong, than) {
  if (gia) return (await gia).goi(duong, than)
  let r
  try {
    r = await fetch('/api/' + duong, than === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(than) })
  } catch { throw Object.assign(new Error('Mất kết nối mạng. Kiểm tra mạng rồi thử lại.'), { ma: 0 }) }
  const d = await r.json().catch(() => ({}))
  if (!(r.headers.get('content-type') || '').includes('json')) throw Object.assign(new Error('Phần này chưa mở. Anh chị quay lại sau nhé.'), { ma: 503 })
  if (!r.ok) throw Object.assign(new Error(d.loi || 'Hệ thống đang lỗi. Anh chị thử lại sau ít phút.'), { ma: r.status })
  return d
}
export const laXemThu = XEM_THU
export const TRANG = XEM_THU ? { ban: './index.html', hoc: './hoc.html' } : { ban: '/khoa-hoc/', hoc: '/hoc/' }
export const tien = (n) => Number(n).toLocaleString('vi-VN') + 'đ'
