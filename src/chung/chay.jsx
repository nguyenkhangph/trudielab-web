import { createRoot, hydrateRoot } from 'react-dom/client'

// Khi build, mỗi trang đã có sẵn chữ trong #root (cong-cu/dung-san.mjs). Chạy thử trên máy thì #root trống.
export const chay = (trang) => {
  const g = document.getElementById('root')
  if (g.firstElementChild) hydrateRoot(g, trang)
  else createRoot(g).render(trang)
}
