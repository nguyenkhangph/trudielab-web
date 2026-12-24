import { useEffect, useRef, useState } from 'react'
import BaoGia from './BaoGia.jsx'
import Soi from '../chung/Soi.jsx'
import { GIAI, HE_THONG, WEB } from './du-lieu.js'
import { EMAIL, GIA_SOM, GIA_THUONG, NGAY_MO_BAN, SO_SUAT, ZALO } from '../khoa-hoc/cau-hinh.js'

const A = '/trang-chu/', Z = `https://zalo.me/${ZALO}`, SDT = ZALO.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3')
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
          <button type="button" aria-pressed={x.ma === chon} onClick={() => doi(x.ma)}><span>{x.ten}<small>{x.khach}</small></span>{x.chay && <em>Đang chạy</em>}</button>
        </li>))}
      </ul>
      <div ref={khung} className="ht">
        <div className="khung"><VideoDemo key={h.ma} h={h} /></div>
        <p className="nho">Video demo {h.giay} giây, dùng dữ liệu giả lập để giữ kín thông tin khách hàng.</p>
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
        <Ngoai className="nut phu" href="https://www.phamnguyenkhang.space/uxui">Các dự án UX/UI khác</Ngoai>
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
            <a href="#nguoi-lam">Người làm</a>
          </nav>
          <a className="vao" href="/khoa-hoc/">Khóa học</a>
          <Ngoai className="nut chinh gon" href={Z}>Nhắn Zalo</Ngoai>
        </div>
      </header>

      <main id="dau-trang">
        <section className="man-dau">
          <Soi kieu="go" />
          <div className="rong mo-dau">
          <div>
            <h1><span>AI làm phần lặp lại.</span> <span>Bạn giữ quyền duyệt.</span></h1>
            <p className="lon">TrudieLab xây hệ thống AI, làm website và dạy dùng AI cho doanh nghiệp vừa và nhỏ.</p>
            <div className="hang">
              <Ngoai className="nut sang" href={Z}>Kể việc của bạn qua Zalo</Ngoai>
              <a className="nut vien" href="#he-thong">Xem việc đã làm</a>
            </div>
          </div>
          <div data-roi="" />
          </div>
          <div className="rong thu" role="region" aria-label="Báo giá chạy thử">
          <BaoGia />
          <p className="nho">Bạn thử đổi chiết khấu rồi bấm duyệt. Số liệu là giả lập, luồng này lấy từ hệ thống báo giá bên dưới.</p>
          </div>
        </section>

        <section className="nen" id="he-thong">
          <div className="rong">
            <h2>Hệ thống AI cho từng việc cụ thể</h2>
            <p className="dan">Trước khi xây, hai bên thống nhất luồng xử lý trên sơ đồ. Những bước chi tiền, hoàn tiền hay gửi báo giá đều có người duyệt.</p>
            <HeThong />
          </div>
        </section>

        <section className="rong khoi" id="website">
          <h2>Website cho doanh nghiệp trong và ngoài nước</h2>
          <p className="dan">Thiết kế và xây dựng trên WordPress, Shopify, Webflow hoặc viết riêng. Bấm vào ảnh để mở trang đang chạy.</p>
          <Website />
        </section>

        <section className="day" aria-labelledby="day-h">
          <Soi cao={.62} />
          <div className="rong">
            <div>
              <h2 id="day-h">Khóa học: AI cho người đi làm</h2>
              <p>30 video ngắn, mỗi bài làm xong một việc như báo giá, công văn, đối chiếu công nợ, bài đăng, tính giá bán. Có phiếu bài học, câu lệnh và file mẫu để làm theo.</p>
              <p>{GIA_SOM} cho {SO_SUAT} người đầu, sau đó {GIA_THUONG}. Mở bán ngày {NGAY_MO_BAN}.</p>
              <div className="hang"><a className="nut sang" href="/khoa-hoc/">Xem khóa học và 2 bài miễn phí</a></div>
            </div>
            <a href="/khoa-hoc/" tabIndex={-1} aria-hidden="true"><img src="/khoa-hoc/ban-gon.webp" alt="" loading="lazy" /></a>
          </div>
        </section>

        <section className="rong khoi cach-lam">
          <h2>Cách làm việc</h2>
          <ol>
            <li><b>Nghe việc</b><p>Bạn kể việc đang tốn thời gian nhất, gửi vài ví dụ thật đã che thông tin riêng.</p></li>
            <li><b>Vẽ luồng</b><p>Thống nhất từng bước trên sơ đồ: AI làm gì, ai duyệt, dữ liệu nằm ở đâu.</p></li>
            <li><b>Chạy thử</b><p>Dùng dữ liệu giả lập trước, rồi thử trên một phần việc thật để đo kết quả.</p></li>
            <li><b>Bàn giao</b><p>Hướng dẫn người trong đội dùng và sửa những chỗ cơ bản.</p></li>
          </ol>
        </section>

        <section className="rong khoi" id="nguoi-lam">
          <div className="khang">
            <img src={`${A}khang.webp`} alt="Phạm Nguyên Khang" width="768" height="1024" loading="lazy" />
            <div>
              <h2>Phạm Nguyên Khang</h2>
              <p className="vai">Sáng lập, phụ trách kỹ thuật</p>
              <p>Khang học Khoa học máy tính tại Đại học Óbuda, Hungary, và có hơn 3 năm làm website, UX/UI cho khách ở Việt Nam, Singapore, Đức, Mỹ. Ở TrudieLab, Khang trực tiếp thiết kế và xây các hệ thống AI, website và soạn khóa học.</p>
              <p><Ngoai href="https://www.phamnguyenkhang.space">phamnguyenkhang.space</Ngoai></p>
              <h3>Giải thưởng</h3>
              <ul className="giai">{GIAI.map(([nam, ten, chu, url]) => <li key={nam + ten}><span>{nam}</span><p><b>{url ? <Ngoai href={url}>{ten}</Ngoai> : ten}</b>{chu}</p></li>)}</ul>
            </div>
          </div>
          <div className="truc">
            <img src={`${A}truc.webp`} alt="Trudie (Trúc)" width="640" height="1147" loading="lazy" />
            <div><h3>Trudie (Trúc)</h3><p className="vai">CEO, phụ trách kinh doanh</p><p>Trúc làm việc với khách hàng về mục tiêu, gói dịch vụ và hình ảnh thương hiệu, để phần kỹ thuật giải đúng bài toán kinh doanh.</p></div>
          </div>
        </section>

        <section className="nen">
          <div className="rong tu-lam">
            <div className="khung"><img src={`${A}hearthmarket.webp`} alt="Màn hình Hearthmarket: ngôi làng pixel với các dân làng là AI" loading="lazy" width="1280" height="720" /></div>
            <div>
              <h2>Hearthmarket, sản phẩm tự làm</h2>
              <p>Một ngôi làng pixel có nền kinh tế tự vận hành. Mỗi dân làng là một AI có tài khoản riêng và tự mua bán. Đây là nơi chúng tôi thử cách nhiều AI làm việc cùng nhau.</p>
              <div className="hang"><Ngoai className="nut phu" href="https://www.hearthmarket.space/">Chơi thử</Ngoai></div>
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
        <a href="/khoa-hoc/">Khóa học</a><a href="/hoc/">Vào học</a>
        <p className="nho">© 2026 TrudieLab</p>
      </footer>
    </>
  )
}
