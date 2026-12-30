import { useCallback, useEffect, useState } from 'react'
import BAI1 from '../khoa-hoc/bai.json'
import BAI2 from '../khoa-video/bai.json'
import BAI3 from '../khoa-ke-toan/bai.json'
import Soi from '../chung/Soi.jsx'
import HoTro from '../chung/HoTro.jsx'
import { EMAIL, LINK_ZALO, NHOM as NHOM1, SDT, TEN_NHAN, ZALO } from '../khoa-hoc/cau-hinh.js'
import { NHOM as NHOM2, nhomCua } from '../khoa-video/cau-hinh.js'
import { NHOM as NHOM3, nhomCua as nhomCua3 } from '../khoa-ke-toan/cau-hinh.js'
import { useKhoa3 } from '../chung/da-mo.js'
import { goi, laXemThu, tien, TRANG } from '../chung/goi.js'
import { BieuMau } from '../chung/DangNhap.jsx'
import KhungVideo from './KhungVideo.jsx'

// Các khóa dùng chung phòng học. Mở khóa 2 bằng /hoc/?khoa=video hoặc /hoc/#P01, khóa 3 bằng /hoc/?khoa=ke-toan hoặc /hoc/#K00
const KHOA = {
  1: { ten: 'AI cho người đi làm', vao: '', ds: BAI1, nhom: NHOM1, cua: (b) => b.ma[0], tatCa: 'TatCa', goi: 'Tải cả bộ mẫu 30 bài', phieu: 'Tải phiếu và file của bài', chep: 'Chép vào Claude, thay phần trong ngoặc vuông [ ] và số liệu ví dụ bằng thông tin của mình.', trang: TRANG.ban, da: 'daMua', hoan: 'conHoanTien' },
  2: { ten: 'Làm video AI với Claude', vao: '?khoa=video', ds: BAI2, nhom: NHOM2, cua: nhomCua, tatCa: 'PTatCa', goi: 'Tải phiếu của cả 24 bài', phieu: 'Tải phiếu của bài', chep: 'Mỗi khung ghi rõ gửi Claude hay gửi Google Flow. Thay phần trong ngoặc vuông [ ] bằng thông tin của mình.', trang: '/khoa-video/', da: 'daMua2', hoan: 'conHoanTien2' },
  3: { ten: 'AI cho kế toán', vao: '?khoa=ke-toan', ds: BAI3, nhom: NHOM3, cua: nhomCua3, tatCa: 'KTatCa', goi: 'Tải cả bộ file và câu lệnh', phieu: 'Tải câu lệnh và file mẫu của bài', chep: 'Chép vào Claude. Đầu cuộc trò chuyện mới, dán thêm câu: Dùng code để đọc file và cộng trừ, không tính nhẩm.', trang: '/khoa-ke-toan/', da: 'daMua3', hoan: 'conHoanTien3' },
}
const khoaTuDiaChi = () => {
  const h = window.location.hash, q = new URLSearchParams(window.location.search).get('khoa')
  return /^#K\d\d$/.test(h) ? 3 : /^#P\d\d$/.test(h) ? 2 : /^#[NSVMO]\d$/.test(h) ? 1 : { video: 2, 'ke-toan': 3 }[q] || 0
}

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
function LuuQR({ ma, k }) {
  const [tt, setTt] = useState('')
  const luu = async () => {
    try {
      const r = await fetch('/api/qr?khoa=' + k)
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

// Nhập mã giảm giá. Có sẵn mã chưa dùng thì điền giúp.
function MaGiam({ d, k, xong }) {
  const [ma, setMa] = useState(d.maCuaToi), [loi, setLoi] = useState(''), [ban, setBan] = useState(false)
  if (d.maGiam) return <p className="giam-roi" role="status">Đã trừ {tien(d.giam)} bằng mã <b>{d.maGiam}</b></p>
  if (d.giamSan) return <p className="giam-roi">Đã trừ sẵn {tien(d.giam)} cho học viên cũ.{d.maCuaToi && ` Mã ${d.maCuaToi} của anh chị vẫn giữ cho khóa sau.`}</p>
  const gui = async (e) => {
    e.preventDefault(); setLoi(''); setBan(true)
    try { await goi('ma-giam', { khoa: k, ma }); await xong() } catch (x) { setLoi(x.message) } finally { setBan(false) }
  }
  return (
    <form className="ma-giam" onSubmit={gui}>
      <label htmlFor="ma-giam">Mã giảm giá, nếu có</label>
      <div><input id="ma-giam" value={ma} onChange={(e) => setMa(e.target.value)} maxLength="20" autoComplete="off" autoCapitalize="characters" spellCheck="false" /><button className="nut phu" disabled={ban || !ma.trim()}>Dùng mã</button></div>
      {loi && <p className="loi" role="alert">{loi}</p>}
    </form>
  )
}

function ThanhToan({ taiLai, biKhoa, k }) {
  const K = KHOA[k]
  const [d, setD] = useState(null), [loi, setLoi] = useState('')
  const [hoiLau, setHoiLau] = useState(false), [kiem, setKiem] = useState('')
  const layDon = useCallback(() => goi('don-hang', { khoa: k }).then((x) => x.daTra ? taiLai() : setD(x)), [k, taiLai])
  useEffect(() => { if (!biKhoa) layDon().catch((e) => setLoi(e.message)) }, [biKhoa, layDon])
  // Tự hỏi máy chủ mỗi 4 giây xem tiền đã vào chưa
  useEffect(() => {
    if (!d?.ma || laXemThu) return
    const t = setInterval(() => { if (!document.hidden) goi('toi').then((x) => x[K.da] && taiLai()).catch(() => {}) }, 4000)
    const l = setTimeout(() => setHoiLau(true), 180000)
    return () => { clearInterval(t); clearTimeout(l) }
  }, [d, taiLai, K])

  if (biKhoa) return <main className="cua"><div className="form"><h3>Tài khoản đang bị khóa</h3><p><Zalo>Nhắn Zalo {SDT}</Zalo> để được hỗ trợ.</p></div></main>
  if (loi) return <main className="cua"><div className="form"><h3>Chưa tạo được đơn</h3><p>{loi}</p><p>Cần hỗ trợ thì <Zalo>nhắn Zalo {SDT}</Zalo>.</p></div></main>
  if (!d) return <main className="cua"><p role="status">Đang tạo mã thanh toán</p></main>
  if (d.chuaMoBan) return (
    <main className="cua"><div className="form">
      <h3>Tài khoản đã sẵn sàng</h3>
      <p>Khóa {K.ten} chưa nhận thanh toán. <Zalo>Nhắn Zalo {SDT}</Zalo> để TrudieLab báo khi mở lại.</p>
      <a className="nut phu" href={K.trang}>Xem lại các bài học</a>
    </div></main>
  )
  const dong = [['Ngân hàng', d.nganHang], ['Số tài khoản', d.soTaiKhoan, 1], ['Chủ tài khoản', d.chuTaiKhoan], ['Số tiền', tien(d.soTien), String(d.soTien)], ['Nội dung', d.ma, 1]]
  return (
    <main className="rong tra">
      <div>
        <h1>Quét mã để mở khóa học</h1>
        <p className="lon"><b>{K.ten}</b></p>
        <p className="lon">Mở ứng dụng ngân hàng và quét mã. Số tiền và nội dung đã điền sẵn. Anh chị giữ nguyên nội dung chuyển khoản, vì hệ thống dựa vào đó để mở khóa học.</p>
        <table><tbody>{dong.filter((x) => x[1]).map(([n, g, c]) => <tr key={n}><th scope="row">{n}</th><td>{g}</td><td>{c && <NutChep chu={c === 1 ? g : c} />}</td></tr>)}</tbody></table>
        {!laXemThu && <MaGiam key={d.ma} d={d} k={k} xong={layDon} />}
        <p className="cho" role="status">Đang chờ tiền vào. Trang tự chuyển sang phần học, không cần tải lại.</p>
        {!laXemThu && <button type="button" className="nut phu" onClick={() => { setKiem('Đang kiểm tra'); goi('toi').then((x) => x[K.da] ? taiLai() : setKiem('Tiền chưa vào. Thường mất dưới 1 phút, anh chị đợi thêm chút nhé.')).catch((e) => setKiem(e.message)) }}>Tôi đã chuyển khoản</button>}
        {kiem && <p role="status" className="kiem">{kiem}</p>}
        {hoiLau && <p>Đã chuyển mà vẫn chưa mở? <Zalo>Gửi ảnh giao dịch qua Zalo {SDT}</Zalo> kèm mã {d.ma}, TrudieLab mở giúp ngay khi thấy tin.</p>}
        {laXemThu && <button className="nut chinh" onClick={() => goi('gia-lap-tra-tien', {}).then(taiLai)}>Bản xem thử: giả lập đã chuyển tiền</button>}
      </div>
      <div className="qr">{d.qr ? <img src={d.qr} width="340" height="340" alt={`Mã QR chuyển ${tien(d.soTien)}, nội dung ${d.ma}`} /> : <p>Mã QR thật hiện ở đây sau khi nối tài khoản ngân hàng</p>}<p className="nhan">Tài khoản nhận: <b>{TEN_NHAN}</b></p>{d.qr && <LuuQR ma={d.ma} k={k} />}</div>
    </main>
  )
}

// Hai câu hỏi cuối bài: chọn xong biết đúng sai ngay, chọn lại được
function CauHoi({ x, so }) {
  const [c, setC] = useState(null)
  return (
    <fieldset className="cau-hoi"><legend>{so}. {x.hoi}</legend>
      {x.chon.map((t, i) => <button key={t} type="button" aria-pressed={c === i} className={c !== i ? '' : i === x.dung ? 'dung' : 'sai'} onClick={() => setC(i)}><b>{'ABC'[i]}</b><span>{t}</span></button>)}
      <p role="status">{c === null ? '' : c === x.dung ? <><b>Đúng rồi.</b> {x.vi}</> : <><b>Chưa đúng.</b> Anh chị chọn lại thử nhé.</>}</p>
    </fieldset>
  )
}

// Xin quyền xem rồi mới có địa chỉ video. Mỗi tài khoản xem trên một thiết bị một lúc.
function VideoBai({ ma, ten, email }) {
  const [src, setSrc] = useState(''), [tt, setTt] = useState('cho'), [loi, setLoi] = useState('')
  const xin = useCallback((gianh) => goi('xem', { ma, gianh }).then((x) => {
    setLoi(''); if (x.mayKhac) return setTt('may-khac')
    setSrc(x.video); setTt('xem')
  }).catch((e) => { setLoi(e.message); setTt('loi') }), [ma])
  useEffect(() => { xin(false) }, [xin])
  useEffect(() => {
    if (tt !== 'xem') return
    const bao = () => goi('giu-xem', {}).then((x) => { if (!x.con) { setSrc(''); setTt('bi-dung') } }).catch((e) => { if (e.ma === 401) { setSrc(''); setLoi('Tài khoản vừa đăng nhập trên máy khác. Anh chị tải lại trang để đăng nhập lại.'); setTt('loi') } })
    const t = setInterval(bao, 30000), f = () => { if (!document.hidden) bao() }
    document.addEventListener('visibilitychange', f)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', f) }
  }, [tt])
  if (tt === 'xem') return <KhungVideo src={src} ten={ten} email={email} />
  if (tt === 'cho') return <div className="khung"><div className="cho-video" role="status">Đang mở video</div></div>
  return (
    <div className="khung"><div className="cho-video may-khac" role="status"><div>
      {tt === 'loi' ? <><p>{loi}</p><button type="button" className="nut chinh" onClick={() => loi.includes('tải lại') ? window.location.reload() : xin(false)}>{loi.includes('tải lại') ? 'Tải lại trang' : 'Thử lại'}</button></>
        : <><h2>{tt === 'bi-dung' ? 'Video đã chuyển sang thiết bị khác' : 'Đang xem trên thiết bị khác'}</h2><p>Mỗi tài khoản xem video trên một thiết bị một lúc. Câu lệnh và file bên dưới vẫn dùng bình thường.</p>
          <button type="button" className="nut chinh" onClick={() => xin(true)}>Xem ở đây</button></>}
    </div></div></div>
  )
}

function TrongBai({ K, email, ma, xong, datXong, chon, conHoanTien }) {
  const [b, setB] = useState(null), [loi, setLoi] = useState('')
  useEffect(() => {
    let con = true
    goi('bai?ma=' + ma).then((x) => con && setB(x)).catch((e) => con && setLoi(e.message))
    return () => { con = false }
  }, [ma])
  const i = K.ds.findIndex((x) => x.ma === ma), sau = K.ds[i + 1]
  const nen = import.meta.env.BASE_URL + 'khoa-hoc/'
  if (loi) return <p className="loi" role="alert">{loi}</p>
  if (!b) return <div className="khung cho-video" role="status">Đang mở bài</div>
  return (
    <article>
      {b.coVideo ? <VideoBai ma={ma} ten={b.ten} email={email} /> : <div className="khung">
        {b.videoThu ? <video controls playsInline preload="none" poster={`${nen}bia-${ma}.webp`}><source src={`${nen}xem-thu-${ma}.mp4`} type="video/mp4" /></video>
            : <div className="cho-video">{laXemThu ? "Bản chạy thật phát video của bài ở đây" : "Video đang được cập nhật, anh chị quay lại sau ít phút"}</div>}
      </div>}
      <div className="dau-bai">
        <h1>{b.ten}</h1>
        <div className="hang">
          <button className={'nut ' + (xong ? 'phu' : 'chinh')} aria-pressed={!!xong} onClick={() => datXong(ma, !xong)}>{xong ? 'Đã học xong' : 'Đánh dấu đã xong'}</button>
          {sau && <button className="nut phu" onClick={() => chon(sau.ma)}>Bài tiếp theo</button>}
        </div>
      </div>
      <section>
        <div className="tieu"><h2>Câu lệnh trong bài</h2>
          {laXemThu ? <span className="nho">Nút tải bộ mẫu hiện ở bản chạy thật</span> : <a className="nut phu" href={'/api/tai?ma=' + ma}>{K.phieu}</a>}</div>
        <p>{K.chep}</p>
        {conHoanTien && <p className="nho">Lưu ý: tải file xuống thì không còn được hoàn tiền.</p>}
        {b.lenh.map(([t, c], j) => <div className="lenh" key={j}><div><h3>{t}</h3><NutChep chu={c} nhan="Chép câu lệnh" /></div><pre>{c}</pre></div>)}
      </section>
      <section className="hai-doan">
        <div><h4>Phần đầu</h4><ol>{b.cb.map((x) => <li key={x}>{x}</li>)}</ol></div>
        <div><h4>Phần sau</h4><ul>{b.nc.map((x) => <li key={x}>{x}</li>)}</ul></div>
      </section>
      <section><h2>Lỗi hay gặp</h2><dl>{b.loi.map(([t, m]) => <div key={t}><dt>{t}</dt><dd>{m}</dd></div>)}</dl></section>
      {b.sau && <section><h2>Hiểu sâu hơn</h2><p>{b.sau}</p></section>}
      <section className="tap"><h2>Bài tập</h2><p>{b.baiTap}</p>{b.dat && <><h3>Làm đạt khi</h3><ul>{b.dat.map((x) => <li key={x}>{x}</li>)}</ul></>}</section>
      {b.kt && <section><h2>Tự kiểm tra</h2>{b.kt.map((x, j) => <CauHoi key={x.hoi} x={x} so={j + 1} />)}</section>}
      {b.soTay && <section className="so-tay"><div><h2>Sổ tay cả khóa</h2><p>File PDF để in hoặc xem trên điện thoại: câu lệnh, chỗ hay sai, câu hỏi và đáp án của mọi bài.</p></div><a className="nut phu" href={'/api/tai?ma=' + b.soTay}>Tải sổ tay</a></section>}
    </article>
  )
}

const maTuHash = (ds) => { const m = window.location.hash.slice(1); return ds.some((x) => x.ma === m) ? m : null }

// Phần thưởng khi học xong cả khóa
function Thuong({ ma, con, so }) {
  if (!ma) return con > 0 ? <p className="nho thuong-cho">Học xong cả {so} bài, anh chị nhận mã giảm 100.000đ cho khóa tiếp theo.</p> : null
  return (
    <div className="thuong">
      <h2>Anh chị đã học xong khóa này</h2>
      {ma.daDung ? <p>Mã giảm giá {ma.ma} đã được dùng. Cảm ơn anh chị.</p>
        : <><p>Tặng anh chị mã giảm {tien(ma.soTien)} cho khóa tiếp theo:</p><div><b>{ma.ma}</b><NutChep chu={ma.ma} nhan="Chép mã" /></div><p className="nho">Dùng một lần, bằng chính tài khoản này. Nhập mã ở trang thanh toán. Không cộng với ưu đãi học viên cũ.</p></>}
    </div>
  )
}

function PhongHoc({ K, k, email, tienDo, conHoanTien, maGiam }) {
  const BAI = K.ds, so = BAI.length
  const [mg, setMg] = useState(maGiam || [])
  const [td, setTd] = useState(tienDo), [loi, setLoi] = useState('')
  const [ma, setMa] = useState(() => maTuHash(BAI) || (BAI.find((x) => !tienDo[x.ma]) || BAI[0]).ma)
  const [mo, setMo] = useState(false)
  useEffect(() => {
    const f = () => { const m = maTuHash(BAI); if (m) setMa(m) }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [BAI])
  const chon = (m) => { setMa(m); setMo(false); window.history.replaceState(null, '', '#' + m); window.scrollTo(0, 0) }
  const datXong = async (m, x) => {
    const cu = td; setLoi(''); setTd({ ...td, [m]: x })
    try { const r = await goi('xong', { ma: m, xong: x }); if (r.maGiam) setMg(r.maGiam) } catch (e) { setTd(cu); setLoi(e.message) }
  }
  const soXong = BAI.filter((x) => td[x.ma]).length
  return (
    <main className="rong phong">
      <aside>
        <p className="tien-do"><b>{soXong} trên {so} bài</b> đã xong</p>
        <div className="vach" aria-hidden="true"><i style={{ width: `${soXong / so * 100}%` }} /></div>
        {!laXemThu && <Thuong ma={mg.find((x) => x.tuKhoa === k)} con={so - soXong} so={so} />}
        {!laXemThu && <a className="ca-bo" href={'/api/tai?ma=' + K.tatCa}>{K.goi}</a>}
        {!laXemThu && conHoanTien && <p className="nho">Tải xuống thì không còn được hoàn tiền.</p>}
        <p className="nho ho-tro">Hỏi đáp khi học: {ZALO ? <a href={`https://zalo.me/${ZALO}`} target="_blank" rel="noreferrer">Zalo {ZALO}</a> : <a href={`mailto:${EMAIL}`}>{EMAIL}</a>}</p>
        <button className="nut phu mo-ds" aria-expanded={mo} onClick={() => setMo(!mo)}>{mo ? 'Đóng danh sách bài' : 'Mở danh sách bài'}</button>
        <nav className={mo ? 'mo-ra' : ''} aria-label="Danh sách bài">
          {K.nhom.map((n) => (
            <div key={n.ma}><h2>{n.ten}</h2>
              <ul>{BAI.filter((x) => K.cua(x) === n.ma).map((x) => (
                <li key={x.ma}><button aria-current={x.ma === ma ? 'true' : undefined} onClick={() => chon(x.ma)}>
                  <i className={td[x.ma] ? 'da' : ''} role="img" aria-label={td[x.ma] ? 'Đã xong' : 'Chưa xong'} /><span>{x.ten}</span><small>{phut(x.giay)}</small>
                </button></li>
              ))}</ul></div>
          ))}
        </nav>
      </aside>
      <div>
        {loi && <p className="loi" role="alert">{loi}</p>}
        <TrongBai key={ma} K={K} email={email} ma={ma} xong={td[ma]} datXong={datXong} chon={chon} conHoanTien={conHoanTien} />
      </div>
    </main>
  )
}

export default function Hoc() {
  const [t, setT] = useState(null), [loi, setLoi] = useState('')
  const [chua, setChua] = useState(false) // phần tài khoản chưa mở
  const [chonK, setChonK] = useState(khoaTuDiaChi)
  useEffect(() => { const f = () => { const x = khoaTuDiaChi(); if (x) setChonK(x) }; window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f) }, [])
  const mo3 = useKhoa3()?.moBan || !!t?.daMua3
  const k = chonK || [1, 2, 3].find((x) => t?.[KHOA[x].da]) || 1, K = KHOA[k], daCo = !!t?.[K.da]
  const doiKhoa = (x) => { window.history.replaceState(null, '', window.location.pathname + KHOA[x].vao); setChonK(x); window.scrollTo(0, 0) }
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
        <a href={K.trang} aria-label="Về trang giới thiệu khóa học"><span className="logo">TrudieLab<i>.</i></span></a>
        {t?.nguoi && <div className="ai"><span>{t.nguoi.ten}</span>{t.quanLy && <a href="/quan-ly/">Quản lý</a>}<button className="chu-nut" onClick={ra}>Đăng xuất</button></div>}
      </div></header>
      {t?.nguoi && !t.biKhoa && <div className="rong chon-khoa" role="group" aria-label="Chọn khóa học">{(mo3 ? [1, 2, 3] : [1, 2]).map((x) => <button key={x} type="button" aria-pressed={x === k} onClick={() => doiKhoa(x)}>{KHOA[x].ten}{!t[KHOA[x].da] && <small>Chưa mua</small>}</button>)}{!mo3 && <a href="/khoa-ke-toan/">AI cho kế toán<small>Sắp mở</small></a>}</div>}
      {!daCo && <div className="nen-soi"><Soi sang cao={.55} /></div>}
      {chua ? <main className="cua"><div className="form"><h3>Phần học đang tạm nghỉ</h3><p>Anh chị quay lại sau ít phút, hoặc <Zalo>nhắn Zalo {SDT}</Zalo>.</p><a className="nut chinh" href={K.trang + '#dang-ky'}>Tới trang đăng ký</a></div></main>
        : loi ? <main className="cua"><div className="form"><h3>Chưa mở được trang</h3><p>{loi}</p><button className="nut chinh" onClick={taiLai}>Thử lại</button></div></main>
        : !t ? <main className="cua"><p role="status">Đang mở</p></main>
          : !t.nguoi ? <CuaVao taiLai={taiLai} />
            : !daCo ? <ThanhToan key={k} k={k} taiLai={taiLai} biKhoa={t.biKhoa} />
              : <PhongHoc key={k} K={K} k={k} email={t.nguoi.email} maGiam={t.maGiam} tienDo={t.tienDo} conHoanTien={t[K.hoan]} />}
      {!daCo && <HoTro ngay />}
    </>
  )
}
