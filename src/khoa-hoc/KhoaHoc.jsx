import { useEffect, useRef, useState } from 'react'
import BAI from './bai.json'
import { GIA_SOM, GIA_THUONG, GIAM, SO_SUAT, EMAIL, LINK_ZALO, NHOM, SDT } from './cau-hinh.js'
import { goi, tien, TRANG } from '../chung/goi.js'
import Ban3D from './Ban3D.jsx'
import { XEM_THU, xemThu } from './xem-thu.js'
import ThanhKhoa, { KhoaKhac } from '../chung/ThanhKhoa.jsx'
import SoTay from '../chung/SoTay.jsx'
import DocThem from '../chung/DocThem.jsx'
import Soi from '../chung/Soi.jsx'
import HoTro from '../chung/HoTro.jsx'
import { BieuMau } from '../chung/DangNhap.jsx'

const TEP = import.meta.env.BASE_URL + 'khoa-hoc/'
const phut = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

const Logo = () => <span className="logo">TrudieLab<i>.</i></span>

const Phat = () => <svg className="phat" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z" /></svg>

// Tấm bìa bấm được cả tấm, nút phát to ở giữa
const NutPhat = ({ chu, onClick }) => <button type="button" className="nut-phat" onClick={onClick}><span><Phat />{chu}</span></button>

// Khung xem miễn phí: một video, hai thẻ bài để đổi
function XemThu() {
  const [ma, setMa] = useState('S1'), [chay, setChay] = useState(false), v = useRef(null), khung = useRef(null)
  const bai = BAI.find((b) => b.ma === ma)
  useEffect(() => {
    // Gọi play ngay trong lượt bấm, để iPhone cho phát có tiếng
    const phat = (e) => {
      const m = e.detail, c = v.current, nguon = `${TEP}xem-thu-${m}.mp4`
      if (!c.src.endsWith(nguon)) c.src = nguon
      else if (c.error) c.load() // lần trước rớt mạng
      setMa(m); setChay(true)
      c.play().catch(() => { if (c.paused || c.error) setChay(false) }) // đổi bài nhanh thì lượt cũ bị hủy, video mới vẫn chạy
      const o = khung.current.getBoundingClientRect()
      if (o.top < 80 || o.bottom > innerHeight) khung.current.scrollIntoView({ block: o.height < innerHeight - 100 ? 'center' : 'start' })
    }
    window.addEventListener('xem-thu', phat)
    return () => window.removeEventListener('xem-thu', phat)
  }, [])
  return (
    <section id="xem-thu" className="rong xem-thu">
      <h2>Xem miễn phí 2 bài, không cần đăng&nbsp;ký</h2>
      <p className="dan">Bấm là xem ngay, trọn bài từ đầu tới cuối.</p>
      <div className="khung" ref={khung}>
        <video ref={v} controls={chay} playsInline preload="none" src={`${TEP}xem-thu-S1.mp4`} poster={`${TEP}bia-${ma}.webp`} aria-label={`Bài học miễn phí: ${bai.ten}`} />
        {!chay && <NutPhat chu="Xem miễn phí" onClick={() => xemThu(ma)} />}
      </div>
      <div className="hai-bai">
        {XEM_THU.map((m) => { const b = BAI.find((x) => x.ma === m); return (
          <button type="button" key={m} aria-pressed={m === ma} onClick={() => xemThu(m)}>
            <Phat /><span><b>{b.ten}</b><small>{phut(b.giay)}. {b.kq}</small></span>
          </button>
        ) })}
      </div>
    </section>
  )
}

