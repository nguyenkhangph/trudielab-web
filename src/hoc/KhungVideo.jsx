import { useEffect, useRef, useState } from 'react'

const CHO = [['left', 5, 10], ['right', 6, 72], ['right', 9, 24], ['left', 7, 70], ['left', 26, 46], ['right', 5, 48], ['left', 9, 38], ['right', 24, 78], ['left', 24, 14]]

// Email người học chạy trên video. Quay màn hình hay chụp lại thì bản đó vẫn mang email này.
function DauTen({ email }) {
  const [i, setI] = useState(() => Math.floor(Math.random() * CHO.length))
  useEffect(() => {
    const t = setInterval(() => setI((c) => (c + 1 + Math.floor(Math.random() * (CHO.length - 1))) % CHO.length), 12000)
    return () => clearInterval(t)
  }, [])
  return <span className="dau-ten" aria-hidden="true" style={{ [CHO[i][0]]: CHO[i][1] + '%', top: CHO[i][2] + '%' }}>{email}</span>
}

// Phóng to cả khung (video và email) thay cho nút phóng to của trình phát, vì nút đó chỉ phóng riêng video.
export default function KhungVideo({ src, ten, email }) {
  const khung = useRef(null), nut = useRef(null)
  const [to, setTo] = useState(false) // 'that': toàn màn hình của trình duyệt; 'gia': phủ kín trang, dùng cho iPhone
  useEffect(() => {
    const f = () => setTo((c) => (document.fullscreenElement || document.webkitFullscreenElement) === khung.current ? 'that' : c === 'that' ? false : c)
    document.addEventListener('fullscreenchange', f); document.addEventListener('webkitfullscreenchange', f)
    return () => { document.removeEventListener('fullscreenchange', f); document.removeEventListener('webkitfullscreenchange', f) }
  }, [])
  useEffect(() => {
    if (to !== 'gia') return
    const cu = document.body.style.overflow, f = (e) => e.key === 'Escape' && setTo(false)
    document.body.style.overflow = 'hidden'; window.addEventListener('keydown', f)
    return () => { document.body.style.overflow = cu; window.removeEventListener('keydown', f) }
  }, [to])
  const doi = async () => {
    const k = khung.current
    if (to === 'that') return (document.exitFullscreen || document.webkitExitFullscreen).call(document)
    if (to) return setTo(false)
    const mo = k.requestFullscreen || k.webkitRequestFullscreen
    try { if (!mo) throw new Error(); await mo.call(k) } catch { return setTo('gia') }
    try { await window.screen.orientation.lock('landscape') } catch { /* máy tính và một số máy không cho xoay */ }
    nut.current?.focus()
  }
  return (
    <>
      <div ref={khung} className={'khung khung-hoc' + (to ? ' dang-to' : '') + (to === 'gia' ? ' phu-kin' : '')} onContextMenu={(e) => e.preventDefault()}>
        <div className="man">
          <iframe src={src} title={`Video bài ${ten}`} allow="accelerometer; gyroscope; encrypted-media" />
          <DauTen email={email} />
          {to && <button ref={nut} type="button" className="thu-nho" onClick={doi}>Thu nhỏ</button>}
        </div>
      </div>
      <div className="duoi-video"><button type="button" className="nut phu" onClick={doi}>Xem toàn màn hình</button><p className="nho">Video hiện email của anh chị. Xin đừng quay hoặc chia sẻ lại.</p></div>
    </>
  )
}
