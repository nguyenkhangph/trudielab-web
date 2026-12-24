import { useCallback, useEffect, useState } from 'react'
import BAI from '../khoa-hoc/bai.json'
import Soi from '../chung/Soi.jsx'
import HoTro from '../chung/HoTro.jsx'
import { EMAIL, LINK_ZALO, NHOM, SDT, TEN_NHAN, ZALO } from '../khoa-hoc/cau-hinh.js'
import { goi, laXemThu, tien, TRANG } from '../chung/goi.js'
import { BieuMau } from '../chung/DangNhap.jsx'

const phut = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

function NutChep({ chu, nhan = 'Chép' }) {
  const [tt, setTt] = useState('')
  const chep = async () => {
    try { await navigator.clipboard.writeText(chu); setTt('Đã chép') } catch { setTt('Bôi đen để chép') }
    setTimeout(() => setTt(''), 1800)
  }
  return <button type="button" className="chep" onClick={chep} aria-live="polite">{tt || nhan}</button>
}

const Zalo = ({ children }) => <a href={LINK_ZALO} target="_blank" rel="noreferrer">{children}</a>

// Lưu ảnh mã QR để chọn trong ứng dụng ngân hàng, dành cho người trả tiền bằng chính điện thoại đang xem
function LuuQR({ ma }) {
  const [tt, setTt] = useState('')
  const luu = async () => {
    try {
      const r = await fetch('/api/qr')
      if (!r.ok) throw new Error()
      const anh = await r.blob(), tep = new File([anh], `TrudieLab-${ma}.png`, { type: 'image/png' })
      if (navigator.canShare?.({ files: [tep] })) await navigator.share({ files: [tep] })
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(anh); a.download = tep.name; a.click(); setTt('Đã lưu ảnh mã QR') }
    } catch (e) { if (e.name !== 'AbortError') setTt('Máy chưa cho lưu. Anh chị chụp màn hình mã QR nhé.') }
  }
  return (
    <div className="tra-dt">
      <h2>Đang dùng điện thoại này để trả tiền?</h2>
      <ol><li>Bấm Lưu ảnh mã QR, hoặc chụp màn hình mã.</li><li>Mở ứng dụng ngân hàng, chọn quét mã QR, rồi chọn ảnh vừa lưu.</li><li>Chuyển xong thì quay lại trang này.</li></ol>
      <button type="button" className="nut phu" onClick={luu}>Lưu ảnh mã QR</button>
      {tt && <p role="status">{tt}</p>}
    </div>
  )
}

function CuaVao({ taiLai }) {
  const ma = /^#dat-lai-([\w-]{20,})$/.exec(window.location.hash)?.[1]
  const [kieu, setKieu] = useState(ma ? 'dat-lai' : 'dang-nhap')
  const chung = { xong: async () => { if (ma) window.history.replaceState(null, '', window.location.pathname); await taiLai() } }
  return (
    <main className="cua">
      {kieu === 'dat-lai' && <BieuMau key="r" kieu="dat-lai" ma={ma} tieuDe="Đặt mật khẩu mới" nut="Lưu và vào học" {...chung} />}
      {kieu === 'dang-nhap' && <BieuMau key="n" kieu="dang-nhap" tieuDe="Đăng nhập để học" nut="Đăng nhập" {...chung}
        cuoi={<p className="nho">Chưa có tài khoản? <button type="button" className="chu-nut" onClick={() => setKieu('dang-ky')}>Tạo tài khoản</button>. Quên mật khẩu thì <Zalo>nhắn Zalo {SDT}</Zalo> để đặt lại.</p>} />}
      {kieu === 'dang-ky' && <BieuMau key="k" kieu="dang-ky" tieuDe="Tạo tài khoản học" nut="Tạo tài khoản và tiếp tục" {...chung}
        cuoi={<p className="nho">Đã có tài khoản? <button type="button" className="chu-nut" onClick={() => setKieu('dang-nhap')}>Đăng nhập</button></p>} />}
    </main>
  )
}

