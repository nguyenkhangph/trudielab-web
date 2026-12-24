/* eslint-disable react-refresh/only-export-components */
import { useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../chung/phong-chu.js'
import '../khoa-hoc/khoa-hoc.css'
import '../hoc/hoc.css'
import './quan-ly.css'
import ChuanBi from './ChuanBi.jsx'
import { goi, tien } from '../chung/goi.js'

const ngay = (x) => x ? new Date(x).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''
const LYDO = { thieu_tien: 'Chuyển thiếu tiền', da_tra_roi: 'Trả hai lần', khong_khop: 'Không thấy mã đơn' }
const trangThai = (n) => n.khoa ? (n.trang_thai === 'da_hoan' ? 'Đã hoàn tiền' : 'Đã khóa') : n.mo_khoa_luc ? 'Đang học' : n.ma_don ? 'Chờ trả tiền' : 'Mới đăng ký'

function QuanLy() {
  const [d, setD] = useState(null), [can, setCan] = useState(false), [mk, setMk] = useState(''), [em, setEm] = useState(''), [loi, setLoi] = useState('')
  const [tim, setTim] = useState(''), [hoiLai, setHoiLai] = useState(null), [link, setLink] = useState(null), [bao, setBao] = useState('')
  const tai = useCallback(() => goi('quan-ly').then((x) => { setD(x); setCan(false) }).catch((e) => { if (e.ma === 401) setCan(true); else setLoi(e.message) }), [])
  useEffect(() => { tai() }, [tai])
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
  const t = tim.toLowerCase(), ds = d.nguoi.filter((n) => !t || [n.ten, n.email, n.zalo, n.ma_don].some((x) => (x || '').toLowerCase().includes(t)))
  return (
    <main className="rong ql">
      <div className="tieu"><h1>Quản lý khóa học</h1><a className="nut phu" href="/hoc/">Vào phòng học</a></div>
      <p className="lon">{d.soDon} người đã mua, thu {tien(d.doanhThu)}. Giá đang bán {tien(d.gia)}, còn {d.suatCon} suất giá sớm.</p>
      <p>{d.cai.thu ? 'Email xác nhận tự gửi khi khóa học mở. ' : 'Email xác nhận chưa bật: cần đặt GMAIL_MAT_KHAU trên Vercel. '}
        {d.cai.thu && <button className="chep" onClick={async () => { const r = await lam('gui-thu', {}); if (r) setBao(`Đã gửi thư thử tới ${r.toi}. Không thấy thì xem mục Thư rác.`) }}>Gửi thư thử cho tôi</button>}</p>
      {bao && <p className="cho" role="status">{bao}</p>}
      {loi && <p className="loi" role="alert">{loi}</p>}
      <ChuanBi kho={d.kho} cai={d.cai} tai={tai} />
      {d.canXem.length > 0 && <section><h2>Tiền vào cần anh xem</h2><div className="cuon"><table><thead><tr><th>Lúc</th><th>Số tiền</th><th>Nội dung chuyển khoản</th><th>Vì sao</th></tr></thead>
        <tbody>{d.canXem.map((g) => <tr key={g.id}><td>{ngay(g.tao_luc)}</td><td>{tien(g.so_tien)}</td><td className="rong-chu">{g.noi_dung}</td><td>{LYDO[g.ket_qua]} {g.ma_don}</td></tr>)}</tbody></table></div></section>}
      <section>
        <div className="tieu"><h2>Người học</h2><input type="search" aria-label="Tìm người học" placeholder="Tìm tên, email, Zalo, mã đơn" value={tim} onChange={(e) => setTim(e.target.value)} /></div>
        {link && <div className="cho"><p>Gửi đường dẫn này cho {link.ten}, dùng được trong 24 giờ:</p><p className="rong-chu"><b>{link.url}</b></p><button className="chep" onClick={() => navigator.clipboard.writeText(link.url)}>Chép đường dẫn</button> <button className="chep" onClick={() => setLink(null)}>Đóng</button></div>}
        <div className="cuon"><table><thead><tr><th>Người học</th><th>Zalo</th><th>Trạng thái</th><th>Đơn</th><th>Đã xem</th><th>Tải file</th><th>Việc</th></tr></thead>
          <tbody>{ds.map((n) => (
            <tr key={n.id}>
              <td><b>{n.ten}</b><br />{n.email}<br /><small>{n.viec}</small></td><td>{n.zalo}</td><td>{trangThai(n)}{n.mo_khoa_luc && !n.khoa && <><br /><small>{n.thu_luc ? `Đã gửi email ${ngay(n.thu_luc)}` : 'Chưa gửi email'}</small></>}{n.trang_thai === 'da_tra' && !n.khoa && <><br /><small>{n.con_hoan ? 'Đủ điều kiện hoàn tiền' : 'Hết điều kiện hoàn tiền'}</small></>}</td>
              <td>{n.ma_don && <>{n.ma_don}<br />{tien(n.so_tien)}<br /><small>{ngay(n.tra_luc)}</small></>}</td>
              <td>{n.so_bai_xem} bài</td><td>{n.luot_tai} lượt</td>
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
          ))}</tbody></table></div>
        {!ds.length && <p>{tim ? 'Không tìm thấy ai.' : 'Chưa có ai đăng ký.'}</p>}
      </section>
    </main>
  )
}
createRoot(document.getElementById('root')).render(<QuanLy />)
