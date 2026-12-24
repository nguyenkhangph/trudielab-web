import { hoi, mot, giaoTac } from '../may-chu/csdl.js'
import {
  bam, bangNhau, conDuocThu, cookie, coQuanLy, diaChiVideo, docCookie, dungMatKhau, dungSePay, emailQuanLy, laQuanLy, maDon,
  moPhien, moQuanLy, ngauNhien, nguoiDangNhap, taoMatKhau,
} from '../may-chu/bao-mat.js'
import { coThu, guiBao, guiThu } from '../may-chu/thu.js'
import { baoCao, chiTiet, homQua } from '../may-chu/bao-cao.js'

const GIA_SOM = Number(process.env.GIA_SOM || 690000)
const GIA_THUONG = Number(process.env.GIA_THUONG || 1290000)
const SO_SUAT = Number(process.env.SO_SUAT || 100)
const moBan = () => new Date(process.env.MO_BAN || '2026-12-24T00:00:00+07:00')

// Điều kiện hoàn tiền: trong 7 ngày, mở không quá 5 bài, chưa tải file nào (d là đơn hàng)
const CON_HOAN = `(d.tra_luc > now() - interval '7 days'
  and (select count(*) from tien_do x where x.nguoi_id=d.nguoi_id) <= 5
  and not exists (select 1 from luot_tai y where y.nguoi_id=d.nguoi_id))`

const tra = (dl, ma = 200, dau = {}) => new Response(JSON.stringify(dl), { status: ma, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...dau } })
class Loi extends Error { constructor(ma, chu) { super(chu); this.ma = ma } }
const tien = (n) => Number(n).toLocaleString('vi-VN') + 'đ'
const chu = (x, toiDa = 200) => String(x ?? '').trim().slice(0, toiDa)
const ip = (req) => (req.headers.get('x-forwarded-for') || 'khong-ro').split(',')[0].trim()

async function canNguoi(req) {
  const n = await nguoiDangNhap(req)
  if (!n) throw new Loi(401, 'Anh chị cần đăng nhập.')
  return n
}
async function canDaMua(req) {
  const n = await canNguoi(req)
  if (n.khoa || !n.mo_khoa_luc) throw new Loi(403, 'Tài khoản này chưa mở khóa học.')
  await hoi("update nguoi_hoc set hoat_dong_luc=now() where id=$1 and (hoat_dong_luc is null or hoat_dong_luc < now() - interval '5 minutes')", [n.id])
  return n
}
const canQuanLy = (req) => { if (!laQuanLy(req)) throw new Loi(401, 'Cần đăng nhập quản lý.') }

async function giaHienTai() {
  const { n } = await mot("select count(*)::int n from don_hang where trang_thai='da_tra'")
  return n < SO_SUAT ? GIA_SOM : GIA_THUONG
}
// Email thử thanh toán (biến EMAIL_THU): được mua trước ngày mở bán với giá 2.000đ. Bỏ biến là tắt.
const laThu = (n) => !!process.env.EMAIL_THU && n.email === process.env.EMAIL_THU.trim().toLowerCase()
async function layDon(nguoiId, giaThu) {
  // Đơn chưa trả giữ giá 24 giờ, sau đó cập nhật theo giá hiện tại (mã đơn không đổi)
  const gia = giaThu || await giaHienTai()
  const cu = await mot("select *, tao_luc < now() - interval '24 hours' as cu from don_hang where nguoi_id=$1 and trang_thai='cho' order by id desc limit 1", [nguoiId])
  if (cu) {
    if (!cu.cu || Number(cu.so_tien) === gia) return cu
    return mot('update don_hang set so_tien=$2, tao_luc=now() where id=$1 returning *', [cu.id, gia])
  }
  for (let i = 0; i < 8; i++) {
    const d = await mot('insert into don_hang (ma, nguoi_id, so_tien) values ($1,$2,$3) on conflict (ma) do nothing returning *', [maDon(), nguoiId, gia])
    if (d) return d
  }
  throw new Loi(500, 'Chưa tạo được mã đơn, anh chị thử lại.')
}

const coThanhToan = () => !!(process.env.SO_TAI_KHOAN && process.env.NGAN_HANG && (process.env.SEPAY_WEBHOOK_SECRET || process.env.SEPAY_API_KEY))

