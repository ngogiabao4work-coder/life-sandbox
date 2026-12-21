# Life Sandbox 4.0 trên web — đánh giá và đặc tả nâng cấp 4.1

**Mục tiêu của lần nâng cấp** là giúp người chơi mở điện thoại, thử hai cách giải quyết một chuyện đang phân vân, hiểu mình được gì và phải đánh đổi gì, rồi chọn một việc có thể làm trong bảy ngày tới.

**Trạng thái** · Bản đang chạy là 4.0.0. Tên 4.1 dùng để lập kế hoạch. Những tính năng và ngưỡng nghiệm thu đề xuất bên dưới đang chờ triển khai hoặc đo thực tế.

[Chơi bản web](https://ngogiabao4work-coder.github.io/life-sandbox/) · [Mã nguồn đã đánh giá](https://github.com/ngogiabao4work-coder/life-sandbox/tree/2dd2078f20b61eea9b9476b7e7e630e38f3ebda6) · [Hướng dẫn 4.0](README.md) · [Nhật ký kiểm định](PROGRESS.md)

## Mục lục

1. [Kết luận và cách chấm](#diem)
2. [Bằng chứng trên điện thoại](#mobile)
3. [Ba tình huống kiểm tra mô hình](#cases)
4. [Trải nghiệm từ lần mở đầu đến việc thật](#journey)
5. [Thiết kế màn hình và thao tác](#screens)
6. [Hiểu đúng lựa chọn và tính bất định](#model)
7. [Cây cuộc đời và hai phiên bản của mình](#tree)
8. [Tâm lý, ký ức và các mối quan hệ](#people)
9. [Thế giới 3D và hiệu năng](#world)
10. [Hành động tuần này, bản lưu và quyền riêng tư](#save)
11. [Các chặng triển khai](#roadmap)
12. [Bộ kiểm thử và lệnh tái hiện](#tests)
13. [Cách kiểm chứng mốc 9/10](#field)

<a id="diem"></a>

## 1. Kết luận và cách chấm

**Bản web đạt 7/10 theo đánh giá sản phẩm. Riêng giao diện điện thoại đạt 6,5/10.** Điểm đầu là nhận định tổng thể. Điểm sau quy đổi từ 26/40 theo mười tiêu chí sử dụng. Một người đánh giá thực hiện hai lượt, quan sát màn hình rồi đối chiếu bằng đo đạc và kiểm thử. Điểm hài lòng của người dùng thực tế đang chờ khảo sát.

Phần đáng giữ nhất là khoảnh khắc Minh nhận lời rủ làm trò chơi của Linh. Người chơi có thể nhận lời, quay về tháng trước rồi thử nhận thêm việc. Cùng một điểm xuất phát, một tháng sau họ thấy tiền, năng lượng và tình bạn đã khác nhau. Đây là cách giới thiệu công dụng của Life Sandbox trong một phút đầu.

Ba việc cần làm trước khi mở rộng thế giới:

1. **Cho người chơi thấy ứng dụng đang hiểu gì.** Hai địa điểm có tên khác nhau vẫn có thể được tính bằng cùng một bộ giả định. Cần phát hiện điều đó trước khi chạy 200 lượt.
2. **Để người mới tự tìm được cách bắt đầu.** Giữ chữ “Tạo cuộc đời” trên điện thoại nhỏ. Mỗi tình huống có một cách chọn hành động rõ ràng.
3. **Đặt so sánh ngay tại chỗ rẽ nhánh.** Sau lựa chọn thứ hai, nêu thẳng đánh đổi quan trọng nhất và cho người chơi kiểm tra nguồn gốc từng con số.

### Điểm tự đánh giá theo thành phần

| Thành phần | Điểm /10 | Lý do và giới hạn |
|---|---:|---|
| Ý tưởng | 9,5 | Thử lại một quyết định và gặp chính mình ở nhánh khác là trải nghiệm dễ nhớ. |
| Giao diện máy tính | 8 | Cảnh và lựa chọn cùng xuất hiện, còn nhiều số liệu khi so sánh. |
| Giao diện điện thoại | 6,5 | Nhãn biến mất, nút nhỏ và các bước quan trọng nằm ngoài vùng nhìn ban đầu. |
| Hình ảnh 3D | 7,5 | Phố ven biển và quán nước có phong cách riêng. Môi trường còn ít dấu vết của cuộc đời đã sống. |
| Chuyển động | 6,5 | Có đi bộ, sinh hoạt và đổi cảnh. Động tác tay, ánh mắt và phản ứng giữa hai người cần rõ hơn. |
| Tâm lý | 6,5 | Đã có trí nhớ trạng thái. Người chơi còn phải tự suy ra nguyên nhân của cảm xúc. |
| Quan hệ | 7 | Có lịch, dự định, ký ức và xung đột. Năm vai có sẵn hạn chế việc kể chuyện cá nhân. |
| Cây cuộc đời | 8 | Quay lại và giữ nhánh cũ tốt. Cách ghim hai mốc khó phát hiện. |
| Mô phỏng hoàn cảnh cá nhân | 5,5 | Bộ đọc từ khóa có thể bỏ sót khác biệt quyết định kết quả. |
| Sức hút dài hạn | 6 | Ước lượng chủ quan. Cần quan sát phiên chơi dài và lần tự quay lại. |
| Ổn định kỹ thuật | 8,5 | Các luồng đã kiểm tra hoạt động. Chưa có số liệu trên nhiều điện thoại thật. |

### Thang chấm giao diện điện thoại

Mỗi tiêu chí từ 0 đến 4. Mức 0 là bị chặn, 1 là thường cần hỗ trợ, 2 là dùng được nhưng có điểm dễ nhầm, 3 là tốt và còn vướng nhỏ, 4 là rõ ràng trong các tình huống đã thử.

| Tiêu chí | Điểm | Quan sát |
|---|---:|---|
| Trạng thái hiện tại | 3 | Dễ thấy thời gian và số dư. Một số thay đổi bị ẩn ở màn hẹp. |
| Phù hợp với đời thực | 2 | Lời mời của Linh tự nhiên. Hồ sơ đã kết hôn lại hiện đang hẹn hò. |
| Tự chủ và hoàn tác | 4 | Có thể lùi một tháng, chọn hướng khác và giữ cả hai. |
| Nhất quán | 3 | “Sống tiếp” lặp lựa chọn, mất phần xem trước. |
| Ngăn sai từ đầu | 2 | Chặn chọn cùng mã hành động, vẫn cho so hai mã có cùng cách tính. |
| Dễ nhận biết | 2 | Dấu cộng thiếu nhãn và biểu tượng camera khó đoán. |
| Hiệu quả thao tác | 3 | Tua nhanh thuận tiện, so hai mốc cần nhiều bước. |
| Tối giản | 2 | Nhiều nhóm điều khiển cùng cạnh tranh với câu chuyện. |
| Phục hồi | 3 | Tải lại giữ tiến độ. Có xuất và nhập bản sao. |
| Hướng dẫn đúng lúc | 2 | Có chỉ dẫn chọn việc nhưng ít gợi ý về ghim mốc. |
| **Tổng** | **26/40** | **6,5/10** |

<a id="mobile"></a>

## 2. Bằng chứng trên điện thoại

Đã thử bản GitHub Pages trong Chrome với hồ sơ trống, nhân vật mẫu và cảm ứng mô phỏng. Kích thước dưới đây tính bằng pixel CSS. Tọa độ dọc tính từ mép trên khung nhìn trước khi cuộn. Các số đo phụ thuộc phông chữ, mức thu phóng và nội dung mẫu.

| Khung nhìn | Kết quả quan sát trên 4.0 | Hệ quả cần xử lý |
|---|---|---|
| 320 × 568 | Lựa chọn đầu bắt đầu ở y = 544 và kết thúc ở y = 627. | Chỉ thấy một phần nút đầu. Ưu tiên câu hỏi và phương án khi màn hình thấp. |
| 360 × 740 | Nút tạo mới chỉ còn dấu cộng. Lựa chọn nghỉ ngơi kéo đến y = 775. Nút kể chuyện riêng bắt đầu ở y = 833. | Người mới dễ chơi tiếp hồ sơ mẫu và bỏ qua đường tạo nhân vật. |
| 375 × 667 | Nút tạo mới mất chữ. Lựa chọn thứ hai kết thúc ở y = 697. | Nhìn thoáng qua có thể tưởng chỉ có một hướng. |
| 390 × 844 | Ba lựa chọn đều hiện. Đếm được 22 nút cả phần phải cuộn, 16 nút có ít nhất một chiều dưới 44 px. | Bốn nút điều khiển cảnh 29 × 29 px nằm sát nhau. Nút “Sống tiếp” cao 34 px. |
| 844 × 390 | Lựa chọn đầu bắt đầu ở y = 492. | Xoay ngang phải cuộn qua cảnh mới chọn được. |
| 1366 × 768 | Dùng chuột hoàn tất luồng thử trên web, chuyển màn, tải lại và rẽ nhánh. | Giữ bố cục cạnh nhau khi đủ chỗ. |

Ở màn 360 × 740, sau khi mở cây có hai nhánh, mép trên nút ghim nằm ở khoảng y = 818 trong nội dung có thể cuộn. Người chơi phải tự khám phá thao tác này. Bài kiểm tra tự động dùng thao tác chạm có thể tự cuộn tới nút, nên một bài chạy đạt vẫn có thể che mất khó khăn đó.

Ảnh tham chiếu từ bộ kiểm thử 4.0 gồm [màn hình đầu](evidence/story-phone.png), [cây trên điện thoại](evidence/tree-phone.png) và [dạo phố](evidence/town-phone.png). Khi đối chiếu bản sau, dùng cùng hồ sơ, kích thước, hướng màn hình và trạng thái cuộn.

<a id="cases"></a>

## 3. Ba tình huống kiểm tra mô hình

Các ca dưới đây dùng hồ sơ giả lập, tháng bắt đầu 12/2026, hạt giống 1789. Các số tiền minh họa cách trò chơi phản ứng với đầu vào. Người dùng cần điền số của mình trước khi sử dụng cho một quyết định riêng.

### Ca A · Hai thành phố bị tính như một

> Mình 28 tuổi, đã kết hôn. Mình đang phân vân giữa ở lại Hà Nội và chuyển vào Đà Nẵng.

Bản 4.0 tách được hai tên, gán cả hai vào “Đi làm”, hiện tình trạng “Đang hẹn hò” và giữ các giá trị mẫu chưa được nêu trong câu. Khi chạy 200 cặp trong 12 tháng, kết quả thu được như sau.

| Chỉ số mô phỏng | Ở lại Hà Nội | Chuyển vào Đà Nẵng |
|---|---:|---:|
| Từng thiếu tiền | 0/200 | 0/200 |
| Từng chịu áp lực cao | 0/200 | 0/200 |
| Từng thấy cô đơn ở mức cao | 0/200 | 0/200 |
| Hài lòng cuối kỳ, trung vị | 60 | 60 |
| Điểm kỹ năng tăng, trung vị | 210 | 210 |
| Số dư cuối kỳ, trung vị | 69 triệu | 69 triệu |
| Số dư cuối kỳ, P10 đến P90 | 61,5–74 triệu | 61,5–74 triệu |

**Sai ở bước diễn giải.** Thành phố hiện là nhãn. Chi phí chuyển nhà, lương theo nơi ở, khoảng cách đến gia đình và việc bạn đời có đi cùng chưa trở thành đầu vào riêng cho hai nhánh. Kết quả trên chỉ cho thấy hai phép tính dùng chung điều kiện.

**Phản hồi mong đợi trước khi chạy**

> Mình nhận ra bạn đang cân nhắc chuyển nơi ở. Hiện hai nơi đang dùng cùng thu nhập, chi phí và lịch gặp người thân. Điều gì sẽ thay đổi khi bạn chuyển đi?

Cho chọn “Tiền và công việc”, “Gia đình và bạn bè”, “Thời gian đi lại” hoặc “Mình chưa biết”. Mỗi lần chỉ mở nhóm đã chọn. Nếu người chơi xác nhận mọi điều kiện bằng nhau, cho chạy đối chứng và giải thích vì sao kết quả bằng nhau. Chưa biết chi phí thì cho thử một khoảng hoặc tìm mức hòa vốn. Không tự tra hay gán giá cho thành phố.

### Ca B · Hai hướng thực sự có đánh đổi

> Mình 20 tuổi, có 15 triệu tiết kiệm. Mình đang phân vân giữa tiếp tục học và làm game.

| Kết quả 4.0 sau 12 tháng, 200 cặp | Tiếp tục học | Làm game |
|---|---:|---:|
| Nhóm được nhận diện | Học tập | Dự án riêng |
| Số dư trung vị | 9.200.000 ₫ | 30.224.000 ₫ |
| Điểm kỹ năng tăng, trung vị | 1.064 | 774 |
| Hài lòng cuối kỳ, trung vị | 84 | 78 |
| Từng thiếu tiền | 0/200 | 0/200 |

Trong ca mẫu, hướng làm game có trung vị số dư cao hơn 21.024.000 ₫. Hướng học có trung vị mức tăng kỹ năng cao hơn 290 điểm. Đây là **hiệu hai trung vị**, cần tách khỏi trung vị chênh lệch từng cặp. Độ lớn đến từ quy tắc thu nhập, luyện tập và hành vi tự chọn sau tháng đầu. Người chơi cần xem được các quy tắc và sửa giả định trước khi tin vào đánh đổi.

Khi đổi chỗ A và B ở cả ca A lẫn ca B, kết quả theo từng hướng giữ nguyên. Dùng ca B để phòng lỗi cảnh báo trùng chỉ vì cả hai đều có 0/200 lần thiếu tiền.

### Ca C · Một chữ phủ định thay đổi câu chuyện

> Mình chưa kết hôn và không sợ thất bại. Mình nên nghỉ việc hay tiếp tục làm ở đây?

Đã tái hiện ở bộ đọc 4.0. Nỗi lo bị điền thành “Sợ thất bại”. “Nghỉ việc” được đưa vào “Nghỉ ngơi”. Hướng thứ hai tự trở thành mục tiêu khi câu chưa nêu mục tiêu rõ ràng.

Kết quả cần đạt:

- Giữ ý phủ định. Tách “không sợ thất bại” khỏi “sợ thất bại” và “không còn sợ thất bại”.
- Hỏi nghỉ hẳn, đổi việc hay nghỉ phép. Chỉ áp dụng mất thu nhập khi điều kiện đó đã được xác nhận.
- Tách trạng thái hôn nhân và quan hệ hiện tại. “Chưa kết hôn” vẫn có thể đang yêu.
- Giữ mục tiêu ở trạng thái chưa xác định nếu hai hướng chỉ là lựa chọn. Đảo thứ tự câu phải giữ nguyên mục tiêu đã xác nhận.

Điểm cần sửa nằm ở [bộ đọc tiểu sử](src/domain/biography.ts), [biểu mẫu](src/ui/biographyForm.ts), [vòng đời theo tháng](src/engine/lifetime.ts) và [cách chạy các cặp](src/engine/prospects.ts).

<a id="journey"></a>

## 4. Trải nghiệm từ lần mở đầu đến việc thật

### Lần đầu mở

Vào thẳng quán nước ven biển. Minh và Linh đang trò chuyện. Cảnh tự chạy, thời gian quyết định đứng yên đến khi người chơi chọn. Bên dưới cảnh có một câu hướng dẫn ngắn.

> Thử một lựa chọn rồi quay lại xem cuộc đời sẽ khác thế nào.

Có hai lối rõ tên **Chơi thử với Minh** và **Tạo cuộc đời**. Người đã có bản lưu hợp lệ được trở về mốc gần nhất kèm ngày và một câu nhắc chuyện. Vẫn có thể mở ví dụ trong hồ sơ riêng.

### Người muốn chơi thử

| Bước | Người chơi làm | Phản hồi cần nhìn thấy |
|---|---|---|
| 1 | Đọc lời mời tối thứ Bảy của Linh. | Ba lựa chọn ngắn, mỗi lựa chọn có một lợi ích và một đánh đổi nếu có. |
| 2 | Chọn làm dự án với Linh. | Sang tháng mới đúng một lần. Linh phản hồi, một bản vẽ hoặc bản thử xuất hiện. |
| 3 | Chạm “Thử hướng khác”. | Trở về đúng lời mời, đánh dấu hướng đã thử và nói rõ mốc cũ được giữ. |
| 4 | Chọn nhận thêm việc. | Hiện “So hai cuộc đời” ngay cùng kết quả tháng này. |
| 5 | Xem so sánh hoặc gặp hai phiên bản. | Một câu tóm tắt, hai thẻ có tên nhánh và nút xem chi tiết. |
| 6 | Chọn một việc nhỏ để thử ngoài đời. | Lưu theo mốc, có ngày dự kiến, sửa được và có chỗ ghi điều thực sự xảy ra. |

### Người có câu hỏi riêng

Cho nhập một hoặc hai câu, chọn một tình huống mẫu để sửa, hoặc điền tay. Dùng tên giả được. Hiển thị lại câu hỏi dưới dạng hai hướng cùng các khác biệt quan trọng. Trường chưa biết có trạng thái riêng. Chỉ hỏi điều có thể đổi kết luận.

Ví dụ khi chuyển việc, ưu tiên hỏi thu nhập thực nhận, ngày bắt đầu, thời gian đi lại và khoảng gián đoạn. Khi chăm người thân, ưu tiên hỏi số buổi, quãng đường và ai có thể hỗ trợ. Ngoại hình, sở thích, nỗi lo và quan hệ khác được bổ sung dần trong lúc chơi.

**Quy tắc chuyển màn.** Mở xem trước, sửa bản nháp, quay lại hay đóng bảng đều giữ nguyên tháng. Một lần xác nhận hành động tạo tối đa một bước. Nhấn hai lần liên tiếp trong lúc chuyển cảnh phải được gộp. Khi nhận lỗi, giữ phần đã nhập, đưa con trỏ đến trường cần sửa và nói rõ cách sửa.

<a id="screens"></a>

## 5. Thiết kế màn hình và thao tác

### Màn dọc đề xuất

~~~text
┌───────────────────────────────────┐
│ Minh · 20 tuổi       Tháng 12     │
│                                   │
│     Cảnh 3D Minh và Linh          │
│                       Góc nhìn    │
├───────────────────────────────────┤
│ Linh rủ bạn làm game tối thứ Bảy. │
│ Bạn muốn dành tháng tới cho gì?   │
│                                   │
│ Làm dự án cùng Linh               │
│ Có thêm thời gian cùng bạn        │
│ Nhận thêm việc                    │
│ Tăng thu nhập, ít thời gian rảnh  │
│ Dành thời gian nghỉ               │
│ Hồi sức, lỡ buổi làm chung        │
│                                   │
│ Thử việc khác · Xem giả định      │
├───────────────────────────────────┤
│ Cuộc sống   Mọi người   Cây   Tôi │
└───────────────────────────────────┘
~~~

Đây là sơ đồ thứ tự nội dung. Màn hình thực tế phải dùng nhãn có nghĩa, giới hạn chiều cao theo nội dung và chừa vùng an toàn cho thanh điều hướng hệ thống.

| Thành phần | Quy tắc thiết kế | Cách nghiệm thu |
|---|---|---|
| Đầu trang | Tên nhân vật, mốc thời gian và một lối mở hồ sơ. Tạo cuộc đời luôn có tên đầy đủ ở lần đầu. | Thử 320, 360, 375, 390 và 430 px. Không để dấu cộng là cách duy nhất để nhận ra chức năng. |
| Cảnh | Mặc định khoảng 30–36% chiều cao hữu dụng ở màn dọc, co khi màn thấp. Giữ mặt, tay và vật tương tác trong khung. | Ở 360 × 740 thấy tình huống và ít nhất hai lựa chọn đầy đủ. Ở 320 × 568 thấy ít nhất một lựa chọn và dấu hiệu còn lựa chọn. |
| Nút | Vùng chạm đề xuất từ 44 × 44 px, nút chính cao khoảng 48 px, cách nhau khoảng 8 px. Biểu tượng có thể nhỏ hơn vùng chạm. | Đo hộp chạm, chạm mép và khoảng giữa hai nút. Không có vùng chồng nhau. |
| Hành động | Chạm thẻ để thực hiện. Gom tự chọn, tua nhanh và thử 200 lần vào bảng công cụ có nhãn. | Chỉ có một danh sách lựa chọn mỗi tình huống. Trước quyết định lớn nói rõ thời gian trôi qua. |
| Dòng kết quả | Hiện việc vừa làm, người phản hồi, thay đổi chính và cách lùi. | Tránh đưa người chơi về đầu trang nếu việc đó đẩy kết quả ra khỏi khung nhìn. |
| Màn ngang | Khi chiều rộng đủ và chiều cao thấp, chia cảnh và nội dung theo chiều ngang. | 844 × 390 và 740 × 360 nhìn được câu hỏi cùng ít nhất một hành động trọn vẹn. |
| Nhập liệu | Chừa khoảng cho bàn phím ảo. Giữ nhãn, đơn vị và lỗi sát trường nhập. | Mở bàn phím, đổi hướng, sửa số thập phân, đóng mở lại và xác nhận. Không mất chữ. |
| Chữ và số | Thân bài đề xuất 16 px, chú thích 14 px. Nhóm số tiền với đơn vị. Có chữ mô tả tăng giảm. | Thử tên dài, số âm, 0 ₫, cỡ chữ 200%, chế độ giảm chuyển động và điều hướng bàn phím. |
| Bảng trượt | Mỗi lần mở một bảng. Đóng bằng nút có tên, Escape hoặc thao tác quay lại phù hợp. | Khi đóng, trả tiêu điểm về nút đã mở. Khi đang sửa, giữ bản nháp. |

**Thanh dưới** gồm Cuộc sống, Mọi người, Cây cuộc đời và Tôi. Có thể rút gọn nhãn nhìn thấy thành “Cây” khi thiếu chỗ và giữ tên đầy đủ cho trình đọc màn hình. Mục Tôi chứa bản lưu, việc tuần này, điều chỉnh hồ sơ và công cụ lập kế hoạch. Các lối vào `?plan`, `?compare`, `?advanced` tiếp tục mở đúng công cụ khi người dùng truy cập bằng liên kết cũ.

<a id="model"></a>

## 6. Hiểu đúng lựa chọn và tính bất định

### 6.1. Những gì cần lưu cho mỗi hướng

Tách câu người chơi viết, dữ liệu đã xác nhận và điều kiện thực sự dùng để tính. Dùng lại trường chung của hồ sơ nếu hai hướng giống nhau. Phần thay đổi ở một hướng chỉ áp dụng từ mốc chọn hướng đó.

| Nhóm dữ liệu | Ví dụ | Quy tắc |
|---|---|---|
| Câu hỏi | Ở lại hay chuyển đi? | Giữ nguyên ý người viết. Phân biệt câu hỏi với mục tiêu. |
| Điều kiện chung | Số dư ban đầu, tuổi, gia đình, giấc ngủ | Cùng giá trị tại mốc rẽ. Hỏi lại khi dữ liệu mẫu ảnh hưởng kết quả. |
| Điều kiện riêng | Thu nhập, chi cố định, thời gian đi lại, số buổi gặp người thân | Chỉ điền phần khác biệt. Ghi rõ thời điểm bắt đầu và kết thúc nếu có. |
| Khoản một lần | Vé, đặt cọc, chuyển đồ | Ghi ngày phát sinh. Tách tiền có thể thu hồi khỏi chi phí mất hẳn. |
| Nguồn giá trị | Người chơi xác nhận, suy ra từ câu, ví dụ, chưa biết | Hiện nguồn ngay cạnh con số. Để trống khác với khai báo bằng 0. |
| Cách sống sau quyết định | Theo lịch cố định, tự cân bằng hoặc chọn thủ công | Ghi rõ quy tắc nào được dùng cho từng kết quả. |
| Phiên bản | Phiên bản luật, hạt giống, mã mốc và bộ điều kiện | Cho phép chạy lại mốc đã lưu dù sau đó người chơi sửa giả định. |

**Đơn vị nội bộ.** Phần cuộc đời 4.0 dùng nghìn đồng, một số màn nhập dùng triệu đồng, phần xuất có thể hiện đồng. Chuyển đổi ở biên nhập và hiển thị, dùng số nguyên trong phép cộng tiền. Ví dụ “12,5 triệu” tương ứng 12.500 đơn vị nghìn đồng và hiển thị 12.500.000 ₫. Ghi rõ phút mỗi chuyến, số chuyến mỗi tuần, số tuần được tính và khoản nào đã gồm tiền nhà.

### 6.2. Luồng xử lý trước khi tính

1. Nhận diện hai hướng, dữ kiện chung, phủ định, thời hạn và điều chưa chắc. Khi có nhiều cách hiểu, hiện câu ngắn để chọn lại.
2. Chuẩn hóa thành tác động thực tế. So sánh các trường được bộ tính sử dụng, gồm lịch thay đổi, người liên quan và loại hành động. Loại tên hiển thị, màu và mã giao diện khỏi phép kiểm tra tương đương.
3. Nếu cùng hành động và cùng mọi điều kiện hiệu lực, báo “Hai hướng đang dùng cùng giả định”. Cho sửa, chạy đối chứng có chủ đích hoặc giữ dưới dạng câu chuyện.
4. Nếu dữ kiện khác nhau nhưng mô hình chưa hỗ trợ, chỉ ra phần nào đang bị bỏ qua. Ví dụ “Khoảng cách tới bố mẹ chưa được tính vào lịch thăm”. Chưa đủ căn cứ thì không xếp hạng.
5. Khi có dữ liệu khác nhau, cho xem lý do và tháng bắt đầu khác nhau. Hai hướng có thể bằng nhau ở tháng đầu nhưng khác từ tháng thứ ba. Hai đầu ra bằng nhau cũng có thể là kết quả hợp lệ.
6. Mỗi lần sửa tạo một phiên bản giả định. Hủy tác vụ cũ, bỏ kết quả trả về muộn và yêu cầu chạy lại trước khi hiển thị kết luận mới.

### 6.3. Phép tính tay để bắt lỗi chuyển nhà

Đây là **bài kiểm tra giả lập cho 4.1**, tách riêng phần tiền. Tắt biến cố, thưởng, lãi, thay đổi công việc và các chi phí khác. Hai hướng cùng bắt đầu với 15 triệu. Thu và chi đều đặn vào cuối tháng. Phí chuyển nhà được trả ngay khi đi, trước kỳ lương đầu tiên.

| Đơn vị triệu đồng | A · Ở lại | B · Chuyển đi |
|---|---:|---:|
| Thu mỗi tháng | 12 | 13 |
| Chi mỗi tháng, đã gồm nhà ở | 9 | 8 |
| Phí một lần tại tháng 0 | 0 | 8 |
| Số dư ngay sau khi chọn | 15 | 7 |
| Cuối tháng 1 | 18 | 12 |
| Cuối tháng 3 | 24 | 22 |
| Cuối tháng 4 | 27 | 27 |
| Cuối tháng 5 | 30 | 32 |
| Cuối tháng 12 | 51 | 67 |

Với tháng nguyên `t ≥ 0`, số dư A bằng `15 + 3t`, số dư B bằng `7 + 5t`. Chênh lệch B trừ A bằng `2t − 8`. Hai hướng bằng nhau cuối tháng 4. B cao hơn lần đầu ở tháng 5. Nếu người chơi chỉ dự định ở ba tháng, cách diễn đạt phải phản ánh A còn nhiều hơn 2 triệu tại đúng hạn đó.

**Tính ngược.** Muốn B bắt kịp A sau 6 tháng, mức dư hằng tháng của B phải đạt ít nhất `3 + 8/6` triệu. Với đơn vị nghìn đồng, làm tròn lên thành 4.334.000 ₫. Nếu chi 8 triệu, thu tối thiểu là 12.334.000 ₫. Thử mức 12.333.000 ₫ phải hụt đúng 2.000 ₫ sau sáu tháng.

**Phản ví dụ cần giữ trong kiểm thử**

- Đổi phí thành 7 triệu. Mốc vượt đầu tiên là tháng 4, không có tháng nguyên bằng nhau.
- Cho B dư đúng 3 triệu/tháng và vẫn tốn 8 triệu ban đầu. B không bắt kịp trong mô hình cố định. Báo rõ điều kiện dẫn đến kết quả đó.
- Đổi số dư gốc thành 5 triệu. B âm 3 triệu ngay lúc chuyển, dù cuối tháng 1 đã dương 2 triệu. Cần bắt được thiếu hụt trước kỳ lương.
- Hạ phí về 0 và giữ B dư 5 triệu/tháng. Hai hướng bằng nhau ở mốc 0 và B vượt từ tháng 1.
- Đảo A và B. Mốc thời gian giữ nguyên, dấu chênh lệch đảo. Phí vẫn đi cùng hướng chuyển nhà.

### 6.4. Giải thích 200 cặp tương lai

Trong 4.0, mỗi cặp dùng cùng hạt giống cho hai hướng. Lựa chọn đầu tiên do người chơi đặt. Từ tháng thứ hai, mỗi nhánh tự chọn theo quy tắc cân bằng, dựa trên trạng thái riêng. Các mốc 3, 12 và 60 tháng bị giới hạn bởi tuổi 110. Chỉ số “từng thiếu tiền” trong bộ thử hiện xét số dư sau mỗi tháng. Ca âm giữa tháng ở trên là yêu cầu mở rộng.

Hàng áp lực đếm số lượt có ít nhất một tháng đạt 65 trở lên. Hàng cô đơn dùng ngưỡng 55. Bộ tính sắp xếp tăng dần, lấy phần tử ở vị trí `floor((n−1) × q)` tính từ 0. Với 200 mẫu, P10, P50 và P90 lần lượt dùng chỉ số 19, 99 và 179. Giữ quy tắc này khi đối chiếu 4.0. Nếu đổi cách lấy trung vị, ghi phiên bản.

Màn hình đề xuất hiển thị lần lượt:

1. Hai phương án đầy đủ tên, tháng gốc, thời hạn thực tế và điều kiện sau tháng đầu.
2. Một câu tóm tắt được tạo từ số liệu. Ví dụ giả lập “Trong 200 cặp, hướng B còn nhiều tiền hơn ở 121 cặp, bằng ở 9 cặp và ít hơn ở 70 cặp”.
3. Trung vị, khoảng P10–P90 và tháng thiếu hụt đầu tiên nếu có. Một kết quả 0/200 đọc là “Chưa gặp trong 200 lượt này”.
4. Nút “Vì sao?” mở dữ liệu đầu vào, điều chưa được tính, chính sách hành động và một lượt có thể phát lại.

Cần lưu chênh lệch từng cặp **trước** khi sắp xếp từng cột. Tổng số cặp A hơn, bằng, B hơn phải đúng bằng số cặp hoàn tất. Khi hủy ở giữa, bỏ báo cáo đang tính. Kết quả loại này mô tả các quy tắc của trò chơi và giả định đã nhập.

<a id="tree"></a>

## 7. Cây cuộc đời và hai phiên bản của mình

### 7.1. Một tình huống, ba lựa chọn

Kết quả chạy lại một bước từ cùng hồ sơ Minh ở 4.0, tháng 12/2026 sang tháng 1/2027:

| Cuối tháng mô phỏng | Làm dự án cùng Linh | Nhận thêm việc | Dành thời gian nghỉ |
|---|---:|---:|---:|
| Số dư | 14.100.000 ₫ | 16.980.000 ₫ | 14.100.000 ₫ |
| Năng lượng | 77 | 69 | 94 |
| Áp lực | 24 | 34 | 14 |
| Điểm gắn bó với Linh | 70 | 55 | 55 |
| Điểm tiếc nuối | 0 | 14 | 14 |
| Điểm kỹ năng | 125 | 56 | 52 |

Câu đầu trên màn so sánh có thể là:

> Sau một tháng, nhận thêm việc giúp Minh còn nhiều hơn 2,88 triệu đồng. Ở nhánh làm dự án, Minh có thêm 8 điểm năng lượng và mức gắn bó với Linh cao hơn 15 điểm.

Dòng thứ hai hỏi “Tháng này điều gì quan trọng với bạn?”. Nếu chọn hồi sức, cho thấy nhánh nghỉ có cùng số dư với nhánh dự án nhưng còn nhiều hơn 17 điểm năng lượng. Bảng chỉ số đầy đủ nằm sau nút mở rộng. Mọi điểm cảm xúc đều có nhãn mô phỏng.

### 7.2. Cách rẽ nhánh

- Lùi về mốc cũ chỉ thay con trỏ hiện tại. Đánh dấu lựa chọn đã thử. Từ mốc có đúng hai nhánh, “So hai cuộc đời” mở ngay cặp đó trong một lần chạm.
- Với ba nhánh trở lên, mặc định chọn nhánh vừa tạo và nhánh vừa rời. Hiện tên, thời gian và nút đổi một bên. Ghim thủ công vẫn dùng được cho hai mốc bất kỳ.
- Nêu mốc chung gần nhất. Ưu tiên cùng tháng. Nếu so sau 3 tháng với sau 12 tháng, ghi rõ lệch 9 tháng và cho chọn mốc đồng thời đã tồn tại. Muốn chạy tiếp thì xin lựa chọn chiến lược ngay trong ứng dụng.
- Cây dài thu gọn các tháng liên tiếp thành giai đoạn. Chạm để mở. Có danh sách theo năm, nút phóng to, thu nhỏ và trở về mốc đang sống bên cạnh cử chỉ hai ngón.
- Hành động giống nhau với bộ điều kiện giống nhau từ cùng mốc dẫn tới nhánh cũ. Nếu tiền thuê hoặc lịch đã đổi, tạo nhánh mới và lưu phần khác biệt. Mã hành động đơn lẻ của 4.0 chưa đủ phân biệt ca này.

### 7.3. Gặp hai phiên bản

Hai nhân vật trong cùng cảnh giữ đặc điểm nhận dạng của người chơi. Quần áo, vật đang cầm và dáng đứng phản ánh mỗi mốc. Mỗi bên kể một sự kiện họ thực sự trải qua, một đánh đổi và một điều còn mở. Bấm vào câu kể để xem ký ức gốc. Không cho một phiên bản nhắc chuyện chỉ xảy ra ở nhánh kia.

Ví dụ nội dung đề xuất cho ca Minh:

> **Nhánh làm dự án** — “Tối thứ Bảy mình với Linh làm xong bản thử đầu tiên. Tháng này mình phải dùng đến tiền tiết kiệm.”
>
> **Nhánh nhận việc** — “Mình có thêm tiền. Tin nhắn Linh bảo khi nào rảnh thì nhắn lại vẫn làm mình nghĩ tới buổi hẹn đó.”

Chỉ hiện lời kể khi mốc dữ liệu có đủ sự kiện tương ứng. Mỗi bên có nút “Sống tiếp từ đây”. Khi rời cảnh, giữ vị trí cây, hai mốc đã chọn và bản nháp việc tuần này. [Ảnh cảnh gặp lại 4.0](evidence/twins.png)

<a id="people"></a>

## 8. Tâm lý, ký ức và các mối quan hệ

### 8.1. Từ điểm số đến hành vi

Bản 4.0 đã theo dõi động lực, áp lực, mất tự tin, sợ thất bại, cô đơn, kỷ luật, trì hoãn và khả năng phục hồi. Mở rộng [trạng thái nội tâm](src/engine/innerLife.ts) bằng liên kết đến sự kiện đã tạo thay đổi. Mỗi lời giải thích cần trả lời ba câu hỏi. Chuyện gì vừa xảy ra? Nó thay đổi điều gì trong sinh hoạt? Người chơi có thể thử gì tiếp theo?

| Tình huống giả lập | Thay đổi cần thể hiện | Cách kiểm tra |
|---|---|---|
| Dự án bị từ chối hai lần | Nhân vật ngần ngại khi bắt đầu lần ba. Có thể nhờ góp ý, thu nhỏ dự án hoặc tạm nghỉ. | Giữ cùng biến cố, đổi hỗ trợ và cách ứng phó. So diễn biến tự tin và số giờ luyện. |
| Tăng thu nhập, bỏ lỡ gặp bạn | Hài lòng công việc và cô đơn có thể cùng tăng. | Chỉ nêu lỡ hẹn khi có lời mời thực tế trong lịch nhánh. |
| Nhiều tháng chăm con | Giấc ngủ và thời gian rảnh phụ thuộc vào việc chia ca chăm sóc. | Đảo người phụ trách và kiểm tra tổng giờ. Không tính hai lần cùng một ca. |
| Trở lại sau giai đoạn căng thẳng | Có thể hồi năng lượng trước khi lấy lại tự tin. | Kiểm tra từng tháng, xem nguyên nhân và thời điểm thay đổi. |
| Đổi ưu tiên sống | Gợi ý xem lại mục tiêu khi hành động kéo dài khác ưu tiên đã đặt. | Người chơi xác nhận rồi mới thay mục tiêu, lịch sử cũ giữ nguyên. |

Mô hình cần giữ các điểm trong miền hợp lệ, phân biệt cảm xúc ngắn hạn với thói quen tích lũy. Trình bày bằng ngôi thứ nhất của nhân vật, cho phép người chơi sửa giả định. Mọi lời kể về tâm lý phải bám vào trạng thái trò chơi.

### 8.2. Người thân có kế hoạch của riêng mình

[Hệ thống nhân vật 4.0](src/engine/people.ts) đã có dự định, tiến độ, thời gian đi xa, thành tựu và sáu ký ức gần nhất. Bổ sung mốc dài hạn cho lời hứa, dự án chung, chuyển nơi ở, cam kết gia đình và lần hàn gắn đáng nhớ. Sự kiện có mã người, tháng, mốc nguồn, trạng thái và người tham gia. Tên chỉ dùng để hiển thị vì hai người có thể trùng tên.

**Tuyến Linh đề xuất**

| Mốc | Nếu Minh tham gia | Nếu Minh thường xuyên bận |
|---|---|---|
| Tháng đầu | Linh phác họa, Minh làm bản thử. | Linh hỏi khi nào Minh rảnh, tiếp tục làm bản vẽ. |
| Khoảng tháng 3 | Hai người có thể tranh luận về cách ra mắt. | Nếu dự án đủ tiến độ và có cộng sự phù hợp, Linh có thể mời người khác. |
| Khoảng tháng 6 | Có cơ hội ra mắt hoặc thu nhỏ dự án. | Linh có thể kể về nhóm mới. Minh vẫn có thể góp ý hoặc chúc mừng. |
| Khoảng tháng 12 | Nhắc lại cột mốc chung khi có ký ức phù hợp. | Khi gặp lại, lời thoại tùy theo lần liên lạc và cam kết còn dang dở. |

Các mốc là nhánh nội dung có điều kiện, tránh buộc mọi lần từ chối dẫn tới mất bạn. Phân biệt từ chối lịch sự, thất hứa và bất khả kháng. Một lời xin lỗi có thể mở cuộc trò chuyện. Khả năng hàn gắn phụ thuộc lịch sử, thiện chí và thời gian của cả hai.

**Gia đình và tuổi tác.** Tách độc thân, đang hẹn hò, đã kết hôn và chưa cung cấp. Lưu người đồng hành bằng mã riêng. Khi bắt đầu đã kết hôn, giao diện và trạng thái khởi tạo cùng thừa nhận quan hệ này. Cho phép gia đình có con từ đầu, chọn tuổi, ghi nhận người chăm sóc và thời gian dành cho con. Khi một người chuyển đi, gợi ý gọi điện hoặc lên lịch đến thăm. Dùng mốc tuổi hợp lý cho đi học, đổi việc, chăm sóc và nghỉ hưu. Kịch bản phải cho phép sống một mình hoặc không có con.

### 8.3. Ngăn lặp và ngăn ký ức lẫn nhánh

- Chạy lại năm chiến lược, 120 tháng mỗi chiến lược, hạt 1789. Mốc tham chiếu 4.0 ghi nhận lần lượt 35, 30, 31, 31, 32 tiêu đề riêng và mức lặp cao nhất 16. [Nhật ký gốc](PROGRESS.md)
- Đo thêm số chuỗi lặp liên tiếp cùng tình huống, cùng lựa chọn và cùng hậu quả. Đổi tiêu đề đơn thuần vẫn tính là lặp.
- Thử thêm nhiều hạt, các độ tuổi 16, 28, 45, 65, 90 và các vai trò có lịch khác nhau. Ghi lại trường hợp tệ nhất để phát lại.
- Mở nhánh A đã hứa làm dự án, nhánh B chưa gặp Linh. Tua mỗi bên, tải lại và đổi thứ tự xem. Không được nhắc lời hứa của A trên B. Mốc quan trọng vẫn đọc được khi đã có hơn sáu ký ức mới.

<a id="world"></a>

## 9. Thế giới 3D và hiệu năng

### 9.1. Cho cảnh kể lại quyết định

Giữ phong cách nhân vật và màu sắc ven biển của 4.0. Dùng Three.js/WebGL, cảnh tự chạy khi mở. Tránh chữ lớn giữa cảnh. Trạng thái của tháng quyết định nhân vật nào xuất hiện, đang ở đâu, có vật gì và tương tác ra sao. Đồng hồ hoạt ảnh chỉ điều khiển chuyển động trong cảnh. Xem một cảnh nhiều lần không làm tăng tuổi, tiêu tiền hay tạo thêm ký ức.

| Tín hiệu từ mốc | Hình ảnh và chuyển động | Điều phải kiểm tra |
|---|---|---|
| Nhận lời làm dự án | Linh xoay bản vẽ về phía Minh, cả hai nhìn vào cùng một điểm. Bàn làm việc về sau có bản thử. | Bản vẽ xuất hiện đúng sau quyết định. Nhánh nhận việc giữ đạo cụ của công việc. |
| Gọi cho bạn đang ở xa | Nhân vật nhìn màn hình, nghe rồi phản hồi. | Người ở xa không xuất hiện trực tiếp trong phòng. |
| Ca làm cuối ngày | Bàn giao ca, dọn bàn, kiểm tra điện thoại khi đã rảnh. | Tách cảnh đang làm và đã hết ca. |
| Đi dạo cùng con | Bước chân khớp quãng đường, tay bám tay đẩy, bánh xe lăn. | Đúng người đi cùng. Xe dừng thì bánh dừng. [Ảnh mẫu gia đình](evidence/family.png) |
| Lúc nghỉ ngơi | Thả vai, thở chậm, ánh sáng và hoạt động đúng giờ. | Giữ hướng nguồn sáng, tránh tay xuyên chăn. [Cảnh tối](evidence/night4.png) |
| Gặp nhau sau bất đồng | Có khoảng ngừng, thay đổi ánh mắt và cử chỉ theo lượt nói. | Chỉ dùng cử chỉ thân mật khi phù hợp với quan hệ và sự kiện. |

Sau khi luồng trên hoạt động tốt, mở rộng người qua đường, đường đi tới nơi học và làm, quán ăn, công viên, xe cộ, mùa và thời tiết. Đồ đạc trong nhà chỉ thay khi nhân vật có được hoặc chuyển đi. Âm thanh môi trường có công tắc, ghi nhớ cài đặt và bắt đầu sau thao tác đồng ý bật âm thanh.

### 9.2. Cấu trúc kỹ thuật

- [Thế giới](src/scene/world.ts) nhận ảnh chụp trạng thái từ [tư thế và sinh hoạt](src/scene/lifePose.ts). Mỗi lần đổi nhánh phải hủy chuyển cảnh cũ, cập nhật đạo cụ, người đồng hành và camera theo mốc mới.
- [Nhân vật](src/scene/character.ts) và [động học](src/scene/kinematics.ts) quản lý khớp cha con. Dùng động học nghịch hai đoạn cho tay chạm cốc, tay đẩy xe và chân đặt trên mặt đất. Giới hạn điểm đích theo tầm với và chọn hướng gập ổn định.
- Đồng bộ bước chân theo quãng đường. Trong pha chống chân, giữ điểm tiếp xúc trong tọa độ thế giới. Bánh có bán kính r lăn quãng đường s thì góc quay bằng s/r radian. Đo sai lệch ở nhiều tốc độ và tốc độ khung hình.
- [Khu phố](src/scene/neighborhood.ts), [quán nước](src/scene/pierCafe.ts), [căn nhà](src/scene/homeRoutine.ts) và [camera](src/scene/cameras.ts) giữ trách nhiệm riêng. Đặt vùng tránh cho HUD, khuôn mặt và vật đang cầm. So ảnh lúc mở, giữa chuyển động và khi kết thúc.
- Nếu WebGL mất ngữ cảnh, cho tiếp tục chọn bằng chữ và thử khôi phục từ mốc hiện tại. Chế độ giảm chuyển động giữ thông tin, giảm lia máy và cho dừng cảnh.

### 9.3. Ngân sách đề xuất, chờ đo trên máy thật

| Chỉ số | Mục tiêu thử nghiệm | Phương pháp |
|---|---|---|
| Mở lần đầu | Ít nhất 9/10 lần chạm được lựa chọn đầu trong 4 giây | Xóa cache trước mỗi lượt. Giới hạn mạng thử 10 Mbps tải xuống, độ trễ 100 ms. Ghi riêng thời gian có cảnh 3D. |
| Phản hồi khi chọn | P95 từ khi chạm đến phản hồi đầu ≤ 200 ms | 50 lần chọn hoặc mở bảng trên từng thiết bị. Tách thời gian chuyển cảnh. |
| Chuyển động | Ít nhất 30 khung/giây trung vị khi chơi ở chế độ nhẹ, P95 thời gian khung ≤ 50 ms | Mỗi cảnh 60 giây sau khởi động. Đo lại sau 20 phút. Ghi hiện tượng nóng, giật và mức pin đầu cuối. |
| Thử 200 cặp | Có thể bấm hủy ngay khi đang tính. Giao diện bỏ trạng thái chờ trong 250 ms sau khi hủy. | Chạy 3, 12, 60 tháng. Đổi nhánh, đổi kỳ, hủy và chạy lại liên tiếp. Ghi thời gian hoàn tất theo thiết bị. |
| Tài nguyên | Sau 20 vòng đổi cảnh, số bộ dựng hình, vòng hoạt ảnh và tác vụ còn sống ổn định | Theo dõi số hình học, vật liệu, texture và worker sau khi quay về cùng cảnh. Tách cache đã ổn định khỏi tăng liên tục. |

**Thứ tự tối ưu.** Đo bản 4.0 trên cùng thiết bị trước. So sánh lần lượt giới hạn mật độ điểm ảnh, giảm độ phân giải bóng, giảm người nền và chỉ nạp nơi sắp đến. Giữ biểu cảm nhân vật chính và nội dung quyết định ở mọi mức. Tạm dừng dựng hình khi thẻ bị ẩn. Ghi kết quả từng thay đổi với cùng hồ sơ, góc máy và quãng đường.

<a id="save"></a>

## 10. Hành động tuần này, bản lưu và quyền riêng tư

### Đi từ mô phỏng đến việc thật

Sau khi xem hai hướng, đề xuất một việc nhỏ có thể kiểm chứng. Cho phép sửa, bỏ qua hoặc đặt ngày khác. Với câu chuyện Minh, thử “Tối thứ Bảy dành 30 phút phác thảo cùng bạn”. Với tình huống chuyển nơi ở, thử “Lấy hai báo giá thuê nhà và hỏi thời gian đi làm thực tế”. Dùng hành động giúp thu thập thông tin trước khi người chơi phải cam kết.

Bản ghi gồm mốc gốc, câu hỏi muốn kiểm tra, việc làm, ngày dự kiến, dự đoán ban đầu, kết quả thực tế và một dòng rút kinh nghiệm. Sau bảy ngày, khi mở ứng dụng, hỏi đã làm, làm một phần, chưa làm hay muốn bỏ qua. Chỉ cập nhật giả định cho lần thử tiếp theo khi người chơi chọn áp dụng. Giữ nguyên kết quả cũ để đối chiếu.

**Ví dụ.** Minh nghĩ có thể dành hai giờ tối thứ Bảy, thực tế chỉ có 45 phút. Gợi ý tạo nhánh dùng 45 phút hoặc chia thành hai buổi. Từ đây có thể mở công cụ lập lịch, xem lịch bảy ngày và chủ động tải tệp lịch. Không tự gửi lời mời cho Linh.

### Bản lưu và khả năng phát lại

Hiện [kho cuộc đời](src/storage/lifetree.ts) lưu hồ sơ, danh sách bước gồm mốc cha và hành động, con trỏ hiện tại và việc tuần theo mốc. Khi mở lại, ứng dụng dựng cây từ các bước. Giới hạn hiện tại là 50 cuộc đời, 5.000 bước mỗi cây và tuổi tối đa 110. Web và Windows có vùng lưu trình duyệt riêng.

| Tình huống | Hành vi cần đạt |
|---|---|
| Mở bản 3.0 hoặc 4.0 | Nhận diện phiên bản, kiểm tra toàn bộ cấu trúc, thêm giá trị thiếu dưới dạng chưa biết. Cho xuất bản gốc. Nếu phải tính lại, hiện phiên bản luật và sự khác biệt. |
| Sửa giả định ở giữa cây | Lưu theo nhánh từ mốc sửa. Không ghi ngược vào hồ sơ gốc khiến mọi nhánh đổi theo. |
| Hai thẻ cùng ghi | Kiểm tra phiên bản khi ghi, dùng giao dịch hoặc khóa phù hợp. Nếu lệch, giữ bản đang sửa, hiện tùy chọn tải bản sao và mở lại. |
| Bộ nhớ đầy hoặc bị chặn | Báo “Đang chơi tạm”, giữ phiên hiện tại, cho xuất tệp. Chỉ hiển thị “Đã lưu” sau khi ghi thành công. |
| Tệp lỗi hoặc thiếu mốc cha | Từ chối trước khi thay phiên hiện tại. Nêu trường sai và cách chọn bản khác. Thử cả tệp bị cắt, mốc tự trỏ và mục tiêu trỏ tới nhánh đã mất. |
| Chuyển thiết bị | Thiết bị nguồn chọn **… → Tải bản sao**. Thiết bị đích chọn **… → Nhập lại**. Xem trước số cây, ghi chú đi kèm và tên cây được nhập. |
| Đang tính mà đổi nhánh | Kết quả chỉ được nhận khi mã yêu cầu, hồ sơ, mốc, phiên bản điều kiện và thời hạn vẫn khớp. Bỏ mọi kết quả muộn. |

Nội dung người chơi nhập và ghi chú lưu trên máy theo mặc định. Tệp sao lưu có thể chứa câu chuyện riêng tư. Chỉ dùng dữ liệu giả lập trong ảnh minh họa, báo cáo lỗi công khai và kiểm thử tự động. Quan sát các yêu cầu mạng trong khi nhập và lưu để xác nhận dữ liệu câu chuyện không đi kèm đường dẫn hoặc yêu cầu tải tài nguyên.

<a id="roadmap"></a>

## 11. Các chặng triển khai

Mỗi chặng có đầu ra kiểm chứng được. Giữ bản dựng chạy tốt gần nhất cùng hồ sơ giả lập để kiểm tra hồi quy. Mã ca thử nằm ở mục 12.

| Chặng | Phạm vi và điểm bắt đầu trong mã | Điều kiện sang chặng tiếp |
|---|---|---|
| 0 · Lập mốc | [Kiểm thử web](tests/pages.mjs), [kiểm thử câu chuyện](tests/story.mjs), [kiểm tra chương đời](tests/chapters.test.ts) | Ghi bản dựng, máy, trình duyệt, kích thước, ảnh, thời gian và kết quả ba ca A/B/C. |
| 1 · Sửa hiểu sai | [Tiểu sử](src/domain/biography.ts), [biểu mẫu](src/ui/biographyForm.ts), [kho cây](src/storage/lifetree.ts) | D01–D04 và S01 đạt. Nhận diện đầu vào trùng, hồ sơ cũ mở lại an toàn. |
| 2 · Hai hướng có điều kiện riêng | [Vòng đời](src/engine/lifetime.ts), [mô phỏng](src/engine/prospects.ts), [worker](src/workers/prospects.worker.ts), [kết quả](src/ui/futureViews.ts) | M01–M05 đạt. Có giải thích và ví dụ tính tay kiểm lại được. |
| 3 · Điện thoại | [Điều khiển](src/ui/storylife.ts), [nội dung](src/ui/storyViews.ts), [bố cục](src/ui/storylife.css), [điều chỉnh theo màn hình](src/ui/chapters.css) | U01–U04 đạt. Giữ lối vào các công cụ cũ. |
| 4 · Cây và việc thật | [So sánh nhánh](src/ui/branches.ts), [gặp lại và việc tuần](src/ui/futureViews.ts), [lịch](src/ui/simple.ts) | T01–T03, S02–S04 đạt. Sau lần rẽ thứ hai thấy được so sánh ngay. |
| 5 · Cuộc sống có ký ức | [Nội tâm](src/engine/innerLife.ts), [quan hệ](src/engine/relationships.ts), [nhân vật](src/engine/people.ts), [bước ngoặt](src/engine/turningPoints.ts) | P01–P03 đạt. Có tuyến truyện phát lại được, kiểm tra cả nhánh không gặp nhau. |
| 6 · Diễn hoạt và tối ưu | [Thế giới](src/scene/world.ts), [động học](src/scene/kinematics.ts), [kiểm thử chuyển động](tests/animation.test.ts) | G01–G03 đạt trong môi trường thử. Báo riêng kết quả thiết bị thật còn thiếu. |
| 7 · Kiểm định | [Bộ kiểm thử](tests), [kế hoạch nghiên cứu cũ](RESEARCH.md) và mục 13 | Chạy lại từ bản dựng sạch. Tách kết quả kỹ thuật khỏi đo thực địa. Chỉ ghi đạt 9/10 khi đủ căn cứ. |

Khi cần cắt phạm vi, ưu tiên đúng dữ liệu, giữ tiến độ, giao diện một tay và rẽ nhánh. Có thể dời mở rộng khu phố, âm thanh và phim tổng kết 5, 10, 30 năm. Phim sau này chỉ chọn mốc có thật, cho tua, bỏ qua và quay về đúng nhánh.

<a id="tests"></a>

## 12. Bộ kiểm thử và lệnh tái hiện

Bảng dưới là tiêu chí nghiệm thu đề xuất. Một số có kiểm thử gần tương đương trong 4.0. Chỉ đánh dấu đạt khi có kết quả cho đúng hành vi của ca.

| Mã | Thao tác | Điều kiện đạt |
|---|---|---|
| D01 | Nhập ca hai thành phố, bỏ trống chi phí riêng. | Phát hiện cùng cách tính, hỏi thêm, cho trạng thái chưa biết và đối chứng tự nguyện. |
| D02 | Khai đã kết hôn, chưa kết hôn, đã chia tay, đang yêu, chưa cung cấp. | Nhãn, người đồng hành và diễn biến tháng đầu phù hợp từng tình huống. |
| D03 | Nhập “không sợ thất bại”, “sợ thất bại” và “không muốn nghỉ việc”. | Không đảo ý. Giữ câu gốc cho người chơi sửa. |
| D04 | Đổi thứ tự B và A, nhập “12,5 triệu”, “0 đồng”, để trống. | Nhận đúng đơn vị, giữ đúng mục tiêu và phân biệt số 0 với dữ liệu thiếu. |
| M01 | Chạy phép tính tay mục 6.3 với biến cố tắt. | Đúng mọi mốc, bằng nhau tháng 4 và vượt tháng 5. |
| M02 | Chạy phản ví dụ phí 7 triệu, cùng mức dư và thiếu 3 triệu ban đầu. | Đúng mốc, báo không bắt kịp hoặc thiếu trước lương tùy ca. |
| M03 | Cố định hạt và mốc, chạy hai lần, đảo hai hướng, sau đó cho hai hướng giống hệt. | Phát lại trùng, kết quả đổi cột, chênh từng cặp bằng 0 với hai hướng đồng nhất. |
| M04 | Chỉ thay tiền thuê từ tháng thứ ba. | Hai tháng đầu trùng trên cùng điều kiện. Tháng thứ ba thay đúng một khoản. |
| M05 | Chạy 60 tháng, hủy, đổi mốc và chạy 3 tháng. Thử mốc sát tuổi 110. | Chỉ hiển thị kết quả mới, ghi đúng kỳ rút ngắn và giữ tiến độ. |
| U01 | Mở mới ở sáu kích thước mục 2, thêm 430 × 932 và 740 × 360. | Nút tạo mới có nhãn. Đo phần đang nhìn thấy trước khi tự cuộn. Đạt bảng mục 5. |
| U02 | Chạm liên tiếp, bấm mép nút và kéo cảnh bằng một ngón. | Một lựa chọn tiến một bước. Xoay cảnh không làm nhân vật nhận việc. |
| U03 | Mở bàn phím, xoay ngang, quay lại, tăng cỡ chữ, thử tên có dấu dài. | Không mất bản nháp, đọc được đơn vị, trường đang sửa và lỗi. |
| U04 | Điều hướng bằng bàn phím và trình đọc màn hình. Dùng chế độ giảm chuyển động. | Tên nút, thứ tự tiêu điểm, thông báo tháng mới và đóng bảng hoạt động rõ ràng. |
| T01 | Chạy ba lựa chọn của Minh từ cùng gốc rồi quay lại cùng hành động. | Nhánh đúng, không tạo trùng. Luật 4.0 cho các số mục 7.1. Luật mới có bảng sai khác giải thích được. |
| T02 | So cùng tháng rồi khác tháng. Ghim, đổi thứ tự và mở hai phiên bản. | Đúng dấu chênh, đúng mốc chung và đủ cảnh báo lệch thời gian. |
| T03 | Tua 120 tháng, nạp cây dài, tới giới hạn tuổi hoặc số bước. | Tìm lại được mốc cũ, thông báo giới hạn và giữ được bản sao. |
| P01 | Cùng thất bại, đổi hỗ trợ hoặc cách ứng phó. | Thay đổi nội tâm truy về đúng nguyên nhân, có cách phục hồi. |
| P02 | Lỡ hẹn, gọi khi ở xa, gặp lại, hàn gắn và đổi nhánh. | Lịch gặp, ký ức, lời thoại và người xuất hiện trong cảnh cùng khớp. |
| P03 | Chạy dài theo năm chiến lược. Đổi tên người, kiểm tra hai người trùng tên. | Có thống kê lặp và mốc phát lại. Quan hệ gắn đúng mã nhân vật. |
| G01 | Quan sát đi bộ, bàn tay cầm cốc và xe đẩy ở 30/60 khung mỗi giây. | Tiếp xúc ổn định, không nhảy khớp hoặc trượt vật khi đổi tốc độ. |
| G02 | Kiểm tra sáng, tối, phố, nhà, hai phiên bản, mất và khôi phục WebGL. | Cảnh khớp cùng mốc. Khi mất 3D vẫn dùng được lựa chọn. |
| G03 | Chạy đo hiệu năng mục 9.3, đổi cảnh 20 lần và ẩn thẻ. | Có số liệu dựng khung, phản hồi, tài nguyên và các ngưỡng chưa đạt. |
| S01 | Nhập bản cũ, bản lỗi, tệp có mốc tự trỏ. | Khôi phục được bản hợp lệ. Bản lỗi không ghi đè phiên hiện tại. |
| S02 | Chặn lưu, giả lập đầy bộ nhớ và ghi đồng thời hai thẻ. | Có thông báo đúng trạng thái, đường xuất cứu hộ và tránh mất cập nhật. |
| S03 | Lưu việc ở nhánh A, chuyển B, tải lại, xuất và nhập ở hồ sơ khác. | Việc, ghi chú và thời điểm gắn đúng nhánh, không tự đổi giả định. |
| S04 | Ngắt mạng khi đang chơi, thử mở công cụ chưa tải rồi kết nối lại. | Giữ tiến độ đang có, báo phần tải thất bại, thử lại được. Đo riêng lần mở mới khi mất mạng. |

### Chạy lại kiểm tra hiện có

Dùng thư mục làm việc thử riêng với Chrome và phiên bản Node tương thích dự án. Bộ kiểm thử trình duyệt có ghi ảnh vào thư mục evidence. Chạy các lệnh sau từ gốc dự án.

~~~powershell
npm ci --no-audit --no-fund
npm run check
node tests/pages.mjs https://ngogiabao4work-coder.github.io/life-sandbox/
~~~

Lệnh cuối kiểm tra **bản công khai hiện hành**. Để kiểm tra bản dựng mới dưới thư mục con trước khi phát hành, chạy máy chủ xem trước ở cửa sổ riêng.

~~~powershell
node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4389 --strictPort --base=/life-sandbox/
~~~

Ở cửa sổ thứ hai, chạy lệnh dưới đây. Dừng máy chủ bằng Ctrl+C sau khi thử.

~~~powershell
node tests/pages.mjs http://127.0.0.1:4389/life-sandbox/
~~~

### Tái hiện các con số 4.0 từ mã nguồn

Chạy trên mốc mã đã ghi ở đầu tài liệu, từ PowerShell hỗ trợ UTF-8, Node 26 và phụ thuộc đã cài. Đoạn này dùng dữ liệu giả lập trong bộ nhớ. Cột tiền trong đầu ra thô tính bằng nghìn đồng.

~~~powershell
@'
import { parseLife, starter, routeNames } from './src/domain/biography.ts'
import { begin, advance } from './src/engine/lifetime.ts'
import { simulate } from './src/engine/prospects.ts'
import assert from 'node:assert/strict'

const demo = { ...starter(), month: '2026-12', seed: 1789 }
const origin = begin(demo, false)
for (const action of ['team', 'work', 'relax']) {
  const next = advance(demo, origin, action)
  console.log(action, next.cash, next.mind, next.ties[1].bond, next.inner.regret, next.skill)
}

const cases = [
  'Mình 28 tuổi, đã kết hôn. Mình đang phân vân giữa ở lại Hà Nội và chuyển vào Đà Nẵng.',
  'Mình 20 tuổi, có 15 triệu tiết kiệm. Mình đang phân vân giữa tiếp tục học và làm game.',
  'Mình chưa kết hôn và không sợ thất bại. Mình nên nghỉ việc hay tiếp tục làm ở đây?'
]
for (const text of cases) {
  const profile = parseLife(text, demo)
  const trial = { profile, origin: begin(profile, true), horizon: 12 }
  const ab = simulate({ ...trial, actions: ['pathA', 'pathB'] })
  const ba = simulate({ ...trial, actions: ['pathB', 'pathA'] })
  assert.deepEqual(ab, ba.reverse())
  console.log(profile.alternatives, profile.routes.map(i => routeNames[i]))
  console.log(profile.partner, profile.worry, profile.goal, JSON.stringify(ab))
}
'@ | node --input-type=module
~~~

Lưu mỗi kết quả kiểm thử với mã ca, commit, phiên bản luật, hạt giống, kích thước, thiết bị, trình duyệt, thao tác, kết quả mong đợi, kết quả thực tế và ảnh hoặc log. Khi sửa lỗi liên quan nhiều màn, chạy lại toàn bộ nhóm chịu tác động. Chẳng hạn sửa cách tính phí chuyển nhà cần kiểm lại xem trước, cây, dự báo, bản lưu và câu giải thích.

<a id="field"></a>

## 13. Cách kiểm chứng mốc 9/10

### Thử với người mới

Đây là kế hoạch nghiên cứu, **đang chờ thực địa**. Mục tiêu đợt đầu là 10 người chưa từng dùng Life Sandbox, có người ít dùng công nghệ, người chơi một tay, người dùng Android tầm trung và người dùng iPhone đời cũ. Ghi rõ mẫu máy và phiên bản hệ điều hành. Dùng câu chuyện giả lập, cho phép dừng bất kỳ lúc nào.

| Thời điểm | Yêu cầu đọc cho người thử | Cần ghi |
|---|---|---|
| 5 giây đầu | “Bạn nghĩ trang này giúp mình làm gì?” | Có nhận ra khả năng thử và đổi quyết định hay chỉ thấy một trò chơi có sẵn? |
| Hai phút đầu | “Bạn muốn thử học tiếp hay làm một dự án. Hãy tạo nhân vật theo tình huống này.” | Thời gian đến khi hai hướng đúng và có thể chọn. Ghi lần bấm nhầm hoặc cần giúp. |
| Sau lựa chọn đầu | “Bây giờ bạn muốn biết chuyện gì xảy ra nếu chọn hướng kia.” | Có tìm thấy đường quay lại, hiểu nhánh cũ vẫn còn và mở được so sánh? |
| Lúc xem kết quả | “Kể một điều bạn được, một điều phải đánh đổi và điều gì có thể làm kết quả khác đi.” | Đối chiếu câu trả lời với mốc thực. Ghi nhầm lẫn giữa dữ liệu trò chơi và dự đoán đời thật. |
| Ca hai thành phố | “Bạn có đủ căn cứ để chọn nơi sống chưa? Vì sao?” | Người thử có nhận ra chi phí và thu nhập hai nơi đang trùng nhau? |
| Cuối phiên | “Chọn một việc nhỏ để kiểm tra giả định trong tuần tới.” | Việc cụ thể, thời gian, cách tìm lại. Hỏi riêng điểm dễ dùng và điểm hữu ích từ 0 đến 10. |
| Phút 30 và ngày 7 | Để người tham gia tự quyết định tiếp tục. Nếu đồng ý phản hồi, hỏi họ đã thử việc gì. | Tách thời lượng tự chơi, ý định quay lại, thực tế quay lại, việc đã làm và lý do dừng. |

Đảo thứ tự hai câu chuyện và hai hướng giữa người thử. Người quan sát tránh chỉ tên nút. Nếu phải giúp, ghi đúng bước đã giúp và tính riêng kết quả có hỗ trợ. Với người bỏ cuộc, vẫn tính vào mẫu ban đầu. Giữ báo cáo tổng hợp, chỉ lưu thông tin được đồng ý cung cấp.

### Điều kiện đề xuất để gọi là đạt mục tiêu

- [ ] Không còn lỗi đã biết khiến hai điều kiện khác nhau bị âm thầm đồng nhất, kết quả trả sai nhánh, thiếu tiền bị che hoặc mất bản lưu trong bộ thử bắt buộc.
- [ ] Điểm đánh giá giao diện cùng thang mười tiêu chí đạt ít nhất 36/40. Có ảnh và phép đo đối chiếu trước/sau trên các màn đã nêu.
- [ ] Ít nhất 9 trong 10 người bắt đầu thử tự làm được cả bốn việc. Họ tạo cuộc đời trong hai phút đầu, sau đó rẽ nhánh, diễn giải đúng một đánh đổi và lưu một việc tuần này. Tính cả người bỏ cuộc và người cần trợ giúp trong mẫu 10 người ban đầu.
- [ ] Cả hai câu hỏi về độ dễ dùng và độ hữu ích có trung vị từ 9/10 trong đợt thử. Công bố số người trả lời, số điểm thấp và lý do, kể cả khi trung vị cao.
- [ ] Có kết quả đo trên Android và iPhone thật theo mục 9.3. Ghi rõ mẫu máy nào đạt và máy nào cần giảm đồ họa.
- [ ] Báo cáo riêng mức chơi tiếp tại phút 30 và việc áp dụng sau bảy ngày. Thiếu dữ liệu ghi “chờ thực địa”. Điểm đánh giá trong phiên không thay cho kết quả dài hạn.

Mười người là một vòng thử ban đầu. Khi báo cáo, nêu phạm vi đúng nhóm và thiết bị đã thử. Nếu có người chọn sai vì hiểu nhầm cách tính, lưu tình huống đã ẩn danh làm ca hồi quy và kiểm tra lại với người mới.

### Phiếu bàn giao sau mỗi vòng

| Hạng mục | Trạng thái lúc viết tài liệu | Bằng chứng cần bổ sung |
|---|---|---|
| Chạy web 4.0 | Đã thử bằng Chrome trên máy tính và cảm ứng mô phỏng | [Kịch bản web](tests/pages.mjs) và kích thước ở mục 2 |
| Mô hình 4.0 | Đã tái hiện ba ca A/B/C và kết quả tháng đầu của Minh | Mục 3, 7 và đoạn lệnh mục 12 |
| Sửa lỗi hiểu ý và định lượng | Đề xuất cho 4.1 | Kết quả D01–D04, M01–M05, ví dụ trước và sau |
| Giao diện, cây, tâm lý, cảnh và bản lưu | Đề xuất cho 4.1 | Kết quả U, T, P, G, S và ảnh các trạng thái |
| Hiệu năng trên máy thật | Chờ thiết bị | Nhật ký từng máy, thời gian khung, phản hồi và mức đồ họa |
| Độ dễ dùng, ích lợi và tác động lâu dài | Chờ thực địa | Phiếu quan sát, mẫu số, phản hồi sau bảy ngày và giới hạn của mẫu |

**Điểm bắt đầu khi tiếp tục dự án** là tái hiện D01 và D03 trên nhánh thử, viết phép kiểm bắt lỗi trước rồi sửa cách đọc câu và biểu mẫu xác nhận. Dùng ca B làm đối chứng để giữ những lựa chọn đã được nhận diện đúng. Sau đó nối dữ kiện riêng từng hướng vào mô hình và kiểm lại bằng bảng chuyển nhà ở mục 6.3.
