# Life Sandbox Web 4.1 · Kết quả kiểm tra

Bản dựng sạch qua 60 phép thử tự động và 5 bộ kiểm tra trình duyệt với dữ liệu giả lập. Mốc so sánh 4.0 ở commit 2dd2078. Các phép đo mới dùng Chrome 159.0.8154.108 trên Windows, Playwright, WebGL 2 và SwiftShader. Hạt chuẩn 1789, tháng bắt đầu 12/2026. [Tiêu chí gốc](LIFE_SANDBOX_4.1.md)

## Dùng điện thoại

Các số dưới đây là tọa độ mép dưới nút theo pixel CSS, đo trước khi tự cuộn. Ba số trong một ô lần lượt ứng với làm dự án, nhận thêm việc và nghỉ. Cột cuối là mép trên thanh điều hướng hoặc đáy màn hình máy tính.

| Khung | Đáy ba lựa chọn | Giới hạn |
| --- | --- | --- |
| [320 × 568](evidence/sandbox41-320.png) | 458, 523, 587 | 506 |
| [360 × 740](evidence/sandbox41-360.png) | 541, 606, 670 | 678 |
| 375 × 667 | 519, 584, 649 | 605 |
| [390 × 844](evidence/sandbox41-390.png) | 599, 671, 742 | 782 |
| 430 × 932 | 607, 679, 750 | 870 |
| 844 × 390 | 265, 328, 392 | 344 |
| [740 × 360](evidence/sandbox41-740.png) | 284, 348, 412 | 314 |
| 1366 × 768 | 397, 476, 555 | 768 |

Trong lần đo đầu ở 320 px có hai nút rộng 42,44 và 39,34 px. Sau sửa, mọi nút hiện trong bố cục ban đầu đều đạt 44 × 44 px ở tám cỡ. Màn 390 × 844 của bản 4.0 từng có 16 nút dưới ngưỡng. Ở 360 × 740, lựa chọn thứ ba kết thúc ở y = 670 so với 775 trước đây.

## Đối chiếu nghiệm thu

| Ca | Bằng chứng và phần cần kiểm tra thêm |
| --- | --- |
| D01–D04 | [Bộ đọc](src/domain/biography.ts), [ca hồi quy](tests/upgrade.test.ts) và [luồng chạm](tests/mobile41.mjs). Thử hai thành phố, trạng thái hôn nhân, phủ định, tuổi con, số 0, 12,5 triệu. “Chưa kết hôn” để ngỏ trạng thái hẹn hò. Từ khóa tiếng Việt chỉ tạo gợi ý. Các chi tiết chưa hiểu cần người chơi xác nhận. |
| M01–M02 | Hai hợp đồng giả lập đạt 27 triệu ở tháng 4. Tháng 5 là 30 và 32 triệu. Tháng 12 là 51 và 67 triệu. Phí 7 triệu làm hướng hai vượt từ tháng 4. Cần thu ít nhất 12.334.000 ₫ để hòa sau 6 tháng. Có 5 triệu và phải ứng 8 triệu thì thiếu 3 triệu trước lương dù cuối tháng còn 2 triệu. |
| M03–M05 | [Mô phỏng](src/engine/prospects.ts) ghi chênh lệch trước sắp xếp. Đảo cột, đối chứng 200 cặp, đổi phí từ tháng 3, hoàn cọc đúng một lần qua hai lần sửa, hủy 60 tháng rồi chạy 3 tháng, đổi cách sống xóa báo cáo. Đã kiểm tra giới hạn 110 tuổi ở bộ tính. Còn đo độ trễ hủy và kỳ rút ngắn trên điện thoại. |
| U01–U04 | Đo ở bảng trên. Chạm mép nút, xoay màn hình với tên dài, đóng mở bản nháp, thử phím Enter, Escape và giảm chuyển động. Còn kiểm tra bàn phím ảo, phóng chữ, VoiceOver, TalkBack và cử chỉ trên máy thật. |
| T01–T03 | [Luồng truyện](tests/story.mjs), [cây](src/storage/lifetree.ts) và [thử tải](tests/stress41.mjs). Lùi tháng, đổi hướng, ghim, đảo cột, gặp hai phiên bản, tua 120 tháng, đủ 5.000 bước, nạp lại và kiểm tra giới hạn tuổi. Cần đánh giá khả năng tìm mốc bằng tay trên cây rất rộng. |
| P01–P03 | [Tâm lý](tests/chapters.test.ts) và ca hồi quy kiểm tra ứng phó, tên trùng, liên hệ từ xa, chăm con, báo bận, biến cố và thất hứa. Sau khi sửa, lời mời xem bản vẽ của cộng sự mới xuất hiện 1 lần thay cho 19 lần khi chọn làm thêm 120 tháng. |
| G01–G03 | Chuyển cảnh, hình ảnh thay đổi theo thời gian, tiếp tục chọn khi mất WebGL rồi phục hồi. Một canvas sau 20 vòng đi phố, trở về và xem nhà. Tại các lần đo 5, 15 và 25 vòng đều có 820 buffer, 13 texture và 16 chương trình WebGL. P95 phần JavaScript mở bảng và đổi cảnh là 23,3 ms trong lượt thử giảm chuyển động. Khi xoay màn hình trong lúc nhập, bản 8ffa791 xóa khung WebGL và chờ đóng bảng mới vẽ lại. Phép thử đo kích thước khung vẽ cuối đã bắt được lỗi đó. Bản sửa vẽ lại ngay từ mốc và thời gian cũ. Còn đo tiếp xúc tay, chân theo từng khung, độ trễ tới khung hiển thị, pin, nhiệt và FPS trên máy thật. |
| S01–S04 | Kiểm tra bản cũ, tệp sai mốc, nhập có xem trước, chặn ghi, hai thẻ xung đột, lưu việc theo nhánh, nạp lại và mất mạng giữa phiên. Khi ngoại tuyến ứng dụng báo cần kết nối để mở công cụ khác. Mở mới cần mạng. Còn thử chuyển giữa hai thiết bị thật. |

