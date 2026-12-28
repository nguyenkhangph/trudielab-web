import { useEffect, useRef, useState } from 'react'
import BAI from './bai.json'
import { EMAIL, LINK_ZALO, SDT } from '../khoa-hoc/cau-hinh.js'
import ThanhKhoa, { KhoaKhac } from '../chung/ThanhKhoa.jsx'
import Soi from '../chung/Soi.jsx'
import HoTro from '../chung/HoTro.jsx'

// Khóa chưa mở bán: trang này chỉ giới thiệu, cho xem bài 1 và nhận người muốn được báo. Chưa có giá, chưa nối thanh toán.
const TEP = import.meta.env.BASE_URL + 'khoa-ke-toan/'
const phut = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const Logo = () => <span className="logo">TrudieLab<i>.</i></span>
const Phat = () => <svg className="phat" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z" /></svg>
const Zalo = ({ children, className }) => <a className={className} href={LINK_ZALO} target="_blank" rel="noreferrer">{children}</a>
const BAI_1 = BAI.find((b) => b.so === 1)
const NHOM = [
  { ten: 'Chuẩn bị', cho: 'Chỉnh Claude một lần, che dữ liệu công ty.', bai: [0, 2] },
  { ten: 'Đối chiếu bảng kê thuế', cho: 'Bảng của công ty với bảng tải từ trang thuế.', bai: [3, 4] },
  { ten: 'Soát báo cáo tài chính', cho: 'Báo cáo, sổ cái, tờ khai, số năm trước.', bai: [1, 5, 6, 7, 8] },
  { ten: 'Gửi sếp', cho: 'Kiểm lại lời AI, viết giải trình, có danh sách tự soát.', bai: [9, 10] },
]

function PhimDau() {
  const v = useRef(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const x = new IntersectionObserver(([d]) => { if (d.isIntersecting) d.target.play().catch(() => {}); else d.target.pause() }, { threshold: .2 })
    x.observe(v.current)
    return () => x.disconnect()
  }, [])
  return <video ref={v} className="phim" data-nen="1" muted loop playsInline preload="none" poster={`${TEP}dau.webp`} src={`${TEP}dau.mp4`} aria-hidden="true" />
}

function XemThu() {
  const [chay, setChay] = useState(false), v = useRef(null)
  const xem = () => { setChay(true); if (v.current.error) v.current.load(); v.current.play().catch(() => { if (v.current.paused) setChay(false) }) }
  return (
    <section id="xem-thu" className="rong xem-thu">
      <h2>Xem miễn phí bài&nbsp;1</h2>
      <p className="dan">Trọn bài, dài {phut(BAI_1.giay)}, không cần đăng ký.</p>
      <div className="khung">
        <video ref={v} controls={chay} playsInline preload="none" src={`${TEP}xem-thu-1.mp4`} poster={`${TEP}bia-1.webp`} aria-label={`Bài học miễn phí: ${BAI_1.ten}`} />
        {!chay && <button type="button" className="nut-phat" onClick={xem}><span><Phat />Xem miễn phí</span></button>}
      </div>
    </section>
  )
}

const HOI = [
  ['Khi nào khóa mở?', 'TrudieLab chưa chốt ngày và học phí. Nhắn Zalo, khi mở sẽ có người báo lại.'],
  ['Chưa dùng AI bao giờ thì học được không?', <>Được. Bài 0 chỉ cách tạo tài khoản, bật đúng nút và viết câu mở đầu. Muốn quen tay với các việc văn phòng khác thì xem thêm khóa <a href="/khoa-hoc/">AI cho người đi làm</a>.</>],
  ['Đưa số liệu công ty lên AI có an toàn không?', 'Bài 0 chỉ chỗ tắt việc dùng cuộc trò chuyện để huấn luyện AI. Bài 2 dạy cách che tên công ty, tên đối tác và mã số thuế trước khi đưa lên. Trước đó vẫn phải hỏi quy định của công ty mình.'],
  ['Khóa có thay kế toán trưởng hay kiểm toán không?', 'Không. Khóa dạy cách tự soát để thấy chỗ lệch sớm hơn. Cách kê khai, sửa bút toán thì theo văn bản đang áp dụng và hỏi người chịu trách nhiệm chuyên môn.'],
  ['Cần phần mềm gì?', 'Excel và một tài khoản Claude. Số liệu xuất từ phần mềm kế toán ra Excel là dùng được.'],
  ['Số liệu trong bài là thật hay giả?', 'Giả lập, của một công ty mẫu, dùng xuyên suốt cả 10 bài. Màn hình Claude trả lời là quay thật trên số liệu đó. Riêng hai màn hình cài đặt ở bài 0 là hình minh họa.'],
]

