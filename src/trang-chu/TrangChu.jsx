import { useEffect, useRef, useState } from 'react'
import BaoGia from './BaoGia.jsx'
import Soi from '../chung/Soi.jsx'
import { GIAI, HE_THONG, KINH_NGHIEM_TRUC, VAI_TRO_TRUC, WEB } from './du-lieu.js'
import HoTro from '../chung/HoTro.jsx'
import { EMAIL, GIA_SOM, GIA_THUONG, LINK_ZALO, SDT } from '../khoa-hoc/cau-hinh.js'
import * as V from '../khoa-video/cau-hinh.js'
import { MenuKhoa } from '../chung/ThanhKhoa.jsx'

const A = '/trang-chu/', Z = LINK_ZALO
const Logo = () => <span className="logo">TrudieLab<i>.</i></span>
const Ngoai = (p) => <a target="_blank" rel="noreferrer" {...p} />

// Máy tính: video demo tự chạy không tiếng khi cuộn tới. Điện thoại hoặc máy tiết kiệm dữ liệu: bấm mới chạy.
function VideoDemo({ h }) {
  const v = useRef(null)
  useEffect(() => {
    if (!matchMedia('(min-width: 960px) and (hover: hover) and (prefers-reduced-motion: no-preference)').matches || navigator.connection?.saveData) return
    const c = v.current; let tu = false // chỉ tự dừng nếu chính trang đã tự chạy
    const o = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && c.paused && !c.dataset.dung) { c.muted = true; tu = true; c.play().catch(() => {}) }
      else if (!e.isIntersecting && tu && !c.paused) { tu = false; c.pause() }
    }, { threshold: .55 })
    o.observe(c)
    return () => o.disconnect()
  }, [])
  return <video ref={v} controls playsInline preload="none" poster={`${A}bia-${h.ma}.webp`} aria-label={`Video demo: ${h.ten}`}><source src={`${A}${h.ma}.mp4`} type="video/mp4" /></video>
}

function HeThong() {
  const [chon, setChon] = useState('nh'), h = HE_THONG.find((x) => x.ma === chon), khung = useRef(null)
  const doi = (ma) => { setChon(ma); if (innerWidth < 960) khung.current.scrollIntoView({ block: 'start' }) }
  return (
    <div className="chonbai">
      <ul className="ds">{HE_THONG.map((x) => (
        <li key={x.ma} className={x.ma === chon ? 'dang' : ''}>
          <button type="button" aria-pressed={x.ma === chon} onClick={() => doi(x.ma)}><span>{x.ten}<small>{x.khach}</small></span></button>
        </li>))}
      </ul>
      <div ref={khung} className="ht">
        <div className="khung"><VideoDemo key={h.ma} h={h} /></div>
        <p className="nho">Video demo {h.giay} giây, dùng số liệu ví dụ để giữ kín thông tin khách hàng.</p>
        <dl className="ba" key={h.ma}>
          <div><dt>Trước đó</dt><dd>{h.vande}</dd></div>
          <div><dt>Cách làm</dt><dd>{h.cach}</dd></div>
          <div><dt>Thay đổi</dt><dd>{h.kq}</dd></div>
        </dl>
      </div>
    </div>
  )
}

function Website() {
  const [het, setHet] = useState(false)
  return (
    <>
      <ul className="web">{(het ? WEB : WEB.slice(0, 8)).map(([ma, ten, mota, url]) => (
        <li key={ma}><Ngoai href={url}><span className="anh-web"><img src={`${A}web-${ma}.webp`} alt="" loading="lazy" width="1080" height="608" /></span><b>{ten}</b><span>{mota}</span></Ngoai></li>))}
      </ul>
      <div className="hang">
        {!het && <button type="button" className="nut phu" onClick={() => setHet(true)}>Xem thêm {WEB.length - 8} website</button>}
        <Ngoai className="nut phu" href="https://www.phamnguyenkhang.space/uxui">Các dự án thiết kế khác</Ngoai>
      </div>
    </>
  )
}

// Thanh đầu trang trong suốt khi còn ở trên nền tối
function useQuaDau() {
  const [qua, setQua] = useState(false)
  useEffect(() => {
    const f = () => setQua(scrollY > 24)
    f(); addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])
  return qua
}

