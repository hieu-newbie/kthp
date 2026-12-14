/* ==========================================================================
   HUSC IT K50 — Hệ thống Lập kế hoạch học tập 4 năm & Trợ lý Quy chế AI
   Pure Vanilla JavaScript (ES6+) — No frameworks / build tools
   ========================================================================== */

(() => {
  'use strict';

  /* ========================================================================
     1. DỮ LIỆU CỐT LÕI (TRÍCH XUẤT ĐẦY ĐỦ TỪ 3 SHEET EXCEL K50 CNTT HUSC)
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

  // Sheet 1: Tổng quan lộ trình (8 học kỳ, Năm 1 - Năm 4)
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
      ghiChu: 'Chọn theo định hướng ở mục Quy chế & Định hướng'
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
      ghiChu: 'Chọn theo định hướng ở mục Quy chế & Định hướng'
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
      description: 'Xây dựng nền tảng Full-stack, Backend API, Mobile App và tư duy kiến trúc phần mềm sạch.',
      defaultElective1: 'TIN4613',
      defaultElective2: 'TIN4253',
      electives: [
        {
          maHP: 'TIN4613',
          tenHP: 'Lập trình ứng dụng Web',
          soTC: 3,
          lyDo: 'Nền tảng Full-stack / Backend thực tế'
        },
        {
          maHP: 'TIN4483',
          tenHP: 'Xây dựng ứng dụng với .NET Framework',
          soTC: 3,
          lyDo: 'Phổ biến tại nhiều doanh nghiệp phần mềm'
        },
        {
          maHP: 'TIN4893',
          tenHP: 'Thiết kế và xây dựng API',
          soTC: 3,
          lyDo: 'Kỹ năng cốt lõi cho Backend & Microservices'
        },
        {
          maHP: 'TIN4903',
          tenHP: 'Lập trình ứng dụng di động',
          soTC: 3,
          lyDo: 'Mở rộng sang mảng Mobile (Android/iOS/Flutter)'
        },
        {
          maHP: 'TIN4253',
          tenHP: 'Mẫu thiết kế',
          soTC: 3,
          lyDo: 'Viết code sạch, dễ bảo trì & vượt phỏng vấn'
        }
      ]
    },
    {
      id: 'ai',
      name: 'AI / Khoa học Dữ liệu',
      shortName: 'AI & Khoa học Dữ liệu',
      icon: 'brain-circuit',
      className: 'track-ai',
      description: 'Chuyên sâu Machine Learning, xử lý ngôn ngữ tự nhiên (LLM), Thị giác máy tính và Big Data.',
      defaultElective1: 'TIN4623',
      defaultElective2: 'TIN4633',
      electives: [
        {
          maHP: 'TIN4623',
          tenHP: 'Học máy',
          soTC: 3,
          lyDo: 'Môn nền tảng bắt buộc phải biết nếu theo AI'
        },
        {
          maHP: 'TIN4633',
          tenHP: 'Xử lý ngôn ngữ tự nhiên',
          soTC: 3,
          lyDo: 'Ứng dụng cho Chatbot, LLM, phân tích văn bản'
        },
        {
          maHP: 'TIN4213',
          tenHP: 'Xử lý ảnh số',
          soTC: 3,
          lyDo: 'Bổ trợ trực tiếp cho Thị giác máy tính'
        },
        {
          maHP: 'TIN4943',
          tenHP: 'Xử lý dữ liệu lớn',
          soTC: 3,
          lyDo: 'Kỹ năng Data Engineering (Big Data)'
        }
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
        {
          maHP: 'TIN3193',
          tenHP: 'Lập trình an toàn',
          soTC: 3,
          lyDo: 'Phòng chống lỗ hổng ngay từ khâu viết code'
        },
        {
          maHP: 'TIN4513',
          tenHP: 'Bảo mật thông tin',
          soTC: 3,
          lyDo: 'Kiến thức cốt lõi về mã hóa & bảo vệ hệ thống'
        },
        {
          maHP: 'TIN4803',
          tenHP: 'Bảo mật Web',
          soTC: 3,
          lyDo: 'Thực chiến tìm & vá lỗi OWASP Top 10'
        },
        {
          maHP: 'TIN4933',
          tenHP: 'Điện toán đám mây',
          soTC: 3,
          lyDo: 'Xu hướng hạ tầng Cloud / DevOps hiện đại'
        }
      ]
    }
  ];

  // Map tra cứu nhanh môn tự chọn theo mã
  const ELECTIVE_CATALOG = new Map();
  CAREER_TRACKS.forEach((track) => {
    track.electives.forEach((item) => {
      ELECTIVE_CATALOG.set(item.maHP, { ...item, trackId: track.id, trackName: track.name });
    });
  });

  // Sheet 3: 3 Nguyên tắc vàng tốt nghiệp đúng hạn / sớm 3.5 năm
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

  // Tùy chọn Kỳ 8 (10 TC)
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
      summary: 'Thay thế Khóa luận bằng 3 Chuyên đề tốt nghiệp tổng cộng 10 tín chỉ, dễ sắp xếp song song lịch đi làm:',
      breakdown: [
        { code: 'TIN4054', label: 'Chuyên đề tốt nghiệp 1', credits: 4 },
        { code: 'TIN4713', label: 'Chuyên đề tốt nghiệp 2', credits: 3 },
        { code: 'TIN4723', label: 'Chuyên đề tốt nghiệp 3', credits: 3 }
      ]
    }
  };

  /* ========================================================================
     2. QUẢN LÝ TRẠNG THÁI & LƯU TRỮ LOCALSTORAGE
     ======================================================================== */

  function createDefaultState() {
    const statuses = {};
    INITIAL_COURSES.forEach((c) => {
      statuses[c.id] = c.trangThai;
    });
    return {
      statuses, // { [courseId]: 'Chưa học' | 'Đang học' | 'Đã qua' }
      electives: {
        26: '', // Tự chọn 1 (Kỳ 4)
        32: ''  // Tự chọn 2 (Kỳ 5)
      },
      capstoneMode: 'thesis', // 'thesis' | 'topics'
      activeTrack: '', // '' | 'web' | 'ai' | 'sec'
      updatedAt: new Date().toISOString()
    };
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
      merged.updatedAt = parsed.updatedAt || new Date().toISOString();
      return merged;
    } catch (err) {
      console.warn('Không thể đọc dữ liệu localStorage, khôi phục mặc định:', err);
      return fallback;
    }
  }

  function saveState() {
    appState.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEYS.STATE, JSON.stringify(appState));
    } catch (err) {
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

  // Biến trạng thái ứng dụng
  let appState = loadState();
  let currentSection = 'dashboard';
  let activeSemesterTab = 'all';
  let searchQuery = '';
  let typeFilter = 'all';
  let statusFilter = 'all';
  let creditsChartInstance = null;
  let chatHistory = []; // Lưu hội thoại phiên hiện tại cho Gemini multi-turn
  let isAiSending = false;

  /* ========================================================================
     3. HÀM TÍNH TOÁN & XỬ LÝ HỌC PHẦN (DERIVED DATA)
     ======================================================================== */

  function getResolvedCourses() {
    return INITIAL_COURSES.map((base) => {
      const course = {
        ...base,
        trangThai: appState.statuses[base.id] || base.trangThai,
        isPrereq: CORE_PREREQUISITES.includes(base.maHP),
        isElectiveSlot: base.id === 26 || base.id === 32,
        isCapstoneSlot: base.id === 44,
        selectedElectiveCode: ''
      };

      // Tùy chỉnh môn Tự chọn 1 (Kỳ 4) và Tự chọn 2 (Kỳ 5)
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

      // Tùy chỉnh phương án Kỳ 8: Khóa luận (TIN4019) vs 3 Chuyên đề TN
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
        totalCount: 0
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
    });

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
      unpassedPrereqs
    };
  }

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

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  /* ========================================================================
     4. RENDER PHÂN HỆ 1: DASHBOARD TỔNG QUAN & BIỂU ĐỒ CHART.JS
     ======================================================================== */

  function renderDashboard() {
    const courses = getResolvedCourses();
    const stats = computeStats(courses);

    // 4 thẻ KPI
    document.getElementById('kpiTargetCredits').textContent = `${GRADUATION_TARGET} TC`;
    document.getElementById('kpiPassedCredits').textContent = `${stats.passedCredits} TC`;
    document.getElementById('kpiPassedSub').textContent = `${stats.passedCount} / ${courses.length} học phần đã hoàn thành`;

    document.getElementById('kpiStudyingCredits').textContent = `${stats.studyingCredits} TC`;
    document.getElementById('kpiStudyingSub').textContent = `${stats.studyingCount} học phần đang theo học`;

    document.getElementById('kpiRemainingCredits').textContent = `${stats.remainingCredits} TC`;
    const remainingSub = document.getElementById('kpiRemainingSub');
    if (stats.isEligible) {
      remainingSub.textContent =
        stats.surplusCredits > 0
          ? `Đã đạt mốc 127 TC (dư +${stats.surplusCredits} TC dự phòng)`
          : 'Đã đạt đúng mốc tối thiểu 127 tín chỉ!';
    } else {
      remainingSub.textContent = `Cần thêm ${stats.remainingCredits} TC so với mốc 127 TC`;
    }

    // Thanh tiến độ (Progress Bar)
    const pctText = `${stats.progressPercent.toFixed(1)}%`;
    document.getElementById('progressPercentLabel').textContent = pctText;

    const passedBarWidth = Math.min(100, stats.progressPercent);
    const studyingBarWidth = Math.max(0, Math.min(100 - passedBarWidth, (stats.studyingCredits / GRADUATION_TARGET) * 100));

    document.getElementById('progressBarPassed').style.width = `${passedBarWidth}%`;
    document.getElementById('progressBarStudying').style.width = `${studyingBarWidth}%`;

    const trackEl = document.getElementById('progressTrack');
    trackEl.setAttribute('aria-valuenow', Math.min(100, Math.round(stats.progressPercent)));

    const eligibleBadge = document.getElementById('graduationEligibleBadge');
    eligibleBadge.classList.toggle('hidden', !stats.isEligible);

    const summaryText = document.getElementById('progressSummaryText');
    if (stats.isEligible) {
      summaryText.innerHTML = `Chúc mừng! Bạn đã tích lũy <strong>${stats.passedCredits} / ${GRADUATION_TARGET} TC</strong> (${pctText}), hoàn thành điều kiện số lượng tín chỉ tốt nghiệp.`;
    } else {
      summaryText.innerHTML = `Đã tích lũy <strong>${stats.passedCredits} / ${GRADUATION_TARGET} TC</strong>. Nếu qua toàn bộ <strong>${stats.studyingCredits} TC</strong> đang học, bạn sẽ đạt <strong>${stats.projectedCredits} / ${GRADUATION_TARGET} TC</strong> (${stats.projectedPercent.toFixed(1)}%).`;
    }

    document.getElementById('legendPassed').textContent = `${stats.passedCredits} TC`;
    document.getElementById('legendStudying').textContent = `${stats.studyingCredits} TC`;
    document.getElementById('legendNotStarted').textContent = `${stats.notStartedCredits} TC`;

    const activeTrackObj = CAREER_TRACKS.find((t) => t.id === appState.activeTrack);
    document.getElementById('activeTrackLabel').textContent = activeTrackObj ? activeTrackObj.shortName : 'Chưa chọn';

    // Khối cảnh báo thông minh 4 môn tiên quyết
    renderPrereqAlert(stats);

    // Biểu đồ Chart.js 8 học kỳ
    renderCreditsChart(stats);

    // Danh sách mục tiêu trọng tâm 8 học kỳ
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
      descEl.textContent =
        'Bạn đã mở khóa an toàn chuỗi đồ án chuyên ngành Năm 3–4 (TIN2015, TIN3084, TIN3183, TIN3044). Hãy duy trì phong độ!';
    } else {
      box.classList.remove('success');
      box.classList.add('warning');
      iconEl.innerHTML = '<i data-lucide="alert-triangle"></i>';
      titleEl.textContent = `Cảnh báo thông minh: Còn ${unpassedCount}/4 môn tiên quyết cốt lõi chưa qua`;
      descEl.textContent =
        'Nguyên tắc vàng #1: Không để nợ TIN2015 (5 TC), TIN3084 (4 TC), TIN3183 (3 TC), TIN3044 (4 TC) để tránh bị nghẽn đồ án năm 3–4.';
    }

    chipsContainer.innerHTML = stats.prereqCourses
      .map((c) => {
        const cls = getStatusClass(c.trangThai);
        const icon = getStatusIcon(c.trangThai);
        return `
          <button type="button" class="prereq-chip" data-jump-course="${c.maHP}" data-jump-sem="${c.hocKy}" title="Nhấn để mở ${c.maHP} trên Lộ trình">
            <div class="prereq-chip-info">
              <div class="prereq-code">${c.maHP} <span>(${c.soTC} TC &middot; ${c.hocKy})</span></div>
              <div class="prereq-name">${escapeHtml(c.tenHP)}</div>
            </div>
            <span class="ctx-prereq-tag ${cls}">
              <i data-lucide="${icon}" style="width:12px;height:12px;vertical-align:-2px;"></i> ${c.trangThai}
            </span>
          </button>
        `;
      })
      .join('');

    // Gắn sự kiện click chip nhảy sang Lộ trình lọc đúng môn
    chipsContainer.querySelectorAll('.prereq-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sem = btn.dataset.jumpSem;
        const code = btn.dataset.jumpCourse;
        activeSemesterTab = sem;
        searchQuery = code;
        typeFilter = 'all';
        statusFilter = 'all';
        syncFilterInputs();
        switchSection('roadmap');
        renderRoadmap();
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
      creditsChartInstance.data.labels = labels;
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
          {
            label: 'Đã qua (TC)',
            data: passedData,
            backgroundColor: '#10B981',
            borderRadius: { topLeft: 4, topRight: 4 },
            maxBarThickness: 40
          },
          {
            label: 'Đang học (TC)',
            data: studyingData,
            backgroundColor: '#2563EB',
            borderRadius: { topLeft: 4, topRight: 4 },
            maxBarThickness: 40
          },
          {
            label: 'Chưa học (TC)',
            data: notStartedData,
            backgroundColor: unstartedBarColor,
            borderRadius: { topLeft: 6, topRight: 6 },
            maxBarThickness: 40
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              color: textColor,
              usePointStyle: true,
              pointStyle: 'rectRounded',
              padding: 16,
              font: { family: 'Inter, sans-serif', size: 12, weight: '600' }
            }
          },
          tooltip: {
            backgroundColor: '#0F172A',
            titleColor: '#FFFFFF',
            bodyColor: '#E2E8F0',
            padding: 12,
            cornerRadius: 10,
            callbacks: {
              title: (items) => {
                const idx = items[0].dataIndex;
                const sem = SEMESTER_OVERVIEW[idx];
                return `${sem.hocKy} (${sem.namHoc}) — Tổng ${sem.tongTC} TC`;
              },
              afterBody: (items) => {
                const idx = items[0].dataIndex;
                return `\nMục tiêu: ${SEMESTER_OVERVIEW[idx].mucTieu}`;
              }
            }
          }
        },
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
            ticks: {
              color: textColor,
              font: { family: 'Plus Jakarta Sans, sans-serif', size: 12, weight: '700' }
            }
          },
          y: {
            stacked: true,
            beginAtZero: true,
            suggestedMax: 22,
            grid: { color: gridColor },
            ticks: {
              color: textColor,
              stepSize: 4,
              callback: (v) => `${v} TC`,
              font: { family: 'Inter, sans-serif', size: 11 }
            }
          }
        },
        onClick: (_event, elements) => {
          if (elements && elements.length > 0) {
            const sem = SEMESTER_OVERVIEW[elements[0].index].hocKy;
            activeSemesterTab = sem;
            searchQuery = '';
            typeFilter = 'all';
            statusFilter = 'all';
            syncFilterInputs();
            switchSection('roadmap');
            renderRoadmap();
          }
        }
      }
    });
  }

  function renderSemesterOverviewList(stats) {
    const container = document.getElementById('semesterOverviewList');
    container.innerHTML = SEMESTER_OVERVIEW.map((sem) => {
      const s = stats.bySemester[sem.hocKy];
      return `
        <button type="button" class="sem-overview-item" data-open-sem="${sem.hocKy}">
          <div class="sem-ov-left">
            <div class="sem-ov-head">
              <span class="sem-ov-title">${sem.hocKy}</span>
              <span class="sem-ov-year">${sem.namHoc} &middot; ${sem.tongMon} môn</span>
            </div>
            <div class="sem-ov-goal">${escapeHtml(sem.mucTieu)}</div>
          </div>
          <div class="sem-ov-right">
            <div class="sem-ov-tc">${sem.tongTC} TC</div>
            <div class="sem-ov-prog">Qua: ${s.passedCredits}/${sem.tongTC} TC</div>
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
        renderRoadmap();
      });
    });
  }

  /* ========================================================================
     5. RENDER PHÂN HỆ 2: LỘ TRÌNH HỌC TẬP 4 NĂM (INTERACTIVE ROADMAP)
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
        return {
          key: s.hocKy,
          label: s.hocKy,
          count: `${b.passedCredits}/${s.tongTC} TC`
        };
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

    // Nút "Đánh dấu cả kỳ Đã qua" chỉ hiện khi đang chọn 1 học kỳ cụ thể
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
        <span class="focus-stat-pill">Còn lại (mốc 127): <strong>${stats.remainingCredits} TC</strong></span>
      `;
    } else {
      const semInfo = SEMESTER_OVERVIEW.find((s) => s.hocKy === activeSemesterTab);
      const b = stats.bySemester[activeSemesterTab];
      badgeEl.textContent = `${semInfo.hocKy} &middot; ${semInfo.namHoc}`;
      badgeEl.innerHTML = `${semInfo.hocKy} &middot; ${semInfo.namHoc}`;
      goalEl.textContent = `Mục tiêu trọng tâm: ${semInfo.mucTieu}`;
      statsEl.innerHTML = `
        <span class="focus-stat-pill">${semInfo.tongMon} môn (${semInfo.soMonBB} BB, ${semInfo.soMonTC} TC)</span>
        <span class="focus-stat-pill">Tổng kỳ: <strong>${semInfo.tongTC} TC</strong></span>
        <span class="focus-stat-pill">Đã qua: <strong>${b.passedCredits}/${semInfo.tongTC} TC</strong></span>
      `;
    }
  }

  function renderCapstonePanel() {
    const panel = document.getElementById('capstonePanel');
    const showPanel = activeSemesterTab === 'all' || activeSemesterTab === 'Kỳ 8';
    panel.classList.toggle('hidden', !showPanel);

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
    const placeholder = courseId === 26
      ? '-- Chọn môn Tự chọn 1 (Kỳ 4) theo định hướng --'
      : '-- Chọn môn Tự chọn 2 (Kỳ 5) theo định hướng --';

    const groupsHtml = CAREER_TRACKS.map((track) => {
      const optionsHtml = track.electives
        .map((e) => {
          const sel = e.maHP === selectedCode ? 'selected' : '';
          return `<option value="${e.maHP}" ${sel}>${e.maHP} — ${escapeHtml(e.tenHP)} (${e.soTC} TC)</option>`;
        })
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
        const rowClasses = [
          c.trangThai === 'Đã qua' ? 'row-passed' : '',
          c.trangThai === 'Đang học' ? 'row-studying' : '',
          c.isPrereq ? 'row-prereq' : ''
        ]
          .filter(Boolean)
          .join(' ');

        const statusClass = getStatusClass(c.trangThai);
        const statusIcon = getStatusIcon(c.trangThai);
        const typeClass = c.loaiHP === 'Bắt buộc' ? 'type-bb' : 'type-tc';

        const prereqBadge = c.isPrereq
          ? `<span class="prereq-tag" title="Môn tiên quyết cốt lõi — Không được để nợ">Tiên quyết</span>`
          : '';

        const electivePicker = c.isElectiveSlot ? buildElectiveSelectHtml(c.id, c.selectedElectiveCode) : '';

        const capstoneBreakdown =
          c.isCapstoneSlot && appState.capstoneMode === 'topics'
            ? `<div class="capstone-sub-chips">
                 <span class="capstone-sub-chip">TIN4054 (4 TC)</span>
                 <span class="capstone-sub-chip">TIN4713 (3 TC)</span>
                 <span class="capstone-sub-chip">TIN4723 (3 TC)</span>
               </div>`
            : '';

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
            <td class="col-type">
              <span class="type-badge ${typeClass}">${c.loaiHP}</span>
            </td>
            <td class="col-tc">
              <span class="tc-pill">${c.soTC}</span>
            </td>
            <td class="col-status">
              <div class="status-cell-wrap">
                <button type="button"
                  class="status-badge-btn ${statusClass}"
                  data-cycle-status="${c.id}"
                  title="Nhấn để chuyển nhanh trạng thái">
                  <i data-lucide="${statusIcon}"></i>
                  <span>${c.trangThai}</span>
                </button>
                <select class="status-mini-select" data-select-status="${c.id}" aria-label="Chọn trạng thái môn ${escapeHtml(c.maHP)}" title="Chọn trạng thái trực tiếp">
                  <option value="Chưa học" ${c.trangThai === 'Chưa học' ? 'selected' : ''}>Chưa học</option>
                  <option value="Đang học" ${c.trangThai === 'Đang học' ? 'selected' : ''}>Đang học</option>
                  <option value="Đã qua" ${c.trangThai === 'Đã qua' ? 'selected' : ''}>Đã qua</option>
                </select>
              </div>
            </td>
            <td class="col-note">
              <span class="course-note-text">${escapeHtml(c.ghiChu)}</span>
            </td>
          </tr>
        `;
      })
      .join('');

    // Gắn sự kiện click 1 chạm đổi trạng thái
    tbody.querySelectorAll('[data-cycle-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.cycleStatus);
        const current = appState.statuses[id] || 'Chưa học';
        const next = getNextStatus(current);
        updateCourseStatus(id, next);
      });
    });

    // Gắn sự kiện dropdown chọn trạng thái trực tiếp
    tbody.querySelectorAll('[data-select-status]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const id = Number(sel.dataset.selectStatus);
        updateCourseStatus(id, sel.value);
      });
    });

    // Gắn sự kiện chọn môn tự chọn (Tự chọn 1 / Tự chọn 2)
    tbody.querySelectorAll('[data-elective-slot]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const slotId = Number(sel.dataset.electiveSlot);
        const code = sel.value;
        appState.electives[slotId] = code;

        // Cập nhật định hướng nếu cả 2 môn cùng 1 hướng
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
        } else {
          showToast(`Đã đặt lại ô ${slotId === 26 ? 'Tự chọn 1' : 'Tự chọn 2'} về mặc định.`, 'info');
        }
      });
    });
  }

  function updateCourseStatus(courseId, newStatus) {
    appState.statuses[courseId] = newStatus;
    saveState();
    renderAllViews();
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
     6. RENDER PHÂN HỆ 4: CẨM NANG QUY CHẾ & ĐỊNH HƯỚNG CHUYÊN NGÀNH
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
      btn.addEventListener('click', () => {
        applyCareerTrack(btn.dataset.applyTrack);
      });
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
    showToast(
      `Đã áp dụng hướng ${track.shortName}: Tự chọn 1 = ${e1.maHP}, Tự chọn 2 = ${e2.maHP}!`,
      'success'
    );
  }

  /* ========================================================================
     7. PHÂN HỆ 3: TRỢ LÝ AI GEMINI (API THỰC TẾ + DEMO OFFLINE THÔNG MINH)
     ======================================================================== */

  function updateApiStatusUi() {
    const apiKey = getApiKey();
    const model = getSelectedModel();
    const isOnline = Boolean(apiKey);

    // Header dot
    const headerDot = document.getElementById('headerApiDot');
    headerDot.classList.toggle('online', isOnline);
    headerDot.classList.toggle('offline', !isOnline);

    // Modal status
    const modalDot = document.getElementById('modalApiDot');
    const modalStatusText = document.getElementById('modalApiStatusText');
    modalDot.classList.toggle('online', isOnline);
    modalDot.classList.toggle('offline', !isOnline);
    modalStatusText.textContent = isOnline
      ? `Đã kết nối Gemini API (${model}) — Sẵn sàng tư vấn chuyên sâu`
      : 'Chưa cấu hình API Key — Đang dùng Chế độ Demo Offline';

    // AI Panel Banner & Chat header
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
      aiModeSubtitle.textContent = `Đang sử dụng mô hình ${model} kết hợp đồng bộ tự động dữ liệu học tập K50 của bạn.`;
      bannerBtn.innerHTML = '<i data-lucide="settings"></i><span>Đổi Key / Mô hình</span>';
      modelBadge.textContent = `Gemini Live · ${model}`;
    } else {
      aiModeTitle.textContent = 'Chế độ Demo thông minh (Offline)';
      aiModeSubtitle.textContent =
        'Phân tích từ khóa trực tiếp trên 44 học phần & quy chế. Nhập Gemini API Key miễn phí để mở khóa tư vấn chuyên sâu.';
      bannerBtn.innerHTML = '<i data-lucide="key-round"></i><span>Nhập Gemini API Key</span>';
      modelBadge.textContent = 'Offline Demo Engine';
    }
  }

  function renderAiContextSidebar() {
    const courses = getResolvedCourses();
    const stats = computeStats(courses);
    const activeTrackObj = CAREER_TRACKS.find((t) => t.id === appState.activeTrack);
    const e1 = ELECTIVE_CATALOG.get(appState.electives[26]);
    const e2 = ELECTIVE_CATALOG.get(appState.electives[32]);

    const metricsEl = document.getElementById('aiContextMetrics');
    metricsEl.innerHTML = `
      <li><span>Tín chỉ đã qua</span><strong>${stats.passedCredits} / ${GRADUATION_TARGET} TC (${stats.progressPercent.toFixed(1)}%)</strong></li>
      <li><span>Tín chỉ đang học</span><strong>${stats.studyingCredits} TC (${stats.studyingCount} môn)</strong></li>
      <li><span>Còn thiếu (mốc 127)</span><strong>${stats.remainingCredits} TC</strong></li>
      <li><span>Định hướng</span><strong>${activeTrackObj ? activeTrackObj.shortName : 'Chưa chọn'}</strong></li>
      <li><span>Tự chọn 1 / 2</span><strong>${e1 ? e1.maHP : 'Chưa chọn'} / ${e2 ? e2.maHP : 'Chưa chọn'}</strong></li>
      <li><span>Phương án Kỳ 8</span><strong>${appState.capstoneMode === 'thesis' ? 'Khóa luận (TIN4019)' : '3 Chuyên đề TN'}</strong></li>
    `;

    const prereqEl = document.getElementById('aiContextPrereqs');
    prereqEl.innerHTML = stats.prereqCourses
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

  // Xây dựng Context-Aware System Instruction gửi kèm mỗi lượt gọi Gemini API
  function buildSystemInstruction() {
    const courses = getResolvedCourses();
    const stats = computeStats(courses);
    const studyingList = courses
      .filter((c) => c.trangThai === 'Đang học')
      .map((c) => `${c.maHP} - ${c.tenHP} (${c.soTC} TC, ${c.hocKy})`)
      .join('; ');
    const passedList = courses
      .filter((c) => c.trangThai === 'Đã qua')
      .map((c) => `${c.maHP} (${c.soTC} TC)`)
      .join(', ');
    const unpassedPrereqsList = stats.unpassedPrereqs
      .map((c) => `${c.maHP} - ${c.tenHP} (${c.soTC} TC, ${c.hocKy}, trạng thái: ${c.trangThai})`)
      .join('; ');

    const activeTrackObj = CAREER_TRACKS.find((t) => t.id === appState.activeTrack);
    const e1 = ELECTIVE_CATALOG.get(appState.electives[26]);
    const e2 = ELECTIVE_CATALOG.get(appState.electives[32]);

    const curriculumCompact = courses
      .map((c) => `${c.hocKy}|${c.maHP}|${c.tenHP}|${c.loaiHP}|${c.soTC}TC|${c.trangThai}`)
      .join('\n');

    return `Bạn là Trợ lý Cố vấn Học tập AI chính thức hỗ trợ sinh viên ngành Công nghệ thông tin khóa 2026–2030 (K50), Trường Đại học Khoa học – Đại học Huế (HUSC).

QUY TẮC TRẢ LỜI:
- Trả lời bằng tiếng Việt rõ ràng, thân thiện, ngắn gọn, có cấu trúc (gạch đầu dòng, in đậm mã học phần và số tín chỉ quan trọng).
- Luôn cá nhân hóa câu trả lời dựa trên HỒ SƠ THỜI GIAN THỰC của sinh viên bên dưới.
- Không bịa đặt mã học phần không tồn tại trong chương trình K50 bên dưới.

HỒ SƠ HỌC TẬP THỜI GIAN THỰC CỦA SINH VIÊN:
- Mục tiêu tốt nghiệp tối thiểu: ${GRADUATION_TARGET} tín chỉ (Tổng lộ trình chuẩn: 44 học phần = ${TOTAL_ROADMAP_CREDITS} TC, dư dự phòng 12 TC).
- Tín chỉ đã tích lũy (Đã qua): ${stats.passedCredits} TC (${stats.passedCount}/44 môn, đạt ${stats.progressPercent.toFixed(1)}% mục tiêu).
- Tín chỉ còn thiếu so với mốc 127 TC: ${stats.remainingCredits} TC${stats.isEligible ? ' (ĐÃ ĐỦ ĐIỀU KIỆN TÍN CHỈ TỐT NGHIỆP!)' : ''}.
- Tín chỉ đang học: ${stats.studyingCredits} TC (${stats.studyingCount} môn).
- Danh sách môn đang học: ${studyingList || 'Không có'}.
- Danh sách môn đã qua: ${passedList || 'Chưa có môn nào'}.
- Tình trạng 4 môn tiên quyết cốt lõi (TIN2015, TIN3084, TIN3183, TIN3044): ${unpassedPrereqsList ? 'CHƯA QUA: ' + unpassedPrereqsList : 'ĐÃ HOÀN THÀNH CẢ 4 MÔN TIÊN QUYẾT!'}.
- Định hướng chuyên ngành đang chọn: ${activeTrackObj ? activeTrackObj.name : 'Chưa chọn'}.
- Môn Tự chọn 1 (Kỳ 4): ${e1 ? `${e1.maHP} - ${e1.tenHP}` : 'Chưa chọn'}.
- Môn Tự chọn 2 (Kỳ 5): ${e2 ? `${e2.maHP} - ${e2.tenHP}` : 'Chưa chọn'}.
- Phương án Kỳ 8 đang chọn: ${appState.capstoneMode === 'thesis' ? 'Khóa luận tốt nghiệp TIN4019 (10 TC)' : '3 Chuyên đề tốt nghiệp TIN4054 (4 TC) + TIN4713 (3 TC) + TIN4723 (3 TC) = 10 TC'}.

3 ĐỊNH HƯỚNG MÔN TỰ CHỌN K50:
1. Web / Phát triển Phần mềm: TIN4613 (Lập trình ứng dụng Web), TIN4483 (Xây dựng ứng dụng với .NET Framework), TIN4893 (Thiết kế và xây dựng API), TIN4903 (Lập trình ứng dụng di động), TIN4253 (Mẫu thiết kế).
2. AI / Khoa học Dữ liệu: TIN4623 (Học máy), TIN4633 (Xử lý ngôn ngữ tự nhiên), TIN4213 (Xử lý ảnh số), TIN4943 (Xử lý dữ liệu lớn).
3. Mạng / An toàn thông tin: TIN3193 (Lập trình an toàn), TIN4513 (Bảo mật thông tin), TIN4803 (Bảo mật Web), TIN4933 (Điện toán đám mây).

3 NGUYÊN TẮC VÀNG RA TRƯỜNG ĐÚNG HẠN / SỚM 3.5 NĂM:
1. Không nợ 4 môn tiên quyết & tín chỉ lớn: TIN2015 (5 TC), TIN3084 (4 TC), TIN3183 (3 TC), TIN3044 (4 TC).
2. Tận dụng học kỳ hè năm 1–2 để học vượt Lý luận chính trị (LLCTTH3, LLCTKT2, LLCTXH2, LLCTLS2, LLCTTT2) hoặc Toán (TOA1053, TOA2023) nhằm giảm tải năm 3–4 còn 12–14 TC/kỳ hoặc tốt nghiệp sớm 3.5 năm.
3. Linh hoạt Kỳ 8: GPA tốt & muốn nghiên cứu -> Khóa luận TIN4019 (10 TC); muốn đi làm sớm -> 3 Chuyên đề tốt nghiệp TIN4054 + TIN4713 + TIN4723 (10 TC).

QUY CHẾ TÍN CHỈ HUSC CƠ BẢN:
- Thang điểm: A (8.5-10 = 4.0), B (7.0-8.4 = 3.0), C (5.5-6.9 = 2.0), D (4.0-5.4 = 1.0, đạt), F (<4.0 = 0.0, học lại).
- Điều kiện tốt nghiệp: >= 127 TC, GPA >= 2.00/4.0, hoàn thành GDTC, GDQP-AN, chuẩn đầu ra Ngoại ngữ.
- Xếp hạng TN: Xuất sắc >= 3.60, Giỏi 3.20-3.59, Khá 2.50-3.19, Trung bình 2.00-2.49.

DANH SÁCH 44 HỌC PHẦN HIỆN TẠI:
${curriculumCompact}`;
  }

  // Gọi 1 lượt Gemini REST API cho 1 model cụ thể
  async function fetchGeminiSingleModel(model, apiKey, payload) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    let response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
    } catch {
      const err = new Error(
        'Không thể kết nối tới máy chủ Google Gemini. Vui lòng kiểm tra kết nối Internet hoặc tường lửa trình duyệt rồi thử lại.'
      );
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
      err.apiMsg = apiMsg;

      if (response.status === 401 || response.status === 403 || (response.status === 400 && /API_KEY_INVALID|API key not valid/i.test(apiMsg))) {
        err.code = 'AUTH';
        err.message =
          'API Key không hợp lệ hoặc chưa được cấp quyền truy cập Gemini API. Hãy mở "Cài đặt Gemini API" để kiểm tra lại khóa của bạn.';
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
        err.message = `Mô hình "${model}" hiện không khả dụng với API Key này (HTTP 404).`;
      } else {
        err.code = 'OTHER';
        err.message = `Lỗi máy chủ Gemini (HTTP ${response.status}): ${apiMsg || 'Vui lòng thử lại sau ít phút.'}`;
      }
      throw err;
    }

    const parts = data?.candidates?.[0]?.content?.parts || [];
    const replyText = parts
      .map((p) => (typeof p.text === 'string' ? p.text : ''))
      .join('')
      .trim();

    if (!replyText) {
      const finishReason = data?.candidates?.[0]?.finishReason;
      const err = new Error(
        finishReason
          ? `Gemini không trả về nội dung văn bản (lý do: ${finishReason}). Hãy thử diễn đạt lại câu hỏi.`
          : 'Không nhận được nội dung phản hồi từ Gemini. Vui lòng thử lại.'
      );
      err.code = 'EMPTY';
      throw err;
    }

    return replyText;
  }

  // Gọi Gemini REST API có tự động thử lại (HTTP 503) & chuyển mô hình dự phòng
  async function callGeminiApi(userMessage, onStatusUpdate) {
    const apiKey = getApiKey();
    const primaryModel = getSelectedModel();
    const modelChain = [primaryModel, ...VALID_MODELS.filter((m) => m !== primaryModel)];

    const recentHistory = chatHistory.slice(-10).map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text }]
    }));

    recentHistory.push({
      role: 'user',
      parts: [{ text: userMessage }]
    });

    const payload = {
      systemInstruction: {
        parts: [{ text: buildSystemInstruction() }]
      },
      contents: recentHistory,
      generationConfig: {
        maxOutputTokens: 2048
      }
    };

    let lastError = null;

    for (let i = 0; i < modelChain.length; i += 1) {
      const candidateModel = modelChain[i];
      const maxAttempts = i === 0 ? 2 : 1; // Thử lại 1 lần cho mô hình chính nếu gặp 503

      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
          if (i > 0 && typeof onStatusUpdate === 'function') {
            onStatusUpdate(`Mô hình trước đang bận — đang chuyển sang ${candidateModel}`);
          } else if (attempt > 1 && typeof onStatusUpdate === 'function') {
            onStatusUpdate(`${candidateModel} đang cao tải — đang thử lại`);
          }

          const replyText = await fetchGeminiSingleModel(candidateModel, apiKey, payload);
          return {
            text: replyText,
            usedModel: candidateModel,
            isFallback: candidateModel !== primaryModel
          };
        } catch (err) {
          lastError = err;
          // Lỗi xác thực hoặc mất mạng thì dừng ngay
          if (err.code === 'AUTH' || err.code === 'NETWORK' || !err.retryable) {
            throw err;
          }
          // Nếu 503 ở lần thử đầu của mô hình chính, chờ ngắn rồi thử lại
          if (attempt < maxAttempts && err.code === 'OVERLOADED') {
            await new Promise((resolve) => setTimeout(resolve, 1200));
            continue;
          }
          // Chuyển sang mô hình dự phòng tiếp theo trong chuỗi
          break;
        }
      }
    }

    if (lastError && lastError.code === 'OVERLOADED') {
      throw new Error(
        `Các máy chủ Gemini (${modelChain.join(', ')}) đều đang cao tải tạm thời (HTTP 503). Tình trạng này thường tự hết sau vài chục giây.`
      );
    }
    if (lastError && lastError.code === 'RATE_LIMIT') {
      throw new Error(
        'API Key của bạn đã chạm giới hạn tần suất / hạn mức miễn phí (HTTP 429). Hãy chờ 30–60 giây rồi thử lại.'
      );
    }
    throw lastError || new Error('Không thể nhận phản hồi từ Gemini API. Vui lòng thử lại.');
  }

  // Bộ trả lời tự động Chế độ Demo thông minh (Offline Fallback)
  function generateOfflineDemoReply(userMessage) {
    const courses = getResolvedCourses();
    const stats = computeStats(courses);
    const norm = normalizeVietnamese(userMessage);

    // 1. Tra cứu trực tiếp theo mã học phần (VD: TIN3084, LLCTTH3, TOA1023, TIN4613...)
    const codeMatch = userMessage.toUpperCase().match(/\b(TIN|PDT|TOA|LLCT|CTR|LUA|MTR)[A-Z0-9]{2,5}\b/);
    if (codeMatch) {
      const code = codeMatch[0];
      const foundInRoadmap = courses.find((c) => c.maHP.includes(code));
      const foundInElective = ELECTIVE_CATALOG.get(code);

      if (foundInRoadmap) {
        const prereqNote = foundInRoadmap.isPrereq
          ? '\n- **Cảnh báo đặc biệt:** Đây là **1 trong 4 môn tiên quyết cốt lõi** — tuyệt đối không để nợ môn này!'
          : '';
        return `### Thông tin học phần \`${foundInRoadmap.maHP}\`
- **Tên học phần:** ${foundInRoadmap.tenHP}
- **Phân bổ:** ${foundInRoadmap.hocKy} (${foundInRoadmap.namHoc})
- **Loại / Số tín chỉ:** ${foundInRoadmap.loaiHP} — **${foundInRoadmap.soTC} tín chỉ**
- **Trạng thái hiện tại của bạn:** **${foundInRoadmap.trangThai}**
- **Ghi chú lộ trình:** ${foundInRoadmap.ghiChu}${prereqNote}

Bạn có thể tìm mã \`${foundInRoadmap.maHP}\` ở tab **Lộ trình 4 năm** để cập nhật trạng thái học tập ngay.`;
      }

      if (foundInElective) {
        return `### Môn tự chọn gợi ý \`${foundInElective.maHP}\`
- **Tên học phần:** ${foundInElective.tenHP} (**${foundInElective.soTC} tín chỉ**)
- **Định hướng chuyên ngành:** ${foundInElective.trackName}
- **Lý do nên chọn:** ${foundInElective.lyDo}

Bạn có thể gắn \`${foundInElective.maHP}\` vào ô **Tự chọn 1 (Kỳ 4)** hoặc **Tự chọn 2 (Kỳ 5)** ngay trong tab **Lộ trình 4 năm**!`;
      }
    }

    // 2. Hỏi về Kỳ 8 / Khóa luận / Chuyên đề tốt nghiệp
    if (norm.includes('khoa luan') || norm.includes('chuyen de') || norm.includes('ky 8') || norm.includes('tin4019') || norm.includes('tin4054')) {
      const currentMode = appState.capstoneMode === 'thesis' ? 'Khóa luận tốt nghiệp (`TIN4019`)' : '3 Chuyên đề tốt nghiệp (`TIN4054 + TIN4713 + TIN4723`)';
      return `### So sánh 2 phương án tốt nghiệp ở Kỳ 8 (10 TC)
Hiện tại kế hoạch của bạn đang chọn: **${currentMode}**.

1. **Khóa luận tốt nghiệp — \`TIN4019\` (10 TC):**
   - **Phù hợp khi:** GPA tích lũy tốt, muốn làm đề tài nghiên cứu/sản phẩm chiều sâu để làm đẹp CV hoặc học tiếp Cao học.
   - **Ưu điểm:** Tập trung 1 sản phẩm lớn có giảng viên hướng dẫn chuyên sâu.

2. **3 Chuyên đề tốt nghiệp — \`TIN4054\` (4 TC) + \`TIN4713\` (3 TC) + \`TIN4723\` (3 TC) = 10 TC:**
   - **Phù hợp khi:** Bạn muốn **đi làm thực tập/chính thức sớm** tại doanh nghiệp ở Năm 4.
   - **Ưu điểm:** Chia nhỏ áp lực theo từng môn, dễ sắp xếp thời gian song song với công việc.

*Mẹo:* Vào tab **Lộ trình 4 năm → Kỳ 8** để bật nút chuyển đổi nhanh giữa 2 phương án này!`;
    }

    // 3. Hỏi về định hướng Web / AI / An toàn thông tin / môn tự chọn
    if (norm.includes('tu chon') || norm.includes('dinh huong') || norm.includes('web') || norm.includes('attt') || norm.includes('an toan') || norm.includes('khoa hoc du lieu') || /\bai\b/.test(norm)) {
      return `### Gợi ý chọn môn Tự chọn theo 3 Định hướng (CNTT K50 HUSC)
Lộ trình chuẩn có 2 ô quan trọng là **Tự chọn 1 (Kỳ 4 - 3 TC)** và **Tự chọn 2 (Kỳ 5 - 3 TC)**:

- **1. Web / Phát triển Phần mềm:** \`TIN4613\` (Lập trình ứng dụng Web), \`TIN4483\` (.NET Framework), \`TIN4893\` (Thiết kế & xây dựng API), \`TIN4903\` (Lập trình di động), \`TIN4253\` (Mẫu thiết kế).
  - *Cặp khuyên dùng:* \`TIN4613\` (Kỳ 4) + \`TIN4253\` (Kỳ 5).
- **2. AI / Khoa học Dữ liệu:** \`TIN4623\` (Học máy), \`TIN4633\` (Xử lý ngôn ngữ tự nhiên), \`TIN4213\` (Xử lý ảnh số), \`TIN4943\` (Xử lý dữ liệu lớn).
  - *Cặp khuyên dùng:* \`TIN4623\` (Kỳ 4) + \`TIN4633\` (Kỳ 5).
- **3. Mạng / An toàn thông tin:** \`TIN3193\` (Lập trình an toàn), \`TIN4513\` (Bảo mật thông tin), \`TIN4803\` (Bảo mật Web), \`TIN4933\` (Điện toán đám mây).
  - *Cặp khuyên dùng:* \`TIN3193\` (Kỳ 4) + \`TIN4803\` (Kỳ 5).

Bạn có thể vào tab **Quy chế & Định hướng** và bấm **"Áp dụng định hướng này vào kế hoạch"** để hệ thống tự điền ngay!`;
    }

    // 4. Hỏi về học kỳ hè / học vượt / ra trường sớm 3.5 năm
    if (norm.includes('he') || norm.includes('3.5') || norm.includes('3,5') || norm.includes('hoc vuot') || norm.includes('ra truong som')) {
      return `### Chiến lược học vượt Học kỳ hè để ra trường sớm 3.5 năm (Nguyên tắc #2)
Mục tiêu tối thiểu chỉ là **127 TC** (trong khi lộ trình chuẩn 8 kỳ là **139 TC**, dư dự phòng 12 TC). Để rút ngắn còn 7 kỳ (3.5 năm) hoặc giảm tải Năm 3–4:

- **Hè Năm 1 (sau Kỳ 2):** Đăng ký học vượt 2 môn Lý luận chính trị/Đại cương nhẹ: \`LLCTTH3\` (3 TC) hoặc \`LLCTKT2\` (2 TC) + \`LUA1012\` (2 TC) / \`MTR1022\` (2 TC).
- **Hè Năm 2 (sau Kỳ 4):** Đẩy sớm \`LLCTXH2\` (2 TC), \`LLCTLS2\` (2 TC) hoặc \`LLCTTT2\` (2 TC) và môn Toán \`TOA2023\` (3 TC) nếu mở lớp.
- **Lợi ích:** Giảm tải Kỳ 5–7 xuống còn **12–14 TC/kỳ** để tập trung toàn lực cho các đồ án 4 tín chỉ (\`TIN4124\`, \`TIN4114\`, \`TIN4134\`, \`TIN4144\`) hoặc hoàn thành sớm **127 TC** vào cuối Kỳ 7!
- **Lưu ý quan trọng:** Hiện bạn còn thiếu **${stats.remainingCredits} TC** để chạm mốc 127 TC — tuyệt đối không để nợ 4 môn tiên quyết khi học vượt.`;
    }

    // 5. Hỏi về tiến độ hiện tại / môn tiên quyết / bao nhiêu tín chỉ
    if (norm.includes('tien do') || norm.includes('tien quyet') || norm.includes('tin chi') || norm.includes('kiem tra') || norm.includes('no mon') || norm.includes('bao nhieu')) {
      const studyingNames = courses
        .filter((c) => c.trangThai === 'Đang học')
        .map((c) => `\`${c.maHP}\` (${c.soTC} TC)`)
        .join(', ');

      const prereqStatusLines = stats.prereqCourses
        .map((c) => `- \`${c.maHP}\` — ${c.tenHP} (${c.soTC} TC, ${c.hocKy}): **${c.trangThai}**`)
        .join('\n');

      return `### Báo cáo tiến độ cá nhân (CNTT K50 – HUSC)
- **Tín chỉ đã tích lũy:** **${stats.passedCredits} / ${GRADUATION_TARGET} TC** (${stats.progressPercent.toFixed(1)}% mục tiêu tốt nghiệp).
- **Tín chỉ đang học:** **${stats.studyingCredits} TC** (${studyingNames || 'Chưa đánh dấu môn đang học'}).
- **Tín chỉ còn thiếu so với mốc 127 TC:** **${stats.remainingCredits} TC**${stats.isEligible ? ' — **Chúc mừng! Bạn đã đủ mốc tín chỉ xét tốt nghiệp!**' : ''}.

### Kiểm tra 4 môn tiên quyết cốt lõi (Nguyên tắc vàng #1)
${prereqStatusLines}

${
  stats.unpassedPrereqs.length > 0
    ? `**Lời khuyên:** Bạn còn **${stats.unpassedPrereqs.length} môn tiên quyết** chưa qua. Hãy ưu tiên cao nhất cho các môn này để không bị chặn đăng ký đồ án Năm 3–4!`
    : '**Xuất sắc:** Bạn đã hoàn thành toàn bộ 4/4 môn tiên quyết cốt lõi!'
}`;
    }

    // 6. Hỏi về quy chế / điểm chữ / GPA / cảnh báo học vụ / xếp loại tốt nghiệp
    if (norm.includes('quy che') || norm.includes('gpa') || norm.includes('diem') || norm.includes('canh bao') || norm.includes('xep loai') || norm.includes('tot nghiep')) {
      return `### Tóm tắt Quy chế học vụ tín chỉ HUSC (CNTT K50)
- **Thang điểm đạt môn:** Từ **4.0/10 (điểm D = 1.0 hệ 4)** trở lên là qua môn; dưới 4.0 là điểm **F** (bắt buộc học lại).
  - \`A\`: 8.5–10 (4.0) | \`B\`: 7.0–8.4 (3.0) | \`C\`: 5.5–6.9 (2.0) | \`D\`: 4.0–5.4 (1.0) | \`F\`: < 4.0 (0.0).
- **Điều kiện tốt nghiệp:** Tích lũy tối thiểu **127 tín chỉ**, **GPA tích lũy >= 2.00/4.0**, hoàn thành **GDTC, GDQP-AN** và chuẩn đầu ra Ngoại ngữ.
- **Xếp loại tốt nghiệp:** Xuất sắc (**>= 3.60**), Giỏi (**3.20–3.59**), Khá (**2.50–3.19**), Trung bình (**2.00–2.49**). *Lưu ý:* Học lại quá 5% tổng tín chỉ sẽ bị hạ 1 bậc đối với hạng Giỏi/Xuất sắc.
- **Khối lượng đăng ký:** Học kỳ chính thường **14–20 TC** (tối đa ~24–25 TC); sinh viên bị cảnh báo học vụ bị giới hạn tối đa **14 TC/kỳ**.`;
    }

    // 7. Hỏi theo từng học kỳ cụ thể (Kỳ 1 .. Kỳ 8)
    const semMatch = norm.match(/ky\s*([1-8])/);
    if (semMatch) {
      const kyLabel = `Kỳ ${semMatch[1]}`;
      const semInfo = SEMESTER_OVERVIEW.find((s) => s.hocKy === kyLabel);
      const semCourses = courses.filter((c) => c.hocKy === kyLabel);
      const lines = semCourses
        .map((c) => `- \`${c.maHP}\` — ${c.tenHP} (**${c.soTC} TC**, ${c.loaiHP}) → *${c.trangThai}*`)
        .join('\n');

      return `### Chi tiết ${semInfo.hocKy} (${semInfo.namHoc}) — Tổng ${semInfo.tongTC} TC
- **Mục tiêu trọng tâm:** ${semInfo.mucTieu}
- **Danh sách ${semCourses.length} học phần:**
${lines}`;
    }

    // 8. Câu trả lời mặc định thông minh kèm tóm tắt trạng thái hiện tại
    return `Chào bạn! Mình đang hoạt động ở **Chế độ Demo thông minh (Offline)** dựa trên toàn bộ 44 học phần CNTT K50 – HUSC.

Hiện bạn đã tích lũy **${stats.passedCredits} / 127 TC**, đang học **${stats.studyingCredits} TC** và còn **${stats.unpassedPrereqs.length}/4 môn tiên quyết** chưa qua. Bạn có thể hỏi nhanh các chủ đề sau:
- Nhập bất kỳ **mã học phần** nào (VD: \`TIN2015\`, \`TIN3084\`, \`TIN4613\`, \`LLCTTH3\`) để tra cứu chi tiết.
- Hỏi chi tiết từng kỳ (VD: *"Kỳ 3 học những môn nào?"*).
- Hỏi về **tiến độ & môn tiên quyết**, **3 định hướng tự chọn (Web / AI / ATTT)**, **học vượt kỳ hè 3.5 năm**, **Khóa luận Kỳ 8**, hoặc **quy chế GPA & thang điểm HUSC**.`;
  }

  // Render Markdown an toàn sang HTML (escape trước, chống XSS)
  function renderSafeMarkdown(text) {
    const escaped = escapeHtml(text || '');
    const lines = escaped.split(/\r?\n/);
    const htmlBlocks = [];
    let listType = null; // 'ul' | 'ol' | null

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
    const timeLabel =
      timestamp ||
      new Date().toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit'
      });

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

    const inlineApiBtn = msgDiv.querySelector('.js-open-api-inline');
    if (inlineApiBtn) {
      inlineApiBtn.addEventListener('click', openApiModal);
    }

    const retryBtn = msgDiv.querySelector('.js-retry-prompt');
    if (retryBtn && retryPrompt) {
      retryBtn.addEventListener('click', () => {
        if (!isAiSending) {
          handleSendChatMessage(retryPrompt, { skipUserBubble: true });
        }
      });
    }

    const offlineBtn = msgDiv.querySelector('.js-fallback-offline');
    if (offlineBtn && retryPrompt) {
      offlineBtn.addEventListener('click', () => {
        const demoReply = generateOfflineDemoReply(retryPrompt);
        appendChatMessage({ role: 'assistant', text: demoReply, isDemo: true });
        chatHistory.push({ role: 'user', text: retryPrompt });
        chatHistory.push({ role: 'model', text: demoReply });
      });
    }

    refreshIcons();
    return msgDiv;
  }

  function appendThinkingIndicator(statusText = 'Đang suy nghĩ') {
    const feed = document.getElementById('chatMessages');
    const el = document.createElement('div');
    el.className = 'chat-msg assistant';
    el.id = 'aiThinkingMessage';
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
    const welcomeText = `Xin chào tân sinh viên **CNTT K50 – HUSC**! Mình là Trợ lý AI hỗ trợ quy chế học vụ và lập kế hoạch học tập 4 năm.

Hệ thống đã đồng bộ hồ sơ hiện tại của bạn: **${stats.passedCredits}/127 TC đã qua**, **${stats.studyingCredits} TC đang học** (${stats.studyingCount} môn) và **${stats.unpassedPrereqs.length}/4 môn tiên quyết** cần hoàn thành. Hãy chọn 1 câu hỏi gợi ý ở trên hoặc đặt câu hỏi bất kỳ nhé!`;

    appendChatMessage({
      role: 'assistant',
      text: welcomeText,
      isDemo: !getApiKey()
    });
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

    const apiKey = getApiKey();

    try {
      if (!apiKey) {
        // Mô phỏng độ trễ nhẹ tự nhiên cho chế độ Demo Offline
        await new Promise((resolve) => setTimeout(resolve, 420));
        thinkingEl.remove();
        const demoReply = generateOfflineDemoReply(text);
        appendChatMessage({ role: 'assistant', text: demoReply, isDemo: true });
        chatHistory.push({ role: 'user', text });
        chatHistory.push({ role: 'model', text: demoReply });
      } else {
        const result = await callGeminiApi(text, updateThinkingLabel);
        thinkingEl.remove();
        const label = result.isFallback
          ? `Gemini · ${result.usedModel} (dự phòng)`
          : `Gemini · ${result.usedModel}`;
        appendChatMessage({
          role: 'assistant',
          text: result.text,
          isDemo: false,
          modelLabel: label
        });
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
     8. SAO LƯU / NHẬP JSON & KHÔI PHỤC MẶC ĐỊNH
     ======================================================================== */

  function exportBackupJson() {
    const payload = {
      app: 'HUSC-CNTT-K50-Study-Planner',
      version: 1,
      exportedAt: new Date().toISOString(),
      data: {
        statuses: appState.statuses,
        electives: appState.electives,
        capstoneMode: appState.capstoneMode,
        activeTrack: appState.activeTrack
      }
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `lo_trinh_CNTT_K50_HUSC_${dateStamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    showToast('Đã xuất tệp sao lưu lộ trình (.json) thành công!', 'success');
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
        });

        if (validCount === 0) {
          throw new Error('Không tìm thấy trạng thái học phần hợp lệ trong tệp JSON.');
        }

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

        appState = nextState;
        saveState();
        renderAllViews();
        showToast(`Đã khôi phục thành công dữ liệu (${validCount} học phần) từ tệp sao lưu!`, 'success');
      } catch (err) {
        showToast(`Nhập sao lưu thất bại: ${err.message}`, 'error');
      }
    };
    reader.readAsText(file, 'utf-8');
  }

  function resetAllStudyData() {
    const confirmed = window.confirm(
      'Bạn có chắc muốn khôi phục toàn bộ 44 học phần về trạng thái mặc định ban đầu (Kỳ 1 Đang học, 39 môn còn lại Chưa học)?\n(Khóa Gemini API của bạn vẫn được giữ nguyên.)'
    );
    if (!confirmed) return;

    appState = createDefaultState();
    saveState();
    activeSemesterTab = 'all';
    searchQuery = '';
    typeFilter = 'all';
    statusFilter = 'all';
    syncFilterInputs();
    renderAllViews();
    initWelcomeMessage();
    showToast('Đã khôi phục kế hoạch học tập về mặc định ban đầu.', 'info');
  }

  /* ========================================================================
     9. ĐIỀU HƯỚNG, GIAO DIỆN DARK/LIGHT MODE, MODAL & TOAST
     ======================================================================== */

  function switchSection(sectionId) {
    currentSection = sectionId;
    document.querySelectorAll('.app-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `section-${sectionId}`);
    });

    document.querySelectorAll('.nav-link, .mobile-nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.section === sectionId);
    });

    if (sectionId === 'dashboard') {
      renderDashboard();
    } else if (sectionId === 'roadmap') {
      renderRoadmap();
    } else if (sectionId === 'ai-assistant') {
      renderAiContextSidebar();
      updateApiStatusUi();
    } else if (sectionId === 'handbook') {
      renderHandbook();
    }

    refreshIcons();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function initTheme() {
    let saved = 'light';
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.THEME);
      if (stored === 'dark' || stored === 'light') {
        saved = stored;
      } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        saved = 'dark';
      }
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
      // ignore storage error
    }
    const toggleBtn = document.getElementById('themeToggleBtn');
    if (toggleBtn) {
      toggleBtn.innerHTML = `<i data-lucide="${theme === 'dark' ? 'sun' : 'moon'}"></i>`;
      toggleBtn.setAttribute('title', theme === 'dark' ? 'Chuyển sang chế độ Sáng' : 'Chuyển sang chế độ Tối');
    }
    refreshIcons();
    // Cập nhật màu trục/nhãn của Chart.js
    if (creditsChartInstance) {
      renderCreditsChart(computeStats());
    }
  }

  function openApiModal() {
    const backdrop = document.getElementById('apiModalBackdrop');
    const keyInput = document.getElementById('geminiApiKeyInput');
    const modelSelect = document.getElementById('geminiModelSelect');

    keyInput.value = getApiKey();
    keyInput.type = 'password';
    modelSelect.value = getSelectedModel();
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
    const iconMap = {
      success: 'check-circle-2',
      info: 'info',
      warning: 'alert-triangle',
      error: 'x-circle'
    };

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <i data-lucide="${iconMap[type] || 'info'}"></i>
      <span>${escapeHtml(message)}</span>
    `;
    container.appendChild(toast);
    refreshIcons();

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3400);
  }

  function renderAllViews() {
    renderDashboard();
    renderRoadmap();
    renderHandbook();
    renderAiContextSidebar();
    updateApiStatusUi();
    refreshIcons();
  }

  /* ========================================================================
     10. KHỞI TẠO SỰ KIỆN & KHỞI CHẠY ỨNG DỤNG
     ======================================================================== */

  function bindEvents() {
    // Điều hướng chính (Desktop + Mobile + Hero buttons + Brand)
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

    // Dark / Light Mode toggle
    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    // Menu Sao lưu / Nhập / Khôi phục
    const dataMenuBtn = document.getElementById('dataMenuBtn');
    const dataDropdown = document.getElementById('dataDropdown');
    const importInput = document.getElementById('importFileInput');

    dataMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = dataDropdown.classList.toggle('open');
      dataMenuBtn.setAttribute('aria-expanded', String(open));
    });

    document.addEventListener('click', (e) => {
      if (!dataDropdown.contains(e.target) && e.target !== dataMenuBtn) {
        dataDropdown.classList.remove('open');
        dataMenuBtn.setAttribute('aria-expanded', 'false');
      }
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
      const file = e.target.files?.[0];
      if (file) importBackupJson(file);
    });

    document.getElementById('resetDataBtn').addEventListener('click', () => {
      dataDropdown.classList.remove('open');
      resetAllStudyData();
    });

    // Tìm kiếm & Bộ lọc Lộ trình
    const searchInput = document.getElementById('courseSearchInput');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    const typeSelect = document.getElementById('typeFilterSelect');
    const statusSelect = document.getElementById('statusFilterSelect');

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

    typeSelect.addEventListener('change', (e) => {
      typeFilter = e.target.value;
      renderRoadmap();
    });

    statusSelect.addEventListener('change', (e) => {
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

    // Đánh dấu cả học kỳ Đã qua
    document.getElementById('markSemesterPassedBtn').addEventListener('click', () => {
      if (activeSemesterTab === 'all') return;
      INITIAL_COURSES.forEach((c) => {
        if (c.hocKy === activeSemesterTab) {
          appState.statuses[c.id] = 'Đã qua';
        }
      });
      saveState();
      renderAllViews();
      showToast(`Đã đánh dấu toàn bộ học phần ${activeSemesterTab} là "Đã qua"!`, 'success');
    });

    // Chuyển đổi phương án tốt nghiệp Kỳ 8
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

    // Modal Cài đặt Gemini API
    document.getElementById('openApiModalBtn').addEventListener('click', openApiModal);
    document.getElementById('aiSettingsShortcutBtn').addEventListener('click', openApiModal);
    document.getElementById('bannerOpenApiBtn').addEventListener('click', openApiModal);
    document.getElementById('closeApiModalBtn').addEventListener('click', closeApiModal);
    document.getElementById('cancelApiModalBtn').addEventListener('click', closeApiModal);

    document.getElementById('apiModalBackdrop').addEventListener('click', (e) => {
      if (e.target.id === 'apiModalBackdrop') closeApiModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeApiModal();
    });

    document.getElementById('toggleKeyVisibilityBtn').addEventListener('click', () => {
      const input = document.getElementById('geminiApiKeyInput');
      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      const btn = document.getElementById('toggleKeyVisibilityBtn');
      btn.innerHTML = `<i data-lucide="${isPassword ? 'eye-off' : 'eye'}"></i>`;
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

      if (keyVal) {
        showToast(`Đã lưu Gemini API Key (mô hình ${modelVal}). Trợ lý AI trực tuyến đã sẵn sàng!`, 'success');
      } else {
        showToast('Đã lưu cài đặt — Trợ lý AI đang hoạt động ở Chế độ Demo Offline.', 'info');
      }
    });

    document.getElementById('deleteApiKeyBtn').addEventListener('click', () => {
      setApiKey('');
      document.getElementById('geminiApiKeyInput').value = '';
      updateApiStatusUi();
      showToast('Đã xóa Gemini API Key khỏi trình duyệt. Chuyển sang Chế độ Demo Offline.', 'warning');
    });

    // Trợ lý AI Chat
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
        const promptText = btn.dataset.prompt;
        if (currentSection !== 'ai-assistant') {
          switchSection('ai-assistant');
        }
        handleSendChatMessage(promptText);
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
    renderAllViews();
    initWelcomeMessage();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
