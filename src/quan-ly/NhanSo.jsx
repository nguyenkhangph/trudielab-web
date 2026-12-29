import { useCallback, useEffect, useState } from 'react'
import { goi } from '../chung/goi.js'

const NGUON = { 'khoa-1': 'Trang khóa người đi làm', 'khoa-2': 'Trang khóa video', 'khoa-3': 'Trang khóa kế toán', 'trang-so-tay': 'Trang sổ tay' }
const ngay = (x) => new Date(x).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
const tt = (x) => x.da_mua ? 'Đã mua' : x.co_tai_khoan ? 'Có tài khoản, chưa mua' : 'Chưa đăng ký'

// Người để lại Zalo để nhận sổ tay miễn phí
export default function NhanSo() {
  const [ds, setDs] = useState(null), [loi, setLoi] = useState(''), [hoi, setHoi] = useState(0)
  const tai = useCallback(() => goi('quan-ly/so-tay').then(setDs).catch((e) => setLoi(e.message)), [])
  useEffect(() => { tai() }, [tai])
  const xoa = async (id) => { try { await goi('quan-ly/xoa-so-tay', { id }); setHoi(0); await tai() } catch (e) { setLoi(e.message) } }
  if (loi) return <p className="loi" role="alert">{loi}</p>
  if (!ds) return <p role="status">Đang mở</p>
  return (
    <section>
      <h2>{ds.length} người nhận sổ tay</h2>
      <p>Bấm số Zalo để nhắn. Ai bảo không muốn nhận tin thì xóa khỏi danh sách. Đường dẫn gửi kèm bài Facebook: <b>trudielab.com/so-tay</b></p>
      {ds.length > 0 && <div className="cuon"><table><thead><tr><th>Tên</th><th>Zalo</th><th>Trạng thái</th><th>Nhận ở đâu</th><th>Lúc</th><th>Việc</th></tr></thead>
        <tbody>{ds.map((x) => <tr key={x.id}><td><b>{x.ten}</b></td><td><a href={'https://zalo.me/' + x.zalo} target="_blank" rel="noreferrer">{x.zalo}</a></td><td>{tt(x)}</td><td>{NGUON[x.nguon] || ''}</td><td>{ngay(x.tao_luc)}</td>
          <td className="viec">{hoi === x.id ? <><button className="chep" onClick={() => xoa(x.id)}>Xóa hẳn</button><button className="chep" onClick={() => setHoi(0)}>Thôi</button></> : <button className="chep" onClick={() => setHoi(x.id)}>Xóa</button>}</td></tr>)}</tbody></table></div>}
      {!ds.length && <p>Chưa có ai.</p>}
    </section>
  )
}