[Thử tải](tests/stress41.mjs) chạy 30 quỹ đạo × 120 tháng. Với Minh, số tiêu đề riêng theo thứ tự cân bằng, làm thêm, học, làm dự án, giữ nhịp là 36, 31, 32, 33, 32. Tần suất lớn nhất tương ứng 12, 16, 11, 10, 12. Chuỗi trùng liên tiếp dài nhất theo lựa chọn có sẵn, người mời, hành động, nơi, lời kể, thành tựu và biến động tiền là 2 tháng, hạt 492, tuổi 65, vai trò nghỉ, chiến lược làm thêm.

## Chạy lại

Dùng Node 26 và Chrome. Chạy `npm ci`, `npm run build` rồi `powershell -ExecutionPolicy Bypass -File .\scripts\clean.ps1`. Chạy máy chủ theo mục 12 trong tài liệu thiết kế, sau đó `node tests/pages.mjs http://127.0.0.1:4389/life-sandbox/`, `node tests/mobile41.mjs` và `node tests/stress41.mjs`. Hai lệnh cuối cũng nhận URL bản công khai.

Mục tiêu 9/10 chờ thử với 10 người mới, phản hồi sau 30 phút và ngày thứ 7. Chưa xác nhận tác động ngoài đời, ngân sách hiệu năng trên Android và iPhone, hay điểm giao diện 36/40. Điểm tâm lý là quy tắc trò chơi. Kịch bản và động tác vẫn dùng một tập hữu hạn, gồm các cử chỉ chung cho nhiều công việc.

---

# Life Sandbox 4.0 · Gặp lại chính mình

[Bản chạy Windows](<Life Sandbox 4.0/Life Sandbox.exe>) · [Hướng dẫn](README.md) · [Nhật ký kiểm thử sạch](evidence/check-4.txt)

| Mục | Kiểm chứng tự động bằng dữ liệu giả lập | Bằng chứng |
| --- | --- | --- |
| Tâm lý | Cùng biến cố mất thu nhập, khác cách ứng phó dẫn tới khác tự tin, nỗi lo và thời lượng luyện. Hàn gắn giảm xung đột. | src/engine/innerLife.ts, tests/chapters.test.ts |
| Mọi người | Theo dõi 120 tháng đi xa, trở về và theo đuổi dự định. Thử gia đình, nghỉ hưu, mâu thuẫn, chia tay và nhớ sự kiện cũ trên nhánh khác. | [Gia đình](evidence/family.png) · [Quan hệ](evidence/story-people.png) |
| Thế giới 3D | Kiểm tra đường đi 500 điểm, hai khung hình liên tiếp, căn nhà, phố và lịch trong ngày. | [Dạo phố](evidence/town.png) · [Màn hình nhỏ](evidence/town-phone.png) · [Buổi sáng](evidence/morning4.png) · [Đêm](evidence/night4.png) |
| Cây cuộc đời | Ghim, xem ảnh của mốc, gặp hai phiên bản của chính mình, tua 10 năm và quay về một tháng cụ thể. | [Hai phiên bản](evidence/twins.png) · [Cây](evidence/tree.png) |
| Bất định | 200 cặp dùng chung chuỗi ngẫu nhiên, đảo hai hướng đảo kết quả, hai lựa chọn giống nhau cho kết quả trùng. | [Kết quả mẫu](evidence/trials.png) · src/engine/prospects.ts |
| Lời kể và việc thật | Kiểm tra tách tuổi, tiền, ưu tiên, nỗi lo, người yêu, nhánh học và làm game. Lưu và tải lại việc tuần, ghi chú, nhập tệp kiểu 3.0. | tests/story.mjs · tests/chapters.test.ts |

### Kiểm tra lặp và lỗi có thể đổi hướng lựa chọn

Cùng nhân vật mẫu, hạt giống 1789 và năm chiến lược chạy 120 tháng mỗi chiến lược. Bản thử đầu có 12–26 tiêu đề sự kiện khác nhau và một tiêu đề lặp tới 41 lần. Sau khi sửa thứ tự chọn sự kiện, thu được lần lượt 35, 30, 31, 31, 32 tiêu đề, mức lặp cao nhất là 16. Đây là số lượng tiêu đề, chưa đo cảm giác hấp dẫn. Đã sửa tình trạng chế độ tự cân bằng bỏ qua tìm việc sau mất việc. Có phép thử cho từng ca trong tests/chapters.test.ts.

Cài sạch ngoại tuyến đạt 50/50 bài Node, 5 bộ trình duyệt và 23 tệp dist khớp từng byte. Đã chạy lại tests/story.mjs trên EXE 4.0. Thử nghiệm tạo nhân vật dưới hai phút, chơi 30 phút, gắn bó với nhân vật, ứng dụng vào cuộc sống và điểm 9/10 đang chờ người dùng thật. Năm vai xã hội có sẵn, tình huống theo quy tắc, số liệu tâm lý và xác suất do người thiết kế đặt. Các ảnh trong thư mục evidence thể hiện bản dựng mới nhất.

# Life Sandbox 3.0 · Cây cuộc đời

