import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import pg from 'pg'

let be
export function csdl() {
  if (!be) {
    const url = process.env.DATABASE_URL
    if (!url) throw new Error('Thiếu DATABASE_URL')
    be = new pg.Pool({ connectionString: url, max: 3, idleTimeoutMillis: 10_000 })
  }
  return be
}
// Lần chạy đầu tự tạo bảng. bang.sql không đổi thì bỏ qua, để nhiều máy chủ cùng khởi động không chờ khóa của nhau (deadlock)
async function taoBang() {
  const sql = readFileSync(new URL('./bang.sql', import.meta.url), 'utf8'), ma = createHash('sha256').update(sql).digest('hex').slice(0, 16)
  const cu = await csdl().query('select 1 from ban_bang where ma=$1', [ma]).catch((e) => { if (e.code === '42P01') return { rows: [] }; throw e })
  if (cu.rows.length) return
  const chay = () => csdl().query(`select pg_advisory_xact_lock(270326);\n${sql}\ncreate table if not exists ban_bang (ma text primary key, luc timestamptz not null default now());\ninsert into ban_bang (ma) values ('${ma}') on conflict do nothing;`)
  for (let i = 0; ; i++) try { return await chay() } catch (e) { if (e.code !== '40P01' || i > 2) throw e }
}
let bang
const baoDam = () => (bang ||= taoBang().catch((e) => { bang = null; throw e }))
export const hoi = async (sql, ts = []) => { await baoDam(); return (await csdl().query(sql, ts)).rows }
export const mot = async (sql, ts = []) => (await hoi(sql, ts))[0]

export async function giaoTac(viec) {
  await baoDam()
  const c = await csdl().connect()
  try {
    await c.query('begin')
    const kq = await viec(async (sql, ts = []) => (await c.query(sql, ts)).rows)
    await c.query('commit')
    return kq
  } catch (e) {
    await c.query('rollback')
    throw e
  } finally { c.release() }
}
