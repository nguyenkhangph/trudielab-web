import { useEffect, useRef } from 'react'
import { CAC_KHOA } from './cac-khoa.js'

// Thanh chọn khóa, đặt ngay dưới phần đầu trang của mỗi trang bán
export default function ThanhKhoa({ dang }) {
  return (
    <nav className="thanh-khoa" aria-label="Các khóa học"><div className="rong">
      {CAC_KHOA.map((k) => <a key={k.ma} href={k.trang} aria-current={k.ma === dang ? 'page' : undefined}><span className="dai">{k.ten}</span><span className="ngan">{k.ngan}</span>{k.sapMo && <small>Sắp mở</small>}</a>)}
    </div></nav>
  )
}

// Nút Khóa học ở đầu trang chủ, bấm ra danh sách khóa
export function MenuKhoa() {
  const o = useRef(null)
  useEffect(() => {
    const dong = (e) => { const d = o.current; if (d?.open && (e.type === 'keydown' ? e.key === 'Escape' : !d.contains(e.target))) { d.open = false; if (e.type === 'keydown') d.firstChild.focus() } }
    document.addEventListener('click', dong); document.addEventListener('keydown', dong)
    return () => { document.removeEventListener('click', dong); document.removeEventListener('keydown', dong) }
  }, [])
  return (
    <details className="menu-khoa" ref={o}><summary>Khóa học</summary>
      <div>{CAC_KHOA.map((k) => <a key={k.ma} href={k.trang}>{k.ten}{k.sapMo && <small>Sắp mở</small>}</a>)}<a className="rieng" href="/hoc/">Vào học</a></div>
    </details>
  )
}
