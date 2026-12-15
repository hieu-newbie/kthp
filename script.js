/* ==========================================================================
   HUSC IT K50 — Hệ thống Lộ trình 4 năm, GPA/CPA, TKB & Trợ lý Quy chế AI
   Pure Vanilla JavaScript (ES6+) — No frameworks / build tools
   ========================================================================== */

(() => {
  'use strict';

  /* ========================================================================
     1. DỮ LIỆU CỐT LÕI (TRÍCH XUẤT ĐẦY ĐỦ TỪ 3 SHEET EXCEL CNTT K50 HUSC)
     ======================================================================== */

  const GRADUATION_TARGET = 127;
  const TOTAL_ROADMAP_CREDITS = 139;
  const CORE_PREREQUISITES = ['TIN2015', 'TIN3084', 'TIN3183', 'TIN3044'];

  const STORAGE_KEYS = {
    STATE: 'husc_cntt_k50_state_v1',
    API_KEY: 'husc_cntt_k50_gemini_api_key',
    MODEL: 'husc_cntt_k50_gemini_model',
    THEME: 'husc_cntt_k50_theme'
  };

  const VALID_MODELS = ['gemini-4-hydrogen', 'gemini-3.5-flash-lite', 'gemini-3.8-flash'];
  const DEFAULT_MODEL = 'gemini-4-hydrogen';

  // Sheet 1: Thông số tổng quan & Mục tiêu trọng tâm 8 học kỳ (Năm 1 – Năm 4)
  const SEMESTER_OVERVIEW = [
    {
      hocKy: 'Kỳ 1',
      namHoc: 'Năm 1',
      soMonBB: 5,
      soMonTC: 0,
      tongMon: 5,
      tongTC: 17,
      tcTichLuy: 17,
      mucTieu: 'Nền tảng lập trình cơ bản, toán đại số, mạng & giao diện Web (Đã ĐK)'
    },
    {
      hocKy: 'Kỳ 2',
      namHoc: 'Năm 1',
      soMonBB: 7,
      soMonTC: 0,
      tongMon: 7,
      tongTC: 18,
      tcTichLuy: 35,
      mucTieu: 'Hoàn thiện toán nền tảng (Giải tích, Toán rời rạc) làm tiền đề năm 2'
    },
    {
      hocKy: 'Kỳ 3',
      namHoc: 'Năm 2',
      soMonBB: 7,
      soMonTC: 0,
      tongMon: 7,
      tongTC: 19,
      tcTichLuy: 54,
      mucTieu: 'Kỳ bản lề: Nắm vững Thuật toán, OOP & CSDL để mở môn chuyên ngành'
    },
    {
      hocKy: 'Kỳ 4',
      namHoc: 'Năm 2',
      soMonBB: 6,
      soMonTC: 1,
      tongMon: 7,
      tongTC: 19,
      tcTichLuy: 73,
      mucTieu: 'Hoàn thành hầu hết Lý luận chính trị; tập nghiên cứu qua Niên luận'
    },
    {
      hocKy: 'Kỳ 5',
      namHoc: 'Năm 3',
      soMonBB: 5,
      soMonTC: 1,
      tongMon: 6,
      tongTC: 18,
      tcTichLuy: 91,
      mucTieu: 'Chốt môn đại cương cuối cùng; bước vào chuyên sâu AI, Data, Security'
    },
    {
      hocKy: 'Kỳ 6',
      namHoc: 'Năm 3',
      soMonBB: 5,
      soMonTC: 0,
      tongMon: 5,
      tongTC: 17,
      tcTichLuy: 108,
      mucTieu: 'Tập trung làm đồ án nhóm thực tế & quy trình sản xuất phần mềm'
    },
    {
      hocKy: 'Kỳ 7',
      namHoc: 'Năm 4',
      soMonBB: 5,
      soMonTC: 0,
      tongMon: 5,
      tongTC: 17,
      tcTichLuy: 125,
      mucTieu: 'Hoàn tất các đồ án chuyên ngành cuối; chuẩn bị CV đi thực tập'
    },
    {
      hocKy: 'Kỳ 8',
      namHoc: 'Năm 4',
      soMonBB: 1,
      soMonTC: 1,
      tongMon: 2,
      tongTC: 14,
      tcTichLuy: 139,
      mucTieu: 'Thực tập tại doanh nghiệp & làm Khóa luận / Chuyên đề tốt nghiệp'
    }
  ];

  // Sheet 2: Danh sách đầy đủ 44 học phần chi tiết (Kỳ 1 -> Kỳ 8)
  const INITIAL_COURSES = [
    // ===== KỲ 1 (Năm 1) — 5 môn, 17 TC — Mặc định: Đang học =====
    {
      id: 1,
      namHoc: 'Năm 1',
      hocKy: 'Kỳ 1',
      maHP: 'TIN2015',
      tenHP: 'Ngôn ngữ lập trình',
      loaiHP: 'Bắt buộc',
      soTC: 5,
      trangThai: 'Đang học',
      diemHe10: null,
      ghiChu: 'Môn nền tảng quan trọng (5 TC)'
    },
    {
      id: 2,
      namHoc: 'Năm 1',
      hocKy: 'Kỳ 1',
      maHP: 'PDT1053',
      tenHP: 'Nhập môn công nghệ số, trí tuệ nhân tạo và ứng dụng',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Đang học',
      diemHe10: null,
      ghiChu: 'Đại cương công nghệ'
    },
    {
      id: 3,
      namHoc: 'Năm 1',
      hocKy: 'Kỳ 1',
      maHP: 'TIN3123',
      tenHP: 'Mạng máy tính',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Đang học',
      diemHe10: null,
      ghiChu: 'Cơ sở mạng'
    },
    {
      id: 4,
      namHoc: 'Năm 1',
      hocKy: 'Kỳ 1',
      maHP: 'TIN3173',
      tenHP: 'Lập trình Front - End',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Đang học',
      diemHe10: null,
      ghiChu: 'Cơ sở lập trình giao diện Web'
    },
    {
      id: 5,
      namHoc: 'Năm 1',
      hocKy: 'Kỳ 1',
      maHP: 'TOA1023',
      tenHP: 'Đại số tuyến tính',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Đang học',
      diemHe10: null,
      ghiChu: 'Toán nền tảng cho AI & Đồ họa'
    },

    // ===== KỲ 2 (Năm 1) — 7 môn, 18 TC =====
    {
      id: 6,
      namHoc: 'Năm 1',
      hocKy: 'Kỳ 2',
      maHP: 'TIN2022',
      tenHP: 'Kỹ thuật lập trình',
      loaiHP: 'Bắt buộc',
      soTC: 2,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Nâng cao tư duy lập trình sau TIN2015'
    },
    {
      id: 7,
      namHoc: 'Năm 1',
      hocKy: 'Kỳ 2',
      maHP: 'TIN2053',
      tenHP: 'Nền tảng hệ thống máy tính',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Kiến thức phần cứng & hệ thống'
    },
    {
      id: 8,
      namHoc: 'Năm 1',
      hocKy: 'Kỳ 2',
      maHP: 'TOA1053',
      tenHP: 'Giải tích',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Toán nền tảng'
    },
    {
      id: 9,
      namHoc: 'Năm 1',
      hocKy: 'Kỳ 2',
      maHP: 'TIN3023',
      tenHP: 'Toán học rời rạc',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Tiền đề cho Cấu trúc dữ liệu & Thuật toán'
    },
    {
      id: 10,
      namHoc: 'Năm 1',
      hocKy: 'Kỳ 2',
      maHP: 'LLCTTH3',
      tenHP: 'Triết học Mác - Lênin',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Lý luận chính trị (có thể học hè nếu cần)'
    },
    {
      id: 11,
      namHoc: 'Năm 1',
      hocKy: 'Kỳ 2',
      maHP: 'PDT1063',
      tenHP: 'Kỹ năng mềm, khởi nghiệp đổi mới sáng tạo',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Đại cương kỹ năng'
    },
    {
      id: 12,
      namHoc: 'Năm 1',
      hocKy: 'Kỳ 2',
      maHP: 'CTR1041',
      tenHP: 'Quyền con người',
      loaiHP: 'Bắt buộc',
      soTC: 1,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Môn 1 tín chỉ nhẹ nhàng'
    },

    // ===== KỲ 3 (Năm 2) — 7 môn, 19 TC =====
    {
      id: 13,
      namHoc: 'Năm 2',
      hocKy: 'Kỳ 3',
      maHP: 'TIN3084',
      tenHP: 'Cấu trúc dữ liệu và thuật toán',
      loaiHP: 'Bắt buộc',
      soTC: 4,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Môn cốt lõi, ưu tiên học chắc (4 TC)'
    },
    {
      id: 14,
      namHoc: 'Năm 2',
      hocKy: 'Kỳ 3',
      maHP: 'TIN3073',
      tenHP: 'Lập trình hướng đối tượng',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Nền tảng phát triển phần mềm'
    },
    {
      id: 15,
      namHoc: 'Năm 2',
      hocKy: 'Kỳ 3',
      maHP: 'TIN3183',
      tenHP: 'Cơ sở dữ liệu',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Tiền đề cho Hệ quản trị CSDL'
    },
    {
      id: 16,
      namHoc: 'Năm 2',
      hocKy: 'Kỳ 3',
      maHP: 'TOA2023',
      tenHP: 'Xác suất thống kê',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Tiền đề cho Khai phá dữ liệu & AI'
    },
    {
      id: 17,
      namHoc: 'Năm 2',
      hocKy: 'Kỳ 3',
      maHP: 'LLCTKT2',
      tenHP: 'Kinh tế chính trị Mác - Lênin',
      loaiHP: 'Bắt buộc',
      soTC: 2,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Lý luận chính trị'
    },
    {
      id: 18,
      namHoc: 'Năm 2',
      hocKy: 'Kỳ 3',
      maHP: 'LUA1012',
      tenHP: 'Pháp luật Việt Nam đại cương',
      loaiHP: 'Bắt buộc',
      soTC: 2,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Đại cương'
    },
    {
      id: 19,
      namHoc: 'Năm 2',
      hocKy: 'Kỳ 3',
      maHP: 'MTR1022',
      tenHP: 'Giáo dục môi trường đại cương',
      loaiHP: 'Bắt buộc',
      soTC: 2,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Đại cương'
    },

    // ===== KỲ 4 (Năm 2) — 7 môn, 19 TC =====
    {
      id: 20,
      namHoc: 'Năm 2',
      hocKy: 'Kỳ 4',
      maHP: 'TIN3044',
      tenHP: 'Hệ quản trị cơ sở dữ liệu',
      loaiHP: 'Bắt buộc',
      soTC: 4,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Học tiếp nối sau TIN3183 (4 TC)'
    },
    {
      id: 21,
      namHoc: 'Năm 2',
      hocKy: 'Kỳ 4',
      maHP: 'TIN3093',
      tenHP: 'Phân tích và thiết kế các hệ thống thông tin',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Chuẩn bị cho các đồ án phần mềm'
    },
    {
      id: 22,
      namHoc: 'Năm 2',
      hocKy: 'Kỳ 4',
      maHP: 'TIN4223',
      tenHP: 'Hệ điều hành LINUX',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Cần thiết cho Mạng, Cloud, ATTT'
    },
    {
      id: 23,
      namHoc: 'Năm 2',
      hocKy: 'Kỳ 4',
      maHP: 'TIN3142',
      tenHP: 'Thực tập viết niên luận',
      loaiHP: 'Bắt buộc',
      soTC: 2,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Làm quen nghiên cứu & viết báo cáo'
    },
    {
      id: 24,
      namHoc: 'Năm 2',
      hocKy: 'Kỳ 4',
      maHP: 'LLCTXH2',
      tenHP: 'Chủ nghĩa xã hội khoa học',
      loaiHP: 'Bắt buộc',
      soTC: 2,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Lý luận chính trị'
    },
    {
      id: 25,
      namHoc: 'Năm 2',
      hocKy: 'Kỳ 4',
      maHP: 'LLCTLS2',
      tenHP: 'Lịch sử Đảng Cộng sản Việt Nam',
      loaiHP: 'Bắt buộc',
      soTC: 2,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Lý luận chính trị'
    },
    {
      id: 26,
      namHoc: 'Năm 2',
      hocKy: 'Kỳ 4',
      maHP: 'Tự chọn 1',
      tenHP: 'Môn tự chọn cơ sở (VD: TIN4613 Lập trình Web / TIN4063 Mã nguồn mở)',
      loaiHP: 'Tự chọn',
      soTC: 3,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Chọn theo định hướng ở mục AI & Quy chế'
    },

    // ===== KỲ 5 (Năm 3) — 6 môn, 18 TC =====
    {
      id: 27,
      namHoc: 'Năm 3',
      hocKy: 'Kỳ 5',
      maHP: 'TIN4663',
      tenHP: 'Trí tuệ nhân tạo',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Môn chuyên ngành AI'
    },
    {
      id: 28,
      namHoc: 'Năm 3',
      hocKy: 'Kỳ 5',
      maHP: 'TIN4103',
      tenHP: 'Khai phá dữ liệu',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Môn chuyên ngành Dữ liệu'
    },
    {
      id: 29,
      namHoc: 'Năm 3',
      hocKy: 'Kỳ 5',
      maHP: 'TIN6014',
      tenHP: 'Nhập môn an ninh mạng',
      loaiHP: 'Bắt buộc',
      soTC: 4,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Cơ sở An toàn thông tin (4 TC)'
    },
    {
      id: 30,
      namHoc: 'Năm 3',
      hocKy: 'Kỳ 5',
      maHP: 'TIN4023',
      tenHP: 'Phân tích kiến trúc và thiết kế mạng',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Chuyên sâu mạng máy tính'
    },
    {
      id: 31,
      namHoc: 'Năm 3',
      hocKy: 'Kỳ 5',
      maHP: 'LLCTTT2',
      tenHP: 'Tư tưởng Hồ Chí Minh',
      loaiHP: 'Bắt buộc',
      soTC: 2,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Hoàn tất khối Lý luận chính trị'
    },
    {
      id: 32,
      namHoc: 'Năm 3',
      hocKy: 'Kỳ 5',
      maHP: 'Tự chọn 2',
      tenHP: 'Môn tự chọn hướng (VD: TIN4623 Học máy / TIN4253 Mẫu thiết kế)',
      loaiHP: 'Tự chọn',
      soTC: 3,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Chọn theo định hướng ở mục AI & Quy chế'
    },

    // ===== KỲ 6 (Năm 3) — 5 môn, 17 TC =====
    {
      id: 33,
      namHoc: 'Năm 3',
      hocKy: 'Kỳ 6',
      maHP: 'TIN4133',
      tenHP: 'Quản trị dự án phần mềm',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Quy trình & quản lý dự án CNTT'
    },
    {
      id: 34,
      namHoc: 'Năm 3',
      hocKy: 'Kỳ 6',
      maHP: 'TIN4183',
      tenHP: 'Kiểm định phần mềm',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Kiểm thử & đảm bảo chất lượng'
    },
    {
      id: 35,
      namHoc: 'Năm 3',
      hocKy: 'Kỳ 6',
      maHP: 'TIN4124',
      tenHP: 'Đồ án công nghệ phần mềm',
      loaiHP: 'Bắt buộc',
      soTC: 4,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Đồ án nhóm thực tế (4 TC)'
    },
    {
      id: 36,
      namHoc: 'Năm 3',
      hocKy: 'Kỳ 6',
      maHP: 'TIN4114',
      tenHP: 'Thiết kế và triển khai ứng dụng IoT',
      loaiHP: 'Bắt buộc',
      soTC: 4,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Đồ án/ứng dụng IoT (4 TC)'
    },
    {
      id: 37,
      namHoc: 'Năm 3',
      hocKy: 'Kỳ 6',
      maHP: 'TIN4643',
      tenHP: 'Thị giác máy tính (hoặc TIN4993 - Học sâu hiện đại)',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Chuyên sâu AI (tùy hướng chuyên ngành)'
    },

    // ===== KỲ 7 (Năm 4) — 5 môn, 17 TC =====
    {
      id: 38,
      namHoc: 'Năm 4',
      hocKy: 'Kỳ 7',
      maHP: 'TIN4134',
      tenHP: 'Đồ án trí tuệ nhân tạo',
      loaiHP: 'Bắt buộc',
      soTC: 4,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Đồ án chuyên ngành AI (4 TC)'
    },
    {
      id: 39,
      namHoc: 'Năm 4',
      hocKy: 'Kỳ 7',
      maHP: 'TIN4144',
      tenHP: 'An ninh mạng nâng cao',
      loaiHP: 'Bắt buộc',
      soTC: 4,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Chuyên sâu bảo mật (4 TC)'
    },
    {
      id: 40,
      namHoc: 'Năm 4',
      hocKy: 'Kỳ 7',
      maHP: 'TIN4563',
      tenHP: 'Dự án mạng máy tính và truyền thông dữ liệu',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Dự án thực tế mạng'
    },
    {
      id: 41,
      namHoc: 'Năm 4',
      hocKy: 'Kỳ 7',
      maHP: 'TIN4823',
      tenHP: 'Đồ án an toàn thông tin',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Đồ án chuyên ngành ATTT'
    },
    {
      id: 42,
      namHoc: 'Năm 4',
      hocKy: 'Kỳ 7',
      maHP: 'TIN4763',
      tenHP: 'Phân tích mã độc (hoặc TIN4773 - Kiểm thử xâm nhập)',
      loaiHP: 'Bắt buộc',
      soTC: 3,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Chuyên sâu ATTT (tùy hướng chuyên ngành)'
    },

    // ===== KỲ 8 (Năm 4) — 2 môn, 14 TC =====
    {
      id: 43,
      namHoc: 'Năm 4',
      hocKy: 'Kỳ 8',
      maHP: 'TIN4014',
      tenHP: 'Thực tập tốt nghiệp',
      loaiHP: 'Bắt buộc',
      soTC: 4,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: 'Thực tập tại doanh nghiệp (4 TC)'
    },
    {
      id: 44,
      namHoc: 'Năm 4',
      hocKy: 'Kỳ 8',
      maHP: 'TIN4019',
      tenHP: 'Khóa luận tốt nghiệp (hoặc 3 Chuyên đề TN: TIN4054 + TIN4713 + TIN4723)',
      loaiHP: 'Tự chọn',
      soTC: 10,
      trangThai: 'Chưa học',
      diemHe10: null,
      ghiChu: '10 TC tốt nghiệp để ra trường đúng hạn'
    }
  ];

  // Sheet 3: 3 Định hướng nghề nghiệp & 13 Môn tự chọn gợi ý
  const CAREER_TRACKS = [
    {
      id: 'web',
      name: 'Web / Phát triển Phần mềm',
      shortName: 'Web & Phần mềm',
      icon: 'code-2',
      className: 'track-web',
      description: 'Xây dựng nền tảng Full-stack, Backend API, Mobile App và kiến trúc phần mềm sạch.',
      defaultElective1: 'TIN4613',
      defaultElective2: 'TIN4253',
      electives: [
        { maHP: 'TIN4613', tenHP: 'Lập trình ứng dụng Web', soTC: 3, lyDo: 'Nền tảng Full-stack / Backend thực tế' },
        { maHP: 'TIN4483', tenHP: 'Xây dựng ứng dụng với .NET Framework', soTC: 3, lyDo: 'Phổ biến tại nhiều doanh nghiệp phần mềm' },
        { maHP: 'TIN4893', tenHP: 'Thiết kế và xây dựng API', soTC: 3, lyDo: 'Kỹ năng cốt lõi cho Backend & Microservices' },
        { maHP: 'TIN4903', tenHP: 'Lập trình ứng dụng di động', soTC: 3, lyDo: 'Mở rộng sang mảng Mobile (Android/iOS/Flutter)' },
        { maHP: 'TIN4253', tenHP: 'Mẫu thiết kế', soTC: 3, lyDo: 'Viết code sạch, dễ bảo trì & vượt phỏng vấn' }
      ]
    },
    {
      id: 'ai',
      name: 'AI / Khoa học Dữ liệu',
      shortName: 'AI & Khoa học Dữ liệu',
      icon: 'brain-circuit',
      className: 'track-ai',
      description: 'Chuyên sâu Machine Learning, xử lý ngôn ngữ tự nhiên (LLM), Thị giác máy tính & Big Data.',
      defaultElective1: 'TIN4623',
      defaultElective2: 'TIN4633',
      electives: [
        { maHP: 'TIN4623', tenHP: 'Học máy', soTC: 3, lyDo: 'Môn nền tảng bắt buộc phải biết nếu theo AI' },
        { maHP: 'TIN4633', tenHP: 'Xử lý ngôn ngữ tự nhiên', soTC: 3, lyDo: 'Ứng dụng cho Chatbot, LLM, phân tích văn bản' },
        { maHP: 'TIN4213', tenHP: 'Xử lý ảnh số', soTC: 3, lyDo: 'Bổ trợ trực tiếp cho Thị giác máy tính' },
        { maHP: 'TIN4943', tenHP: 'Xử lý dữ liệu lớn', soTC: 3, lyDo: 'Kỹ năng Data Engineering (Big Data)' }
      ]
    },
    {
      id: 'sec',
      name: 'Mạng / An toàn thông tin',
      shortName: 'Mạng & ATTT',
      icon: 'shield-check',
      className: 'track-sec',
      description: 'Phòng thủ hệ thống, bảo mật ứng dụng Web (OWASP), lập trình an toàn và hạ tầng Cloud / DevOps.',
      defaultElective1: 'TIN3193',
      defaultElective2: 'TIN4803',
      electives: [
        { maHP: 'TIN3193', tenHP: 'Lập trình an toàn', soTC: 3, lyDo: 'Phòng chống lỗ hổng ngay từ khâu viết code' },
        { maHP: 'TIN4513', tenHP: 'Bảo mật thông tin', soTC: 3, lyDo: 'Kiến thức cốt lõi về mã hóa & bảo vệ hệ thống' },
        { maHP: 'TIN4803', tenHP: 'Bảo mật Web', soTC: 3, lyDo: 'Thực chiến tìm & vá lỗi OWASP Top 10' },
        { maHP: 'TIN4933', tenHP: 'Điện toán đám mây', soTC: 3, lyDo: 'Xu hướng hạ tầng Cloud / DevOps hiện đại' }
      ]
    }
  ];

  const ELECTIVE_CATALOG = new Map();
  CAREER_TRACKS.forEach((track) => {
    track.electives.forEach((item) => {
      ELECTIVE_CATALOG.set(item.maHP, { ...item, trackId: track.id, trackName: track.name });
    });
  });

  // Sheet 3: 3 Nguyên tắc vàng
  const GOLDEN_PRINCIPLES = [
    {
      stt: 1,
      title: 'Ưu tiên môn tiên quyết & tín chỉ lớn',
      action:
        'Không để nợ TIN2015 (5 TC), TIN3084 (4 TC), TIN3183 (3 TC), TIN3044 (4 TC) vì đây là điều kiện mở khóa hàng loạt đồ án năm 3–4.',
      tags: ['TIN2015 (5 TC)', 'TIN3084 (4 TC)', 'TIN3183 (3 TC)', 'TIN3044 (4 TC)']
    },
    {
      stt: 2,
      title: 'Tận dụng Học kỳ hè (năm 1 & năm 2)',
      action:
        'Đăng ký học vượt 1–2 môn Lý luận chính trị (LLCT...) hoặc Toán (TOA...) vào kỳ hè để giảm tải năm 3–4 xuống 12–14 TC/kỳ hoặc tốt nghiệp sớm 3.5 năm.',
      tags: ['LLCTTH3', 'LLCTKT2', 'LLCTXH2', 'LLCTLS2', 'TOA1053', 'TOA2023']
    },
    {
      stt: 3,
      title: 'Lựa chọn tốt nghiệp linh hoạt ở Kỳ 8',
      action:
        'Nếu GPA tốt và có đề tài nghiên cứu, chọn Khóa luận tốt nghiệp TIN4019 (10 TC). Nếu muốn đi làm sớm, có thể học 3 Chuyên đề tốt nghiệp (TIN4054 + TIN4713 + TIN4723 = 10 TC).',
      tags: ['TIN4019 (10 TC)', 'TIN4054 (4 TC)', 'TIN4713 (3 TC)', 'TIN4723 (3 TC)']
    }
  ];

  // Tùy chọn tốt nghiệp Kỳ 8
  const CAPSTONE_CONFIG = {
    thesis: {
      maHP: 'TIN4019',
      tenHP: 'Khóa luận tốt nghiệp',
      soTC: 10,
      ghiChu: 'Phù hợp sinh viên có GPA tốt & đề tài nghiên cứu/ứng dụng chuyên sâu (10 TC)',
      summary: 'Khóa luận tốt nghiệp 10 tín chỉ — thực hiện nghiên cứu & bảo vệ trước Hội đồng Khoa CNTT.'
    },
    topics: {
      maHP: 'TIN4054 + TIN4713 + TIN4723',
      tenHP: '3 Chuyên đề tốt nghiệp thay thế Khóa luận',
      soTC: 10,
      ghiChu: 'Linh hoạt cho sinh viên đi làm sớm: TIN4054 (4 TC) + TIN4713 (3 TC) + TIN4723 (3 TC) = 10 TC',
      summary: 'Thay thế Khóa luận bằng 3 Chuyên đề tốt nghiệp tổng cộng 10 tín chỉ:',
      breakdown: [
        { code: 'TIN4054', label: 'Chuyên đề tốt nghiệp 1', credits: 4 },
        { code: 'TIN4713', label: 'Chuyên đề tốt nghiệp 2', credits: 3 },
        { code: 'TIN4723', label: 'Chuyên đề tốt nghiệp 3', credits: 3 }
      ]
    }
  };

  // Cấu hình khung tiết & buổi cho Thời khóa biểu (Tiết 1–12)
  const DAY_LABELS = {
    2: 'Thứ 2',
    3: 'Thứ 3',
    4: 'Thứ 4',
    5: 'Thứ 5',
    6: 'Thứ 6',
    7: 'Thứ 7',
    8: 'Chủ nhật'
  };

  const PERIOD_TIMES = {
    1: { start: '07:00', end: '07:50' },
    2: { start: '07:55', end: '08:45' },
    3: { start: '08:50', end: '09:40' },
    4: { start: '09:50', end: '10:40' },
    5: { start: '10:45', end: '11:35' },
    6: { start: '13:00', end: '13:50' },
    7: { start: '13:55', end: '14:45' },
    8: { start: '14:50', end: '15:40' },
    9: { start: '15:50', end: '16:40' },
    10: { start: '16:45', end: '17:35' },
    11: { start: '18:00', end: '18:50' },
    12: { start: '18:55', end: '19:45' }
  };

  const TIMETABLE_SESSIONS = [
    { key: 'morning', label: 'Buổi Sáng', range: 'Tiết 1 – 5', time: '07:00 – 11:35', min: 1, max: 5 },
    { key: 'afternoon', label: 'Buổi Chiều', range: 'Tiết 6 – 10', time: '13:00 – 17:35', min: 6, max: 10 },
    { key: 'evening', label: 'Buổi Tối', range: 'Tiết 11 – 12', time: '18:00 – 19:45', min: 11, max: 12 }
  ];

  const VALID_COLORS = ['blue', 'emerald', 'violet', 'amber', 'rose', 'cyan'];

  const SAMPLE_KY1_TIMETABLE = [
    {
      id: 'sample-1',
      maHP: 'TIN2015',
      tenHP: 'Ngôn ngữ lập trình (Lý thuyết)',
      day: 2,
      startPeriod: 1,
      endPeriod: 3,
      room: 'E302',
      lecturer: 'TS. Nguyễn Hoàng Hà',
      color: 'blue'
    },
    {
      id: 'sample-2',
      maHP: 'TOA1023',
      tenHP: 'Đại số tuyến tính',
      day: 2,
      startPeriod: 6,
      endPeriod: 8,
      room: 'B204',
      lecturer: 'ThS. Trần Minh Khoa',
      color: 'amber'
    },
    {
      id: 'sample-3',
      maHP: 'TIN3173',
      tenHP: 'Lập trình Front - End',
      day: 3,
      startPeriod: 1,
      endPeriod: 3,
      room: 'Lab 2 - Nhà G',
      lecturer: 'ThS. Lê Quốc Bảo',
      color: 'emerald'
    },
    {
      id: 'sample-4',
      maHP: 'PDT1053',
      tenHP: 'Nhập môn công nghệ số, AI & ứng dụng',
      day: 4,
      startPeriod: 2,
      endPeriod: 4,
      room: 'C301',
      lecturer: 'TS. Phạm Thị Thu Hà',
      color: 'violet'
    },
    {
      id: 'sample-5',
      maHP: 'TIN2015',
      tenHP: 'Ngôn ngữ lập trình (Thực hành Lab)',
      day: 5,
      startPeriod: 6,
      endPeriod: 8,
      room: 'Lab 1 - Nhà G',
      lecturer: 'TS. Nguyễn Hoàng Hà',
      color: 'blue'
    },
    {
      id: 'sample-6',
      maHP: 'TIN3123',
      tenHP: 'Mạng máy tính',
      day: 6,
      startPeriod: 1,
      endPeriod: 3,
      room: 'E401',
      lecturer: 'ThS. Võ Đình Trung',
      color: 'cyan'
    }
  ];

  const SAMPLE_KY1_SCORES = {
    1: 8.6, // TIN2015 (5 TC) -> A (4.0)
    2: 8.2, // PDT1053 (3 TC) -> B+ (3.5)
    3: 7.4, // TIN3123 (3 TC) -> B (3.0)
    4: 8.8, // TIN3173 (3 TC) -> A (4.0)
    5: 6.8  // TOA1023 (3 TC) -> C+ (2.5)
  };

  /* ========================================================================
     2. QUY ĐỔI THANG ĐIỂM 8 BẬC & XẾP LOẠI HỌC LỰC
     ======================================================================== */

  function convertScore10(rawScore) {
    if (rawScore === null || rawScore === undefined || rawScore === '') return null;
    const num = Number(rawScore);
    if (!Number.isFinite(num)) return null;
    const s = Math.round(Math.min(10, Math.max(0, num)) * 10) / 10;

    if (s >= 8.5) return { score10: s, letter: 'A', gpa4: 4.0, cls: 'grade-a', passed: true };
    if (s >= 8.0) return { score10: s, letter: 'B+', gpa4: 3.5, cls: 'grade-bp', passed: true };
    if (s >= 7.0) return { score10: s, letter: 'B', gpa4: 3.0, cls: 'grade-b', passed: true };
    if (s >= 6.5) return { score10: s, letter: 'C+', gpa4: 2.5, cls: 'grade-cp', passed: true };
    if (s >= 5.5) return { score10: s, letter: 'C', gpa4: 2.0, cls: 'grade-c', passed: true };
    if (s >= 5.0) return { score10: s, letter: 'D+', gpa4: 1.5, cls: 'grade-dp', passed: true };
    if (s >= 4.0) return { score10: s, letter: 'D', gpa4: 1.0, cls: 'grade-d', passed: true };
    return { score10: s, letter: 'F', gpa4: 0.0, cls: 'grade-f', passed: false };
  }

  function getAcademicRank(cpa4) {
    if (cpa4 === null || cpa4 === undefined || !Number.isFinite(cpa4)) {
      return { label: 'Chưa có điểm', cls: 'rank-none' };
    }
    if (cpa4 >= 3.6) return { label: 'Xuất sắc', cls: 'rank-xs' };
    if (cpa4 >= 3.2) return { label: 'Giỏi', cls: 'rank-gioi' };
    if (cpa4 >= 2.5) return { label: 'Khá', cls: 'rank-kha' };
    if (cpa4 >= 2.0) return { label: 'Trung bình', cls: 'rank-tb' };
    return { label: 'Yếu (Cảnh báo)', cls: 'rank-yeu' };
  }

  function describeRequiredGpa4(reqGpa) {
    if (reqGpa >= 3.85) return 'hầu hết toàn điểm A (8.5+)';
    if (reqGpa >= 3.5) return 'đa số điểm A và B+ (từ 8.0+)';
    if (reqGpa >= 3.0) return 'chủ yếu điểm B và B+ (từ 7.0–8.4)';
    if (reqGpa >= 2.5) return 'trung bình mức C+ và B (từ 6.5+)';
    if (reqGpa >= 2.0) return 'duy trì mức C trở lên (từ 5.5+)';
    return 'chỉ cần đạt qua môn ổn định (từ D+ / C trở lên)';
  }

  /* ========================================================================
     3. QUẢN LÝ TRẠNG THÁI & LƯU TRỮ LOCALSTORAGE
     ======================================================================== */

  function createDefaultState() {
    const statuses = {};
    const scores = {};
    INITIAL_COURSES.forEach((c) => {
      statuses[c.id] = c.trangThai;
      scores[c.id] = null;
    });
    return {
      statuses,
      scores, // { [courseId]: number | null }
      electives: { 26: '', 32: '' },
      capstoneMode: 'thesis',
      activeTrack: '',
      timetable: [], // Array of schedule entries
      reminders: [], // [{ id, title, dueAt, priority, done, createdAt }]
      notifications: {
        readIds: [],
        dismissedIds: [],
        unlockedMilestones: [],
        pushedBrowserIds: [],
        browserNotifEnabled: false
      },
      updatedAt: new Date().toISOString()
    };
  }

  function sanitizeReminders(rawList) {
    if (!Array.isArray(rawList)) return [];
    return rawList
      .filter((r) => r && typeof r === 'object' && r.title && r.dueAt)
      .map((r, idx) => ({
        id: String(r.id || `rem-${Date.now()}-${idx}`),
        title: String(r.title).trim().slice(0, 120),
        dueAt: String(r.dueAt),
        priority: ['high', 'medium', 'low'].includes(r.priority) ? r.priority : 'medium',
        done: Boolean(r.done),
        createdAt: r.createdAt || new Date().toISOString()
      }));
  }

  function sanitizeNotifications(rawObj) {
    const base = {
      readIds: [],
      dismissedIds: [],
      unlockedMilestones: [],
      pushedBrowserIds: [],
      browserNotifEnabled: false
    };
    if (!rawObj || typeof rawObj !== 'object') return base;
    return {
      readIds: Array.isArray(rawObj.readIds) ? rawObj.readIds.map(String).slice(-120) : [],
      dismissedIds: Array.isArray(rawObj.dismissedIds) ? rawObj.dismissedIds.map(String).slice(-120) : [],
      unlockedMilestones: Array.isArray(rawObj.unlockedMilestones) ? rawObj.unlockedMilestones.map(String) : [],
      pushedBrowserIds: Array.isArray(rawObj.pushedBrowserIds) ? rawObj.pushedBrowserIds.map(String).slice(-120) : [],
      browserNotifEnabled: Boolean(rawObj.browserNotifEnabled)
    };
  }

  function sanitizeTimetable(rawList) {
    if (!Array.isArray(rawList)) return [];
    return rawList
      .filter((item) => item && typeof item === 'object')
      .map((item, idx) => {
        const day = Number(item.day);
        const sp = Number(item.startPeriod);
        const ep = Number(item.endPeriod);
        const validDay = day >= 2 && day <= 8 ? day : 2;
        const validStart = sp >= 1 && sp <= 12 ? sp : 1;
        const validEnd = ep >= validStart && ep <= 12 ? ep : validStart;
        return {
          id: String(item.id || `tt-${Date.now()}-${idx}`),
          maHP: String(item.maHP || '').trim().slice(0, 24),
          tenHP: String(item.tenHP || 'Học phần').trim().slice(0, 120),
          day: validDay,
          startPeriod: validStart,
          endPeriod: validEnd,
          room: String(item.room || '').trim().slice(0, 50),
          lecturer: String(item.lecturer || '').trim().slice(0, 80),
          color: VALID_COLORS.includes(item.color) ? item.color : 'blue'
        };
      });
  }

  function loadState() {
    const fallback = createDefaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.STATE);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return fallback;

      const merged = createDefaultState();
      if (parsed.statuses && typeof parsed.statuses === 'object') {
        INITIAL_COURSES.forEach((c) => {
          const st = parsed.statuses[c.id];
          if (st === 'Chưa học' || st === 'Đang học' || st === 'Đã qua') {
            merged.statuses[c.id] = st;
          }
        });
      }
      if (parsed.scores && typeof parsed.scores === 'object') {
        INITIAL_COURSES.forEach((c) => {
          const conv = convertScore10(parsed.scores[c.id]);
          merged.scores[c.id] = conv ? conv.score10 : null;
        });
      }
      if (parsed.electives && typeof parsed.electives === 'object') {
        if (typeof parsed.electives[26] === 'string' && (parsed.electives[26] === '' || ELECTIVE_CATALOG.has(parsed.electives[26]))) {
          merged.electives[26] = parsed.electives[26];
        }
        if (typeof parsed.electives[32] === 'string' && (parsed.electives[32] === '' || ELECTIVE_CATALOG.has(parsed.electives[32]))) {
          merged.electives[32] = parsed.electives[32];
        }
      }
      if (parsed.capstoneMode === 'thesis' || parsed.capstoneMode === 'topics') {
        merged.capstoneMode = parsed.capstoneMode;
      }
      if (['', 'web', 'ai', 'sec'].includes(parsed.activeTrack)) {
        merged.activeTrack = parsed.activeTrack;
      }
      merged.timetable = sanitizeTimetable(parsed.timetable);
      merged.reminders = sanitizeReminders(parsed.reminders);
      merged.notifications = sanitizeNotifications(parsed.notifications);
      merged.updatedAt = parsed.updatedAt || new Date().toISOString();
      return merged;
    } catch (err) {
      console.warn('Lỗi đọc localStorage, khôi phục mặc định:', err);
      return fallback;
    }
  }

  function saveState() {
    appState.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEYS.STATE, JSON.stringify(appState));
    } catch {
      showToast('Không thể lưu vào localStorage (bộ nhớ trình duyệt đầy hoặc bị chặn).', 'error');
    }
  }

  function getApiKey() {
    try {
      return (localStorage.getItem(STORAGE_KEYS.API_KEY) || '').trim();
    } catch {
      return '';
    }
  }

  function setApiKey(key) {
    const cleaned = (key || '').trim();
    if (cleaned) {
      localStorage.setItem(STORAGE_KEYS.API_KEY, cleaned);
    } else {
      localStorage.removeItem(STORAGE_KEYS.API_KEY);
    }
  }

  function getSelectedModel() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MODEL);
      return VALID_MODELS.includes(saved) ? saved : DEFAULT_MODEL;
    } catch {
      return DEFAULT_MODEL;
    }
  }

  function setSelectedModel(model) {
    if (VALID_MODELS.includes(model)) {
      localStorage.setItem(STORAGE_KEYS.MODEL, model);
    }
  }

  // Runtime App Variables
  let appState = loadState();
  let currentSection = 'dashboard';
  let activeSemesterTab = 'all';
  let searchQuery = '';
  let typeFilter = 'all';
  let statusFilter = 'all';
  let creditsChartInstance = null;
  let gpaChartInstance = null;
  let chatHistory = [];
  let isAiSending = false;
  let whatIfRows = [];
  let targetRemainingOverridden = false;
  let selectedScheduleColor = 'blue';
  let activeNotifTab = 'feed';
  let activeNotifCategory = 'all';
  let latestNotifications = [];
  let notifTickerId = null;

  /* ========================================================================
     4. TÍNH TOÁN DỮ LIỆU HỌC TẬP, ĐIỂM SỐ & XUNG ĐỘT TKB
     ======================================================================== */

  function getResolvedCourses() {
    return INITIAL_COURSES.map((base) => {
      const diemHe10 = appState.scores[base.id] ?? null;
      const gradeInfo = convertScore10(diemHe10);
      const course = {
        ...base,
        trangThai: appState.statuses[base.id] || base.trangThai,
        diemHe10: gradeInfo ? gradeInfo.score10 : null,
        gradeInfo,
        isPrereq: CORE_PREREQUISITES.includes(base.maHP),
        isElectiveSlot: base.id === 26 || base.id === 32,
        isCapstoneSlot: base.id === 44,
        selectedElectiveCode: ''
      };

      if (course.isElectiveSlot) {
        const chosenCode = appState.electives[base.id] || '';
        course.selectedElectiveCode = chosenCode;
        if (chosenCode && ELECTIVE_CATALOG.has(chosenCode)) {
          const picked = ELECTIVE_CATALOG.get(chosenCode);
          course.maHP = picked.maHP;
          course.tenHP = picked.tenHP;
          course.ghiChu = `${picked.lyDo} (${picked.trackName})`;
        }
      }

      if (course.isCapstoneSlot) {
        const cfg = CAPSTONE_CONFIG[appState.capstoneMode] || CAPSTONE_CONFIG.thesis;
        course.maHP = cfg.maHP;
        course.tenHP = cfg.tenHP;
        course.ghiChu = cfg.ghiChu;
      }

      return course;
    });
  }

  function computeStats(courses = getResolvedCourses()) {
    let passedCredits = 0;
    let studyingCredits = 0;
    let notStartedCredits = 0;
    let passedCount = 0;
    let studyingCount = 0;
    let notStartedCount = 0;

    let gradedCredits = 0;
    let qualityPoints4 = 0;
    let qualityPoints10 = 0;
    let gradedCourseCount = 0;

    const highGradeCourses = [];
    const lowGradeCourses = [];
    const failedCourses = [];

    const bySemester = {};
    SEMESTER_OVERVIEW.forEach((s) => {
      bySemester[s.hocKy] = {
        ...s,
        passedCredits: 0,
        studyingCredits: 0,
        notStartedCredits: 0,
        passedCount: 0,
        studyingCount: 0,
        totalCredits: 0,
        totalCount: 0,
        gradedCredits: 0,
        gradedCount: 0,
        qp4: 0,
        qp10: 0,
        gpa4: null,
        gpa10: null
      };
    });

    courses.forEach((c) => {
      const bucket = bySemester[c.hocKy];
      bucket.totalCredits += c.soTC;
      bucket.totalCount += 1;

      if (c.trangThai === 'Đã qua') {
        passedCredits += c.soTC;
        passedCount += 1;
        bucket.passedCredits += c.soTC;
        bucket.passedCount += 1;
      } else if (c.trangThai === 'Đang học') {
        studyingCredits += c.soTC;
        studyingCount += 1;
        bucket.studyingCredits += c.soTC;
        bucket.studyingCount += 1;
      } else {
        notStartedCredits += c.soTC;
        notStartedCount += 1;
        bucket.notStartedCredits += c.soTC;
        bucket.notStartedCount += 1;
      }

      if (c.gradeInfo) {
        gradedCredits += c.soTC;
        qualityPoints4 += c.gradeInfo.gpa4 * c.soTC;
        qualityPoints10 += c.gradeInfo.score10 * c.soTC;
        gradedCourseCount += 1;

        bucket.gradedCredits += c.soTC;
        bucket.gradedCount += 1;
        bucket.qp4 += c.gradeInfo.gpa4 * c.soTC;
        bucket.qp10 += c.gradeInfo.score10 * c.soTC;

        if (c.gradeInfo.score10 >= 8.0) highGradeCourses.push(c);
        if (c.gradeInfo.score10 < 5.5) lowGradeCourses.push(c);
        if (!c.gradeInfo.passed) failedCourses.push(c);
      }
    });

    SEMESTER_OVERVIEW.forEach((s) => {
      const b = bySemester[s.hocKy];
      if (b.gradedCredits > 0) {
        b.gpa4 = b.qp4 / b.gradedCredits;
        b.gpa10 = b.qp10 / b.gradedCredits;
      }
    });

    const cpa4 = gradedCredits > 0 ? qualityPoints4 / gradedCredits : null;
    const cpa10 = gradedCredits > 0 ? qualityPoints10 / gradedCredits : null;
    const rank = getAcademicRank(cpa4);

    const remainingCredits = Math.max(0, GRADUATION_TARGET - passedCredits);
    const surplusCredits = Math.max(0, passedCredits - GRADUATION_TARGET);
    const progressPercent = (passedCredits / GRADUATION_TARGET) * 100;
    const projectedCredits = passedCredits + studyingCredits;
    const projectedPercent = (projectedCredits / GRADUATION_TARGET) * 100;
    const isEligible = passedCredits >= GRADUATION_TARGET;

    const prereqCourses = CORE_PREREQUISITES.map((code) => courses.find((c) => c.maHP === code)).filter(Boolean);
    const unpassedPrereqs = prereqCourses.filter((c) => c.trangThai !== 'Đã qua');

    return {
      totalCredits: TOTAL_ROADMAP_CREDITS,
      passedCredits,
      studyingCredits,
      notStartedCredits,
      passedCount,
      studyingCount,
      notStartedCount,
      remainingCredits,
      surplusCredits,
      progressPercent,
      projectedCredits,
      projectedPercent,
      isEligible,
      bySemester,
      prereqCourses,
      unpassedPrereqs,
      gradedCredits,
      gradedCourseCount,
      qualityPoints4,
      qualityPoints10,
      cpa4,
      cpa10,
      rank,
      highGradeCourses,
      lowGradeCourses,
      failedCourses
    };
  }

  function findTimetableConflicts(list = appState.timetable) {
    const conflicts = [];
    const conflictIds = new Set();
    for (let i = 0; i < list.length; i += 1) {
      for (let j = i + 1; j < list.length; j += 1) {
        const a = list[i];
        const b = list[j];
        if (a.day === b.day && a.startPeriod <= b.endPeriod && a.endPeriod >= b.startPeriod) {
          conflicts.push([a, b]);
          conflictIds.add(a.id);
          conflictIds.add(b.id);
        }
      }
    }
    return { conflicts, conflictIds };
  }

  function findConflictsForCandidate(candidate, excludeId = '') {
    return appState.timetable.filter(
      (item) =>
        item.id !== excludeId &&
        item.day === candidate.day &&
        candidate.startPeriod <= item.endPeriod &&
        candidate.endPeriod >= item.startPeriod
    );
  }

  function computeTimetableStats() {
    const list = appState.timetable;
    const totalSessions = list.length;
    const totalPeriods = list.reduce((sum, x) => sum + (x.endPeriod - x.startPeriod + 1), 0);
    const periodsByDay = { 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 };
    const uniqueCourses = new Set();

    list.forEach((item) => {
      periodsByDay[item.day] += item.endPeriod - item.startPeriod + 1;
      uniqueCourses.add(item.maHP || item.tenHP);
    });

    let busiestDay = null;
    let maxDayPeriods = 0;
    Object.entries(periodsByDay).forEach(([day, count]) => {
      if (count > maxDayPeriods) {
        maxDayPeriods = count;
        busiestDay = Number(day);
      }
    });

    const { conflicts, conflictIds } = findTimetableConflicts(list);
    return {
      totalSessions,
      totalPeriods,
      uniqueCourseCount: uniqueCourses.size,
      periodsByDay,
      busiestDay,
      maxDayPeriods,
      conflicts,
      conflictIds
    };
  }

  /* ========================================================================
     5. TIỆN ÍCH CHUNG
     ======================================================================== */

  function normalizeVietnamese(str) {
    return (str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getNextStatus(current) {
    if (current === 'Chưa học') return 'Đang học';
    if (current === 'Đang học') return 'Đã qua';
    return 'Chưa học';
  }

  function getStatusClass(status) {
    if (status === 'Đã qua') return 'status-da-qua';
    if (status === 'Đang học') return 'status-dang-hoc';
    return 'status-chua-hoc';
  }

  function getStatusIcon(status) {
    if (status === 'Đã qua') return 'check-circle-2';
    if (status === 'Đang học') return 'clock-3';
    return 'circle-dashed';
  }

  function getPeriodTimeRange(startP, endP) {
    const s = PERIOD_TIMES[startP]?.start || '';
    const e = PERIOD_TIMES[endP]?.end || '';
    return s && e ? `${s}–${e}` : '';
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  /* ========================================================================
     6. RENDER MODULE 1: DASHBOARD TỔNG QUAN & 2 BIỂU ĐỒ CHART.JS
     ======================================================================== */

  function renderDashboard() {
    const courses = getResolvedCourses();
    const stats = computeStats(courses);

    // 4 KPI Cards
    document.getElementById('kpiPassedRatio').textContent = `${stats.passedCredits} / ${GRADUATION_TARGET} TC`;
    document.getElementById('kpiPassedSub').textContent = `${stats.passedCount} / ${courses.length} học phần đã qua (${stats.progressPercent.toFixed(1)}%)`;

    document.getElementById('kpiStudyingCredits').textContent = `${stats.studyingCredits} TC`;
    document.getElementById('kpiStudyingSub').textContent = `${stats.studyingCount} học phần đang theo học`;

    document.getElementById('kpiRemainingCredits').textContent = `${stats.remainingCredits} TC`;
    document.getElementById('kpiRemainingSub').textContent = stats.isEligible
      ? stats.surplusCredits > 0
        ? `Đạt mốc 127 TC (dư +${stats.surplusCredits} TC dự phòng)`
        : 'Đạt đúng mốc tối thiểu 127 tín chỉ!'
      : `Lộ trình chuẩn 139 TC (dư 12 TC)`;

    const cpa4El = document.getElementById('kpiCpa4');
    const rankBadge = document.getElementById('kpiRankBadge');
    const cpa10Sub = document.getElementById('kpiCpa10Sub');
    if (stats.cpa4 !== null) {
      cpa4El.textContent = stats.cpa4.toFixed(2);
      rankBadge.textContent = stats.rank.label;
      rankBadge.className = `rank-pill ${stats.rank.cls}`;
      cpa10Sub.textContent = `Hệ 10: ${stats.cpa10.toFixed(2)} · ${stats.gradedCredits} TC có điểm`;
    } else {
      cpa4El.textContent = '--';
      rankBadge.textContent = 'Chưa có điểm';
      rankBadge.className = 'rank-pill rank-none';
      cpa10Sub.textContent = 'Hệ 10: -- · Nhập điểm ở Lộ trình';
    }

    // Progress Bar
    const pctText = `${stats.progressPercent.toFixed(1)}%`;
    document.getElementById('progressPercentLabel').textContent = pctText;
    const passedBarWidth = Math.min(100, stats.progressPercent);
    const studyingBarWidth = Math.max(0, Math.min(100 - passedBarWidth, (stats.studyingCredits / GRADUATION_TARGET) * 100));
    document.getElementById('progressBarPassed').style.width = `${passedBarWidth}%`;
    document.getElementById('progressBarStudying').style.width = `${studyingBarWidth}%`;
    document.getElementById('progressTrack').setAttribute('aria-valuenow', Math.min(100, Math.round(stats.progressPercent)));
    document.getElementById('graduationEligibleBadge').classList.toggle('hidden', !stats.isEligible);

    const summaryText = document.getElementById('progressSummaryText');
    summaryText.innerHTML = stats.isEligible
      ? `Chúc mừng! Bạn đã tích lũy <strong>${stats.passedCredits} / ${GRADUATION_TARGET} TC</strong> (${pctText}), hoàn thành điều kiện tín chỉ xét tốt nghiệp.`
      : `Đã tích lũy <strong>${stats.passedCredits} / ${GRADUATION_TARGET} TC</strong>. Nếu qua toàn bộ <strong>${stats.studyingCredits} TC</strong> đang học, bạn sẽ đạt <strong>${stats.projectedCredits} / ${GRADUATION_TARGET} TC</strong> (${stats.projectedPercent.toFixed(1)}%).`;

    document.getElementById('legendPassed').textContent = `${stats.passedCredits} TC`;
    document.getElementById('legendStudying').textContent = `${stats.studyingCredits} TC`;
    document.getElementById('legendNotStarted').textContent = `${stats.notStartedCredits} TC`;
    const activeTrackObj = CAREER_TRACKS.find((t) => t.id === appState.activeTrack);
    document.getElementById('activeTrackLabel').textContent = activeTrackObj ? activeTrackObj.shortName : 'Chưa chọn';

    // Cảnh báo học vụ CPA < 2.0
    const cpaWarnBox = document.getElementById('cpaWarningBox');
    const isCpaWarning = stats.cpa4 !== null && stats.cpa4 < 2.0;
    cpaWarnBox.classList.toggle('hidden', !isCpaWarning);
    if (isCpaWarning) {
      document.getElementById('cpaWarningTitle').textContent = `Cảnh báo học vụ: CPA tích lũy đang ở mức ${stats.cpa4.toFixed(2)} / 4.0 (< 2.00)`;
      const lowCodes = stats.lowGradeCourses.map((c) => `${c.maHP} (${c.gradeInfo.letter})`).join(', ');
      document.getElementById('cpaWarningDesc').textContent = lowCodes
        ? `CPA dưới 2.00 có nguy cơ bị giới hạn tín chỉ đăng ký (tối đa 14 TC/kỳ). Ưu tiên học lại/cải thiện các môn: ${lowCodes}.`
        : 'CPA dưới 2.00 sẽ không đủ điều kiện xét tốt nghiệp. Hãy sử dụng Công cụ GPA/CPA để lập mục tiêu kéo điểm.';
    }

    // Cảnh báo 4 môn tiên quyết
    renderPrereqAlert(stats);

    // 2 Biểu đồ Chart.js
    renderCreditsChart(stats);
    renderGpaTrendChart(stats);

    // 8 Học kỳ tổng quan
    renderSemesterOverviewList(stats);
  }

  function renderPrereqAlert(stats) {
    const box = document.getElementById('prerequisiteAlertBox');
    const titleEl = document.getElementById('prereqAlertTitle');
    const descEl = document.getElementById('prereqAlertDesc');
    const iconEl = document.getElementById('prereqAlertIcon');
    const chipsContainer = document.getElementById('prereqChipsContainer');

    const unpassedCount = stats.unpassedPrereqs.length;
    if (unpassedCount === 0) {
      box.classList.remove('warning');
      box.classList.add('success');
      iconEl.innerHTML = '<i data-lucide="shield-check"></i>';
      titleEl.textContent = 'Tuyệt vời! Bạn đã hoàn thành trọn vẹn 4/4 môn tiên quyết cốt lõi';
      descEl.textContent = 'Bạn đã mở khóa an toàn chuỗi đồ án chuyên ngành Năm 3–4 (TIN2015, TIN3084, TIN3183, TIN3044).';
    } else {
      box.classList.remove('success');
      box.classList.add('warning');
      iconEl.innerHTML = '<i data-lucide="alert-triangle"></i>';
      titleEl.textContent = `Cảnh báo thông minh: Còn ${unpassedCount}/4 môn tiên quyết cốt lõi chưa qua`;
      descEl.textContent =
        'Nguyên tắc vàng #1: Không để nợ TIN2015 (5 TC), TIN3084 (4 TC), TIN3183 (3 TC), TIN3044 (4 TC) để tránh bị nghẽn đồ án Năm 3–4.';
    }

    chipsContainer.innerHTML = stats.prereqCourses
      .map((c) => {
        const cls = getStatusClass(c.trangThai);
        const icon = getStatusIcon(c.trangThai);
        const gradeExtra = c.gradeInfo ? ` · ${c.gradeInfo.letter}` : '';
        return `
          <button type="button" class="prereq-chip" data-jump-course="${c.maHP}" data-jump-sem="${c.hocKy}" title="Nhấn để mở ${c.maHP} trên Lộ trình">
            <div class="prereq-chip-info">
              <div class="prereq-code">${c.maHP} (${c.soTC} TC &middot; ${c.hocKy})</div>
              <div class="prereq-name">${escapeHtml(c.tenHP)}</div>
            </div>
            <span class="ctx-prereq-tag ${cls}">
              <i data-lucide="${icon}" style="width:12px;height:12px;vertical-align:-2px;"></i> ${c.trangThai}${gradeExtra}
            </span>
          </button>
        `;
      })
      .join('');

    chipsContainer.querySelectorAll('.prereq-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSemesterTab = btn.dataset.jumpSem;
        searchQuery = btn.dataset.jumpCourse;
        typeFilter = 'all';
        statusFilter = 'all';
        syncFilterInputs();
        switchSection('roadmap');
      });
    });
  }

  function renderCreditsChart(stats) {
    const canvas = document.getElementById('creditsChart');
    if (!canvas || typeof window.Chart === 'undefined') return;

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#CBD5E1' : '#475569';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(148, 163, 184, 0.24)';
    const unstartedBarColor = isDark ? '#334155' : '#CBD5E1';

    const labels = SEMESTER_OVERVIEW.map((s) => s.hocKy);
    const passedData = labels.map((ky) => stats.bySemester[ky].passedCredits);
    const studyingData = labels.map((ky) => stats.bySemester[ky].studyingCredits);
    const notStartedData = labels.map((ky) => stats.bySemester[ky].notStartedCredits);

    if (creditsChartInstance) {
      creditsChartInstance.data.datasets[0].data = passedData;
      creditsChartInstance.data.datasets[1].data = studyingData;
      creditsChartInstance.data.datasets[2].data = notStartedData;
      creditsChartInstance.data.datasets[2].backgroundColor = unstartedBarColor;
      creditsChartInstance.options.plugins.legend.labels.color = textColor;
      creditsChartInstance.options.scales.x.ticks.color = textColor;
      creditsChartInstance.options.scales.y.ticks.color = textColor;
      creditsChartInstance.options.scales.y.grid.color = gridColor;
      creditsChartInstance.update();
      return;
    }

    creditsChartInstance = new window.Chart(canvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels,
        datasets: [
          { label: 'Đã qua', data: passedData, backgroundColor: '#10B981', borderRadius: 4, maxBarThickness: 34 },
          { label: 'Đang học', data: studyingData, backgroundColor: '#2563EB', borderRadius: 4, maxBarThickness: 34 },
          { label: 'Chưa học', data: notStartedData, backgroundColor: unstartedBarColor, borderRadius: 5, maxBarThickness: 34 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              color: textColor,
              usePointStyle: true,
              pointStyle: 'rectRounded',
              padding: 12,
              font: { family: 'Inter, sans-serif', size: 11, weight: '600' }
            }
          },
          tooltip: {
            backgroundColor: '#0F172A',
            padding: 11,
            cornerRadius: 9,
            callbacks: {
              title: (items) => {
                const sem = SEMESTER_OVERVIEW[items[0].dataIndex];
                return `${sem.hocKy} (${sem.namHoc}) — Tổng ${sem.tongTC} TC`;
              },
              afterBody: (items) => `\nMục tiêu: ${SEMESTER_OVERVIEW[items[0].dataIndex].mucTieu}`
            }
          }
        },
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
            ticks: { color: textColor, font: { family: 'Plus Jakarta Sans, sans-serif', size: 11, weight: '700' } }
          },
          y: {
            stacked: true,
            beginAtZero: true,
            suggestedMax: 22,
            grid: { color: gridColor },
            ticks: { color: textColor, stepSize: 5, callback: (v) => `${v} TC`, font: { size: 11 } }
          }
        },
        onClick: (_e, elements) => {
          if (elements && elements.length > 0) {
            activeSemesterTab = SEMESTER_OVERVIEW[elements[0].index].hocKy;
            searchQuery = '';
            typeFilter = 'all';
            statusFilter = 'all';
            syncFilterInputs();
            switchSection('roadmap');
          }
        }
      }
    });
  }

  function renderGpaTrendChart(stats) {
    const canvas = document.getElementById('gpaTrendChart');
    const emptyOverlay = document.getElementById('gpaChartEmptyHint');
    const chipEl = document.getElementById('gpaChartChip');
    if (!canvas || typeof window.Chart === 'undefined') return;

    const hasGrades = stats.gradedCredits > 0;
    emptyOverlay.classList.toggle('hidden', hasGrades);
    chipEl.textContent = hasGrades ? `CPA: ${stats.cpa4.toFixed(2)} (${stats.rank.label})` : 'Chưa có điểm';

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#CBD5E1' : '#475569';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(148, 163, 184, 0.24)';

    const labels = SEMESTER_OVERVIEW.map((s) => s.hocKy);
    const gpaSeries = labels.map((ky) => {
      const val = stats.bySemester[ky].gpa4;
      return val !== null ? Number(val.toFixed(2)) : null;
    });
    const targetLine = labels.map(() => 3.2);
    const warningLine = labels.map(() => 2.0);

    if (gpaChartInstance) {
      gpaChartInstance.data.datasets[0].data = gpaSeries;
      gpaChartInstance.options.plugins.legend.labels.color = textColor;
      gpaChartInstance.options.scales.x.ticks.color = textColor;
      gpaChartInstance.options.scales.y.ticks.color = textColor;
      gpaChartInstance.options.scales.y.grid.color = gridColor;
      gpaChartInstance.update();
      return;
    }

    gpaChartInstance = new window.Chart(canvas.getContext('2d'), {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'GPA Hệ 4',
            data: gpaSeries,
            borderColor: '#2563EB',
            backgroundColor: 'rgba(37, 99, 235, 0.14)',
            borderWidth: 3,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointBackgroundColor: '#2563EB',
            pointBorderColor: '#FFFFFF',
            pointBorderWidth: 2,
            fill: true,
            tension: 0.3,
            spanGaps: true
          },
          {
            label: 'Mốc Giỏi (3.2)',
            data: targetLine,
            borderColor: '#10B981',
            borderWidth: 1.5,
            borderDash: [5, 5],
            pointRadius: 0,
            fill: false
          },
          {
            label: 'Ngưỡng Đạt (2.0)',
            data: warningLine,
            borderColor: '#EF4444',
            borderWidth: 1.3,
            borderDash: [4, 4],
            pointRadius: 0,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              color: textColor,
              usePointStyle: true,
              padding: 12,
              font: { family: 'Inter, sans-serif', size: 11, weight: '600' }
            }
          },
          tooltip: {
            backgroundColor: '#0F172A',
            padding: 11,
            cornerRadius: 9,
            filter: (item) => item.datasetIndex === 0,
            callbacks: {
              label: (ctx) => {
                const ky = labels[ctx.dataIndex];
                const b = computeStats().bySemester[ky];
                if (b.gpa4 === null) return 'Chưa có điểm học kỳ này';
                return [
                  `GPA Hệ 4: ${b.gpa4.toFixed(2)} (${getAcademicRank(b.gpa4).label})`,
                  `GPA Hệ 10: ${b.gpa10.toFixed(2)}`,
                  `Số TC tính điểm: ${b.gradedCredits} TC (${b.gradedCount} môn)`
                ];
              }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: textColor, font: { family: 'Plus Jakarta Sans, sans-serif', size: 11, weight: '700' } }
          },
          y: {
            min: 0,
            max: 4.0,
            grid: { color: gridColor },
            ticks: { color: textColor, stepSize: 0.5, callback: (v) => v.toFixed(1), font: { size: 11 } }
          }
        }
      }
    });
  }

  function renderSemesterOverviewList(stats) {
    const container = document.getElementById('semesterOverviewList');
    container.innerHTML = SEMESTER_OVERVIEW.map((sem) => {
      const b = stats.bySemester[sem.hocKy];
      const gpaText = b.gpa4 !== null ? `GPA: ${b.gpa4.toFixed(2)}` : 'Chưa điểm';
      return `
        <button type="button" class="sem-overview-item" data-open-sem="${sem.hocKy}">
          <div>
            <div class="sem-ov-top">
              <span class="sem-ov-title">${sem.hocKy} &middot; ${sem.namHoc}</span>
              <span class="sem-ov-tc">${sem.tongTC} TC</span>
            </div>
            <div class="sem-ov-goal" style="margin-top:4px;">${escapeHtml(sem.mucTieu)}</div>
          </div>
          <div class="sem-ov-foot">
            <span>Qua: <strong>${b.passedCredits}/${sem.tongTC} TC</strong></span>
            <span>${gpaText}</span>
          </div>
        </button>
      `;
    }).join('');

    container.querySelectorAll('.sem-overview-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSemesterTab = btn.dataset.openSem;
        searchQuery = '';
        typeFilter = 'all';
        statusFilter = 'all';
        syncFilterInputs();
        switchSection('roadmap');
      });
    });
  }

  /* ========================================================================
     7. RENDER MODULE 2: LỘ TRÌNH 4 NĂM & CẬP NHẬT ĐIỂM TỪNG MÔN
     ======================================================================== */

  function renderRoadmap() {
    const courses = getResolvedCourses();
    const stats = computeStats(courses);

    renderSemesterTabs(stats);
    renderSemesterFocusBanner(stats);
    renderCapstonePanel();
    renderCourseTable(courses);
    refreshIcons();
  }

  function renderSemesterTabs(stats) {
    const tabsEl = document.getElementById('semesterTabs');
    const tabsData = [
      { key: 'all', label: 'Tất cả 8 kỳ', count: `${stats.passedCredits}/${TOTAL_ROADMAP_CREDITS} TC` },
      ...SEMESTER_OVERVIEW.map((s) => {
        const b = stats.bySemester[s.hocKy];
        return { key: s.hocKy, label: s.hocKy, count: `${b.passedCredits}/${s.tongTC} TC` };
      })
    ];

    tabsEl.innerHTML = tabsData
      .map(
        (t) => `
          <button type="button"
            class="sem-tab ${activeSemesterTab === t.key ? 'active' : ''}"
            data-sem-tab="${t.key}"
            role="tab"
            aria-selected="${activeSemesterTab === t.key}">
            <span>${t.label}</span>
            <span class="sem-tab-count">${t.count}</span>
          </button>
        `
      )
      .join('');

    tabsEl.querySelectorAll('.sem-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSemesterTab = btn.dataset.semTab;
        renderRoadmap();
      });
    });

    const markSemBtn = document.getElementById('markSemesterPassedBtn');
    markSemBtn.hidden = activeSemesterTab === 'all';
    if (!markSemBtn.hidden) {
      markSemBtn.querySelector('span').textContent = `Đánh dấu cả ${activeSemesterTab} Đã qua`;
    }
  }

  function renderSemesterFocusBanner(stats) {
    const badgeEl = document.getElementById('focusSemesterBadge');
    const goalEl = document.getElementById('focusSemesterGoal');
    const statsEl = document.getElementById('focusSemesterStats');

    if (activeSemesterTab === 'all') {
      badgeEl.textContent = 'Toàn khóa 4 năm (Kỳ 1 – Kỳ 8)';
      goalEl.textContent =
        'Tổng lộ trình 44 học phần (41 bắt buộc, 3 tự chọn) = 139 tín chỉ, vượt mức tốt nghiệp tối thiểu 127 TC (dư dự phòng 12 TC).';
      statsEl.innerHTML = `
        <span class="focus-stat-pill">Đã qua: <strong>${stats.passedCredits} TC</strong></span>
        <span class="focus-stat-pill">Đang học: <strong>${stats.studyingCredits} TC</strong></span>
        <span class="focus-stat-pill">CPA Hệ 4: <strong>${stats.cpa4 !== null ? stats.cpa4.toFixed(2) : '--'}</strong></span>
      `;
    } else {
      const semInfo = SEMESTER_OVERVIEW.find((s) => s.hocKy === activeSemesterTab);
      const b = stats.bySemester[activeSemesterTab];
      badgeEl.innerHTML = `${semInfo.hocKy} &middot; ${semInfo.namHoc}`;
      goalEl.textContent = `Mục tiêu trọng tâm: ${semInfo.mucTieu}`;
      statsEl.innerHTML = `
        <span class="focus-stat-pill">${semInfo.tongMon} môn (${semInfo.tongTC} TC)</span>
        <span class="focus-stat-pill">Đã qua: <strong>${b.passedCredits}/${semInfo.tongTC} TC</strong></span>
        <span class="focus-stat-pill">GPA kỳ: <strong>${b.gpa4 !== null ? b.gpa4.toFixed(2) : '--'}</strong></span>
      `;
    }
  }

  function renderCapstonePanel() {
    const panel = document.getElementById('capstonePanel');
    panel.classList.toggle('hidden', activeSemesterTab !== 'all' && activeSemesterTab !== 'Kỳ 8');

    const thesisBtn = document.getElementById('capstoneThesisBtn');
    const topicsBtn = document.getElementById('capstoneTopicsBtn');
    const detailsEl = document.getElementById('capstoneDetails');

    const isThesis = appState.capstoneMode === 'thesis';
    thesisBtn.classList.toggle('active', isThesis);
    thesisBtn.setAttribute('aria-checked', String(isThesis));
    topicsBtn.classList.toggle('active', !isThesis);
    topicsBtn.setAttribute('aria-checked', String(!isThesis));

    if (isThesis) {
      detailsEl.innerHTML = `
        <span><strong>Phương án đang chọn:</strong> ${CAPSTONE_CONFIG.thesis.summary}</span>
        <span class="topic-badge">TIN4019 &middot; Khóa luận tốt nghiệp (10 TC)</span>
      `;
    } else {
      const chips = CAPSTONE_CONFIG.topics.breakdown
        .map((t) => `<span class="topic-badge">${t.code} &middot; ${t.label} (${t.credits} TC)</span>`)
        .join('');
      detailsEl.innerHTML = `
        <span><strong>Phương án đang chọn:</strong> ${CAPSTONE_CONFIG.topics.summary}</span>
        ${chips}
      `;
    }
  }

  function buildElectiveSelectHtml(courseId, selectedCode) {
    const placeholder =
      courseId === 26
        ? '-- Chọn môn Tự chọn 1 (Kỳ 4) theo định hướng --'
        : '-- Chọn môn Tự chọn 2 (Kỳ 5) theo định hướng --';

    const groupsHtml = CAREER_TRACKS.map((track) => {
      const optionsHtml = track.electives
        .map((e) => `<option value="${e.maHP}" ${e.maHP === selectedCode ? 'selected' : ''}>${e.maHP} — ${escapeHtml(e.tenHP)} (${e.soTC} TC)</option>`)
        .join('');
      return `<optgroup label="${escapeHtml(track.name)}">${optionsHtml}</optgroup>`;
    }).join('');

    return `
      <div class="elective-picker-wrap">
        <select class="elective-select" data-elective-slot="${courseId}" aria-label="Chọn môn tự chọn">
          <option value="">${placeholder}</option>
          ${groupsHtml}
        </select>
      </div>
    `;
  }

  function renderCourseTable(courses) {
    const tbody = document.getElementById('courseTableBody');
    const emptyEl = document.getElementById('emptyCoursesState');
    const summaryEl = document.getElementById('filterResultSummary');
    const normQuery = normalizeVietnamese(searchQuery);

    const filtered = courses.filter((c) => {
      if (activeSemesterTab !== 'all' && c.hocKy !== activeSemesterTab) return false;
      if (typeFilter !== 'all' && c.loaiHP !== typeFilter) return false;
      if (statusFilter !== 'all' && c.trangThai !== statusFilter) return false;
      if (normQuery) {
        const haystack = normalizeVietnamese(`${c.maHP} ${c.tenHP} ${c.ghiChu} ${c.hocKy} ${c.namHoc}`);
        if (!haystack.includes(normQuery)) return false;
      }
      return true;
    });

    const filteredTC = filtered.reduce((sum, item) => sum + item.soTC, 0);
    summaryEl.textContent = `Hiển thị ${filtered.length} / ${courses.length} học phần (${filteredTC} tín chỉ)`;

    if (filtered.length === 0) {
      tbody.innerHTML = '';
      emptyEl.classList.remove('hidden');
      return;
    }

    emptyEl.classList.add('hidden');

    tbody.innerHTML = filtered
      .map((c) => {
        const isFailed = c.gradeInfo && !c.gradeInfo.passed;
        const rowClasses = [
          isFailed ? 'row-failed' : '',
          c.trangThai === 'Đã qua' ? 'row-passed' : '',
          c.trangThai === 'Đang học' ? 'row-studying' : '',
          c.isPrereq ? 'row-prereq' : ''
        ]
          .filter(Boolean)
          .join(' ');

        const statusClass = getStatusClass(c.trangThai);
        const statusIcon = getStatusIcon(c.trangThai);
        const typeClass = c.loaiHP === 'Bắt buộc' ? 'type-bb' : 'type-tc';
        const prereqBadge = c.isPrereq ? `<span class="prereq-tag" title="Môn tiên quyết cốt lõi">Tiên quyết</span>` : '';
        const electivePicker = c.isElectiveSlot ? buildElectiveSelectHtml(c.id, c.selectedElectiveCode) : '';
        const capstoneBreakdown =
          c.isCapstoneSlot && appState.capstoneMode === 'topics'
            ? `<div class="capstone-sub-chips">
                 <span class="capstone-sub-chip">TIN4054 (4 TC)</span>
                 <span class="capstone-sub-chip">TIN4713 (3 TC)</span>
                 <span class="capstone-sub-chip">TIN4723 (3 TC)</span>
               </div>`
            : '';

        const scoreVal = c.diemHe10 !== null ? c.diemHe10.toFixed(1) : '';
        const convertedHtml = c.gradeInfo
          ? `<span class="grade-pill ${c.gradeInfo.cls}">${c.gradeInfo.letter}</span>
             <span class="grade-gpa4-text">Hệ 4: ${c.gradeInfo.gpa4.toFixed(1)}</span>`
          : `<span class="grade-pill grade-empty">--</span>
             <span class="grade-gpa4-text">Hệ 4: --</span>`;

        return `
          <tr class="${rowClasses}" data-course-id="${c.id}">
            <td class="col-stt">${c.id}</td>
            <td class="col-term">
              <div class="term-badge">
                <span class="term-ky">${c.hocKy}</span>
                <span class="term-nam">${c.namHoc}</span>
              </div>
            </td>
            <td class="col-code">
              <span class="course-code-pill">${escapeHtml(c.maHP)}</span>
            </td>
            <td class="col-name">
              <div class="course-name-main">
                ${escapeHtml(c.tenHP)}
                ${prereqBadge}
              </div>
              ${electivePicker}
              ${capstoneBreakdown}
            </td>
            <td class="col-type"><span class="type-badge ${typeClass}">${c.loaiHP}</span></td>
            <td class="col-tc"><span class="tc-pill">${c.soTC}</span></td>
            <td class="col-status">
              <div class="status-cell-wrap">
                <button type="button" class="status-badge-btn ${statusClass}" data-cycle-status="${c.id}" title="Nhấn để đổi nhanh trạng thái">
                  <i data-lucide="${statusIcon}"></i>
                  <span>${c.trangThai}</span>
                </button>
                <select class="status-mini-select" data-select-status="${c.id}" aria-label="Chọn trạng thái ${escapeHtml(c.maHP)}">
                  <option value="Chưa học" ${c.trangThai === 'Chưa học' ? 'selected' : ''}>Chưa học</option>
                  <option value="Đang học" ${c.trangThai === 'Đang học' ? 'selected' : ''}>Đang học</option>
                  <option value="Đã qua" ${c.trangThai === 'Đã qua' ? 'selected' : ''}>Đã qua</option>
                </select>
              </div>
            </td>
            <td class="col-grade">
              <div class="grade-cell-wrap">
                <input
                  type="number"
                  class="grade-input"
                  data-grade-input="${c.id}"
                  min="0"
                  max="10"
                  step="0.1"
                  placeholder="0-10"
                  value="${scoreVal}"
                  aria-label="Điểm hệ 10 môn ${escapeHtml(c.maHP)}"
                />
                <div class="grade-converted">${convertedHtml}</div>
              </div>
            </td>
            <td class="col-note"><span class="course-note-text">${escapeHtml(c.ghiChu)}</span></td>
          </tr>
        `;
      })
      .join('');

    // Sự kiện đổi trạng thái 1 chạm
    tbody.querySelectorAll('[data-cycle-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.cycleStatus);
        updateCourseStatus(id, getNextStatus(appState.statuses[id] || 'Chưa học'));
      });
    });

    // Sự kiện chọn trạng thái dropdown
    tbody.querySelectorAll('[data-select-status]').forEach((sel) => {
      sel.addEventListener('change', () => {
        updateCourseStatus(Number(sel.dataset.selectStatus), sel.value);
      });
    });

    // Sự kiện nhập điểm hệ 10 trực tiếp
    tbody.querySelectorAll('[data-grade-input]').forEach((input) => {
      input.addEventListener('change', () => {
        const id = Number(input.dataset.gradeInput);
        handleCourseGradeChange(id, input.value);
      });
    });

    // Sự kiện chọn môn tự chọn
    tbody.querySelectorAll('[data-elective-slot]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const slotId = Number(sel.dataset.electiveSlot);
        const code = sel.value;
        appState.electives[slotId] = code;

        const e1 = ELECTIVE_CATALOG.get(appState.electives[26]);
        const e2 = ELECTIVE_CATALOG.get(appState.electives[32]);
        if (e1 && e2 && e1.trackId === e2.trackId) {
          appState.activeTrack = e1.trackId;
        } else if (!e1 && !e2) {
          appState.activeTrack = '';
        }

        saveState();
        renderAllViews();
        if (code) {
          const picked = ELECTIVE_CATALOG.get(code);
          showToast(`Đã chọn ${picked.maHP} — ${picked.tenHP} cho ${slotId === 26 ? 'Tự chọn 1 (Kỳ 4)' : 'Tự chọn 2 (Kỳ 5)'}.`, 'success');
        }
      });
    });
  }

  function updateCourseStatus(courseId, newStatus) {
    appState.statuses[courseId] = newStatus;
    saveState();
    syncWhatIfFromStudyingIfDefault();
    renderAllViews();
    const course = INITIAL_COURSES.find((c) => c.id === courseId);
    if (course) {
      showToast(`Đã cập nhật ${course.maHP} sang trạng thái "${newStatus}".`, newStatus === 'Đã qua' ? 'success' : 'info');
    }
  }

  function handleCourseGradeChange(courseId, rawValue) {
    const trimmed = String(rawValue ?? '').trim();
    const course = INITIAL_COURSES.find((c) => c.id === courseId);
    if (!course) return;

    if (trimmed === '') {
      appState.scores[courseId] = null;
      saveState();
      renderAllViews();
      showToast(`Đã xóa điểm môn ${course.maHP}.`, 'info');
      return;
    }

    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 10) {
      showToast('Điểm hệ 10 phải nằm trong khoảng từ 0.0 đến 10.0.', 'warning');
      renderRoadmap();
      return;
    }

    const conv = convertScore10(parsed);
    appState.scores[courseId] = conv.score10;

    if (conv.passed && appState.statuses[courseId] !== 'Đã qua') {
      appState.statuses[courseId] = 'Đã qua';
      showToast(
        `${course.maHP}: ${conv.score10.toFixed(1)} → Điểm ${conv.letter} (${conv.gpa4.toFixed(1)}) — Tự động chuyển sang "Đã qua"!`,
        'success'
      );
    } else if (!conv.passed) {
      if (appState.statuses[courseId] === 'Đã qua') {
        appState.statuses[courseId] = 'Đang học';
      }
      showToast(`${course.maHP}: ${conv.score10.toFixed(1)} → Điểm F (0.0) — Chưa qua môn, cần học lại.`, 'warning');
    } else {
      showToast(`Đã lưu điểm ${course.maHP}: ${conv.score10.toFixed(1)} → ${conv.letter} (Hệ 4: ${conv.gpa4.toFixed(1)}).`, 'success');
    }

    saveState();
    syncWhatIfFromStudyingIfDefault();
    renderAllViews();
  }

  function fillSampleKy1Grades() {
    Object.entries(SAMPLE_KY1_SCORES).forEach(([idStr, score]) => {
      const id = Number(idStr);
      appState.scores[id] = score;
      appState.statuses[id] = 'Đã qua';
    });
    // Đặt Kỳ 2 sang Đang học nếu tất cả Kỳ 2 vẫn đang Chưa học để What-if & TKB luôn có môn đang học
    const allKy2Unstarted = INITIAL_COURSES.filter((c) => c.hocKy === 'Kỳ 2').every(
      (c) => appState.statuses[c.id] === 'Chưa học'
    );
    if (allKy2Unstarted) {
      [6, 7, 8, 9, 10].forEach((id) => {
        appState.statuses[id] = 'Đang học';
      });
    }
    saveState();
    syncWhatIfFromStudying(true);
    renderAllViews();
    showToast('Đã nạp điểm mẫu Kỳ 1 (17 TC) & chuyển 5 môn Kỳ 2 sang "Đang học"!', 'success');
  }

  function syncFilterInputs() {
    const searchEl = document.getElementById('courseSearchInput');
    const clearBtn = document.getElementById('clearSearchBtn');
    const typeEl = document.getElementById('typeFilterSelect');
    const statusEl = document.getElementById('statusFilterSelect');
    if (searchEl) searchEl.value = searchQuery;
    if (clearBtn) clearBtn.classList.toggle('hidden', !searchQuery);
    if (typeEl) typeEl.value = typeFilter;
    if (statusEl) statusEl.value = statusFilter;
  }

  /* ========================================================================
     8. RENDER MODULE 3: CÔNG CỤ TÍNH GPA / CPA & MÔ PHỎNG WHAT-IF
     ======================================================================== */

  function syncWhatIfFromStudying(force = false) {
    if (!force && whatIfRows.length > 0) return;
    const studying = getResolvedCourses().filter((c) => c.trangThai === 'Đang học');
    if (studying.length > 0) {
      whatIfRows = studying.map((c, idx) => ({
        id: `wi-${c.id}-${idx}`,
        name: `${c.maHP} — ${c.tenHP}`,
        credits: c.soTC,
        score10: 8.0
      }));
    } else {
      whatIfRows = [
        { id: `wi-custom-1`, name: 'Môn dự kiến 1 (VD: TIN3084)', credits: 4, score10: 8.5 },
        { id: `wi-custom-2`, name: 'Môn dự kiến 2 (VD: TIN3073)', credits: 3, score10: 8.0 }
      ];
    }
  }

  function syncWhatIfFromStudyingIfDefault() {
    if (whatIfRows.length === 0) {
      syncWhatIfFromStudying(true);
    }
  }

  function renderGpaModule() {
    const courses = getResolvedCourses();
    const stats = computeStats(courses);

    // 4 KPI Summary Cards
    const cpa4El = document.getElementById('gpaSummaryCpa4');
    const rankEl = document.getElementById('gpaSummaryRank');
    const creditsSubEl = document.getElementById('gpaSummaryCreditsSub');
    const cpa10El = document.getElementById('gpaSummaryCpa10');

    if (stats.cpa4 !== null) {
      cpa4El.textContent = stats.cpa4.toFixed(2);
      rankEl.textContent = stats.rank.label;
      rankEl.className = `rank-pill ${stats.rank.cls}`;
      creditsSubEl.textContent = `Dựa trên ${stats.gradedCredits} TC (${stats.gradedCourseCount} môn đã có điểm)`;
      cpa10El.textContent = stats.cpa10.toFixed(2);
    } else {
      cpa4El.textContent = '--';
      rankEl.textContent = 'Chưa có điểm';
      rankEl.className = 'rank-pill rank-none';
      creditsSubEl.textContent = 'Chưa có môn nào được nhập điểm';
      cpa10El.textContent = '--';
    }

    document.getElementById('gpaHighGradesCount').textContent = `${stats.highGradeCourses.length} môn`;
    document.getElementById('gpaHighGradesSub').textContent =
      stats.highGradeCourses.length > 0
        ? stats.highGradeCourses.slice(0, 3).map((c) => `${c.maHP} (${c.gradeInfo.letter})`).join(', ')
        : 'Chưa có môn đạt từ 8.0 trở lên';

    document.getElementById('gpaLowGradesCount').textContent = `${stats.lowGradeCourses.length} môn`;
    document.getElementById('gpaLowGradesSub').textContent =
      stats.lowGradeCourses.length > 0
        ? `Cần cải thiện: ${stats.lowGradeCourses.map((c) => `${c.maHP} (${c.gradeInfo.letter})`).join(', ')}`
        : 'Không có môn dưới 5.5 — Rất tốt!';

    // Bảng tổng kết GPA từng học kỳ
    const semTbody = document.getElementById('semesterGpaTableBody');
    const semRowsHtml = SEMESTER_OVERVIEW.map((s) => {
      const b = stats.bySemester[s.hocKy];
      const rank = getAcademicRank(b.gpa4);
      return `
        <tr>
          <td><strong>${s.hocKy}</strong> <span style="color:var(--text-muted);font-size:0.75rem;">(${s.namHoc})</span></td>
          <td>${b.gradedCount} / ${b.totalCount}</td>
          <td>${b.gradedCredits} / ${b.totalCredits} TC</td>
          <td><strong>${b.gpa10 !== null ? b.gpa10.toFixed(2) : '--'}</strong></td>
          <td><strong>${b.gpa4 !== null ? b.gpa4.toFixed(2) : '--'}</strong></td>
          <td><span class="rank-pill ${rank.cls}">${rank.label}</span></td>
        </tr>
      `;
    }).join('');

    const totalRowHtml = `
      <tr style="background:var(--husc-tint);font-weight:700;">
        <td><strong>TOÀN KHÓA (CPA)</strong></td>
        <td>${stats.gradedCourseCount} / 44</td>
        <td>${stats.gradedCredits} TC</td>
        <td><strong>${stats.cpa10 !== null ? stats.cpa10.toFixed(2) : '--'}</strong></td>
        <td><strong>${stats.cpa4 !== null ? stats.cpa4.toFixed(2) : '--'}</strong></td>
        <td><span class="rank-pill ${stats.rank.cls}">${stats.rank.label}</span></td>
      </tr>
    `;
    semTbody.innerHTML = semRowsHtml + totalRowHtml;

    // Công cụ tính mục tiêu tốt nghiệp
    const remInput = document.getElementById('targetRemainingCreditsInput');
    const defaultRem = Math.max(1, GRADUATION_TARGET - stats.gradedCredits);
    if (!targetRemainingOverridden) {
      remInput.value = String(defaultRem);
    }
    document.getElementById('targetRemainingHint').textContent = `Gợi ý theo mốc 127 TC: còn ${defaultRem} TC chưa có điểm`;
    renderTargetCpaResult(stats);

    // Chế độ Tính thử / Giả lập (What-if)
    syncWhatIfFromStudyingIfDefault();
    renderWhatIfCalculator(stats);
  }

  function renderTargetCpaResult(stats = computeStats()) {
    const targetInput = document.getElementById('targetCpaInput');
    const remInput = document.getElementById('targetRemainingCreditsInput');
    const box = document.getElementById('targetCpaResultBox');

    const targetCpa = Math.min(4.0, Math.max(2.0, Number(targetInput.value) || 3.2));
    const remCredits = Math.max(1, Math.min(139, Math.round(Number(remInput.value) || 1)));

    const totalPlannedCredits = stats.gradedCredits + remCredits;
    const neededTotalQP = targetCpa * totalPlannedCredits;
    const neededRemQP = neededTotalQP - stats.qualityPoints4;
    const requiredAvgGpa4 = neededRemQP / remCredits;

    box.classList.remove('achieved', 'infeasible');

    if (requiredAvgGpa4 <= 0) {
      box.classList.add('achieved');
      box.innerHTML = `
        <div><strong>Mục tiêu CPA ${targetCpa.toFixed(2)}:</strong></div>
        <div class="target-big-num">Đã vượt mốc an toàn!</div>
        <p>Với điểm tích lũy hiện tại (<strong>${stats.cpa4 !== null ? stats.cpa4.toFixed(2) : '--'}</strong>), bạn đã tạo khoảng đệm rất lớn cho mục tiêu này.</p>
      `;
      return;
    }

    if (requiredAvgGpa4 > 4.0) {
      box.classList.add('infeasible');
      const maxReachable = (stats.qualityPoints4 + remCredits * 4.0) / totalPlannedCredits;
      const improveHint =
        stats.lowGradeCourses.length > 0
          ? ` Hãy đăng ký <strong>học cải thiện</strong> các môn điểm thấp (${stats.lowGradeCourses.map((c) => c.maHP).join(', ')}) để thay thế điểm cũ!`
          : ' Hãy tăng thêm số tín chỉ dự kiến (lộ trình chuẩn có tới 139 TC) hoặc học cải thiện các môn dưới B+.';
      box.innerHTML = `
        <div><strong>Không thể đạt CPA ${targetCpa.toFixed(2)} chỉ với ${remCredits} TC mới</strong></div>
        <div class="target-big-num">Cần ${requiredAvgGpa4.toFixed(2)} / 4.0 (&gt; 4.00)</div>
        <p>Kể cả đạt toàn bộ điểm <strong>A (4.0)</strong> trong ${remCredits} TC còn lại, CPA tối đa đạt được là <strong>${maxReachable.toFixed(2)}</strong>.${improveHint}</p>
      `;
      return;
    }

    const eqRank = getAcademicRank(targetCpa).label;
    box.innerHTML = `
      <div>Để đạt <strong>CPA ${targetCpa.toFixed(2)} (Bằng ${eqRank})</strong> với ${remCredits} TC sắp tới:</div>
      <div class="target-big-num">Tối thiểu ${requiredAvgGpa4.toFixed(2)} / 4.0</div>
      <p>Bạn cần duy trì trung bình <strong>${describeRequiredGpa4(requiredAvgGpa4)}</strong> cho toàn bộ <strong>${remCredits} tín chỉ</strong> dự kiến học tiếp.</p>
    `;
  }

  function renderWhatIfCalculator(stats = computeStats()) {
    const tbody = document.getElementById('whatIfTableBody');
    const resultPanel = document.getElementById('whatIfResultPanel');

    if (whatIfRows.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align:center;color:var(--text-muted);padding:20px;">
            Chưa có dòng giả lập nào. Nhấn <strong>"Thêm môn giả lập"</strong> hoặc <strong>"Nạp môn Đang học"</strong>.
          </td>
        </tr>
      `;
    } else {
      tbody.innerHTML = whatIfRows
        .map((row) => {
          const conv = convertScore10(row.score10);
          const convHtml = conv
            ? `<span class="grade-pill ${conv.cls}">${conv.letter}</span> <span style="font-size:0.76rem;color:var(--text-muted);">(${conv.gpa4.toFixed(1)})</span>`
            : '<span class="grade-pill grade-empty">--</span>';
          return `
            <tr data-wi-id="${row.id}">
              <td>
                <input type="text" class="whatif-input js-wi-name" value="${escapeHtml(row.name)}" placeholder="Tên học phần..." />
              </td>
              <td>
                <input type="number" class="whatif-input whatif-num js-wi-credits" min="1" max="10" step="1" value="${row.credits}" />
              </td>
              <td>
                <input type="number" class="whatif-input whatif-num js-wi-score" min="0" max="10" step="0.1" value="${row.score10 !== null && row.score10 !== '' ? row.score10 : ''}" placeholder="0-10" />
              </td>
              <td>${convHtml}</td>
              <td style="text-align:center;">
                <button type="button" class="whatif-del-btn js-wi-del" aria-label="Xóa dòng" title="Xóa dòng">
                  <i data-lucide="x"></i>
                </button>
              </td>
            </tr>
          `;
        })
        .join('');

      tbody.querySelectorAll('tr[data-wi-id]').forEach((tr) => {
        const rowId = tr.dataset.wiId;
        const rowObj = whatIfRows.find((r) => r.id === rowId);
        if (!rowObj) return;

        tr.querySelector('.js-wi-name').addEventListener('input', (e) => {
          rowObj.name = e.target.value;
        });

        tr.querySelector('.js-wi-credits').addEventListener('change', (e) => {
          rowObj.credits = Math.max(1, Math.min(10, Math.round(Number(e.target.value) || 3)));
          renderWhatIfCalculator(computeStats());
        });

        tr.querySelector('.js-wi-score').addEventListener('change', (e) => {
          const v = String(e.target.value).trim();
          if (v === '') {
            rowObj.score10 = '';
          } else {
            const c = convertScore10(v);
            rowObj.score10 = c ? c.score10 : 0;
          }
          renderWhatIfCalculator(computeStats());
        });

        tr.querySelector('.js-wi-del').addEventListener('click', () => {
          whatIfRows = whatIfRows.filter((r) => r.id !== rowId);
          renderWhatIfCalculator(computeStats());
        });
      });
    }

    // Tính kết quả What-if
    let simCredits = 0;
    let simQp4 = 0;
    let simQp10 = 0;
    whatIfRows.forEach((r) => {
      const conv = convertScore10(r.score10);
      const tc = Number(r.credits) || 0;
      if (conv && tc > 0) {
        simCredits += tc;
        simQp4 += conv.gpa4 * tc;
        simQp10 += conv.score10 * tc;
      }
    });

    const simGpa4 = simCredits > 0 ? simQp4 / simCredits : null;
    const simGpa10 = simCredits > 0 ? simQp10 / simCredits : null;
    const newTotalCredits = stats.gradedCredits + simCredits;
    const newCpa4 = newTotalCredits > 0 ? (stats.qualityPoints4 + simQp4) / newTotalCredits : null;
    const newCpa10 = newTotalCredits > 0 ? (stats.qualityPoints10 + simQp10) / newTotalCredits : null;

    let deltaHtml = '<span class="delta-badge delta-flat">Mới</span>';
    if (stats.cpa4 !== null && newCpa4 !== null) {
      const diff = newCpa4 - stats.cpa4;
      if (Math.abs(diff) < 0.005) {
        deltaHtml = '<span class="delta-badge delta-flat">0.00</span>';
      } else if (diff > 0) {
        deltaHtml = `<span class="delta-badge delta-up">+${diff.toFixed(2)}</span>`;
      } else {
        deltaHtml = `<span class="delta-badge delta-down">${diff.toFixed(2)}</span>`;
      }
    }

    const newRank = getAcademicRank(newCpa4);
    resultPanel.innerHTML = `
      <div class="whatif-metric">
        <div class="whatif-metric-label">GPA dự kiến nhóm môn giả lập (${simCredits} TC)</div>
        <div class="whatif-metric-val">
          <span>${simGpa4 !== null ? simGpa4.toFixed(2) : '--'} <small style="font-size:0.76rem;color:var(--text-muted);font-weight:600;">/ 4.0</small></span>
          <span style="font-size:0.82rem;color:var(--text-secondary);">Hệ 10: ${simGpa10 !== null ? simGpa10.toFixed(2) : '--'}</span>
        </div>
      </div>

      <div class="whatif-metric" style="border-color:var(--husc-royal);">
        <div class="whatif-metric-label">CPA toàn khóa MỚI sau giả lập (${newTotalCredits} TC)</div>
        <div class="whatif-metric-val">
          <span>${newCpa4 !== null ? newCpa4.toFixed(2) : '--'} <small style="font-size:0.76rem;color:var(--text-muted);font-weight:600;">/ 4.0</small></span>
          ${deltaHtml}
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px;font-size:0.79rem;color:var(--text-secondary);">
          <span>Hệ 10 mới: <strong>${newCpa10 !== null ? newCpa10.toFixed(2) : '--'}</strong></span>
          <span class="rank-pill ${newRank.cls}">${newRank.label}</span>
        </div>
      </div>

      <p style="font-size:0.77rem;color:var(--text-muted);line-height:1.45;">
        So sánh với CPA hiện tại: <strong>${stats.cpa4 !== null ? stats.cpa4.toFixed(2) : 'Chưa có điểm'}</strong> (${stats.gradedCredits} TC thực tế). Dữ liệu giả lập không làm thay đổi bảng điểm chính thức.
      </p>
    `;

    refreshIcons();
  }

  /* ========================================================================
     9. RENDER MODULE 4: QUẢN LÝ THỜI KHÓA BIỂU (TKB) THÔNG MINH
     ======================================================================== */

  function renderTimetable() {
    const ttStats = computeTimetableStats();

    // Summary Strip
    const stripEl = document.getElementById('timetableSummaryStrip');
    const busiestLabel = ttStats.busiestDay
      ? `${DAY_LABELS[ttStats.busiestDay]} (${ttStats.maxDayPeriods} tiết)`
      : 'Chưa có lịch';

    const hasConflict = ttStats.conflicts.length > 0;
    stripEl.innerHTML = `
      <div class="tt-stat-card">
        <span class="tt-stat-icon"><i data-lucide="calendar-clock"></i></span>
        <div>
          <div class="tt-stat-label">Tổng buổi / tiết tuần</div>
          <div class="tt-stat-val">${ttStats.totalSessions} buổi (${ttStats.totalPeriods} tiết)</div>
        </div>
      </div>
      <div class="tt-stat-card">
        <span class="tt-stat-icon"><i data-lucide="book-open"></i></span>
        <div>
          <div class="tt-stat-label">Số học phần trong TKB</div>
          <div class="tt-stat-val">${ttStats.uniqueCourseCount} học phần</div>
        </div>
      </div>
      <div class="tt-stat-card">
        <span class="tt-stat-icon"><i data-lucide="flame"></i></span>
        <div>
          <div class="tt-stat-label">Ngày học dày nhất</div>
          <div class="tt-stat-val">${busiestLabel}</div>
        </div>
      </div>
      <div class="tt-stat-card">
        <span class="tt-stat-icon ${hasConflict ? 'err' : 'ok'}"><i data-lucide="${hasConflict ? 'alert-octagon' : 'shield-check'}"></i></span>
        <div>
          <div class="tt-stat-label">Kiểm tra trùng lịch</div>
          <div class="tt-stat-val">${hasConflict ? `${ttStats.conflicts.length} cặp bị trùng!` : 'Không trùng lịch'}</div>
        </div>
      </div>
    `;

    // Conflict Banner
    const conflictBanner = document.getElementById('timetableConflictBanner');
    conflictBanner.classList.toggle('hidden', !hasConflict);
    if (hasConflict) {
      const desc = ttStats.conflicts
        .map(
          ([a, b]) =>
            `${DAY_LABELS[a.day]}: "${a.maHP || a.tenHP}" (Tiết ${a.startPeriod}–${a.endPeriod}) trùng với "${b.maHP || b.tenHP}" (Tiết ${b.startPeriod}–${b.endPeriod})`
        )
        .join(' | ');
      document.getElementById('timetableConflictDetails').textContent = desc;
    }

    // Weekly Grid (3 sessions x 7 days)
    const tbody = document.getElementById('timetableGridBody');
    const days = [2, 3, 4, 5, 6, 7, 8];

    tbody.innerHTML = TIMETABLE_SESSIONS.map((session) => {
      const dayCellsHtml = days
        .map((day) => {
          const items = appState.timetable
            .filter((item) => item.day === day && item.startPeriod >= session.min && item.startPeriod <= session.max)
            .sort((a, b) => a.startPeriod - b.startPeriod);

          if (items.length === 0) {
            return `
              <td class="tt-cell">
                <button type="button" class="tt-empty-slot" data-quick-add-day="${day}" data-quick-add-start="${session.min}" title="Nhấn để thêm lịch vào ${DAY_LABELS[day]} (${session.label})">
                  + Thêm lịch
                </button>
              </td>
            `;
          }

          const cardsHtml = items
            .map((ev) => {
              const isConf = ttStats.conflictIds.has(ev.id);
              const timeStr = getPeriodTimeRange(ev.startPeriod, ev.endPeriod);
              return `
                <div class="tt-event-card tt-color-${ev.color} ${isConf ? 'tt-conflict' : ''}" data-edit-tt="${ev.id}">
                  <div class="tt-event-top">
                    <span class="tt-event-period">Tiết ${ev.startPeriod}–${ev.endPeriod}</span>
                    <div class="tt-event-actions">
                      <button type="button" class="tt-mini-btn js-tt-edit" data-id="${ev.id}" title="Chỉnh sửa" aria-label="Sửa lịch học">
                        <i data-lucide="pencil"></i>
                      </button>
                      <button type="button" class="tt-mini-btn del js-tt-del" data-id="${ev.id}" title="Xóa lịch" aria-label="Xóa lịch học">
                        <i data-lucide="trash-2"></i>
                      </button>
                    </div>
                  </div>
                  ${ev.maHP ? `<div class="tt-event-code">${escapeHtml(ev.maHP)}</div>` : ''}
                  <div class="tt-event-name">${escapeHtml(ev.tenHP)}</div>
                  <div class="tt-event-meta">
                    ${timeStr ? `<span>🕒 ${timeStr}</span>` : ''}
                    ${ev.room ? `<span>📍 ${escapeHtml(ev.room)}</span>` : ''}
                    ${ev.lecturer ? `<span>👤 ${escapeHtml(ev.lecturer)}</span>` : ''}
                  </div>
                </div>
              `;
            })
            .join('');

          return `
            <td class="tt-cell">
              <div class="tt-cell-stack">${cardsHtml}</div>
            </td>
          `;
        })
        .join('');

      return `
        <tr>
          <td class="tt-session-cell">
            <div class="tt-session-name">${session.label}</div>
            <div class="tt-session-range">${session.range}</div>
            <div class="tt-session-time">${session.time}</div>
          </td>
          ${dayCellsHtml}
        </tr>
      `;
    }).join('');

    // Gắn sự kiện click ô trống thêm nhanh
    tbody.querySelectorAll('[data-quick-add-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const day = Number(btn.dataset.quickAddDay);
        const start = Number(btn.dataset.quickAddStart);
        openScheduleModal({ day, startPeriod: start, endPeriod: Math.min(start + 2, start <= 5 ? 5 : start <= 10 ? 10 : 12) });
      });
    });

    // Gắn sự kiện sửa / xóa thẻ lịch học
    tbody.querySelectorAll('.js-tt-edit').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const item = appState.timetable.find((x) => x.id === btn.dataset.id);
        if (item) openScheduleModal(item);
      });
    });

    tbody.querySelectorAll('.js-tt-del').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteScheduleItem(btn.dataset.id);
      });
    });

    tbody.querySelectorAll('[data-edit-tt]').forEach((card) => {
      card.addEventListener('click', () => {
        const item = appState.timetable.find((x) => x.id === card.dataset.editTt);
        if (item) openScheduleModal(item);
      });
    });

    refreshIcons();
  }

  function populateScheduleFormSelects() {
    const startSel = document.getElementById('scheduleStartSelect');
    const endSel = document.getElementById('scheduleEndSelect');
    const periodOptions = Array.from({ length: 12 }, (_, idx) => {
      const p = idx + 1;
      const t = PERIOD_TIMES[p];
      return `<option value="${p}">Tiết ${p} (${t.start}–${t.end})</option>`;
    }).join('');
    startSel.innerHTML = periodOptions;
    endSel.innerHTML = periodOptions;
  }

  function refreshScheduleStudyingDropdown(selectedCode = '') {
    const sel = document.getElementById('scheduleCourseSelect');
    const courses = getResolvedCourses();
    const studying = courses.filter((c) => c.trangThai === 'Đang học');
    const others = courses.filter((c) => c.trangThai !== 'Đang học');

    let html = `<option value="">-- Nhập môn khác / Tự gõ tên môn --</option>`;
    if (studying.length > 0) {
      html += `<optgroup label="Các môn đang ở trạng thái Đang học (${studying.length})">`;
      html += studying
        .map((c) => `<option value="${c.maHP}" ${c.maHP === selectedCode ? 'selected' : ''}>${c.maHP} — ${escapeHtml(c.tenHP)} (${c.soTC} TC)</option>`)
        .join('');
      html += `</optgroup>`;
    }
    html += `<optgroup label="Các học phần khác trong lộ trình K50">`;
    html += others
      .slice(0, 20)
      .map((c) => `<option value="${c.maHP}" ${c.maHP === selectedCode ? 'selected' : ''}>${c.maHP} — ${escapeHtml(c.tenHP)} (${c.hocKy})</option>`)
      .join('');
    html += `</optgroup>`;
    sel.innerHTML = html;
  }

  function updateScheduleConflictPreview() {
    const editId = document.getElementById('scheduleEditId').value;
    const day = Number(document.getElementById('scheduleDaySelect').value);
    const startPeriod = Number(document.getElementById('scheduleStartSelect').value);
    const endPeriod = Number(document.getElementById('scheduleEndSelect').value);

    const previewEl = document.getElementById('scheduleConflictPreview');
    const textEl = document.getElementById('scheduleConflictPreviewText');
    const saveBtn = document.getElementById('saveScheduleBtn');

    if (endPeriod < startPeriod) {
      previewEl.classList.remove('hidden');
      textEl.textContent = 'Tiết kết thúc phải lớn hơn hoặc bằng Tiết bắt đầu.';
      saveBtn.disabled = true;
      return true;
    }

    const hits = findConflictsForCandidate({ day, startPeriod, endPeriod }, editId);
    if (hits.length > 0) {
      const names = hits.map((h) => `${h.maHP ? h.maHP + ' - ' : ''}${h.tenHP} (Tiết ${h.startPeriod}–${h.endPeriod})`).join('; ');
      previewEl.classList.remove('hidden');
      textEl.textContent = `Trùng lịch vào ${DAY_LABELS[day]} với: ${names}. Hãy chọn thứ hoặc khung tiết khác!`;
      saveBtn.disabled = true;
      return true;
    }

    previewEl.classList.add('hidden');
    saveBtn.disabled = false;
    return false;
  }

  function openScheduleModal(preset = {}) {
    const isEdit = Boolean(preset && preset.id);
    document.getElementById('scheduleModalTitle').textContent = isEdit ? 'Chỉnh sửa lịch học' : 'Thêm lịch học mới';
    document.getElementById('scheduleEditId').value = isEdit ? preset.id : '';
    document.getElementById('deleteScheduleItemBtn').classList.toggle('hidden', !isEdit);

    refreshScheduleStudyingDropdown(preset.maHP || '');

    document.getElementById('scheduleCodeInput').value = preset.maHP || '';
    document.getElementById('scheduleNameInput').value = preset.tenHP || '';
    document.getElementById('scheduleDaySelect').value = String(preset.day || 2);
    document.getElementById('scheduleStartSelect').value = String(preset.startPeriod || 1);
    document.getElementById('scheduleEndSelect').value = String(preset.endPeriod || 3);
    document.getElementById('scheduleRoomInput').value = preset.room || '';
    document.getElementById('scheduleLecturerInput').value = preset.lecturer || '';

    selectedScheduleColor = VALID_COLORS.includes(preset.color) ? preset.color : 'blue';
    document.querySelectorAll('#scheduleColorPicker .color-swatch').forEach((sw) => {
      sw.classList.toggle('active', sw.dataset.color === selectedScheduleColor);
    });

    updateScheduleConflictPreview();
    document.getElementById('scheduleModalBackdrop').classList.remove('hidden');
    refreshIcons();
  }

  function closeScheduleModal() {
    document.getElementById('scheduleModalBackdrop').classList.add('hidden');
  }

  function deleteScheduleItem(id) {
    appState.timetable = appState.timetable.filter((item) => item.id !== id);
    saveState();
    renderTimetable();
    renderAiContextSidebar();
    evaluateAndRenderNotifications(false);
    showToast('Đã xóa lịch học khỏi Thời khóa biểu.', 'info');
  }

  function loadSampleKy1Timetable() {
    appState.timetable = SAMPLE_KY1_TIMETABLE.map((item) => ({ ...item }));
    saveState();
    renderTimetable();
    renderAiContextSidebar();
    evaluateAndRenderNotifications(true);
    showToast('Đã tạo Thời khóa biểu mẫu Kỳ 1 (6 buổi học, 0 trùng lịch)!', 'success');
  }

  /* ========================================================================
     10. RENDER MODULE 5: TRỢ LÝ AI GEMINI & CẨM NANG QUY CHẾ
     ======================================================================== */

  function renderHandbook() {
    const tracksGrid = document.getElementById('careerTracksGrid');
    const principlesGrid = document.getElementById('goldenPrinciplesGrid');

    tracksGrid.innerHTML = CAREER_TRACKS.map((track) => {
      const isApplied = appState.activeTrack === track.id;
      const e1 = ELECTIVE_CATALOG.get(track.defaultElective1);
      const e2 = ELECTIVE_CATALOG.get(track.defaultElective2);

      const courseListHtml = track.electives
        .map(
          (e) => `
            <li class="track-course-item">
              <div class="track-course-top">
                <span class="track-course-code">${e.maHP}</span>
                <span class="track-course-tc">${e.soTC} TC</span>
              </div>
              <div class="track-course-name">${escapeHtml(e.tenHP)}</div>
              <div class="track-course-reason">${escapeHtml(e.lyDo)}</div>
            </li>
          `
        )
        .join('');

      return `
        <article class="track-card ${track.className} ${isApplied ? 'applied' : ''}">
          <div class="track-head">
            <span class="track-icon"><i data-lucide="${track.icon}"></i></span>
            ${isApplied ? '<span class="track-applied-pill">Đang áp dụng</span>' : ''}
          </div>
          <h3>${escapeHtml(track.name)}</h3>
          <p class="track-desc">${escapeHtml(track.description)}</p>
          <ul class="track-courses">${courseListHtml}</ul>
          <div class="track-default-pair">
            Tự động điền: <strong>Tự chọn 1 (Kỳ 4):</strong> ${e1.maHP} &middot; <strong>Tự chọn 2 (Kỳ 5):</strong> ${e2.maHP}
          </div>
          <button type="button" class="btn ${isApplied ? 'btn-secondary' : 'btn-primary'} full-width" data-apply-track="${track.id}">
            <i data-lucide="${isApplied ? 'check' : 'wand-2'}"></i>
            <span>${isApplied ? 'Đã áp dụng định hướng này' : 'Áp dụng định hướng này vào kế hoạch'}</span>
          </button>
        </article>
      `;
    }).join('');

    tracksGrid.querySelectorAll('[data-apply-track]').forEach((btn) => {
      btn.addEventListener('click', () => applyCareerTrack(btn.dataset.applyTrack));
    });

    principlesGrid.innerHTML = GOLDEN_PRINCIPLES.map((p) => {
      const tagsHtml = p.tags.map((t) => `<span class="principle-tag">${escapeHtml(t)}</span>`).join('');
      return `
        <article class="principle-card">
          <div class="principle-top">
            <span class="principle-badge">0${p.stt}</span>
            <h3>${escapeHtml(p.title)}</h3>
          </div>
          <p>${escapeHtml(p.action)}</p>
          <div class="principle-tags">${tagsHtml}</div>
        </article>
      `;
    }).join('');
  }

  function applyCareerTrack(trackId) {
    const track = CAREER_TRACKS.find((t) => t.id === trackId);
    if (!track) return;
    appState.activeTrack = track.id;
    appState.electives[26] = track.defaultElective1;
    appState.electives[32] = track.defaultElective2;
    saveState();
    renderAllViews();
    const e1 = ELECTIVE_CATALOG.get(track.defaultElective1);
    const e2 = ELECTIVE_CATALOG.get(track.defaultElective2);
    showToast(`Đã áp dụng hướng ${track.shortName}: Tự chọn 1 = ${e1.maHP}, Tự chọn 2 = ${e2.maHP}!`, 'success');
  }

  function updateApiStatusUi() {
    const apiKey = getApiKey();
    const model = getSelectedModel();
    const isOnline = Boolean(apiKey);

    document.getElementById('headerApiDot').classList.toggle('online', isOnline);
    document.getElementById('headerApiDot').classList.toggle('offline', !isOnline);

    document.getElementById('modalApiDot').classList.toggle('online', isOnline);
    document.getElementById('modalApiDot').classList.toggle('offline', !isOnline);
    document.getElementById('modalApiStatusText').textContent = isOnline
      ? `Đã kết nối Gemini API (${model}) — Sẵn sàng tư vấn chuyên sâu`
      : 'Chưa cấu hình API Key — Đang dùng Chế độ Demo Offline';

    const aiBanner = document.getElementById('aiModeBanner');
    const aiDot = document.getElementById('aiPanelDot');
    const aiModeTitle = document.getElementById('aiModeTitle');
    const aiModeSubtitle = document.getElementById('aiModeSubtitle');
    const bannerBtn = document.getElementById('bannerOpenApiBtn');
    const modelBadge = document.getElementById('chatModelBadge');

    aiBanner.classList.toggle('online', isOnline);
    aiBanner.classList.toggle('offline', !isOnline);
    aiDot.classList.toggle('online', isOnline);
    aiDot.classList.toggle('offline', !isOnline);

    if (isOnline) {
      aiModeTitle.textContent = 'Đã kết nối Google Gemini AI';
      aiModeSubtitle.textContent = `Mô hình ${model} (tự động chuyển dự phòng nếu cao tải 503).`;
      bannerBtn.innerHTML = '<i data-lucide="settings"></i><span>Đổi Key / Mô hình</span>';
      modelBadge.textContent = `Gemini Live · ${model}`;
    } else {
      aiModeTitle.textContent = 'Chế độ Demo thông minh (Offline)';
      aiModeSubtitle.textContent =
        'Phân tích trực tiếp 44 học phần, CPA & TKB. Nhập Gemini API Key miễn phí để mở khóa tư vấn chuyên sâu.';
      bannerBtn.innerHTML = '<i data-lucide="key-round"></i><span>Nhập Gemini API Key</span>';
      modelBadge.textContent = 'Offline Demo Engine';
    }
  }

  function renderAiContextSidebar() {
    const courses = getResolvedCourses();
    const stats = computeStats(courses);
    const ttStats = computeTimetableStats();
    const activeTrackObj = CAREER_TRACKS.find((t) => t.id === appState.activeTrack);

    const cpaLabel = stats.cpa4 !== null ? `${stats.cpa4.toFixed(2)} (${stats.rank.label})` : 'Chưa có điểm';
    const ttLabel =
      ttStats.totalSessions > 0 ? `${ttStats.totalSessions} buổi · ${ttStats.totalPeriods} tiết/tuần` : 'Chưa tạo TKB';

    document.getElementById('aiContextMetrics').innerHTML = `
      <li><span>Tín chỉ tích lũy</span><strong>${stats.passedCredits} / ${GRADUATION_TARGET} TC (${stats.progressPercent.toFixed(1)}%)</strong></li>
      <li><span>Đang học</span><strong>${stats.studyingCredits} TC (${stats.studyingCount} môn)</strong></li>
      <li><span>CPA Hệ 4</span><strong>${cpaLabel}</strong></li>
      <li><span>Môn điểm thấp (&lt;5.5)</span><strong>${stats.lowGradeCourses.length} môn</strong></li>
      <li><span>Thời khóa biểu</span><strong>${ttLabel}</strong></li>
      <li><span>Định hướng</span><strong>${activeTrackObj ? activeTrackObj.shortName : 'Chưa chọn'}</strong></li>
    `;

    document.getElementById('aiContextPrereqs').innerHTML = stats.prereqCourses
      .map((c) => {
        const cls = getStatusClass(c.trangThai);
        return `
          <div class="ctx-prereq-row">
            <span><strong>${c.maHP}</strong> (${c.soTC} TC)</span>
            <span class="ctx-prereq-tag ${cls}">${c.trangThai}</span>
          </div>
        `;
      })
      .join('');
  }

  // Context-Aware System Instruction gửi kèm TẤT CẢ: tín chỉ, CPA, điểm thấp, môn tiên quyết & TKB
  function buildSystemInstruction() {
    const courses = getResolvedCourses();
    const stats = computeStats(courses);
    const ttStats = computeTimetableStats();

    const studyingList = courses
      .filter((c) => c.trangThai === 'Đang học')
      .map((c) => `${c.maHP} - ${c.tenHP} (${c.soTC} TC, ${c.hocKy})`)
      .join('; ');

    const gradedList = courses
      .filter((c) => c.gradeInfo)
      .map((c) => `${c.maHP}(${c.soTC}TC): ${c.gradeInfo.score10.toFixed(1)}/${c.gradeInfo.letter}/${c.gradeInfo.gpa4.toFixed(1)}`)
      .join(', ');

    const lowScoreList = courses
      .filter((c) => c.gradeInfo && c.gradeInfo.score10 < 6.5)
      .map((c) => `${c.maHP} - ${c.tenHP} (${c.soTC} TC): ${c.gradeInfo.score10.toFixed(1)} (${c.gradeInfo.letter})`)
      .join('; ');

    const unpassedPrereqs = stats.unpassedPrereqs
      .map((c) => `${c.maHP} - ${c.tenHP} (${c.soTC} TC, ${c.hocKy}, ${c.trangThai})`)
      .join('; ');

    const timetableLines =
      appState.timetable.length > 0
        ? appState.timetable
            .slice()
            .sort((a, b) => a.day - b.day || a.startPeriod - b.startPeriod)
            .map(
              (ev) =>
                `- ${DAY_LABELS[ev.day]} | Tiết ${ev.startPeriod}–${ev.endPeriod} (${getPeriodTimeRange(ev.startPeriod, ev.endPeriod)}) | ${ev.maHP || ''} ${ev.tenHP} | Phòng: ${ev.room || 'Chưa rõ'}`
            )
            .join('\n')
        : 'Chưa có lịch học nào trong Thời khóa biểu.';

    const activeTrackObj = CAREER_TRACKS.find((t) => t.id === appState.activeTrack);
    const e1 = ELECTIVE_CATALOG.get(appState.electives[26]);
    const e2 = ELECTIVE_CATALOG.get(appState.electives[32]);

    const curriculumCompact = courses
      .map((c) => `${c.hocKy}|${c.maHP}|${c.tenHP}|${c.loaiHP}|${c.soTC}TC|${c.trangThai}|Diem:${c.diemHe10 !== null ? c.diemHe10.toFixed(1) : 'N/A'}`)
      .join('\n');

    const activeRemindersText =
      appState.reminders.filter((r) => !r.done).length > 0
        ? appState.reminders
            .filter((r) => !r.done)
            .map((r) => `- ${r.title} (Hạn: ${formatDateTimeVi(r.dueAt)}, Ưu tiên: ${r.priority})`)
            .join('\n')
        : 'Không có nhắc nhở deadline cá nhân.';

    return `Bạn là Trợ lý Cố vấn Học tập AI chuyên nghiệp hỗ trợ sinh viên ngành Công nghệ thông tin khóa 2026–2030 (K50), Trường Đại học Khoa học – Đại học Huế (HUSC).

QUY TẮC TRẢ LỜI:
- Trả lời bằng tiếng Việt súc tích, thân thiện, có cấu trúc rõ ràng (tiêu đề nhỏ, gạch đầu dòng, in đậm mã học phần và con số quan trọng).
- Cá nhân hóa sát thực tế dựa trên HỒ SƠ ĐIỂM SỐ, TÍN CHỈ VÀ THỜI KHÓA BIỂU bên dưới.
- Không bịa đặt mã môn ngoài danh sách 44 môn và 13 môn tự chọn gợi ý.

HỒ SƠ THỜI GIAN THỰC CỦA SINH VIÊN:
- Mục tiêu tốt nghiệp: ${GRADUATION_TARGET} TC (Tổng lộ trình chuẩn: 44 môn = ${TOTAL_ROADMAP_CREDITS} TC, dư 12 TC).
- Tín chỉ đã qua: ${stats.passedCredits} TC (${stats.passedCount}/44 môn, đạt ${stats.progressPercent.toFixed(1)}%). Còn thiếu: ${stats.remainingCredits} TC.
- Tín chỉ đang học: ${stats.studyingCredits} TC (${studyingList || 'Không có'}).
- CPA hiện tại: ${stats.cpa4 !== null ? `${stats.cpa4.toFixed(2)} / 4.0 (Hệ 10: ${stats.cpa10.toFixed(2)}, Xếp loại: ${stats.rank.label}, trên ${stats.gradedCredits} TC có điểm)` : 'Chưa nhập điểm môn nào'}.
- Điểm chi tiết các môn đã có điểm: ${gradedList || 'Chưa có'}.
- Các môn điểm dưới 6.5 (cân nhắc cải thiện để kéo CPA): ${lowScoreList || 'Không có'}.
- Tình trạng 4 môn tiên quyết cốt lõi: ${unpassedPrereqs ? 'CHƯA QUA: ' + unpassedPrereqs : 'ĐÃ HOÀN THÀNH CẢ 4 MÔN TIÊN QUYẾT!'}.
- Định hướng chuyên ngành: ${activeTrackObj ? activeTrackObj.name : 'Chưa chọn'}. Tự chọn 1: ${e1 ? e1.maHP : 'Chưa chọn'}. Tự chọn 2: ${e2 ? e2.maHP : 'Chưa chọn'}.
- Phương án Kỳ 8: ${appState.capstoneMode === 'thesis' ? 'Khóa luận tốt nghiệp TIN4019 (10 TC)' : '3 Chuyên đề tốt nghiệp TIN4054 + TIN4713 + TIN4723 (10 TC)'}.

THỜI KHÓA BIỂU HIỆN TẠI (${ttStats.totalSessions} buổi, ${ttStats.totalPeriods} tiết/tuần, ${ttStats.conflicts.length} xung đột):
${timetableLines}

NHẮC NHỞ DEADLINE / LỊCH THI CÁ NHÂN:
${activeRemindersText}

THANG ĐIỂM CHUẨN 8 BẬC:
>=8.5: A (4.0) | 8.0-8.4: B+ (3.5) | 7.0-7.9: B (3.0) | 6.5-6.9: C+ (2.5) | 5.5-6.4: C (2.0) | 5.0-5.4: D+ (1.5) | 4.0-4.9: D (1.0) | <4.0: F (0.0).

3 ĐỊNH HƯỚNG TỰ CHỌN:
- Web / Phần mềm: TIN4613, TIN4483, TIN4893, TIN4903, TIN4253.
- AI / Khoa học Dữ liệu: TIN4623, TIN4633, TIN4213, TIN4943.
- Mạng / ATTT: TIN3193, TIN4513, TIN4803, TIN4933.

3 NGUYÊN TẮC VÀNG:
1. Không nợ 4 môn tiên quyết TIN2015 (5 TC), TIN3084 (4 TC), TIN3183 (3 TC), TIN3044 (4 TC).
2. Tận dụng học kỳ hè năm 1–2 học vượt Lý luận chính trị (LLCT...) hoặc Toán (TOA...) để giảm tải năm 3–4 hoặc ra trường sớm 3.5 năm.
3. Kỳ 8 linh hoạt giữa Khóa luận TIN4019 (10 TC) hoặc 3 Chuyên đề tốt nghiệp (TIN4054 + TIN4713 + TIN4723 = 10 TC).

DANH SÁCH 44 HỌC PHẦN:
${curriculumCompact}`;
  }

  async function fetchGeminiSingleModel(model, apiKey, payload) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    let response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch {
      const err = new Error('Không thể kết nối tới máy chủ Google Gemini. Vui lòng kiểm tra Internet rồi thử lại.');
      err.code = 'NETWORK';
      throw err;
    }

    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok) {
      const apiMsg = data?.error?.message || '';
      const err = new Error(apiMsg || `HTTP ${response.status}`);
      err.status = response.status;
      if (response.status === 401 || response.status === 403 || (response.status === 400 && /API_KEY_INVALID|API key not valid/i.test(apiMsg))) {
        err.code = 'AUTH';
        err.message = 'API Key không hợp lệ hoặc chưa được cấp quyền truy cập Gemini API. Hãy kiểm tra lại trong "Cài đặt Gemini API".';
      } else if (response.status === 503 || response.status === 500 || response.status === 504) {
        err.code = 'OVERLOADED';
        err.retryable = true;
        err.message = `Máy chủ Gemini (${model}) đang quá tải tạm thời (HTTP ${response.status}).`;
      } else if (response.status === 429) {
        err.code = 'RATE_LIMIT';
        err.retryable = true;
        err.message = `Mô hình ${model} đã chạm giới hạn tần suất miễn phí (HTTP 429).`;
      } else if (response.status === 404) {
        err.code = 'NOT_FOUND';
        err.retryable = true;
        err.message = `Mô hình "${model}" không khả dụng với API Key này (HTTP 404).`;
      } else {
        err.code = 'OTHER';
        err.message = `Lỗi máy chủ Gemini (HTTP ${response.status}): ${apiMsg || 'Vui lòng thử lại sau.'}`;
      }
      throw err;
    }

    const parts = data?.candidates?.[0]?.content?.parts || [];
    const replyText = parts.map((p) => (typeof p.text === 'string' ? p.text : '')).join('').trim();
    if (!replyText) {
      const finishReason = data?.candidates?.[0]?.finishReason;
      const err = new Error(finishReason ? `Gemini không trả về văn bản (lý do: ${finishReason}).` : 'Phản hồi rỗng từ Gemini.');
      err.code = 'EMPTY';
      throw err;
    }
    return replyText;
  }

  async function callGeminiApi(userMessage, onStatusUpdate) {
    const apiKey = getApiKey();
    const primaryModel = getSelectedModel();
    const modelChain = [primaryModel, ...VALID_MODELS.filter((m) => m !== primaryModel)];

    const recentHistory = chatHistory.slice(-10).map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text }]
    }));
    recentHistory.push({ role: 'user', parts: [{ text: userMessage }] });

    const payload = {
      systemInstruction: { parts: [{ text: buildSystemInstruction() }] },
      contents: recentHistory,
      generationConfig: { maxOutputTokens: 2048 }
    };

    let lastError = null;
    for (let i = 0; i < modelChain.length; i += 1) {
      const candidateModel = modelChain[i];
      const maxAttempts = i === 0 ? 2 : 1;
      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
          if (i > 0 && typeof onStatusUpdate === 'function') {
            onStatusUpdate(`Mô hình trước đang bận — đang chuyển sang ${candidateModel}`);
          } else if (attempt > 1 && typeof onStatusUpdate === 'function') {
            onStatusUpdate(`${candidateModel} đang cao tải — đang thử lại`);
          }
          const replyText = await fetchGeminiSingleModel(candidateModel, apiKey, payload);
          return { text: replyText, usedModel: candidateModel, isFallback: candidateModel !== primaryModel };
        } catch (err) {
          lastError = err;
          if (err.code === 'AUTH' || err.code === 'NETWORK' || !err.retryable) throw err;
          if (attempt < maxAttempts && err.code === 'OVERLOADED') {
            await new Promise((resolve) => setTimeout(resolve, 1200));
            continue;
          }
          break;
        }
      }
    }

    if (lastError && lastError.code === 'OVERLOADED') {
      throw new Error(`Các máy chủ Gemini (${modelChain.join(', ')}) đều đang cao tải tạm thời (HTTP 503). Hãy thử lại sau vài chục giây.`);
    }
    throw lastError || new Error('Không thể nhận phản hồi từ Gemini API.');
  }

  // Bộ trả lời tự động Demo Offline thông minh (đọc thực tế CPA, điểm thấp, 44 môn & TKB)
  function generateOfflineDemoReply(userMessage) {
    const courses = getResolvedCourses();
    const stats = computeStats(courses);
    const ttStats = computeTimetableStats();
    const norm = normalizeVietnamese(userMessage);

    // 1. Tra cứu trực tiếp theo mã học phần
    const codeMatch = userMessage.toUpperCase().match(/\b(TIN|PDT|TOA|LLCT|CTR|LUA|MTR)[A-Z0-9]{2,5}\b/);
    if (codeMatch) {
      const code = codeMatch[0];
      const found = courses.find((c) => c.maHP.includes(code));
      const elective = ELECTIVE_CATALOG.get(code);
      if (found) {
        const gradeStr = found.gradeInfo
          ? `**${found.gradeInfo.score10.toFixed(1)}** (${found.gradeInfo.letter} — ${found.gradeInfo.gpa4.toFixed(1)} hệ 4)`
          : 'Chưa nhập điểm';
        return `### Thông tin học phần \`${found.maHP}\`
- **Tên môn:** ${found.tenHP}
- **Phân bổ:** ${found.hocKy} (${found.namHoc}) — ${found.loaiHP} (**${found.soTC} TC**)
- **Trạng thái / Điểm hiện tại:** **${found.trangThai}** | ${gradeStr}
- **Ghi chú:** ${found.ghiChu}${found.isPrereq ? '\n- **Lưu ý:** Đây là **môn tiên quyết cốt lõi**, tuyệt đối không để nợ!' : ''}`;
      }
      if (elective) {
        return `### Môn tự chọn gợi ý \`${elective.maHP}\`
- **Tên học phần:** ${elective.tenHP} (**${elective.soTC} TC**)
- **Định hướng:** ${elective.trackName}
- **Lý do nên chọn:** ${elective.lyDo}`;
      }
    }

    // 2. Phân tích Thời khóa biểu tuần này
    if (norm.includes('lich hoc') || norm.includes('tkb') || norm.includes('thoi khoa bieu') || norm.includes('day qua') || norm.includes('trung lich')) {
      if (ttStats.totalSessions === 0) {
        return `### Đánh giá Thời khóa biểu tuần này
Hiện tại **Thời khóa biểu của bạn đang trống** (0 buổi học).
- Bạn hãy sang tab **Thời khóa biểu** và bấm nút **"Tạo TKB mẫu Kỳ 1"** hoặc tự thêm các môn đang học để mình phân tích mật độ tiết theo từng ngày và phát hiện trùng tiết giúp bạn!`;
      }

      const dayBreakdown = Object.entries(ttStats.periodsByDay)
        .filter(([, count]) => count > 0)
        .map(([d, count]) => `- **${DAY_LABELS[d]}:** ${count} tiết${count >= 7 ? ' *(Khá dày — nên chừa thời gian tự học/nghỉ ngơi)*' : ' *(Hợp lý)*'}`)
        .join('\n');

      const densityVerdict =
        ttStats.totalPeriods > 24
          ? 'Lịch tuần này **khá dày** (>24 tiết/tuần), cần phân bổ thời gian làm bài tập thực hành hợp lý.'
          : ttStats.maxDayPeriods >= 8
            ? `Tổng số tiết tuần vừa phải (**${ttStats.totalPeriods} tiết**), nhưng **${DAY_LABELS[ttStats.busiestDay]}** hơi tập trung (${ttStats.maxDayPeriods} tiết).`
            : `Mật độ lịch học tuần này **cân đối & thoáng** (**${ttStats.totalSessions} buổi / ${ttStats.totalPeriods} tiết**), rất thuận lợi cho việc tự luyện code!`;

      return `### Phân tích Thời khóa biểu tuần hiện tại
- **Tổng khối lượng:** **${ttStats.totalSessions} buổi** (**${ttStats.totalPeriods} tiết/tuần**) cho **${ttStats.uniqueCourseCount} học phần**.
- **Kiểm tra trùng lịch:** ${ttStats.conflicts.length > 0 ? `**Cảnh báo có ${ttStats.conflicts.length} cặp lịch trùng tiết!** Hãy mở tab Thời khóa biểu để điều chỉnh ngay.` : '**An toàn — 0 lịch trùng.**'}
- **Phân bổ theo ngày:**
${dayBreakdown}

**Nhận xét:** ${densityVerdict}`;
    }

    // 3. Phân tích điểm số & kéo CPA lên 3.2 (hoặc mục tiêu CPA)
    if (norm.includes('cpa') || norm.includes('gpa') || norm.includes('diem') || norm.includes('3.2') || norm.includes('keo') || norm.includes('bang gioi')) {
      if (stats.gradedCredits === 0) {
        return `### Phân tích điểm số & kế hoạch đạt Bằng Giỏi (CPA 3.20)
Hiện bạn **chưa nhập điểm** môn nào trong hệ thống.
- Để đạt mốc **CPA >= 3.20 (Bằng Giỏi)** trên tối thiểu **127 TC**, bạn cần duy trì trung bình từ **B đến B+ (7.5 – 8.4 hệ 10)** trở lên, đặc biệt ở các môn tín chỉ lớn như \`TIN2015\` (5 TC), \`TIN3084\` (4 TC), \`TIN3044\` (4 TC) và các đồ án 4 TC.
- *Mẹo:* Vào tab **Lộ trình & Điểm** nhấn **"Điền điểm mẫu Kỳ 1"** hoặc tự nhập điểm thật, sau đó mở tab **GPA / CPA** để dùng chế độ giả lập What-if!`;
      }

      const remTo127 = Math.max(1, GRADUATION_TARGET - stats.gradedCredits);
      const reqFor32 = (3.2 * (stats.gradedCredits + remTo127) - stats.qualityPoints4) / remTo127;
      const lowLines =
        stats.lowGradeCourses.length > 0
          ? stats.lowGradeCourses.map((c) => `- \`${c.maHP}\` (${c.soTC} TC): **${c.gradeInfo.score10.toFixed(1)} (${c.gradeInfo.letter})**`).join('\n')
          : '- Hiện không có môn nào dưới 5.5 — phong độ rất tốt!';

      const targetLine =
        reqFor32 <= 0
          ? 'Bạn đã **vượt ngưỡng an toàn** cho mục tiêu CPA 3.20!'
          : reqFor32 <= 4.0
            ? `Để chạm mốc **CPA 3.20 (Bằng Giỏi)** trong **${remTo127} TC còn lại**, bạn cần trung bình tối thiểu **${reqFor32.toFixed(2)} / 4.0** (${describeRequiredGpa4(reqFor32)}).`
            : `Cần mức **${reqFor32.toFixed(2)}/4.0** (>4.0), vì vậy bạn cần kết hợp **học cải thiện** các môn điểm thấp ở trên để thay điểm cũ.`;

      return `### Báo cáo Điểm số & Chiến lược kéo CPA lên 3.20
- **CPA tích lũy hiện tại:** **${stats.cpa4.toFixed(2)} / 4.0** (Hệ 10: **${stats.cpa10.toFixed(2)}**) — Xếp loại: **${stats.rank.label}** trên **${stats.gradedCredits} TC**.
- **Môn đạt A / B+:** **${stats.highGradeCourses.length} môn**.
- **Môn điểm thấp (< 5.5) cần lưu ý cải thiện:**
${lowLines}

### Lộ trình chạm mốc Bằng Giỏi (3.20)
- ${targetLine}
- Mở tab **GPA / CPA** để thử kéo điểm chi tiết với công cụ **What-if Calculator**!`;
    }

    // 4. Hỏi về học kỳ hè / học vượt 3.5 năm
    if (norm.includes('he') || norm.includes('3.5') || norm.includes('hoc vuot') || norm.includes('ra truong som')) {
      return `### Chiến lược học vượt Học kỳ hè Năm 1–2 (Nguyên tắc vàng #2)
Mục tiêu tối thiểu chỉ là **127 TC** (lộ trình chuẩn có tới **139 TC**, dư 12 TC).
- **Hè Năm 1 (sau Kỳ 2):** Đăng ký học vượt 1–2 môn Lý luận chính trị / Đại cương nhẹ: \`LLCTTH3\` (3 TC), \`LLCTKT2\` (2 TC), \`LUA1012\` (2 TC) hoặc \`MTR1022\` (2 TC).
- **Hè Năm 2 (sau Kỳ 4):** Học sớm \`LLCTXH2\` (2 TC), \`LLCTLS2\` (2 TC), \`LLCTTT2\` (2 TC) hoặc Toán \`TOA2023\` (3 TC).
- **Lợi ích:** Giảm tải Kỳ 5–7 xuống còn **12–14 TC/kỳ** để tập trung ăn điểm A ở các đồ án 4 TC (\`TIN4124\`, \`TIN4134\`, \`TIN4144\`) hoặc tốt nghiệp sớm **3.5 năm**!`;
    }

    // 5. Hỏi về định hướng AI / Web / ATTT & môn tự chọn
    if (norm.includes('tu chon') || norm.includes('dinh huong') || norm.includes('web') || norm.includes('attt') || norm.includes('an toan') || /\bai\b/.test(norm) || norm.includes('du lieu')) {
      return `### Gợi ý môn Tự chọn theo 3 Định hướng CNTT K50 (Kỳ 4 & Kỳ 5)
- **AI / Khoa học Dữ liệu:** \`TIN4623\` (Học máy — nền tảng bắt buộc), \`TIN4633\` (Xử lý ngôn ngữ tự nhiên — LLM/Chatbot), \`TIN4213\` (Xử lý ảnh số), \`TIN4943\` (Xử lý dữ liệu lớn). *Cặp khuyên dùng:* \`TIN4623\` (Tự chọn 1) + \`TIN4633\` (Tự chọn 2).
- **Web / Phát triển Phần mềm:** \`TIN4613\` (Lập trình Web), \`TIN4483\` (.NET Framework), \`TIN4893\` (Thiết kế API), \`TIN4903\` (Di động), \`TIN4253\` (Mẫu thiết kế). *Cặp khuyên dùng:* \`TIN4613\` + \`TIN4253\`.
- **Mạng / An toàn thông tin:** \`TIN3193\` (Lập trình an toàn), \`TIN4513\` (Bảo mật thông tin), \`TIN4803\` (Bảo mật Web), \`TIN4933\` (Điện toán đám mây). *Cặp khuyên dùng:* \`TIN3193\` + \`TIN4803\`.

Cuộn xuống ngay phía dưới khung chat này và nhấn **"Áp dụng định hướng này vào kế hoạch"** để tự động điền vào lộ trình!`;
    }

    // 6. Kỳ 8 Khóa luận vs 3 Chuyên đề
    if (norm.includes('khoa luan') || norm.includes('chuyen de') || norm.includes('ky 8') || norm.includes('tin4019')) {
      return `### So sánh 2 phương án tốt nghiệp Kỳ 8 (10 TC)
1. **Khóa luận tốt nghiệp — \`TIN4019\` (10 TC):** Phù hợp khi CPA tốt (từ Khá/Giỏi trở lên) và muốn làm 1 đề tài chuyên sâu bảo vệ trước Hội đồng.
2. **3 Chuyên đề tốt nghiệp — \`TIN4054\` (4 TC) + \`TIN4713\` (3 TC) + \`TIN4723\` (3 TC) = 10 TC:** Phù hợp nếu bạn muốn **đi làm sớm** tại doanh nghiệp Năm 4, chia nhỏ áp lực thi cử.

Bạn có thể chuyển đổi 2 phương án này tại tab **Lộ trình & Điểm → Kỳ 8**.`;
    }

    // 7. Tổng quan mặc định
    return `Chào bạn! Mình đang hoạt động ở **Chế độ Demo Offline** đồng bộ toàn bộ hồ sơ K50 của bạn:
- **Tín chỉ:** **${stats.passedCredits} / 127 TC** đã qua | **${stats.studyingCredits} TC** đang học.
- **CPA tích lũy:** **${stats.cpa4 !== null ? `${stats.cpa4.toFixed(2)} / 4.0 (${stats.rank.label})` : 'Chưa có điểm'}**.
- **Môn tiên quyết chưa qua:** **${stats.unpassedPrereqs.length}/4** (\`TIN2015\`, \`TIN3084\`, \`TIN3183\`, \`TIN3044\`).
- **Thời khóa biểu:** **${ttStats.totalSessions} buổi** (${ttStats.totalPeriods} tiết/tuần).

Hãy thử hỏi về **mã học phần** (VD: \`TIN3084\`), **kéo CPA lên 3.2**, **học vượt kỳ hè**, **chọn hướng AI / Web / ATTT**, hoặc **nhận xét TKB tuần này**!`;
  }

  function renderSafeMarkdown(text) {
    const escaped = escapeHtml(text || '');
    const lines = escaped.split(/\r?\n/);
    const htmlBlocks = [];
    let listType = null;

    const closeList = () => {
      if (listType) {
        htmlBlocks.push(`</${listType}>`);
        listType = null;
      }
    };

    const formatInline = (line) =>
      line
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>');

    lines.forEach((rawLine) => {
      const line = rawLine.trim();
      if (!line) {
        closeList();
        return;
      }
      if (/^###\s+/.test(line)) {
        closeList();
        htmlBlocks.push(`<h4>${formatInline(line.replace(/^###\s+/, ''))}</h4>`);
        return;
      }
      if (/^##\s+/.test(line)) {
        closeList();
        htmlBlocks.push(`<h3>${formatInline(line.replace(/^##\s+/, ''))}</h3>`);
        return;
      }
      if (/^[-*•]\s+/.test(line)) {
        if (listType !== 'ul') {
          closeList();
          htmlBlocks.push('<ul>');
          listType = 'ul';
        }
        htmlBlocks.push(`<li>${formatInline(line.replace(/^[-*•]\s+/, ''))}</li>`);
        return;
      }
      if (/^\d+\.\s+/.test(line)) {
        if (listType !== 'ol') {
          closeList();
          htmlBlocks.push('<ol>');
          listType = 'ol';
        }
        htmlBlocks.push(`<li>${formatInline(line.replace(/^\d+\.\s+/, ''))}</li>`);
        return;
      }
      closeList();
      htmlBlocks.push(`<p>${formatInline(line)}</p>`);
    });

    closeList();
    return htmlBlocks.join('');
  }

  function appendChatMessage({
    role,
    text,
    isDemo = false,
    isError = false,
    modelLabel = null,
    retryPrompt = null,
    timestamp = null
  }) {
    const feed = document.getElementById('chatMessages');
    const timeLabel = timestamp || new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

    const msgDiv = document.createElement('div');
    msgDiv.className = `chat-msg ${role}${isError ? ' error' : ''}`;

    const avatarIcon = role === 'user' ? 'user' : isError ? 'alert-circle' : 'bot';
    const contentHtml = role === 'user' ? `<p>${escapeHtml(text).replace(/\n/g, '<br>')}</p>` : renderSafeMarkdown(text);

    const demoCta =
      isDemo && !getApiKey()
        ? `<div class="msg-demo-cta">
             <span>Đang dùng <strong>Demo Offline</strong>. Nhập Gemini API Key miễn phí để mở khóa tư vấn chuyên sâu!</span>
             <button type="button" class="btn btn-secondary btn-sm js-open-api-inline">Nhập API Key</button>
           </div>`
        : '';

    const errorActions =
      isError && retryPrompt
        ? `<div class="msg-error-actions">
             <button type="button" class="btn btn-secondary btn-sm js-retry-prompt">
               <i data-lucide="refresh-cw"></i>
               <span>Thử gửi lại</span>
             </button>
             <button type="button" class="btn btn-outline btn-sm js-fallback-offline">
               <i data-lucide="cpu"></i>
               <span>Trả lời bằng Demo Offline</span>
             </button>
           </div>`
        : '';

    const modeTag =
      role === 'assistant'
        ? isError
          ? 'Lỗi kết nối'
          : isDemo
            ? 'Demo Offline'
            : modelLabel || `Gemini · ${getSelectedModel()}`
        : 'Bạn';

    msgDiv.innerHTML = `
      <div class="msg-avatar"><i data-lucide="${avatarIcon}"></i></div>
      <div class="msg-bubble">
        <div class="msg-content">${contentHtml}</div>
        ${demoCta}
        ${errorActions}
        <div class="msg-meta">
          <span>${escapeHtml(modeTag)}</span>
          <span>&middot;</span>
          <span>${timeLabel}</span>
        </div>
      </div>
    `;

    feed.appendChild(msgDiv);
    feed.scrollTop = feed.scrollHeight;

    msgDiv.querySelector('.js-open-api-inline')?.addEventListener('click', openApiModal);
    msgDiv.querySelector('.js-retry-prompt')?.addEventListener('click', () => {
      if (!isAiSending && retryPrompt) handleSendChatMessage(retryPrompt, { skipUserBubble: true });
    });
    msgDiv.querySelector('.js-fallback-offline')?.addEventListener('click', () => {
      if (retryPrompt) {
        const demoReply = generateOfflineDemoReply(retryPrompt);
        appendChatMessage({ role: 'assistant', text: demoReply, isDemo: true });
        chatHistory.push({ role: 'user', text: retryPrompt });
        chatHistory.push({ role: 'model', text: demoReply });
      }
    });

    refreshIcons();
    return msgDiv;
  }

  function appendThinkingIndicator(statusText = 'Đang suy nghĩ') {
    const feed = document.getElementById('chatMessages');
    const el = document.createElement('div');
    el.className = 'chat-msg assistant';
    el.innerHTML = `
      <div class="msg-avatar"><i data-lucide="bot"></i></div>
      <div class="msg-bubble">
        <div class="thinking-dots">
          <span class="js-thinking-label">${escapeHtml(statusText)}</span>
          <span class="dots-anim"><span></span><span></span><span></span></span>
        </div>
      </div>
    `;
    feed.appendChild(el);
    feed.scrollTop = feed.scrollHeight;
    refreshIcons();
    return el;
  }

  function initWelcomeMessage() {
    const feed = document.getElementById('chatMessages');
    feed.innerHTML = '';
    chatHistory = [];

    const stats = computeStats();
    const ttStats = computeTimetableStats();
    const cpaStr = stats.cpa4 !== null ? `**${stats.cpa4.toFixed(2)}/4.0 (${stats.rank.label})**` : '**chưa nhập điểm**';

    const welcomeText = `Xin chào tân sinh viên **CNTT K50 – HUSC**! Mình là Trợ lý AI đồng bộ toàn diện **Lộ trình 44 môn**, **Điểm CPA** và **Thời khóa biểu** của bạn.

Hồ sơ hiện tại: **${stats.passedCredits}/127 TC đã qua**, **${stats.studyingCredits} TC đang học**, CPA ${cpaStr}, TKB có **${ttStats.totalSessions} buổi/tuần**. Hãy chọn 1 câu hỏi gợi ý phía trên hoặc đặt câu hỏi bất kỳ nhé!`;

    appendChatMessage({ role: 'assistant', text: welcomeText, isDemo: !getApiKey() });
  }

  async function handleSendChatMessage(rawText, options = {}) {
    const text = (rawText || '').trim();
    if (!text || isAiSending) return;

    const inputEl = document.getElementById('chatInput');
    const sendBtn = document.getElementById('chatSendBtn');

    isAiSending = true;
    if (!options.skipUserBubble) {
      inputEl.value = '';
      inputEl.style.height = 'auto';
      appendChatMessage({ role: 'user', text });
    }
    sendBtn.disabled = true;

    const thinkingEl = appendThinkingIndicator('Đang suy nghĩ');
    const updateThinkingLabel = (label) => {
      const lbl = thinkingEl.querySelector('.js-thinking-label');
      if (lbl) lbl.textContent = label;
    };

    try {
      if (!getApiKey()) {
        await new Promise((resolve) => setTimeout(resolve, 380));
        thinkingEl.remove();
        const demoReply = generateOfflineDemoReply(text);
        appendChatMessage({ role: 'assistant', text: demoReply, isDemo: true });
        chatHistory.push({ role: 'user', text });
        chatHistory.push({ role: 'model', text: demoReply });
      } else {
        const result = await callGeminiApi(text, updateThinkingLabel);
        thinkingEl.remove();
        const label = result.isFallback ? `Gemini · ${result.usedModel} (dự phòng)` : `Gemini · ${result.usedModel}`;
        appendChatMessage({ role: 'assistant', text: result.text, isDemo: false, modelLabel: label });
        chatHistory.push({ role: 'user', text });
        chatHistory.push({ role: 'model', text: result.text });
      }
    } catch (err) {
      thinkingEl.remove();
      appendChatMessage({
        role: 'assistant',
        text: `**Không thể gọi Gemini API:** ${err.message}\n\nBạn có thể nhấn **Thử gửi lại**, chuyển mô hình trong **Cài đặt Gemini API**, hoặc dùng ngay **Demo Offline** bên dưới.`,
        isError: true,
        retryPrompt: text
      });
    } finally {
      isAiSending = false;
      sendBtn.disabled = false;
      inputEl.focus();
    }
  }

  /* ========================================================================
     11. SAO LƯU / NHẬP JSON & KHÔI PHỤC MẶC ĐỊNH
     ======================================================================== */

  function exportBackupJson() {
    const payload = {
      app: 'HUSC-CNTT-K50-Study-Planner',
      version: 3,
      exportedAt: new Date().toISOString(),
      data: {
        statuses: appState.statuses,
        scores: appState.scores,
        electives: appState.electives,
        capstoneMode: appState.capstoneMode,
        activeTrack: appState.activeTrack,
        timetable: appState.timetable,
        reminders: appState.reminders
      }
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `HUSC_CNTT_K50_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Đã xuất sao lưu lộ trình, điểm số, TKB & nhắc nhở (.json)!', 'success');
  }

  function importBackupJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        const source = parsed && parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
        if (!source || !source.statuses || typeof source.statuses !== 'object') {
          throw new Error('Cấu trúc tệp JSON không đúng định dạng sao lưu của hệ thống.');
        }

        const nextState = createDefaultState();
        let validCount = 0;
        INITIAL_COURSES.forEach((c) => {
          const st = source.statuses[c.id];
          if (st === 'Chưa học' || st === 'Đang học' || st === 'Đã qua') {
            nextState.statuses[c.id] = st;
            validCount += 1;
          }
          if (source.scores && typeof source.scores === 'object') {
            const conv = convertScore10(source.scores[c.id]);
            nextState.scores[c.id] = conv ? conv.score10 : null;
          }
        });

        if (validCount === 0) throw new Error('Không tìm thấy trạng thái học phần hợp lệ.');

        if (source.electives && typeof source.electives === 'object') {
          if (typeof source.electives[26] === 'string' && (source.electives[26] === '' || ELECTIVE_CATALOG.has(source.electives[26]))) {
            nextState.electives[26] = source.electives[26];
          }
          if (typeof source.electives[32] === 'string' && (source.electives[32] === '' || ELECTIVE_CATALOG.has(source.electives[32]))) {
            nextState.electives[32] = source.electives[32];
          }
        }
        if (source.capstoneMode === 'thesis' || source.capstoneMode === 'topics') {
          nextState.capstoneMode = source.capstoneMode;
        }
        if (['', 'web', 'ai', 'sec'].includes(source.activeTrack)) {
          nextState.activeTrack = source.activeTrack;
        }
        nextState.timetable = sanitizeTimetable(source.timetable);
        nextState.reminders = sanitizeReminders(source.reminders);
        nextState.notifications = appState.notifications;

        appState = nextState;
        targetRemainingOverridden = false;
        saveState();
        syncWhatIfFromStudying(true);
        renderAllViews();
        showToast(
          `Đã khôi phục thành công (${validCount} học phần, ${appState.timetable.length} buổi TKB, ${appState.reminders.length} nhắc nhở)!`,
          'success'
        );
      } catch (err) {
        showToast(`Nhập sao lưu thất bại: ${err.message}`, 'error');
      }
    };
    reader.readAsText(file, 'utf-8');
  }

  function resetAllStudyData() {
    const ok = window.confirm(
      'Khôi phục toàn bộ 44 học phần, điểm số và Thời khóa biểu về mặc định ban đầu (5 môn Kỳ 1 Đang học)?\n(Khóa Gemini API của bạn vẫn được giữ nguyên.)'
    );
    if (!ok) return;

    appState = createDefaultState();
    targetRemainingOverridden = false;
    saveState();
    activeSemesterTab = 'all';
    searchQuery = '';
    typeFilter = 'all';
    statusFilter = 'all';
    syncFilterInputs();
    syncWhatIfFromStudying(true);
    renderAllViews();
    initWelcomeMessage();
    showToast('Đã khôi phục toàn bộ dữ liệu học tập về mặc định ban đầu.', 'info');
  }

  /* ========================================================================
     12. ĐIỀU HƯỚNG, DARK/LIGHT MODE, MODAL & TOAST
     ======================================================================== */

  function switchSection(sectionId) {
    currentSection = sectionId;
    document.querySelectorAll('.app-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `section-${sectionId}`);
    });
    document.querySelectorAll('.nav-link, .mobile-nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.section === sectionId);
    });

    if (sectionId === 'dashboard') renderDashboard();
    else if (sectionId === 'roadmap') renderRoadmap();
    else if (sectionId === 'gpa') renderGpaModule();
    else if (sectionId === 'timetable') renderTimetable();
    else if (sectionId === 'ai-handbook') {
      renderAiContextSidebar();
      renderHandbook();
      updateApiStatusUi();
    }

    refreshIcons();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function initTheme() {
    let saved = 'light';
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.THEME);
      if (stored === 'dark' || stored === 'light') saved = stored;
      else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) saved = 'dark';
    } catch {
      saved = 'light';
    }
    applyTheme(saved);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch {
      // ignore
    }
    const toggleBtn = document.getElementById('themeToggleBtn');
    if (toggleBtn) {
      toggleBtn.innerHTML = `<i data-lucide="${theme === 'dark' ? 'sun' : 'moon'}"></i>`;
      toggleBtn.setAttribute('title', theme === 'dark' ? 'Chuyển sang chế độ Sáng' : 'Chuyển sang chế độ Tối');
    }
    refreshIcons();
    const stats = computeStats();
    if (creditsChartInstance) renderCreditsChart(stats);
    if (gpaChartInstance) renderGpaTrendChart(stats);
  }

  function openApiModal() {
    const backdrop = document.getElementById('apiModalBackdrop');
    const keyInput = document.getElementById('geminiApiKeyInput');
    keyInput.value = getApiKey();
    keyInput.type = 'password';
    document.getElementById('geminiModelSelect').value = getSelectedModel();
    updateApiStatusUi();
    backdrop.classList.remove('hidden');
    refreshIcons();
    setTimeout(() => keyInput.focus(), 60);
  }

  function closeApiModal() {
    document.getElementById('apiModalBackdrop').classList.add('hidden');
  }

  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const iconMap = { success: 'check-circle-2', info: 'info', warning: 'alert-triangle', error: 'x-circle' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i data-lucide="${iconMap[type] || 'info'}"></i><span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);
    refreshIcons();

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3400);
  }

  /* ========================================================================
     12B. HỆ THỐNG THÔNG BÁO THÔNG MINH (SMART ALERTS, DEADLINE, PUSH API)
     ======================================================================== */

  const NOTIF_CATEGORY_META = {
    schedule: { label: 'Lịch học', icon: 'calendar-clock' },
    academic: { label: 'Cảnh báo học vụ', icon: 'shield-alert' },
    deadline: { label: 'Deadline', icon: 'alarm-clock' },
    milestone: { label: 'Thành tích', icon: 'trophy' }
  };

  function parseHHMMToMinutes(hhmm) {
    if (!hhmm || !hhmm.includes(':')) return 0;
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  }

  function formatDateTimeVi(isoStr) {
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return isoStr;
    return d.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function formatCountdownVi(dueIso, now = new Date()) {
    const due = new Date(dueIso);
    if (Number.isNaN(due.getTime())) return { text: 'Không rõ hạn', state: 'normal', diffMs: Infinity };
    const diffMs = due.getTime() - now.getTime();
    const absMins = Math.round(Math.abs(diffMs) / 60000);
    const days = Math.floor(absMins / 1440);
    const hours = Math.floor((absMins % 1440) / 60);
    const mins = absMins % 60;

    const parts = [];
    if (days > 0) parts.push(`${days} ngày`);
    if (hours > 0) parts.push(`${hours} giờ`);
    if (days === 0 && mins > 0) parts.push(`${mins} phút`);
    const span = parts.length > 0 ? parts.join(' ') : 'dưới 1 phút';

    if (diffMs < 0) {
      return { text: `Đã quá hạn ${span}`, state: 'overdue', diffMs };
    }
    if (diffMs <= 60 * 60 * 1000) {
      return { text: `Gấp! Còn ${span}`, state: 'urgent', diffMs };
    }
    if (diffMs <= 24 * 60 * 60 * 1000) {
      return { text: `Sắp đến hạn · Còn ${span}`, state: 'urgent', diffMs };
    }
    return { text: `Còn ${span}`, state: 'normal', diffMs };
  }

  function setDefaultReminderDateTime() {
    const input = document.getElementById('reminderDateInput');
    if (!input) return;
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
    const pad = (n) => String(n).padStart(2, '0');
    input.value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function canUseBrowserNotification() {
    return typeof window !== 'undefined' && 'Notification' in window;
  }

  function syncBrowserNotifUi() {
    const toggle = document.getElementById('browserNotifToggle');
    const statusEl = document.getElementById('browserNotifStatus');
    const testBtn = document.getElementById('testBrowserNotifBtn');
    if (!toggle || !statusEl || !testBtn) return;

    if (!canUseBrowserNotification()) {
      toggle.checked = false;
      toggle.disabled = true;
      statusEl.textContent = 'Trình duyệt không hỗ trợ Web Notification API';
      testBtn.classList.add('hidden');
      return;
    }

    const perm = window.Notification.permission;
    const enabled = appState.notifications.browserNotifEnabled && perm === 'granted';
    toggle.disabled = false;
    toggle.checked = enabled;

    if (perm === 'denied') {
      statusEl.textContent = 'Trình duyệt đang chặn quyền — Hãy mở lại trong Cài đặt trang';
      testBtn.classList.add('hidden');
    } else if (enabled) {
      statusEl.textContent = 'Đang bật — Tự gửi thông báo khi sắp vào lớp / đến hạn';
      testBtn.classList.remove('hidden');
    } else {
      statusEl.textContent = 'Đang tắt — Gạt bật để nhận nhắc lịch ra màn hình máy tính';
      testBtn.classList.add('hidden');
    }
  }

  function sendBrowserNotification(title, body, tag = '') {
    if (!canUseBrowserNotification()) return false;
    if (!appState.notifications.browserNotifEnabled || window.Notification.permission !== 'granted') return false;
    try {
      new window.Notification(title, { body, tag: tag || undefined });
      return true;
    } catch {
      return false;
    }
  }

  async function handleBrowserNotifToggle(checked) {
    if (!canUseBrowserNotification()) {
      showToast('Trình duyệt của bạn không hỗ trợ Web Notification API.', 'warning');
      syncBrowserNotifUi();
      return;
    }

    if (!checked) {
      appState.notifications.browserNotifEnabled = false;
      saveState();
      syncBrowserNotifUi();
      showToast('Đã tắt thông báo đẩy trình duyệt.', 'info');
      return;
    }

    let perm = window.Notification.permission;
    if (perm === 'default') {
      try {
        perm = await window.Notification.requestPermission();
      } catch {
        perm = 'denied';
      }
    }

    if (perm === 'granted') {
      appState.notifications.browserNotifEnabled = true;
      saveState();
      syncBrowserNotifUi();
      sendBrowserNotification(
        'HUSC IT K50 — Đã bật thông báo trình duyệt!',
        'Bạn sẽ nhận nhắc trước giờ vào lớp 15–30 phút và cảnh báo khi Deadline sắp đến hạn.',
        'husc-welcome-notif'
      );
      showToast('Đã bật thông báo trình duyệt thành công!', 'success');
    } else {
      appState.notifications.browserNotifEnabled = false;
      saveState();
      syncBrowserNotifUi();
      showToast('Trình duyệt chưa cấp quyền thông báo. Vui lòng cho phép trong thanh địa chỉ.', 'warning');
    }
  }

  function pushBrowserOnce(pushKey, title, body, alsoToast = false, toastType = 'info') {
    if (!appState.notifications.pushedBrowserIds.includes(pushKey)) {
      appState.notifications.pushedBrowserIds.push(pushKey);
      if (appState.notifications.pushedBrowserIds.length > 120) {
        appState.notifications.pushedBrowserIds = appState.notifications.pushedBrowserIds.slice(-100);
      }
      saveState();
      sendBrowserNotification(title, body, pushKey);
      if (alsoToast) {
        showToast(`${title} — ${body}`, toastType);
      }
    }
  }

  function generateSmartNotifications(allowSideEffects = false) {
    const courses = getResolvedCourses();
    const stats = computeStats(courses);
    const ttStats = computeTimetableStats();
    const now = new Date();
    const todayKey = now.toISOString().slice(0, 10);
    const jsDay = now.getDay(); // 0=CN, 1=T2..6=T7
    const todayTkbDay = jsDay === 0 ? 8 : jsDay + 1;
    const nowMins = now.getHours() * 60 + now.getMinutes();

    const items = [];

    // 1. NHẮC LỊCH HỌC TỪ THỜI KHÓA BIỂU (Hôm nay + Trước giờ vào lớp 15–30 phút)
    if (ttStats.conflicts.length > 0) {
      items.push({
        id: `sched-conflict-${ttStats.conflicts.length}`,
        category: 'schedule',
        priority: 100,
        title: `Phát hiện ${ttStats.conflicts.length} cặp lịch học trùng tiết`,
        desc: 'Hãy kiểm tra lại Thời khóa biểu để điều chỉnh các môn trùng khung tiết.',
        timeText: 'Cần xử lý ngay',
        targetSection: 'timetable'
      });
    }

    const todayClasses = appState.timetable
      .filter((ev) => ev.day === todayTkbDay)
      .sort((a, b) => a.startPeriod - b.startPeriod);

    todayClasses.forEach((ev) => {
      const startTimeStr = PERIOD_TIMES[ev.startPeriod]?.start || '07:00';
      const endTimeStr = PERIOD_TIMES[ev.endPeriod]?.end || '09:40';
      const startMins = parseHHMMToMinutes(startTimeStr);
      const endMins = parseHHMMToMinutes(endTimeStr);
      const minsUntilStart = startMins - nowMins;
      const minsUntilEnd = endMins - nowMins;

      if (minsUntilStart > 0 && minsUntilStart <= 30) {
        const urgentId = `sched-soon-${todayKey}-${ev.id}`;
        const title = `Sắp vào lớp sau ${minsUntilStart} phút: ${ev.maHP || ev.tenHP}`;
        const desc = `${ev.tenHP} · Tiết ${ev.startPeriod}–${ev.endPeriod} (${startTimeStr}) tại phòng ${ev.room || 'Chưa rõ'}.`;
        items.push({
          id: urgentId,
          category: 'schedule',
          priority: 98,
          title,
          desc,
          timeText: `Bắt đầu lúc ${startTimeStr}`,
          targetSection: 'timetable'
        });
        if (allowSideEffects) {
          pushBrowserOnce(`push-${urgentId}`, title, desc, true, 'info');
        }
      } else if (minsUntilStart <= 0 && minsUntilEnd > 0) {
        items.push({
          id: `sched-now-${todayKey}-${ev.id}`,
          category: 'schedule',
          priority: 92,
          title: `Đang trong giờ học: ${ev.maHP || ev.tenHP}`,
          desc: `Phòng ${ev.room || 'Chưa rõ'} · Tiết ${ev.startPeriod}–${ev.endPeriod} (còn ${minsUntilEnd} phút kết thúc).`,
          timeText: `${startTimeStr}–${endTimeStr}`,
          targetSection: 'timetable'
        });
      }
    });

    if (todayClasses.length > 0) {
      const listSummary = todayClasses
        .map((ev) => `${ev.maHP || ev.tenHP} (T${ev.startPeriod}–${ev.endPeriod}${ev.room ? ', ' + ev.room : ''})`)
        .join(' · ');
      items.push({
        id: `sched-today-${todayKey}-${todayClasses.length}`,
        category: 'schedule',
        priority: 75,
        title: `Lịch học hôm nay (${DAY_LABELS[todayTkbDay]}): ${todayClasses.length} buổi`,
        desc: listSummary,
        timeText: 'Hôm nay',
        targetSection: 'timetable'
      });
    } else if (appState.timetable.length > 0) {
      const tomorrowDay = todayTkbDay === 8 ? 2 : todayTkbDay + 1;
      const tomorrowClasses = appState.timetable
        .filter((ev) => ev.day === tomorrowDay)
        .sort((a, b) => a.startPeriod - b.startPeriod);
      if (tomorrowClasses.length > 0) {
        const nextList = tomorrowClasses
          .map((ev) => `${ev.maHP || ev.tenHP} (Tiết ${ev.startPeriod}–${ev.endPeriod})`)
          .join(', ');
        items.push({
          id: `sched-tomorrow-${todayKey}-${tomorrowClasses.length}`,
          category: 'schedule',
          priority: 52,
          title: `Lịch ngày mai (${DAY_LABELS[tomorrowDay]}): ${tomorrowClasses.length} buổi`,
          desc: `Hôm nay bạn trống lịch. Ngày mai học: ${nextList}.`,
          timeText: 'Ngày mai',
          targetSection: 'timetable'
        });
      }
    }

    // 2. CẢNH BÁO HỌC VỤ TỰ ĐỘNG (CPA < 2.0, Điểm F < 4.0, 4 Môn tiên quyết)
    if (stats.cpa4 !== null && stats.cpa4 < 2.0) {
      const cpaAlertId = `acad-cpa-low-${stats.cpa4.toFixed(2)}`;
      items.push({
        id: cpaAlertId,
        category: 'academic',
        priority: 96,
        title: `Cảnh báo học vụ: CPA hiện ở mức ${stats.cpa4.toFixed(2)} / 4.0 (< 2.00)`,
        desc: 'CPA dưới 2.00 có nguy cơ bị giới hạn tín chỉ đăng ký (tối đa 14 TC/kỳ). Hãy mở công cụ GPA/CPA để lập kế hoạch cải thiện.',
        timeText: 'Mức cảnh báo cao',
        targetSection: 'gpa'
      });
      if (allowSideEffects) {
        pushBrowserOnce(
          `push-${cpaAlertId}`,
          'Cảnh báo học vụ HUSC',
          `CPA tích lũy của bạn đang là ${stats.cpa4.toFixed(2)} (< 2.00). Hãy kiểm tra mục GPA/CPA!`,
          false
        );
      }
    }

    if (stats.failedCourses.length > 0) {
      const failCodes = stats.failedCourses.map((c) => c.maHP).join(', ');
      items.push({
        id: `acad-failed-${failCodes}`,
        category: 'academic',
        priority: 95,
        title: `Có ${stats.failedCourses.length} học phần điểm F (< 4.0) cần học lại`,
        desc: `Danh sách: ${failCodes}. Hãy ưu tiên đăng ký học lại sớm để không ảnh hưởng tiến độ tốt nghiệp.`,
        timeText: 'Cần đăng ký học lại',
        targetSection: 'roadmap'
      });
    }

    if (stats.unpassedPrereqs.length > 0) {
      const prereqCodes = stats.unpassedPrereqs.map((c) => c.maHP).join(', ');
      items.push({
        id: `acad-prereq-${prereqCodes}`,
        category: 'academic',
        priority: 72,
        title: `Còn ${stats.unpassedPrereqs.length}/4 môn tiên quyết cốt lõi chưa qua`,
        desc: `Các môn mở khóa đồ án Năm 3–4 cần ưu tiên: ${prereqCodes}. Tuyệt đối không để nợ môn!`,
        timeText: 'Nguyên tắc vàng #1',
        targetSection: 'roadmap'
      });
    }

    // 3. DEADLINE / NHẮC NHỞ CÁ NHÂN (Đếm ngược & đẩy thông báo khi gần đến hạn)
    const activeReminders = appState.reminders
      .filter((r) => !r.done)
      .slice()
      .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());

    activeReminders.forEach((r) => {
      const cd = formatCountdownVi(r.dueAt, now);
      const prioLabel = r.priority === 'high' ? 'Ưu tiên Cao' : r.priority === 'medium' ? 'Trung bình' : 'Thấp';
      const basePrio = cd.state === 'overdue' || cd.state === 'urgent' ? 94 : r.priority === 'high' ? 84 : 68;
      items.push({
        id: `rem-${r.id}`,
        reminderId: r.id,
        category: 'deadline',
        priority: basePrio,
        title: r.title,
        desc: `${prioLabel} · Hạn: ${formatDateTimeVi(r.dueAt)}`,
        timeText: cd.text,
        isUrgentTime: cd.state === 'urgent' || cd.state === 'overdue',
        targetTab: 'reminders'
      });

      if (allowSideEffects && cd.diffMs > 0) {
        if (cd.diffMs <= 30 * 60 * 1000) {
          pushBrowserOnce(`push-rem-30m-${r.id}`, `Deadline gấp: ${r.title}`, `${cd.text} (${formatDateTimeVi(r.dueAt)})`, true, 'warning');
        } else if (cd.diffMs <= 24 * 60 * 60 * 1000) {
          pushBrowserOnce(`push-rem-24h-${r.id}`, `Sắp đến hạn: ${r.title}`, `${cd.text} (${formatDateTimeVi(r.dueAt)})`, false);
        }
      }
    });

    // 4. THÔNG BÁO CỘT MỐC THÀNH TÍCH (50%, 80%, 127 TC & 4/4 Tiên quyết)
    const milestoneChecks = [
      {
        id: 'ms-127',
        reached: stats.passedCredits >= GRADUATION_TARGET,
        title: 'Chúc mừng! Đủ điều kiện xét tốt nghiệp (127+ TC)',
        desc: `Bạn đã tích lũy ${stats.passedCredits} / ${GRADUATION_TARGET} tín chỉ (${stats.progressPercent.toFixed(1)}%), vượt mốc tốt nghiệp tối thiểu!`,
        priority: 90
      },
      {
        id: 'ms-80',
        reached: stats.progressPercent >= 80,
        title: 'Cột mốc 80% — Sắp chạm đích tốt nghiệp!',
        desc: `Bạn đã hoàn thành ${stats.passedCredits} / ${GRADUATION_TARGET} TC (${stats.progressPercent.toFixed(1)}%). Chỉ còn ${stats.remainingCredits} TC nữa!`,
        priority: 82
      },
      {
        id: 'ms-50',
        reached: stats.progressPercent >= 50,
        title: 'Cột mốc 50% — Đã đi được nửa chặng đường!',
        desc: `Tuyệt vời! Bạn đã tích lũy ${stats.passedCredits} / ${GRADUATION_TARGET} TC (${stats.progressPercent.toFixed(1)}%).`,
        priority: 76
      },
      {
        id: 'ms-prereq-all',
        reached: stats.unpassedPrereqs.length === 0,
        title: 'Hoàn thành 4/4 môn tiên quyết cốt lõi!',
        desc: 'Bạn đã qua toàn bộ TIN2015, TIN3084, TIN3183, TIN3044 — mở khóa an toàn đồ án Năm 3–4.',
        priority: 80
      }
    ];

    let unlockedChanged = false;
    milestoneChecks.forEach((m) => {
      if (!m.reached) return;
      items.push({
        id: m.id,
        category: 'milestone',
        priority: m.priority,
        title: m.title,
        desc: m.desc,
        timeText: 'Cột mốc đạt được',
        targetSection: 'dashboard'
      });

      if (!appState.notifications.unlockedMilestones.includes(m.id)) {
        appState.notifications.unlockedMilestones.push(m.id);
        unlockedChanged = true;
        if (allowSideEffects) {
          showToast(`🏆 ${m.title}`, 'success');
          sendBrowserNotification(`🏆 ${m.title}`, m.desc, m.id);
        }
      }
    });

    if (unlockedChanged) {
      saveState();
    }

    // Lọc các thông báo đã bị người dùng xóa (dismissed) và sắp xếp theo độ ưu tiên
    const dismissedSet = new Set(appState.notifications.dismissedIds);
    return items.filter((n) => !dismissedSet.has(n.id)).sort((a, b) => b.priority - a.priority);
  }

  function evaluateAndRenderNotifications(allowSideEffects = false) {
    latestNotifications = generateSmartNotifications(allowSideEffects);
    renderNotificationCenter();
  }

  function renderNotificationCenter() {
    const readSet = new Set(appState.notifications.readIds);
    const unreadCount = latestNotifications.filter((n) => !readSet.has(n.id)).length;

    // Cập nhật Badge đỏ trên Header
    const badgeEl = document.getElementById('notifUnreadBadge');
    const headerCountEl = document.getElementById('notifHeaderCount');
    if (badgeEl) {
      badgeEl.textContent = unreadCount > 9 ? '9+' : String(unreadCount);
      badgeEl.classList.toggle('hidden', unreadCount === 0);
    }
    if (headerCountEl) {
      headerCountEl.textContent = `${unreadCount} mới`;
      headerCountEl.classList.toggle('zero', unreadCount === 0);
    }

    const activeRemCount = appState.reminders.filter((r) => !r.done).length;
    const remTabCountEl = document.getElementById('reminderTabCount');
    if (remTabCountEl) remTabCountEl.textContent = String(activeRemCount);

    renderNotificationFeed(readSet);
    renderPersonalReminders();
    syncBrowserNotifUi();
    refreshIcons();
  }

  function renderNotificationFeed(readSet) {
    const listEl = document.getElementById('notifFeedList');
    if (!listEl) return;

    const filtered =
      activeNotifCategory === 'all'
        ? latestNotifications
        : latestNotifications.filter((n) => n.category === activeNotifCategory);

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="notif-empty">
          <i data-lucide="bell-off"></i>
          <p>Không có thông báo nào trong mục này.</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered
      .map((n) => {
        const meta = NOTIF_CATEGORY_META[n.category] || NOTIF_CATEGORY_META.schedule;
        const isUnread = !readSet.has(n.id);
        return `
          <div class="notif-item ${isUnread ? 'unread' : ''}" data-notif-id="${escapeHtml(n.id)}">
            <span class="notif-cat-icon notif-cat-${n.category}">
              <i data-lucide="${meta.icon}"></i>
            </span>
            <div class="notif-item-body">
              <div class="notif-item-top">
                <span class="notif-cat-tag ${n.category}">${meta.label}</span>
                ${isUnread ? '<span class="notif-unread-dot" title="Chưa đọc"></span>' : ''}
              </div>
              <div class="notif-item-title">${escapeHtml(n.title)}</div>
              <div class="notif-item-desc">${escapeHtml(n.desc)}</div>
              <div class="notif-item-time" ${n.isUrgentTime ? 'style="color:var(--danger);font-weight:700;"' : ''}>${escapeHtml(n.timeText)}</div>
            </div>
            <button type="button" class="notif-dismiss-btn js-notif-dismiss" data-dismiss-id="${escapeHtml(n.id)}" data-rem-id="${escapeHtml(n.reminderId || '')}" title="Xóa thông báo này" aria-label="Xóa thông báo">
              <i data-lucide="x"></i>
            </button>
          </div>
        `;
      })
      .join('');

    listEl.querySelectorAll('.notif-item').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('.js-notif-dismiss')) return;
        const id = row.dataset.notifId;
        const notifObj = latestNotifications.find((x) => x.id === id);
        markNotificationRead(id);
        if (notifObj?.targetSection) {
          closeNotifDropdown();
          switchSection(notifObj.targetSection);
        } else if (notifObj?.targetTab === 'reminders') {
          switchNotifTab('reminders');
        }
      });
    });

    listEl.querySelectorAll('.js-notif-dismiss').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.dismissId;
        const remId = btn.dataset.remId;
        if (remId) {
          deletePersonalReminder(remId);
        } else {
          dismissNotification(id);
        }
      });
    });
  }

  function renderPersonalReminders() {
    const listEl = document.getElementById('personalReminderList');
    if (!listEl) return;

    if (appState.reminders.length === 0) {
      listEl.innerHTML = `
        <div class="notif-empty">
          <i data-lucide="calendar-check-2"></i>
          <p>Chưa có nhắc nhở cá nhân nào. Tạo nhanh hạn đăng ký tín chỉ hoặc lịch thi ở trên!</p>
        </div>
      `;
      return;
    }

    const now = new Date();
    const sorted = appState.reminders
      .slice()
      .sort((a, b) => Number(a.done) - Number(b.done) || new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());

    const prioMap = {
      high: { label: 'Cao', cls: 'prio-high' },
      medium: { label: 'Trung bình', cls: 'prio-medium' },
      low: { label: 'Thấp', cls: 'prio-low' }
    };

    listEl.innerHTML = sorted
      .map((r) => {
        const p = prioMap[r.priority] || prioMap.medium;
        const cd = formatCountdownVi(r.dueAt, now);
        const cdCls = r.done ? '' : cd.state === 'overdue' ? 'overdue' : cd.state === 'urgent' ? 'urgent' : '';
        return `
          <div class="reminder-item ${r.done ? 'done' : ''}">
            <button type="button" class="reminder-check-btn js-rem-toggle" data-id="${escapeHtml(r.id)}" title="${r.done ? 'Bỏ hoàn thành' : 'Đánh dấu hoàn thành'}" aria-label="Hoàn thành nhắc nhở">
              <i data-lucide="check"></i>
            </button>
            <div class="reminder-info">
              <div class="reminder-title">${escapeHtml(r.title)}</div>
              <div class="reminder-meta">
                <span class="prio-pill ${p.cls}">${p.label}</span>
                <span>${formatDateTimeVi(r.dueAt)}</span>
                <span class="countdown-badge ${cdCls}">${r.done ? 'Đã xong' : cd.text}</span>
              </div>
            </div>
            <button type="button" class="notif-dismiss-btn js-rem-del" data-id="${escapeHtml(r.id)}" title="Xóa nhắc nhở" aria-label="Xóa nhắc nhở">
              <i data-lucide="trash-2"></i>
            </button>
          </div>
        `;
      })
      .join('');

    listEl.querySelectorAll('.js-rem-toggle').forEach((btn) => {
      btn.addEventListener('click', () => toggleReminderDone(btn.dataset.id));
    });
    listEl.querySelectorAll('.js-rem-del').forEach((btn) => {
      btn.addEventListener('click', () => deletePersonalReminder(btn.dataset.id));
    });
  }

  function markNotificationRead(id) {
    if (!appState.notifications.readIds.includes(id)) {
      appState.notifications.readIds.push(id);
      saveState();
      renderNotificationCenter();
    }
  }

  function markAllNotificationsRead() {
    latestNotifications.forEach((n) => {
      if (!appState.notifications.readIds.includes(n.id)) {
        appState.notifications.readIds.push(n.id);
      }
    });
    saveState();
    renderNotificationCenter();
    showToast('Đã đánh dấu tất cả thông báo là đã đọc.', 'info');
  }

  function dismissNotification(id) {
    if (!appState.notifications.dismissedIds.includes(id)) {
      appState.notifications.dismissedIds.push(id);
      saveState();
    }
    evaluateAndRenderNotifications(false);
    showToast('Đã xóa thông báo.', 'info');
  }

  function addPersonalReminder(title, dueAt, priority) {
    const newRem = {
      id: `rem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: title.trim(),
      dueAt,
      priority: ['high', 'medium', 'low'].includes(priority) ? priority : 'medium',
      done: false,
      createdAt: new Date().toISOString()
    };
    appState.reminders.push(newRem);
    saveState();
    evaluateAndRenderNotifications(true);
    showToast(`Đã tạo nhắc nhở "${newRem.title}"!`, 'success');
  }

  function toggleReminderDone(id) {
    appState.reminders = appState.reminders.map((r) => (r.id === id ? { ...r, done: !r.done } : r));
    saveState();
    evaluateAndRenderNotifications(false);
  }

  function deletePersonalReminder(id) {
    appState.reminders = appState.reminders.filter((r) => r.id !== id);
    saveState();
    evaluateAndRenderNotifications(false);
    showToast('Đã xóa nhắc nhở cá nhân.', 'info');
  }

  function switchNotifTab(tabName) {
    activeNotifTab = tabName;
    document.querySelectorAll('[data-notif-tab]').forEach((btn) => {
      const isAct = btn.dataset.notifTab === tabName;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });
    const feedPanel = document.getElementById('notifPanelFeed');
    const remPanel = document.getElementById('notifPanelReminders');
    feedPanel.classList.toggle('active', tabName === 'feed');
    feedPanel.classList.toggle('hidden', tabName !== 'feed');
    remPanel.classList.toggle('active', tabName === 'reminders');
    remPanel.classList.toggle('hidden', tabName !== 'reminders');
    refreshIcons();
  }

  function openNotifDropdown() {
    const dd = document.getElementById('notifDropdown');
    const btn = document.getElementById('notifBellBtn');
    if (dd) {
      dd.classList.remove('hidden');
      dd.classList.add('open');
    }
    if (btn) btn.setAttribute('aria-expanded', 'true');
    evaluateAndRenderNotifications(false);
  }

  function closeNotifDropdown() {
    const dd = document.getElementById('notifDropdown');
    const btn = document.getElementById('notifBellBtn');
    if (dd) {
      dd.classList.remove('open');
      dd.classList.add('hidden');
    }
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function renderAllViews() {
    renderDashboard();
    renderRoadmap();
    renderGpaModule();
    renderTimetable();
    renderHandbook();
    renderAiContextSidebar();
    updateApiStatusUi();
    evaluateAndRenderNotifications(true);
    refreshIcons();
  }

  /* ========================================================================
     13. GẮN SỰ KIỆN & KHỞI CHẠY ỨNG DỤNG
     ======================================================================== */

  function bindEvents() {
    // Navigation
    document.querySelectorAll('[data-section]').forEach((btn) => {
      btn.addEventListener('click', () => switchSection(btn.dataset.section));
    });
    document.querySelectorAll('[data-jump-section]').forEach((btn) => {
      btn.addEventListener('click', () => switchSection(btn.dataset.jumpSection));
    });
    document.querySelector('.brand')?.addEventListener('click', (e) => {
      e.preventDefault();
      switchSection('dashboard');
    });

    // Theme toggle
    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    // Data Dropdown (Export / Import / Reset)
    const dataMenuBtn = document.getElementById('dataMenuBtn');
    const dataDropdown = document.getElementById('dataDropdown');
    const importInput = document.getElementById('importFileInput');

    dataMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeNotifDropdown();
      const open = dataDropdown.classList.toggle('open');
      dataMenuBtn.setAttribute('aria-expanded', String(open));
    });
    // Notification Center events
    const notifBellBtn = document.getElementById('notifBellBtn');
    const notifDropdown = document.getElementById('notifDropdown');

    notifBellBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dataDropdown.classList.remove('open');
      dataMenuBtn.setAttribute('aria-expanded', 'false');
      const isCurrentlyOpen = notifDropdown.classList.contains('open') && !notifDropdown.classList.contains('hidden');
      if (isCurrentlyOpen) {
        closeNotifDropdown();
      } else {
        openNotifDropdown();
      }
    });

    document.addEventListener('click', (e) => {
      if (!dataDropdown.contains(e.target) && e.target !== dataMenuBtn) {
        dataDropdown.classList.remove('open');
        dataMenuBtn.setAttribute('aria-expanded', 'false');
      }
      if (!notifDropdown.contains(e.target) && !notifBellBtn.contains(e.target)) {
        closeNotifDropdown();
      }
    });

    document.getElementById('markAllReadBtn').addEventListener('click', markAllNotificationsRead);

    document.querySelectorAll('[data-notif-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchNotifTab(btn.dataset.notifTab));
    });

    document.querySelectorAll('[data-notif-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeNotifCategory = btn.dataset.notifCat;
        document.querySelectorAll('[data-notif-cat]').forEach((b) => b.classList.toggle('active', b === btn));
        renderNotificationCenter();
      });
    });

    setDefaultReminderDateTime();
    document.getElementById('reminderForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const titleInput = document.getElementById('reminderTitleInput');
      const dateInput = document.getElementById('reminderDateInput');
      const prioSelect = document.getElementById('reminderPrioritySelect');
      if (!titleInput.value.trim() || !dateInput.value) return;
      addPersonalReminder(titleInput.value, dateInput.value, prioSelect.value);
      titleInput.value = '';
      setDefaultReminderDateTime();
    });

    document.getElementById('browserNotifToggle').addEventListener('change', (e) => {
      handleBrowserNotifToggle(e.target.checked);
    });

    document.getElementById('testBrowserNotifBtn').addEventListener('click', () => {
      const ok = sendBrowserNotification(
        'HUSC IT K50 — Thông báo thử nghiệm',
        'Hệ thống thông báo đẩy trình duyệt đang hoạt động ổn định!',
        `test-${Date.now()}`
      );
      if (ok) showToast('Đã gửi thông báo thử ra trình duyệt!', 'success');
    });
    document.getElementById('exportJsonBtn').addEventListener('click', () => {
      dataDropdown.classList.remove('open');
      exportBackupJson();
    });
    document.getElementById('quickExportBtn').addEventListener('click', exportBackupJson);
    document.getElementById('importJsonBtn').addEventListener('click', () => {
      dataDropdown.classList.remove('open');
      importInput.value = '';
      importInput.click();
    });
    importInput.addEventListener('change', (e) => {
      if (e.target.files?.[0]) importBackupJson(e.target.files[0]);
    });
    document.getElementById('resetDataBtn').addEventListener('click', () => {
      dataDropdown.classList.remove('open');
      resetAllStudyData();
    });

    // Sample grades buttons (Dashboard + Roadmap)
    document.getElementById('dashFillSampleGradesBtn').addEventListener('click', fillSampleKy1Grades);
    document.getElementById('fillSampleGradesBtn').addEventListener('click', fillSampleKy1Grades);

    // Roadmap search & filters
    const searchInput = document.getElementById('courseSearchInput');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      clearSearchBtn.classList.toggle('hidden', !searchQuery);
      renderRoadmap();
    });
    clearSearchBtn.addEventListener('click', () => {
      searchQuery = '';
      syncFilterInputs();
      renderRoadmap();
      searchInput.focus();
    });
    document.getElementById('typeFilterSelect').addEventListener('change', (e) => {
      typeFilter = e.target.value;
      renderRoadmap();
    });
    document.getElementById('statusFilterSelect').addEventListener('change', (e) => {
      statusFilter = e.target.value;
      renderRoadmap();
    });
    const resetFilters = () => {
      searchQuery = '';
      typeFilter = 'all';
      statusFilter = 'all';
      syncFilterInputs();
      renderRoadmap();
    };
    document.getElementById('resetFiltersBtn').addEventListener('click', resetFilters);
    document.getElementById('emptyResetFiltersBtn').addEventListener('click', resetFilters);

    document.getElementById('markSemesterPassedBtn').addEventListener('click', () => {
      if (activeSemesterTab === 'all') return;
      INITIAL_COURSES.forEach((c) => {
        if (c.hocKy === activeSemesterTab) appState.statuses[c.id] = 'Đã qua';
      });
      saveState();
      renderAllViews();
      showToast(`Đã đánh dấu toàn bộ học phần ${activeSemesterTab} là "Đã qua"!`, 'success');
    });

    document.querySelectorAll('[data-capstone]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.capstone;
        if (mode !== 'thesis' && mode !== 'topics') return;
        appState.capstoneMode = mode;
        saveState();
        renderAllViews();
        showToast(
          mode === 'thesis'
            ? 'Kỳ 8: Đã chuyển sang Khóa luận tốt nghiệp (TIN4019 — 10 TC).'
            : 'Kỳ 8: Đã chuyển sang 3 Chuyên đề tốt nghiệp (TIN4054 + TIN4713 + TIN4723 — 10 TC).',
          'info'
        );
      });
    });

    // GPA / CPA Target & What-if events
    document.querySelectorAll('[data-target-cpa]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-target-cpa]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('targetCpaInput').value = Number(btn.dataset.targetCpa).toFixed(2);
        renderTargetCpaResult();
      });
    });
    document.getElementById('targetCpaInput').addEventListener('input', () => {
      document.querySelectorAll('[data-target-cpa]').forEach((b) => b.classList.remove('active'));
      renderTargetCpaResult();
    });
    document.getElementById('targetRemainingCreditsInput').addEventListener('input', () => {
      targetRemainingOverridden = true;
      renderTargetCpaResult();
    });

    document.getElementById('syncStudyingWhatIfBtn').addEventListener('click', () => {
      syncWhatIfFromStudying(true);
      renderWhatIfCalculator(computeStats());
      showToast('Đã đồng bộ lại danh sách các môn Đang học vào bảng giả lập.', 'info');
    });
    document.getElementById('addWhatIfRowBtn').addEventListener('click', () => {
      whatIfRows.push({
        id: `wi-add-${Date.now()}`,
        name: `Môn giả lập #${whatIfRows.length + 1}`,
        credits: 3,
        score10: 8.5
      });
      renderWhatIfCalculator(computeStats());
    });

    // Timetable events
    populateScheduleFormSelects();
    document.getElementById('openAddScheduleBtn').addEventListener('click', () => openScheduleModal());
    document.getElementById('loadSampleTimetableBtn').addEventListener('click', loadSampleKy1Timetable);
    document.getElementById('clearTimetableBtn').addEventListener('click', () => {
      if (appState.timetable.length === 0) return;
      if (!window.confirm('Bạn có chắc muốn xóa toàn bộ Thời khóa biểu hiện tại?')) return;
      appState.timetable = [];
      saveState();
      renderTimetable();
      renderAiContextSidebar();
      showToast('Đã xóa toàn bộ lịch học trong Thời khóa biểu.', 'info');
    });

    document.getElementById('closeScheduleModalBtn').addEventListener('click', closeScheduleModal);
    document.getElementById('cancelScheduleModalBtn').addEventListener('click', closeScheduleModal);
    document.getElementById('scheduleModalBackdrop').addEventListener('click', (e) => {
      if (e.target.id === 'scheduleModalBackdrop') closeScheduleModal();
    });

    document.getElementById('scheduleCourseSelect').addEventListener('change', (e) => {
      const code = e.target.value;
      if (!code) return;
      const found = getResolvedCourses().find((c) => c.maHP === code);
      if (found) {
        document.getElementById('scheduleCodeInput').value = found.maHP;
        document.getElementById('scheduleNameInput').value = found.tenHP;
      }
    });

    ['scheduleDaySelect', 'scheduleStartSelect', 'scheduleEndSelect'].forEach((id) => {
      document.getElementById(id).addEventListener('change', updateScheduleConflictPreview);
    });

    document.querySelectorAll('#scheduleColorPicker .color-swatch').forEach((sw) => {
      sw.addEventListener('click', () => {
        selectedScheduleColor = sw.dataset.color;
        document.querySelectorAll('#scheduleColorPicker .color-swatch').forEach((s) => s.classList.remove('active'));
        sw.classList.add('active');
      });
    });

    document.getElementById('deleteScheduleItemBtn').addEventListener('click', () => {
      const editId = document.getElementById('scheduleEditId').value;
      if (editId) {
        deleteScheduleItem(editId);
        closeScheduleModal();
      }
    });

    document.getElementById('scheduleForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (updateScheduleConflictPreview()) {
        showToast('Không thể lưu vì lịch học đang bị trùng tiết hoặc sai khung tiết!', 'error');
        return;
      }

      const editId = document.getElementById('scheduleEditId').value;
      const entry = {
        id: editId || `tt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        maHP: document.getElementById('scheduleCodeInput').value.trim().toUpperCase(),
        tenHP: document.getElementById('scheduleNameInput').value.trim(),
        day: Number(document.getElementById('scheduleDaySelect').value),
        startPeriod: Number(document.getElementById('scheduleStartSelect').value),
        endPeriod: Number(document.getElementById('scheduleEndSelect').value),
        room: document.getElementById('scheduleRoomInput').value.trim(),
        lecturer: document.getElementById('scheduleLecturerInput').value.trim(),
        color: selectedScheduleColor
      };

      if (editId) {
        appState.timetable = appState.timetable.map((item) => (item.id === editId ? entry : item));
        showToast(`Đã cập nhật lịch học "${entry.tenHP}".`, 'success');
      } else {
        appState.timetable.push(entry);
        showToast(`Đã thêm "${entry.tenHP}" vào ${DAY_LABELS[entry.day]} (Tiết ${entry.startPeriod}–${entry.endPeriod}).`, 'success');
      }

      saveState();
      closeScheduleModal();
      renderTimetable();
      renderAiContextSidebar();
      evaluateAndRenderNotifications(true);
    });

    // Gemini API Settings Modal
    document.getElementById('openApiModalBtn').addEventListener('click', openApiModal);
    document.getElementById('aiSettingsShortcutBtn').addEventListener('click', openApiModal);
    document.getElementById('bannerOpenApiBtn').addEventListener('click', openApiModal);
    document.getElementById('closeApiModalBtn').addEventListener('click', closeApiModal);
    document.getElementById('cancelApiModalBtn').addEventListener('click', closeApiModal);
    document.getElementById('apiModalBackdrop').addEventListener('click', (e) => {
      if (e.target.id === 'apiModalBackdrop') closeApiModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeApiModal();
        closeScheduleModal();
        closeNotifDropdown();
      }
    });

    document.getElementById('toggleKeyVisibilityBtn').addEventListener('click', () => {
      const input = document.getElementById('geminiApiKeyInput');
      const isPwd = input.type === 'password';
      input.type = isPwd ? 'text' : 'password';
      document.getElementById('toggleKeyVisibilityBtn').innerHTML = `<i data-lucide="${isPwd ? 'eye-off' : 'eye'}"></i>`;
      refreshIcons();
    });

    document.getElementById('apiSettingsForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const keyVal = document.getElementById('geminiApiKeyInput').value.trim();
      const modelVal = document.getElementById('geminiModelSelect').value;
      setApiKey(keyVal);
      setSelectedModel(modelVal);
      updateApiStatusUi();
      closeApiModal();
      refreshIcons();
      showToast(
        keyVal
          ? `Đã lưu Gemini API Key (mô hình ${modelVal}). Trợ lý AI trực tuyến đã sẵn sàng!`
          : 'Đã lưu cài đặt — Trợ lý AI hoạt động ở Chế độ Demo Offline.',
        keyVal ? 'success' : 'info'
      );
    });

    document.getElementById('deleteApiKeyBtn').addEventListener('click', () => {
      setApiKey('');
      document.getElementById('geminiApiKeyInput').value = '';
      updateApiStatusUi();
      showToast('Đã xóa Gemini API Key khỏi trình duyệt. Chuyển sang Chế độ Demo Offline.', 'warning');
    });

    // AI Chat Form & Quick Prompts
    const chatForm = document.getElementById('chatForm');
    const chatInput = document.getElementById('chatInput');
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleSendChatMessage(chatInput.value);
    });
    chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSendChatMessage(chatInput.value);
      }
    });
    chatInput.addEventListener('input', () => {
      chatInput.style.height = 'auto';
      chatInput.style.height = `${Math.min(chatInput.scrollHeight, 120)}px`;
    });

    document.querySelectorAll('.quick-prompt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (currentSection !== 'ai-handbook') switchSection('ai-handbook');
        handleSendChatMessage(btn.dataset.prompt);
      });
    });

    document.getElementById('clearChatBtn').addEventListener('click', () => {
      initWelcomeMessage();
      showToast('Đã làm mới cuộc hội thoại với Trợ lý AI.', 'info');
    });
  }

  function bootstrap() {
    initTheme();
    bindEvents();
    syncWhatIfFromStudying(true);
    renderAllViews();
    initWelcomeMessage();

    // Kiểm tra nhắc lịch học trước 15-30 phút & đếm ngược Deadline mỗi 60 giây
    if (notifTickerId) clearInterval(notifTickerId);
    notifTickerId = setInterval(() => {
      evaluateAndRenderNotifications(true);
    }, 60000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
