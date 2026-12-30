import * as V from '../khoa-video/cau-hinh.js'
import * as T from '../khoa-ke-toan/cau-hinh.js'
import { EMAIL, GIA_SOM, GIA_THUONG, LINK_ZALO, SDT, SO_SUAT } from '../khoa-hoc/cau-hinh.js'

const Zalo = () => <a href={LINK_ZALO} target="_blank" rel="noreferrer">Zalo {SDT}</a>
export default function ChinhSach() { return (
  <>
    <header className="dau"><div className="rong"><a href="/" aria-label="Về trang chủ TrudieLab"><span className="logo">TrudieLab<i>.</i></span></a><nav aria-label="Trong trang"><a href="#hoan-tien">Hoàn tiền</a><a href="#bao-mat">Bảo mật</a></nav><a className="vao" href="/khoa-hoc/">Khóa học</a></div></header>
    <main className="rong doc">
      <h1>Điều khoản và chính sách bảo mật</h1>
      <p className="nho">Áp dụng từ ngày 30/12/2026, cho các khóa học AI cho người đi làm, Làm video AI với Claude và AI cho kế toán trên trudielab.com.</p>

      <h2>Mua khóa học</h2>
      <ul>
        <li>AI cho người đi làm: {GIA_SOM} cho {SO_SUAT} người mua đầu tiên, sau đó {GIA_THUONG}.</li>
        <li>Làm video AI với Claude: {V.GIA_SOM} cho {V.SO_SUAT} người mua đầu tiên, sau đó {V.GIA_THUONG}. Người đang học khóa AI cho người đi làm được giảm {V.GIAM_KHACH_CU}.</li>
        <li>AI cho kế toán: {T.GIA_SOM} cho {T.SO_SUAT} người mua đầu tiên, sau đó {T.GIA_THUONG}.</li>
        <li>Học xong tất cả bài của một khóa, người học nhận một mã giảm 100.000đ cho khóa tiếp theo. Mã dùng một lần, chỉ cho tài khoản đã học, không cộng với ưu đãi học viên cũ và không đổi thành tiền.</li>
        <li>Mỗi khóa trả một lần, không thu phí hằng tháng.</li>
        <li>Đơn chưa thanh toán được giữ giá trong 24 giờ.</li>
        <li>Khóa học tự mở khi tiền vào tài khoản. Nếu chuyển thiếu hoặc sai nội dung, nhắn <Zalo /> kèm ảnh giao dịch để được mở tay.</li>
        <li>Khóa AI cho người đi làm được cập nhật bài học miễn phí trong 12 tháng khi phần mềm Claude thay đổi giao diện.</li>
        <li>Phí dùng các phần mềm như Claude, Google Flow, ElevenLabs, CapCut, nếu có, trả cho công ty cung cấp và không nằm trong học phí.</li>
      </ul>

      <h2 id="hoan-tien">Hoàn tiền</h2>
      <p>TrudieLab hoàn lại toàn bộ học phí khi đủ cả ba điều kiện, tính riêng cho từng khóa:</p>
      <ul><li>Trong 7 ngày kể từ lúc thanh toán.</li><li>Đã mở không quá 5 bài.</li><li>Chưa tải file nào của bộ mẫu hoặc phiếu câu lệnh.</li></ul>
      <p>Nhắn <Zalo /> hoặc gửi email tới <a href={`mailto:${EMAIL}`}>{EMAIL}</a> kèm mã đơn.</p>

      <h2>Dùng tài khoản</h2>
      <ul>
        <li>Mỗi tài khoản dành cho một người học, đăng nhập được trên 2 thiết bị. Vào thêm máy thứ ba thì máy đăng nhập sớm nhất tự đăng xuất.</li>
        <li>Video xem được trên một thiết bị một lúc. Muốn chuyển sang máy khác thì bấm Xem ở đây trên máy đó. Câu lệnh và file mở được trên cả hai máy.</li>
        <li>Không chia sẻ tài khoản, không tải, quay màn hình, đăng lại hoặc bán lại video và bộ mẫu. Video trong phòng học hiện email của người đang xem. Tài khoản vi phạm có thể bị khóa.</li>
        <li>Bộ mẫu được dùng thoải mái cho công việc của bản thân và nơi làm việc.</li>
        <li>Khóa AI cho kế toán dạy cách tự soát, không thay kiểm toán, tư vấn thuế hay ý kiến của kế toán trưởng. AI có thể trả lời sai. Anh chị luôn kiểm tra lại số liệu, hợp đồng và nội dung trước khi gửi đi.</li>
      </ul>

      <h2 id="bao-mat">Thông tin TrudieLab lưu</h2>
      <ul>
        <li><b>Khi đăng ký:</b> họ tên, email, số Zalo, công việc nếu có điền. Mật khẩu được mã hóa, TrudieLab không đọc được.</li>
        <li><b>Khi nhận sổ tay miễn phí:</b> tên và số Zalo, dùng để nhắn Zalo hỏi thăm và báo bài mới. Anh chị nhắn một câu là TrudieLab dừng gửi và xóa thông tin này.</li>
        <li><b>Khi thanh toán:</b> số tiền, nội dung chuyển khoản và thời gian do ngân hàng báo về. Web không hỏi số thẻ hay mật khẩu ngân hàng.</li>
        <li><b>Khi học:</b> bài đã mở, bài đã xong, lần học gần nhất, lượt tải file, số lần đăng nhập và chuyển thiết bị xem trong 30 ngày. Dùng để hiện tiến độ, hỗ trợ khi học, xét hoàn tiền và nhận ra tài khoản bị dùng chung.</li>
        <li><b>Khi truy cập:</b> địa chỉ mạng (IP), để chặn đăng nhập dò mật khẩu.</li>
      </ul>
      <p>Thông tin chỉ dùng để mở khóa học, hỗ trợ người học, xử lý thanh toán và gửi tin cho người đã nhận sổ tay. TrudieLab không bán thông tin này cho bên khác.</p>
      <p>Web chạy nhờ các dịch vụ: Vercel (máy chủ), Neon (dữ liệu), Bunny (video), SePay (báo tiền vào), Gmail (email xác nhận). Các bên này chỉ xử lý phần cần cho dịch vụ của họ, và có thể đặt máy chủ ngoài Việt Nam. Web dùng cookie để giữ đăng nhập.</p>
      <p>Muốn xem, sửa hoặc xóa thông tin của mình, anh chị nhắn <Zalo /> hoặc gửi email tới <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>

      <h2>Liên hệ</h2>
      <p>TrudieLab, <Zalo />, email <a href={`mailto:${EMAIL}`}>{EMAIL}</a>. Khi điều khoản thay đổi, bản mới được đăng ở trang này kèm ngày áp dụng.</p>
    </main>
    <footer className="rong"><span className="logo">TrudieLab<i>.</i></span><a href="/khoa-hoc/">Khóa học</a><a href="/hoc/">Vào học</a><p className="nho">© 2026 TrudieLab</p></footer>
  </>
)
}
