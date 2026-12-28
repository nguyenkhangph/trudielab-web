import nodemailer from 'nodemailer'

// Gửi qua Gmail bằng mật khẩu ứng dụng (GMAIL_MAT_KHAU). Chưa đặt thì web vẫn bán bình thường, chỉ không gửi thư.
const TU = () => (process.env.GMAIL_TU || 'trudielab.ai@gmail.com').trim()
const MK = () => (process.env.GMAIL_MAT_KHAU || '').replace(/\s/g, '')
export const coThu = () => !!MK()

const an = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const tien = (n) => Number(n).toLocaleString('vi-VN') + 'đ'
const luc = (d) => new Date(d).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'short', timeStyle: 'short' })
const WEB = 'https://www.trudielab.com', ZALO = 'https://zalo.me/0398568035'

const KHOA = {
  1: { ten: 'AI cho người đi làm', vao: '', nen: 'Nên bắt đầu từ bài Bắt đầu với Claude an toàn, khoảng 4 đến 5 phút, rồi chọn bài đúng việc mình đang làm.' },
  2: { ten: 'Làm video AI với Claude', vao: '?khoa=video', nen: 'Nên học 5 bài Nền tảng trước, khoảng 15 phút, rồi chọn dự án đúng việc mình đang làm.' },
  3: { ten: 'AI cho kế toán', vao: '?khoa=ke-toan', nen: 'Nên bắt đầu từ bài Chuẩn bị Claude, khoảng 2 phút, rồi học lần lượt vì các bài dùng chung một bộ số liệu.' },
}

// n: người học, d: đơn đã trả (không có khi được tặng)
export function noiDung(n, d, k = 1) {
  const dong = d ? [['Mã đơn', d.ma], ['Số tiền', tien(d.so_tien)], ['Thời gian', luc(d.tra_luc || Date.now())]] : []
  dong.push(['Email đăng nhập', n.email])
  const { ten, vao, nen } = KHOA[k], hoc = `${WEB}/hoc/${vao}`
  const mo = `${d ? 'TrudieLab đã nhận được học phí. ' : ''}Khóa học ${ten} của anh chị đã mở, vào học được ngay.`
  const quen = 'Đăng nhập bằng email ở trên và mật khẩu đã đặt lúc đăng ký. Quên mật khẩu thì nhắn Zalo 0398 568 035 để đặt lại.'
  const hoan = d ? 'Hoàn tiền trong 7 ngày kể từ lúc thanh toán, nếu mở không quá 5 bài và chưa tải file nào của bộ mẫu.' : ''
  const text = [`Chào anh chị ${n.ten},`, mo, dong.map(([a, b]) => `${a}: ${b}`).join('\n'), `Vào học: ${hoc}`, nen, quen, hoan && `${hoan} Xem điều kiện: ${WEB}/chinh-sach/`, 'Cần hỏi gì khi học, anh chị trả lời thư này hoặc nhắn Zalo 0398 568 035.', 'TrudieLab'].filter(Boolean).join('\n\n')
  const p = (x) => `<p style="margin:0 0 16px">${x}</p>`
  const html = `<!doctype html><html lang="vi"><body style="margin:0;background:#f5f7fc"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f7fc"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #dde3f0;border-radius:12px"><tr><td style="padding:28px 24px;font-family:Arial,Helvetica,sans-serif;font-size:17px;line-height:1.6;color:#1b2440">
<p style="margin:0 0 20px;font-family:Georgia,serif;font-size:24px;font-weight:bold;color:#0b1838">TrudieLab<span style="color:#c99a45">.</span></p>
${p(`Chào anh chị ${an(n.ten)},`)}${p(an(mo))}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;border-top:1px solid #dde3f0">${dong.map(([a, b]) => `<tr><td style="padding:10px 12px 10px 0;border-bottom:1px solid #dde3f0;color:#54607d;font-size:16px;white-space:nowrap">${a}</td><td align="right" style="padding:10px 0;border-bottom:1px solid #dde3f0;font-size:16px;font-weight:bold;word-break:break-word">${an(b)}</td></tr>`).join('')}</table>
<p style="margin:0 0 20px"><a href="${hoc}" style="display:inline-block;background:#0b1838;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 26px;border-radius:8px">Vào học</a></p>
${p(an(nen))}${p(an(quen))}${hoan ? p(`${an(hoan)} <a href="${WEB}/chinh-sach/#hoan-tien" style="color:#0b1838">Xem điều kiện</a>`) : ''}
<p style="margin:0">Cần hỏi gì khi học, anh chị trả lời thư này hoặc <a href="${ZALO}" style="color:#0b1838">nhắn Zalo 0398 568 035</a>.</p>
</td></tr></table></td></tr></table></body></html>`
  return { subject: d ? `Đã nhận học phí, khóa học của anh chị đã mở (${d.ma})` : 'Khóa học của anh chị đã mở', text, html }
}

const may = () => nodemailer.createTransport({
  host: process.env.GMAIL_MAY || 'smtp.gmail.com', port: Number(process.env.GMAIL_CONG || 465), secure: !process.env.GMAIL_CONG, auth: { user: TU(), pass: MK() },
  connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 12000,
})
export async function guiThu(n, d, k = 1) {
  await may().sendMail({ from: { name: 'TrudieLab', address: TU() }, to: { name: n.ten, address: n.email }, ...noiDung(n, d, k) })
}

// Thư báo cho người bán (không gửi cho học viên). Nhận ở QUAN_LY_EMAIL và các email trong BAO_CAO_EMAIL, cách nhau dấu phẩy.
export async function guiBao(tieuDe, dong) {
  const toi = [...new Set([process.env.QUAN_LY_EMAIL, ...(process.env.BAO_CAO_EMAIL || '').split(',')].map((x) => (x || '').trim().toLowerCase()).filter(Boolean))]
  if (!coThu() || !toi.length) return false
  const link = `${WEB}/quan-ly/`
  const html = `<!doctype html><html lang="vi"><body style="margin:0;padding:24px 16px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#1b2440"><p style="margin:0 0 14px;font-size:19px;font-weight:bold;color:#0b1838">${an(tieuDe)}</p><table cellpadding="0" cellspacing="0" style="margin:0 0 18px">${dong.map(([a, b]) => `<tr><td style="padding:6px 24px 6px 0;color:#54607d">${an(a)}</td><td style="padding:6px 0;font-weight:bold">${an(b)}</td></tr>`).join('')}</table><a href="${link}" style="color:#0b1838">Mở trang báo cáo</a></body></html>`
  await may().sendMail({ from: { name: 'TrudieLab', address: TU() }, to: toi, subject: tieuDe.replace(/[\r\n]/g, ' '), text: [tieuDe, dong.map(([a, b]) => `${a}: ${b}`).join('\n'), link].join('\n\n'), html })
  return true
}