[Bản Windows](<Life Sandbox 3.0/Life Sandbox.exe>) · [Chơi thử](README.md) · [Cảnh đầu](evidence/story.png) · [Điện thoại](evidence/story-phone.png) · [Nhánh dài](evidence/tree-years.png)

| Yêu cầu | Mã và kiểm thử | Kết quả tự đo trên dữ liệu giả lập |
| --- | --- | --- |
| Cây và ký ức | src/storage/lifetree.ts, src/ui/branches.ts, tests/story.test.ts | Chọn từ một gốc, tua lùi, chọn khác, trở lại nhánh có sẵn, phát lại chính xác sau tải lại. Đã kiểm 5 cách tua 120 tháng. |
| Cảm xúc | src/engine/mind.ts, src/engine/lifetime.ts | Luyện tập ít hơn khi mệt. Số dư âm ở tháng 24 từng che khuất cơ hội tốt nghiệp. Đã sửa thứ tự sự kiện và thêm kiểm thử cho đúng ca này. [Chi tiết](evidence/story-mind.png) |
| Quan hệ | src/engine/relationships.ts, src/engine/encounters.ts | Nhánh cùng làm với Linh đạt 70 gắn bó và 24 áp lực. Nhận thêm việc đạt 55 và 34. Đã kiểm lỡ hẹn 2 lần, làm lành, cuộc gọi, hẹn hò, chia tay, lời đáp đúng người và giới thiệu việc. [Hai nhánh](evidence/story-compare.png) |
| Tự tạo cuộc đời | src/domain/biography.ts, src/ui/biographyForm.ts | Kiểm từ khóa tên, tuổi, tiền và phân loại hướng đi. Người chơi duyệt và sửa trước khi bắt đầu. [Mẫu nhập](evidence/story-form.png) |
| 3D và thao tác | src/scene/lifePose.ts, src/scene/pierCafe.ts, src/scene/character.ts, tests/story.mjs | Đã kiểm thay đổi giữa hai khung ảnh, sự kiện trên hai nhánh, 320×650, 390×844, 768×1024, 1024×660 và 1366×768. [Cuộc gọi](evidence/story-call.png) · [Đi dạo](evidence/story-walk.png) |
| Lưu và phục hồi | tests/story.mjs, tests/story.test.ts | Đã thử tải lại, nhập lại tệp xuất, tiếp tục ngoại tuyến, giới hạn ghi, bản hỏng và thẻ cũ. |

Cài sạch ngoại tuyến qua scripts/clean.ps1 đạt 40/40 bài Node, cả 5 bộ trình duyệt và khớp 20 tệp dist. Chạy lại tests/story.mjs trên bản EXE đạt. Hồ sơ thử tách riêng. Các lần đo trước dưới đây được giữ theo phiên bản.

Giới hạn hiện tại gồm 5 vai quan hệ, tình huống viết sẵn có thể lặp, phân tích tiếng Việt theo từ khóa và mô hình tâm lý giả định. Mốc tuổi tính từ tháng khởi đầu. Ảnh 3D minh họa một hoạt động của tháng. Kiểm định thực địa về tính dễ dùng, tác động đến quyết định và mục tiêu 9/10 đang chờ người dùng thật.

# Life Sandbox 2.0 · Nếu mình chọn khác đi?

[Bản Windows](<Life Sandbox 2.0/Life Sandbox.exe>) · [Cách thử](README.md) · [Hai lựa chọn](evidence/futures.png) · [Điện thoại](evidence/futures-phone.png) · [Cùng một giờ](evidence/futures-walk.png) · [Thiếu tiền](evidence/futures-risk.png)

| Việc cần kiểm | Mã và phép thử | Kết quả tại máy |
| --- | --- | --- |
| So sánh 12 tháng và tua lại | src/engine/futures.ts, tests/futures.test.ts | Với mẫu bắt đầu 01/03/2027, ba tháng có 66 ngày làm việc, A còn 33 triệu, B còn 11 triệu. B có thêm 264 giờ dành cho mục tiêu. |
| Phát sinh, chuyển hướng, hụt tiền trước lương | tests/futures.test.ts | A và B trùng trước mốc tách. Đã thử đầu kỳ ngày 31, năm nhuận, số dư âm giữa kỳ rồi dương cuối kỳ, mất lương, đổi thứ tự A/B. |
| So sánh hai cảnh đồng bộ | src/ui/futures.ts, src/ui/lifePlayback.ts, src/scene/world.ts | Đã kiểm chuyển động, tua và dừng, hai hoạt động khác nhau, giờ ngủ, vị trí nhãn 12h và tràn ngang ở 8 kích thước. |
| Tự tạo và thử một tuần | tests/futures.mjs, src/storage/lives.ts | Đạt 6 nhóm Chrome trên EXE cuối. Có kiểm lịch ICS, đối chiếu giờ thực, mở lại, chế độ chỉ so thời gian, thẻ cũ và thao tác ngoại tuyến. |
| Hồi quy | scripts/clean.ps1 | Cài sạch từ cache. 30/30 bài Node, 26 nhóm Chrome gồm 6 nhóm mới và 20 nhóm lịch cũ. 18 tệp khớp từng byte. |

Dữ liệu kiểm thử giả lập. Chờ kiểm chứng thực địa về mức dễ dùng và tác động đến quyết định. Giới hạn mô hình và quy tắc lưu nằm trong README.

## Lịch sử 1.3.0 · Lịch đơn giản