// Quản lý đăng nhập bằng cùng một ô với người học, và được xem cả khóa
async function vaoQuanLy(mk) {
  if (!coQuanLy()) throw new Loi(503, 'Chưa đặt mật khẩu quản lý trên Vercel (QUAN_LY_MAT_KHAU, ít nhất 12 ký tự).')
  if (!bangNhau(mk, process.env.QUAN_LY_MAT_KHAU)) throw new Loi(401, 'Email hoặc mật khẩu chưa đúng.')
  const n = await mot(`insert into nguoi_hoc (ten,email,zalo,viec,mat_khau,mo_khoa_luc) values ('Quản lý',$1,'','Quản lý','-:-',now())
    on conflict (email) do update set mo_khoa_luc=coalesce(nguoi_hoc.mo_khoa_luc, now()), khoa=false returning id`, [emailQuanLy()])
  const d = new Headers({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  d.append('Set-Cookie', await moPhien(n.id)); d.append('Set-Cookie', moQuanLy())
  return new Response('{"ok":true,"quanLy":true}', { headers: d })
}

const anhQR = (d) => 'https://vietqr.app/img?' + new URLSearchParams({ acc: process.env.SO_TAI_KHOAN, bank: process.env.NGAN_HANG, amount: d.so_tien, des: d.ma, template: 'qronly' })

// Thư xác nhận đã mở khóa học. Thư lỗi không được làm hỏng việc mở khóa, nên chỉ ghi lại và trả về false.
async function baoDaMo(nguoiId) {
  if (!coThu()) return false
  try {
    const n = await mot('select id, ten, email from nguoi_hoc where id=$1 and mo_khoa_luc is not null and not khoa', [nguoiId])
    if (!n) return false
    await guiThu(n, await mot("select ma, so_tien, tra_luc from don_hang where nguoi_id=$1 and trang_thai='da_tra' order by id desc limit 1", [nguoiId]))
    await hoi('update nguoi_hoc set thu_luc=now() where id=$1', [nguoiId])
    return true
  } catch (e) { console.error('gui-thu', e.code || '', e.message); return false }
}

const DUONG = {
  // Trang bán hỏi trước: phần tài khoản đã chạy chưa
  'GET san-sang': async () => {
    const kq = { dangKy: !!process.env.DATABASE_URL, thanhToan: coThanhToan() }
    // Giá và số suất thật để trang bán hiện đúng; lỗi thì trang dùng giá ghi sẵn
    if (kq.dangKy) try {
      const { n } = await mot("select count(*)::int n from don_hang where trang_thai='da_tra'")
      Object.assign(kq, { gia: n < SO_SUAT ? GIA_SOM : GIA_THUONG, suatCon: Math.max(0, SO_SUAT - n) })
    } catch (e) { console.error('san-sang', e.message) }
    return tra(kq)
  },
  // Mở /api/kiem-tra để biết các phần đã nối đúng chưa. Chỉ trả đúng sai và số lượng, không trả khóa.
  'GET kiem-tra': async (req) => {
    if (!await conDuocThu('kt:' + ip(req), 20)) throw new Loi(429, 'Thử quá nhiều lần. Đợi 15 phút rồi thử lại.')
    const { BUNNY_LIBRARY_ID: tv, BUNNY_API_KEY: khoa } = process.env
    const b = await mot('select count(*)::int as bai, count(video_id)::int as video from bai_hoc')
    const t = await mot('select count(*)::int as tep from tep')
    const kq = { bai: b.bai, tep: t.tep, daGanVideo: b.video, quanLy: coQuanLy(), khoaApiBunny: false, videoTrenBunny: 0, videoSanSang: 0, khoaTokenBunny: false }
    if (tv && khoa) {
      const r = await fetch(`https://video.bunnycdn.com/library/${encodeURIComponent(tv)}/videos?itemsPerPage=100`, { headers: { AccessKey: khoa, accept: 'application/json' } })
      kq.khoaApiBunny = r.ok
      const ds = r.ok ? (await r.json()).items || [] : []
      kq.videoTrenBunny = ds.length
      kq.videoSanSang = ds.filter((v) => v.status === 4).length
      const dc = ds[0] && diaChiVideo(ds[0].guid)
      if (dc) {
        const h = { headers: { Referer: 'https://www.trudielab.com/' } }
        const dung = (await fetch(dc, h)).status, sai = (await fetch(dc.replace(/token=./, 'token=x'), h)).status
        kq.khoaTokenBunny = dung === 200 && sai !== 200
        kq.maTraVe = [dung, sai]
      }
    }
    return tra(kq)
  },
  'POST dang-ky': async (req, b) => {
    const ten = chu(b.ten, 100), email = chu(b.email, 200).toLowerCase(), zalo = chu(b.zalo, 20), mk = String(b.matKhau ?? '')
    if (!ten) throw new Loi(400, 'Anh chị điền họ tên.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Loi(400, 'Email chưa đúng.')
    if (!/^[0-9 +.]{9,15}$/.test(zalo)) throw new Loi(400, 'Số Zalo chưa đúng.')
    if (mk.length < 8 || mk.length > 200) throw new Loi(400, 'Mật khẩu cần ít nhất 8 ký tự.')
    if (email === emailQuanLy()) throw new Loi(409, 'Email này đã có tài khoản. Anh chị đăng nhập nhé.')
    if (!await conDuocThu('dk:' + ip(req), 20)) throw new Loi(429, 'Thử quá nhiều lần. Đợi 15 phút rồi thử lại.')
    const n = await mot('insert into nguoi_hoc (ten,email,zalo,viec,mat_khau) values ($1,$2,$3,$4,$5) on conflict (email) do nothing returning id', [ten, email, zalo, chu(b.viec, 60), await taoMatKhau(mk)])
    if (!n) throw new Loi(409, 'Email này đã có tài khoản. Anh chị đăng nhập nhé.')
    return tra({ ok: true }, 200, { 'Set-Cookie': await moPhien(n.id) })
  },
  'POST dang-nhap': async (req, b) => {
    const email = chu(b.email).toLowerCase()
    if (!await conDuocThu('dn:' + email, 10) || !await conDuocThu('dn:' + ip(req), 40)) throw new Loi(429, 'Thử quá nhiều lần. Đợi 15 phút rồi thử lại.')
    if (email && email === emailQuanLy()) { const v = await vaoQuanLy(String(b.matKhau ?? '')); await hoi('delete from dem_thu where khoa=$1', ['dn:' + email]); return v }
    const n = await mot('select id, mat_khau from nguoi_hoc where email=$1', [email])
    if (!n || !await dungMatKhau(String(b.matKhau ?? ''), n.mat_khau)) throw new Loi(401, 'Email hoặc mật khẩu chưa đúng.')
    await hoi('delete from dem_thu where khoa=$1', ['dn:' + email])
    return tra({ ok: true }, 200, { 'Set-Cookie': await moPhien(n.id) })
  },
  'POST dang-xuat': async (req) => {
    await hoi('delete from phien where ma_bam=$1', [bam(docCookie(req, 'tl_phien'))])
    const d = new Headers({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
    d.append('Set-Cookie', cookie('tl_phien', '', 0)); d.append('Set-Cookie', cookie('tl_ql', '', 0))
    return new Response('{"ok":true}', { headers: d })
  },
  'POST dat-lai-mat-khau': async (req, b) => {
    const mk = String(b.matKhau ?? '')
    if (mk.length < 8 || mk.length > 200) throw new Loi(400, 'Mật khẩu cần ít nhất 8 ký tự.')
    if (!await conDuocThu('dl:' + ip(req), 20)) throw new Loi(429, 'Thử quá nhiều lần. Đợi 15 phút rồi thử lại.')
    const n = await mot('update nguoi_hoc set mat_khau=$2, ma_dat_lai=null, dat_lai_het_han=null where ma_dat_lai=$1 and dat_lai_het_han > now() returning id', [bam(chu(b.ma)), await taoMatKhau(mk)])
    if (!n) throw new Loi(400, 'Đường dẫn đã hết hạn. Nhắn TrudieLab để nhận đường dẫn mới.')
    await hoi('delete from phien where nguoi_id=$1', [n.id])
    return tra({ ok: true }, 200, { 'Set-Cookie': await moPhien(n.id) })
  },
  'GET toi': async (req) => {
    const n = await nguoiDangNhap(req)
    if (!n) return tra({ nguoi: null })
    const td = await hoi('select ma, xong from tien_do where nguoi_id=$1', [n.id])
    const h = await mot(`select ${CON_HOAN} con from don_hang d where d.nguoi_id=$1 and d.trang_thai='da_tra' order by d.id desc limit 1`, [n.id])
    return tra({ nguoi: { ten: n.ten, email: n.email }, quanLy: laQuanLy(req), daMua: !!n.mo_khoa_luc && !n.khoa, biKhoa: n.khoa, conHoanTien: !!h?.con, tienDo: Object.fromEntries(td.map((x) => [x.ma, x.xong])) })
  },
  'POST don-hang': async (req) => {
    const n = await canNguoi(req)
    if (n.khoa) throw new Loi(403, 'Tài khoản này đang bị khóa. Nhắn TrudieLab để được hỗ trợ.')
    if (n.mo_khoa_luc) return tra({ daTra: true })
    if (Date.now() < moBan() && !laThu(n)) return tra({ chuaMoBan: true, moBan: moBan() })
    const { SO_TAI_KHOAN: tk, NGAN_HANG: nh, CHU_TAI_KHOAN: chuTk } = process.env
    if (!tk || !nh) throw new Loi(503, 'Phần thanh toán chưa sẵn sàng. Nhắn TrudieLab để được hỗ trợ.')
    const d = await layDon(n.id, laThu(n) ? 2000 : 0)
    return tra({
      ma: d.ma, soTien: Number(d.so_tien), nganHang: nh, soTaiKhoan: tk, chuTaiKhoan: chuTk || '',
      qr: anhQR(d),
    })
  },
  // Cùng ảnh mã QR nhưng đi qua máy chủ này, để điện thoại lưu được ảnh
  'GET qr': async (req) => {
    const n = await canNguoi(req)
    const d = await mot("select * from don_hang where nguoi_id=$1 and trang_thai='cho' order by id desc limit 1", [n.id])
    if (!d) throw new Loi(404, 'Không có đơn đang chờ.')
    const r = await fetch(anhQR(d))
    if (!r.ok) throw new Loi(502, 'Chưa lấy được ảnh mã QR.')
    return new Response(await r.arrayBuffer(), { headers: { 'Content-Type': r.headers.get('content-type') || 'image/png', 'Content-Disposition': `attachment; filename="TrudieLab-${d.ma}.png"`, 'Cache-Control': 'no-store' } })
  },
  'GET bai': async (req, _, u) => {
    const n = await canDaMua(req), ma = chu(u.searchParams.get('ma'), 4)
    const b = await mot('select noi_dung, video_id from bai_hoc where ma=$1', [ma])
    if (!b) throw new Loi(404, 'Không có bài này.')
    await hoi('insert into tien_do (nguoi_id, ma) values ($1,$2) on conflict do nothing', [n.id, ma])
    return tra({ ...b.noi_dung, video: diaChiVideo(b.video_id) })
  },
  'POST xong': async (req, b) => {
    const n = await canDaMua(req)
    if (!await mot('select 1 from bai_hoc where ma=$1', [chu(b.ma, 4)])) throw new Loi(404, 'Không có bài này.')
    await hoi('insert into tien_do (nguoi_id, ma, xong, xong_luc) values ($1,$2,$3,case when $3 then now() end) on conflict (nguoi_id, ma) do update set xong=excluded.xong, xong_luc=excluded.xong_luc', [n.id, chu(b.ma, 4), !!b.xong])
    return tra({ ok: true })
  },
  'GET tai': async (req, _, u) => {
    const n = await canDaMua(req), ma = chu(u.searchParams.get('ma'), 8)
    const t = await mot('select ten, du_lieu from tep where ma=$1', [ma])
    if (!t) throw new Loi(404, 'Không có file này.')
    await hoi('insert into luot_tai (nguoi_id, ma) values ($1,$2)', [n.id, ma])
    return new Response(t.du_lieu, { headers: { 'Content-Type': 'application/zip', 'Content-Disposition': `attachment; filename="${t.ten}"`, 'Cache-Control': 'private, no-store' } })
  },

  // ---- Quản lý
  'GET quan-ly': async (req) => {
    canQuanLy(req)
    const nguoi = await hoi(`select n.id, n.ten, n.email, n.zalo, n.viec, n.tao_luc, n.mo_khoa_luc, n.khoa, n.thu_luc, n.hoat_dong_luc,
      (select count(*)::int from tien_do t where t.nguoi_id=n.id and t.xong) so_bai_xong,
      (select count(*)::int from tien_do t where t.nguoi_id=n.id) so_bai_xem,
      (select count(*)::int from luot_tai l where l.nguoi_id=n.id) luot_tai,
      (d.trang_thai='da_tra' and ${CON_HOAN}) con_hoan,
      d.ma ma_don, d.so_tien::int so_tien, d.trang_thai, d.tra_luc
      from nguoi_hoc n left join lateral (select * from don_hang where nguoi_id=n.id order by (trang_thai='da_tra') desc, id desc limit 1) d on true
      where n.email <> $1 order by n.id desc limit 1000`, [emailQuanLy()])
    const canXem = await hoi("select g.sepay_id::text id, g.so_tien::int so_tien, g.noi_dung, g.ket_qua, g.tao_luc, d.ma ma_don from giao_dich g left join don_hang d on d.id=g.don_id where g.ket_qua <> 'khop' order by g.tao_luc desc limit 100")
    const tong = await mot("select count(*)::int don, coalesce(sum(so_tien),0)::bigint::text tien from don_hang where trang_thai='da_tra'")
    const kho = await mot('select (select count(*)::int from bai_hoc) bai, (select count(*)::int from tep) tep, (select count(video_id)::int from bai_hoc) video')
    const e = process.env
    return tra({ kho, cai: { nganHang: !!(e.SO_TAI_KHOAN && e.NGAN_HANG), sepay: !!(e.SEPAY_WEBHOOK_SECRET || e.SEPAY_API_KEY), bunny: !!(e.BUNNY_LIBRARY_ID && e.BUNNY_TOKEN_KEY), bunnyApi: !!e.BUNNY_API_KEY, thu: coThu(), moBan: moBan() }, nguoi, canXem, soDon: tong.don, doanhThu: Number(tong.tien), gia: await giaHienTai(), suatCon: Math.max(0, SO_SUAT - tong.don) })
  },
  'GET quan-ly/bao-cao': async (req) => { canQuanLy(req); return tra(await baoCao()) },
  'GET quan-ly/nguoi': async (req, _, u) => { canQuanLy(req); return tra(await chiTiet(Number(u.searchParams.get('id')) || 0)) },
  // Vercel gọi mỗi sáng (vercel.json). Ai gọi cũng được vì mỗi ngày chỉ gửi một lần, chỉ tới email của người bán.
  'GET bao-cao-ngay': async () => {
    const gio = new Date(Date.now() + 7 * 3600e3).getUTCHours()
    if (!coThu() || gio < 7) return tra({ ok: true })
    const [r] = await hoi("insert into bao_cao_ngay (ngay) values ((now() at time zone 'Asia/Ho_Chi_Minh')::date) on conflict do nothing returning ngay::text ngay")
    if (!r) return tra({ ok: true })
    try {
      const h = await homQua()
      if (h.dang_ky || h.don || h.hoc || h.xong) {
        const b = await baoCao()
        await guiBao(`Báo cáo ngày ${h.ngay}: ${h.don} đơn, ${tien(h.tien)}`, [['Đăng ký mới', h.dang_ky], ['Đơn đã trả', h.don], ['Doanh thu', tien(h.tien)], ['Người mở hoặc học xong bài', h.hoc], ['Bài học xong', h.xong],
          ['Đăng ký chưa trả tiền', b.choTra.length], ['Đã mua chưa mở bài nào', b.chuaHoc.length], ['Ngừng học trên 7 ngày', b.ngung.length], ['Tổng doanh thu tới nay', tien(b.ky.doanhThu[3])]])
      }
    } catch (e) { console.error('bao-cao-ngay', e.code || '', e.message); await hoi('delete from bao_cao_ngay where ngay=$1', [r.ngay]); return tra({ ok: false }, 502) }
    return tra({ ok: true })
  },
  'POST quan-ly/nap-bai': async (req, b) => {
    canQuanLy(req)
    if (!Array.isArray(b.bai) || b.bai.length > 60 || !b.bai.every((x) => /^[NSVMO][1-9]$/.test(x?.ma) && Array.isArray(x.lenh))) throw new Loi(400, 'File noi_dung.json chưa đúng.')
    await giaoTac(async (q) => { for (const x of b.bai) await q('insert into bai_hoc (ma, noi_dung) values ($1,$2) on conflict (ma) do update set noi_dung=excluded.noi_dung', [x.ma, x]) })
    return tra({ so: b.bai.length })
  },
  'POST quan-ly/nap-tep': async (req, b) => {
    canQuanLy(req)
    const ten = chu(b.ten, 80), ma = /^Bo_mau_\w*?([NSVMO][1-9]|TatCa)\.zip$/.exec(ten)?.[1], dl = Buffer.from(String(b.b64 || ''), 'base64')
    if (!ma || dl.subarray(0, 2).toString() !== 'PK') throw new Loi(400, `File ${ten} không thuộc bộ mẫu.`)
    await hoi('insert into tep (ma, ten, du_lieu) values ($1,$2,$3) on conflict (ma) do update set ten=excluded.ten, du_lieu=excluded.du_lieu', [ma, ten, dl])
    return tra({ ok: true })
  },
  // Video tải lên Bunny bằng tay với tên N1.mp4, S1.mp4...; ở đây lấy mã và gắn vào từng bài
  'POST quan-ly/noi-video': async (req) => {
    canQuanLy(req)
    const { BUNNY_LIBRARY_ID: tv, BUNNY_API_KEY: khoa } = process.env
    if (!tv || !khoa) throw new Loi(400, 'Cần đặt BUNNY_LIBRARY_ID và BUNNY_API_KEY trên Vercel trước.')
    const r = await fetch(`https://video.bunnycdn.com/library/${encodeURIComponent(tv)}/videos?itemsPerPage=100&orderBy=date`, { headers: { AccessKey: khoa, accept: 'application/json' } })
    if (!r.ok) throw new Loi(502, `Bunny từ chối (mã ${r.status}). Kiểm tra lại Library ID và API key.`)
    const thay = new Map()
    for (const v of (await r.json()).items || []) { const m = /^([NSVMO][1-6])(?![0-9])/i.exec(v.title || ''); if (m && !thay.has(m[1].toUpperCase())) thay.set(m[1].toUpperCase(), v.guid) }
    for (const [ma, id] of thay) await hoi('update bai_hoc set video_id=$2 where ma=$1', [ma, id])
    return tra({ so: thay.size })
  },
  'POST quan-ly/mo-khoa': async (req, b) => {
    canQuanLy(req)
    const truoc = await mot('select mo_khoa_luc from nguoi_hoc where id=$1', [b.id])
    await giaoTac(async (q) => {
      await q('update nguoi_hoc set mo_khoa_luc=coalesce(mo_khoa_luc, now()), khoa=false where id=$1', [b.id])
      if (b.daNhanTien) {
        let [d] = await q("select id from don_hang where nguoi_id=$1 and trang_thai='cho' order by id desc limit 1", [b.id])
        if (d) await q("update don_hang set trang_thai='da_tra', tra_luc=now() where id=$1", [d.id])
      }
    })
    return tra({ ok: true, thu: !truoc?.mo_khoa_luc && await baoDaMo(b.id) })
  },
  // Gửi lại thư xác nhận cho một người, hoặc (không có id) gửi thử cho chính người quản lý
  'POST quan-ly/gui-thu': async (req, b) => {
    canQuanLy(req)
    if (!coThu()) throw new Loi(400, 'Cần đặt GMAIL_MAT_KHAU trên Vercel trước.')
    if (b.id) { if (!await baoDaMo(b.id)) throw new Loi(502, 'Chưa gửi được thư. Kiểm tra lại email của người học hoặc mật khẩu ứng dụng Gmail.'); return tra({ ok: true }) }
    try { await guiThu({ ten: 'Khang (thư gửi thử)', email: emailQuanLy() }, { ma: 'TL000000', so_tien: GIA_SOM }) }
    catch (e) { console.error('gui-thu', e.code || '', e.message); throw new Loi(502, e.code === 'EAUTH' ? 'Gmail không nhận mật khẩu ứng dụng. Tạo mã mới rồi đặt lại GMAIL_MAT_KHAU.' : 'Chưa gửi được thư thử. Thử lại sau ít phút.') }
    return tra({ ok: true, toi: emailQuanLy() })
  },
  'POST quan-ly/khoa': async (req, b) => {
    canQuanLy(req)
    await giaoTac(async (q) => {
      await q('update nguoi_hoc set khoa=true where id=$1', [b.id])
      if (b.daHoanTien) await q("update don_hang set trang_thai='da_hoan', hoan_luc=now() where nguoi_id=$1 and trang_thai='da_tra'", [b.id])
    })
    return tra({ ok: true })
  },
  'POST quan-ly/dat-lai': async (req, b) => {
    canQuanLy(req)
    const ma = ngauNhien()
    const n = await mot("update nguoi_hoc set ma_dat_lai=$2, dat_lai_het_han=now() + interval '24 hours' where id=$1 returning id", [b.id, bam(ma)])
    if (!n) throw new Loi(404, 'Không có người này.')
    return tra({ ma })
  },
}

// Báo cho người bán khi có người mua, chuyển thiếu, hoặc chuyển hai lần
async function baoTienVao({ kq, don }, soTien) {
  if (!coThu()) return
  const n = await mot('select ten, email, zalo, viec from nguoi_hoc where id=$1', [don.nguoi_id])
  const dau = { khop: 'Có người mua khóa học', thieu_tien: 'Có người chuyển thiếu tiền, cần xem', da_tra_roi: 'Có người chuyển hai lần, cần xem' }[kq]
  await guiBao(`${dau}: ${n.ten}, ${tien(soTien)}`, [['Họ tên', n.ten], ['Zalo', n.zalo], ['Email', n.email], ['Công việc', n.viec || 'không ghi'], ['Mã đơn', don.ma], ['Giá đơn', tien(don.so_tien)], ['Đã chuyển', tien(soTien)]])
}

// Ngân hàng báo có tiền vào (SePay gọi). Mỗi giao dịch chỉ xử lý một lần.
async function sepay(req) {
  const than = await req.text()
  if (!dungSePay(req, than)) return tra({ success: false }, 401)
  let d
  try { d = JSON.parse(than) } catch { return tra({ success: false }, 400) }
  const id = Number(d.id), tien_ = Number(d.transferAmount)
  if (d.transferType !== 'in') return tra({ success: true })
  if (!Number.isSafeInteger(id) || !Number.isSafeInteger(tien_) || tien_ <= 0) return tra({ success: false }, 400)
  const ma = /TL\s?(\d{6})(?!\d)/i.exec(`${d.code || ''} ${d.content || ''}`)
  let bao = null
  const moCho = await giaoTac(async (q) => {
    const [don] = ma ? await q('select * from don_hang where ma=$1 for update', ['TL' + ma[1]]) : []
    const kq = !don ? 'khong_khop' : don.trang_thai !== 'cho' ? 'da_tra_roi' : tien_ < Number(don.so_tien) ? 'thieu_tien' : 'khop'
    const moi = await q('insert into giao_dich (sepay_id, so_tien, noi_dung, don_id, ket_qua, goc) values ($1,$2,$3,$4,$5,$6) on conflict do nothing returning sepay_id', [id, tien_, chu(d.content, 500), don?.id ?? null, kq, d])
    if (moi.length && don) bao = { kq, don }
    if (!moi.length || kq !== 'khop') return
    await q("update don_hang set trang_thai='da_tra', tra_luc=now() where id=$1", [don.id])
    await q('update nguoi_hoc set mo_khoa_luc=now() where id=$1', [don.nguoi_id])
    return don.nguoi_id
  })
  if (moCho) await baoDaMo(moCho)
  if (bao) await baoTienVao(bao, tien_).catch((e) => console.error('bao-tien', e.code || '', e.message))
  return tra({ success: true })
}

async function xuLy(req) {
  const u = new URL(req.url), duong = u.pathname.replace(/^\/api\/?/, '').replace(/\/$/, '')
  try {
    if (duong === 'sepay' && req.method === 'POST') return await sepay(req)
    const viec = DUONG[`${req.method} ${duong}`]
    if (!viec) throw new Loi(404, 'Không có địa chỉ này.')
    let b = {}
    if (req.method === 'POST') {
      // Chặn trang khác gửi lệnh thay người dùng
      const goc = req.headers.get('origin')
      if (goc && new URL(goc).host !== (req.headers.get('x-forwarded-host') || req.headers.get('host'))) throw new Loi(403, 'Yêu cầu bị từ chối.')
      if (!(req.headers.get('content-type') || '').startsWith('application/json')) throw new Loi(415, 'Yêu cầu chưa đúng dạng.')
      b = await req.json().catch(() => { throw new Loi(400, 'Yêu cầu chưa đúng dạng.') }) || {}
    }
    return await viec(req, b, u)
  } catch (e) {
    if (e instanceof Loi) return tra({ loi: e.message }, e.ma)
    if (!process.env.DATABASE_URL) return tra({ loi: 'Chưa nối cơ sở dữ liệu trên Vercel, nên chưa đăng nhập được.' }, 503)
    console.error(duong, e)
    return tra({ loi: 'Hệ thống đang lỗi. Anh chị thử lại sau ít phút.' }, 500)
  }
}
export default { fetch: xuLy }
