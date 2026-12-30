// Chạy sau vite build. Ghi sẵn chữ vào HTML để Google và công cụ AI đọc được mà không cần chạy mã,
// thêm dữ liệu khai báo (JSON-LD), và tạo sitemap.xml, robots.txt, llms.txt.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { build } from 'vite'
import react from '@vitejs/plugin-react'

const W = 'https://www.trudielab.com', RA = 'dist', TAM = resolve('node_modules/.dung-san')
await build({ configFile: false, plugins: [react()], logLevel: 'warn', publicDir: false, build: { ssr: 'src/dung-san.jsx', outDir: TAM, emptyOutDir: true, rollupOptions: { output: { entryFileNames: 'dung.mjs' } } } })
const { ve, veBai, CAC_TRANG, DS, BAI, CAC_KHOA, BAI_HOC } = await import(pathToFileURL(TAM + '/dung.mjs') + '?' + Date.now())

const chu = (h) => h.replace(/<!--.*?-->/gs, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;| /g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/\s+/g, ' ').replace(/ ([.,?!:;])/g, '$1').trim()
const thoat = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const so = (gia) => Number(gia.replace(/\D/g, ''))
const phutISO = (s) => `PT${Math.floor(s / 60)}M${s % 60}S`
const HOM_NAY = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)

const TO_CHUC = { '@type': 'Organization', '@id': W + '/#to-chuc', name: 'TrudieLab', url: W + '/', logo: W + '/favicon-v3.jpg', email: 'trudielab.ai@gmail.com', telephone: '+84398568035', areaServed: 'VN', description: 'TrudieLab xây hệ thống AI, làm website và dạy dùng AI vào việc thật cho người đi làm và doanh nghiệp vừa và nhỏ ở Việt Nam.', founder: [{ '@type': 'Person', name: 'Trudie (Ms. Trúc)', jobTitle: 'CEO' }, { '@id': W + '/#khang' }] }
const KHANG = { '@type': 'Person', '@id': W + '/#khang', name: 'Phạm Nguyên Khang', jobTitle: 'Đồng sáng lập, phụ trách kỹ thuật', url: 'https://www.phamnguyenkhang.space', sameAs: ['https://www.phamnguyenkhang.space', 'https://github.com/nguyenkhangph', 'https://www.linkedin.com/in/nguyenkhangpham'], alumniOf: 'Óbuda University', worksFor: { '@id': W + '/#to-chuc' } }
const VET = (...ds) => ({ '@type': 'BreadcrumbList', itemListElement: ds.map(([ten, d], i) => ({ '@type': 'ListItem', position: i + 1, name: ten, item: W + d })) })
const HOI = (cap) => ({ '@type': 'FAQPage', mainEntity: cap.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) })
// Hỏi đáp lấy thẳng từ trang, sửa trên trang là ở đây tự đổi theo
const hoiTrongTrang = (h) => { const m = /<section id="hoi-dap".*?<\/section>/s.exec(h); return m ? [...m[0].matchAll(/<summary>(.*?)<\/summary>(.*?)<\/details>/gs)].map((x) => [chu(x[1]), chu(x[2])]) : [] }
const XEM_THU = {
  1: [['N1', 'khoa-hoc/xem-thu-N1.mp4', 'khoa-hoc/bia-N1.webp'], ['S1', 'khoa-hoc/xem-thu-S1.mp4', 'khoa-hoc/bia-S1.webp']],
  2: [['P01', 'khoa-video/xem-thu-P01.mp4', 'khoa-video/bia-P01.webp'], ['P06', 'khoa-video/xem-thu-P06.mp4', 'khoa-video/bia-P06.webp']],
  3: [['K01', 'khoa-ke-toan/xem-thu-1.mp4', 'khoa-ke-toan/bia-1.webp']],
}
function khoa(k) {
  const bai = BAI_HOC[k.ma], u = W + k.trang, tong = bai.reduce((t, b) => t + b.giay, 0)
  const c = { '@type': 'Course', '@id': u + '#khoa', name: k.tenDai, description: k.mo, url: u, image: W + k.anh, inLanguage: 'vi', provider: { '@id': W + '/#to-chuc' }, author: { '@id': W + '/#khang' }, teaches: bai.map((b) => b.ten),
    hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: `PT${Math.floor(tong / 3600)}H${Math.round(tong % 3600 / 60)}M` } }
  // Khóa chưa mở bán thì không khai giá
  if (!k.sapMo) c.offers = { '@type': 'Offer', price: so(k.gia), priceCurrency: 'VND', category: 'Paid', availability: 'https://schema.org/InStock', url: u + '#dang-ky' }
  return [c, ...XEM_THU[k.ma].map(([ma, v, a]) => { const b = bai.find((x) => x.ma === ma); return { '@type': 'VideoObject', name: b.ten, description: `Bài học miễn phí trong khóa ${k.tenDai}: ${b.cb.join(', ')}.`, thumbnailUrl: `${W}/${a}`, contentUrl: `${W}/${v}`, uploadDate: k.ma === 1 ? '2026-12-24T08:00:00+07:00' : '2026-12-28T08:00:00+07:00', duration: phutISO(b.giay), inLanguage: 'vi' } })]
}

