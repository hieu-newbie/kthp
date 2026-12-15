# Hệ thống web tích hợp AI hỗ trợ tra cứu quy chế học vụ & lập kế hoạch học tập 4 năm (CNTT K50 - HUSC)

Ứng dụng web tương tác chạy thuần trình duyệt (**HTML5, CSS3, Vanilla JavaScript ES6+**) dành cho sinh viên ngành **Công nghệ thông tin khóa 2026–2030 (K50) – Trường Đại học Khoa học, Đại học Huế (HUSC)**, hỗ trợ mở rộng linh hoạt cho các khóa học khác (`K48`, `K49`, `K51`, hồ sơ tùy chỉnh).

## Tính năng chính

1. **Tổng quan (Dashboard), Hôm nay học gì, Điều kiện tốt nghiệp & Đa hồ sơ Khóa học**
   - Theo dõi thời gian thực tiến độ tín chỉ (mục tiêu mặc định **127 TC** trên tổng lộ trình chuẩn **44 học phần = 139 TC**), tín chỉ đang học, tín chỉ còn thiếu và **CPA tích lũy (Hệ 4 & Hệ 10)** kèm xếp loại học lực.
   - **Thẻ tóm tắt "Hôm nay học gì?" (Today Widget):** Hiển thị nhanh lịch học trong ngày kèm trạng thái (*Đang học*, *Sắp vào học*, *Đã xong*) và bộ đếm ngược thời gian thực ngay trên Dashboard.
   - **Checklist Điều kiện tốt nghiệp (5 tiêu chí):** Theo dõi đồng bộ Tiến độ tín chỉ & CPA ≥ 2.00 cùng 4 điều kiện bắt buộc: *Giáo dục Thể chất (GDTC)*, *Giáo dục Quốc phòng – An ninh (GDQP-AN)*, *Chuẩn đầu ra Ngoại ngữ (B1 / Aptis ESOL / TOEIC)* và *Điểm rèn luyện toàn khóa* (tự động xếp loại và tính `%` sẵn sàng tốt nghiệp).
   - **Bộ chuyển đổi Khóa / Hồ sơ học tập:** Mặc định *CNTT K50 (2026–2030)*, hỗ trợ chuyển nhanh sang *K48*, *K49*, *K51* hoặc tạo hồ sơ tùy chỉnh với mục tiêu tín chỉ riêng biệt.
   - 2 biểu đồ trực quan (**Chart.js**): phân bổ tín chỉ qua các học kỳ và đường biến động **GPA qua các học kỳ**.
   - Cảnh báo thông minh cho 4 môn tiên quyết cốt lõi (`TIN2015`, `TIN3084`, `TIN3183`, `TIN3044`) và ngưỡng cảnh báo học vụ (`CPA < 2.00`).

2. **Lộ trình 4 năm, Nhập điểm kiểu Excel, Kỳ Hè, Học cải thiện, Sơ đồ Tiên quyết & CRUD Học phần**
   - Đầy đủ 44 học phần chuẩn từ **Kỳ 1 đến Kỳ 8** cùng 3 **Học kỳ Hè** (`Hè Năm 1`, `Hè Năm 2`, `Hè Năm 3`) giúp chuyển nhanh các học phần *Lý luận chính trị (`LLCT...`)*, *Toán (`TOA...`)* hoặc môn bất kỳ để học vượt/giảm tải.
   - **Sửa điểm nhanh kiểu Excel (Inline Keyboard Navigation):** Nhấn `Enter` hoặc mũi tên `↑` / `↓` ngay trong ô nhập điểm để tự lưu và chuyển tiêu điểm (focus + bôi đen) sang ô điểm môn kế tiếp/trước đó không cần dùng chuột.
   - **Học lại / Học cải thiện:** Ghi nhận nhiều lần thi (lần 1, lần 2, lần 3...) vào lịch sử điểm, tự động **lấy điểm cao nhất** tính vào CPA, hiển thị badge tiến trình (VD: `5.0 → 8.5`) và cảnh báo theo quy chế tín chỉ (vượt ngưỡng `5%` tín chỉ học lại/cải thiện ảnh hưởng hạng bằng Giỏi/Xuất sắc).
   - **Sơ đồ phụ thuộc môn học (Prerequisite Map):** Trực quan hóa các chuỗi tiên quyết cốt lõi (`TIN2015 → TIN2022 → TIN3084/TIN3073 → TIN4124 → TIN4019`, `TIN3183 → TIN3044 → TIN3093 → TIN4103`, Toán → AI, Mạng → ATTT) với màu trạng thái tự động (*Xanh lá – Đã qua*, *Vàng – Đang học*, *Đỏ – Đang bị khóa cảnh báo*).
   - **Tự thêm / Sửa / Xóa học phần:** Cho phép thêm học phần mới hoặc chỉnh sửa Mã HP, Tên môn, Số TC, Học kỳ, Loại học phần trực tiếp để dùng cho nhiều khóa/ngành khác nhau.
   - Tùy chọn môn cụ thể cho `Tự chọn 1` (Kỳ 4), `Tự chọn 2` (Kỳ 5) và chuyển đổi phương án Kỳ 8 giữa **Khóa luận (`TIN4019` – 10 TC)** hoặc **3 Chuyên đề tốt nghiệp (`TIN4054 + TIN4713 + TIN4723` – 10 TC)**.

