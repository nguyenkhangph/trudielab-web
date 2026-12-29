/* eslint-disable react-refresh/only-export-components */
import { createRoot } from 'react-dom/client'
import '../chung/phong-chu.js'
import '../khoa-hoc/khoa-hoc.css'
import '../khoa-video/khoa-video.css'
import { NhanSoTay, BaTrang } from '../chung/SoTay.jsx'
import { BaKhoa } from '../chung/ThanhKhoa.jsx'
import { EMAIL, LINK_ZALO, SDT } from '../khoa-hoc/cau-hinh.js'

// Trang gửi kèm bài Facebook: để lại tên và Zalo, nhận sổ tay 5 bài
const NAM = [
  ['Bắt đầu với Claude an toàn', 'Cái gì không đưa vào, cái gì che rồi mới đưa', '/khoa-hoc/#xem-thu'],
  ['Email báo giá trong 2 phút', 'Bốn câu lệnh, kể cả cách để AI không tự bịa giá', '/khoa-hoc/#xem-thu'],
  ['Quy trình 6 bước làm video', 'Vì sao phải có giọng đọc trước khi tạo hình', '/khoa-video/#xem-thu'],
  ['Video cho quán cà phê', 'Một câu lệnh, đổi ba thời tiết', '/khoa-video/#xem-thu'],
  ['Soát báo cáo trước khi gửi sếp', 'Để AI đóng vai sếp, hỏi mình trước', '/khoa-ke-toan/#xem-thu'],
]
const Trang = () => (
  <div className="trang-so">
    <header className="dau"><div className="rong"><a href="/" aria-label="Về trang chủ TrudieLab"><span className="logo">TrudieLab<i>.</i></span></a><nav aria-label="Trong trang"><a href="#ba-khoa">Các khóa học</a></nav></div></header>
    <main>
      <section className="mo-so"><div className="rong">
        <div>
          <h1>Sổ tay 5 bài dùng AI vào việc&nbsp;thật</h1>
          <p className="lon" style={{ marginTop: 20 }}>14 trang, có câu lệnh chép là dùng, chỗ hay sai và câu hỏi tự kiểm tra. Mỗi bài có video xem miễn phí đi kèm.</p>
          <BaTrang k={1} />
        </div>
        <NhanSoTay nguon="trang-so-tay" tieuDe="Nhận sổ tay miễn phí" />
      </div></section>
      <section className="rong" style={{ paddingBottom: 88 }}>
        <h2>Trong sổ có gì</h2>
        <ul className="nam-bai">{NAM.map(([t, m, l]) => <li key={t}><a href={l}><b>{t}</b><span>{m}</span></a></li>)}</ul>
      </section>
      <section id="ba-khoa" className="nen"><div className="rong"><h2>Muốn học tiếp</h2><BaKhoa /></div></section>
    </main>
    <footer className="rong">
      <span className="logo">TrudieLab<i>.</i></span><p><a href={LINK_ZALO} target="_blank" rel="noreferrer">Zalo {SDT}</a></p><p><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p><p><a href="/chinh-sach/">Điều khoản và bảo mật</a></p>
      <p className="nho">Số liệu trong sổ là ví dụ. Một số video dùng giọng và người dẫn tạo bằng AI. Khóa học độc lập, không liên kết với Anthropic.</p>
    </footer>
  </div>
)
createRoot(document.getElementById('root')).render(<Trang />)
