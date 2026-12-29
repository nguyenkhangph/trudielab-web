import { useEffect, useRef, useState } from 'react'
import BAI from './bai.json'
import { GIA_SOM, GIA_THUONG, GIAM, GIAM_KHACH_CU, NHOM, nhomCua, SO_SUAT } from './cau-hinh.js'
import { EMAIL, LINK_ZALO, SDT } from '../khoa-hoc/cau-hinh.js'
import { goi, tien } from '../chung/goi.js'
import ThanhKhoa, { KhoaKhac } from '../chung/ThanhKhoa.jsx'
import SoTay from '../chung/SoTay.jsx'
import DocThem from '../chung/DocThem.jsx'
import Soi from '../chung/Soi.jsx'
import HoTro from '../chung/HoTro.jsx'
import { BieuMau } from '../chung/DangNhap.jsx'

const TEP = import.meta.env.BASE_URL + 'khoa-video/'
const HOC = '/hoc/?khoa=video'
const phut = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const Logo = () => <span className="logo">TrudieLab<i>.</i></span>
const Phat = () => <svg className="phat" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z" /></svg>
const MAU = BAI.filter((b) => b.mau)
const THU = ['P01', 'P06']

// Ba video mẫu chạy không tiếng ở đầu trang. Máy đặt giảm chuyển động thì chỉ hiện ảnh.
function BaMau() {
  const o = useRef(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const v = [...o.current.querySelectorAll('video')]
    const xem = new IntersectionObserver((ds) => ds.forEach((d) => { if (d.isIntersecting) d.target.play().catch(() => {}); else d.target.pause() }), { threshold: .2 })
    v.forEach((x) => xem.observe(x))
    return () => xem.disconnect()
  }, [])
  return (
    <div className="ba-mau" ref={o} aria-hidden="true">
      {['buu_ta_meo', 'tra_sen', 'moc_nhien'].map((m) => <video key={m} data-nen="1" muted loop playsInline preload="none" poster={`${TEP}${m}.webp`} src={`${TEP}${m}.mp4`} />)}
    </div>
  )
}

function OMau({ b }) {
  const [chay, setChay] = useState(false), v = useRef(null)
  const bam = () => { setChay(true); v.current.play().catch(() => setChay(false)) }
  return (
    <li>
      <div className="o-mau">
        <video ref={v} playsInline controls={chay} preload="none" poster={`${TEP}${b.mau}.webp`} src={`${TEP}${b.mau}.mp4`} aria-label={`Video mẫu bài ${b.ten}`} onEnded={() => { setChay(false); v.current.load() }} />
        {!chay && <button type="button" onClick={bam} aria-label={`Xem video mẫu: ${b.ten}`}><span><Phat /></span></button>}
      </div>
      <b>{b.ten}</b><small>Bài {Number(b.ma.slice(1))}</small>
    </li>
  )
}

function XemThu() {
  const [ma, setMa] = useState('P01'), [chay, setChay] = useState(false), v = useRef(null)
  const bai = BAI.find((b) => b.ma === ma)
  const xem = (m) => {
    const c = v.current, nguon = `${TEP}xem-thu-${m}.mp4`
    if (!c.src.endsWith(nguon)) c.src = nguon
    else if (c.error) c.load()
    setMa(m); setChay(true)
    c.play().catch(() => { if (c.paused || c.error) setChay(false) })
  }
  return (
    <section id="xem-thu" className="rong xem-thu">
      <h2>Học thử 2 bài, không cần đăng&nbsp;ký</h2>
      <p className="dan">Trọn bài từ đầu tới cuối, đúng như trong khóa.</p>
      <div className="khung">
        <video ref={v} controls={chay} playsInline preload="none" src={`${TEP}xem-thu-P01.mp4`} poster={`${TEP}bia-${ma}.webp`} aria-label={`Bài học miễn phí: ${bai.ten}`} />
        {!chay && <button type="button" className="nut-phat" onClick={() => xem(ma)}><span><Phat />Xem miễn phí</span></button>}
      </div>
      <div className="hai-bai">
        {THU.map((m) => { const b = BAI.find((x) => x.ma === m); return (
          <button type="button" key={m} aria-pressed={m === ma} onClick={() => xem(m)}><Phat /><span><b>{b.ten}</b><small>{phut(b.giay)}. {b.kq}</small></span></button>
        ) })}
      </div>
    </section>
  )
}