function ChiTiet({ bai }) {
  const [phat, setPhat] = useState(false)
  const thu = XEM_THU.includes(bai.ma)
  return (
    <div className="chitiet">
      <div className="khung">
        {phat ? <video controls autoPlay playsInline poster={`${TEP}bia-${bai.ma}.webp`} src={`${TEP}xem-thu-${bai.ma}.mp4`} aria-label={`Video bài ${bai.ten}`} /> : <>
          <img src={`${TEP}kq/${bai.ma}.webp`} alt={`Kết quả của bài: ${bai.kq}`} loading="lazy" width="1200" height="591" />
          {thu && <NutPhat chu="Xem miễn phí" onClick={() => setPhat(true)} />}
        </>}
      </div>
      <div className="dong-kq">
        <p><b>Kết quả:</b> {bai.kq}</p>
        {thu ? phat && <button className="nut phu" onClick={() => setPhat(false)}>Xem ảnh kết quả</button>
          : <button className="nut phu" onClick={() => xemThu()}><Phat />Xem thử bài miễn phí</button>}
      </div>
      <div className="hai-doan">
        <div>
          <h4>Phần đầu, đủ để làm ngay</h4>
          <ol>{bai.cb.map((x) => <li key={x}>{x}</li>)}</ol>
        </div>
        <div>
          <h4>Phần sau, khi đã quen tay</h4>
          <ul>{bai.nc.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      </div>
    </div>
  )
}

function ChonBai() {
  const [nhom, setNhom] = useState('S')
  const [ma, setMa] = useState('S1')
  // Bấm một tờ trên bàn 3D thì mở đúng bài đó ở đây
  useEffect(() => {
    const f = (e) => { setNhom(e.detail[0]); setMa(e.detail) }
    window.addEventListener('chon-bai', f)
    return () => window.removeEventListener('chon-bai', f)
  }, [])
  const ds = BAI.filter((b) => b.ma[0] === nhom)
  const bai = BAI.find((b) => b.ma === ma)
  return (
    <div>
      <div className="nhom" role="group" aria-label="Chọn nhóm công việc">
        {NHOM.map((n) => (
          <button key={n.ma} aria-pressed={n.ma === nhom} onClick={() => { setNhom(n.ma); setMa(n.ma + '1') }}>{n.ten}</button>
        ))}
      </div>
      <p className="nhom-cho">{NHOM.find((n) => n.ma === nhom).cho}</p>
      <div className="chonbai">
        <ul className="ds">
          {ds.map((b) => (
            <li key={b.ma} className={b.ma === ma ? 'dang' : ''}>
              <button aria-expanded={b.ma === ma} onClick={() => setMa(b.ma)}>
                <span>{b.ten}</span>
                <small>{XEM_THU.includes(b.ma) && <em>Miễn phí</em>}{phut(b.giay)}</small>
              </button>
              {b.ma === ma && <div className="trong"><ChiTiet bai={b} /></div>}
            </li>
          ))}
        </ul>
        <div className="ngoai"><ChiTiet key={ma} bai={bai} /></div>
      </div>
    </div>
  )
}

// Khi phần tài khoản chưa mở: khách để lại thông tin qua email
function GiuCho() {
  const [f, setF] = useState({ ten: '', zalo: '', viec: '' }), [xong, setXong] = useState(false), [chep, setChep] = useState(false)
  const o = (k) => ({ id: 'giu-' + k, value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }), required: true })
  const thu = `Tôi muốn đăng ký khóa AI cho người đi làm.\n\nHọ tên: ${f.ten}\nZalo: ${f.zalo}\nCông việc: ${f.viec}`
  if (xong) return (
    <div className="form" role="status">
      <h3>Bấm gửi trong ứng dụng email là xong</h3>
      <p>Nếu ứng dụng email không mở, chép nội dung dưới đây và gửi tới <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
      <pre>{thu}</pre>
      <button className="nut chinh" onClick={() => navigator.clipboard.writeText(thu).then(() => setChep(true), () => {})}>{chep ? 'Đã chép' : 'Chép nội dung'}</button>
      <button className="nut phu" onClick={() => setXong(false)}>Sửa thông tin</button>
    </div>
  )
  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Đăng ký khóa AI cho người đi làm')}&body=${encodeURIComponent(thu)}`; setXong(true) }}>
      <h3>Đăng ký mua sớm</h3>
      <label>Họ và tên<input autoComplete="name" {...o('ten')} /></label>
      <label>Số Zalo<input type="tel" inputMode="tel" autoComplete="tel" pattern="[0-9 +.]{9,15}" title="Số điện thoại từ 9 đến 15 chữ số" {...o('zalo')} /></label>
      <label>Công việc hiện tại<input {...o('viec')} /></label>
      <button className="nut chinh">Đăng ký giá {GIA_SOM}</button>
      <p className="nho">Chưa phải trả tiền. TrudieLab nhắn lại qua Zalo để hướng dẫn vào học.</p>
    </form>
  )
}

