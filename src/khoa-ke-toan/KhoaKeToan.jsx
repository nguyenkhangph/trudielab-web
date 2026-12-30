import { useEffect, useRef, useState } from 'react'
import BAI from './bai.json'
import { GIA_SOM, GIA_THUONG, GIAM, NHOM, SO_SUAT } from './cau-hinh.js'
import { EMAIL, LINK_ZALO, SDT } from '../khoa-hoc/cau-hinh.js'
import ThanhKhoa, { KhoaKhac } from '../chung/ThanhKhoa.jsx'
import SoTay from '../chung/SoTay.jsx'
import DocThem from '../chung/DocThem.jsx'
import Soi from '../chung/Soi.jsx'
import HoTro from '../chung/HoTro.jsx'
import { BieuMau } from '../chung/DangNhap.jsx'
import { useKhoa3 } from '../chung/da-mo.js'
import { tien } from '../chung/goi.js'

// Trang tự chuyển từ Sắp mở sang mở bán khi máy chủ có đủ 11 bài, 11 video và bộ file (khoa3.moBan).
const HOC = '/hoc/?khoa=ke-toan'
const TEP = import.meta.env.BASE_URL + 'khoa-ke-toan/'
const phut = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const Logo = () => <span className="logo">TrudieLab<i>.</i></span>
const Phat = () => <svg className="phat" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z" /></svg>
const Zalo = ({ children, className }) => <a className={className} href={LINK_ZALO} target="_blank" rel="noreferrer">{children}</a>
const BAI_1 = BAI.find((b) => b.ma === 'K01')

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
  ['Chưa dùng AI bao giờ thì học được không?', <>Được. Bài 0 chỉ cách tạo tài khoản, bật đúng nút và viết câu mở đầu. Muốn quen tay với các việc văn phòng khác thì xem thêm khóa <a href="/khoa-hoc/">AI cho người đi làm</a>.</>],
  ['Đưa số liệu công ty lên AI có an toàn không?', 'Bài 0 chỉ chỗ tắt việc dùng cuộc trò chuyện để huấn luyện AI. Bài 2 dạy cách che tên công ty, tên đối tác và mã số thuế trước khi đưa lên. Trước đó vẫn phải hỏi quy định của công ty mình.'],
  ['Khóa có thay kế toán trưởng hay kiểm toán không?', 'Không. Khóa dạy cách tự soát để thấy chỗ lệch sớm hơn. Cách kê khai, sửa bút toán thì theo văn bản đang áp dụng và hỏi người chịu trách nhiệm chuyên môn.'],
  ['Cần phần mềm gì?', 'Excel và một tài khoản Claude. Số liệu xuất từ phần mềm kế toán ra Excel là dùng được.'],
  ['Số liệu trong bài là thật hay giả?', 'Giả lập, của một công ty mẫu, dùng xuyên suốt cả khóa. Màn hình Claude trả lời là quay thật trên số liệu đó. Riêng hai màn hình cài đặt ở bài 0 là hình minh họa.'],
  ['Dùng được cho công ty theo Thông tư 133 không?', 'Phần đối chiếu bảng kê, so sổ cái với tờ khai và tìm số bất thường thì dùng được. Mẫu báo cáo trong bài 8 nói theo Thông tư 99, công ty theo Thông tư 133 thì đưa mẫu của mình cho Claude đọc.'],
  ['Đã học khóa khác của TrudieLab thì sao?', 'Đăng nhập bằng tài khoản cũ. Ai đã học xong cả một khóa thì có mã giảm 100.000đ trong phòng học, nhập ở trang thanh toán.'],
  ['Khi nào được hoàn tiền?', `Khi đủ cả ba điều kiện: trong 7 ngày từ lúc thanh toán, đã mở không quá 5 bài của khóa này, và chưa tải file nào của khóa này. Nhắn Zalo ${SDT} hoặc gửi email tới ${EMAIL} kèm mã đơn.`],
]

function DangKy({ mo }) {
  if (!mo) return (
    <div className="form"><h3>Sắp mở bán</h3><p>TrudieLab đang đưa nốt bài lên phòng học. Trong lúc chờ, anh chị xem trước bài 1, hoặc nhắn Zalo để được báo khi mở.</p>
      <Zalo className="nut chinh">Nhắn Zalo {SDT}</Zalo><a className="nut phu" href="#xem-thu">Xem miễn phí bài 1</a></div>
  )
  return <BieuMau kieu="dang-ky" tieuDe="Tạo tài khoản học" nut="Tạo tài khoản và tiếp tục" xong={() => { window.location.href = HOC }}
    cuoi={<><p>Bước này chưa trả tiền. Đã có tài khoản thì <a href={HOC}>đăng nhập</a>.</p>
      <p className="nho">Bấm tạo tài khoản là anh chị đồng ý với <a href="/chinh-sach/">điều khoản và chính sách bảo mật</a>.</p></>} />
}