const HOI = [
  ['Tôi chưa dựng video bao giờ, có theo được không?', 'Được. Năm bài Nền tảng đi từ mở tài khoản, viết lời, tạo cảnh, thu giọng tới ghép trong CapCut. Bài có thao tác thì quay thẳng màn hình, có phụ đề.'],
  ['Ngoài học phí có tốn thêm tiền không?', 'Có thể có. Khóa dùng bốn công cụ: Claude, Google Flow, ElevenLabs và CapCut. Tập thì dùng gói miễn phí trước, nhưng gói này giới hạn lượng dùng. Làm đều hoặc chạy quảng cáo thì cần một gói tạo hình và một gói giọng có quyền thương mại. Giá các gói hay đổi, anh chị xem ở trang chính thức của từng công cụ. Tiền này không nằm trong học phí.'],
  ['Mất bao lâu để học?', 'Cả 24 bài dài khoảng 1 giờ. Không cần xem hết: học 5 bài Nền tảng, rồi chọn dự án đúng ngành của mình.'],
  ['Video mẫu có đúng là làm bằng AI không?', 'Hình trong các video mẫu tạo bằng Google Flow, có video đi từ ảnh có sẵn. Riêng bài báo cáo số liệu là biểu đồ do Claude viết. Tên thương hiệu trong video là tên tự đặt để làm mẫu.'],
  ['Học bằng điện thoại được không?', 'Xem bài và chép câu lệnh trên điện thoại được. Phần tạo cảnh và ghép video thì nên dùng máy tính.'],
  ['Có chắc video làm ra sẽ bán được hàng không?', 'Không ai hứa trước được điều đó. Khóa dạy cách làm video rõ ý và đúng khách, cách đọc số liệu để biết nên sửa chỗ nào. Bán được bao nhiêu còn tùy món hàng, giá và cách chăm khách.'],
  ['Đã mua khóa AI cho người đi làm thì sao?', `Đăng nhập bằng tài khoản cũ, giá tự giảm thêm ${GIAM_KHACH_CU}. Hai khóa nằm chung một phòng học.`],
  ['Khi nào được hoàn tiền?', `Khi đủ cả ba điều kiện: trong 7 ngày từ lúc thanh toán, đã mở không quá 5 bài của khóa này, và chưa tải file nào của khóa này. Nhắn Zalo ${SDT} hoặc gửi email tới ${EMAIL} kèm mã đơn.`],
  ['Người dẫn trong video là ai?', 'Người dẫn và giọng đọc được tạo bằng AI. Nội dung và các bước do TrudieLab soạn và làm thử.'],
]

function DangKy({ ban }) {
  if (ban && !ban.moBan) return (
    <div className="form"><h3>Sắp mở bán</h3><p>TrudieLab đang đưa nốt bài lên phòng học. Trong lúc chờ, anh chị xem trước 2 bài miễn phí, hoặc nhắn Zalo để được báo khi mở.</p>
      <a className="nut chinh" href={LINK_ZALO} target="_blank" rel="noreferrer">Nhắn Zalo {SDT}</a><a className="nut phu" href="#xem-thu">Xem 2 bài miễn phí</a></div>
  )
  return <BieuMau kieu="dang-ky" tieuDe="Tạo tài khoản học" nut="Tạo tài khoản và tiếp tục" xong={() => { window.location.href = HOC }}
    cuoi={<><p>Bước này chưa trả tiền. Đã có tài khoản thì <a href={HOC}>đăng nhập</a>.</p>
      <p className="nho">Bấm tạo tài khoản là anh chị đồng ý với <a href="/chinh-sach/">điều khoản và chính sách bảo mật</a>.</p></>} />
}