function DangKy({ mo }) {
  if (mo === false) return <GiuCho />
  return (
    <BieuMau kieu="dang-ky" tieuDe="Tạo tài khoản học" nut="Tạo tài khoản và tiếp tục"
      xong={() => { window.location.href = TRANG.hoc }}
      cuoi={<>
        <p>Bước này chưa trả tiền. Đã có tài khoản thì <a href={TRANG.hoc}>đăng nhập</a>.</p>
        <p className="nho">Bấm tạo tài khoản là anh chị đồng ý với <a href="/chinh-sach/">điều khoản và chính sách bảo mật</a>.</p>
      </>} />
  )
}

const HOI = [
  ['Claude là gì, khác ChatGPT chỗ nào?', 'Claude là trợ lý AI của công ty Anthropic, dùng giống ChatGPT: gõ tiếng Việt như nhắn tin, nó trả lời và soạn giúp. Nhiều câu lệnh trong khóa chép sang ChatGPT hay Gemini cũng dùng được, nhưng video quay trên Claude nên nút bấm sẽ khác.'],
  ['Tôi chưa dùng AI bao giờ, có theo được không?', 'Được. Bài đầu tiên hướng dẫn từ lúc mở tài khoản. Mỗi bài quay thẳng màn hình Claude tiếng Việt, làm từng bước một, có phụ đề.'],
  ['Có phải trả tiền cho Claude không?', 'Claude là phần mềm AI dùng trong khóa. Bắt đầu bằng gói miễn phí được, nhưng gói này giới hạn lượng dùng. Dùng nhiều mỗi ngày thì gói Pro thoải mái hơn, giá 20 USD một tháng (kiểm tra ngày 24/12/2026). Tiền này trả cho Anthropic, không nằm trong học phí.'],
  ['Mất bao lâu để học?', 'Cả 30 bài dài khoảng 2 giờ 10 phút, mỗi bài từ gần 4 đến 5 phút. Không cần xem hết: học 6 bài Nền tảng, rồi chọn nhóm đúng việc của mình.'],
  ['Học bằng điện thoại được không?', 'Xem video và chép câu lệnh trên điện thoại được. Với các bài làm file Word, Excel thì nên dùng máy tính.'],
  ['Đưa dữ liệu công ty lên AI có an toàn không?', 'Bài 1 hướng dẫn tắt chia sẻ dữ liệu và che thông tin trước khi gửi. Các bài sau dùng mã khách thay cho tên thật. Nếu công ty có quy định riêng về AI, hãy theo quy định đó.'],
  ['Số liệu trong video có thật không?', 'Tên công ty, tên khách và số liệu đều là ví dụ dựng cho bài học. Phần Claude trả lời là quay thật trên màn hình, có cắt bớt thời gian chờ.'],
  ['Khi nào được hoàn tiền?', `Khi đủ cả ba điều kiện: trong 7 ngày từ lúc thanh toán, đã mở không quá 5 bài, và chưa tải file nào của bộ mẫu. Nhắn Zalo ${SDT} hoặc gửi email tới ${EMAIL} kèm mã đơn, TrudieLab chuyển khoản lại toàn bộ học phí.`],
  ['Cần hỏi thêm khi học thì làm sao?', 'Người đã mua được tư vấn, hỏi đáp miễn phí qua Zalo về các bài trong khóa.'],
  ['Người dẫn trong video là ai?', 'Người dẫn và giọng đọc được tạo bằng AI. Nội dung và các bước trong bài do TrudieLab soạn và kiểm tra.'],
  ['Trả tiền xong thì vào học ở đâu?', 'Khi tiền vào, trang tự chuyển sang phần học. Lần sau mở lại trang này, bấm Vào học rồi đăng nhập bằng email và mật khẩu đã đặt. Đăng nhập được trên 2 thiết bị, video xem trên một thiết bị một lúc.'],
]

