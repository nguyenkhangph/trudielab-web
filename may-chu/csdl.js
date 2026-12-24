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
// Lần chạy đầu tự tạo bảng (câu lệnh chỉ tạo khi chưa có)
let bang
const baoDam = () => (bang ||= csdl().query(readFileSync(new URL('./bang.sql', import.meta.url), 'utf8')).catch((e) => { bang = null; throw e }))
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