const KHOA = [
  { trang: '/khoa-hoc/', ten: 'AI cho người đi làm', anh: '/khoa-hoc/the-khoa.webp', mo: '30 video, mỗi bài xong một việc văn phòng: báo giá, công văn, đối chiếu công nợ, tính giá bán.', gia: GIA_SOM, thuong: GIA_THUONG, nut: 'Xem khóa và 2 bài miễn phí' },
  { trang: '/khoa-video/', ten: 'Làm video AI với Claude', anh: '/khoa-video/the-khoa.webp', mo: '24 bài tự làm video bán hàng, không cần máy quay, không cần diễn viên.', gia: V.GIA_SOM, thuong: V.GIA_THUONG, nut: 'Xem video mẫu và 2 bài miễn phí' },
  { trang: '/khoa-ke-toan/', ten: 'AI cho kế toán', anh: '/khoa-ke-toan/the-khoa.webp', mo: '10 bài tự soát bảng kê thuế và báo cáo tài chính trước khi gửi sếp.', sapMo: true, nut: 'Xem 10 bài và học thử' },
]

export default function TrangChu() {
  const qua = useQuaDau()
  return (
    <>
      <header className={'dau tren-toi' + (qua ? ' qua' : '')}>
        <div className="rong">
          <a href="#dau-trang" aria-label="TrudieLab, lên đầu trang"><Logo /></a>
          <nav aria-label="Trong trang">
            <a href="#he-thong">Hệ thống AI</a>
            <a href="#website">Website</a>
            <a href="#nguoi-lam">Về chúng tôi</a>
          </nav>
          <MenuKhoa />
          <Ngoai className="nut chinh gon" href={Z}>Nhắn Zalo</Ngoai>
        </div>
      </header>

      <main id="dau-trang">
        <section className="man-dau">
          <Soi kieu="go" />
          <div className="rong mo-dau">
          <div>
            <h1><span>AI làm phần lặp lại.</span> <span>Bạn giữ quyền duyệt.</span></h1>
            <p className="lon">TrudieLab xây hệ thống AI, làm website và dạy dùng AI cho doanh nghiệp vừa và nhỏ. Ví dụ bên dưới: AI đọc tin nhắn, tra kho, soạn sẵn báo giá. Bạn xem lại rồi bấm gửi.</p>
            <div className="hang">
              <Ngoai className="nut sang" href={Z}>Kể việc của bạn qua Zalo</Ngoai>
              <a className="nut vien" href="#he-thong">Xem việc đã làm</a>
            </div>
          </div>
          <div data-roi="" />
          </div>
          <div className="rong thu" role="region" aria-label="Báo giá chạy thử">
          <BaoGia />
          <p className="nho">Bạn thử đổi chiết khấu rồi bấm duyệt. Số liệu ở đây là ví dụ.</p>
          </div>
        </section>

        <section className="nen" id="he-thong">
          <div className="rong">
            <h2>Hệ thống AI cho từng việc cụ thể</h2>
            <p className="dan">Trước khi làm, hai bên thống nhất từng bước: việc nào AI làm, việc nào người làm. Chi tiền, hoàn tiền hay gửi báo giá đều có người duyệt.</p>
            <HeThong />
          </div>
        </section>

        <section className="rong khoi" id="website">
          <h2>Website cho doanh nghiệp trong và ngoài nước</h2>
          <p className="dan">Trang giới thiệu công ty, bán hàng, nhà hàng, bất động sản. Bấm vào ảnh để mở trang đang chạy.</p>
          <Website />
        </section>

        <section className="day" id="khoa-hoc" aria-labelledby="day-h">
          <Soi cao={.62} />
          <div className="rong">
            <h2 id="day-h">Ba khóa học dùng AI vào việc thật</h2>
            <p className="dan">Bài ngắn bằng tiếng Việt, có câu lệnh và file mẫu để làm theo.</p>
            <ul className="ba-khoa">{KHOA.map((k) => (
              <li key={k.trang}><a href={k.trang}>
                <img src={k.anh} alt="" loading="lazy" width="640" height="360" />
                <h3>{k.ten}{k.sapMo && <small>Sắp mở</small>}</h3>
                <p>{k.mo}</p>
                <p className="gia-khoa">{k.gia ? <><b>{k.gia}</b> <s aria-label={`Giá thường ${k.thuong}`}>{k.thuong}</s></> : <b>Chưa mở bán</b>}</p>
                <span className="xem">{k.nut}</span>
              </a></li>
            ))}</ul>
          </div>
        </section>

        <section className="rong khoi cach-lam">
          <h2>Cách làm việc</h2>
          <ol>
            <li><b>Nghe việc</b><p>Bạn kể việc đang tốn thời gian nhất, gửi vài ví dụ thật đã che thông tin riêng.</p></li>
            <li><b>Thống nhất cách làm</b><p>Vẽ ra từng bước: AI làm gì, ai duyệt, dữ liệu nằm ở đâu.</p></li>
            <li><b>Chạy thử</b><p>Dùng số liệu ví dụ trước, rồi thử trên một phần việc thật để đo kết quả.</p></li>
            <li><b>Bàn giao</b><p>Hướng dẫn người trong đội dùng và sửa những chỗ cơ bản.</p></li>
          </ol>
        </section>

        <section className="rong khoi" id="nguoi-lam">
          <div className="khang">
            <img src={`${A}khang.webp`} alt="Phạm Nguyên Khang" width="768" height="1024" loading="lazy" />
            <div>
              <h2>Phạm Nguyên Khang</h2>
              <p className="vai">Đồng sáng lập TrudieLab, phụ trách kỹ thuật</p>
              <p>Khang học Khoa học máy tính tại Đại học Óbuda, Hungary, và có hơn 3 năm làm website, UX/UI cho khách ở Việt Nam, Singapore, Đức, Mỹ. Ở TrudieLab, Khang trực tiếp thiết kế và xây các hệ thống AI, website và soạn khóa học.</p>
              <p><Ngoai href="https://www.phamnguyenkhang.space">phamnguyenkhang.space</Ngoai></p>
              <h3>Giải thưởng</h3>
              <ul className="giai">{GIAI.map(([nam, ten, chu, url]) => <li key={nam + ten}><span>{nam}</span><p><b>{url ? <Ngoai href={url}>{ten}</Ngoai> : ten}</b>{chu}</p></li>)}</ul>
            </div>
          </div>
          <div className="khang truc">
            <img src={`${A}truc.webp`} alt="Trudie (Ms. Trúc)" width="640" height="1147" loading="lazy" />
            <div>
              <h2>Trudie (Ms. Trúc)</h2>
              <p className="vai">Sáng lập và CEO TrudieLab, phụ trách kinh doanh</p>
              <p>Trúc có khoảng 10 năm kinh nghiệm trong kinh doanh, xây dựng thương hiệu và phát triển doanh nghiệp.</p>
              <h3>Kinh nghiệm</h3>
              <ul className="giai">{KINH_NGHIEM_TRUC.map(([nam, chu]) => <li key={nam}><span>{nam}</span><p>{chu}</p></li>)}</ul>
              <h3>Vai trò tại TrudieLab</h3>
              <ul className="vai-tro">{VAI_TRO_TRUC.map((v) => <li key={v}>{v}</li>)}</ul>
            </div>
          </div>
        </section>

        <section className="lien-he" id="lien-he">
          <Soi cao={.5} />
          <div className="rong">
            <h2>Việc nào đang tốn thời&nbsp;gian của bạn&nbsp;nhất?</h2>
            <p>Nhắn vài dòng là đủ: bạn làm ngành gì, việc đó đang làm thế nào, mỗi ngày mất bao lâu.</p>
            <dl>
              <div><dt>Zalo, điện thoại</dt><dd><Ngoai href={Z}>{SDT}</Ngoai></dd></div>
              <div><dt>Email</dt><dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
            </dl>
          </div>
        </section>
      </main>

      <footer className="rong">
        <Logo />
        <a href="/khoa-hoc/">AI cho người đi làm</a><a href="/khoa-video/">Làm video AI</a><a href="/khoa-ke-toan/">AI cho kế toán</a><a href="/hoc/">Vào học</a><a href="/chinh-sach/">Điều khoản và bảo mật</a>
        <p className="nho">© 2026 TrudieLab</p>
      </footer>
      <HoTro />
    </>
  )
}
