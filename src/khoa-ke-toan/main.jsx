import { createRoot } from 'react-dom/client'
import '../chung/phong-chu.js'
import '../khoa-hoc/khoa-hoc.css'
import '../khoa-video/khoa-video.css'
import './khoa-ke-toan.css'
import KhoaKeToan from './KhoaKeToan.jsx'

createRoot(document.getElementById('root')).render(<KhoaKeToan />)
