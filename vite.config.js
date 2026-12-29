import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    tailwindcss(),
    react()
  ],
  // Chạy trên máy: API ở cổng 3001 (cong-cu/may-chu-thu.mjs)
  server: { proxy: { '/api': { target: 'http://localhost:3001', changeOrigin: false } } },
  preview: { proxy: { '/api': { target: 'http://localhost:3001', changeOrigin: false } } },
  build: {
    rollupOptions: {
      // Mỗi trang một file: trang chủ, trang bán, trang học, trang quản lý
      input: {
        main: 'index.html',
        khoahoc: 'khoa-hoc/index.html',
        khoavideo: 'khoa-video/index.html',
        khoaketoan: 'khoa-ke-toan/index.html',
        hoc: 'hoc/index.html',
        quanly: 'quan-ly/index.html',
        sotay: 'so-tay/index.html',
        baiviet: 'bai-viet/index.html',
        chinhsach: 'chinh-sach/index.html',
      },
    },
  },
})