const LD = (ds) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ds }).replace(/</g, '\\u003c')}</script>`
const doc = (t) => readFileSync(`${RA}/${t ? t + '/' : ''}index.html`, 'utf8')
function ghi(t, goc, than, ld) {
  if (!goc.includes('<div id="root"></div>')) throw new Error('Không thấy chỗ ghi chữ trong ' + t)
  const h = goc.replace(/\s*<script type="application\/ld\+json">.*?<\/script>/s, '').replace('</head>', () => `  ${LD(ld)}\n  </head>`).replace('<div id="root"></div>', () => `<div id="root">${than}</div>`)
  mkdirSync(`${RA}/${t}`, { recursive: true }); writeFileSync(`${RA}/${t ? t + '/' : ''}index.html`, h)
}

const mauBai = doc('bai-viet'), site = { '@type': 'WebSite', '@id': W + '/#web', name: 'TrudieLab', url: W + '/', inLanguage: 'vi', publisher: { '@id': W + '/#to-chuc' } }
for (const t of CAC_TRANG) {
  const goc = doc(t), h = ve(t), k = CAC_KHOA.find((x) => x.trang === `/${t}/`), hoi = hoiTrongTrang(h)
  const ten = /<title>(.*?)<\/title>/.exec(goc)[1].split(' | ')[0]
  const ld = [TO_CHUC, KHANG, site, ...(t ? [VET(['TrudieLab', '/'], [k ? k.tenDai : ten, `/${t}/`])] : []), ...(k ? khoa(k) : []), ...(hoi.length ? [HOI(hoi)] : [])]
  if (t === 'bai-viet') ld.push({ '@type': 'ItemList', itemListElement: DS.map((b, i) => ({ '@type': 'ListItem', position: i + 1, url: `${W}/bai-viet/${b.duong}/`, name: b.ten })) })
  ghi(t, goc, h, ld)
}
for (const b of DS) {
  const u = `${W}/bai-viet/${b.duong}/`, anh = `${W}/bai-viet/${b.duong}.webp`, n = BAI[b.duong]
  if (!n) throw new Error('Thiếu nội dung bài ' + b.duong)
  const dat = (h, mau, x) => { if (!mau.test(h)) throw new Error('Thiếu thẻ ' + mau); return h.replace(mau, () => x) }
  let g = mauBai
  g = dat(g, /<title>.*?<\/title>/, `<title>${thoat(b.ten)} | TrudieLab</title>`)
  g = dat(g, /<meta name="description"[^>]*>/, `<meta name="description" content="${thoat(b.mo)}" />\n    <meta name="author" content="Phạm Nguyên Khang" />`)
  g = dat(g, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${u}" />`)
  g = dat(g, /<meta property="og:type"[^>]*>/, '<meta property="og:type" content="article" />')
  g = dat(g, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${thoat(b.ten)}" />`)
  g = dat(g, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${thoat(b.mo)}" />`)
  g = dat(g, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${u}" />`)
  g = dat(g, /<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${anh}" />`)
  g = dat(g, /<meta property="og:image:height"[^>]*>/, '<meta property="og:image:height" content="750" />')
  ghi('bai-viet/' + b.duong, g, veBai(b.duong), [TO_CHUC, KHANG, VET(['TrudieLab', '/'], ['Bài viết', '/bai-viet/'], [b.ten, `/bai-viet/${b.duong}/`]),
    { '@type': 'Article', headline: b.ten, description: b.mo, abstract: n.tl, image: anh, datePublished: b.ngay, dateModified: b.ngay, inLanguage: 'vi', author: { '@id': W + '/#khang' }, publisher: { '@id': W + '/#to-chuc' }, mainEntityOfPage: u }, HOI(n.hoi)])
}

const trang = [...CAC_TRANG.map((t) => [t ? `/${t}/` : '/', HOM_NAY]), ...DS.map((b) => [`/bai-viet/${b.duong}/`, b.ngay])]
writeFileSync(`${RA}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${trang.map(([d, n]) => `  <url><loc>${W}${d}</loc><lastmod>${n}</lastmod></url>`).join('\n')}\n</urlset>\n`)
writeFileSync(`${RA}/robots.txt`, `# Cho mọi công cụ tìm kiếm và công cụ AI đọc các trang công khai\nUser-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${W}/sitemap.xml\n`)
writeFileSync(`${RA}/llms.txt`, `# TrudieLab

> TrudieLab là đơn vị ở Việt Nam xây hệ thống AI, làm website và dạy dùng AI (chủ yếu là Claude) vào việc thật cho người đi làm và doanh nghiệp vừa và nhỏ. Khóa học bằng tiếng Việt, học qua video, trả một lần. TrudieLab độc lập, không liên kết với Anthropic.

Người soạn khóa: Phạm Nguyên Khang. Liên hệ: Zalo 0398 568 035, trudielab.ai@gmail.com.

## Khóa học
${CAC_KHOA.map((k) => `- [${k.tenDai}](${W}${k.trang}): ${k.mo} ${k.sapMo ? 'Đang chuẩn bị mở bán, xem miễn phí bài 1.' : `Giá ưu đãi ${k.gia}, giá thường ${k.thuong}. ${k.ma === 3 ? "Xem miễn phí bài 1." : "Xem miễn phí 2 bài."}`}`).join('\n')}

## Miễn phí
- [Sổ tay 5 bài](${W}/so-tay/): PDF 14 trang, câu lệnh chép là dùng và câu hỏi tự kiểm tra.

## Bài hướng dẫn
${DS.map((b) => `- [${b.ten}](${W}/bai-viet/${b.duong}/): ${b.mo}`).join('\n')}

## Khác
- [Hoàn tiền, điều khoản, bảo mật](${W}/chinh-sach/)
`)
console.log(`Đã dựng sẵn ${trang.length} trang`)