[Bản Windows](<Life Sandbox 1.3/Life Sandbox.exe>) · [Cách dùng](README.md) · [Màn hình đầu](evidence/simple.png) · [Điện thoại](evidence/simple-mobile.png) · [Buổi tiếp theo](evidence/simple-plan.png)

- Mặc định chỉ hỏi việc, số giờ, hạn và giờ rảnh. Mô phỏng nhiều phương án mở ở Nâng cao. Hai chế độ lưu riêng. Mã tại src/engine/simple.ts và src/ui/simple*. 
- 25 bài Node đạt. tests/simple.test.ts đối chiếu 12 giờ trong ba buổi, hụt bốn giờ, sát mốc, hai việc trùng, buổi lẻ và quá hạn.
- EXE 1.3 chạy thử 20 nhóm Chrome với dữ liệu giả lập. tests/simple.mjs kiểm năm kích thước, lưu, sửa, bỏ buổi, hoàn tác, trùng giờ, tải ICS, tranh ghi từ hai thẻ và quay về từ Nâng cao. tests/journey.mjs và tests/living.mjs kiểm 17 nhóm hồi quy nâng cao.
- Một khung giờ lặp cho mỗi việc, ưu tiên buổi sớm. Chỉ kiểm trùng với việc trong lịch đơn giản. Cần người dùng thật đánh giá độ dễ dùng.

## Lịch sử 1.2.0 · Biển và nhịp sống

[Mở ứng dụng](<Life Sandbox 1.2/Life Sandbox.exe>) · [Cách dùng và chuyển dữ liệu](README.md) · [Mã nguồn](src)

## Kiểm định bản 1.2

- **Hình ảnh.** [Đảo lúc hoàng hôn](evidence/sunset.png), [cầu gỗ](evidence/commute.png), [quán cà phê](evidence/cafe.png), [giờ đọc sách](evidence/rest.png), [nghỉ đêm](evidence/sleep.png), [trang phục và mưa](evidence/costume.png). Chuyển động dùng thời gian mô phỏng. Tùy chọn áo và thời tiết lưu cục bộ theo trình duyệt.
- **Chuyển động.** [Nhịp đi lại và sinh hoạt](src/scene/routine.ts) và [khớp tay, chân](src/scene/character.ts). Kiểm nhịp chân ở 1×, hướng về nhà, đi lại bằng 0, thời gian trả tiền và mốc chuyển hoạt động. Đường đi là đoạn cầu lặp lại. Nhân vật chuyển cảnh khi đổi địa điểm. Đọc sách và ngủ minh họa thời gian trống.
- **Trải nghiệm.** [Xem nhanh](evidence/reel.png) và [màn hình nhỏ](evidence/reel-mobile.png) đi qua các mốc chính mỗi ngày, có thể dừng, tua và đổi phương án. [Vườn tiến độ](evidence/garden.png) dùng giờ của mục tiêu chính tính đến thời điểm đang xem. Cuối kỳ còn thiếu giờ thì biểu đồ ẩn nhãn hoàn thành. Đã sửa giá ca bằng 0 trong mẫu tạo hồ sơ. [Các kiểm tra hồi quy](tests/living.mjs) xác nhận mẫu mới cho 20 ca, 3 triệu đồng.
- **Kiểm tra kỹ thuật.** [Cài sạch ngoại tuyến](evidence/clean.txt) qua 23 nhóm Node, 14 luồng cũ và 3 nhóm trình duyệt mới. 11 tệp đầu ra khớp từng byte. [Kiểm bố cục 8 kích thước](evidence/layout.txt). [Kiểm EXE](evidence/windows.txt).
- **Hiệu năng.** [Phép đo trên máy hiện tại](evidence/bench.json) thực hiện khi máy đang chạy thử nghiệm khác. Sau 100 lần chuyển lịch, cảnh gốc giữ 184 hình học, 6 texture và 342 lệnh vẽ. Thời gian p95 cập nhật DOM khi đổi ca là 17,1 ms. Chưa đo độ trễ hiển thị vật lý.
- **Phạm vi.** Thử trên hồ sơ giả lập, kiểm tra màn hình nhỏ bằng Chrome. Lịch và biến cố theo dữ liệu nhập. Thời tiết chỉ minh họa. 1.2 dùng cổng 4180 để giữ các bản đang chạy và hỗ trợ nhập JSON. Điểm hài lòng và tần suất quay lại sau 7 ngày chờ thử nghiệm thực địa.

## Lịch sử bản 1.1

Các số đo sau đây thuộc các lần nghiệm thu trước. Ảnh và nhật ký trong thư mục evidence của gói này thuộc bản 1.2. Có thể xem bằng chứng cũ trong từng gói Windows tương ứng.
## Kiểm tra bản 1.1