export default function KhoaHoc() {
  const [mo, setMo] = useState(null), [ban, setBan] = useState({}) // mo null: đang hỏi máy chủ
  useEffect(() => { goi('san-sang').then((x) => { setMo(!!x.dangKy); setBan(x) }).catch(() => setMo(false)) }, [])
  useEffect(() => {
    // Trang dựng xong sau khi trình duyệt tìm neo, nên tự cuộn tới #xem-thu, #dang-ky...
    const cuon = () => location.hash.length > 1 && document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
    cuon(); document.fonts?.ready.then(() => { if (scrollY > 0) cuon() })
    // Mỗi lúc chỉ một video kêu
    const mot = (e) => document.querySelectorAll('video').forEach((v) => v !== e.target && v.pause())
    document.addEventListener('play', mot, true)
    return () => document.removeEventListener('play', mot, true)
  }, [])
  const gia = ban.gia ? tien(ban.gia) : GIA_SOM, hetSuat = ban.suatCon === 0, sapHet = ban.suatCon > 0 && ban.suatCon <= SO_SUAT * .8
  return (
    <>
      <header className="dau">
        <div className="rong">
          <a href="/" aria-label="Về trang chủ TrudieLab"><Logo /></a>
          <nav aria-label="Trong trang">
            <a href="#xem-thu">Xem miễn phí</a>
            <a href="#bai-hoc">30 bài học</a>
            <a href="#bo-mau">Bộ mẫu</a>
            <a href="#hoi-dap">Hỏi đáp</a>
          </nav>
          <a className="vao" href={TRANG.hoc}>Vào học</a>
          <a className="nut chinh gon" href="#dang-ky">Đăng ký {gia}</a>
        </div>
      </header>
      <ThanhKhoa dang={1} />

      <main>
        <section className="mo-khoa">
          <Soi sang cao={.5} />
          <div className="mo rong">
          <div>
            <h1>Học dùng AI bằng chính việc đang làm</h1>
            <p className="lon">30 video ngắn bằng tiếng Việt, mỗi bài 4 đến 5 phút và làm xong một việc: gửi báo giá, trả lời khách, viết công văn, đối chiếu công nợ, tính giá bán. Không cần rành công nghệ, chỉ gõ tiếng Việt như nhắn tin.</p>
            <div className="hang">
              <button type="button" className="nut sang to" onClick={() => xemThu()}><Phat />Xem miễn phí</button>
              <a className="nut chinh to" href="#dang-ky">Đăng ký {gia}</a>
            </div>
            <p className="duoi-nut">Xem ngay, không cần tạo tài khoản. <a href="#bai-hoc">Xem danh sách 30 bài</a></p>
            {!hetSuat && <p className="gia-dau"><s aria-label={`Giá thường ${GIA_THUONG}`}>{GIA_THUONG}</s><b>{gia}</b><em>Giảm {GIAM}</em></p>}
            <p className="suat"><b>{hetSuat ? `Học phí ${GIA_THUONG}, trả một lần.` : sapHet ? `Giá giảm chỉ còn ${ban.suatCon} suất.` : `Giá giảm cho ${SO_SUAT} người đầu tiên.`}</b> Chuyển khoản xong vào học ngay. Hoàn tiền trong 7 ngày theo <a href="#hoan-tien">điều kiện</a>.</p>
          </div>
          <Ban3D />
          </div>
        </section>

        <XemThu />

        <section id="bai-hoc" className="nen">
          <div className="rong">
            <h2>Xem trước kết&nbsp;quả của cả 30&nbsp;bài</h2>
            <p className="dan">Chọn nhóm công việc, bấm vào từng bài để thấy thứ sẽ làm ra và các bước trong video.</p>
            <ChonBai />
          </div>
        </section>

        <section id="bo-mau" className="rong bomau">
          <div className="chu">
            <h2>Xem xong, mở bộ&nbsp;mẫu ra làm&nbsp;luôn</h2>
            <p>Mỗi bài có một phiếu Word một đến hai trang: các bước, câu lệnh để chép vào Claude, lỗi hay gặp và bài tập trên việc thật của mình.</p>
            <dl>
              <div><dt>30 phiếu bài học</dt><dd>In ra để cạnh máy, lần sau không cần xem lại video.</dd></div>
              <div><dt>Hơn 150 câu lệnh</dt><dd>Chép vào, thay phần trong ngoặc vuông bằng thông tin của mình.</dd></div>
              <div><dt>53 file thực hành</dt><dd>Hóa đơn, sao kê, danh sách khách mẫu để tập trước khi dùng dữ liệu thật.</dd></div>
              <div><dt>8 file Excel tính sẵn</dt><dd>Báo giá, chấm điểm khách, tính giá bán, theo dõi kho và bốn file khác.</dd></div>
            </dl>
          </div>
          <div className="anh">
            <img className="excel" src={`${TEP}excel.webp`} alt="File Excel tính giá bán và lãi, ô vàng để nhập số" loading="lazy" />
            <img className="phieu" src={`${TEP}phieu.webp`} alt="Phiếu bài học Email báo giá trong 2 phút" loading="lazy" />
          </div>
        </section>

        <SoTay k={1} />

        <section className="nen">
          <div className="rong nguoi">
            <img src={`${TEP}khang.webp`} alt="Phạm Nguyên Khang" width="132" height="132" loading="lazy" />
            <div>
              <h2>Người soạn khóa&nbsp;học</h2>
              <p>Phạm Nguyên Khang, kỹ sư, đồng sáng lập TrudieLab. TrudieLab làm tự động hóa bằng AI cho doanh nghiệp Việt Nam. Khóa học gom lại những việc văn phòng và bán hàng lặp đi lặp lại nhiều nhất, viết thành từng bước để người không rành công nghệ cũng làm theo được.</p>
              <p><a href="https://www.phamnguyenkhang.space" target="_blank" rel="noreferrer">phamnguyenkhang.space</a></p>
            </div>
          </div>
        </section>

        <section id="dang-ky" className="gia">
          <Soi cao={.55} />
          <div className="rong">
            <div>
              <h2>Học phí trả một lần</h2>
              {!hetSuat && <p className="gia-cu"><s aria-label={`Giá thường ${GIA_THUONG}`}>{GIA_THUONG}</s><em>Giảm {GIAM}</em></p>}
              <p className="so">{gia}</p>
              {!hetSuat && <p className="lon">Cho {SO_SUAT} người mua đầu tiên{sapHet ? `, còn ${ban.suatCon} suất` : ''}. Sau đó là giá thường {GIA_THUONG}.</p>}
              <ol className="cach-mua"><li>Điền thông tin</li><li>Quét mã QR chuyển khoản</li><li>Khóa học tự mở</li></ol>
              <ul>
                <li>30 video bài học, có phụ đề</li>
                <li>Trọn bộ mẫu Word, Excel và câu lệnh</li>
                <li>Cập nhật miễn phí 12 tháng khi Claude đổi giao diện</li>
                <li>Hỏi đáp miễn phí qua Zalo {SDT}</li>
                <li id="hoan-tien">Hoàn tiền trong 7 ngày, nếu mở chưa quá 5 bài và chưa tải bộ mẫu</li>
              </ul>
            </div>
            <DangKy mo={mo} />
          </div>
        </section>

        <section id="hoi-dap" className="rong hoi">
          <h2>Hỏi đáp</h2>
          <div>
            {HOI.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </section>
        <DocThem k={1} />
        <KhoaKhac dang={1} />
      </main>

      <footer className="rong">
        <Logo />
        <p><a href={LINK_ZALO} target="_blank" rel="noreferrer">Zalo {SDT}</a></p>
        <p><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
        <p><a href="/khoa-video/">Khóa Làm video AI</a></p><p><a href="/khoa-ke-toan/">Khóa AI cho kế toán</a></p>
        <p><a href="/chinh-sach/">Điều khoản và bảo mật</a></p>
        <p className="nho">Khóa học độc lập, không liên kết với Anthropic. Claude là thương hiệu của Anthropic.</p>
      </footer>
      <HoTro an="#dang-ky" nutChinh={<a className="nut chinh" href="#dang-ky">Đăng ký {gia}</a>} />
    </>
  )
}
