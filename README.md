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

2. **Lộ trình 4 năm, Lọc môn cần cứu, Hover chuỗi tiên quyết, Nhập điểm kiểu Excel & Học kỳ Hè**
   - Đầy đủ 44 học phần chuẩn từ **Kỳ 1 đến Kỳ 8** cùng 3 **Học kỳ Hè** (`Hè Năm 1`, `Hè Năm 2`, `Hè Năm 3`) giúp chuyển nhanh các học phần *Lý luận chính trị (`LLCT...`)*, *Toán (`TOA...`)* hoặc môn bất kỳ để học vượt/giảm tải.
   - **Gắn nhãn & Lọc nhanh "Môn cần cứu (D, D+, C)" (Low-Grade Rescue Filter):** Nút lọc 1 chạm kèm badge đếm số môn có điểm từ `4.0` đến `6.4`; tự động gắn nhãn `Cần cải thiện`, tính chính xác mức tăng CPA $\Delta\text{CPA} = \frac{(4.0 - \text{GPA}_4) \times \text{TC}}{\text{Tổng TC đã tính điểm}}$ nếu cải thiện lên `8.5 (A)`, kèm nút **"Thử cải thiện"** nạp thẳng vào công cụ giả lập What-if.
   - **Highlight chuỗi môn tiên quyết khi Hover (Interactive Dependency Chain):** Rê chuột vào bất kỳ học phần nào trên lộ trình sẽ tự động làm nổi bật toàn bộ các môn **được mở khóa ở các kỳ sau** (*"Mở khóa từ [Mã HP]"*) lẫn **môn tiên quyết đứng trước** (*"Tiên quyết cho [Mã HP]"*) và làm mờ nhẹ (`opacity: 0.45`) các môn không liên quan.
   - **Sửa điểm nhanh kiểu Excel (Inline Keyboard Navigation):** Nhấn `Enter` hoặc mũi tên `↑` / `↓` ngay trong ô nhập điểm để tự lưu và chuyển tiêu điểm (focus + bôi đen) sang ô điểm môn kế tiếp/trước đó.
   - **Học lại / Học cải thiện:** Ghi nhận nhiều lần thi vào lịch sử điểm, tự động **lấy điểm cao nhất** tính CPA, hiển thị badge tiến trình (`5.0 → 8.5`) và cảnh báo vượt ngưỡng quy chế `5%`.
   - **Sơ đồ phụ thuộc môn học (Prerequisite Map) & CRUD học phần:** Xem cây tiên quyết trực quan có tô màu trạng thái, tự thêm/sửa/xóa học phần, chọn môn `Tự chọn 1`/`Tự chọn 2` và chuyển đổi phương án Kỳ 8 (**Khóa luận 10 TC** vs **3 Chuyên đề TN 10 TC**).

3. **Công cụ tính GPA / CPA & Mô phỏng mục tiêu**
   - Tự đồng bộ bảng tổng kết GPA từng học kỳ (bao gồm cả Học kỳ Hè) & CPA toàn khóa theo thang 8 bậc (`A, B+, B, C+, C, D+, D, F`).
   - Chế độ giả lập **What-if Calculator** (hỗ trợ cả chế độ mô phỏng **học cải thiện điểm** giữ nguyên tổng tín chỉ) và công cụ tính điểm trung bình tối thiểu cần đạt cho mục tiêu bằng *Khá (2.50)*, *Giỏi (3.20)*, *Xuất sắc (3.60)*.

4. **Quản lý Thời khóa biểu (TKB) nâng cao, Xuất Excel (`.xlsx`) & Chia sẻ Link / Mã QR**
   - **Chế độ "Hôm nay học gì?" (Today View / Widget):** Tự nhận diện thứ & giờ thiết bị, highlight nổi bật cột ngày hôm nay trên lưới TKB, đánh dấu tiết *Đang học* / *Sắp vào học* và hiển thị bộ đếm ngược trực tiếp.
   - **Kéo-thả (HTML5 Drag & Drop) & Nhân bản (Duplicate):** Kéo thả thẻ môn học sang Thứ/Buổi khác (tự động kiểm tra và chặn nếu trùng lịch); nút **Nhân bản** trên từng thẻ sao chép nhanh buổi Lý thuyết → Thực hành.
   - **Gắn lịch thi & Đếm ngược ngay trên thẻ môn:** Gắn ngày thi Giữa kỳ / Cuối kỳ trực tiếp trên thẻ TKB, hiển thị badge đếm ngược nổi bật (chuyển **màu đỏ** khi còn ≤ 3 ngày) và đồng bộ hai chiều lên chuông Thông báo.
   - **Lọc theo tuần học & Xuất Excel (`.xlsx`):** Hỗ trợ *Cả kỳ (1–15)*, *Khoảng tuần*, *Tuần chẵn/lẻ*, kiểm tra trùng đồng thời **Thứ + Tiết + Tuần** và xuất tệp `Thoi_khoa_bieu_HUSC.xlsx` (2 sheet bằng **SheetJS**).
   - **Chia sẻ Lộ trình / TKB qua Link hoặc Mã QR (URL Hash Encoding):** Nén JSON trực tiếp vào URL hash (`#share=tkb:...` hoặc `#share=all:...`) bằng **LZ-String** và tạo mã QR sắc nét bằng **QRCodeJS** (kèm nút **Sao chép Link** & **Tải ảnh QR `.png`**). Khi mở link/quét QR, hệ thống hiển thị hộp thoại xác nhận cho phép **Xem thử an toàn** (không ghi đè dữ liệu cũ) hoặc **Nhập đè** (có hỗ trợ Hoàn tác `Ctrl+Z`) rồi tự xóa hash trên thanh địa chỉ.

