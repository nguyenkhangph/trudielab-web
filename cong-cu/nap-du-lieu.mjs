// Tạo bảng, nạp nội dung 30 bài, bộ mẫu và (nếu có BUNNY_API_KEY) tải video lên Bunny.
// node --env-file=.env.local cong-cu/nap-du-lieu.mjs "D:\đường dẫn\Du_lieu_khoa_hoc"
// Chạy lại nhiều lần được: video đã tải rồi thì bỏ qua.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, basename } from 'node:path'
import { csdl, hoi, mot } from '../may-chu/csdl.js'

const goc = process.argv[2]
if (!goc || !existsSync(join(goc, 'noi_dung.json'))) { console.error('Chưa chỉ đúng thư mục Du_lieu_khoa_hoc'); process.exit(1) }
await csdl().query(readFileSync(new URL('../may-chu/bang.sql', import.meta.url), 'utf8'))

const bai = JSON.parse(readFileSync(join(goc, 'noi_dung.json'), 'utf8'))
for (const b of bai) await hoi('insert into bai_hoc (ma, noi_dung) values ($1,$2) on conflict (ma) do update set noi_dung=excluded.noi_dung', [b.ma, b])
console.log('Đã nạp nội dung', bai.length, 'bài')

const zip = readdirSync(join(goc, 'tep'))
for (const f of zip) {
  const ma = basename(f, '.zip').split('_').pop()
  await hoi('insert into tep (ma, ten, du_lieu) values ($1,$2,$3) on conflict (ma) do update set ten=excluded.ten, du_lieu=excluded.du_lieu', [ma, f, readFileSync(join(goc, 'tep', f))])
}
console.log('Đã nạp', zip.length, 'file tải về')

const { BUNNY_LIBRARY_ID: tv, BUNNY_API_KEY: khoa } = process.env
if (!tv || !khoa) console.log('Bỏ qua video: chưa có BUNNY_LIBRARY_ID và BUNNY_API_KEY')
else for (const b of bai) {
  if ((await mot('select video_id from bai_hoc where ma=$1', [b.ma])).video_id) { console.log(b.ma, 'đã có video'); continue }
  const f = join(goc, 'video', b.ma + '.mp4')
  if (!existsSync(f)) { console.log(b.ma, 'THIẾU FILE', f); continue }
  const url = `https://video.bunnycdn.com/library/${tv}/videos`, h = { AccessKey: khoa, accept: 'application/json' }
  const r = await fetch(url, { method: 'POST', headers: { ...h, 'Content-Type': 'application/json' }, body: JSON.stringify({ title: `${b.ma} ${b.ten}` }) })
  if (!r.ok) { console.error(b.ma, 'Bunny từ chối:', r.status, await r.text()); process.exitCode = 1; break }
  const { guid } = await r.json()
  const t = await fetch(`${url}/${guid}`, { method: 'PUT', headers: h, body: readFileSync(f) })
  if (!t.ok) { console.error(b.ma, 'tải lên lỗi:', t.status); process.exitCode = 1; continue }
  await hoi('update bai_hoc set video_id=$2 where ma=$1', [b.ma, guid])
  console.log(b.ma, 'đã tải video')
}
await csdl().end()
