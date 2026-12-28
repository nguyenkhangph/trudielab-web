import { useEffect, useState } from 'react'
import BAI from '../khoa-hoc/bai.json'
import { NHOM } from '../khoa-hoc/cau-hinh.js'
import BAI2 from '../khoa-video/bai.json'
import { NHOM as NHOM2, nhomCua } from '../khoa-video/cau-hinh.js'
import BAI3 from '../khoa-ke-toan/bai.json'
import { NHOM as NHOM3, nhomCua as nhomCua3 } from '../khoa-ke-toan/cau-hinh.js'
import { goi, tien } from '../chung/goi.js'

const dm = (s) => s.slice(8) + '/' + s.slice(5, 7)
const cach = (x) => { const g = Math.floor((Date.now() - new Date(x)) / 3600e3); return g < 24 ? `${Math.max(1, g)} giờ trước` : `${Math.floor(g / 24)} ngày trước` }
const gonTien = (n) => n >= 1e6 ? (n / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' triệu' : tien(n)

// Cột theo ngày, 30 ngày gần nhất. Rê chuột, chạm hoặc bấm Tab vào cột để xem số.
function Cot({ ten, ds, lay, chu, gon }) {
  const [i, setI] = useState(null), max = Math.max(...ds.map(lay)), x = i === null ? null : ds[i]
  return (
    <figure className="bieu">
      <figcaption>{ten}<span aria-live="polite">{x ? `${dm(x.ngay)}: ${chu(lay(x))}` : `Cao nhất: ${gon(max)}`}</span></figcaption>
      <div className="cot-ngay" onMouseLeave={() => setI(null)}>{ds.map((d, k) => (
        <button key={d.ngay} type="button" aria-label={`${dm(d.ngay)}: ${chu(lay(d))}`} onMouseEnter={() => setI(k)} onFocus={() => setI(k)} onBlur={() => setI(null)} onClick={() => setI(k)}>
          <i style={{ height: max ? `${lay(d) / max * 100}%` : 0, minHeight: lay(d) ? 4 : 0 }} /></button>))}</div>
      <div className="truc-ngay" aria-hidden="true"><span>{dm(ds[0].ngay)}</span><span>{dm(ds[14].ngay)}</span><span>Hôm nay</span></div>
    </figure>
  )
}

// Danh sách người nên nhắn, kèm câu nhắn mẫu để chép sang Zalo
function CanNhan({ ten, giai, ds, khi, tin }) {
  const [chep, setChep] = useState(null), [het, setHet] = useState(false)
  const sao = async (n) => { try { await navigator.clipboard.writeText(tin(n)); setChep(n.id) } catch { setChep(null) } }
  return (
    <div className="can-nhan">
      <h3>{ten}: {ds.length} người</h3><p>{giai}</p>
      {ds.length > 0 && <ul>{(het ? ds : ds.slice(0, 5)).map((n) => (
        <li key={n.id}><div><b>{n.ten}</b><small>{khi(n)}</small></div>
          <button type="button" className="chep" onClick={() => sao(n)}>{chep === n.id ? 'Đã chép' : 'Chép câu nhắn'}</button>
          <a className="chep" href={`https://zalo.me/${n.zalo.replace(/\D/g, '').replace(/^84/, '0')}`} target="_blank" rel="noreferrer">Mở Zalo {n.zalo}</a></li>))}</ul>}
      {!het && ds.length > 5 && <button type="button" className="chep" onClick={() => setHet(true)}>Xem đủ {ds.length} người</button>}
    </div>
  )
}

export default function BaoCao() {
  const [b, setB] = useState(null), [loi, setLoi] = useState('')
  useEffect(() => { let con = true; goi('quan-ly/bao-cao').then((x) => con && setB(x)).catch((e) => con && setLoi(e.message)); return () => { con = false } }, [])
  if (loi) return <p className="loi" role="alert">{loi}</p>
  if (!b) return <p role="status">Đang tính số liệu</p>
  const { ky, pheu: p } = b
  const PHEU = [['Đăng ký tài khoản', p.dang_ky], ['Đã vào học được', p.vao], ['Mở ít nhất 1 bài', p.mo1], ['Học xong ít nhất 1 bài', p.xong1], ['Học xong cả 30 bài', p.xong30]]
  const phan = (x) => p.dang_ky ? Math.round(x / p.dang_ky * 100) : 0
  return (
    <>
      <section>
        <h2>Bán hàng</h2>
        <div className="cuon"><table className="so"><thead><tr><th></th><th>Hôm nay</th><th>7 ngày</th><th>30 ngày</th><th>Từ đầu</th></tr></thead><tbody>
          {[['Doanh thu', ky.doanhThu, (n) => <><span className="du">{tien(n)}</span><span className="gon-so">{gonTien(n).replace('triệu', 'tr')}</span></>], ['Đơn đã trả', ky.daTra], ['Đăng ký mới', ky.dangKy], ['Đơn hoàn tiền', ky.hoan]].map(([t, v, f = String]) => <tr key={t}><th scope="row">{t}</th>{v.map((x, i) => <td key={i}>{f(x)}</td>)}</tr>)}
        </tbody></table></div>
        <div className="hai-bieu">
          <Cot ten="Doanh thu mỗi ngày" ds={b.ngay} lay={(x) => x.tien} chu={tien} gon={gonTien} />
          <Cot ten="Đăng ký mới mỗi ngày" ds={b.ngay} lay={(x) => x.dang_ky} chu={(n) => `${n} người`} gon={(n) => `${n} người`} />
        </div>
      </section>

      <section>
        <h2>Từ đăng ký tới học xong khóa AI cho người đi làm</h2>
        <ol className="pheu">{PHEU.map(([t, n]) => <li key={t}><span>{t}</span><div><i style={{ width: `${phan(n)}%` }} /></div><b>{n}</b><small>{phan(n)}%</small></li>)}</ol>
        <p className="nho">Phần trăm tính trên số người đăng ký. Người được mở tặng cũng nằm trong số vào học được.</p>
      </section>

      <section>
        <h2>Người nên nhắn</h2>
        <div className="ba-cot">
          <CanNhan ten="Chưa trả tiền" giai="Đã tạo tài khoản, chưa chuyển khoản." ds={b.choTra} khi={(n) => `Đăng ký ${cach(n.luc)}`}
            tin={(n) => `Chào anh chị ${n.ten}, em ở TrudieLab. Em thấy mình đã tạo tài khoản học ở TrudieLab mà chưa vào học được. Anh chị có vướng ở bước chuyển khoản không, em hỗ trợ ạ.`} />
          <CanNhan ten="Mua rồi chưa học" giai="Khóa đã mở hơn 1 ngày, chưa mở bài nào." ds={b.chuaHoc} khi={(n) => `Mở khóa ${cach(n.luc)}`}
            tin={(n) => `Chào anh chị ${n.ten}, em ở TrudieLab. Khóa học của mình đã mở rồi ạ, anh chị vào www.trudielab.com/hoc là học được. Mình bắt đầu từ bài Bắt đầu với Claude an toàn, khoảng 4 phút. Có vướng gì anh chị nhắn em nhé.`} />
          <CanNhan ten="Ngừng học" giai="Đã học dở, hơn 7 ngày chưa quay lại." ds={b.ngung} khi={(n) => `Xong ${n.xong} bài, học gần nhất ${cach(n.luc)}`}
            tin={(n) => `Chào anh chị ${n.ten}, em ở TrudieLab. Mình học tới đâu rồi ạ, có bài nào khó làm theo không? Anh chị kể em nghe công việc đang làm, em chỉ bài nào nên học trước.`} />
        </div>
      </section>

      <section>
        <h2>Từng bài học</h2>
        <p>Số người đã mở và số người bấm học xong, trên {p.vao} người vào học được. Trang chưa đo được mỗi người xem video bao nhiêu phút.</p>
        <div className="cuon"><table className="bai-bc"><thead><tr><th>Bài</th><th>Đã mở</th><th>Học xong</th></tr></thead>
          {NHOM.map((g) => <tbody key={g.ma}><tr><th colSpan={3} scope="colgroup">{g.ten}</th></tr>{BAI.filter((x) => x.ma[0] === g.ma).map((x) => { const [mo, xong] = b.bai[x.ma] || [0, 0]; return (
            <tr key={x.ma}><td>{x.ten}</td>{[mo, xong].map((n, i) => <td key={i}><div className="thanh"><b>{n}</b><div><i style={{ width: `${p.vao ? n / p.vao * 100 : 0}%` }} /></div></div></td>)}</tr>) })}</tbody>)}
        </table></div>
      </section>

      {[['Làm video AI', p.vao2, BAI2, NHOM2, nhomCua], ['AI cho kế toán', p.vao3, BAI3, NHOM3, nhomCua3]].map(([ten, vao, ds, nhom, cua]) => vao > 0 && <section key={ten}>
        <h2>Từng bài khóa {ten}</h2><p>Trên {vao} người vào học được khóa này.</p>
        <div className="cuon"><table className="bai-bc"><thead><tr><th>Bài</th><th>Đã mở</th><th>Học xong</th></tr></thead>
          {nhom.map((g) => <tbody key={g.ma}><tr><th colSpan={3} scope="colgroup">{g.ten}</th></tr>{ds.filter((x) => cua(x) === g.ma).map((x) => { const [mo, xong] = b.bai[x.ma] || [0, 0]; return (
            <tr key={x.ma}><td>{x.ten}</td>{[mo, xong].map((n, i) => <td key={i}><div className="thanh"><b>{n}</b><div><i style={{ width: `${n / vao * 100}%` }} /></div></div></td>)}</tr>) })}</tbody>)}
        </table></div>
      </section>)}
    </>
  )
}
