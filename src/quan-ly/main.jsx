/* eslint-disable react-refresh/only-export-components */
import { Fragment, useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../chung/phong-chu.js'
import '../khoa-hoc/khoa-hoc.css'
import '../hoc/hoc.css'
import './quan-ly.css'
import ChuanBi from './ChuanBi.jsx'
import BaoCao from './BaoCao.jsx'
import NhanSo from './NhanSo.jsx'
import BAI from '../khoa-hoc/bai.json'
import BAI2 from '../khoa-video/bai.json'
import BAI3 from '../khoa-ke-toan/bai.json'
import { goi, tien } from '../chung/goi.js'

const ngay = (x) => x ? new Date(x).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''
const LYDO = { thieu_tien: 'Chuyển thiếu tiền', da_tra_roi: 'Trả hai lần', khong_khop: 'Không thấy mã đơn' }
const trangThai = (n) => n.khoa ? (n.trang_thai === 'da_hoan' ? 'Đã hoàn tiền' : 'Đã khóa') : n.mo_khoa_luc ? 'Đang học' : n.trang_thai === 'da_hoan' ? 'Đã hoàn tiền' : n.ma_don ? 'Chờ trả tiền' : n.mo_khoa_2 || n.ma_don2 || n.mo_khoa_3 || n.ma_don3 ? 'Không mua khóa này' : 'Mới đăng ký'

const TEN_BAI = Object.fromEntries([...BAI, ...BAI2, ...BAI3].map((x) => [x.ma, x.ten]))
// Các khóa thêm sau, mỗi khóa một dòng dưới tên người học
const KHOA_THEM = [{ k: 2, ten: 'Làm video AI', goi: 'khóa video', so: BAI2.length }, { k: 3, ten: 'AI cho kế toán', goi: 'khóa kế toán', so: BAI3.length }]
const ttKhoa = (n, k) => n.khoa ? 'Đã khóa' : n['mo_khoa_' + k] ? 'Đang học' : n['trang_thai' + k] === 'da_hoan' ? 'Đã hoàn tiền' : n['ma_don' + k] ? 'Chờ trả tiền' : ''

// Mở bằng Excel được; chặn ô bắt đầu bằng = + - @ để Excel không hiểu nhầm thành công thức
function taiCSV(ds) {
  const o = (x) => { const c = String(x ?? ''); return `"${(/^[=+\-@\t\r]/.test(c) ? "'" : '') + c.replace(/"/g, '""')}"` }
  const luc = (x) => x ? new Date(x).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : ''
  const hang = [['Họ tên', 'Email', 'Zalo', 'Công việc', 'Trạng thái', 'Mã đơn', 'Số tiền', 'Đăng ký lúc', 'Trả tiền lúc', 'Bài đã mở', 'Bài đã xong', 'Lượt tải file', 'Học gần nhất', ...KHOA_THEM.flatMap(({ goi: g }) => [`Trạng thái ${g}`, `Mã đơn ${g}`, `Số tiền ${g}`, `Trả tiền ${g} lúc`, `Đã mở, ${g}`, `Đã xong, ${g}`])],
    ...ds.map((n) => [n.ten, n.email, n.zalo, n.viec, trangThai(n), n.ma_don, n.so_tien, luc(n.tao_luc), luc(n.tra_luc), n.so_bai_xem, n.so_bai_xong, n.luot_tai, luc(n.hoat_dong_luc), ...KHOA_THEM.flatMap(({ k }) => [ttKhoa(n, k), n['ma_don' + k], n['so_tien' + k], luc(n['tra_luc' + k]), n['so_bai_xem' + k], n['so_bai_xong' + k]])])]
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['\ufeff' + hang.map((h) => h.map(o).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }))
  a.download = `Nguoi_hoc_TrudieLab_${new Date().toLocaleDateString('sv')}.csv`; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}