function ThanhToan({ taiLai, biKhoa }) {
  const [d, setD] = useState(null), [loi, setLoi] = useState('')
  const [hoiLau, setHoiLau] = useState(false), [kiem, setKiem] = useState('')
  useEffect(() => {
    if (biKhoa) return
    goi('don-hang', {}).then((x) => x.daTra ? taiLai() : setD(x)).catch((e) => setLoi(e.message))
  }, [biKhoa, taiLai])
  // Tự hỏi máy chủ mỗi 4 giây xem tiền đã vào chưa
  useEffect(() => {
    if (!d?.ma || laXemThu) return
    const t = setInterval(() => { if (!document.hidden) goi('toi').then((x) => x.daMua && taiLai()).catch(() => {}) }, 4000)
    const l = setTimeout(() => setHoiLau(true), 180000)
    return () => { clearInterval(t); clearTimeout(l) }
  }, [d, taiLai])

  if (biKhoa) return <main className="cua"><div className="form"><h3>Tài khoản đang bị khóa</h3><p><Zalo>Nhắn Zalo {SDT}</Zalo> để được hỗ trợ.</p></div></main>
  if (loi) return <main className="cua"><div className="form"><h3>Chưa tạo được đơn</h3><p>{loi}</p><p>Cần hỗ trợ thì <Zalo>nhắn Zalo {SDT}</Zalo>.</p></div></main>
  if (!d) return <main className="cua"><p role="status">Đang tạo mã thanh toán</p></main>
  if (d.chuaMoBan) return (
    <main className="cua"><div className="form">
      <h3>Tài khoản đã sẵn sàng</h3>
      <p>Khóa học tạm chưa nhận thanh toán. <Zalo>Nhắn Zalo {SDT}</Zalo> để TrudieLab báo khi mở lại.</p>
      <a className="nut phu" href={TRANG.ban}>Xem lại 30 bài học</a>
    </div></main>
  )
  const dong = [['Ngân hàng', d.nganHang], ['Số tài khoản', d.soTaiKhoan, 1], ['Chủ tài khoản', d.chuTaiKhoan], ['Số tiền', tien(d.soTien), String(d.soTien)], ['Nội dung', d.ma, 1]]
  return (
    <main className="rong tra">
      <div>
        <h1>Quét mã để mở khóa học</h1>
        <p className="lon">Mở ứng dụng ngân hàng và quét mã. Số tiền và nội dung đã điền sẵn. Anh chị giữ nguyên nội dung chuyển khoản, vì hệ thống dựa vào đó để mở khóa học.</p>
        <table><tbody>{dong.filter((x) => x[1]).map(([n, g, c]) => <tr key={n}><th scope="row">{n}</th><td>{g}</td><td>{c && <NutChep chu={c === 1 ? g : c} />}</td></tr>)}</tbody></table>
        <p className="cho" role="status">Đang chờ tiền vào. Trang tự chuyển sang phần học, không cần tải lại.</p>
        {!laXemThu && <button type="button" className="nut phu" onClick={() => { setKiem('Đang kiểm tra'); goi('toi').then((x) => x.daMua ? taiLai() : setKiem('Tiền chưa vào. Thường mất dưới 1 phút, anh chị đợi thêm chút nhé.')).catch((e) => setKiem(e.message)) }}>Tôi đã chuyển khoản</button>}
        {kiem && <p role="status" className="kiem">{kiem}</p>}
        {hoiLau && <p>Đã chuyển mà vẫn chưa mở? <Zalo>Gửi ảnh giao dịch qua Zalo {SDT}</Zalo> kèm mã {d.ma}, TrudieLab mở giúp ngay khi thấy tin.</p>}
        {laXemThu && <button className="nut chinh" onClick={() => goi('gia-lap-tra-tien', {}).then(taiLai)}>Bản xem thử: giả lập đã chuyển tiền</button>}
      </div>
      <div className="qr">{d.qr ? <img src={d.qr} width="340" height="340" alt={`Mã QR chuyển ${tien(d.soTien)}, nội dung ${d.ma}`} /> : <p>Mã QR thật hiện ở đây sau khi nối tài khoản ngân hàng</p>}<p className="nhan">Tài khoản nhận: <b>{TEN_NHAN}</b></p>{d.qr && <LuuQR ma={d.ma} />}</div>
    </main>
  )
}