| Thao tác | Kết quả từ dữ liệu mẫu và bằng chứng |
|---|---|
| Chọn kế hoạch, xem ngay số giờ và thu nhập | [Hai ca](evidence/A.png), [ba ca](evidence/B.png), [đánh đổi](evidence/comparison.png). Gợi ý đạt 3 triệu đồng, tăng 600 nghìn đồng so với hai ca và giảm 12 giờ dự phòng. |
| Điều khiển nhân vật qua lịch | [Bàn học](evidence/desk.png), [đi làm](evidence/road.png), [phục vụ tại quán](evidence/work.png), [hai cảnh](evidence/pair.png). Đã sửa lỗi báo toàn bộ ca là giờ đi đường. Kiểm cả mốc 18:15, 20:45 và ca có thời gian đi lại bằng 0 trong [kiểm thử](tests/integrity.test.ts). |
| Đổi giờ rảnh, thêm ca hoặc khóa ca | [Bảng tuần](evidence/weekView.png), [chọn giờ](evidence/editor.png), [màn hình nhỏ](evidence/mobile-editor.png). Đã tách nút xác nhận ra khỏi vùng cuộn để nút không che trường nhập. Mở công cụ khi xem toàn cảnh sẽ hiện lại chế độ có bảng kế hoạch. |
| Thử mất buổi, tìm lại lịch và đối chiếu kết quả | [Mất 4 giờ](evidence/shock.png), [sửa còn 18 ca](evidence/repair.png), [xung đột](evidence/conflict.png), [nhật ký](evidence/review.png), [5 buổi ICS](evidence/vi-du-C-tuan-1.ics). Nhật ký cho phép tải lịch đã chốt ngay phía trên phần nhập thực tế. |
| Dựng sạch và chạy qua tệp Windows | [21 nhóm Node và 14 luồng Chrome](evidence/clean.txt), 11 tệp đầu ra khớp từng byte. [14 luồng trên EXE](evidence/windows.txt) bao gồm hủy tính, hai tab, lỗi lưu, hồi phục và mất WebGL. |
| Bố cục | [8 kích thước](evidence/layout.txt) trên Chrome. Bốn vùng chính của lịch mẫu vừa khung ở mỗi kích thước. [Máy tính](evidence/view-1366.png) · [điện thoại](evidence/view-390.png) · [nằm ngang](evidence/view-844.png). |
| Hiệu năng | [Phép đo qua EXE](evidence/bench.json) với Chrome 159.0.8154.108 và RTX 2060. Đổi ca đến cập nhật DOM p95 14,7 ms, tải lại đến lệnh vẽ đầu tiên p95 691,23 ms, mỗi phép 30 mẫu. Sau 100 lần chuyển nhánh, cảnh A ghi nhận 184 geometry, 50 texture và 288 lệnh vẽ như trước khi thử. |

Mã phiên bản ứng dụng là 1.1.0. Bản 1.1 dùng cổng 4179 để chạy song song với 1.0 dùng cổng 4178. Mỗi địa chỉ có vùng lưu riêng. Mô hình vẫn ở phiên bản 1.0.0 và định dạng dữ liệu v1 hỗ trợ chuyển lịch bằng tệp JSON. Các kết quả trên là kiểm tra tự động và quan sát ảnh với dữ liệu giả lập. Khả năng sử dụng của người thật và tác động sau 7 ngày vẫn chờ thực địa.

## Lịch sử nghiệm thu bản 1.0.0

Các số đo và trạng thái dưới đây ghi nhận lần nghiệm thu 1.0.0. Ảnh và nhật ký trong thư mục evidence hiện tại được chụp lại ở phiên bản 1.1.0. Gói Windows 1.0.0 ở thư mục dự án lưu bản cũ và các bằng chứng tương ứng.

Bản cục bộ đã chạy trên Windows 11. Bảng dưới ghi phạm vi triển khai và kiểm thử đã theo dõi của Life Sandbox. Tệp MASTER.md gốc đã thay đổi trong quá trình thực hiện nên việc đối chiếu lại từng dòng còn hạn chế. Tất cả dữ liệu dùng để thử đều là ví dụ giả lập.

## Trạng thái các chặng

| Mốc | Trạng thái | Phạm vi và bằng chứng |
|---|---|---|
| G0 | Đạt trong môi trường này | Node 26.13.0, npm 11.20, Windows 11 build 26300, Chrome 159.0.8154.108. Đường cơ sở toán học ở [math.test.ts](tests/math.test.ts). Đã truy cập 4 README ghim, 2 demo HTML và 4 trang công khai, danh mục trong RESEARCH. Thiếu Rust/Tauri, đã dùng trình khởi chạy .NET Framework có sẵn. |
| G1 | Đạt bài 8 tuần | [Trạng thái](src/domain/state.ts), [lịch](src/engine/schedule.ts), [kiểm độc lập](src/engine/verifier.ts), [nhánh](src/engine/branches.ts). Mô phỏng xác định bằng phút, VND, múi giờ và khoảng [đầu, cuối). Bảng tiền tại hạn gồm cả khoản trả đúng hạn. |
| G2 | Đạt các đường đi đã thử | [Three.js](src/scene/world.ts), [nhân vật](src/scene/character.ts), [động học](src/scene/kinematics.ts). Tự chạy, tua, bám, bàn, hai cảnh đồng hồ chung, lịch tường, nhà, phố và quán. [Phòng](evidence/A.png) · [đi đường](evidence/road.png) · [làm ca](evidence/work.png) · [hai cảnh](evidence/pair.png). Chuyển cảnh trực tiếp, quãng đường thu nhỏ. Chưa kiểm hết tiếp xúc tay, chân, ghế và va chạm ở mọi góc. |
| G3 | Đạt trong miền khai báo | [Bộ giải](src/engine/solver.ts), [mốc sửa](src/engine/deadlines.ts), [giải thích](src/ui/compare.ts). Kiểm xếp lại sau biến cố, tối ưu thu, ưu tiên xong sớm, đổi điều kiện, nới từng ngưỡng. [Lời giải](evidence/repair.png) · [xung đột](evidence/conflict.png). |
| G4 | Đạt mô hình đã đo | [Bất định](src/engine/monteCarlo.ts), [worker](src/workers/simulation.worker.ts), [phát lại](scripts/replay.mjs). Duyệt 5 tình huống, 500–20.000 lượt ghép cặp. Biến cố một lần và lương năm có biên giả định. [Lượt xấu](evidence/annual.png). Chưa hiệu chỉnh phân bố theo dữ liệu thật. |
| G5 | Đạt bốn bài mẫu, giới hạn mô hình | Đồ án, [kỹ năng](evidence/skill.png), [học tiếp](evidence/school.png), [chuyển nhà](evidence/house.png). [Dòng tiền](src/engine/cashflow.ts) và kiểm tra ngược đến từng đồng. Mô hình danh nghĩa, một giai đoạn học và một khoảng chờ. |
| G6 | Đạt vòng phản hồi giả lập | [Chốt và phản hồi](src/engine/feedback.ts) · [thẻ](evidence/review.png) · [ICS](evidence/vi-du-C-tuan-1.ics). Tín hiệu CSV/JSON v1 cần xác nhận. Tích hợp dữ liệu Cam thật và theo dõi nhiều tuần chờ thực địa. |
| G7 | Đạt trên máy đã thử | [IndexedDB](src/storage/local.ts), [trình duyệt](tests/journey.mjs), [đo](tests/bench.mjs). Hai cửa sổ, ghi bị hủy, dữ liệu hỏng, WebGL, offline và thử tải. Chưa đo laptop khác, GPU memory, đổi màn hình thật hoặc mất điện vật lý. |
| G8 | Có bộ thử, chờ thực địa | [Ma trận 8 chuẩn và lịch+bảng tính](RESEARCH.md), [phiếu](research.csv), [tổng hợp](scripts/score.mjs). R1–R4 chưa tuyển người. Chưa đo đối thủ thao tác cùng điều kiện hoặc tác động sau 7 ngày. |
| G9 | Đạt bản Windows dùng tại máy | [mã khởi chạy](scripts/Launcher.cs), [đóng gói](scripts/package.ps1). 20 nhóm Node, 13 luồng Chrome qua máy chủ Node và EXE. Cài sạch ngoại tuyến từ cache cho 12 tệp dist khớp từng byte. EXE nhúng tài nguyên và mở trình duyệt ngoài, chưa ký số. |

