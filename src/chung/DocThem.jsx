import { DS } from '../bai-viet/ds.js'
import '../bai-viet/bai-viet.css'

// Bài viết liên quan ở cuối trang bán
export default function DocThem({ k }) {
  return <section className="rong doc-them"><h2>Đọc thử vài hướng dẫn</h2><ul>{DS.filter((b) => b.khoa === k).map((b) => <li key={b.duong}><a href={`/bai-viet/${b.duong}/`}>{b.ten}</a></li>)}</ul><p><a href="/bai-viet/">Xem tất cả bài viết</a></p></section>
}
