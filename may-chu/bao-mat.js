import { createHash, createHmac, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { hoi, mot } from './csdl.js'

const bamMk = promisify(scrypt)
export const bam = (s) => createHash('sha256').update(s).digest('hex')
export const ngauNhien = () => randomBytes(32).toString('base64url')
// Mã giảm giá: bỏ các chữ và số dễ nhìn nhầm (0 O 1 I L)
export const maGiamMoi = () => 'HOC' + Array.from({ length: 6 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[randomInt(0, 31)]).join('')
export const maDon = () => 'TL' + String(randomInt(0, 1_000_000)).padStart(6, '0')

export function bangNhau(a, b) {
  const x = Buffer.from(bam(String(a))), y = Buffer.from(bam(String(b)))
  return timingSafeEqual(x, y)
}
export async function taoMatKhau(mk) {
  const muoi = randomBytes(16)
  return `${muoi.toString('hex')}:${(await bamMk(mk, muoi, 64)).toString('hex')}`
}
export async function dungMatKhau(mk, luu) {
  const [muoi, kq] = luu.split(':')
  return timingSafeEqual(await bamMk(mk, Buffer.from(muoi, 'hex'), 64), Buffer.from(kq, 'hex'))
}

// Giới hạn số lần thử trong 15 phút. Trả về true nếu còn được thử.
export async function conDuocThu(khoa, toiDa) {
  await hoi("delete from dem_thu where luc < now() - interval '1 day'")
  const { n } = await mot("select count(*)::int n from dem_thu where khoa=$1 and luc > now() - interval '15 minutes'", [khoa])
  if (n >= toiDa) return false
  await hoi('insert into dem_thu (khoa) values ($1)', [khoa])
  return true
}

// ---- Phiên đăng nhập người học: tối đa 2 thiết bị, vào máy thứ ba thì máy vào sớm nhất bị đăng xuất
const NGAY = 60
export async function moPhien(nguoiId) {
  const ma = ngauNhien()
  await hoi(`insert into phien (ma_bam, nguoi_id, het_han) values ($1,$2, now() + interval '${NGAY} days')`, [bam(ma), nguoiId])
  await hoi('delete from phien where nguoi_id=$1 and ma_bam not in (select ma_bam from phien where nguoi_id=$1 order by tao_luc desc limit 2)', [nguoiId])
  await hoi("insert into lan_vao (nguoi_id, loai) values ($1,'vao')", [nguoiId])
  await hoi("delete from lan_vao where luc < now() - interval '30 days'")
  return cookie('tl_phien', ma, NGAY * 86400)
}
export const cookie = (ten, gt, giay) => `${ten}=${gt}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${giay}${process.env.VERCEL ? '; Secure' : ''}`
export function docCookie(req, ten) {
  const m = (req.headers.get('cookie') || '').split(/;\s*/).find((x) => x.startsWith(ten + '='))
  return m ? m.slice(ten.length + 1) : ''
}
// ---- Quyền xem video: một thiết bị một lúc. Máy đang xem báo về mỗi 30 giây, im quá 90 giây thì máy khác xem được ngay.
export async function giuQuyenXem(req, nguoiId, gianh = false) {
  const phien = bam(docCookie(req, 'tl_phien'))
  const kq = await mot(`with cu as (select id, xem_phien from nguoi_hoc where id=$1 for update)
    update nguoi_hoc n set xem_phien=$2, xem_luc=now() from cu where n.id=cu.id and ($3::boolean or n.xem_phien is null or n.xem_phien=$2
      or n.xem_luc < now() - interval '90 seconds' or not exists (select 1 from phien p where p.ma_bam=n.xem_phien))
    returning (cu.xem_phien is distinct from $2) doi`, [nguoiId, phien, gianh])
  if (kq?.doi && gianh) await hoi("insert into lan_vao (nguoi_id, loai) values ($1,'chuyen')", [nguoiId])
  return !!kq
}
export async function nguoiDangNhap(req) {
  const ma = docCookie(req, 'tl_phien')
  if (!ma) return null
  return (await mot('select n.* from phien p join nguoi_hoc n on n.id=p.nguoi_id where p.ma_bam=$1 and p.het_han > now()', [bam(ma)])) || null
}

// ---- Tài khoản quản lý: email QUAN_LY_EMAIL + mật khẩu QUAN_LY_MAT_KHAU (đặt trên Vercel)
export const emailQuanLy = () => (process.env.QUAN_LY_EMAIL || '').trim().toLowerCase()
export const coQuanLy = () => !!emailQuanLy() && (process.env.QUAN_LY_MAT_KHAU || '').length >= 12
// Phiên quản lý ký bằng mật khẩu này, đổi mật khẩu là mất hiệu lực
const ky = (han) => createHmac('sha256', process.env.QUAN_LY_MAT_KHAU).update('quan-ly.' + han).digest('hex')
export function moQuanLy() {
  const han = Date.now() + 12 * 3600_000
  return cookie('tl_ql', `${han}.${ky(han)}`, 12 * 3600)
}
export function laQuanLy(req) {
  if (!coQuanLy()) return false
  const [han, chu] = docCookie(req, 'tl_ql').split('.')
  return !!chu && Number(han) > Date.now() && bangNhau(chu, ky(han))
}

// ---- Webhook SePay: ưu tiên chữ ký HMAC, hoặc API Key
export function dungSePay(req, than) {
  const bi = process.env.SEPAY_WEBHOOK_SECRET, khoa = process.env.SEPAY_API_KEY
  if (bi) {
    const luc = req.headers.get('x-sepay-timestamp') || '', chu = req.headers.get('x-sepay-signature') || ''
    if (!(Math.abs(Date.now() / 1000 - Number(luc)) <= 300)) return false
    return bangNhau(chu, 'sha256=' + createHmac('sha256', bi).update(`${luc}.${than}`).digest('hex'))
  }
  if (khoa) return bangNhau(req.headers.get('authorization') || '', 'Apikey ' + khoa)
  return false
}

// ---- Địa chỉ video Bunny Stream có hạn dùng
export function diaChiVideo(videoId) {
  const { BUNNY_LIBRARY_ID: tv, BUNNY_TOKEN_KEY: khoa } = process.env
  if (!videoId || !tv || !khoa) return null
  const han = Math.floor(Date.now() / 1000) + 2 * 3600
  return `https://player.mediadelivery.net/embed/${tv}/${videoId}?token=${bam(khoa + videoId + han)}&expires=${han}&autoplay=false&preload=true`
}