function ChiTiet({ x }) {
  if (x.loi) return <p className="loi">{x.loi}</p>
  if (!x.d) return <p>Đang mở</p>
  return <div className="chi-tiet">
    <div><h4>Bài đã mở</h4>{x.d.bai.length ? <ul>{x.d.bai.map((b) => <li key={b.ma}><span>{TEN_BAI[b.ma] || b.ma}</span><small>Mở {ngay(b.xem_luc)}{b.xong ? `, xong ${ngay(b.xong_luc)}` : ', chưa đánh dấu xong'}</small></li>)}</ul> : <p>Chưa mở bài nào.</p>}</div>
    <div><h4>File đã tải</h4>{x.d.tai.length ? <ul>{x.d.tai.map((b) => <li key={b.ma}><span>{b.ma === 'TatCa' ? 'Cả bộ mẫu' : b.ma === 'PTatCa' ? 'Phiếu cả khóa video' : b.ma === 'KTatCa' ? 'Bộ file cả khóa kế toán' : TEN_BAI[b.ma] || b.ma}</span><small>{b.lan} lần, gần nhất {ngay(b.luc)}</small></li>)}</ul> : <p>Chưa tải file nào.</p>}</div>
  </div>
}

function QuanLy() {
  const [d, setD] = useState(null), [can, setCan] = useState(false), [mk, setMk] = useState(''), [em, setEm] = useState(''), [loi, setLoi] = useState('')
  const [tim, setTim] = useState(''), [hoiLai, setHoiLai] = useState(null), [link, setLink] = useState(null), [bao, setBao] = useState('')
  const [muc, setMuc] = useState('bao-cao'), [xem, setXem] = useState(null)
  const tai = useCallback(() => goi('quan-ly').then((x) => { setD(x); setCan(false) }).catch((e) => { if (e.ma === 401) setCan(true); else setLoi(e.message) }), [])
  useEffect(() => { tai() }, [tai])
  const moXem = async (id) => { if (xem?.id === id) return setXem(null); setXem({ id }); try { const x = await goi('quan-ly/nguoi?id=' + id); setXem({ id, d: x }) } catch (e) { setXem({ id, loi: e.message }) } }
  const lam = async (duong, than) => { setLoi(''); setBao(''); try { const r = await goi('quan-ly/' + duong, than); setHoiLai(null); await tai(); return r } catch (e) { setLoi(e.message) } }

  if (can) return (
    <main className="cua"><form className="form" onSubmit={async (e) => { e.preventDefault(); setLoi(''); try { const r = await goi('dang-nhap', { email: em, matKhau: mk }); if (r.quanLy) tai(); else setLoi('Tài khoản này không phải tài khoản quản lý.') } catch (x) { setLoi(x.message) } }}>
      <h3>Quản lý khóa học</h3>
      <label>Email quản lý<input type="email" autoComplete="username" required value={em} onChange={(e) => setEm(e.target.value)} /></label>
      <label>Mật khẩu<input type="password" autoComplete="current-password" required value={mk} onChange={(e) => setMk(e.target.value)} /></label>
      {loi && <p className="loi" role="alert">{loi}</p>}
      <button className="nut chinh">Vào quản lý</button>
    </form></main>
  )
  if (!d) return <main className="cua">{loi ? <p className="loi">{loi}</p> : <p>Đang mở</p>}</main>
  const t = tim.toLowerCase(), ds = d.nguoi.filter((n) => !t || [n.ten, n.email, n.zalo, n.ma_don, n.ma_don2, n.ma_don3].some((x) => (x || '').toLowerCase().includes(t)))
  return (
    <main className="rong ql">
      <div className="tieu"><h1>Quản lý khóa học</h1><a className="nut phu" href="/hoc/">Vào phòng học</a></div>
      <p className="lon">{d.soDon} đơn đã trả, thu {tien(d.doanhThu)}.</p>
      <p>AI cho người đi làm: {d.ban1} đơn, đang bán {tien(d.gia)}, còn {d.suatCon} suất giá sớm.{KHOA_THEM.map(({ k, ten }) => { const x = d['khoa' + k]; return <Fragment key={k}><br />{ten}: {x.ban} đơn, {x.moBan ? `đang bán ${tien(x.gia)}, còn ${x.suatCon} suất giá sớm` : 'chưa mở bán'}.</Fragment> })}</p>
      <p>{d.cai.thu ? 'Email tự gửi cho học viên khi khóa học mở, và báo cho người bán khi có đơn mới. ' : 'Email xác nhận và email báo đơn chưa bật: cần đặt GMAIL_MAT_KHAU trên Vercel. '}
        {d.cai.thu && <button className="chep" onClick={async () => { const r = await lam('gui-thu', {}); if (r) setBao(`Đã gửi thư thử tới ${r.toi}. Không thấy thì xem mục Thư rác.`) }}>Gửi thư thử cho tôi</button>}</p>
      {bao && <p className="cho" role="status">{bao}</p>}
      {loi && <p className="loi" role="alert">{loi}</p>}
      <ChuanBi kho={d.kho} cai={d.cai} tai={tai} />
      {d.canXem.length > 0 && <section><h2>Tiền vào cần anh xem</h2><div className="cuon"><table><thead><tr><th>Lúc</th><th>Số tiền</th><th>Nội dung chuyển khoản</th><th>Vì sao</th></tr></thead>
        <tbody>{d.canXem.map((g) => <tr key={g.id}><td>{ngay(g.tao_luc)}</td><td>{tien(g.so_tien)}</td><td className="rong-chu">{g.noi_dung}</td><td>{LYDO[g.ket_qua]} {g.ma_don}</td></tr>)}</tbody></table></div></section>}
      <div className="muc" role="group" aria-label="Chọn phần xem">{[['bao-cao', 'Báo cáo'], ['nguoi', `Người học (${d.nguoi.length})`], ['so-tay', 'Nhận sổ tay']].map(([m, c]) => <button key={m} type="button" aria-pressed={muc === m} onClick={() => setMuc(m)}>{c}</button>)}</div>
      {muc === 'bao-cao' && <BaoCao />}
      {muc === 'so-tay' && <NhanSo />}
      {muc === 'nguoi' && <section>
        <div className="tieu"><h2>Người học</h2><button type="button" className="nut phu gon" onClick={() => taiCSV(ds)}>Tải danh sách (mở bằng Excel)</button><input type="search" aria-label="Tìm người học" placeholder="Tìm tên, email, Zalo, mã đơn" value={tim} onChange={(e) => setTim(e.target.value)} /></div>
        {link && <div className="cho"><p>Gửi đường dẫn này cho {link.ten}, dùng được trong 24 giờ:</p><p className="rong-chu"><b>{link.url}</b></p><button className="chep" onClick={() => navigator.clipboard.writeText(link.url)}>Chép đường dẫn</button> <button className="chep" onClick={() => setLink(null)}>Đóng</button></div>}
        <div className="cuon"><table><thead><tr><th>Người học</th><th>Zalo</th><th>Trạng thái</th><th>Đơn</th><th>Tiến độ</th><th>Tải file</th><th>Việc</th></tr></thead>
          <tbody>{ds.map((n) => (<Fragment key={n.id}>
            <tr>
              <td><b>{n.ten}</b><br />{n.email}<br /><small>{n.viec}</small></td><td>{n.zalo}</td><td>{trangThai(n)}{n.mo_khoa_luc && !n.khoa && <><br /><small>{n.thu_luc ? `Đã gửi email ${ngay(n.thu_luc)}` : 'Chưa gửi email'}</small></>}{n.trang_thai === 'da_tra' && !n.khoa && <><br /><small>{n.con_hoan ? 'Đủ điều kiện hoàn tiền' : 'Hết điều kiện hoàn tiền'}</small></>}</td>
              <td>{n.ma_don && <>{n.ma_don}<br />{tien(n.so_tien)}<br /><small>{ngay(n.tra_luc)}</small></>}</td>
              <td>{n.so_bai_xong} trên 30 bài xong<br /><small>Đã mở {n.so_bai_xem} bài{n.hoat_dong_luc && `, học gần nhất ${ngay(n.hoat_dong_luc)}`}</small><br />{(n.lan_vao >= 6 || n.lan_chuyen >= 10) && <><small className="nghi">Có thể dùng chung: 7 ngày qua đăng nhập {n.lan_vao} lần, chuyển máy xem {n.lan_chuyen} lần</small><br /></>}{(n.so_bai_xem > 0 || n.so_bai_xem2 > 0 || n.so_bai_xem3 > 0 || n.luot_tai > 0) && <button className="chep" aria-expanded={xem?.id === n.id} onClick={() => moXem(n.id)}>{xem?.id === n.id ? 'Đóng' : 'Xem từng bài'}</button>}</td><td>{n.luot_tai} lượt</td>
              <td className="viec">{hoiLai?.id === n.id ? <>
                <p>{hoiLai.chu}</p>
                {hoiLai.nut.map(([c, duong, than]) => <button key={c} className="chep" onClick={() => lam(duong, { id: n.id, ...than })}>{c}</button>)}
                <button className="chep" onClick={() => setHoiLai(null)}>Thôi</button>
              </> : <>
                {(!n.mo_khoa_luc || n.khoa) && <button className="chep" onClick={() => setHoiLai({ id: n.id, chu: 'Mở khóa học cho người này?', nut: [['Mở, đã nhận tiền', 'mo-khoa', { daNhanTien: true }], ['Mở, tặng', 'mo-khoa', {}]] })}>Mở khóa</button>}
                {n.mo_khoa_luc && !n.khoa && <button className="chep" onClick={() => setHoiLai({ id: n.id, chu: n.con_hoan ? 'Khóa tài khoản này? Người này đủ điều kiện hoàn tiền.' : 'Khóa tài khoản này? Người này không còn đủ điều kiện hoàn tiền.', nut: [['Khóa, đã hoàn tiền', 'khoa', { daHoanTien: true }], ['Chỉ khóa', 'khoa', {}]] })}>Khóa</button>}
                {d.cai.thu && n.mo_khoa_luc && !n.khoa && <button className="chep" onClick={async () => { if (await lam('gui-thu', { id: n.id })) setBao(`Đã gửi email xác nhận cho ${n.ten}.`) }}>{n.thu_luc ? 'Gửi lại email' : 'Gửi email'}</button>}
                <button className="chep" onClick={async () => { const r = await lam('dat-lai', { id: n.id }); if (r) setLink({ ten: n.ten, url: `${window.location.origin}/hoc/#dat-lai-${r.ma}` }) }}>Đặt lại mật khẩu</button>
              </>}</td>
            </tr>
            {KHOA_THEM.map(({ k, ten, goi: g, so }) => { const id = `k${k}-${n.id}`, mo = n['mo_khoa_' + k]; return <tr key={k} className="hang-2">
              <td colSpan={2}>Khóa {ten}</td><td>{ttKhoa(n, k) || 'Chưa mua'}{n['trang_thai' + k] === 'da_tra' && mo && <><br /><small>{n['con_hoan' + k] ? 'Đủ điều kiện hoàn tiền' : 'Hết điều kiện hoàn tiền'}</small></>}</td>
              <td>{n['ma_don' + k] && <>{n['ma_don' + k]}<br />{tien(n['so_tien' + k])}<br /><small>{ngay(n['tra_luc' + k])}</small></>}</td><td colSpan={2}>{mo && `${n['so_bai_xong' + k]} trên ${so} bài xong, đã mở ${n['so_bai_xem' + k]}`}</td>
              <td className="viec">{hoiLai?.id === id ? <>
                <p>{hoiLai.chu}</p>{hoiLai.nut.map(([c, duong, than]) => <button key={c} className="chep" onClick={() => lam(duong, { id: n.id, khoaHoc: k, ...than })}>{c}</button>)}<button className="chep" onClick={() => setHoiLai(null)}>Thôi</button>
              </> : mo ? <button className="chep" onClick={() => setHoiLai({ id, chu: `Đóng ${g} của người này? Khóa khác không bị ảnh hưởng.`, nut: [['Đóng, đã hoàn tiền', 'khoa', { daHoanTien: true }], ['Chỉ đóng', 'khoa', {}]] })}>Đóng {g}</button>
                : <button className="chep" onClick={() => setHoiLai({ id, chu: `Mở ${g} cho người này?`, nut: [['Mở, đã nhận tiền', 'mo-khoa', { daNhanTien: true }], ['Mở, tặng', 'mo-khoa', {}]] })}>Mở {g}</button>}</td>
            </tr> })}
            {xem?.id === n.id && <tr><td colSpan={7}><ChiTiet x={xem} /></td></tr>}
          </Fragment>))}</tbody></table></div>
        {!ds.length && <p>{tim ? 'Không tìm thấy ai.' : 'Chưa có ai đăng ký.'}</p>}
      </section>}
    </main>
  )
}
createRoot(document.getElementById('root')).render(<QuanLy />)