export default function KhoaKeToan() {
  useEffect(() => {
    const cuon = () => location.hash.length > 1 && document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
    cuon(); document.fonts?.ready.then(() => { if (scrollY > 0) cuon() })
  }, [])
  return (
    <div className="trang-ke-toan">
      <header className="dau"><div className="rong">
        <a href="/" aria-label="Về trang chủ TrudieLab"><Logo /></a>
        <nav aria-label="Trong trang"><a href="#xem-thu">Học thử</a><a href="#bai-hoc">10 bài học</a><a href="#hoi-dap">Hỏi đáp</a></nav>
        <Zalo className="nut chinh gon">Báo tôi khi mở</Zalo>
      </div></header>
      <ThanhKhoa dang={3} />
      <main>
        <section className="mo-khoa mo-ke-toan">
          <Soi sang cao={.5} />
          <div className="mo rong">
            <div>
              <h1>Tự soát báo cáo trước khi sếp&nbsp;soát</h1>
              <p className="lon">10 bài ngắn dùng Claude để đối chiếu bảng kê thuế, tìm chỗ lệch trong báo cáo tài chính và viết giải trình. Làm trên file Excel, có câu lệnh sẵn.</p>
              <div className="hang"><a className="nut sang to" href="#xem-thu"><Phat />Xem miễn phí bài 1</a><Zalo className="nut chinh to">Báo tôi khi mở</Zalo></div>
              <p className="duoi-nut">Khóa sắp mở, chưa nhận đăng ký.</p>
            </div>
            <PhimDau />
          </div>
        </section>

        <XemThu />

        <section id="bai-hoc" className="nen"><div className="rong">
          <h2>10 bài và một bài chuẩn bị, mỗi bài khoảng 2&nbsp;phút</h2>
          <p className="dan">Cả khóa dùng chung số liệu của một công ty mẫu. Bấm vào bài để xem bên trong có gì.</p>
          <div className="bon-phan cap-bai">{NHOM.map((n) => (
            <div key={n.ten}><h3>{n.ten}</h3><p>{n.cho}</p>
              {n.bai.map((so) => { const b = BAI.find((x) => x.so === so); return (
                <details key={so}><summary><span>Bài {so}. {b.ten}{so === 1 && <em>Miễn phí</em>}</span><small>{phut(b.giay)}</small></summary>
                  <div><ul>{b.cb.map((x) => <li key={x}>{x}</li>)}</ul></div>
                </details>
              ) })}
            </div>
          ))}</div>
        </div></section>

        <section className="rong nhan-gi">
          <h2>Kèm theo khóa</h2>
          <dl>
            <div><dt>7 file Excel mẫu</dt><dd>Hai bảng kê thuế, báo cáo hai năm, sổ cái, tờ khai. Lỗi đã cài sẵn để tập tìm.</dd></div>
            <div><dt>File che dữ liệu</dt><dd>Dán bảng kê vào, tên và mã số thuế đổi thành mã. Có ô kiểm số dòng và tổng tiền.</dd></div>
            <div><dt>Danh sách soát, bản Word</dt><dd>19 câu kiểm để in ra, đánh dấu trước khi gửi sếp.</dd></div>
            <div><dt>Câu lệnh của từng bài</dt><dd>Chép vào Claude, thay file mẫu bằng file của mình.</dd></div>
          </dl>
        </section>

        <section id="hoi-dap" className="rong hoi"><h2>Hỏi đáp</h2><div>{HOI.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
        <KhoaKhac dang={3} />
      </main>
      <footer className="rong">
        <Logo /><p><a href="/khoa-hoc/">Khóa AI cho người đi làm</a></p><p><a href="/khoa-video/">Khóa Làm video AI</a></p>
        <p><Zalo>Zalo {SDT}</Zalo></p><p><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p><p><a href="/chinh-sach/">Điều khoản và bảo mật</a></p>
        <p className="nho">Số liệu trong bài là giả lập, giọng và người dẫn có dùng AI. Khóa dạy cách tự soát, không thay kiểm toán hay tư vấn thuế. Khóa học độc lập, không liên kết với Anthropic.</p>
      </footer>
      <HoTro />
    </div>
  )
}
