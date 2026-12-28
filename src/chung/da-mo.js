import { useEffect, useState } from 'react'
import { goi } from './goi.js'

// Khóa nào ghi sapMo trong cac-khoa.js thì hỏi máy chủ xem đã đủ bài và đủ video chưa. Đủ là chữ Sắp mở tự mất.
let hoi
export function useKhoa3() {
  const [x, setX] = useState(null)
  useEffect(() => { let con = true; (hoi ||= goi('san-sang').then((r) => r.khoa3 || {}).catch(() => ({}))).then((r) => con && setX(r)); return () => { con = false } }, [])
  return x
}
export const useSapMo = () => { const x = useKhoa3(); return (k) => !!k.sapMo && !x?.moBan }
