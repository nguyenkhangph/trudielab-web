import { useEffect, useRef } from 'react'

// Nền sợi tơ, vẽ bằng canvas 2D.
// kieu="go": mối tơ rối quanh ô [data-roi], gỡ thành sợi thẳng rơi vào khung [data-toi] (đầu trang chủ).
// kieu="dai": một dải tơ uốn ngang cả khung. sang: dùng trên nền sáng. cao: vị trí dải theo chiều cao (0 đến 1).
const muot = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const tron = (a, b, t) => a + (b - a) * t

function toRoi(o, i, n, u, t) {
  const f = i / (n - 1), p = i * 2.399
  const goc = p + u * 12 + t * .16, r = .66 + .34 * Math.sin(p * 1.7 + u * 4.5 + t * .22)
  const rx = o.cx + o.r * 1.12 * r * Math.cos(goc), ry = o.cy + o.r * r * Math.sin(goc + p * .5)
  const vao = muot(0, .16, u), ra = muot(.46, .86, u)
  const dx = tron(o.trai, o.phai, f), dy = tron(o.cy, o.day, muot(.42, 1, u))
  const x = tron(rx, dx, ra), y = tron(ry, dy, ra)
  return [tron(o.w + 60, x, vao), tron(o.cy - o.r * 1.5 + f * o.r, y, vao)]
}
function toDai(o, i, n, u, t) {
  const f = i / (n - 1) - .5, x = -40 + u * (o.w + 80), k = x / Math.max(o.w, 700)
  const xoan = Math.sin(k * 5.2 + t * .2) // hai mép dải đổi chỗ nhau, như dải lụa lật mặt
  return [x, o.h * o.cao + Math.sin(k * 4.1 - t * .17) * o.h * .16 + f * xoan * o.h * .42 + Math.sin(k * 9 + f * 3 + t * .3) * 7]
}

export default function Soi({ kieu = 'dai', sang = false, cao = .5 }) {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current, khung = c.parentElement, g = c.getContext('2d')
    if (!g) return
    const tinh = matchMedia('(prefers-reduced-motion: reduce)').matches, go = kieu === 'go'
    let o = null, mau, hat = 0, thay = false, truoc = 0, t = 4, mo = tinh ? 1 : 0, cx = -999, cy = -999, tx = -999, ty = -999
    const do_ = () => {
      const k = khung.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.75)
      if (!k.width) return
      c.width = Math.round(k.width * dpr); c.height = Math.round(k.height * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0)
      o = { w: k.width, h: k.height, cao }
      const day = (x0, y0, x1, y1, ds) => { const m = g.createLinearGradient(x0, y0, x1, y1); ds.forEach(([v, s]) => m.addColorStop(v, s)); return m }
      if (go) {
        const a = khung.querySelector('[data-roi]').getBoundingClientRect(), b = khung.querySelector('[data-toi]').getBoundingClientRect(), hep = k.width < 960
        Object.assign(o, { cx: a.left - k.left + a.width / 2, cy: a.top - k.top + a.height / 2, r: Math.min(a.width * .4, a.height * .5, 210), day: b.top - k.top + 14 })
        o.trai = b.left - k.left + b.width * (hep ? .1 : .5); o.phai = b.right - k.left - b.width * (hep ? .1 : .05)
        mau = day(0, o.cy - o.r, 0, o.day, [[0, '#5a72b8'], [.45, '#a99a78'], [.8, '#e2c587'], [1, '#e2c587']])
      } else {
        mau = sang ? day(0, 0, o.w, 0, [[0, 'rgb(12 24 56 / 0)'], [.25, 'rgb(12 24 56 / .3)'], [.7, 'rgb(176 134 56 / .75)'], [1, 'rgb(176 134 56 / .2)']])
          : day(0, 0, o.w, 0, [[0, 'rgb(90 114 184 / .15)'], [.35, 'rgb(90 114 184 / .75)'], [.75, 'rgb(226 197 135 / .85)'], [1, 'rgb(226 197 135 / .25)']])
      }
    }
    const ve = () => {
      if (!o) return
      const hep = o.w < 700, n = go ? (hep ? 20 : 34) : (hep ? 18 : 30), m = go ? (hep ? 110 : 150) : (hep ? 40 : 72), diem = go ? toRoi : toDai
      g.clearRect(0, 0, o.w, o.h); g.strokeStyle = mau; g.lineWidth = 1.1; g.lineJoin = 'round'
      const day = (x, y) => { // sợi né con trỏ
        const dx = x - cx, dy = y - cy, d = dx * dx + dy * dy
        if (d > 19600 || d < 1) return [x, y]
        const l = (1 - d / 19600) ** 2 * 30 / Math.sqrt(d)
        return [x + dx * l, y + dy * l]
      }
      const den = Math.max(2, Math.round(m * mo))
      for (let i = 0; i < n; i++) {
        g.globalAlpha = (go ? .34 : .3) + .5 * Math.abs(Math.sin(i * 1.9)); g.beginPath()
        for (let j = 0; j <= den; j++) { const [x, y] = day(...diem(o, i, n, j / m, t)); if (j) g.lineTo(x, y); else g.moveTo(x, y) }
        g.stroke()
      }
      if (mo < 1 || tinh) return
      g.fillStyle = sang ? '#a87d2c' : '#ffe9b8' // vài việc chạy dọc sợi
      for (let k = 0; k < (hep ? 4 : 7); k++) {
        const v = (t * (go ? .09 : .045) + k * .37) % 1, i = (k * 5 + 2) % n, [x, y] = day(...diem(o, i, n, go ? .08 + v * .92 : v, t))
        g.globalAlpha = Math.min(1, v * 8, (1 - v) * 8) * .95; g.beginPath(); g.arc(x, y, 2.3, 0, 7); g.fill()
      }
    }
    const chay = (luc) => {
      hat = 0
      const d = Math.min(.05, (luc - truoc) / 1000 || 0); truoc = luc; t += d; mo = Math.min(1, mo + d / 1.9)
      cx += (tx - cx) * .12; cy += (ty - cy) * .12
      ve(); goi()
    }
    const goi = () => { if (thay && !tinh && !document.hidden && !hat) hat = requestAnimationFrame(chay) }
    const dung = () => { cancelAnimationFrame(hat); hat = 0 }
    const xem = new IntersectionObserver(([e]) => { thay = e.isIntersecting; if (thay) { truoc = performance.now(); goi() } else dung() })
    const co = new ResizeObserver(() => { do_(); ve() })
    const an = () => { if (document.hidden) dung(); else { truoc = performance.now(); goi() } }
    const ro = (e) => { if (e.pointerType !== 'mouse') return; const k = khung.getBoundingClientRect(); tx = e.clientX - k.left; ty = e.clientY - k.top; if (cx < -900) { cx = tx; cy = ty } }
    const roi = () => { tx = ty = cx = cy = -999 }
    do_(); ve(); xem.observe(khung); co.observe(khung)
    document.addEventListener('visibilitychange', an); khung.addEventListener('pointermove', ro); khung.addEventListener('pointerleave', roi)
    return () => { dung(); xem.disconnect(); co.disconnect(); document.removeEventListener('visibilitychange', an); khung.removeEventListener('pointermove', ro); khung.removeEventListener('pointerleave', roi) }
  }, [kieu, sang, cao])
  return <canvas ref={ref} className="soi" aria-hidden="true" />
}
