# Hệ thống web tích hợp AI hỗ trợ tra cứu quy chế học vụ & lập kế hoạch học tập 4 năm (CNTT K50 - HUSC)

Ứng dụng web tương tác chạy thuần trình duyệt (**HTML5, CSS3, Vanilla JavaScript ES6+**) dành cho sinh viên ngành **Công nghệ thông tin khóa 2026–2030 (K50) – Trường Đại học Khoa học, Đại học Huế (HUSC)**.

## Tính năng chính

1. **Tổng quan (Dashboard) & Thống kê tự động**
   - Theo dõi thời gian thực tiến độ tín chỉ (mục tiêu tối thiểu **127 TC** trên tổng lộ trình **44 học phần = 139 TC**), tín chỉ đang học, tín chỉ còn thiếu và **CPA tích lũy (Hệ 4 & Hệ 10)** kèm xếp loại học lực.
   - 2 biểu đồ trực quan (**Chart.js**): phân bổ tín chỉ qua 8 học kỳ và đường biến động **GPA qua các học kỳ**.
   - Cảnh báo thông minh cho 4 môn tiên quyết cốt lõi (`TIN2015`, `TIN3084`, `TIN3183`, `TIN3044`) và ngưỡng cảnh báo học vụ (`CPA < 2.00`).
2. **Lộ trình 4 năm & Nhập điểm từng học phần**
   - Đầy đủ 44 học phần từ Kỳ 1 đến Kỳ 8 kèm bộ lọc, tìm kiếm tiếng Việt không dấu và đổi trạng thái 1 chạm (`Chưa học` / `Đang học` / `Đã qua`).
   - Ô nhập điểm hệ 10 trực tiếp, tự động quy đổi thang 8 bậc (`A, B+, B, C+, C, D+, D, F`) sang hệ 4 và tự chuyển sang `Đã qua` khi đạt từ `4.0` trở lên.
   - Tùy chọn môn cụ thể cho `Tự chọn 1` (Kỳ 4), `Tự chọn 2` (Kỳ 5) và chuyển đổi phương án Kỳ 8 giữa **Khóa luận (`TIN4019` – 10 TC)** hoặc **3 Chuyên đề tốt nghiệp (`TIN4054 + TIN4713 + TIN4723` – 10 TC)**.
3. **Công cụ tính GPA / CPA & Mô phỏng mục tiêu**
   - Tự đồng bộ bảng tổng kết GPA từng học kỳ & CPA toàn khóa.
   - Chế độ giả lập **What-if Calculator** và công cụ tính điểm trung bình tối thiểu cần đạt cho mục tiêu bằng *Khá (2.50)*, *Giỏi (3.20)*, *Xuất sắc (3.60)*.
4. **Quản lý Thời khóa biểu (TKB) thông minh**
   - Lưới lịch tuần Thứ 2 – Chủ nhật theo buổi Sáng / Chiều / Tối, chọn nhanh từ các môn đang học, nút **Tạo TKB mẫu Kỳ 1** và tự động phát hiện, chặn trùng khung tiết.
5. **Trợ lý AI (Gemini API) & Cẩm nang Quy chế**
   - Đồng bộ toàn bộ ngữ cảnh thực tế (tín chỉ, CPA, môn điểm thấp, môn tiên quyết và Thời khóa biểu) gửi kèm `systemInstruction` tới Google Gemini API (tự động chuyển mô hình dự phòng khi máy chủ quá tải `503`), kèm **Chế độ Demo Offline** khi chưa nhập API Key.
   - Cẩm nang 3 định hướng chuyên ngành (*Web / Phần mềm*, *AI / Khoa học Dữ liệu*, *Mạng / An toàn thông tin*) có nút áp dụng 1 chạm, 3 nguyên tắc vàng ra trường đúng hạn/sớm 3.5 năm và bảng quy chế tín chỉ HUSC.
6. **Hệ thống Thông báo Thông minh (Notification System)**
   - **Trung tâm Thông báo** trên Header với biểu tượng quả chuông, huy hiệu đỏ đếm số tin chưa đọc, phân loại màu/icon (*Lịch học*, *Cảnh báo học vụ*, *Deadline*, *Thành tích*), đánh dấu tất cả đã đọc và xóa từng tin.
   - **Smart Alerts tự động:** Đọc ngày/giờ thiết bị nhắc lịch học hôm nay và cảnh báo trước giờ vào lớp 15–30 phút; cảnh báo CPA `< 2.0`, môn điểm `F` (`< 4.0`), 4 môn tiên quyết; chúc mừng các cột mốc **50%**, **80%**, **127 TC**.
   - **Nhắc nhở cá nhân:** Tự tạo Deadline / Lịch thi kèm mức độ ưu tiên và bộ đếm ngược thời gian thực lưu trong `localStorage`.
   - **Toast Popup & Web Notification API:** Thông báo trượt góc dưới phải cho mọi thao tác và nút gạt **Bật thông báo trình duyệt** (`Notification.requestPermission()`).
7. **Lưu trữ & Giao diện**
   - Tự động lưu toàn bộ dữ liệu học tập, nhắc nhở và khóa API vào `localStorage`; hỗ trợ xuất/nhập sao lưu `.json`, khôi phục mặc định và chuyển đổi **Dark Mode / Light Mode**.

## Hướng dẫn mở chạy

- **Chạy trực tiếp trên máy:** Tải mã nguồn về và mở tệp `index.html` bằng trình duyệt web bất kỳ (Chrome, Edge, Firefox) — không cần cài Node.js hay bước build nào.
- **Chạy trực tuyến:** Deploy trực tiếp bằng **GitHub Pages** từ nhánh `main` (thư mục gốc `/`).

## Hướng dẫn cấu hình Gemini API Key

1. Truy cập [Google AI Studio (aistudio.google.com/apikey)](https://aistudio.google.com/apikey) và đăng nhập bằng tài khoản Google.
2. Nhấn **Create API key** và sao chép khóa bắt đầu bằng `AIza...`.
3. Trên giao diện web, nhấn nút **Cài đặt Gemini API** ở góc trên bên phải, dán khóa vào ô nhập và bấm **Lưu cài đặt**.

> **Bảo mật:** API Key chỉ được lưu cục bộ trong `localStorage` trên trình duyệt của người dùng, hoàn toàn không được hardcode trong mã nguồn và không đưa vào tệp sao lưu `.json`.

## Cấu trúc tệp

```text
├── index.html   # Giao diện & cấu trúc 5 phân hệ chức năng
├── style.css    # Hệ thống thiết kế HUSC, Dark/Light Mode & Responsive
├── script.js    # Dữ liệu 44 học phần K50, logic GPA/TKB, biểu đồ & Gemini AI
├── .gitignore   # Loại trừ tệp nhạy cảm và tệp hệ thống
└── README.md    # Tài liệu giới thiệu & hướng dẫn sử dụng
```
