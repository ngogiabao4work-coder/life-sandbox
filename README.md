# Life Sandbox · Web 4.1.0

Thử một quyết định, tua lại và chọn hướng khác. Cây cuộc đời cho bạn xem những thay đổi về tâm trạng, các mối quan hệ, công việc và tài chính qua từng tháng trong thế giới 3D. Dữ liệu lưu trên trình duyệt của bạn.

**[Chơi ngay trên điện thoại và máy tính](https://ngogiabao4work-coder.github.io/life-sandbox/)** · [Tải bản Windows 4.0](https://github.com/ngogiabao4work-coder/life-sandbox/releases/download/v4.0.0/Life-Sandbox-4.0.0-Windows.zip) · [Chạy từ mã nguồn](#mã-nguồn-và-chạy-lại-kiểm-định)

**Chơi trên web** — Mở liên kết và chọn một hành động để bắt đầu. Tiến độ lưu riêng trong từng trình duyệt trên từng thiết bị. Để chuyển cuộc đời từ máy tính sang điện thoại hoặc từ bản Windows sang web, chọn **… → Tải bản sao** ở nơi đang chơi, chuyển tệp sang thiết bị đích rồi chọn **… → Nhập lại** trong bản web.

**Thử một quyết định của bạn** — Chọn **Tạo cuộc đời → Chuyển nơi ở → Xem gợi ý**. Mở từng hướng trong **Điều gì sẽ khác?** và nhập thu, chi, phí theo triệu đồng. Nếu hai hướng dùng chung cách tính, ứng dụng sẽ hỏi trước khi chạy đối chứng. Một tên thành phố tự nó chưa cho biết chi phí sống.

### Chơi thử một tình huống chuyển nhà

Giả sử bạn đang cân nhắc thuê phòng gần công ty. Nhập cùng mức thu nhập cho cả hai hướng để dễ thấy tác động của tiền thuê và phí chuyển nhà.

| Khoản tiền mẫu | A · Ở lại | B · Chuyển nhà |
| --- | ---: | ---: |
| Thu nhập mỗi tháng | 15 triệu | 15 triệu |
| Tổng chi mỗi tháng | 10 triệu | 12 triệu |
| Phí ban đầu | 0 | 3 triệu |

Nếu chỉ tính ba khoản này, tháng đầu A còn **5 triệu**, B còn **0 đồng**. Từ tháng thứ hai, B còn **3 triệu** mỗi tháng. Hãy so với kết quả trong mô phỏng, rồi thử giảm chi của B xuống 10 triệu. Lúc này khoản chênh lệch nào còn lại?

Muốn cân nhắc cả thời gian đi lại, mở **So hai lịch sống → Xem một ngày** và kéo thanh giờ để xem cùng một thời điểm ở hai phương án.

![Chơi trên điện thoại xoay ngang](evidence/sandbox41-740.png)

[Xem giao diện dọc](evidence/sandbox41-360.png) · [Kết quả kiểm thử và giới hạn 4.1](PROGRESS.md) · [Tiêu chí thiết kế](LIFE_SANDBOX_4.1.md)

**Windows 11** — Nhấp đúp **Life Sandbox.cmd** hoặc vào thư mục **Life Sandbox 4.0** và mở **Life Sandbox.exe**. Nếu dùng gói ZIP, giải nén trước. Giữ cửa sổ nhỏ đang chạy trong lúc sử dụng. Trình duyệt mở [ứng dụng trên máy](http://127.0.0.1:4184/). Nếu trình duyệt mặc định chưa mở, truy cập địa chỉ đó trong Chrome. Đóng thẻ, rồi nhấn Ctrl+C trong cửa sổ Life Sandbox để dừng. Bản EXE đóng gói cả ứng dụng, phông chữ, hình học và bộ tính. Dùng .NET Framework 4.x sẵn có của Windows. Đã thử Chrome 159 và WebGL 2.

## Chơi thử cuộc đời của bạn

Chọn **Làm dự án cùng Linh**. Sau khi đọc câu trả lời, bấm **Thử hướng khác** rồi **Nhận thêm việc**. Bấm **So hai cuộc đời**. Khi muốn chọn mốc khác, mở **Cây đời** và dùng **Ghim để so**. Chọn **Gặp hai phiên bản của mình** để xem hai nhân vật nói về điều đã trải qua.

- **Tự chọn** cho xem hành động nhân vật đề xuất cho tháng tới. Bấm thẳng một lựa chọn trên màn hình chính cũng tiến một tháng.
- **Xem một ngày** (trên điện thoại, chạm biểu tượng máy ảnh trước) chạy năm cảnh minh họa, mỗi cảnh bảy giây. **Dạo phố** mở khu phố ven biển. Có thể xoay và thu phóng. Cảnh đại diện cho cuộc sống của nhân vật trong tháng, thời gian giữa các địa điểm được chuyển cảnh.
- **Thử 200 lần** lấy hai quyết định đầu tháng và thử 200 cặp hoàn cảnh, sau đó cả hai dùng quy tắc tự cân bằng. Có thể thử 3, 12 hoặc 60 tháng, giới hạn bởi tuổi 110. Tần suất và điểm là kết quả giả lập. Các hệ số và cách chọn phản ứng được ghi trong phần Bản thân và mã nguồn.
- **Việc thật tuần này** trong Bản thân lưu một việc và ghi chú kết quả vào mốc trên cây. Các ghi chú được lưu cục bộ và đi cùng tệp sao lưu.
- **Chuyển từ 3.0** bằng cách mở bản 3.0 tại cổng 4183, chọn cây cần chuyển rồi vào **… → Tải bản sao**. Trên web 4.1, chọn **… → Nhập lại**. Ứng dụng đọc lại lịch sử quyết định bằng quy tắc mới, vì thế các kết quả có thể khác bản cũ.

- **Tạo cuộc đời** nhận vài từ khóa tiếng Việt, ví dụ “Mình 20 tuổi, có 15 triệu tiết kiệm. Mình phân vân giữa học tiếp và làm game.” Xem lại hai hướng, cách mô phỏng, tuổi và mục tiêu. Mở các dòng tùy chọn để sửa tâm lý ban đầu, độ gắn bó với người thân, sở thích, nhân vật và thu chi. Giá trị điền sẵn là ví dụ.
- Mỗi quyết định kéo dài một tháng. **Mọi người** mở lịch, ước mơ và ký ức của từng người. **Bản thân** giải thích mức thay đổi và ảnh hưởng đến luyện tập. **Việc khác** có đổi nghề, đổi nhà và biến cố.
- **Tua nhanh** tự chọn theo ưu tiên. Bỏ đánh dấu dừng trước quyết định lớn nếu muốn đi trọn 3, 12 hoặc 120 tháng. Giới hạn 110 tuổi và 5.000 quyết định trên mỗi cây. Chọn một nhánh rồi kéo thanh tháng để xem lại. **Sống từ đây** cho phép chọn hướng khác.
- Ứng dụng lưu tối đa 50 cuộc đời trong localStorage tại cổng 4184 của trình duyệt đang dùng. **… → Tải bản sao** xuất tất cả các cây ra JSON có thể đọc được. **Nhập lại** thêm cây được chọn trong bản sao. Các công cụ lập lịch có bộ nhớ riêng.
- Cảnh 3D thể hiện một khoảnh khắc của tháng. Bấm hình ngôi nhà để xem toàn cảnh. Kéo cảnh để xoay, lăn chuột để thu phóng. Điểm tâm lý, gắn bó và tình huống là quy ước trò chơi. Tín hiệu ngẫu nhiên cố định theo tháng và hạt giống để có thể thử lại cùng điều kiện. Mỗi tháng luyện tập tính bốn tuần. Số dư có thể âm, phần thiếu chuyển tiếp sang tháng sau.
- Để lên lịch thực tế, mở **… → So hai lịch sống** hoặc **Lập lịch 8 tuần**.

## Nếu mình chọn khác đi?

Trong **So hai lịch sống**, bấm **Xem một ngày** để xem hai phiên bản của bạn cùng một lúc. Thử kéo thanh giờ, đổi ngày hoặc chọn một tháng từ 1 đến 12. Bảng bên cạnh cộng dồn tới cuối tháng đã chọn. Đồng hồ dưới cảnh cho biết thời điểm trong ngày đang xem.

1. Chọn **Mô phỏng của tôi** để tạo bản riêng. Nhập câu hỏi và việc bạn muốn dành thời gian cho. Có thể chọn **Chỉ so thời gian**. Để thử một ví dụ khác, bấm tên câu hỏi trên thanh đầu.
2. Điền A và B. Mở dòng số ngày mỗi tuần để sửa giờ đi lại, số ngày và chi phí ban đầu. Bấm tên A hoặc B ngay trên cảnh để thay riêng lựa chọn đó trong một bản mới.
3. Bấm **Thử biến cố hoặc đổi hướng** để giả sử tốn thêm tiền hoặc mất một kỳ lương ở cả hai hướng. Có thể cho B bắt đầu bằng A rồi chuyển từ tháng đã chọn. **Cách tính** mở sổ tiền và giờ. Bấm cảnh báo thiếu tiền để xem đúng ngày đầu tiên số dư âm.
4. Chọn **Thử một tuần ngoài đời** để lấy lịch bảy ngày đầu và ghi lại số giờ thực tế. Bấm tên câu hỏi để mở lại các bản lưu trên máy. Các lựa chọn và số giờ ở đây là dữ liệu do bạn nhập.

### Giả định

- Mỗi hướng dùng một ngày điển hình bắt đầu lúc 8h, lặp từ thứ Hai trong số ngày bạn chọn. 22h–6h là giờ ngủ. Giờ riêng bao gồm việc nhà, ăn uống và nghỉ. Thời gian đi lại chỉ tính vào ngày đi làm. Cảnh làm việc và học tập dùng hình ảnh minh họa chung cho nhiều nghề.
- Tháng tính từ ngày bắt đầu, theo giờ Việt Nam. Thu nhập cố định về cuối kỳ sau khi trừ chi phí ngày cuối. Chi chung và chi riêng phân bổ từng ngày. Khi chuyển hướng, chi ban đầu của hướng mới được trừ lúc chuyển. Chế độ chỉ so thời gian đặt số tiền về 0. Kết quả là phép tính theo giả định, mức thu nhập và số giờ do bạn đặt.
- Mục so hai lịch lưu các mô phỏng cá nhân trong localStorage của trình duyệt tại cổng 4184. Ví dụ tự mở lần đầu. Mục này, lịch đơn giản và mô phỏng nâng cao dùng kho dữ liệu riêng. Menu dấu ba chấm mở hai công cụ bên dưới.

## Xếp lịch cho một việc

Nhập tên việc, tổng số giờ và hạn cuối. Bấm **Đổi** nếu bạn rảnh vào giờ khác. Chọn **Xếp lịch cho tôi** để xem buổi tiếp theo. Chọn **Thử ví dụ ôn thi** nếu muốn xem mẫu trước.

- Giờ mặc định từ 18h đến 19h mỗi ngày theo giờ Việt Nam. Chọn một khung chung cho các ngày rảnh trong tuần. Hạn gồm cả ngày cuối, tối đa 90 ngày tính cả hôm nay. App lấy các buổi chưa bắt đầu theo thứ tự sớm nhất, rút ngắn buổi cuối khi cần. Khung trùng dù một phần với việc đã lưu được bỏ qua khi xếp lịch.
- **Đã làm** ghi nhận đủ thời lượng của buổi. **Bận buổi này, xếp lại** bỏ ngày đó và tìm buổi khác. **Hoàn tác** khôi phục thay đổi vừa thực hiện trong phiên. **Sửa lịch** tính lại lịch từ giờ hiện tại, giữ phần đã đánh dấu.
- **Việc đã lưu** nằm trong bộ nhớ cục bộ của trình duyệt. **Tải lịch (.ics)** xuất các buổi còn lại của việc đang xem. Phần **Nâng cao** dùng kho hồ sơ riêng. Bấm biểu tượng Life Sandbox để quay về.

## Chuyển hồ sơ nâng cao từ bản cũ

Mở bản 1.0 tại cổng 4178, 1.1 tại 4179, 1.2 tại 4180, 1.3 tại 4181, 2.0 tại 4182 hoặc 3.0 tại 4183, vào mục dữ liệu nâng cao và **Sao lưu JSON**. Trên bản 4.0, vào **… → Mô phỏng nâng cao → Thêm → Dữ liệu trên máy**, chọn tệp rồi bấm **Kiểm tra bản sao**. Xem danh sách trước khi bấm **Thay bằng bản này**. Thao tác thay toàn bộ hồ sơ nâng cao ở 4.0, vì thế hãy sao lưu cả bản 4.0 trước nếu bạn đã tạo hồ sơ mới.

## Nâng cao

- **Xem nhanh tuần** đưa bạn qua các hoạt động chính. Dùng hai mũi tên để đổi cảnh và Esc để dừng. Đây là các lát cắt trong lịch, mỗi cảnh dài khoảng 4 giây.
- Bấm nhân vật hoặc biểu tượng áo để chọn màu áo và thời tiết. Mưa, giấc ngủ và đọc sách minh họa thời gian riêng. Chỉ các khung giờ, ca và biến cố bạn khai mới ảnh hưởng đến bài toán.
- Bấm vườn hoa hoặc vào **Thêm → Vườn tiến độ**. Mỗi bông tương ứng 10% mục tiêu chính đã xếp đến mốc đang xem. Nhật ký ghi số giờ thực tế.
- Chọn **Tạo lịch riêng** trên thanh đầu hoặc trong **Thêm**, thay các số mẫu và bấm **Tạo và tìm lịch**. Với lịch riêng, dùng **Hôm nay** để xem lịch tuần hiện tại.

## Thử một quyết định trong vài phút

1. Trong ví dụ **Đồ án & làm thêm**, chọn **2 ca/tuần**, **3 ca/tuần** hoặc **Gợi ý**. Cần làm 60 giờ trong 8 tuần, giữ 8 giờ dự phòng và nhận ít nhất 2.400.000 ₫. Gợi ý cho thêm 600.000 ₫ và giảm 12 giờ dự phòng so với 2 ca/tuần. Lịch 3 ca/tuần thiếu 4 giờ làm bài.
2. Chọn **3 ca/tuần → So sánh → Đặt hai cảnh cạnh nhau** lúc 18:00 thứ Sáu 05/03. Một bên đi làm, bên kia đang làm đồ án. Ca 18:00–21:00 gồm 15 phút đi, 2 giờ 30 phút tại quán và 15 phút về. Bấm nút cạnh máy ảnh để trở lại góc ban đầu. Nút bốn góc mở rộng cảnh, nhấn Esc để hiện bảng kế hoạch.
3. Chọn **Gợi ý → Thử mất sáng thứ Bảy**. Bạn biết tin đầu tuần 3 và mất buổi 08:00–12:00 ngày 20/03. Bạn vẫn kịp bài, còn 4 giờ dự phòng. Chọn **Tìm lịch sau biến cố → Những ca cần đổi**. Bỏ hai ca ngày 02/04 và 09/04 để thu 2.700.000 ₫ và có 10 giờ dự phòng. Chọn **Dùng lịch này** để thử. Đặt lại mức thu tối thiểu 3.000.000 ₫ trong **Tìm lịch** để xem xung đột.
4. Trở về **Gợi ý → Nhật ký → T1**. Xem các buổi, sửa cách xử lý khi lỡ buổi và ngưỡng đổi lịch, chọn **Chốt thử 7 ngày → Tải lịch tuần này (.ics)**. [Lịch mẫu tuần đầu](evidence/vi-du-C-tuan-1.ics) có hai ca tối thứ Hai, thứ Tư và 10 giờ đồ án chia vào thứ Sáu, thứ Bảy và Chủ nhật, theo giờ Việt Nam.
5. Trong **Nhật ký**, ghi 7 giờ làm bài cho tuần đầu thì còn 53 giờ. Đính chính thành 9 giờ thì còn 51 giờ. **Tính lại tuần sau** ghi chênh lệch vào cuối tuần và tạo nhánh. Các buổi cũ hiển thị theo lịch đã định. Với giờ lẻ, ứng dụng hỏi trước khi thu nhỏ khối bài. Để trống số giờ nếu chưa rõ. Nhập 0 nếu chưa làm.
6. Vào **Thêm → Thử nhiều tình huống** trên các lịch trước biến cố. Thử giữ ca và cho xếp lại, xem tỷ lệ đạt từng điều kiện và đạt đồng thời. Có thể mở từng lượt để xem lịch. Với kỳ 15 năm, nhấn sổ năm để xem hệ số lương và số dư của lượt ít tiền nhất.

## Điều khiển cảnh

Chọn một ngày bên dưới cảnh để tua tới hoạt động đầu tiên hoặc biến cố. Bấm lại ngày đó để mở **Lịch tuần**. Kéo thanh tua, bấm đồng hồ để nhập ngày giờ hay bấm tên tuần để chuyển tuần. Phím cách phát hoặc dừng, ← và → chuyển buổi, Esc đóng bảng. Bấm máy ảnh đổi góc, kéo ngang để xoay, cuộn để phóng. Khi mất WebGL, dùng các bảng lịch và mục tiêu để tiếp tục.

## Dùng lịch riêng

Bấm tên hồ sơ ở đầu màn hình, tìm **Hồ sơ riêng**, đặt tên và chọn câu hỏi. Lịch cá nhân mặc định bắt đầu vào thứ Hai sắp tới hoặc hôm nay nếu là thứ Hai. Kiểm tra ngày, múi giờ, khối phút, tiền công, số tuần, thời gian đi lại và ngày trả trước khi tìm lịch. Đơn vị nhập tiền luôn là đồng, tùy chọn nghìn đồng chỉ thay hiển thị.

Bấm bút chì cạnh mục tiêu để sửa. Trong **Giờ rảnh hằng tuần**, chọn thứ, giờ bắt đầu và giờ kết thúc. Đánh dấu **Ca** nếu bạn có thể nhận việc từ đầu buổi. Để nhập nhiều dòng, mở **Dán lịch hoặc thêm giờ bận**. Ví dụ sau có hai ca tùy chọn và sáng thứ Bảy dành cho bài.

```text
T2 18:00-21:00 ca
T4 18:00-21:00 ca
T7 08:00-12:00
```

Ca neo đầu khoảng. Nếu bỏ chọn “Ca đã gồm cả hai lượt di chuyển”, nhớ dành đủ giờ cho cả hai lượt. Thêm giờ bận, ngủ và giờ nghỉ để bảo vệ các khoảng cần giữ. Nếu chỉ nhập giờ bận, ứng dụng coi toàn bộ thời gian còn lại là rảnh. Giờ trùng được gộp. Khoảng qua nửa đêm kết thúc ngày sau. Hai khối 30 phút cách nhau không xếp được một bài cần 60 phút liên tục.

Mở **Lịch tuần** để chọn, bỏ hoặc khóa ca. Mỗi thay đổi tạo một nhánh. **Rẽ nhánh** khóa cả buổi đã bắt đầu trước mốc, phần dự phòng đã trôi qua hết hiệu lực. Tua về trước lúc nhận tin để thử một giả định từ nhánh cha. Dùng **Quản lý** hoặc **Thêm → Các phương án** để đổi tên, chọn hai hoặc ba nhánh, hay xóa cây sau khi xem phạm vi.

Trong **Thêm → Dòng tiền**, nhập số dư, học phí, tiền thuê, chi phí chuyển nhà, đặt cọc, thời gian chờ và mức lương. So số dư theo tháng với A, xem sổ từng giao dịch, thử biên lương, tìm số ca ít nhất để tránh âm. Lương tháng cộng với thu từ ca. Nhập riêng các nguồn. Tiết kiệm thời gian đi lại cần quy ra các khoảng rảnh dùng được trong lịch. Khi so sánh dài hạn, ưu tiên kiểm tra cả đáy số dư và lần đầu thiếu tiền.

## Lưu và phục hồi

- Dữ liệu lưu trong IndexedDB của trình duyệt, theo hồ sơ và địa chỉ 127.0.0.1:4184. Dùng cùng trình duyệt và hồ sơ khi mở lại. Chọn **Thêm → Dữ liệu trên máy → Sao lưu JSON** trước khi đổi máy, đổi trình duyệt hoặc xóa dữ liệu trang. Tệp JSON chứa cả lịch và nhật ký ở dạng đọc được.
- Để phục hồi, mở **Dữ liệu trên máy → Xem mốc trước** hoặc chọn JSON → **Kiểm tra bản sao**, xem danh sách rồi xác nhận thay thế. Nếu xảy ra tranh ghi, bấm **Xuất cứu hộ** ở cửa sổ đang báo lỗi trước khi tải lại. Tự lưu có một mốc dự phòng trong cơ sở dữ liệu. Hoàn tác trong phiên giữ tối đa 30 bước.
- **Nhật ký → Nhập tín hiệu CSV / JSON** hỗ trợ CSV đơn giản với tiêu đề `id,a,b,zone,source,category,coverage` hoặc JSON `{"version":1,"sessions":[...]}`. Mốc a/b là phút Unix hoặc ISO có độ lệch múi giờ, zone dùng IANA. Có ánh xạ cột, giới hạn khoảng, xem trước và nút xác nhận. Chỉ nhập phiên nằm trọn trong khoảng. Có thể thử dữ liệu giả lập, xóa theo nguồn hoặc thu hồi toàn bộ tín hiệu của hồ sơ. Tổng phút gộp là tín hiệu hoạt động, số giờ bài do người dùng xác nhận.
- **So sánh → Xuất bảng CSV** theo thứ tự các nhánh đang xem. **Tải lịch tuần này** tạo tệp ICS có thời gian UTC. Việc nhập vào lịch cá nhân do người dùng quyết định. Bản sao, bản tái hiện, lịch xuất riêng và dữ liệu của hồ sơ trình duyệt khác được quản lý riêng.

## Mã nguồn và chạy lại kiểm định

Đã dùng Node 26.13, npm 11.20, Chrome ổn định cài sẵn. Thực hiện ở thư mục dự án. `npm ci` tải phụ thuộc theo khóa nếu bộ nhớ đệm còn thiếu.

```powershell
npm ci --no-audit --no-fund
npm run check
npm start
```

- `npm run dev` chạy Vite để phát triển. `npm run build` kiểm TypeScript và tạo dist. `Life Sandbox.cmd` dùng EXE nếu có, sau đó mới dùng máy chủ Node từ dist. Sau khi sửa mã, chạy lại build và `.\scripts\windows.ps1` để cập nhật EXE khi đã tắt các bản đang chạy.
- `npm test` kiểm toán học và dữ liệu. `npm run e2e` chạy trình duyệt trong hồ sơ riêng. Bộ kiểm tra giao diện 4.1 dành cho bản web. `node tests/inspect.mjs` kiểm bố cục ở 8 kích thước. `npm run bench` đo hiệu năng. `.\scripts\clean.ps1` cài sạch ngoại tuyến từ cache và so từng tệp dist với bản dựng tại chỗ.
- `node scripts/replay.mjs "life-run.json"` kiểm gói xuất ở Thử nhiều tình huống bằng đúng mã mô hình. `node scripts/score.mjs research.csv` tổng hợp phiếu khảo sát khi đã có dữ liệu.
- GitHub Pages phục vụ nội dung của `dist` và tệp `.nojekyll` từ thư mục gốc nhánh `gh-pages`. Chạy `node tests/pages.mjs` để thử bản công khai bằng Chrome với chuột và cảm ứng mô phỏng. Có thể truyền URL kết thúc bằng dấu `/` làm tham số để thử bản dựng khác.
- `.\scripts\package.ps1` tạo ZIP từ bản dựng Windows và mã nguồn, giải nén thử trong thư mục tạm, so từng tệp và kiểm nội dung EXE phục vụ qua cổng 4291. Nhật ký kiểm gói nằm ở thư mục evidence cạnh ZIP gốc.
- Mã theo nhóm tại [src](src), [tests](tests), [scripts](scripts). Xem [sổ kiểm định và phạm vi](PROGRESS.md), [đối chiếu và kế hoạch thực địa](RESEARCH.md), [giấy phép thư viện](http://127.0.0.1:4184/LICENSES.txt).