## Lượt sản phẩm và phản biện toán học

**Lịch xuất được.** Nhánh C giữ bài, tiền và dự phòng. Có thể chốt tuần đầu với hai ca và ba buổi làm bài. Đối chiếu tự động đã đọc lại UTC, tiêu đề, UID và năm buổi ICS, kiểm lần xuất lặp. Lịch thực địa và việc nhập vào ứng dụng lịch bên ngoài chờ người dùng xác nhận.

**Tự giải.** Mỗi tuần có ba tối 3 giờ, sáng thứ Bảy 4 giờ và sáng Chủ nhật 3 giờ. Tổng 128 giờ. Mỗi ca dùng 3 giờ đã gồm đi lại, trả 150.000 ₫. Để nhận 2,4 triệu cần 16 ca. Giữ 60 + 8 giờ cho phép tối đa ⌊(128 − 68)/3⌋ = 20 ca. Đã vét 65.536 dãy số ca theo tuần, 8.773 dãy hợp lệ. Khi khóa hai tuần đầu có 4 ca, 600.000 ₫, 20 giờ bài, mất thêm 4 giờ, còn 672 dãy hợp lệ trong 4.096 dãy. Phép đếm xét số ca theo tuần. Bộ kiểm theo phút chi tiết dùng lịch từng buổi và đối chứng tập con độc lập.

| Lịch | Ca | Thu (₫) | Sức chứa | Bài thực xếp | Dự phòng | Kết quả |
|---|---:|---:|---:|---:|---:|---|
| A | 16 | 2.400.000 | 80 giờ | 60 giờ | 20 giờ | Đạt, nhiều giờ trống hơn C |
| B | 24 | 3.600.000 | 56 giờ | 56 giờ | 0 | Thiếu 4 giờ bài |
| C | 20 | 3.000.000 | 68 giờ | 60 giờ | 8 giờ | Xong CN 18/04 10:00 |
| C mất 20/03, giữ ca | 20 | 3.000.000 | 64 giờ | 60 giờ | 4 giờ | Thiếu 4 giờ dự phòng |
| Bớt 1 ca | 19 | 2.850.000 | 67 giờ | 60 giờ | 7 giờ | Thiếu 1 giờ dự phòng |
| Bớt 2 ca | 18 | 2.700.000 | 70 giờ | 60 giờ | 10 giờ | Xong T7 17/04 12:00 |

C có 2,2,2,2,3,3,3,3 ca. Lịch sửa bỏ hai tối thứ Sáu 02/04 và 09/04. Nếu chờ đến đầu buổi cuối còn cứu được thì phải chọn ca khác. Lịch B có thể đổi muộn nhất ở đầu buổi 16/04 18:00, C sau sốc ở 21/04 18:00 theo quy tắc khóa buổi đã bắt đầu. Cả hai đã đối chứng bằng quét mọi đầu buổi. Yêu cầu 3 triệu sau sốc cần ≥20 ca nhưng chỉ giữ được ≤18 ca. Giảm thu 300.000 ₫ hoặc giảm dự phòng 4 giờ cho lịch khả thi. Muốn giữ cả hai cần chỉ rõ thêm ít nhất 4 giờ hữu dụng.