export default function KhoaKeToan() {
  const ban = useKhoa3(), mo = ban?.moBan !== false, gia = ban?.gia ? tien(ban.gia) : GIA_SOM, hetSuat = ban?.suatCon === 0
  const NutMua = ({ className }) => mo ? <a className={className} href="#dang-ky">Đăng ký {gia}</a> : <Zalo className={className}>Báo tôi khi mở</Zalo>
  useEffect(() => {
    const cuon = () => location.hash.length > 1 && document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
    cuon(); document.fonts?.ready.then(() => { if (scrollY > 0) cuon() })
  }, [])
  return (
    <div className="trang-ke-toan">
      <header className="dau"><div className="rong">
        <a href="/" aria-label="Về trang chủ TrudieLab"><Logo /></a>
        <nav aria-label="Trong trang"><a href="#xem-thu">Học thử</a><a href="#bai-hoc">10 bài học</a><a href="#hoi-dap">Hỏi đáp</a></nav>
        {mo && <a className="vao" href={HOC}>Vào học</a>}
        {NutMua({ className: 'nut chinh gon' + (mo ? '' : ' cho-mo') })}
      </div></header>
      <ThanhKhoa dang={3} />
      <main>
        <section className="mo-khoa mo-ke-toan">
          <Soi sang cao={.5} />
          <div className="mo rong">
            <div>
              <h1>Tự soát báo cáo trước khi sếp&nbsp;soát</h1>
              <p className="lon">10 bài ngắn dùng Claude để đối chiếu bảng kê thuế, tìm chỗ lệch trong báo cáo tài chính và viết giải trình. Làm trên file Excel, có câu lệnh sẵn.</p>
              <div className="hang"><a className="nut sang to" href="#xem-thu"><Phat />Xem miễn phí bài 1</a>{NutMua({ className: 'nut chinh to' })}</div>
              <p className="duoi-nut">{mo ? 'Số liệu trong khóa là của một công ty mẫu.' : 'Khóa sắp mở, chưa nhận đăng ký.'}</p>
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
              {n.bai.map((ma) => { const b = BAI.find((x) => x.ma === ma), so = Number(ma.slice(1)); return (
                <details key={ma}><summary><span>Bài {so}. {b.ten}{b === BAI_1 && <em>Miễn phí</em>}</span><small>{phut(b.giay)}</small></summary>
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

        <SoTay k={3} />

        <section id="dang-ky" className="gia"><Soi cao={.55} /><div className="rong">
          <div>
            <h2>Học phí trả một lần</h2>
            {!hetSuat && <p className="gia-cu"><s aria-label={`Giá thường ${GIA_THUONG}`}>{GIA_THUONG}</s><em>Giảm {GIAM}</em></p>}
            <p className="so">{gia}</p>
            {!hetSuat && <p className="lon">Cho {SO_SUAT} người mua đầu tiên{ban?.suatCon > 0 && ban.suatCon <= SO_SUAT * .8 ? `, còn ${ban.suatCon} suất` : ''}. Sau đó là giá thường {GIA_THUONG}.</p>}
            <ul>
              <li>Bài chuẩn bị và 10 bài học, có phụ đề</li>
              <li>7 file Excel mẫu, file che dữ liệu, danh sách soát bản Word</li>
              <li>Câu lệnh của từng bài và sổ tay PDF 25 trang</li>
              <li>Hỏi đáp miễn phí qua Zalo {SDT}</li>
              <li id="hoan-tien">Hoàn tiền trong 7 ngày, nếu mở chưa quá 5 bài và chưa tải file</li>
            </ul>
          </div>
          <DangKy mo={mo} />
        </div></section>

        <section id="hoi-dap" className="rong hoi"><h2>Hỏi đáp</h2><div>{HOI.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
        <DocThem k={3} />
        <KhoaKhac dang={3} />
      </main>
      <footer className="rong">
        <Logo /><p><a href="/khoa-hoc/">Khóa AI cho người đi làm</a></p><p><a href="/khoa-video/">Khóa Làm video AI</a></p>
        <p><Zalo>Zalo {SDT}</Zalo></p><p><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p><p><a href="/chinh-sach/">Điều khoản và bảo mật</a></p>
        <p className="nho">Số liệu trong bài là giả lập, giọng và người dẫn có dùng AI. Khóa dạy cách tự soát, không thay kiểm toán hay tư vấn thuế. Khóa học độc lập, không liên kết với Anthropic.</p>
      </footer>
      {mo ? <HoTro an="#dang-ky" nutChinh={NutMua({ className: 'nut chinh' })} /> : <HoTro />}
    </div>
  )
}
