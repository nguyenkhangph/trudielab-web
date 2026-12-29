import { Fragment, useState } from 'react'
import { goi } from '../chung/goi.js'

const doc64 = (f) => new Promise((ok, hong) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = hong; r.readAsDataURL(f) })

const DS = ({ viec }) => <ul className="chuan-bi">{viec.map(([xong, ten, chu, nut]) => <li key={ten}><i className={xong ? 'da' : ''} role="img" aria-label={xong ? 'Xong' : 'Chưa xong'} /><div><b>{ten}</b><p>{chu}</p></div>{nut}</li>)}</ul>

// Danh sách việc cần xong trước khi bán, làm được ngay trên trang này
const KHOA_MOI = {
  2: { ten: 'Làm video AI', chu: 'P', dau: 'P01', cuoi: 'P24', so: 24, thuMuc: 'Du_lieu_khoa_video' },
  3: { ten: 'AI cho kế toán', chu: 'K', dau: 'K00', cuoi: 'K10', so: 11, thuMuc: 'Du_lieu_khoa_ke_toan' },
}

export default function ChuanBi({ kho, cai, tai }) {
  const [tt, setTt] = useState(''), [loi, setLoi] = useState(''), [da, setDa] = useState('')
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
  // Khóa 2 và 3 nạp giống nhau, chỉ khác mã bài và tên thư mục
  const napKhoa = (k) => async (e) => {
    const { chu, thuMuc, so } = KHOA_MOI[k]
    const ds = [...e.target.files]; e.target.value = ''; setLoi('')
    try {
      const nd = ds.find((f) => f.name === 'noi_dung.json'), zip = ds.filter((f) => new RegExp(`^Bo_mau_.*${chu}(TatCa|\\d\\d)\\.zip$`).test(f.name))
      if (!nd || !zip.length) throw new Error(`Chọn đúng thư mục ${thuMuc}, trong đó có noi_dung.json và thư mục tep.`)
      const bai = JSON.parse(await nd.text())
      if (!bai.every((x) => x.ma[0] === chu)) throw new Error(`Đây là dữ liệu của khóa khác. Chọn thư mục ${thuMuc}.`)
      setTt(`Đang nạp nội dung ${so} bài`); await goi('quan-ly/nap-bai', { bai })
      for (const [i, f] of zip.entries()) { setTt(`Đang nạp phiếu ${i + 1} trên ${zip.length}`); await goi('quan-ly/nap-tep', { ten: f.name, b64: await doc64(f) }) }
      await tai()
    } catch (x) { setLoi(x.message) } finally { setTt('') }
  }
  const noiKhoa = (k) => async () => {
    const { dau, cuoi, so } = KHOA_MOI[k]
    setLoi(''); setTt('Đang lấy danh sách video từ Bunny')
    try { const r = await goi('quan-ly/noi-video', {}); await tai(); if (r['so' + k] < so) setLoi(`Mới thấy ${r['so' + k]} trên ${so} video. Tên video trên Bunny phải là ${dau}.mp4 tới ${cuoi}.mp4.`) }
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
  const viecKhoa = (k) => {
    const { dau, cuoi, so, thuMuc } = KHOA_MOI[k], bai = kho['bai' + k], tep = kho['tep' + k], video = kho['video' + k]
    return [
      [bai >= so && tep > so, '1. Nạp bài học và file cho học viên', `Đang có ${bai} trên ${so} bài, ${tep} trên ${so + 1} file.`, <label key={'n' + k} className="chep">Chọn thư mục {thuMuc}<input type="file" webkitdirectory="" multiple hidden onChange={napKhoa(k)} disabled={!!tt} /></label>],
      [video >= so, `2. Tải ${so} video lên Bunny rồi gắn vào bài`, `Đã gắn ${video} trên ${so} video. Kéo các file ${dau}.mp4 tới ${cuoi}.mp4 trong thư mục video vào Bunny Stream, đợi chạy xong rồi bấm nút.`, cai.bunnyApi && bai > 0 && <button key={'v' + k} className="chep" onClick={noiKhoa(k)} disabled={!!tt}>Lấy video từ Bunny</button>],
    ]
  }
  const xong1 = VIEC.slice(0, 4).every((v) => v[0]), con = [2, 3].map((k) => [k, viecKhoa(k)]).filter(([, v]) => !v.every((x) => x[0]))
  // Dùng khi khóa đã bán mà cần thay nội dung hoặc file: chọn thư mục, có gì nạp nấy
  const capNhat = async (e) => {
    const ds = [...e.target.files]; e.target.value = ''; setLoi(''); setDa('')
    try {
      const nd = ds.filter((f) => /^noi_dung.*\.json$/.test(f.name)), tep = ds.filter((f) => /^(Bo_mau_.*\.zip|So_tay_.*\.pdf)$/.test(f.name))
      if (!nd.length && !tep.length) throw new Error('Thư mục này không có nội dung bài, bộ mẫu hay sổ tay.')
      for (const f of nd) { setTt('Đang nạp ' + f.name); await goi('quan-ly/nap-bai', { bai: JSON.parse(await f.text()) }) }
      for (const [i, f] of tep.entries()) { setTt(`Đang nạp file ${i + 1} trên ${tep.length}`); await goi('quan-ly/nap-tep', { ten: f.name, b64: await doc64(f) }) }
      await tai(); setDa(`Đã cập nhật ${nd.length} phần nội dung và ${tep.length} file.`)
    } catch (x) { setLoi(x.message) } finally { setTt('') }
  }
  return (
    <section>
      {!xong1 && <><h2>Việc cần xong trước khi bán</h2><DS viec={VIEC} /></>}
      {con.map(([k, v]) => <Fragment key={k}><h2>Mở bán khóa {KHOA_MOI[k].ten}</h2><p>Xong hai việc dưới đây thì khóa tự mở bán.</p><DS viec={v} /></Fragment>)}
      <h2>Cập nhật nội dung khóa học</h2>
      <ul className="chuan-bi"><li><i role="img" aria-label="Tùy chọn" /><div><b>Thay nội dung bài, bộ mẫu hoặc sổ tay</b><p>Chọn thư mục Cap_nhat_khoa_hoc. Video và tiến độ của học viên giữ nguyên.</p></div><label className="chep">Chọn thư mục<input type="file" webkitdirectory="" multiple hidden onChange={capNhat} disabled={!!tt} /></label></li></ul>
      {da && <p role="status">{da}</p>}
      {tt && <p className="cho" role="status">{tt}</p>}
      {loi && <p className="loi" role="alert">{loi}</p>}
    </section>
  )
}
