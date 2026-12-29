import { useEffect, useRef } from 'react'
import { CAC_KHOA } from './cac-khoa.js'
import { useSapMo } from './da-mo.js'

// Thanh chọn khóa, đặt ngay dưới phần đầu trang của mỗi trang bán
export default function ThanhKhoa({ dang }) {
  const sap = useSapMo()
  return (
    <nav className="thanh-khoa" aria-label="Các khóa học"><div className="rong">
      {CAC_KHOA.map((k) => <a key={k.ma} href={k.trang} aria-current={k.ma === dang ? 'page' : undefined}><span className="dai">{k.ten}</span><span className="ngan">{k.ngan}</span>{sap(k) && <small>Sắp mở</small>}</a>)}
    </div></nav>
  )
}

// Nút Khóa học ở đầu trang chủ, bấm ra danh sách khóa
export function MenuKhoa() {
  const o = useRef(null), sap = useSapMo()
  useEffect(() => {
    const dong = (e) => { const d = o.current; if (d?.open && (e.type === 'keydown' ? e.key === 'Escape' : !d.contains(e.target))) { d.open = false; if (e.type === 'keydown') d.firstChild.focus() } }
    document.addEventListener('click', dong); document.addEventListener('keydown', dong)
    return () => { document.removeEventListener('click', dong); document.removeEventListener('keydown', dong) }
  }, [])
  return (
    <details className="menu-khoa" ref={o}><summary>Khóa học</summary>
      <div>{CAC_KHOA.map((k) => <a key={k.ma} href={k.trang}>{k.ten}{sap(k) && <small>Sắp mở</small>}</a>)}<a href="/so-tay/">Sổ tay miễn phí</a><a className="rieng" href="/hoc/">Vào học</a></div>
    </details>
  )
}

// Thẻ khóa học có ảnh và giá. bo: mã khóa đang xem, bỏ khỏi danh sách
export function BaKhoa({ bo }) {
  const sap = useSapMo()
  return (
    <ul className="ba-khoa">{CAC_KHOA.filter((k) => k.ma !== bo).map((k) => (
      <li key={k.ma}><a href={k.trang}>
        <img src={k.anh} alt="" loading="lazy" width="640" height="360" />
        <h3>{k.tenDai}{sap(k) && <small>Sắp mở</small>}</h3>
        <p>{k.mo}</p>
        <p className="gia-khoa">{!sap(k) ? <><b>{k.gia}</b> <s aria-label={`Giá thường ${k.thuong}`}>{k.thuong}</s></> : <b>Chưa mở bán</b>}</p>
        <span className="xem">{k.nut}</span>
      </a></li>
    ))}</ul>
  )
}

// Phần cuối mỗi trang bán: dẫn sang các khóa còn lại
export function KhoaKhac({ dang }) {
  return <section className="khoa-khac" aria-labelledby="khoa-khac-h"><div className="rong"><h2 id="khoa-khac-h">Khóa khác của TrudieLab</h2><BaKhoa bo={dang} /></div></section>
}
