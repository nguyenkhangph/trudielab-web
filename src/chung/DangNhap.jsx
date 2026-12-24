import { useState } from 'react'
import { goi } from './goi.js'

const O = ({ nhan, goiY, ...p }) => <label>{nhan}<input {...p} />{goiY && <small>{goiY}</small>}</label>

// kieu: 'dang-ky' | 'dang-nhap' | 'dat-lai'
export function BieuMau({ kieu, tieuDe, nut, ma, xong, cuoi }) {
  const [f, setF] = useState({ ten: '', email: '', zalo: '', viec: '', matKhau: '' })
  const [loi, setLoi] = useState(''), [ban, setBan] = useState(false)
  const o = (k) => ({ id: `${kieu}-${k}`, value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }), required: true })
  const gui = async (e) => {
    e.preventDefault(); setLoi(''); setBan(true)
    try { await goi(kieu === 'dat-lai' ? 'dat-lai-mat-khau' : kieu, kieu === 'dat-lai' ? { ma, matKhau: f.matKhau } : f); await xong() }
    catch (x) { setLoi(x.message); setBan(false) }
  }
  return (
    <form className="form" onSubmit={gui}>
      <h3>{tieuDe}</h3>
      {kieu === 'dang-ky' && <O nhan="Họ và tên" autoComplete="name" {...o('ten')} />}
      {kieu !== 'dat-lai' && <O nhan="Email" type="email" autoComplete="email" {...o('email')} />}
      {kieu === 'dang-ky' && <O nhan="Số Zalo" type="tel" inputMode="tel" autoComplete="tel" pattern="[0-9 +.]{9,15}" title="Số điện thoại từ 9 đến 15 chữ số" {...o('zalo')} />}
      {kieu === 'dang-ky' && (
        <label>Công việc hiện tại
          <select {...o('viec')} required={false}>
            <option value="">Chọn một mục</option>
            {['Bán hàng, chăm sóc khách', 'Văn phòng, kế toán, nhân sự', 'Marketing', 'Bán hàng online', 'Chủ doanh nghiệp', 'Việc khác'].map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
      )}
      <O nhan={kieu === 'dang-nhap' ? 'Mật khẩu' : 'Đặt mật khẩu'} type="password" autoComplete={kieu === 'dang-nhap' ? 'current-password' : 'new-password'} minLength={kieu === 'dang-nhap' ? undefined : 8} goiY={kieu === 'dang-nhap' ? '' : 'Ít nhất 8 ký tự, dùng để đăng nhập vào học.'} {...o('matKhau')} />
      {loi && <p className="loi" role="alert">{loi}</p>}
      <button className="nut chinh" disabled={ban}>{ban ? 'Đang gửi' : nut}</button>
      {cuoi}
    </form>
  )
}
