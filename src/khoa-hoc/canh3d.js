// Bàn giấy: 30 kết quả thật của khóa học rơi xuống lộn xộn rồi tự xếp thành 5 cột theo nhóm việc.
import {
  AmbientLight, Color, DirectionalLight, DoubleSide, Group, HemisphereLight, Mesh, MeshStandardMaterial, VSMShadowMap,
  ExtrudeGeometry, PerspectiveCamera, PlaneGeometry, Shape, LineLoop, BufferGeometry, LineBasicMaterial, Quaternion, Euler, Raycaster, Scene, SRGBColorSpace, TextureLoader, Vector2, Vector3, WebGLRenderer,
  LinearFilter, LinearMipmapLinearFilter,
} from 'three'

const COT = 'NSVMO', RONG = 2, CAO = RONG * 252 / 512
const kep = (x) => Math.min(1, Math.max(0, x))
const em = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2)
// số ngẫu nhiên cố định để lần nào mở cũng ra cùng một bố cục
let hat = 11
const nn = () => { hat = (hat * 16807) % 2147483647; return hat / 2147483647 }

export function dungBan(canvas, { tep, tinh, khiChon }) {
  const ve = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
  ve.outputColorSpace = SRGBColorSpace
  ve.shadowMap.enabled = true
  ve.shadowMap.type = VSMShadowMap
  const canh = new Scene(), may = new PerspectiveCamera(26, 1, 0.1, 60), ban = new Group()
  canh.add(ban)
  canh.add(new AmbientLight(0xffffff, 1.0), new HemisphereLight(0xffffff, 0xb9c2d6, 0.75))
  const den = new DirectionalLight(0xffffff, 1.55)
  den.position.set(-3.4, 12, 3.2)
  den.castShadow = true
  den.shadow.mapSize.set(2048, 2048)
  den.shadow.radius = 9
  den.shadow.blurSamples = 18
  den.shadow.bias = -0.0004
  den.shadow.normalBias = 0.01
  Object.assign(den.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 26 })
  canh.add(den)
  // tấm lót bàn: navy, viền chỉ vàng
  const bo = (w, h, b) => { const h2 = new Shape(); const x = w / 2, y = h / 2; h2.moveTo(-x + b, -y).lineTo(x - b, -y).quadraticCurveTo(x, -y, x, -y + b).lineTo(x, y - b).quadraticCurveTo(x, y, x - b, y).lineTo(-x + b, y).quadraticCurveTo(-x, y, -x, y - b).lineTo(-x, -y + b).quadraticCurveTo(-x, -y, -x + b, -y); return h2 }
  const mat = new Mesh(new ExtrudeGeometry(bo(12.1, 9.1, 0.42), { depth: 0.16, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 4, curveSegments: 20 }), new MeshStandardMaterial({ color: 0x0a1738, roughness: 0.92, metalness: 0 }))
  mat.rotation.x = -Math.PI / 2
  mat.position.set(0, -0.2, 0.35)
  mat.receiveShadow = true
  const chi = new LineLoop(new BufferGeometry().setFromPoints(bo(11.75, 8.75, 0.34).getPoints(20)), new LineBasicMaterial({ color: 0xc5a059 }))
  chi.rotation.x = -Math.PI / 2
  chi.position.set(0, 0.004, 0.35)
  ban.add(mat, chi)

  const tai = new TextureLoader()
  const nap = (u) => new Promise((ok, hong) => tai.load(u, (t) => { t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; ok(t) }, undefined, hong))
  const giay = new Color(0xffffff)
  const NGHIENG = new Quaternion().setFromEuler(new Euler(-0.16, 0.2, 0.035))
  const NAM = new Quaternion().setFromEuler(new Euler(-Math.PI / 2, 0, 0))
  const to = []
  let anh, xong = false, huy = false, troi = 0, truoc = 0, khung = 0, thay = true
  let noi = null, luiNoi = 0, tuDong = true, choTay = 0, re = null
  const chuot = new Vector2(0, 0), chuotMuot = new Vector2(0, 0), tia = new Raycaster()

  function taoTo() {
    for (let i = 0; i < 30; i++) {
      const c = Math.floor(i / 6), r = i % 6, g = new PlaneGeometry(RONG, CAO, 14, 4), uv = g.attributes.uv
      for (let k = 0; k < uv.count; k++) uv.setXY(k, (c + uv.getX(k)) / 5, 1 - (r + 1 - uv.getY(k)) / 6)
      const m = new Mesh(g, new MeshStandardMaterial({ map: anh, color: giay, roughness: 0.86, metalness: 0, side: DoubleSide }))
      m.castShadow = m.receiveShadow = true
      const x = (c - 2) * 2.2, z = (r - 2.5) * 1.2 + 0.35
      const goc = nn() * Math.PI * 2, xa = nn() ** 0.8
      const t = {
        m, ma: COT[c] + (r + 1), goc0: g.attributes.position.array.slice(), cong: -1,
        gon: new Vector3(x, 0.012, z), gonQ: NAM.clone(),
        bua: new Vector3(Math.cos(goc) * xa * 3.6, 0.03 + i * 0.045, Math.sin(goc) * xa * 2.3 + 0.35), buaQ: new Quaternion().setFromEuler(new Euler(-Math.PI / 2 + (nn() - 0.5) * 0.12, (nn() - 0.5) * 0.12, (nn() - 0.5) * 2.6)),
        tre: 0.75 + (c * 0.09 + r * 0.05) + nn() * 0.12, len: 0, lat: nn(),
      }
      m.userData.t = t
      ban.add(m)
      to.push(t)
    }
  }
  // uốn cong tờ giấy theo chiều ngang
  function uon(t, k) {
    if (Math.abs(k - t.cong) < 0.002) return
    t.cong = k
    const p = t.m.geometry.attributes.position, a = t.goc0
    for (let i = 0; i < p.count; i++) { const x = a[i * 3] / (RONG / 2), y = a[i * 3 + 1] / (CAO / 2); p.setZ(i, k * (0.26 * x * x - 0.05 + 0.1 * x * y)) }
    p.needsUpdate = true
    t.m.geometry.computeVertexNormals()
  }

  // tờ đang giơ lên trước mặt
  const lon = new Map()
  async function noiBat(ma) {
    const t = to.find((x) => x.ma === ma)
    if (!t || noi === t) return
    noi = t; luiNoi = 0; thay = true
    khiChon(ma)
    if (!lon.has(ma)) {
      lon.set(ma, null)
      try {
        const h = await nap(`${tep}kq/${ma}.webp`)
        if (huy) return h.dispose()
        h.repeat.set(5, 6); h.offset.set(-COT.indexOf(ma[0]), -(6 - Number(ma[1])))
        lon.set(ma, h); t.m.material.map = h; t.m.material.needsUpdate = true; thay = true
      } catch { lon.delete(ma) }
    }
  }
  const LUOT = ['S1', 'V3', 'O4', 'M1', 'V1', 'S6', 'O2', 'V4']
  let luot = 0

  const vt = new Vector3(), q = new Quaternion(), vtN = new Vector3(), qN = new Quaternion(), nghich = new Quaternion()
  function buoc(luc) {
    khung = 0
    if (huy) return
    const g = Math.min(0.05, (luc - truoc) / 1000 || 0.016); truoc = luc
    if (xong) troi += g // đợi khung hình đầu vẽ xong mới bắt đầu
    const s = tinh ? 99 : troi
    chuotMuot.lerp(chuot, 1 - Math.exp(-g * 5))
    ban.rotation.y = chuotMuot.x * 0.075; ban.rotation.x = chuotMuot.y * 0.03
    // vị trí giơ lên: ngay trước máy quay, tính theo hệ của mặt bàn
    may.getWorldDirection(vtN).multiplyScalar(xaNoi).add(may.position); vtN.y -= haNoi
    ban.updateMatrixWorld(); ban.worldToLocal(vtN)
    nghich.copy(ban.quaternion).invert(); qN.copy(may.quaternion).multiply(NGHIENG).premultiply(nghich)
    let dong = chuotMuot.distanceTo(chuot) > 0.001
    for (const t of to) {
      const k = em(kep((s - t.tre) / 0.95))
      vt.lerpVectors(t.bua, t.gon, k); vt.y += Math.sin(k * Math.PI) * (0.5 + t.lat * 0.9)
      q.slerpQuaternions(t.buaQ, t.gonQ, k)
      let c = 0.22 * (1 - k) + Math.sin(k * Math.PI) * 0.9
      const dich = t === noi ? 1 : 0, cu = t.len
      t.len += (dich - t.len) * (1 - Math.exp(-g * (dich ? 4.2 : 5.5)))
      if (tinh) t.len = dich
      if (Math.abs(dich - t.len) < 0.0008) t.len = dich
      if (t.len !== cu || (s < 4 && !tinh)) dong = true
      if (t.len > 0) {
        const e = t.len * t.len * (3 - 2 * t.len)
        vt.lerp(vtN, e); vt.y += Math.sin(e * Math.PI) * 0.35; q.slerp(qN, e); c = c * (1 - e) + Math.sin(e * Math.PI) * 0.8 + e * 0.1
        t.m.scale.setScalar(1 + e * (toNoi - 1))
      } else t.m.scale.setScalar(1)
      const nhac = t === re && t !== noi ? 0.16 : 0
      t.nhac = (t.nhac || 0) + (nhac - (t.nhac || 0)) * (1 - Math.exp(-g * 12))
      if (Math.abs(nhac - t.nhac) > 0.001) dong = true
      vt.y += t.nhac; c += t.nhac * 1.4
      t.m.position.copy(vt); t.m.quaternion.copy(q); uon(t, c)
    }
    if (!tinh && s > 2.7 && !noi) noiBat(LUOT[0])
    if (!tinh && noi && tuDong) { luiNoi += g; if (luiNoi > 4.2) noiBat(LUOT[++luot % LUOT.length]); dong = true }
    if (!tinh && !tuDong && (choTay += g) > 14) { tuDong = true; luiNoi = 3 }
    ve.render(canh, may)
    if (!xong) { xong = true; canvas.dispatchEvent(new Event('ban-san-sang')) }
    if (thay || dong || !tuDong) { thay = false; xin() }
  }
  let hien = true
  const xin = () => { if (!khung && hien && !huy && anh) { khung = requestAnimationFrame(buoc) } }

  let xaNoi = 6, haNoi = 0, toNoi = 1
  function co() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    ve.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); ve.setSize(w, h, false)
    may.aspect = w / h
    // lùi máy cho đủ 5 cột, bàn nằm nửa trên, tờ giơ lên nằm nửa dưới
    const xa = 15.2 / (2 * Math.tan((may.fov * Math.PI) / 360) * may.aspect), d = xa
    may.position.set(0, d * 0.72, d * 0.695); may.lookAt(0, 0, 0.62); may.updateProjectionMatrix()
    xaNoi = d * 0.62
    const cn = 2 * Math.tan((may.fov * Math.PI) / 360) * xaNoi
    toNoi = Math.min((cn * may.aspect * 0.62) / RONG, (cn * 0.44) / CAO)
    haNoi = cn * 0.13
    thay = true; xin()
  }
  const soCo = new ResizeObserver(co)
  const soHien = new IntersectionObserver(([e]) => { hien = e.isIntersecting; if (hien) { truoc = performance.now(); thay = true; xin() } })

  const lay = (e) => {
    const b = canvas.getBoundingClientRect(), p = new Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1)
    tia.setFromCamera(p, may)
    return [p, tia.intersectObjects(to.map((t) => t.m))[0]?.object.userData.t || null]
  }
  const di = (e) => { if (e.pointerType === 'touch' || tinh) return; const [p, t] = lay(e); chuot.copy(p); if (t !== re) { re = t; canvas.style.cursor = t ? 'pointer' : '' } thay = true; xin() }
  const roi = () => { chuot.set(0, 0); re = null; thay = true; xin() }
  const bam = (e) => { const [, t] = lay(e); if (t) { tuDong = false; choTay = 0; noiBat(t.ma); xin() } }

  nap(`${tep}ban-giay.webp`).then((t) => {
    if (huy) return t.dispose()
    anh = t; taoTo(); soCo.observe(canvas); soHien.observe(canvas)
    canvas.addEventListener('pointermove', di); canvas.addEventListener('pointerleave', roi); canvas.addEventListener('click', bam)
    co()
    if (tinh) noiBat('S1')
    xin()
  }).catch(() => {})

  return {
    chon: (ma) => { tuDong = false; choTay = 0; noiBat(ma); thay = true; xin() },
    huy: () => {
      huy = true; cancelAnimationFrame(khung); soCo.disconnect(); soHien.disconnect()
      canvas.removeEventListener('pointermove', di); canvas.removeEventListener('pointerleave', roi); canvas.removeEventListener('click', bam)
      to.forEach((t) => { t.m.geometry.dispose(); t.m.material.dispose() }); lon.forEach((t) => t?.dispose()); anh?.dispose(); mat.geometry.dispose(); mat.material.dispose(); chi.geometry.dispose(); chi.material.dispose(); ve.dispose()
    },
  }
}
