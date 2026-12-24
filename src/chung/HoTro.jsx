import { useEffect, useState } from 'react'
import { LINK_ZALO } from '../khoa-hoc/cau-hinh.js'

// Nút hỏi qua Zalo nổi ở góc trên máy tính, hiện sau khi cuộn (ngay: hiện luôn).
// Có nutChinh thì điện thoại hiện thành thanh dưới màn hình, ẩn khi đang ở ô đăng ký (an).
export default function HoTro({ nutChinh, an, ngay }) {
  const [hien, setHien] = useState(!!ngay), [che, setChe] = useState(false)
  useEffect(() => {
    if (ngay) return
    const f = () => setHien(scrollY > innerHeight * .7)
    f(); addEventListener('scroll', f, { passive: true })
    const o = new IntersectionObserver(([e]) => setChe(e.isIntersecting)), c = an && document.querySelector(an)
    if (c) o.observe(c)
    return () => { removeEventListener('scroll', f); o.disconnect() }
  }, [ngay, an])
  return (
    <div className={'ho-tro-noi' + (nutChinh ? ' co-nut' : '') + (hien && !che ? ' hien' : '')}>
      {nutChinh}
      <a className="nut-zalo" href={LINK_ZALO} target="_blank" rel="noreferrer">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16v11H11l-4.5 4V16H4z" /></svg>
        <span>Hỏi <i>qua </i>Zalo</span>
      </a>
    </div>
  )
}