**Các kiểm tra đảo điều kiện.** Công 120.000 ₫ sau mất buổi chỉ đạt 2.160.000 ₫, thiếu 240.000 ₫. Đề khác 57 giờ, công 120.000 ₫, mất 3 giờ Chủ nhật tuần 4 cho phép giảm 21 xuống 20 ca và vẫn đủ 2,4 triệu. Tiền vào sau ngày cần trả có thể làm số dư âm dù cuối kỳ dương. Chuyển nhà tốn 6 triệu và tiết kiệm 500 nghìn/tháng hòa tháng 12, dương tháng 13. Học tiếp tốn 6 triệu và mất 6 tháng lương 4 triệu. Chênh −30 triệu cuối tháng 6, hòa tháng 21 nếu đi làm sau đó được 6 triệu/tháng. Mức 4 triệu không hòa trong 36 tháng. Cần 5 triệu/tháng để hòa ở cuối tháng 36.

**Bất định.** C giữ ca đủ bài 5/5, giữ cả dự phòng 4/5. Cho phép xếp lại ca khi biết tin đạt cả ba 5/5. Duyệt kịch bản chỉ phản ánh trọng số đã chọn. Phép thử ngẫu nhiên riêng với p=0,8 và 10.000 lượt dùng seed 17/73/2027 cho 8.073/7.999/8.016, trong biên chốt trước ±160. Wilson 95% cho tỷ lệ mô phỏng và khoảng xấp xỉ trên chênh ghép cặp chỉ mô tả sai số lấy mẫu. Một biến cố chung có thể đồng thời mất buổi, tốn tiền và chậm lương. Mô hình 15 năm lấy hệ số lương độc lập theo năm, chung cho các nhánh, phân bố đều theo hai biên. Tiền danh nghĩa, chưa tính thuế, lạm phát và các giai đoạn nghề nghiệp bổ sung.

**Phản hồi.** 10 giờ dự kiến, 7 giờ tự báo → lệch −3 giờ, còn 53 giờ. Đính chính 9 giờ → còn 51 giờ. Thử 12 tuần tổng hợp, 2 tuần thiếu, 6 điểm đánh giá sau 4 quan sát đầu. MAE lịch gốc 4,17 giờ, quan sát gần nhất 4,33 giờ, trung vị bốn lần 3,17 giờ. Quy tắc trung vị chỉ gợi ý nhánh để thử. Chưa có dữ liệu về hiệu quả thực địa.

## Lượt kỹ thuật và trải nghiệm

[Kiểm định toán](tests/math.test.ts) · [Kiểm định toàn vẹn](tests/integrity.test.ts) · [Đi qua giao diện](tests/journey.mjs) · [Kết quả trình duyệt](evidence/journey.json)

| Ca | Phép thử và kết quả quan sát |
|---|---|
| T01 | Đạt A/B/C, vét cạn, 19/18 ca và vô nghiệm 20/18. Hồi quy thứ tự tối T2 và T4 giữ đúng ICS. |
| T02 | Đạt hai khe rời 30 phút, khe vừa hạn, ca liền nhau và nghỉ. Đã sửa mất đuôi khe sau ca và tách khối học khi bỏ ca tùy chọn. |
| T03 | Đạt hai mục tiêu dùng cùng quỹ. 4 giờ + 4 giờ trên khe 6 giờ thiếu 2 giờ. |
| T04 | Đạt nửa mở, cắt qua nửa đêm, gộp trùng, ngày 23/25 giờ ở New York và đổi lại múi giờ Việt Nam. |
| T05 | Đạt đổi giá 120 nghìn và bài chuyển giao 57 giờ. |
| T06 | Đạt sổ theo thời gian, đáy âm, số ca tối thiểu khi giữ mọi mốc. So thu trước, đúng và sau lần chi một phút. Đã tách số ca khỏi số tiền khi trả trễ. |
| T07 | Đạt hòa vốn chuyển nhà, cọc và hoàn, ngưỡng thuê chính xác đến 1 ₫. |
| T08 | Đạt hòa vốn học tiếp, lương không đủ, ba biên và vốn đầu kỳ. |
| T09 | Đạt bảng 5 tình huống, giữ ca và cho sửa. Lượt 15 năm trùng từng cuối năm của sổ khi biên bằng 0. Phát lại gói JSON xuất thật. |
| T10 | Đạt p=0, p=1, ba seed, ghép cặp đảo thứ tự và hai lịch giống nhau. |
| T11 | Đạt tua lùi, nhánh trước lúc biết, đối chiếu hai cảnh, IK, pha chân và cùng mốc ở 1×/10×/100×. Đã sửa lớp nhãn chắn nút camera và thêm chú thích khi tua về trước tin. |
| T12 | Đạt hủy khi đổi nhánh, tạm ngưng rồi chạy lại cùng seed, offline, tranh ghi, hủy giao dịch, bản mới hỏng, khôi phục và nạp lại. |
| T13 | Đạt hai nguồn nhật ký, gộp khoảng chồng, nhập lại, bỏ phiên dừng/ngủ, thu hồi dữ liệu và giữ phần tự ghi. Chờ tệp Cam thật có đồng ý. |
| T14 | Đạt phiên bản, đơn vị, vòng, trùng định danh, liên kết bản chốt, số không hữu hạn. Bản mới lỗi dùng mốc dự phòng hợp lệ. |
| T15 | Đạt tải ICS qua Chrome, xuất hai lần giống nhau, UTF-8, giới hạn dòng, UID và thời điểm. Chờ thử nhập trên trình lịch đích. |
| T16 | Đạt 1.000 ca nhỏ seed 511, vét tập con 5 ca, kiểm tiền, hoàn thành sớm, khóa, đi đường, hai hạn, tăng dự phòng và thêm giờ. Sửa đồng hạng sai ưu tiên thời điểm xong. |
| T17 | Đạt thông báo muộn, giữ lịch sử, quét mọi đầu buổi cho hai mốc cứu và đặt khóa thật khi tìm tại mốc. |
| T18 | Đạt đính chính bất biến, cập nhật sổ, 0/7/7,5/9/12 giờ, trống, tải lại và nhánh tuần sau. Khi tuần đầu bằng 0, 58 giờ trống còn lại thiếu 2 giờ bài. |

