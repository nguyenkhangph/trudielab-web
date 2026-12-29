import { DS } from './ds.js'
import { BAI } from './bai.js'
import { CAC_KHOA } from '../chung/cac-khoa.js'
import { EMAIL, LINK_ZALO, SDT } from '../khoa-hoc/cau-hinh.js'

const ngay = (x) => x.split('-').reverse().map(Number).join('/')
const Dau = () => (
  <header className="dau"><div className="rong"><a href="/" aria-label="Về trang chủ TrudieLab"><span className="logo">TrudieLab<i>.</i></span></a>
    <nav aria-label="Trong trang"><a href="/bai-viet/">Bài viết</a><a href="/#khoa-hoc">Khóa học</a></nav><a className="nut chinh gon nut-so" href="/so-tay/">Sổ tay miễn phí</a></div></header>
)
const Chan = () => (
  <footer className="rong"><span className="logo">TrudieLab<i>.</i></span>{CAC_KHOA.map((k) => <p key={k.ma}><a href={k.trang}>{k.ten}</a></p>)}
    <p><a href={LINK_ZALO} target="_blank" rel="noreferrer">Zalo {SDT}</a></p><p><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p><p><a href="/chinh-sach/">Điều khoản và bảo mật</a></p>
    <p className="nho">Số liệu trong bài là ví dụ. AI có thể trả lời sai, hãy kiểm tra lại trước khi dùng. TrudieLab độc lập, không liên kết với Anthropic, Google hay các sàn được nhắc tới.</p></footer>
)
const The = ({ b }) => <li><a href={`/bai-viet/${b.duong}/`}><img src={`/bai-viet/${b.duong}.webp`} alt="" width="800" height="500" loading="lazy" /><b>{b.ten}</b><span>{b.mo}</span></a></li>

export function DanhSach() {
  return <><Dau /><main className="rong ds-bai"><h1>Hướng dẫn dùng AI và Excel vào việc thật</h1><p className="lon">Mỗi bài giải quyết một việc cụ thể, có công thức, câu lệnh và ví dụ có số. Viết bởi Phạm Nguyên Khang, TrudieLab.</p>
    <ul className="the-bai">{DS.map((b) => <The key={b.duong} b={b} />)}</ul></main><Chan /></>
}

export default function BaiViet({ duong }) {
  const b = DS.find((x) => x.duong === duong), n = BAI[duong], k = CAC_KHOA.find((x) => x.ma === b.khoa)
  const them = [...DS.filter((x) => x !== b && x.khoa === b.khoa), ...DS.filter((x) => x.khoa !== b.khoa)].slice(0, 3)
  return (
    <><Dau /><main className="bai">
      <article>
        <nav className="vet" aria-label="Đường dẫn"><a href="/">TrudieLab</a><span aria-hidden="true">/</span><a href="/bai-viet/">Bài viết</a></nav>
        <h1>{b.ten}</h1>
        <p className="tac-gia">Viết bởi <a href="/#nguoi-lam" rel="author">Phạm Nguyên Khang</a>, cập nhật <time dateTime={b.ngay}>{ngay(b.ngay)}</time></p>
        <p className="tra-loi">{n.tl}</p>
        <img className="anh-bai" src={`/bai-viet/${duong}.webp`} alt={n.alt} width="1200" height="750" fetchPriority="high" />
        <div className="than" dangerouslySetInnerHTML={{ __html: n.than }} />
        <h2 id="hoi-dap">Hỏi thêm</h2>
        <div className="hoi-bai">{n.hoi.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}</div>
        <aside className="moi">
          <h2>Làm thử với sổ tay 5 bài</h2><p>14 trang, có câu lệnh chép là dùng và câu hỏi tự kiểm tra. Miễn phí.</p>
          <div className="hang"><a className="nut chinh" href="/so-tay/">Nhận sổ tay</a><a className="nut phu" href={k.trang}>Xem khóa {k.ten}</a></div>
        </aside>
      </article>
      <section className="rong"><h2>Đọc tiếp</h2><ul className="the-bai">{them.map((x) => <The key={x.duong} b={x} />)}</ul></section>
    </main><Chan /></>
  )
}
