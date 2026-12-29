// Nội dung bài viết, chỉ dùng lúc dựng trang (cong-cu/dung-san.mjs), không gửi vào trình duyệt.
// tl: câu trả lời ngắn ở đầu bài. than: HTML. hoi: hỏi đáp cuối bài.
export const BAI = {
'bao-cao-lech-so-chia-het-cho-9': {
alt: 'Bảng so tiền cuối kỳ 620 và 602, lệch 18, chia hết cho 9 vì gõ đảo số 20 thành 02',
tl: 'Khi hai con số đáng lẽ bằng nhau mà lệch một khoản chia hết cho 9, hãy nghi gõ đảo hai chữ số trước tiên. Ví dụ 620 gõ thành 602 thì lệch 18, và 18 chia 9 được 2. Mẹo này không đúng mọi lần, nhưng chỉ mất vài giây để thử.',
than: `
<h2>Vì sao gõ đảo số luôn lệch một bội của 9</h2>
<p>Lấy số 62. Đảo lại thành 26. Lệch 36, chia hết cho 9. Lý do nằm ở giá trị của từng hàng: chữ số a ở hàng chục có giá trị 10a, xuống hàng đơn vị chỉ còn a. Đổi chỗ hai chữ số a và b thì phần lệch là 10a + b trừ đi 10b + a, tức 9 lần (a - b). Ở hàng nào cũng vậy, chỉ thêm số 0 phía sau.</p>
<p>Từ đó đọc ngược lại được khá nhiều thứ:</p>
<table><thead><tr><th>Số lệch</th><th>Chia 9 được</th><th>Đi tìm</th></tr></thead><tbody>
<tr><td>18</td><td>2</td><td>Hai chữ số cuối hơn kém nhau 2, như 20 và 02</td></tr>
<tr><td>270.000</td><td>30.000</td><td>Hai chữ số cạnh nhau hơn kém 3, như 5.630.000 và 5.360.000</td></tr>
<tr><td>4.500.000</td><td>500.000</td><td>Hơn kém 5 ở hàng triệu và trăm nghìn, như 7.200.000 và 2.700.000</td></tr></tbody></table>
<h2>Thử nhanh trong Excel</h2>
<p>Số thứ nhất ở ô B2, số thứ hai ở ô C2:</p>
<pre>=IF(MOD(ROUND(ABS(B2-C2);0);9)=0;"Thử tìm gõ đảo số";"Tìm lý do khác")</pre>
<p>Máy nào dùng dấu phẩy để ngăn thì thay dấu chấm phẩy bằng dấu phẩy. Hai số bằng nhau cũng ra kết quả chia hết, nên chỉ dùng công thức này cho dòng đang lệch.</p>
<h2>Khi nào mẹo này không đúng</h2>
<ul>
<li><b>Thừa hoặc thiếu một số 0.</b> 500.000 gõ thành 5.000.000 thì lệch 4.500.000, cũng chia hết cho 9. Cách tách ra: lấy số lệch chia 9, kết quả bằng đúng một trong hai số thì là lỗi thừa số 0.</li>
<li><b>Tình cờ.</b> Cứ khoảng 9 số bất kỳ thì có 1 số chia hết cho 9. Vì vậy đây là chỗ nên dò trước, chưa phải kết luận.</li>
<li><b>Nhiều lỗi cùng lúc.</b> Hai lỗi cộng lại có thể mất dấu chia hết cho 9.</li>
</ul>
<h2>Không chia hết cho 9 thì tìm gì</h2>
<ol>
<li>Lấy số lệch chia 2, rồi tìm số đó trong sổ. Ghi nhầm bên Nợ sang bên Có thì phần lệch gấp đôi số tiền của bút toán.</li>
<li>Tìm đúng số lệch trong sổ. Có thì khả năng cao là sót hoặc nhập trùng một dòng.</li>
<li>Lệch vài đồng tới vài trăm đồng thì xem chỗ làm tròn.</li>
</ol>
<h2>Nhờ AI dò giúp</h2>
<p>Khi bảng dài hàng trăm dòng, đưa file đã che thông tin vào Claude cùng câu này:</p>
<pre>Dùng code để đọc file, không tính nhẩm.
Cột B và cột C đáng lẽ bằng nhau. Liệt kê các dòng lệch, kèm số lệch.
Dòng nào số lệch chia hết cho 9 thì chỉ ra hai chữ số có thể đã bị đảo.
Đừng tự sửa số.</pre>
<p>Claude chỉ ra chỗ đáng nghi. Mở chứng từ gốc xem số nào đúng vẫn là việc của mình.</p>`,
hoi: [['Lệch chia hết cho 9 có chắc chắn là gõ đảo số không?', 'Không. Thừa một số 0 cũng tạo ra số lệch chia hết cho 9, và đôi khi chỉ là tình cờ. Đây là chỗ nên kiểm tra đầu tiên vì nhanh nhất.'], ['Lệch 1.000.000 có phải do gõ đảo số không?', 'Không phải một lỗi đảo số đơn lẻ, vì 1.000.000 chia 9 không hết. Hãy tìm một dòng đúng 1.000.000 bị sót hoặc nhập trùng, rồi tìm dòng 500.000 bị ghi nhầm bên.']],
},
'doi-chieu-bang-ke-hoa-don-dau-vao': {
alt: 'Hai bảng kê thuế quý 3 lệch 2 triệu, ghép từng hóa đơn thì có 5 hóa đơn công ty chưa kê',
tl: 'Để đối chiếu hai bảng kê hóa đơn, hãy ghép từng hóa đơn theo ba thứ: mã số thuế người bán, ký hiệu và số hóa đơn. Sau đó chia bốn nhóm là khớp hẳn, lệch tiền, chỉ có ở công ty và chỉ có bên thuế. Cộng bốn nhóm phải bằng tổng từng file.',
than: `
<h2>Vì sao không so hai số tổng</h2>
<p>Trong bộ số mẫu của chúng tôi, bảng của công ty có 230,9 triệu tiền thuế, bảng tải từ trang thuế có 232,9 triệu. Lệch 2 triệu, nghe nhỏ. Nhưng ghép từng hóa đơn thì ra:</p>
<table><thead><tr><th>Nhóm</th><th>Phần lệch tiền thuế</th></tr></thead><tbody>
<tr><td>Chỉ có ở công ty</td><td>-7,4 triệu</td></tr>
<tr><td>Chỉ có bên thuế</td><td>+9,1 triệu</td></tr>
<tr><td>Có ở cả hai nhưng lệch tiền</td><td>+0,3 triệu</td></tr>
<tr><td><b>Cộng lại</b></td><td><b>+2,0 triệu</b></td></tr></tbody></table>
<p>Những khoản lớn đã bù trừ cho nhau. Trong 9,1 triệu kia có 5 hóa đơn công ty chưa kê, tiền thuế 8,1 triệu, và một hóa đơn đã hủy. Chỉ nhìn tổng thì không bao giờ thấy.</p>
<h2>Bước 1: đưa hai bảng về cùng một kiểu</h2>
<ul>
<li>Bỏ dòng tiêu đề thừa, ô gộp và dòng tổng cộng ở cuối.</li>
<li>Số hóa đơn: bên này ghi 00009298, bên kia ghi 9298 thì Excel coi là khác nhau. Đưa về cùng một kiểu.</li>
<li>Ký hiệu: có file tách mẫu số và ký hiệu làm hai cột, có file viết liền. Gộp lại cho giống nhau.</li>
<li>Xóa khoảng trắng thừa bằng hàm TRIM.</li>
</ul>
<h2>Bước 2: tạo khóa ghép trong Excel</h2>
<p>Giả sử mã số thuế ở cột A, ký hiệu ở cột B, số hóa đơn ở cột C, tiền thuế ở cột E. Thêm cột G ở cả hai sheet:</p>
<pre>=TRIM(A2)&"|"&TRIM(B2)&"|"&TEXT(VALUE(C2);"0")</pre>
<p>Ở sheet công ty, thêm cột H để xem hóa đơn đó có bên thuế không, và lệch bao nhiêu:</p>
<pre>=IF(COUNTIF(Thue!G:G;G2)=0;"Chỉ có ở công ty";IF(ABS(E2-SUMIF(Thue!G:G;G2;Thue!E:E))>1;"Lệch tiền";"Khớp"))</pre>
<p>Ở sheet thuế làm ngược lại để ra nhóm chỉ có bên thuế. Dùng COUNTIF trên chính cột G của mỗi sheet để bắt dòng trùng: kết quả lớn hơn 1 là có hóa đơn nhập hai lần.</p>
<h2>Bước 3: cộng kiểm tra</h2>
<p>Bảng của công ty phải bằng nhóm khớp, cộng nhóm lệch tiền theo số công ty, cộng nhóm chỉ có ở công ty. Bảng của thuế cũng tính như vậy theo số bên thuế. Không bằng thì đang rơi mất dòng nào đó, đừng làm tiếp.</p>
<h2>Làm bằng AI thì dặn gì</h2>
<p>Che tên và mã số thuế trước, hai file dùng chung một bảng mã. Rồi gửi hai file cho Claude:</p>
<pre>Dùng code để đọc hai file, không tính nhẩm.
Ghép hóa đơn theo mã người bán, ký hiệu và số hóa đơn. Không ghép theo số tiền.
Chia bốn nhóm: khớp, lệch tiền, chỉ có ở file 1, chỉ có ở file 2.
Mỗi nhóm cho biết số hóa đơn và tổng tiền thuế. Thêm dòng kiểm: cộng lại phải bằng tổng từng file.</pre>
<p>Đừng ghép theo số tiền. Hai hóa đơn khác nhau có cùng số tiền là chuyện thường, ghép như vậy sẽ ra khớp giả.</p>
<h2>Nhóm chỉ có ở công ty có phải là sai không</h2>
<p>Chưa chắc. Có thể người bán nộp dữ liệu chậm, hoặc là hóa đơn của nhà cung cấp nước ngoài. Còn hóa đơn sót thì kê vào kỳ nào, xử lý ra sao phải theo văn bản đang áp dụng và ý kiến của kế toán trưởng. AI và Excel chỉ giúp tìm ra chỗ cần xem.</p>`,
hoi: [['Ghép hóa đơn theo số hóa đơn thôi có được không?', 'Không nên. Hai người bán khác nhau có thể trùng số hóa đơn. Cần ghép thêm mã số thuế người bán và ký hiệu.'], ['Có nên đưa bảng kê thật lên AI không?', 'Hỏi quy định của công ty trước. Nếu được phép, vẫn nên thay tên và mã số thuế bằng mã, và giữ bảng mã trên máy của mình.'], ['Vài trăm hóa đơn thì mất bao lâu?', 'Phần ghép bằng công thức hoặc AI chỉ vài phút. Thời gian chủ yếu nằm ở việc xem lại những hóa đơn không khớp.']],
},
'quy-tien-mat-am-giua-thang': {
alt: 'Bảng quỹ tiền mặt có số dư từng ngày, ngày 12 âm 65 triệu, cuối tháng còn 540 triệu',
tl: 'Quỹ tiền mặt âm giữa tháng nghĩa là sổ ghi chi nhiều hơn số tiền đang có vào ngày đó, điều không thể xảy ra ngoài két. Muốn thấy, hãy cộng số dư sau từng giao dịch theo ngày, rồi tìm số nhỏ nhất. Chỉ nhìn số cuối tháng sẽ bỏ sót.',
than: `
<h2>Ví dụ: cuối tháng còn 540 triệu mà vẫn sai</h2>
<table><thead><tr><th>Ngày</th><th>Nội dung</th><th>Thu</th><th>Chi</th><th>Còn</th></tr></thead><tbody>
<tr><td>01</td><td>Đầu tháng</td><td></td><td></td><td>210</td></tr>
<tr><td>03</td><td>Rút tiền về quỹ</td><td>90</td><td></td><td>300</td></tr>
<tr><td>08</td><td>Mua hàng</td><td></td><td>160</td><td>140</td></tr>
<tr class="chu-y"><td>12</td><td>Chi lương</td><td></td><td>205</td><td>-65</td></tr>
<tr><td>15</td><td>Khách trả</td><td>260</td><td></td><td>195</td></tr>
<tr><td>20</td><td>Chi lặt vặt</td><td></td><td>45</td><td>150</td></tr>
<tr><td>24</td><td>Khách trả</td><td>430</td><td></td><td>580</td></tr>
<tr><td>29</td><td>Trả vận chuyển</td><td></td><td>40</td><td>540</td></tr></tbody></table>
<p class="ghi">Đơn vị triệu đồng, số liệu ví dụ.</p>
<p>Ngày 12 trong két có 140 triệu mà sổ ghi chi 205 triệu. Hoặc ngày ghi không đúng, hoặc có khoản thu chưa vào sổ.</p>
<h2>Công thức Excel</h2>
<p>Xếp giao dịch theo ngày. Cột C là thu, cột D là chi, cột E là số dư, số đầu tháng nằm ở ô E2. Ô E3 ghi rồi kéo xuống:</p>
<pre>=E2+C3-D3</pre>
<p>Tìm số dư thấp nhất trong tháng:</p>
<pre>=MIN(E2:E500)</pre>
<p>Ra số âm là có vấn đề. Muốn thấy ngay dòng nào, chọn cột E, vào Conditional Formatting, chọn Less Than, gõ 0.</p>
<p>Một ngày có nhiều phiếu thì thứ tự ghi có thể làm số dư âm tạm thời dù cuối ngày vẫn đủ. Lúc đó xem số dư ở dòng cuối của ngày trước, rồi mới xét tới từng phiếu.</p>
<h2>Bốn chỗ cần xem khi thấy quỹ âm</h2>
<ol>
<li><b>Ngày trên phiếu.</b> Phiếu thu lập đúng ngày nhưng nhập vào sổ trễ, hoặc phiếu chi ghi sớm hơn ngày chi thật.</li>
<li><b>Khoản thu bị sót.</b> Hay gặp nhất là tiền rút từ ngân hàng về quỹ. So với sao kê ngân hàng là thấy.</li>
<li><b>Có người chi hộ.</b> Chủ doanh nghiệp hoặc nhân viên ứng tiền trả trước, còn sổ chưa ghi khoản mượn đó.</li>
<li><b>Khoản chi qua ngân hàng ghi nhầm thành tiền mặt.</b> Lương là khoản hay bị nhầm.</li>
</ol>
<p>Tìm ra lý do rồi mới sửa, và sửa theo chứng từ. Đừng tự thêm một phiếu thu cho số khỏi âm. Cách ghi bút toán thì hỏi kế toán trưởng.</p>
<h2>Nhờ AI soát cả năm</h2>
<pre>Dùng code để đọc file sổ quỹ, không tính nhẩm.
Xếp theo ngày, tính số dư cuối mỗi ngày.
Liệt kê mọi ngày có số dư âm: ngày, số dư, khoản chi lớn nhất hôm đó.
Kiểm lại: số dư cuối cùng phải bằng số cuối kỳ trong file.</pre>
<p>Dòng kiểm ở cuối rất cần. Nó cho biết AI đã đọc đủ dòng hay chưa.</p>`,
hoi: [['Cuối tháng quỹ dương thì có cần xem nữa không?', 'Có. Giữa tháng có thể có ngày âm mà cuối tháng vẫn dương, như ví dụ trong bài.'], ['Quỹ âm một ngày rồi dương lại có sao không?', 'Vẫn cần giải thích được, vì trong két không thể có số tiền âm. Thường là sai ngày ghi sổ hoặc sót một khoản thu.']],
},
'ai-co-cong-sai-so-khong': {
alt: 'Câu mở đầu: Dùng code để đọc file và cộng trừ, không tính nhẩm. Bên dưới là kết quả Claude đã chạy 2 lệnh',
tl: 'Có, AI có thể cộng sai nếu nó tự viết ra kết quả mà không tính bằng máy. Cách tránh là dặn ngay đầu câu: dùng code để đọc file và cộng trừ, không tính nhẩm. Sau đó so số dòng và tổng tiền với file Excel gốc trước khi dùng.',
than: `
<h2>Vì sao AI cộng sai</h2>
<p>Claude, ChatGPT hay Gemini viết câu trả lời bằng cách đoán từng đoạn chữ tiếp theo. Với phép cộng ngắn thì thường đúng. Với một cột 300 dòng, nó có thể viết ra một con số trông rất hợp lý mà không hề cộng.</p>
<p>Điều khó chịu là kết quả sai vẫn trình bày đẹp và giọng vẫn chắc chắn, nên nhìn bảng thì không biết được.</p>
<h2>Câu dặn để AI tính bằng máy</h2>
<pre>Dùng code để đọc file và cộng trừ, không tính nhẩm.</pre>
<p>Khi có câu này, Claude viết một đoạn chương trình nhỏ, chạy trên file của bạn rồi lấy kết quả từ đó. Bạn không cần biết lập trình. Chỉ cần nhìn màn hình: có dòng báo đã chạy lệnh thì nó đang tính bằng máy.</p>
<p>Theo <a href="https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude" rel="noopener" target="_blank">trang trợ giúp của Claude</a>, việc chạy code và tạo file có ở mọi gói, kể cả gói miễn phí. Nếu không thấy nó chạy, vào phần cài đặt để xem mục này đã bật chưa.</p>
<h2>Ba bước kiểm lại, chưa tới một phút</h2>
<ol>
<li><b>Đếm dòng.</b> Hỏi AI file có bao nhiêu dòng dữ liệu. Trong Excel, bấm vào cột rồi nhìn Count ở góc dưới bên phải.</li>
<li><b>So tổng.</b> Lấy tổng một cột tiền trong Excel, so với tổng AI đưa ra. Phải bằng nhau từng đồng.</li>
<li><b>Bắt nó cộng ngược.</b> Khi AI chia dữ liệu thành nhóm, yêu cầu thêm dòng cộng các nhóm lại, và số đó phải bằng tổng của file.</li>
</ol>
<h2>Vẫn sai dù đã chạy code, vì sao</h2>
<ul>
<li><b>Số lưu dạng chữ.</b> Ô nằm sát bên trái, có góc xanh nhỏ. Cả Excel lẫn AI đều có thể bỏ qua khi cộng.</li>
<li><b>Có dòng tổng cộng ở cuối file.</b> AI cộng luôn dòng đó thì kết quả gấp đôi. Xóa trước, hoặc dặn bỏ qua.</li>
<li><b>Dấu chấm và dấu phẩy.</b> 1.250 có thể bị hiểu là một phẩy hai lăm. Nói rõ dấu chấm là ngăn hàng nghìn.</li>
<li><b>File có nhiều sheet.</b> Nói rõ cần đọc sheet nào.</li>
</ul>
<h2>Việc nào nên để Excel làm</h2>
<p>Tính lặp lại hằng tháng với cùng một mẫu thì nhờ AI viết công thức một lần, rồi để Excel tính. AI hợp với việc phải đọc hiểu: ghép hai danh sách viết khác kiểu, tìm chỗ bất thường, giải thích vì sao lệch.</p>`,
hoi: [['ChatGPT, Gemini có dùng câu này được không?', 'Cách dặn giống nhau: yêu cầu chạy code thay vì tính nhẩm. Tùy công cụ và gói đang dùng mà có chạy được code trên file hay không, nên vẫn cần nhìn xem nó có báo đang chạy lệnh.'], ['Có cần biết lập trình không?', 'Không. AI tự viết và tự chạy đoạn chương trình. Việc của bạn là so lại số dòng và tổng tiền với Excel.']],
},
'che-du-lieu-truoc-khi-dua-len-ai': {
alt: 'Bảng kê hóa đơn che ba cột nhà cung cấp, mã số thuế, diễn giải, thay bằng mã NCC01, NCC02',
tl: 'Trước khi đưa file công ty lên AI, hãy hỏi quy định của công ty. Nếu được phép, thay tên khách và mã số thuế bằng mã, giữ bảng mã trên máy mình, rồi kiểm 6 chỗ hay lộ: diễn giải, tên file, tên sheet, sheet ẩn, ghi chú và thông tin tác giả.',
than: `
<h2>Cái gì che, cái gì giữ</h2>
<table><thead><tr><th>Che hoặc thay bằng mã</th><th>Giữ lại để AI làm việc được</th></tr></thead><tbody>
<tr><td>Tên công ty, tên khách, tên nhân viên</td><td>Mã thay thế, như NCC01</td></tr>
<tr><td>Mã số thuế, số tài khoản, số điện thoại</td><td>Số hóa đơn, ký hiệu</td></tr>
<tr><td>Địa chỉ, email</td><td>Ngày, số tiền, số lượng</td></tr></tbody></table>
<p>Mật khẩu, số căn cước và số thẻ ngân hàng thì không đưa vào trong bất cứ trường hợp nào, kể cả đã che một phần.</p>
<h2>Thay tên bằng mã trong Excel</h2>
<ol>
<li>Tạo một file riêng tên là bảng mã. Cột A là mã số thuế, cột B là tên thật, cột C là mã thay thế: NCC01, NCC02.</li>
<li>Trong bảng kê, thêm một cột rồi tra mã. Mã số thuế ở ô D2, bảng mã mở cùng lúc:
<pre>=VLOOKUP(D2;[bang_ma.xlsx]Sheet1!$A:$C;3;FALSE)</pre></li>
<li>Chép cả cột vừa tra, dán lại bằng Paste Special, Values. Bước này không được quên, vì xóa cột gốc mà chưa dán giá trị thì cả cột báo lỗi.</li>
<li>Xóa cột tên và cột mã số thuế.</li>
<li>Kiểm số dòng và tổng tiền, phải giống hệt file gốc.</li>
</ol>
<p>Có hai file cần đối chiếu với nhau thì dùng chung một bảng mã. Mỗi file một bộ mã riêng thì AI sẽ coi cùng một khách là hai người khác nhau.</p>
<h2>6 chỗ hay lộ dù đã xóa cột tên</h2>
<ol>
<li><b>Cột diễn giải.</b> "In lịch tết cho anh Bình, công ty X" lộ cả người lẫn công ty.</li>
<li><b>Tên file.</b> Doi_chieu_Cong_ty_X_quy_3.xlsx.</li>
<li><b>Tên sheet.</b> Nhiều phần mềm tự đặt theo tên đơn vị.</li>
<li><b>Sheet ẩn.</b> Bấm chuột phải vào tên một sheet, chọn Unhide để xem có gì không.</li>
<li><b>Ghi chú và bình luận trong ô.</b></li>
<li><b>Thông tin tác giả của file.</b> Trong Excel, vào File, Info, Check for Issues, Inspect Document để tìm và xóa.</li>
</ol>
<h2>Cách thử nhanh</h2>
<p>Đưa file đã che cho một đồng nghiệp, hỏi đây là công ty nào. Đoán ra được là còn chỗ lộ. Cách này nhanh và chắc hơn tự đọc lại.</p>
<h2>Tắt dùng dữ liệu để huấn luyện rồi thì có cần che không</h2>
<p>Vẫn cần. Nhiều công cụ AI có mục cho phép hoặc không cho dùng cuộc trò chuyện để cải thiện mô hình, và bạn nên tắt nếu dùng cho công việc. Nhưng tắt mục đó không thay cho quy định bảo mật của công ty, hợp đồng với khách hay quy định về dữ liệu cá nhân.</p>`,
hoi: [['Che rồi thì AI có đối chiếu được không?', 'Được. AI chỉ cần biết hai dòng có cùng một mã hay không, không cần biết tên thật.'], ['Bảng mã nên để ở đâu?', 'Để trên máy của mình, đừng đưa lên cùng file. Nhận kết quả xong thì dùng bảng mã đổi ngược lại tên thật.'], ['Số tiền có cần che không?', 'Tùy quy định công ty. Nếu số tiền cũng nhạy cảm, có thể nhân tất cả với cùng một hệ số trước khi đưa lên, rồi chia lại sau.']],
},
'viet-email-bao-gia-bang-ai': {
alt: 'Bảng báo giá do Claude soạn, tổng cộng 40.700.000đ đã gồm thuế',
tl: 'Để AI viết email báo giá dùng được ngay, hãy cho nó đủ năm thứ: bạn là ai, gửi cho ai, sản phẩm kèm đơn giá, điều kiện giao hàng và thanh toán, giọng văn. Thêm câu chỉ dùng thông tin ở trên, không tự thêm ưu đãi. Rồi tự bấm lại tổng tiền.',
than: `
<h2>Câu lệnh mẫu</h2>
<p>Thay phần trong ngoặc vuông bằng thông tin của bạn:</p>
<pre>Tôi là nhân viên kinh doanh của [tên công ty].
Soạn email báo giá gửi [anh Hoàng, trưởng phòng mua hàng, công ty ...].
Sản phẩm:
- [Máy khoan bê tông], [10] chiếc, đơn giá [3.200.000đ]
- [Mũi khoan], [20] bộ, đơn giá [250.000đ]
Điều kiện: giá chưa gồm thuế VAT [..]%, giao trong [3] ngày làm việc, bảo hành [12] tháng, báo giá có hiệu lực [15] ngày.
Yêu cầu: lịch sự, ngắn gọn, có bảng giá, dòng cộng, dòng thuế và tổng tiền.
Chỉ dùng thông tin ở trên. Không tự thêm ưu đãi. Thiếu gì thì để trong [ngoặc vuông].</pre>
<p>Dán vào <a href="https://claude.ai" rel="noopener" target="_blank">Claude</a> hoặc công cụ AI bạn đang dùng đều được.</p>
<h2>Kiểm lại con số</h2>
<p>Với ví dụ trên và thuế 10%:</p>
<table><tbody>
<tr><td>Máy khoan: 10 x 3.200.000</td><td>32.000.000đ</td></tr>
<tr><td>Mũi khoan: 20 x 250.000</td><td>5.000.000đ</td></tr>
<tr><td>Cộng tiền hàng</td><td>37.000.000đ</td></tr>
<tr><td>Thuế 10%</td><td>3.700.000đ</td></tr>
<tr><td><b>Tổng cộng</b></td><td><b>40.700.000đ</b></td></tr></tbody></table>
<p>Mức thuế thay đổi theo mặt hàng và từng thời kỳ. Hỏi kế toán trước khi gửi, đừng hỏi AI rồi dùng luôn.</p>
<h2>5 chỗ phải nhìn trước khi bấm gửi</h2>
<ol>
<li>Còn chỗ nào trong ngoặc vuông chưa điền không.</li>
<li>Đơn giá và số lượng có đúng bảng giá mới nhất không.</li>
<li>Tổng tiền, tự bấm máy một lần.</li>
<li>AI có tự thêm chiết khấu, quà tặng hay lời hứa nào không.</li>
<li>Tên khách, chức danh và tên công ty khách.</li>
</ol>
<h2>Muốn nhanh hơn: cho AI lấy giá từ file</h2>
<p>Ngày nào cũng báo giá thì đừng gõ đơn giá bằng tay. Đưa file bảng giá vào rồi dặn:</p>
<pre>Chỉ dùng đơn giá trong file bảng giá. Mã hàng nào không có trong file thì báo lại, không tự đặt giá.</pre>
<p>Câu này chặn được lỗi nguy hiểm nhất: AI không thấy giá nên tự nghĩ ra một con số nghe hợp lý.</p>
<h2>Sửa bằng một câu, đừng viết lại từ đầu</h2>
<p>Bản đầu dài quá thì nhắn tiếp: "Rút gọn còn một nửa, giữ nguyên bảng giá". Khách quen thì: "Bớt trang trọng, xưng em". Mỗi lần chỉ sửa một điều sẽ dễ kiểm hơn.</p>`,
hoi: [['AI viết email báo giá có sai tiền không?', 'Có thể. Số ít dòng thì thường đúng, nhưng tổng tiền luôn phải tự bấm lại một lần trước khi gửi khách.'], ['Có nên đưa tên khách thật vào AI không?', 'Có thể ghi là khách A, công ty X rồi điền tên thật khi gửi. Như vậy vừa giữ thông tin cho khách, vừa không ảnh hưởng nội dung email.']],
},
'cach-tinh-gia-ban-shopee-tiktok-shop': {
alt: 'Bảng tính giá bán trên Excel, ô vàng để sửa, có lãi mỗi đơn và giá thấp nhất để lãi 15%',
tl: 'Giá bán thấp nhất bằng tổng chi phí cố định của đơn chia cho phần còn lại sau phí sàn và lãi mong muốn. Ví dụ vốn, đóng gói và quảng cáo hết 115.000đ, phí sàn 12%, muốn lãi 15% thì giá thấp nhất là 115.000 : (1 - 0,12 - 0,15), khoảng 158.000đ.',
than: `
<h2>Vì sao cộng thêm phần trăm vào vốn là tính thiếu</h2>
<p>Nhiều người lấy vốn 115.000đ, cộng 27% là ra 146.000đ. Nghe đúng, nhưng phí sàn tính trên <b>giá bán</b>, không tính trên vốn. Bán 146.000đ thì sàn thu 17.520đ, còn lãi 13.480đ, tức khoảng 9%, không phải 15%.</p>
<p>Công thức đúng:</p>
<pre>Giá thấp nhất = (giá vốn + đóng gói + quảng cáo) : (1 - phí sàn - lãi mong muốn)</pre>
<h2>Ví dụ một món bán 189.000đ</h2>
<table><tbody>
<tr><td>Giá bán</td><td>189.000đ</td></tr>
<tr><td>Giá vốn</td><td>-95.000đ</td></tr>
<tr><td>Đóng gói</td><td>-5.000đ</td></tr>
<tr><td>Quảng cáo cho mỗi đơn</td><td>-15.000đ</td></tr>
<tr><td>Phí sàn 12% (ví dụ)</td><td>-22.680đ</td></tr>
<tr><td><b>Lãi mỗi đơn</b></td><td><b>51.320đ</b></td></tr></tbody></table>
<p>Con số 12% chỉ là ví dụ. Phí thật khác nhau theo sàn, ngành hàng và gói dịch vụ bạn tham gia, lại hay thay đổi. Xem mức đang áp dụng trong trang người bán của sàn trước khi tính.</p>
<h2>Công thức Excel</h2>
<p>Giá vốn ở B2, đóng gói C2, quảng cáo D2, phí sàn E2 (gõ 12%), lãi mong muốn F2 (gõ 15%), giá đang bán G2.</p>
<p>Giá thấp nhất, làm tròn lên hàng nghìn:</p>
<pre>=ROUNDUP((B2+C2+D2)/(1-E2-F2);-3)</pre>
<p>Lãi mỗi đơn ở giá đang bán:</p>
<pre>=G2-B2-C2-D2-G2*E2</pre>
<h2>Giảm giá 10% thì lãi giảm bao nhiêu</h2>
<p>Món trên giảm 10% còn 170.100đ. Phí sàn là 20.412đ, lãi còn 34.688đ. Giá chỉ giảm 10% mà lãi mất gần một phần ba. Vì vậy hãy tính trước khi bấm tham gia chương trình khuyến mãi.</p>
<h2>Đừng quên đơn hoàn</h2>
<p>Cứ 100 đơn có 8 đơn hoàn, hàng về vẫn bán lại được, nhưng tiền đóng gói và quảng cáo thì mất:</p>
<ul>
<li>92 đơn thành công: 92 x 51.320 = 4.721.440đ</li>
<li>8 đơn hoàn: 8 x 20.000 = 160.000đ</li>
<li>Lãi thật: 4.561.440đ, tức khoảng 45.600đ mỗi đơn chứ không phải 51.320đ</li>
</ul>
<p>Cách tính này giả định sàn trả lại phí khi đơn hoàn và bạn không chịu phí vận chuyển chiều về. Nếu có, trừ thêm phần đó.</p>
<h2>Món lãi quá ít thì làm gì</h2>
<ol>
<li>Bán theo cặp. Hai món một đơn thì đóng gói và quảng cáo chỉ tốn một lần.</li>
<li>Giảm quảng cáo cho món đó, dồn sang món lãi hơn.</li>
<li>Tăng giá nhẹ và nói rõ thêm điều món đó hơn.</li>
<li>Ngừng bán, nếu cả ba cách trên vẫn không đủ.</li>
</ol>`,
hoi: [['Phí sàn Shopee, TikTok Shop hiện là bao nhiêu?', 'Phí khác nhau theo ngành hàng và gói dịch vụ, lại thay đổi theo thời gian, nên bài này không ghi con số cố định. Hãy xem trong trang người bán của từng sàn.'], ['Lãi 15% tính trên vốn hay trên giá bán?', 'Trong công thức này là trên giá bán. Bán 158.000đ thì lãi khoảng 24.000đ.'], ['Lương và mặt bằng có tính vào không?', 'Công thức này chỉ tính chi phí của từng đơn. Lương, mặt bằng, phần mềm thì lấy tổng lãi cả tháng trừ đi để biết còn lại bao nhiêu.']],
},
'tra-loi-khach-phan-nan-giao-hang-tre': {
alt: 'Tin nhắn trả lời khách giao trễ có đủ xin lỗi, tình hình và giờ báo lại',
tl: 'Trả lời khách phàn nàn giao trễ cần bốn ý theo thứ tự: xin lỗi, nói thật chuyện gì đã xảy ra, đang làm gì, và mấy giờ sẽ báo lại. Hẹn một mốc giờ bạn chắc chắn giữ được. Đừng đổ lỗi cho đơn vị vận chuyển và đừng hứa bồi thường khi chưa được duyệt.',
than: `
<h2>Bốn ý, đúng thứ tự</h2>
<ol>
<li><b>Xin lỗi</b>, một câu, không kèm chữ "nhưng".</li>
<li><b>Chuyện gì đã xảy ra</b>, nói thật và ngắn.</li>
<li><b>Đang làm gì</b> để hàng tới.</li>
<li><b>Mấy giờ báo lại.</b> Ý này hay bị quên nhất mà lại làm khách dịu xuống nhiều nhất.</li>
</ol>
<p>Hẹn giờ báo tin dễ giữ hơn hẹn giờ giao hàng. Khi chưa chắc hàng tới lúc nào, hãy hẹn: "9 giờ sáng mai em nhắn anh, dù có tin mới hay chưa".</p>
<h2>Ba mẫu tin nhắn</h2>
<h3>Biết lý do và biết giờ giao</h3>
<blockquote>Dạ em xin lỗi anh, hàng trễ ba ngày so với lịch em đã báo. Xe giao bị hỏng dọc đường, chiều nay hàng đã lên xe khác. Dự kiến 10 giờ sáng mai tới anh. Đúng 8 giờ em nhắn anh xác nhận lại ạ.</blockquote>
<h3>Chưa biết hàng đang ở đâu</h3>
<blockquote>Dạ em xin lỗi chị vì để chị phải chờ. Em đang gọi bên vận chuyển kiểm tra đơn của mình. 4 giờ chiều nay em nhắn lại chị, có tin hay chưa em cũng báo ạ.</blockquote>
<h3>Khách đòi hủy đơn</h3>
<blockquote>Dạ em hiểu, trễ thế này là lỗi bên em. Nếu anh vẫn muốn nhận thì sáng mai hàng tới, còn anh muốn hủy thì em chuyển yêu cầu hoàn tiền ngay hôm nay. Anh chọn giúp em cách nào tiện cho anh ạ.</blockquote>
<h2>Những câu nên tránh</h2>
<table><thead><tr><th>Đừng nói</th><th>Vì sao</th></tr></thead><tbody>
<tr><td>"Bên vận chuyển trễ chứ không phải shop"</td><td>Khách mua của shop, họ không quan tâm lỗi bên nào</td></tr>
<tr><td>"Anh thông cảm giúp em"</td><td>Đẩy phần chịu đựng sang khách khi chưa đưa cách giải quyết</td></tr>
<tr><td>"Sớm nhất có thể"</td><td>Không có mốc giờ, khách sẽ hỏi lại sau một tiếng</td></tr>
<tr><td>"Em tặng anh mã giảm giá nhé"</td><td>Khách đang cần hàng, và bạn có thể chưa được phép hứa</td></tr></tbody></table>
<h2>Nhờ AI soạn giúp</h2>
<p>AI viết hay hơn khi bạn cho nó sự thật. Đừng để nó tự nghĩ ra lý do:</p>
<pre>Khách nhắn: "[dán tin của khách, bỏ tên và số điện thoại]"
Sự thật: [hàng đang ở đâu, vì sao trễ, dự kiến khi nào tới]
Soạn tin Zalo tối đa 4 câu: xin lỗi, tình hình, đang làm gì, mấy giờ báo lại.
Không đổ lỗi. Không hứa giảm giá hay bồi thường. Viết như nhắn tin thật.</pre>
<h2>Khi nào không nên tự trả lời</h2>
<p>Khách đòi bồi thường, dọa đăng bài, hoặc có người bị thương vì sản phẩm thì chỉ nhắn một câu ghi nhận rồi chuyển ngay cho quản lý. Đặt sẵn quy tắc này cho cả đội, để không ai phải tự quyết lúc đang căng.</p>`,
hoi: [['Nên trả lời khách phàn nàn trong bao lâu?', 'Càng sớm càng tốt. Chưa có tin về đơn hàng thì vẫn nhắn trước một câu đã nhận được và hẹn giờ báo lại.'], ['Có nên giảm giá để khách bớt giận không?', 'Giải quyết chuyện giao hàng trước. Bồi thường hay giảm giá do người có quyền quyết định, đừng hứa trong tin nhắn đầu tiên.']],
},
'cau-lenh-tao-video-ai': {
alt: 'Năm cảnh video quán cà phê làm bằng AI, chỉ một cảnh cần ảnh mẫu',
tl: 'Một câu lệnh tạo video AI tốt trả lời bốn câu: máy quay ở đâu và đi thế nào, ai đang làm một việc gì, ở đâu lúc nào, ánh sáng và âm thanh ra sao. Mỗi cảnh chỉ một hành động. Muốn sửa thì đổi đúng một dòng rồi tạo lại.',
than: `
<h2>Công thức 4 dòng</h2>
<table><thead><tr><th>Dòng</th><th>Trả lời câu gì</th><th>Ví dụ</th></tr></thead><tbody>
<tr><td>1. Máy quay</td><td>Ở đâu, đi thế nào</td><td>Slow push in, close-up (tiến chậm, cận cảnh)</td></tr>
<tr><td>2. Hành động</td><td>Ai, làm một việc gì</td><td>A barista pours milk into a coffee cup (rót sữa vào ly cà phê)</td></tr>
<tr><td>3. Bối cảnh</td><td>Ở đâu, lúc nào</td><td>Small wooden cafe, rainy afternoon (quán gỗ nhỏ, chiều mưa)</td></tr>
<tr><td>4. Ánh sáng, âm thanh</td><td>Nhìn và nghe thế nào</td><td>Warm lamp light, soft rain sound, no music (đèn ấm, tiếng mưa nhẹ, không nhạc)</td></tr></tbody></table>
<h2>Mẫu chép là dùng</h2>
<pre>Slow push in, close-up of a coffee cup on a wooden table by the window, steam rising.
A hand gently stirs the coffee with a small spoon.
Small cozy cafe, rainy afternoon, raindrops on the glass.
Warm lamp light, soft rain sound, no speech, no music. Vertical 9:16, 8 seconds.</pre>
<p>Nghĩa: máy tiến chậm vào ly cà phê trên bàn gỗ cạnh cửa sổ, khói bay lên. Một bàn tay khuấy nhẹ. Quán nhỏ ấm cúng, chiều mưa, nước đọng trên kính. Đèn ấm, tiếng mưa nhẹ, không lời, không nhạc, khung dọc.</p>
<p>Muốn ba video khác nhau từ một câu, chỉ đổi dòng bối cảnh: "early morning sunlight" là nắng sớm, "late night, warm lamp" là đêm muộn.</p>
<h2>Bốn chữ điều khiển máy quay</h2>
<ul>
<li><b>Slow push in</b>: tiến vào chậm, hợp để tạo cảm giác gần.</li>
<li><b>Orbit</b>: đi vòng quanh, hợp với món đồ.</li>
<li><b>Tilt up</b>: ngước từ dưới lên, hợp với người hoặc tòa nhà.</li>
<li><b>Locked camera</b>: đứng yên, hợp khi hành động là chính.</li>
</ul>
<h2>Ba lỗi làm cảnh bị hỏng</h2>
<ol>
<li><b>Nhồi nhiều hành động.</b> Rót, khuấy, uống, mỉm cười trong một cảnh thì tay và ly dễ bị méo. Tách thành từng cảnh.</li>
<li><b>Viết điều không muốn.</b> Viết "không có người" lại dễ gợi ra người. Hãy tả thứ muốn thấy: "empty table, quiet room".</li>
<li><b>Bắt AI viết chữ lên hình.</b> Chữ tiếng Việt hay sai nét. Để trống, thêm chữ trong CapCut khi ghép.</li>
</ol>
<h2>Không giỏi tiếng Anh thì sao</h2>
<p>Viết bốn dòng bằng tiếng Việt rồi nhờ Claude hoặc ChatGPT:</p>
<pre>Đổi bốn dòng dưới đây thành câu lệnh tạo video bằng tiếng Anh.
Giữ đúng ý, không thêm hành động nào. Trả lời kèm nghĩa tiếng Việt từng dòng.
[dán bốn dòng]</pre>
<h2>Cảnh AI dùng ở đâu, cảnh thật dùng ở đâu</h2>
<p>AI hợp với không khí: mưa, nắng, khói, đường phố. Món trong thực đơn, sản phẩm có nhãn và mặt bằng của mình thì quay thật, vì khách tới thấy khác hình là mất tin. Cảnh nào trông như thật thì nhớ bật nhãn nội dung AI của nền tảng khi đăng.</p>`,
hoi: [['Dùng công cụ nào để tạo video?', 'Cách viết này dùng được cho nhiều công cụ như Google Flow, Kling, Runway. Mỗi công cụ có giới hạn thời lượng và giá riêng, nên thử gói miễn phí trước.'], ['Viết câu lệnh bằng tiếng Việt được không?', 'Nhiều công cụ hiểu tiếng Việt, nhưng tiếng Anh thường cho kết quả ổn định hơn. Có thể nhờ AI dịch giúp.'], ['Tạo mấy lần thì được cảnh ưng ý?', 'Không có con số chung. Trong video mẫu của chúng tôi, 11 cảnh được tạo ra và 5 cảnh được dùng.']],
},
'claude-la-gi-dung-o-viet-nam': {
alt: 'Màn hình Claude bằng tiếng Việt với ô nhập và nút chọn mô hình',
tl: 'Claude là trợ lý AI của công ty Anthropic, trò chuyện được bằng tiếng Việt và dùng được ở Việt Nam qua claude.ai. Bản miễn phí đủ để viết email, đọc file, tính toán trên Excel và tạo file, nhưng có giới hạn lượng dùng. Người đi làm nên bắt đầu bằng một việc thật.',
than: `
<h2>Claude làm được gì cho người đi làm</h2>
<ul>
<li>Viết và sửa: email, báo giá, thông báo, bài đăng, biên bản họp.</li>
<li>Đọc file dài: hợp đồng, báo cáo, bảng kê, rồi trả lời kèm số trang.</li>
<li>Làm việc với số: gộp file, đối chiếu, tìm dòng bất thường, viết công thức Excel.</li>
<li>Tạo file: Word, Excel, PowerPoint, PDF để tải về.</li>
</ul>
<h2>Ở Việt Nam có dùng được không</h2>
<p>Được. Việt Nam nằm trong <a href="https://www.anthropic.com/supported-countries" rel="noopener" target="_blank">danh sách nơi Anthropic hỗ trợ</a>. Vào claude.ai, đăng ký bằng email là dùng được trên trình duyệt, máy tính và điện thoại. Gõ tiếng Việt thì Claude trả lời tiếng Việt.</p>
<h2>Bản miễn phí có gì</h2>
<p>Theo <a href="https://claude.com/pricing" rel="noopener" target="_blank">trang giá của Claude</a> tại thời điểm viết bài, gói miễn phí trò chuyện được trên web, máy tính và điện thoại, tìm kiếm trên mạng, tạo file và chạy code. Lượng dùng bị giới hạn theo từng khoảng 5 giờ và theo tuần. Các gói trả phí cho dùng nhiều hơn và thêm tính năng. Giá và giới hạn hay thay đổi, nên xem trang đó trước khi mua.</p>
<p>Lời khuyên: dùng bản miễn phí một hai tuần cho việc thật. Khi nào thường xuyên hết lượt giữa chừng thì hãy nghĩ tới gói trả phí.</p>
<h2>Bắt đầu thế nào cho đúng</h2>
<p>Chọn một việc bạn phải làm hôm nay. Ví dụ dời lịch họp:</p>
<pre>Soạn giúp tôi tin nhắn Zalo gửi trưởng phòng, xin dời lịch họp từ 15h chiều nay sang 9h sáng mai. Lịch sự, dưới 50 chữ.</pre>
<p>Chưa ưng thì nhắn tiếp như nói với đồng nghiệp: "Thân mật hơn một chút, thêm lý do là có khách đến đột xuất".</p>
<h2>Ba điều nên biết trước khi đưa việc thật vào</h2>
<ol>
<li><b>Claude có thể sai</b>, và khi sai vẫn viết rất tự tin. Số tiền, ngày tháng, tên người và điều luật phải tự kiểm lại.</li>
<li><b>Không đưa vào</b> mật khẩu, số căn cước, số thẻ. Tên khách và số điện thoại thì thay bằng khách A, công ty X.</li>
<li><b>Xem phần cài đặt quyền riêng tư</b> để tắt việc dùng cuộc trò chuyện cải thiện mô hình, nếu bạn dùng cho công việc.</li>
</ol>
<h2>Claude hay ChatGPT</h2>
<p>Cả hai đều dùng được tiếng Việt, đều đọc file và đều có bản miễn phí. Cách chọn thực tế nhất là đưa cùng một việc của bạn cho cả hai, so xem bên nào phải sửa ít hơn. Cách viết yêu cầu thì giống nhau, nên học một lần dùng được cho cả hai.</p>`,
hoi: [['Claude có tiếng Việt không?', 'Có. Bạn viết tiếng Việt thì Claude trả lời tiếng Việt, đọc được cả file tiếng Việt.'], ['Claude là của ai?', 'Của Anthropic, một công ty AI ở Mỹ. TrudieLab là đơn vị dạy dùng AI độc lập, không liên kết với Anthropic.'], ['Có cần VPN để dùng Claude ở Việt Nam không?', 'Không, Việt Nam nằm trong danh sách được hỗ trợ.']],
},
}