function TrongBai({ ma, xong, datXong, chon, conHoanTien }) {
  const [b, setB] = useState(null), [loi, setLoi] = useState('')
  useEffect(() => {
    let con = true
    goi('bai?ma=' + ma).then((x) => con && setB(x)).catch((e) => con && setLoi(e.message))
    return () => { con = false }
  }, [ma])
  const i = BAI.findIndex((x) => x.ma === ma), sau = BAI[i + 1]
  const nen = import.meta.env.BASE_URL + 'khoa-hoc/'
  if (loi) return <p className="loi" role="alert">{loi}</p>
  if (!b) return <div className="khung cho-video" role="status">Đang mở bài</div>
  return (
    <article>
      <div className="khung">
        {b.video ? <iframe src={b.video} title={`Video bài ${b.ten}`} allow="accelerometer; gyroscope; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
          : b.videoThu ? <video controls playsInline preload="none" poster={`${nen}bia-${ma}.webp`}><source src={`${nen}xem-thu-${ma}.mp4`} type="video/mp4" /></video>
            : <div className="cho-video">{laXemThu ? "Bản chạy thật phát video của bài ở đây" : "Video đang được cập nhật, anh chị quay lại sau ít phút"}</div>}
      </div>
      <div className="dau-bai">
        <h1>{b.ten}</h1>
        <div className="hang">
          <button className={'nut ' + (xong ? 'phu' : 'chinh')} aria-pressed={!!xong} onClick={() => datXong(ma, !xong)}>{xong ? 'Đã học xong' : 'Đánh dấu đã xong'}</button>
          {sau && <button className="nut phu" onClick={() => chon(sau.ma)}>Bài tiếp theo</button>}
        </div>
      </div>
      <section>
        <div className="tieu"><h2>Câu lệnh trong bài</h2>
          {laXemThu ? <span className="nho">Nút tải bộ mẫu hiện ở bản chạy thật</span> : <a className="nut phu" href={'/api/tai?ma=' + ma}>Tải phiếu và file của bài</a>}</div>
        <p>Chép vào Claude, thay phần trong ngoặc vuông [ ] và số liệu ví dụ bằng thông tin của mình.</p>
        {conHoanTien && <p className="nho">Lưu ý: tải file xuống thì không còn được hoàn tiền.</p>}
        {b.lenh.map(([t, c]) => <div className="lenh" key={t}><div><h3>{t}</h3><NutChep chu={c} nhan="Chép câu lệnh" /></div><pre>{c}</pre></div>)}
      </section>
      <section className="hai-doan">
        <div><h4>Phần đầu</h4><ol>{b.cb.map((x) => <li key={x}>{x}</li>)}</ol></div>
        <div><h4>Phần sau</h4><ul>{b.nc.map((x) => <li key={x}>{x}</li>)}</ul></div>
      </section>
      <section><h2>Lỗi hay gặp</h2><dl>{b.loi.map(([t, m]) => <div key={t}><dt>{t}</dt><dd>{m}</dd></div>)}</dl></section>
      <section className="tap"><h2>Bài tập</h2><p>{b.baiTap}</p></section>
    </article>
  )
}

const maTuHash = () => { const m = window.location.hash.slice(1); return BAI.some((x) => x.ma === m) ? m : null }

