import { hoi, mot } from './csdl.js'
import { emailQuanLy } from './bao-mat.js'

// Mọi mốc ngày tính theo giờ Việt Nam. Không tính tài khoản quản lý.
const NGAY = (c) => `(${c} at time zone 'Asia/Ho_Chi_Minh')::date`
const NAY = NGAY('now()')
const cot = (ngay, gt = 'count(*)') => ['= ' + NAY, `> ${NAY} - 7`, `> ${NAY} - 30`, 'is not null'].map((dk, i) => `coalesce(${gt} filter (where ${NGAY(ngay)} ${dk}),0)::bigint::text k${i}`).join(', ')
const so = (r) => [0, 1, 2, 3].map((i) => Number(r['k' + i]))
const HOC = `(select n.id, n.ten, n.email, n.zalo, n.mo_khoa_luc, count(t.ma)::int mo, (count(*) filter (where t.xong))::int xong, greatest(n.hoat_dong_luc, max(t.xem_luc)) gan_nhat
  from nguoi_hoc n left join tien_do t on t.nguoi_id=n.id and t.ma !~ '^[PK]' where n.mo_khoa_luc is not null and not n.khoa and n.email <> $1 group by n.id)`

export async function baoCao() {
  const ql = [emailQuanLy()]
  const [dk, tra, tien, hoan, ngay, pheu, bai, choTra, chuaHoc, ngung] = [
    await mot(`select ${cot('tao_luc')} from nguoi_hoc where email <> $1`, ql),
    await mot(`select ${cot('tra_luc')} from don_hang where trang_thai='da_tra'`),
    await mot(`select ${cot('tra_luc', 'sum(so_tien)')} from don_hang where trang_thai='da_tra'`),
    await mot(`select ${cot('coalesce(hoan_luc, tra_luc, tao_luc)')} from don_hang where trang_thai='da_hoan'`),
    await hoi(`select to_char(d,'YYYY-MM-DD') ngay, (select count(*)::int from nguoi_hoc where email <> $1 and ${NGAY('tao_luc')}=d::date) dang_ky,
      (select count(*)::int from don_hang where trang_thai='da_tra' and ${NGAY('tra_luc')}=d::date) don,
      (select coalesce(sum(so_tien),0)::bigint::text from don_hang where trang_thai='da_tra' and ${NGAY('tra_luc')}=d::date) tien
      from generate_series(${NAY} - 29, ${NAY}, interval '1 day') d order by d`, ql),
    await mot(`select (select count(*)::int from nguoi_hoc where email <> $1) dang_ky, (select count(*)::int from nguoi_hoc where email <> $1 and mo_khoa_2 is not null and not khoa) vao2, (select count(*)::int from nguoi_hoc where email <> $1 and mo_khoa_3 is not null and not khoa) vao3, count(*)::int vao, (count(*) filter (where mo>0))::int mo1, (count(*) filter (where xong>0))::int xong1, (count(*) filter (where xong>=30))::int xong30 from ${HOC} h`, ql),
    await hoi(`select t.ma, count(*)::int mo, (count(*) filter (where t.xong))::int xong from tien_do t join nguoi_hoc n on n.id=t.nguoi_id where n.email <> $1 and (n.mo_khoa_luc is not null or n.mo_khoa_2 is not null or n.mo_khoa_3 is not null) and not n.khoa group by t.ma`, ql),
    await hoi(`select id, ten, email, zalo, tao_luc luc from nguoi_hoc where mo_khoa_luc is null and mo_khoa_2 is null and mo_khoa_3 is null and not khoa and email <> $1 and tao_luc < now() - interval '30 minutes' order by id desc limit 200`, ql),
    await hoi(`select id, ten, email, zalo, mo_khoa_luc luc from ${HOC} h where mo=0 and mo_khoa_luc < now() - interval '1 day' order by mo_khoa_luc desc limit 200`, ql),
    await hoi(`select id, ten, email, zalo, gan_nhat luc, xong from ${HOC} h where mo>0 and xong<30 and gan_nhat < now() - interval '7 days' order by gan_nhat desc limit 200`, ql),
  ]
  return {
    ky: { dangKy: so(dk), daTra: so(tra), doanhThu: so(tien), hoan: so(hoan) },
    ngay: ngay.map((x) => ({ ...x, tien: Number(x.tien) })), pheu, bai: Object.fromEntries(bai.map((x) => [x.ma, [x.mo, x.xong]])), choTra, chuaHoc, ngung,
  }
}

export async function chiTiet(id) {
  return {
    bai: await hoi('select ma, xem_luc, xong, xong_luc from tien_do where nguoi_id=$1 order by xem_luc', [id]),
    tai: await hoi('select ma, max(luc) luc, count(*)::int lan from luot_tai where nguoi_id=$1 group by ma order by 2', [id]),
  }
}

// Số liệu của ngày hôm qua, dùng cho email mỗi sáng
export async function homQua() {
  const q = `= ${NAY} - 1`, ql = [emailQuanLy()]
  const r = await mot(`select to_char(${NAY} - 1,'DD/MM/YYYY') ngay,
    (select count(*)::int from nguoi_hoc where email <> $1 and ${NGAY('tao_luc')} ${q}) dang_ky,
    (select count(*)::int from don_hang where trang_thai='da_tra' and ${NGAY('tra_luc')} ${q}) don,
    (select coalesce(sum(so_tien),0)::bigint::text from don_hang where trang_thai='da_tra' and ${NGAY('tra_luc')} ${q}) tien,
    (select count(distinct t.nguoi_id)::int from tien_do t join nguoi_hoc n on n.id=t.nguoi_id where n.email <> $1 and (${NGAY('t.xem_luc')} ${q} or ${NGAY('t.xong_luc')} ${q})) hoc,
    (select count(*)::int from tien_do t join nguoi_hoc n on n.id=t.nguoi_id where n.email <> $1 and t.xong and ${NGAY('t.xong_luc')} ${q}) xong`, ql)
  return { ...r, tien: Number(r.tien) }
}