Mỗi lần chốt lưu ảnh lịch và điều kiện, các chỉnh sửa thủ công có thời điểm. Tính lại lấy giờ thực đã xác nhận, đến mức mục tiêu, và khoản thực nhận của tuần nếu nhập. Chênh lệch ghi khi kết thúc tuần. Các mốc trong tuần vẫn dựa vào lịch đã định. Khi sửa số cũ, tạo lại nhánh từ bản chốt tương ứng để dùng số mới.

Kiểm tra trực quan đã xem [1366 × 768](evidence/A.png), [390 × 844](evidence/mobile.png), [dưới ngưỡng](evidence/B.png), [sau biến cố](evidence/shock.png), [tìm lịch](evidence/repair.png), [năm tình huống](evidence/five.png) và [nhật ký](evidence/review.png). Đã chỉnh khung phòng tránh cắt tường, nền đồng hồ, nhãn kết quả và thông báo che cảnh. Dùng kích thước trình duyệt giả lập, chưa đo thiết bị di động thật.

### Số đo

Windows 11, i5-12400F, RAM 32 GiB, RTX 2060 qua ANGLE D3D11, Balanced. Lõi tính bằng Node, giao diện qua Chrome headless và EXE. Các hàng sau có 30 mẫu, đơn vị ms. [Trước khi lưu đệm giờ địa phương](evidence/before-cache.json) · [Sau tối ưu](evidence/bench.json)

| Phép đo | p50 | p95 | Cao nhất |
|---|---:|---:|---:|
| Tìm lịch 8 tuần | 2,543 | 4,046 | 4,096 |
| Tìm lại sau sốc | 1,309 | 2,541 | 2,626 |
| 10.000 cặp, 15 năm, lương ±10% | 113,055 | 196,647 | 219,556 |
| Đổi ca đến khi DOM hiện số mới | 12,4 | 16,8 | 17,1 |
| Gọi hủy đến khi đóng bảng | 0,1 | 0,3 | 0,4 |
| Tải lại đến khung 3D đầu tiên | 446,178 | 692,435 | 697,197 |

Mở đầu phiên 1.824 ms, một mẫu. Trước tối ưu, p95 đổi ca là 58,8 ms, tìm lịch 14,832 ms ở cùng bài thử. Tải máy giữa hai lần có thể khác nhau. 12 tổ hợp 1366 × 768 và 1920 × 1080, DPR 1/1,25/1,5, thường/tiết kiệm. Khoảng requestAnimationFrame p95 5,5–5,6 ms, 30 mẫu mỗi tổ hợp. Thời gian DOM và rAF chưa bao gồm xác nhận hiển thị vật lý. Sau 100 lần chuyển nhánh vẫn 76 geometry, 29 texture, 247 lệnh vẽ ở cảnh A. Heap JS sau GC 9.178.400 → 9.572.992 byte. Vite báo gói JS chính lớn hơn 500 kB. Máy chủ chỉ phục vụ tài nguyên cục bộ. Web kiểm thử chặn mọi yêu cầu ngoài địa chỉ loopback. Ba lượt truy vấn công cụ web lỗi ở phiên đầu, đã xác minh 10 URL qua HTTPS. Tổng số yêu cầu mạng của cài npm ban đầu chưa đo.

## Giới hạn và mốc tiếp tục

- Miền giải có 1–26 tuần, hai công việc, ca cố định ở đầu khoảng cùng đơn giá và thời lượng, tối đa 500 ca và 1.200 khe. Xếp việc hạn phụ trước, sau đó công việc chính, giữ phần trống đủ khối. Hạn chính là cuối kỳ. Xét mốc sửa ở đầu buổi. Chi phí biến cố vào sổ riêng. Đơn giá tối thiểu xét thu từ ca.
- “Đã chứng minh tối ưu” áp dụng cho thu tối đa trong miền này, rồi thời điểm hoàn thành sớm. Các lịch khác chọn theo dự phòng và điểm trọng số chuẩn hóa theo cực đại đạt được. Bộ giải giới hạn mặc định 250.000 trạng thái cộng dồn và 20.000 trạng thái mỗi bước. Nếu phải thu hẹp, chỉ báo lịch tìm được hoặc chưa kết luận. Nút tính tiếp khởi chạy lại với ngân sách bước gấp đôi.
- Ghi v1 trên trình duyệt, một mốc dự phòng và 30 bước hoàn tác trong bộ nhớ. Dữ liệu xuất rõ nội dung. CSV đơn giản, tệp nhập tối đa 5 MB. Trước khi đổi bản hãy sao lưu JSON. Để quay lui, đóng máy chủ, mở lại EXE của bản đã lưu, xem trước JSON tương thích rồi xác nhận. Kiểm phục hồi bằng dữ liệu giả và lỗi giao dịch chủ động.
- Bản kiểm chứng tiếp tục từ **G8 · R1**, dùng hướng dẫn đồng ý trong RESEARCH trước khi có bất kỳ người tham gia nào. G6 cần dữ liệu Cam mẫu được phép và R4. G7 cần đo thêm phần cứng độc lập. G9 có gói Windows chạy cục bộ. Muốn đối chiếu nguyên văn cần khôi phục đúng bản đặc tả Life Sandbox ban đầu.