function PhongHoc({ tienDo, conHoanTien }) {
  const [td, setTd] = useState(tienDo), [loi, setLoi] = useState('')
  const [ma, setMa] = useState(() => maTuHash() || (BAI.find((x) => !tienDo[x.ma]) || BAI[0]).ma)
  const [mo, setMo] = useState(false)
  useEffect(() => {
    const f = () => { const m = maTuHash(); if (m) setMa(m) }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  const chon = (m) => { setMa(m); setMo(false); window.history.replaceState(null, '', '#' + m); window.scrollTo(0, 0) }
  const datXong = async (m, x) => {
    const cu = td; setLoi(''); setTd({ ...td, [m]: x })
    try { await goi('xong', { ma: m, xong: x }) } catch (e) { setTd(cu); setLoi(e.message) }
  }
  const soXong = BAI.filter((x) => td[x.ma]).length
  return (
    <main className="rong phong">
      <aside>
        <p className="tien-do"><b>{soXong} trên 30 bài</b> đã xong</p>
        <div className="vach" aria-hidden="true"><i style={{ width: `${soXong / 0.3}%` }} /></div>
        {!laXemThu && <a className="ca-bo" href="/api/tai?ma=TatCa">Tải cả bộ mẫu 30 bài</a>}
        {!laXemThu && conHoanTien && <p className="nho">Tải xuống thì không còn được hoàn tiền.</p>}
        <p className="nho ho-tro">Hỏi đáp khi học: {ZALO ? <a href={`https://zalo.me/${ZALO}`} target="_blank" rel="noreferrer">Zalo {ZALO}</a> : <a href={`mailto:${EMAIL}`}>{EMAIL}</a>}</p>
        <button className="nut phu mo-ds" aria-expanded={mo} onClick={() => setMo(!mo)}>{mo ? 'Đóng danh sách bài' : 'Mở danh sách bài'}</button>
        <nav className={mo ? 'mo-ra' : ''} aria-label="Danh sách bài">
          {NHOM.map((n) => (
            <div key={n.ma}><h2>{n.ten}</h2>
              <ul>{BAI.filter((x) => x.ma[0] === n.ma).map((x) => (
                <li key={x.ma}><button aria-current={x.ma === ma ? 'true' : undefined} onClick={() => chon(x.ma)}>
                  <i className={td[x.ma] ? 'da' : ''} role="img" aria-label={td[x.ma] ? 'Đã xong' : 'Chưa xong'} /><span>{x.ten}</span><small>{phut(x.giay)}</small>
                </button></li>
              ))}</ul></div>
          ))}
        </nav>
      </aside>
      <div>
        {loi && <p className="loi" role="alert">{loi}</p>}
        <TrongBai key={ma} ma={ma} xong={td[ma]} datXong={datXong} chon={chon} conHoanTien={conHoanTien} />
      </div>
    </main>
  )
}

export default function Hoc() {
  const [t, setT] = useState(null), [loi, setLoi] = useState('')
  const [chua, setChua] = useState(false) // phần tài khoản chưa mở
  const taiLai = useCallback(async () => {
    try {
      if (!(await goi('san-sang')).dangKy) return setChua(true)
      const x = await goi('toi'); setLoi(''); setT(x)
    } catch (e) { if (e.ma === 503) setChua(true); else setLoi(e.message) }
  }, [])
  useEffect(() => { taiLai() }, [taiLai])
  const ra = async () => { try { await goi('dang-xuat', {}) } finally { taiLai() } }
  return (
    <>
      <header className="dau dau-hoc"><div className="rong">
        <a href={TRANG.ban} aria-label="Về trang giới thiệu khóa học"><span className="logo">TrudieLab<i>.</i></span></a>
        {t?.nguoi && <div className="ai"><span>{t.nguoi.ten}</span>{t.quanLy && <a href="/quan-ly/">Quản lý</a>}<button className="chu-nut" onClick={ra}>Đăng xuất</button></div>}
      </div></header>
      {!t?.daMua && <div className="nen-soi"><Soi sang cao={.55} /></div>}
      {chua ? <main className="cua"><div className="form"><h3>Phần học đang tạm nghỉ</h3><p>Anh chị quay lại sau ít phút, hoặc <Zalo>nhắn Zalo {SDT}</Zalo>.</p><a className="nut chinh" href={TRANG.ban + '#dang-ky'}>Tới trang đăng ký</a></div></main>
        : loi ? <main className="cua"><div className="form"><h3>Chưa mở được trang</h3><p>{loi}</p><button className="nut chinh" onClick={taiLai}>Thử lại</button></div></main>
        : !t ? <main className="cua"><p role="status">Đang mở</p></main>
          : !t.nguoi ? <CuaVao taiLai={taiLai} />
            : !t.daMua ? <ThanhToan taiLai={taiLai} biKhoa={t.biKhoa} />
              : <PhongHoc tienDo={t.tienDo} conHoanTien={t.conHoanTien} />}
      {!t?.daMua && <HoTro ngay />}
    </>
  )
}
