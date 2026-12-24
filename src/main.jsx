import { createRoot } from 'react-dom/client'
import './chung/phong-chu.js'
import './khoa-hoc/khoa-hoc.css'
import './trang-chu/trang-chu.css'
import TrangChu from './trang-chu/TrangChu.jsx'

createRoot(document.getElementById('root')).render(<TrangChu />)
