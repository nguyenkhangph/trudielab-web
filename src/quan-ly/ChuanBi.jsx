import { useState } from 'react'
import { goi } from '../chung/goi.js'

const doc64 = (f) => new Promise((ok, hong) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = hong; r.readAsDataURL(f) })

const DS = ({ viec }) => <ul className="chuan-bi">{viec.map(([xong, ten, chu, nut]) => <li key={ten}><i className={xong ? 'da' : ''} role="img" aria-label={xong ? 'Xong' : 'Chưa xong'} /><div><b>{ten}</b><p>{chu}</p></div>{nut}</li>)}</ul>

// Danh sách việc cần xong trước khi bán, làm được ngay trên trang này
export default function ChuanBi({ kho, cai, tai }) {
  const [tt, setTt] = useState(''), [loi, setLoi] = useState('')
  const nap = async (e) => {
    const ds = [...e.target.files]; e.target.value = ''; setLoi('')
    try {
      const nd = ds.find((f) => f.name === 'noi_dung.json'), zip = ds.filter((f) => /^Bo_mau_.*\.zip$/.test(f.name))
      if (!nd && !zip.length) throw new Error('Không thấy noi_dung.json hay file Bo_mau trong thư mục này. Chọn đúng thư mục Du_lieu_khoa_hoc.')
      if (nd) { setTt('Đang nạp nội dung bài'); await goi('quan-ly/nap-bai', { bai: JSON.parse(await nd.text()) }) }
      for (const [i, f] of zip.entries()) { setTt(`Đang nạp bộ mẫu ${i + 1} trên ${zip.length}`); await goi('quan-ly/nap-tep', { ten: f.name, b64: await doc64(f) }) }
      await tai()
      if (!nd && kho.bai < 30) setLoi('Bộ mẫu đã lên, còn thiếu nội dung bài. Chọn thư mục mẹ Du_lieu_khoa_hoc (không phải thư mục tep), hoặc bấm "Chọn file noi_dung.json".')
    } catch (x) { setLoi(x.message) } finally { setTt('') }
  }
  const nap2 = async (e) => {
    const ds = [...e.target.files]; e.target.value = ''; setLoi('')
    try {
      const nd = ds.find((f) => f.name === 'noi_dung.json'), zip = ds.filter((f) => /^Bo_mau_.*(PTatCa|P\d\d)\.zip$/.test(f.name))
      if (!nd || !zip.length) throw new Error('Chọn đúng thư mục Du_lieu_khoa_video, trong đó có noi_dung.json và thư mục tep.')
      const bai = JSON.parse(await nd.text())
      if (!bai.every((x) => /^P\d\d$/.test(x.ma))) throw new Error('Đây là dữ liệu của khóa khác. Chọn thư mục Du_lieu_khoa_video.')
      setTt('Đang nạp nội dung 24 bài'); await goi('quan-ly/nap-bai', { bai })
      for (const [i, f] of zip.entries()) { setTt(`Đang nạp phiếu ${i + 1} trên ${zip.length}`); await goi('quan-ly/nap-tep', { ten: f.name, b64: await doc64(f) }) }
      await tai()
    } catch (x) { setLoi(x.message) } finally { setTt('') }
  }
  const noi2 = async () => {
    setLoi(''); setTt('Đang lấy danh sách video từ Bunny')
    try { const r = await goi('quan-ly/noi-video', {}); await tai(); if (r.so2 < 24) setLoi(`Mới thấy ${r.so2} trên 24 video. Tên video trên Bunny phải là P01.mp4 tới P24.mp4.`) }
    catch (x) { setLoi(x.message) } finally { setTt('') }
  }
  const noi = async () => {
    setLoi(''); setTt('Đang lấy danh sách video từ Bunny')
    try { const r = await goi('quan-ly/noi-video', {}); await tai(); if (r.so < 30) setLoi(`Mới thấy ${r.so} video. Tên video trên Bunny phải bắt đầu bằng mã bài, ví dụ N1.mp4.`) }
    catch (x) { setLoi(x.message) } finally { setTt('') }
  }
  const VIEC = [
    [kho.bai >= 30 && kho.tep >= 31, 'Nạp bài học và bộ mẫu', `Đang có ${kho.bai} trên 30 bài, ${kho.tep} trên 31 file bộ mẫu.`, kho.tep >= 31 && kho.bai < 30 ? <label key="j" className="chep">Chọn file noi_dung.json<input type="file" accept=".json" hidden onChange={nap} disabled={!!tt} /></label> : <label key="n" className="chep">Chọn thư mục Du_lieu_khoa_hoc<input type="file" webkitdirectory="" multiple hidden onChange={nap} disabled={!!tt} /></label>],
    [cai.bunny && kho.video >= 30, 'Gắn video', cai.bunny ? `Đã gắn ${kho.video} trên 30 video.` : 'Cần đặt BUNNY_LIBRARY_ID và BUNNY_TOKEN_KEY trên Vercel.', cai.bunnyApi && kho.bai > 0 && <button key="v" className="chep" onClick={noi} disabled={!!tt}>Lấy video từ Bunny</button>],
    [cai.nganHang, 'Tài khoản nhận tiền', cai.nganHang ? 'Đã đặt.' : 'Cần đặt NGAN_HANG, SO_TAI_KHOAN, CHU_TAI_KHOAN trên Vercel.'],
    [cai.sepay, 'Tự xác nhận chuyển khoản', cai.sepay ? 'Đã đặt mã SePay.' : 'Cần đặt SEPAY_WEBHOOK_SECRET trên Vercel.'],
    [new Date(cai.moBan) <= new Date(), 'Mở bán', `${new Date(cai.moBan).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })}, tự mở đúng giờ này.`],
  ]
  const VIEC2 = [
    [kho.bai2 >= 24 && kho.tep2 >= 25, '1. Nạp bài học và phiếu câu lệnh', `Đang có ${kho.bai2} trên 24 bài, ${kho.tep2} trên 25 file phiếu.`, <label key="n2" className="chep">Chọn thư mục Du_lieu_khoa_video<input type="file" webkitdirectory="" multiple hidden onChange={nap2} disabled={!!tt} /></label>],
    [kho.video2 >= 24, '2. Tải 24 video lên Bunny rồi gắn vào bài', `Đã gắn ${kho.video2} trên 24 video. Kéo các file P01.mp4 tới P24.mp4 trong thư mục video vào Bunny Stream, đợi chạy xong rồi bấm nút.`, cai.bunnyApi && kho.bai2 > 0 && <button key="v2" className="chep" onClick={noi2} disabled={!!tt}>Lấy video từ Bunny</button>],
  ]
  const xong1 = VIEC.slice(0, 4).every((v) => v[0]), xong2 = VIEC2.every((v) => v[0])
  if (xong1 && xong2) return null
  return (
    <section>
      {!xong1 && <><h2>Việc cần xong trước khi bán</h2><DS viec={VIEC} /></>}
      {!xong2 && <><h2>Mở bán khóa Làm video AI</h2><p>Xong hai việc dưới đây thì khóa tự mở bán.</p><DS viec={VIEC2} /></>}
      {tt && <p className="cho" role="status">{tt}</p>}
      {loi && <p className="loi" role="alert">{loi}</p>}
    </section>
  )
}