3. **Công cụ tính GPA / CPA & Mô phỏng mục tiêu**
   - Tự đồng bộ bảng tổng kết GPA từng học kỳ (bao gồm cả Học kỳ Hè) & CPA toàn khóa theo thang 8 bậc (`A, B+, B, C+, C, D+, D, F`).
   - Chế độ giả lập **What-if Calculator** và công cụ tính điểm trung bình tối thiểu cần đạt cho mục tiêu bằng *Khá (2.50)*, *Giỏi (3.20)*, *Xuất sắc (3.60)*.

4. **Quản lý Thời khóa biểu (TKB) nâng cao & Xuất Excel (`.xlsx`)**
   - **Chế độ "Hôm nay học gì?" (Today View / Widget):** Tự nhận diện thứ & giờ thiết bị, highlight nổi bật cột ngày hôm nay trên lưới TKB, đánh dấu tiết *Đang học* / *Sắp vào học* và hiển thị thẻ đếm ngược trực tiếp (VD: *"Còn 15 phút nữa vào Tiết 6 — Phòng E202"*).
   - **Kéo-thả (HTML5 Drag & Drop) & Nhân bản (Duplicate):** Kéo thả trực tiếp thẻ môn học sang Thứ/Buổi khác trên lưới TKB (tự động kiểm tra và chặn nếu trùng lịch); nút **Nhân bản** trên từng thẻ giúp sao chép nhanh buổi Lý thuyết sang buổi Thực hành rồi chỉ cần đổi thứ/phòng.
   - **Gắn lịch thi & Đếm ngược ngay trên thẻ môn:** Gắn ngày thi Giữa kỳ / Cuối kỳ trực tiếp trên từng thẻ TKB, hiển thị badge đếm ngược nổi bật (VD: `Còn 5 ngày thi GK`, tự chuyển sang **màu đỏ** khi còn ≤ 3 ngày) và đồng bộ hai chiều lên chuông Thông báo.
   - **Lọc theo tuần học:** Hỗ trợ *Cả kỳ (Tuần 1–15)*, *Khoảng tuần tùy chọn*, *Tuần chẵn*, *Tuần lẻ* cùng bộ chọn **"Xem theo Tuần thứ..."** và kiểm tra trùng lịch đồng thời theo **Thứ + Tiết + Tuần học**.
   - **Xuất Thời khóa biểu ra Excel (`.xlsx`):** Tích hợp **SheetJS (`xlsx.full.min.js`)** tải xuống tệp `Thoi_khoa_bieu_HUSC.xlsx` gồm 2 sheet: **`Lưới TKB`** và **`Danh sách chi tiết`**.

