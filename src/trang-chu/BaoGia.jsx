import { useEffect, useRef, useState } from 'react'

// Báo giá chạy thử ở đầu trang. Số tính thật bằng công thức bên dưới, người xem là người duyệt.
const so = (n) => Math.round(n).toLocaleString('vi-VN')
const TAM = 15, KG_TAM = 47.21, GIA_KG = 68000, PHI_CAT = 375000, GIAO = 450000
const tinh = (ck) => {
  const hang = TAM * KG_TAM * GIA_KG, giam = hang * ck / 100, vat = (hang - giam + PHI_CAT + GIAO) * .08
  return { hang, giam, vat, tong: Math.round((hang - giam + PHI_CAT + GIAO + vat) / 1000) * 1000 }
}
const BUOC = [
  ['Đọc tin nhắn', 'Inox 304, dày 2mm, 1220 × 2440, 15 tấm'],
  ['Tra tồn kho', 'Còn 42 tấm ở kho Bình Dương, đủ hàng'],
  ['Tính giá bằng công thức', '708,15 kg, cắt 15 đường, giao tận nơi'],
]
const tinh1 = () => matchMedia('(prefers-reduced-motion: reduce)').matches // máy tắt hiệu ứng thì hiện luôn kết quả
const NHIP = [900, 1500, 1500, 1500]

export default function BaoGia() {
  const [b, setB] = useState(0), [ck, setCk] = useState(5), [chay, setChay] = useState(false)
  const khung = useRef(null), t = tinh(ck)
  useEffect(() => {
    if (tinh1()) { const h = setTimeout(() => setB(4)); return () => clearTimeout(h) }
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setChay(true); o.disconnect() } }, { threshold: .3 })
    o.observe(khung.current)
    return () => o.disconnect()
  }, [])
  useEffect(() => {
    if (!chay || b >= 4) return
    const h = setTimeout(() => setB(b + 1), NHIP[b])
    return () => clearTimeout(h)
  }, [chay, b])
  const lai = () => { setCk(5); setB(tinh1() ? 4 : 0); setChay(true) }

  return (
    <div className="ban-lam" data-toi="" ref={khung}>
      <div className="cot chat">
        <h3>Khách nhắn Zalo</h3>
        <p className={'tin' + (b >= 1 ? ' hien' : '')}>Báo giá giúp anh 15 tấm inox 304 dày 2mm khổ 1220 × 2440, cắt đôi, giao Bình Dương nhé.</p>
        <p className={'tin gui' + (b >= 5 ? ' hien' : '')} aria-live="polite">{b >= 5 && <>Dạ em gửi anh báo giá 15 tấm inox 304, cắt và giao Bình Dương, đã gồm VAT: <b>{so(t.tong)}đ</b>. Anh chốt là em lên phiếu cắt luôn ạ.</>}</p>
      </div>
      <div className="cot viec">
        <h3>AI chuẩn bị</h3>
        <ol>{BUOC.map(([ten, chu], i) => <li key={ten} className={b >= i + 2 ? 'xong' : b === i + 1 ? 'dang' : ''}><i aria-hidden="true" /><b>{ten}</b><span>{chu}</span></li>)}</ol>
      </div>
      <div className={'cot phieu-gia' + (b >= 4 ? ' san-sang' : '')}>
        <h3>{b >= 5 ? 'Đã gửi khách' : 'Chờ bạn duyệt'}</h3>
        <table><tbody>
          <tr><th>Tiền hàng</th><td>{so(t.hang)}</td></tr>
          <tr className="hang-ck"><th>Chiết khấu
            <span className="ck" role="group" aria-label="Chọn mức chiết khấu">{[0, 3, 5].map((x) => <button key={x} type="button" aria-pressed={ck === x} disabled={b !== 4} onClick={() => setCk(x)}>{x}%</button>)}</span>
          </th><td>{t.giam ? '−' + so(t.giam) : 0}</td></tr>
          <tr><th>Cắt và giao</th><td>{so(PHI_CAT + GIAO)}</td></tr>
          <tr><th>VAT 8%</th><td>{so(t.vat)}</td></tr>
          <tr className="tong"><th>Tổng</th><td>{so(t.tong)}đ</td></tr>
        </tbody></table>
        {b >= 5 ? <button type="button" className="nut phu" onClick={lai}>Chạy lại</button>
          : <button type="button" className="nut duyet" disabled={b < 4} onClick={() => setB(5)}>Duyệt và gửi</button>}
      </div>
    </div>
  )
}
