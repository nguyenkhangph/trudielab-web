import { useEffect, useRef, useState } from 'react'
import BAI from './bai.json'
import { XEM_THU, xemThu } from './xem-thu.js'

const TEP = import.meta.env.BASE_URL + 'khoa-hoc/'

export default function Ban3D() {
  const o = useRef(null), [ma, setMa] = useState('S1'), [hien, setHien] = useState(false), [hong, setHong] = useState(false)
  const bai = BAI.find((b) => b.ma === ma)
  useEffect(() => {
    let ban, bo = false
    const c = o.current, san = () => setHien(true)
    c.addEventListener('ban-san-sang', san)
    // Tải three.js sau khi trang đã hiện, để chữ và nút không phải chờ
    const mo = () => import('./canh3d.js').then(({ dungBan }) => {
      if (bo) return
      ban = dungBan(c, { tep: TEP, tinh: window.matchMedia('(prefers-reduced-motion: reduce)').matches, khiChon: setMa })
    }).catch(() => setHong(true)) // máy không có WebGL: hiện ảnh tĩnh bàn đã xếp gọn
    const h = setTimeout(mo, 60)
    return () => { bo = true; clearTimeout(h); c.removeEventListener('ban-san-sang', san); ban?.huy() }
  }, [])
  const xem = () => {
    window.dispatchEvent(new CustomEvent('chon-bai', { detail: ma }))
    document.getElementById('bai-hoc')?.scrollIntoView()
  }
  return (
    <div className="ban3d">
      <div className={'san' + (hien ? ' co' : '')}>
        <img src={`${TEP}${hong ? 'ban-gon' : 'ban-bua'}.webp`} alt="Ba mươi kết quả thật của khóa học xếp trên bàn: báo giá, bảng chấm công, lịch bài, bảng tính giá" width="1400" height="933" fetchPriority="high" />
        <canvas ref={o} aria-hidden="true" />
      </div>
      <p className="nhan-to"><span><b>{bai.ten}</b><br />{bai.kq}</span>{XEM_THU.includes(ma) ? <button className="nut sang" onClick={() => xemThu(ma)}>Xem miễn phí</button> : <button className="nut phu" onClick={xem}>Xem bài này</button>}</p>
    </div>
  )
}