5. **Thao tác nhanh & Phím tắt (Productivity)**
   - **Tìm kiếm nhanh toàn cục (Command Palette — `Ctrl+K`):** Nhấn `Ctrl+K` hoặc nút kính lúp trên Header để tìm nhanh mã/tên học phần (VD: `TIN3084`), chuyển tab (`mở TKB`, `GPA`, `AI`) hoặc thực thi lệnh nhanh (`tính mục tiêu Giỏi`, `xuất Excel`, `đổi Dark Mode`) bằng phím mũi tên `↑`/`↓`, `Enter`, `Esc`.
   - **Hoàn tác / Làm lại (Undo / Redo — `Ctrl+Z` / `Ctrl+Y`):** Lưu tối đa **20 bước lịch sử trạng thái** cho mọi thao tác quan trọng (sửa điểm, đổi trạng thái, đánh dấu cả kỳ Đã qua, kéo-thả/xóa TKB, khôi phục mặc định...), đi kèm nút **Hoàn tác** nhỏ gọn trên Header và nút **Hoàn tác** ngay trên Toast Popup.
   - **Chống xung đột phím tắt:** Tự động bỏ qua phím tắt toàn cục khi người dùng đang gõ chữ trong ô chat AI, ô tìm kiếm hoặc hộp thoại nhập liệu.

6. **Trợ lý AI (Gemini API) & Cẩm nang Quy chế**
   - Đồng bộ toàn bộ ngữ cảnh thực tế (hồ sơ khóa, tín chỉ, CPA, môn học cải thiện, điều kiện tốt nghiệp, môn tiên quyết, Thời khóa biểu theo tuần và deadline) gửi kèm `systemInstruction` tới Google Gemini API (tự động chuyển mô hình dự phòng khi máy chủ quá tải `503`), kèm **Chế độ Demo Offline** khi chưa nhập API Key.
   - Cẩm nang 3 định hướng chuyên ngành (*Web / Phần mềm*, *AI / Khoa học Dữ liệu*, *Mạng / An toàn thông tin*) có nút áp dụng 1 chạm, 3 nguyên tắc vàng ra trường đúng hạn/sớm 3.5 năm và bảng quy chế tín chỉ HUSC.

7. **Hệ thống Thông báo Thông minh, Lưu trữ & Giao diện**
   - **Trung tâm Thông báo** trên Header (quả chuông + huy hiệu đỏ), Smart Alerts tự động, đồng bộ 2 chiều Deadline bài tập & lịch thi, Toast Popup (kèm nút Hoàn tác) và nút gạt **Bật thông báo trình duyệt** (`Web Notification API`).
   - Tự động lưu toàn bộ dữ liệu vào `localStorage`; hỗ trợ xuất/nhập sao lưu `.json`, khôi phục mặc định và chuyển đổi **Dark Mode / Light Mode** tối ưu trên Laptop lẫn Điện thoại.

## Hướng dẫn mở chạy

- **Chạy trực tiếp trên máy:** Tải mã nguồn về và mở tệp `index.html` bằng trình duyệt web bất kỳ (Chrome, Edge, Firefox) — không cần cài Node.js hay bước build nào.
- **Chạy trực tuyến:** Deploy trực tiếp bằng **GitHub Pages** từ nhánh `main` (thư mục gốc `/`).

## Hướng dẫn cấu hình Gemini API Key

1. Truy cập [Google AI Studio (aistudio.google.com/apikey)](https://aistudio.google.com/apikey) và đăng nhập bằng tài khoản Google.
2. Nhấn **Create API key** và sao chép khóa bắt đầu bằng `AIza...`.
3. Trên giao diện web, nhấn nút **Gemini API** ở góc trên bên phải, dán khóa vào ô nhập và bấm **Lưu cài đặt**.

> **Bảo mật:** API Key chỉ được lưu cục bộ trong `localStorage` trên trình duyệt của người dùng, hoàn toàn không được hardcode trong mã nguồn và không đưa vào tệp sao lưu `.json`.

## Cấu trúc tệp

```text
├── index.html   # Giao diện 5 phân hệ chức năng, Today Widget, Command Palette & các Modal
├── style.css    # Hệ thống thiết kế HUSC, Dark/Light Mode, Sơ đồ tiên quyết & Responsive
├── script.js    # Dữ liệu đa khóa/44 học phần, Undo/Redo, Ctrl+K, Kéo-thả TKB, SheetJS & Gemini AI
├── .gitignore   # Loại trừ tệp nhạy cảm và tệp hệ thống
└── README.md    # Tài liệu giới thiệu & hướng dẫn sử dụng
```
