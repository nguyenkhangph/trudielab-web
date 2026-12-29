import { useState } from 'react'
import { goi } from './goi.js'
import './so-tay.css'

const TEP = import.meta.env.BASE_URL + 'so-tay/'
const SO = {
  1: { trang: 65, bai: 30, ten: 'Email báo giá trong 2 phút' },
  2: { trang: 52, bai: 24, ten: 'Quán cà phê' },
  3: { trang: 25, bai: 11, ten: 'Soát trước khi gửi sếp' },
}

// Để lại tên và Zalo, nhận sổ tay 5 bài. nguon: trang nào gửi về, để biết chỗ nào kéo được khách
export function NhanSoTay({ nguon, tieuDe = 'Nhận thử 5 bài trong sổ tay' }) {
  const [f, setF] = useState({ ten: '', zalo: '', web: '' }), [loi, setLoi] = useState(''), [ban, setBan] = useState(false), [link, setLink] = useState('')
  const o = (k) => ({ id: `qua-${nguon}-${k}`, value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) })
  const gui = async (e) => {
    e.preventDefault(); setLoi(''); setBan(true)
    try { setLink((await goi('nhan-so-tay', { ...f, nguon })).link) } catch (x) { setLoi(x.message) } finally { setBan(false) }
  }
  if (link) return (
    <div className="form nhan-so" role="status"><h3>Sổ tay của anh chị đây</h3><p>File PDF 14 trang, xem trên điện thoại hoặc in ra đều được. Năm bài trong sổ đều có video xem miễn phí trên web.</p>
      <a className="nut chinh" href={link} target="_blank" rel="noreferrer">Mở sổ tay</a><a className="nut phu" href={link} download>Tải về máy</a></div>
  )
  return (
    <form className="form nhan-so" method="post" onSubmit={gui}>
      <h3>{tieuDe}</h3>
      <p>Miễn phí, file PDF 14 trang. Dùng Claude an toàn, báo giá, làm video, soát báo cáo.</p>
      <label>Tên anh chị<input autoComplete="name" required maxLength="100" {...o('ten')} /></label>
      <label>Số Zalo<input type="tel" inputMode="tel" autoComplete="tel" required pattern="[0-9 +.]{9,15}" title="Số điện thoại từ 9 đến 15 chữ số" {...o('zalo')} /></label>
      <label className="bay" aria-hidden="true">Bỏ trống ô này<input tabIndex="-1" autoComplete="off" {...o('web')} /></label>
      {loi && <p className="loi" role="alert">{loi}</p>}
      <button className="nut chinh" disabled={ban}>{ban ? 'Đang gửi' : 'Nhận sổ tay'}</button>
      <p className="nho">Bấm nhận là anh chị đồng ý để TrudieLab nhắn Zalo hỏi thăm và báo bài mới. Không muốn nhận nữa thì nhắn một câu là dừng. <a href="/chinh-sach/#bao-mat">Xem cách dùng thông tin</a>.</p>
    </form>
  )
}

export function BaTrang({ k }) {
  return (
    <div className="ba-trang">
      <img src={`${TEP}${k}-bia.webp`} alt="Bìa sổ tay" width="640" height="905" loading="lazy" />
      <img src={`${TEP}${k}-trai.webp`} alt={`Trang bên trái của bài ${SO[k].ten}: hình trong bài, các bước, chỗ hay sai`} width="640" height="905" loading="lazy" />
      <img src={`${TEP}${k}-phai.webp`} alt={`Trang bên phải của bài ${SO[k].ten}: câu lệnh để chép và câu hỏi tự kiểm tra`} width="640" height="905" loading="lazy" />
    </div>
  )
}

// Mục sổ tay trên từng trang bán
export default function SoTay({ k }) {
  const { trang, bai } = SO[k]
  return (
    <section id="so-tay" className="muc-so"><div className="rong">
      <div className="so-chu">
        <h2>Kèm sổ tay {trang}&nbsp;trang để làm&nbsp;theo</h2>
        <p className="lon">Mỗi bài có hai trang. Trang trái để hiểu, trang phải để làm. In ra cạnh máy hoặc mở trên điện thoại.</p>
        <ul>
          <li>Đủ câu lệnh của {bai} bài, chép là dùng</li>
          <li>Ví dụ có số, chỗ hay sai và cách biết mình đã làm đạt</li>
          <li>{bai * 2} câu tự kiểm tra, bấm trả lời ngay trong phòng học, có giải thích</li>
        </ul>
        <BaTrang k={k} />
      </div>
      <NhanSoTay nguon={'khoa-' + k} />
    </div></section>
  )
}