5. **Thao tác nhanh, Phím tắt & Chế độ riêng tư (Privacy Blur)**
   - **Chế độ riêng tư (Privacy Blur):** Nút biểu tượng **Con mắt (`Eye` / `Eye-off`)** trên Header lưu trạng thái vào `localStorage`, làm mờ (`blur(6px)`) toàn bộ CPA, xếp loại, điểm từng môn, bảng GPA, biểu đồ GPA và What-if — trong khi giữ nguyên tên môn, số tín chỉ và Thời khóa biểu rõ nét để dễ chiếu màn hình hoặc chia sẻ ảnh.
   - **Tìm kiếm nhanh toàn cục (Command Palette — `Ctrl+K`):** Tìm nhanh mã/tên học phần (`TIN3084`), chuyển tab (`mở TKB`, `GPA`, `AI`) hoặc thực thi lệnh (`tính mục tiêu Giỏi`, `xuất Excel`, `Privacy Blur`, `Chia sẻ QR`, `đổi Dark Mode`).
   - **Hoàn tác / Làm lại (Undo / Redo — `Ctrl+Z` / `Ctrl+Y`):** Lưu tối đa **20 bước lịch sử trạng thái**, đi kèm nút **Hoàn tác** trên Header và trên Toast Popup; tự động tránh xung đột khi đang gõ chữ trong ô chat AI hoặc ô tìm kiếm.

6. **Trợ lý AI (Gemini API), Thông báo Thông minh & Cẩm nang Quy chế**
   - Đồng bộ toàn bộ ngữ cảnh thực tế gửi kèm `systemInstruction` tới Google Gemini API (tự chuyển mô hình dự phòng khi quá tải `503`), kèm **Chế độ Demo Offline** khi chưa nhập API Key.
   - **Trung tâm Thông báo** trên Header (quả chuông + huy hiệu đỏ), Smart Alerts tự động, đồng bộ 2 chiều Deadline & lịch thi, Toast Popup và nút gạt **Bật thông báo trình duyệt** (`Web Notification API`).
   - Cẩm nang 3 định hướng chuyên ngành (*Web / Phần mềm*, *AI / Khoa học Dữ liệu*, *Mạng / An toàn thông tin*), 3 nguyên tắc vàng ra trường đúng hạn/sớm 3.5 năm, tự lưu `localStorage`, xuất/nhập `.json` và chuyển đổi **Dark Mode / Light Mode** đáp ứng mượt trên Laptop và Điện thoại.

## Hướng dẫn mở chạy

- **Chạy trực tiếp trên máy:** Tải mã nguồn về và mở tệp `index.html` bằng trình duyệt web bất kỳ (Chrome, Edge, Firefox) — không cần cài Node.js hay bước build nào.
- **Chạy trực tuyến:** Deploy trực tiếp bằng **GitHub Pages** từ nhánh `main` (thư mục gốc `/`).

## Hướng dẫn cấu hình Gemini API Key

1. Truy cập [Google AI Studio (aistudio.google.com/apikey)](https://aistudio.google.com/apikey) và đăng nhập bằng tài khoản Google.
2. Nhấn **Create API key** và sao chép khóa bắt đầu bằng `AIza...`.
3. Trên giao diện web, nhấn nút **Gemini API** ở góc trên bên phải, dán khóa vào ô nhập và bấm **Lưu cài đặt**.

> **Bảo mật:** API Key chỉ được lưu cục bộ trong `localStorage` trên trình duyệt của người dùng, hoàn toàn không được hardcode trong mã nguồn, không đưa vào tệp sao lưu `.json` và không đưa vào Link/Mã QR chia sẻ.

## Cấu trúc tệp

```text
├── index.html   # Giao diện 5 phân hệ, Today Widget, Command Palette, Privacy & Share/QR Modals
├── style.css    # Hệ thống thiết kế HUSC, Dark/Light Mode, Privacy Blur, Hover Chain & Responsive
├── script.js    # 44 học phần K50, Lọc môn cần cứu, Hover tiên quyết, Undo/Redo, Ctrl+K, LZ-String/QR, SheetJS & Gemini AI
├── .gitignore   # Loại trừ tệp nhạy cảm và tệp hệ thống
└── README.md    # Tài liệu giới thiệu & hướng dẫn sử dụng
```
