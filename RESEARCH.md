# Life Sandbox · đối chiếu và bộ thử thực địa

Ngày kiểm tra nguồn 21/12/2026. Windows 11, Node 26.13 đọc nội dung công khai qua HTTPS. Bốn README tại revision ghim, hai trang demo HTML và bốn trang tài liệu trả HTTP 200. Giới hạn quyền ở tài liệu công khai. Phiên bản trang động theo ngày truy cập. Các gói trả phí, số liệu thao tác của đối thủ và hiệu quả 7 ngày đều chưa đo. Trạng thái của cả tám dòng là **theo tài liệu**, chưa có kết luận thắng, hòa hoặc thua trên người thực hiện. Dùng nguyên tắc thiết kế, mã và đồ họa của Life Sandbox tự xây.

| Chuẩn và nguồn | Tác vụ chung cần đo | Bài chuyển sang hành động | Mức đã thực hiện ở Life Sandbox và khoảng trống |
|---|---|---|---|
| [Crossroad · 64117b1b733b69417740e2d4afbfd9d39869c0d2](https://github.com/rayhankhilji/crossroad/tree/64117b1b733b69417740e2d4afbfd9d39869c0d2) · [demo](https://rayhankhilji.github.io/crossroad/) | Phân bố tiền hai lựa chọn cùng biến cố | Truy ngưỡng lương và chốt 7 ngày | Có ghép cặp, ngưỡng hòa vốn, lịch, một biến cố ngắn hạn và biến động lương chung mỗi năm. Chưa xét nhiều giai đoạn nghề nghiệp |
| [Decision Simulator · 14f4aa152c4e630776dbdefd598322d6e423a001](https://github.com/berkguzeyer/decision-simulator/tree/14f4aa152c4e630776dbdefd598322d6e423a001) | So tiền và thời gian A/B | Đổi ưu tiên rồi chọn lịch hợp lệ | Điều kiện cứng và trọng số tiền / giờ trống, tiêu chí nghề nghiệp khác cần khai báo thủ công |
| [LifeSim Monte Carlo · d76db7ec032f319e5a4abb7ebbb49147b78d0ee0](https://github.com/ahmedibu777/lifesim-montecarlo/tree/d76db7ec032f319e5a4abb7ebbb49147b78d0ee0) | Chạy lặp với seed, so chênh | Lần đến lịch xấu, điều chỉnh ca | Có thống kê ghép cặp, lời giải thích cục bộ. Chưa đo tỷ lệ hiểu đúng |
| [Life OS · 942a8ec9a72436d8d61953fb0f4fed622fb16a96](https://github.com/sachinai1981-web/life-os-life-simulator/tree/942a8ec9a72436d8d61953fb0f4fed622fb16a96) · [demo](https://sachinai1981-web.github.io/life-os-life-simulator/) | So lịch sử với dự kiến | Chốt, bổ sung muộn, thử tuần tới | Thử tuần tổng hợp bằng dữ liệu giả, cần chuỗi thật để hiệu chỉnh |
| [ProjectionLab Compare](https://projectionlab.com/help/compare) | So chênh theo kỳ | Tìm tháng âm và khoản cần bù | Sổ thu chi, lương hòa vốn, tiền thuê tối đa và số ca ít nhất để số dư không âm tại từng giao dịch, với ca cùng đơn giá. Chưa xét thuế hay lạm phát |
| [RealLives · MIT Solve 95942](https://solve.mit.edu/solutions/95942) | Xem hệ quả qua nhân vật | Chỉ buổi đầu khác rồi sửa | Cùng đồng hồ, góc nhìn và chuyển nhánh, chờ kiểm tra ghi nhớ |
| [Shovel](https://shovelapp.io/) | Tìm đủ giờ liên tục trước hạn | Mất buổi và đổi ca | Có hai hạn, đi lại và dự phòng. Ca bắt đầu ở đầu khoảng đã nhập. Chưa đo phút chỉnh tay |
| [FuturaEngine](https://www.futuraengine.com/ai-life-simulator) | Thử kịch bản theo giả định | Xuất lịch và đặt ngưỡng dừng | Có thẻ thử, ICS và nhật ký. Chưa đo theo dõi 7 ngày |
| Lịch cá nhân + bảng tính | 128 giờ trừ 3 giờ mỗi ca | Đặt từng khối rồi sửa lịch | Đã tính tay và vét cạn trong tests/math.test.ts. Thời gian người dùng với lịch thật chưa đo |

## Hướng dẫn người điều phối

Chỉ triển khai sau khi có phép. R1 mời 5–8 sinh viên / người mới đi làm tự nguyện, dùng mã giả. Cho làm quen 90 giây trên ví dụ, 5 phút cho so sánh riêng. Ghi thời gian, thao tác, lần trợ giúp, từ gây nhầm, lỗi, thời điểm bỏ dở. Với tính năng ngoài hỗ trợ ghi “không áp dụng”, thiếu quyền truy cập ghi “chưa đo”. Chấm theo cùng dữ liệu đầu vào và cùng thời lượng. Mỗi người chỉ làm một quyết định đủ điều kiện đầu tiên cho chỉ số chính.

**Lời mời đồng ý** — Tôi đồng ý tự nguyện thử công cụ lập lịch. Tôi hiểu mục đích là kiểm tra cách ra quyết định và theo dõi trong 7 ngày. Tôi có thể dừng, bỏ qua câu hỏi hoặc yêu cầu xóa dữ liệu theo mã của mình. Nhóm thử chỉ lưu tại máy mã giả, câu trả lời, thời gian, kết quả và lý do điều chỉnh. Thời hạn xóa và đầu mối liên hệ do người tổ chức điền trước khi mời. Bằng chứng bổ sung và đợt theo dõi 4–8 tuần cần đồng ý riêng.

Mã ____ · ngày ____ · đầu mối ____ · xóa ngày ____ · đồng ý tham gia □ · bằng chứng bổ sung □ · theo dõi dài □

**Bài 1** — “Bạn cần hoàn thành 60 giờ đồ án, có 8 giờ dự phòng và cần ít nhất 2,4 triệu. Bạn chọn lịch nào? Vì sao? Nếu mất thứ Bảy tuần 3, kế hoạch còn làm được gì? Bạn cần đổi tối thiểu bao nhiêu ca để giữ điều kiện? Việc đầu tiên bạn thực hiện tuần này là gì?”

**Bài 2** — Cùng lịch tuần, công 120.000 ₫, 57 giờ bài, giữ 8 giờ và 2,4 triệu. Mất 3 giờ Chủ nhật tuần 4. Đổi bao nhiêu ca nếu đang nhận tối đa? Đặt một buổi cụ thể. **Bài 3** — Mất sáng thứ Bảy, công 120.000 ₫, 60 giờ bài. Giữ 8 giờ dự phòng còn đạt 2,4 triệu không?

**Phiếu chấm riêng** — Bài 1 A và C hợp lệ, C thu thêm 600.000 ₫ và giảm dự phòng 12 giờ. C sau sốc còn 4 giờ, bỏ một ca chỉ đạt 7, hai ca đạt 10. Bài 2 trước sốc 21 ca, sau sốc 20, đủ 2,4 triệu. Bài 3 tối đa 18 ca, thiếu 240.000 ₫. Ghi một điểm cho từng điều kiện đúng, nhận diện đúng nguyên nhân, nói đúng cách hiểu tỷ lệ mô phỏng và đặt được việc có ngày, giờ, thời lượng, kết quả. Hỏi lại sau 24 giờ.

R2 dùng ghép cặp, đảo thứ tự công cụ và bộ số giữa hai nhóm. Tách thử loại tính năng bằng cùng đề và che một phần mỗi lượt (bảng thay cảnh, ẩn giải thích, tự tìm thay bộ giải, ẩn gợi ý). Hỏi “Buổi nào bị mất?”, “Vì sao vẫn kịp bài nhưng hụt dự phòng?”, “Em sẽ đổi ca nào?”. So thời gian tới đáp án hợp lệ đầu tiên, gán 600 giây nếu thất bại. Ngưỡng chính mỗi dòng là giảm ≥20%, cận dưới khoảng 95% ghép cặp sau điều chỉnh Holm phải đạt ngưỡng và lỗi quan trọng không tăng. Theo dõi tỷ lệ tự làm ≥90%, hiểu đánh đổi ≥85%, phân biệt mô hình với ngoài đời ≥90%.

R3 dùng hai nhóm song song ngẫu nhiên, cùng hỗ trợ và nhắc, đánh giá ngày 7. Mẫu số gồm toàn bộ người bắt đầu. Tử số cần đồng thời quyết định hợp lệ hoặc xử lý đúng xung đột, nêu đánh đổi và giả định, đặt việc cụ thể có tiêu chí, xác nhận hoàn thành hoặc chỉnh hợp lý có thời điểm và kết quả. Người im lặng là chưa xác minh. Tách chỉnh hợp lệ, hoàn thành nguyên lịch, tự báo và bằng chứng khác. So chênh lệch tỷ lệ và khoảng 95% Newcombe, yêu cầu cận dưới ≥10 điểm phần trăm. Trước R2/R3 chốt cỡ mẫu từ đường cơ sở R1, phương sai cặp, mức cải thiện, hao hụt, alpha 0,05 và công suất 80%, có xét nhiều phép so. Chốt tiêu chí trước khi mở dữ liệu.

R4 theo thứ tự thời gian 4–8 tuần. Ghi độ phủ và MAE trên tuần chưa thấy so với tuần trước, trung vị 4 tuần, dự kiến gốc. Báo sai lệch có dấu, tỷ lệ rơi trong khoảng, thời gian nhập và nhóm lịch thất thường. Chỉ bật hiệu chỉnh mặc định khi đủ bằng chứng ổn định. Chờ dữ liệu cho R1–R4.

Mẫu bảng nhập trống ở research.csv. Chạy node scripts/score.mjs research.csv để đếm chỉ số chính theo nhóm và số thiếu. Thống kê mô tả, bước suy luận và phân tích nhóm cần thực hiện theo kế hoạch đã đăng ký.