export default function KhoaVideo() {
  const [ban, setBan] = useState(null)
  useEffect(() => { goi('san-sang').then((x) => setBan(x.khoa2 || { moBan: false })).catch(() => setBan({ moBan: false })) }, [])
  useEffect(() => {
    const cuon = () => location.hash.length > 1 && document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
    cuon(); document.fonts?.ready.then(() => { if (scrollY > 0) cuon() })
    // Mỗi lúc chỉ một video có tiếng
    const mot = (e) => { if (!e.target.dataset.nen) document.querySelectorAll('video:not([data-nen])').forEach((v) => v !== e.target && v.pause()) }
    document.addEventListener('play', mot, true)
    return () => document.removeEventListener('play', mot, true)
  }, [])
  const gia = ban?.gia ? tien(ban.gia) : GIA_SOM, hetSuat = ban?.suatCon === 0, dong = ban && !ban.moBan
  const nutMua = dong ? 'Sắp mở bán' : `Đăng ký ${gia}`
  return (
    <>
      <header className="dau"><div className="rong">
        <a href="/" aria-label="Về trang chủ TrudieLab"><Logo /></a>
        <nav aria-label="Trong trang"><a href="#mau">Video mẫu</a><a href="#xem-thu">Học thử</a><a href="#bai-hoc">24 bài học</a><a href="#hoi-dap">Hỏi đáp</a></nav>
        <a className="vao" href={HOC}>Vào học</a>
        <a className="nut chinh gon" href="#dang-ky">{nutMua}</a>
      </div></header>
      <ThanhKhoa dang={2} />
      <main>
        <section className="mo-khoa mo-video">
          <Soi sang cao={.5} />
          <div className="mo rong">
            <div>
              <h1>Tự làm video bán hàng bằng AI</h1>
              <p className="lon">24 bài ngắn, chỉ từng bước: Claude viết lời, Google Flow tạo hình, ElevenLabs đọc, CapCut ghép lại. Không cần máy quay, không cần diễn viên, không cần biết dựng phim.</p>
              <div className="hang"><a className="nut sang to" href="#xem-thu"><Phat />Học thử 2 bài</a><a className="nut chinh to" href="#dang-ky">{nutMua}</a></div>
              <p className="duoi-nut">Ba video trong hình là bài thực hành của khóa.</p>
            </div>
            <BaMau />
          </div>
        </section>

        <section id="mau" className="nen"><div className="rong">
          <h2>{MAU.length} video mẫu, học bài nào làm được bài&nbsp;đó</h2>
          <p className="dan">Bấm vào để xem có tiếng. Tên thương hiệu trong video là tên tự đặt để làm mẫu.</p>
          <ul className="luoi-mau">{MAU.map((b) => <OMau key={b.ma} b={b} />)}</ul>
        </div></section>

        <XemThu />

        <section id="bai-hoc" className="nen"><div className="rong">
          <h2>24 bài, khoảng 1 tiếng</h2>
          <p className="dan">Học 5 bài Nền tảng trước, rồi chọn dự án đúng việc của mình. Bấm vào bài để xem bên trong có gì.</p>
          <div className="bon-phan">{NHOM.map((n) => (
            <div key={n.ma}>
              <h3>{n.ten}</h3><p>{n.cho}</p>
              {BAI.filter((b) => nhomCua(b) === n.ma).map((b) => (
                <details key={b.ma}><summary><span>{b.ten}{THU.includes(b.ma) && <em>Miễn phí</em>}</span><small>{phut(b.giay)}</small></summary>
                  <div><p><b>Kết quả:</b> {b.kq}.</p><ul>{b.cb.map((x) => <li key={x}>{x}</li>)}</ul><p><b>Mẹo ít người biết:</b> {b.nc.join('. ').replace(/\?\./g, '?')}.</p></div>
                </details>
              ))}
            </div>
          ))}</div>
        </div></section>

        <section className="rong nhan-gi">
          <h2>Học xong mang về được gì</h2>
          <dl>
            <div><dt>Phiếu câu lệnh cho cả 24 bài</dt><dd>File Word. Chép vào Claude hoặc Google Flow, thay phần trong ngoặc vuông bằng món hàng của mình.</dd></div>
            <div><dt>Cách giữ sản phẩm không bị AI vẽ sai</dt><dd>Nhãn đúng từng chữ, đủ nút, đủ túi, đúng phòng. Kèm bước kiểm tra trước khi đăng.</dd></div>
            <div><dt>Một skill Claude viết kịch bản theo cách của mình</dt><dd>Lần sau chỉ đưa tên món hàng.</dd></div>
            <div><dt>Bốn câu tự soi về nhãn AI và bản quyền</dt><dd>Để biết chỗ mà tra trước khi đăng hoặc chạy quảng cáo. Phần này không thay cho tư vấn pháp lý.</dd></div>
          </dl>
        </section>

        <SoTay k={2} />

        <section className="nen"><div className="rong nguoi">
          <img src={`${import.meta.env.BASE_URL}khoa-hoc/khang.webp`} alt="Phạm Nguyên Khang" width="132" height="132" loading="lazy" />
          <div><h2>Người soạn khóa&nbsp;học</h2>
            <p>Phạm Nguyên Khang, kỹ sư, đồng sáng lập TrudieLab. Cảnh hỏng, câu lệnh sai trong lúc làm cũng được đưa vào bài, để anh chị khỏi mất lượt tạo cho cùng một lỗi.</p>
            <p><a href="https://www.phamnguyenkhang.space" target="_blank" rel="noreferrer">phamnguyenkhang.space</a></p></div>
        </div></section>

        <section id="dang-ky" className="gia"><Soi cao={.55} /><div className="rong">
          <div>
            <h2>Học phí trả một lần</h2>
            {!hetSuat && <p className="gia-cu"><s aria-label={`Giá thường ${GIA_THUONG}`}>{GIA_THUONG}</s><em>Giảm {GIAM}</em></p>}
            <p className="so">{gia}</p>
            {!hetSuat && <p className="lon">Cho {SO_SUAT} người mua đầu tiên{ban?.suatCon > 0 && ban.suatCon <= SO_SUAT * .8 ? `, còn ${ban.suatCon} suất` : ''}. Sau đó là giá thường {GIA_THUONG}.</p>}
            <ul>
              <li>24 video bài học, có phụ đề</li>
              <li>Phiếu câu lệnh của cả 24 bài</li>
              <li>Đã học khóa AI cho người đi làm: giảm thêm {GIAM_KHACH_CU}</li>
              <li>Hỏi đáp miễn phí qua Zalo {SDT}</li>
              <li id="hoan-tien">Hoàn tiền trong 7 ngày, nếu mở chưa quá 5 bài và chưa tải phiếu</li>
            </ul>
          </div>
          <DangKy ban={ban} />
        </div></section>

        <section id="hoi-dap" className="rong hoi"><h2>Hỏi đáp</h2><div>{HOI.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
        <DocThem k={2} />
        <KhoaKhac dang={2} />
      </main>
      <footer className="rong">
        <Logo /><p><a href="/khoa-hoc/">Khóa AI cho người đi làm</a></p><p><a href="/khoa-ke-toan/">Khóa AI cho kế toán</a></p>
        <p><a href={LINK_ZALO} target="_blank" rel="noreferrer">Zalo {SDT}</a></p><p><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p><p><a href="/chinh-sach/">Điều khoản và bảo mật</a></p>
        <p className="nho">Khóa học độc lập, không liên kết với Anthropic, Google, ElevenLabs hay CapCut.</p>
      </footer>
      <HoTro an="#dang-ky" nutChinh={<a className="nut chinh" href="#dang-ky">{nutMua}</a>} />
    </>
  )
}
