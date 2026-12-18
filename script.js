/* ==========================================================================
   HUSC IT K50 — Hệ thống Lộ trình 4 năm, GPA/CPA, TKB, Thông báo & Trợ lý AI
   Pure Vanilla JavaScript (ES6+) — No frameworks / build tools
   ========================================================================== */

(() => {
  'use strict';

  /* ========================================================================
     1. DỮ LIỆU CỐT LÕI (TRÍCH XUẤT ĐẦY ĐỦ TỪ 3 SHEET EXCEL CNTT K50 HUSC)
     ======================================================================== */

  const DEFAULT_GRADUATION_TARGET = 127;
  const CORE_PREREQUISITES = ['TIN2015', 'TIN3084', 'TIN3183', 'TIN3044'];

  const STORAGE_KEYS = {
    STATE: 'husc_cntt_k50_state_v1',
    PROFILES: 'husc_cntt_profiles_v1',
    API_KEY: 'husc_cntt_k50_gemini_api_key',
    MODEL: 'husc_cntt_k50_gemini_model',
    THEME: 'husc_cntt_k50_theme',
    PRIVACY: 'husc_cntt_k50_privacy_blur',
    USER_PROFILE: 'husc_cntt_k50_user_profile'
  };

  const VALID_USER_TERMS = [
    'Kỳ 1 - Năm 1',
    'Kỳ 2 - Năm 1',
    'Kỳ Hè - Năm 1',
    'Kỳ 3 - Năm 2',
    'Kỳ 4 - Năm 2',
    'Kỳ Hè - Năm 2',
    'Kỳ 5 - Năm 3',
    'Kỳ 6 - Năm 3',
    'Kỳ Hè - Năm 3',
    'Kỳ 7 - Năm 4',
    'Kỳ 8 - Năm 4'
  ];

  const VALID_MODELS = ['gemini-3.5-flash-lite'];
  const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

  // Danh sách 8 học kỳ chính + 3 Học kỳ Hè
  const SEMESTER_OVERVIEW = [
    {
      hocKy: 'Kỳ 1',
      namHoc: 'Năm 1',
      order: 1,
      isSummer: false,
      mucTieu: 'Nền tảng lập trình cơ bản, toán đại số, mạng & giao diện Web (Đã ĐK)'
    },
    {
      hocKy: 'Kỳ 2',
      namHoc: 'Năm 1',
      order: 2,
      isSummer: false,
      mucTieu: 'Hoàn thiện toán nền tảng (Giải tích, Toán rời rạc) làm tiền đề năm 2'
    },
    {
      hocKy: 'Hè Năm 1',
      namHoc: 'Năm 1',
      order: 2.5,
      isSummer: true,
      mucTieu: 'Học vượt 1–2 môn Lý luận chính trị (LLCT...) hoặc Toán (TOA...) để giảm tải năm 2'
    },
    {
      hocKy: 'Kỳ 3',
      namHoc: 'Năm 2',
      order: 3,
      isSummer: false,
      mucTieu: 'Kỳ bản lề: Nắm vững Thuật toán, OOP & CSDL để mở môn chuyên ngành'
    },
    {
      hocKy: 'Kỳ 4',
      namHoc: 'Năm 2',
      order: 4,
      isSummer: false,
      mucTieu: 'Hoàn thành hầu hết Lý luận chính trị; tập nghiên cứu qua Niên luận'
    },
    {
      hocKy: 'Hè Năm 2',
      namHoc: 'Năm 2',
      order: 4.5,
      isSummer: true,
      mucTieu: 'Đẩy sớm Lý luận chính trị / đại cương để giảm tải năm 3–4 còn 12–14 TC/kỳ'
    },
    {
      hocKy: 'Kỳ 5',
      namHoc: 'Năm 3',
      order: 5,
      isSummer: false,
      mucTieu: 'Chốt môn đại cương cuối cùng; bước vào chuyên sâu AI, Data, Security'
    },
    {
      hocKy: 'Kỳ 6',
      namHoc: 'Năm 3',
      order: 6,
      isSummer: false,
      mucTieu: 'Tập trung làm đồ án nhóm thực tế & quy trình sản xuất phần mềm'
    },
    {
      hocKy: 'Hè Năm 3',
      namHoc: 'Năm 3',
      order: 6.5,
      isSummer: true,
      mucTieu: 'Học vượt hoặc học cải thiện điểm CPA để chuẩn bị tốt nghiệp sớm 3.5 năm'
    },
    {
      hocKy: 'Kỳ 7',
      namHoc: 'Năm 4',
      order: 7,
      isSummer: false,
      mucTieu: 'Hoàn tất các đồ án chuyên ngành cuối; chuẩn bị CV đi thực tập'
    },
    {
      hocKy: 'Kỳ 8',
      namHoc: 'Năm 4',
      order: 8,
      isSummer: false,
      mucTieu: 'Thực tập tại doanh nghiệp & làm Khóa luận / Chuyên đề tốt nghiệp'
    }
  ];

  const SEMESTER_MAP = new Map(SEMESTER_OVERVIEW.map((s) => [s.hocKy, s]));

  // Sheet 2: Danh sách đầy đủ 44 học phần chi tiết (Kỳ 1 -> Kỳ 8)
  const INITIAL_COURSES = [
    // ===== KỲ 1 (Năm 1) — 5 môn, 17 TC — Mặc định: Đang học =====
    { id: 1, namHoc: 'Năm 1', hocKy: 'Kỳ 1', maHP: 'TIN2015', tenHP: 'Ngôn ngữ lập trình', loaiHP: 'Bắt buộc', soTC: 5, trangThai: 'Đang học', diemHe10: null, ghiChu: 'Môn nền tảng quan trọng (5 TC)' },
    { id: 2, namHoc: 'Năm 1', hocKy: 'Kỳ 1', maHP: 'PDT1053', tenHP: 'Nhập môn công nghệ số, trí tuệ nhân tạo và ứng dụng', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Đang học', diemHe10: null, ghiChu: 'Đại cương công nghệ' },
    { id: 3, namHoc: 'Năm 1', hocKy: 'Kỳ 1', maHP: 'TIN3123', tenHP: 'Mạng máy tính', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Đang học', diemHe10: null, ghiChu: 'Cơ sở mạng' },
    { id: 4, namHoc: 'Năm 1', hocKy: 'Kỳ 1', maHP: 'TIN3173', tenHP: 'Lập trình Front - End', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Đang học', diemHe10: null, ghiChu: 'Cơ sở lập trình giao diện Web' },
    { id: 5, namHoc: 'Năm 1', hocKy: 'Kỳ 1', maHP: 'TOA1023', tenHP: 'Đại số tuyến tính', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Đang học', diemHe10: null, ghiChu: 'Toán nền tảng cho AI & Đồ họa' },

    // ===== KỲ 2 (Năm 1) — 7 môn, 18 TC =====
    { id: 6, namHoc: 'Năm 1', hocKy: 'Kỳ 2', maHP: 'TIN2022', tenHP: 'Kỹ thuật lập trình', loaiHP: 'Bắt buộc', soTC: 2, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Nâng cao tư duy lập trình sau TIN2015' },
    { id: 7, namHoc: 'Năm 1', hocKy: 'Kỳ 2', maHP: 'TIN2053', tenHP: 'Nền tảng hệ thống máy tính', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Kiến thức phần cứng & hệ thống' },
    { id: 8, namHoc: 'Năm 1', hocKy: 'Kỳ 2', maHP: 'TOA1053', tenHP: 'Giải tích', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Toán nền tảng' },
    { id: 9, namHoc: 'Năm 1', hocKy: 'Kỳ 2', maHP: 'TIN3023', tenHP: 'Toán học rời rạc', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Tiền đề cho Cấu trúc dữ liệu & Thuật toán' },
    { id: 10, namHoc: 'Năm 1', hocKy: 'Kỳ 2', maHP: 'LLCTTH3', tenHP: 'Triết học Mác - Lênin', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Lý luận chính trị (có thể học hè nếu cần)' },
    { id: 11, namHoc: 'Năm 1', hocKy: 'Kỳ 2', maHP: 'PDT1063', tenHP: 'Kỹ năng mềm, khởi nghiệp đổi mới sáng tạo', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Đại cương kỹ năng' },
    { id: 12, namHoc: 'Năm 1', hocKy: 'Kỳ 2', maHP: 'CTR1041', tenHP: 'Quyền con người', loaiHP: 'Bắt buộc', soTC: 1, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Môn 1 tín chỉ nhẹ nhàng' },

    // ===== KỲ 3 (Năm 2) — 7 môn, 19 TC =====
    { id: 13, namHoc: 'Năm 2', hocKy: 'Kỳ 3', maHP: 'TIN3084', tenHP: 'Cấu trúc dữ liệu và thuật toán', loaiHP: 'Bắt buộc', soTC: 4, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Môn cốt lõi, ưu tiên học chắc (4 TC)' },
    { id: 14, namHoc: 'Năm 2', hocKy: 'Kỳ 3', maHP: 'TIN3073', tenHP: 'Lập trình hướng đối tượng', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Nền tảng phát triển phần mềm' },
    { id: 15, namHoc: 'Năm 2', hocKy: 'Kỳ 3', maHP: 'TIN3183', tenHP: 'Cơ sở dữ liệu', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Tiền đề cho Hệ quản trị CSDL' },
    { id: 16, namHoc: 'Năm 2', hocKy: 'Kỳ 3', maHP: 'TOA2023', tenHP: 'Xác suất thống kê', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Tiền đề cho Khai phá dữ liệu & AI' },
    { id: 17, namHoc: 'Năm 2', hocKy: 'Kỳ 3', maHP: 'LLCTKT2', tenHP: 'Kinh tế chính trị Mác - Lênin', loaiHP: 'Bắt buộc', soTC: 2, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Lý luận chính trị' },
    { id: 18, namHoc: 'Năm 2', hocKy: 'Kỳ 3', maHP: 'LUA1012', tenHP: 'Pháp luật Việt Nam đại cương', loaiHP: 'Bắt buộc', soTC: 2, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Đại cương' },
    { id: 19, namHoc: 'Năm 2', hocKy: 'Kỳ 3', maHP: 'MTR1022', tenHP: 'Giáo dục môi trường đại cương', loaiHP: 'Bắt buộc', soTC: 2, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Đại cương' },

    // ===== KỲ 4 (Năm 2) — 7 môn, 19 TC =====
    { id: 20, namHoc: 'Năm 2', hocKy: 'Kỳ 4', maHP: 'TIN3044', tenHP: 'Hệ quản trị cơ sở dữ liệu', loaiHP: 'Bắt buộc', soTC: 4, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Học tiếp nối sau TIN3183 (4 TC)' },
    { id: 21, namHoc: 'Năm 2', hocKy: 'Kỳ 4', maHP: 'TIN3093', tenHP: 'Phân tích và thiết kế các hệ thống thông tin', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Chuẩn bị cho các đồ án phần mềm' },
    { id: 22, namHoc: 'Năm 2', hocKy: 'Kỳ 4', maHP: 'TIN4223', tenHP: 'Hệ điều hành LINUX', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Cần thiết cho Mạng, Cloud, ATTT' },
    { id: 23, namHoc: 'Năm 2', hocKy: 'Kỳ 4', maHP: 'TIN3142', tenHP: 'Thực tập viết niên luận', loaiHP: 'Bắt buộc', soTC: 2, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Làm quen nghiên cứu & viết báo cáo' },
    { id: 24, namHoc: 'Năm 2', hocKy: 'Kỳ 4', maHP: 'LLCTXH2', tenHP: 'Chủ nghĩa xã hội khoa học', loaiHP: 'Bắt buộc', soTC: 2, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Lý luận chính trị' },
    { id: 25, namHoc: 'Năm 2', hocKy: 'Kỳ 4', maHP: 'LLCTLS2', tenHP: 'Lịch sử Đảng Cộng sản Việt Nam', loaiHP: 'Bắt buộc', soTC: 2, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Lý luận chính trị' },
    { id: 26, namHoc: 'Năm 2', hocKy: 'Kỳ 4', maHP: 'Tự chọn 1', tenHP: 'Môn tự chọn cơ sở (VD: TIN4613 Lập trình Web / TIN4063 Mã nguồn mở)', loaiHP: 'Tự chọn', soTC: 3, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Chọn theo định hướng ở mục Quy chế', isElectiveSlot: true },

    // ===== KỲ 5 (Năm 3) — 6 môn, 18 TC =====
    { id: 27, namHoc: 'Năm 3', hocKy: 'Kỳ 5', maHP: 'TIN4663', tenHP: 'Trí tuệ nhân tạo', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Môn chuyên ngành AI' },
    { id: 28, namHoc: 'Năm 3', hocKy: 'Kỳ 5', maHP: 'TIN4103', tenHP: 'Khai phá dữ liệu', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Môn chuyên ngành Dữ liệu' },
    { id: 29, namHoc: 'Năm 3', hocKy: 'Kỳ 5', maHP: 'TIN6014', tenHP: 'Nhập môn an ninh mạng', loaiHP: 'Bắt buộc', soTC: 4, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Cơ sở An toàn thông tin (4 TC)' },
    { id: 30, namHoc: 'Năm 3', hocKy: 'Kỳ 5', maHP: 'TIN4023', tenHP: 'Phân tích kiến trúc và thiết kế mạng', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Chuyên sâu mạng máy tính' },
    { id: 31, namHoc: 'Năm 3', hocKy: 'Kỳ 5', maHP: 'LLCTTT2', tenHP: 'Tư tưởng Hồ Chí Minh', loaiHP: 'Bắt buộc', soTC: 2, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Hoàn tất khối Lý luận chính trị' },
    { id: 32, namHoc: 'Năm 3', hocKy: 'Kỳ 5', maHP: 'Tự chọn 2', tenHP: 'Môn tự chọn hướng (VD: TIN4623 Học máy / TIN4253 Mẫu thiết kế)', loaiHP: 'Tự chọn', soTC: 3, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Chọn theo định hướng ở mục Quy chế', isElectiveSlot: true },

    // ===== KỲ 6 (Năm 3) — 5 môn, 17 TC =====
    { id: 33, namHoc: 'Năm 3', hocKy: 'Kỳ 6', maHP: 'TIN4133', tenHP: 'Quản trị dự án phần mềm', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Quy trình & quản lý dự án CNTT' },
    { id: 34, namHoc: 'Năm 3', hocKy: 'Kỳ 6', maHP: 'TIN4183', tenHP: 'Kiểm định phần mềm', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Kiểm thử & đảm bảo chất lượng' },
    { id: 35, namHoc: 'Năm 3', hocKy: 'Kỳ 6', maHP: 'TIN4124', tenHP: 'Đồ án công nghệ phần mềm', loaiHP: 'Bắt buộc', soTC: 4, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Đồ án nhóm thực tế (4 TC)' },
    { id: 36, namHoc: 'Năm 3', hocKy: 'Kỳ 6', maHP: 'TIN4114', tenHP: 'Thiết kế và triển khai ứng dụng IoT', loaiHP: 'Bắt buộc', soTC: 4, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Đồ án/ứng dụng IoT (4 TC)' },
    { id: 37, namHoc: 'Năm 3', hocKy: 'Kỳ 6', maHP: 'TIN4643', tenHP: 'Thị giác máy tính (hoặc TIN4993 - Học sâu hiện đại)', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Chuyên sâu AI (tùy hướng chuyên ngành)' },

    // ===== KỲ 7 (Năm 4) — 5 môn, 17 TC =====
    { id: 38, namHoc: 'Năm 4', hocKy: 'Kỳ 7', maHP: 'TIN4134', tenHP: 'Đồ án trí tuệ nhân tạo', loaiHP: 'Bắt buộc', soTC: 4, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Đồ án chuyên ngành AI (4 TC)' },
    { id: 39, namHoc: 'Năm 4', hocKy: 'Kỳ 7', maHP: 'TIN4144', tenHP: 'An ninh mạng nâng cao', loaiHP: 'Bắt buộc', soTC: 4, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Chuyên sâu bảo mật (4 TC)' },
    { id: 40, namHoc: 'Năm 4', hocKy: 'Kỳ 7', maHP: 'TIN4563', tenHP: 'Dự án mạng máy tính và truyền thông dữ liệu', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Dự án thực tế mạng' },
    { id: 41, namHoc: 'Năm 4', hocKy: 'Kỳ 7', maHP: 'TIN4823', tenHP: 'Đồ án an toàn thông tin', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Đồ án chuyên ngành ATTT' },
    { id: 42, namHoc: 'Năm 4', hocKy: 'Kỳ 7', maHP: 'TIN4763', tenHP: 'Phân tích mã độc (hoặc TIN4773 - Kiểm thử xâm nhập)', loaiHP: 'Bắt buộc', soTC: 3, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Chuyên sâu ATTT (tùy hướng chuyên ngành)' },

    // ===== KỲ 8 (Năm 4) — 2 môn, 14 TC =====
    { id: 43, namHoc: 'Năm 4', hocKy: 'Kỳ 8', maHP: 'TIN4014', tenHP: 'Thực tập tốt nghiệp', loaiHP: 'Bắt buộc', soTC: 4, trangThai: 'Chưa học', diemHe10: null, ghiChu: 'Thực tập tại doanh nghiệp (4 TC)' },
    { id: 44, namHoc: 'Năm 4', hocKy: 'Kỳ 8', maHP: 'TIN4019', tenHP: 'Khóa luận tốt nghiệp (hoặc 3 Chuyên đề TN: TIN4054 + TIN4713 + TIN4723)', loaiHP: 'Tự chọn', soTC: 10, trangThai: 'Chưa học', diemHe10: null, ghiChu: '10 TC tốt nghiệp để ra trường đúng hạn', isCapstoneSlot: true }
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

  // Chuỗi phụ thuộc môn tiên quyết cốt lõi CNTT HUSC (cho Sơ đồ Prerequisite Map)
  const PREREQ_DEPENDENCIES = {
    TIN2022: ['TIN2015'],
    TIN3084: ['TIN2015', 'TIN2022', 'TIN3023'],
    TIN3073: ['TIN2015', 'TIN2022'],
    TIN3044: ['TIN3183'],
    TIN3093: ['TIN3183', 'TIN3044'],
    TIN4103: ['TIN3044', 'TOA2023'],
    TIN4663: ['TIN3084', 'TOA1023', 'TOA2023'],
    TIN4643: ['TIN4663'],
    TIN4124: ['TIN3084', 'TIN3073', 'TIN3093'],
    TIN4134: ['TIN4663', 'TIN4643'],
    TIN6014: ['TIN3123', 'TIN4223'],
    TIN4144: ['TIN6014'],
    TIN4823: ['TIN6014'],
    TIN4019: ['TIN4124', 'TIN4134']
  };

  const PREREQ_CHAINS = [
    {
      title: '1. Chuỗi Lập trình & Công nghệ Phần mềm (Xương sống toàn khóa)',
      icon: 'code-2',
      stages: [
        ['TIN2015'],
        ['TIN2022'],
        ['TIN3084', 'TIN3073'],
        ['TIN4124'],
        ['TIN4019']
      ]
    },
    {
      title: '2. Chuỗi Cơ sở dữ liệu & Hệ thống thông tin',
      icon: 'database',
      stages: [
        ['TIN3183'],
        ['TIN3044'],
        ['TIN3093'],
        ['TIN4103']
      ]
    },
    {
      title: '3. Chuỗi Toán nền tảng & Trí tuệ nhân tạo (AI)',
      icon: 'brain-circuit',
      stages: [
        ['TOA1023', 'TIN3023', 'TOA2023'],
        ['TIN4663'],
        ['TIN4643'],
        ['TIN4134']
      ]
    },
    {
      title: '4. Chuỗi Mạng máy tính & An toàn thông tin',
      icon: 'shield-check',
      stages: [
        ['TIN3123', 'TIN4223'],
        ['TIN6014'],
        ['TIN4144', 'TIN4823']
      ]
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

  // Cấu hình khung tiết & buổi TKB
  const DAY_LABELS = { 2: 'Thứ 2', 3: 'Thứ 3', 4: 'Thứ 4', 5: 'Thứ 5', 6: 'Thứ 6', 7: 'Thứ 7', 8: 'Chủ nhật' };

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
    { id: 'sample-1', maHP: 'TIN2015', tenHP: 'Ngôn ngữ lập trình (Lý thuyết)', day: 2, startPeriod: 1, endPeriod: 3, room: 'E302', lecturer: 'TS. Nguyễn Hoàng Hà', color: 'blue', weekMode: 'all', weekStart: 1, weekEnd: 15 },
    { id: 'sample-2', maHP: 'TOA1023', tenHP: 'Đại số tuyến tính', day: 2, startPeriod: 6, endPeriod: 8, room: 'B204', lecturer: 'ThS. Trần Minh Khoa', color: 'amber', weekMode: 'all', weekStart: 1, weekEnd: 15 },
    { id: 'sample-3', maHP: 'TIN3173', tenHP: 'Lập trình Front - End', day: 3, startPeriod: 1, endPeriod: 3, room: 'Lab 2 - Nhà G', lecturer: 'ThS. Lê Quốc Bảo', color: 'emerald', weekMode: 'range', weekStart: 1, weekEnd: 10 },
    { id: 'sample-4', maHP: 'PDT1053', tenHP: 'Nhập môn công nghệ số, AI & ứng dụng', day: 4, startPeriod: 2, endPeriod: 4, room: 'C301', lecturer: 'TS. Phạm Thị Thu Hà', color: 'violet', weekMode: 'even', weekStart: 1, weekEnd: 15 },
    { id: 'sample-5', maHP: 'TIN2015', tenHP: 'Ngôn ngữ lập trình (Thực hành Lab)', day: 5, startPeriod: 6, endPeriod: 8, room: 'Lab 1 - Nhà G', lecturer: 'TS. Nguyễn Hoàng Hà', color: 'blue', weekMode: 'range', weekStart: 3, weekEnd: 12 },
    { id: 'sample-6', maHP: 'TIN3123', tenHP: 'Mạng máy tính', day: 6, startPeriod: 1, endPeriod: 3, room: 'E401', lecturer: 'ThS. Võ Đình Trung', color: 'cyan', weekMode: 'odd', weekStart: 1, weekEnd: 15 }
  ];

  const SAMPLE_KY1_SCORES = { 1: 8.6, 2: 8.2, 3: 7.4, 4: 8.8, 5: 6.8 };

  /* ========================================================================
     2. QUY ĐỔI THANG ĐIỂM 8 BẬC, ĐIỂM RÈN LUYỆN & XẾP LOẠI
     ======================================================================== */

  function convertScore10(rawScore) {
    if (rawScore === null || rawScore === undefined || String(rawScore).trim() === '') return null;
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
    if (cpa4 === null || cpa4 === undefined || !Number.isFinite(cpa4)) return { label: 'Chưa có điểm', cls: 'rank-none' };
    if (cpa4 >= 3.6) return { label: 'Xuất sắc', cls: 'rank-xs' };
    if (cpa4 >= 3.2) return { label: 'Giỏi', cls: 'rank-gioi' };
    if (cpa4 >= 2.5) return { label: 'Khá', cls: 'rank-kha' };
    if (cpa4 >= 2.0) return { label: 'Trung bình', cls: 'rank-tb' };
    return { label: 'Yếu (Cảnh báo)', cls: 'rank-yeu' };
  }

  function getDrlRank(score) {
    if (score === null || score === undefined || score === '' || !Number.isFinite(Number(score))) {
      return { label: 'Chưa nhập', cls: 'rank-none', passed: false };
    }
    const n = Number(score);
    if (n >= 90) return { label: 'Xuất sắc', cls: 'rank-xs', passed: true };
    if (n >= 80) return { label: 'Tốt', cls: 'rank-gioi', passed: true };
    if (n >= 65) return { label: 'Khá', cls: 'rank-kha', passed: true };
    if (n >= 50) return { label: 'Trung bình', cls: 'rank-tb', passed: true };
    return { label: 'Yếu', cls: 'rank-yeu', passed: false };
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
     3. QUẢN LÝ HỒ SƠ ĐA KHÓA & LƯU TRỮ LOCALSTORAGE
     ======================================================================== */

  function cloneInitialCourses() {
    return INITIAL_COURSES.map((c) => ({ ...c }));
  }

  function createDefaultState(emptyCourses = false) {
    const courses = emptyCourses ? [] : cloneInitialCourses();
    const statuses = {};
    const scores = {};
    const scoreHistory = {};
    courses.forEach((c) => {
      statuses[c.id] = c.trangThai;
      scores[c.id] = null;
      scoreHistory[c.id] = [];
    });
    return {
      courses,
      statuses,
      scores,
      scoreHistory, // { [courseId]: number[] }
      electives: { 26: '', 32: '' },
      capstoneMode: 'thesis',
      activeTrack: '',
      timetable: [],
      reminders: [],
      gradChecklist: {
        gdtc: false,
        gdqp: false,
        english: false,
        englishNote: '',
        drlPassed: false,
        drlScore: null,
        minMandatoryCredits: null,
        minElectiveCredits: null
      },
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

  function sanitizeCoursesList(rawList) {
    if (!Array.isArray(rawList)) return cloneInitialCourses();
    return rawList
      .filter((c) => c && typeof c === 'object' && c.maHP && c.tenHP)
      .map((c, idx) => {
        const ky = SEMESTER_MAP.has(c.hocKy) ? c.hocKy : 'Kỳ 1';
        const semMeta = SEMESTER_MAP.get(ky);
        return {
          id: Number(c.id) || idx + 1,
          namHoc: semMeta ? semMeta.namHoc : String(c.namHoc || 'Năm 1'),
          hocKy: ky,
          maHP: String(c.maHP).trim().slice(0, 32),
          tenHP: String(c.tenHP).trim().slice(0, 160),
          loaiHP: c.loaiHP === 'Tự chọn' ? 'Tự chọn' : 'Bắt buộc',
          soTC: Math.max(1, Math.min(15, Math.round(Number(c.soTC) || 3))),
          trangThai: ['Chưa học', 'Đang học', 'Đã qua'].includes(c.trangThai) ? c.trangThai : 'Chưa học',
          ghiChu: String(c.ghiChu || '').trim().slice(0, 180),
          isElectiveSlot: Boolean(c.isElectiveSlot || Number(c.id) === 26 || Number(c.id) === 32),
          isCapstoneSlot: Boolean(c.isCapstoneSlot || Number(c.id) === 44)
        };
      });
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
        const wm = ['all', 'range', 'even', 'odd'].includes(item.weekMode) ? item.weekMode : 'all';
        const ws = Math.max(1, Math.min(15, Math.round(Number(item.weekStart) || 1)));
        const we = Math.max(ws, Math.min(15, Math.round(Number(item.weekEnd) || 15)));
        return {
          id: String(item.id || `tt-${Date.now()}-${idx}`),
          maHP: String(item.maHP || '').trim().slice(0, 24),
          tenHP: String(item.tenHP || 'Học phần').trim().slice(0, 120),
          day: validDay,
          startPeriod: validStart,
          endPeriod: validEnd,
          room: String(item.room || '').trim().slice(0, 50),
          lecturer: String(item.lecturer || '').trim().slice(0, 80),
          color: VALID_COLORS.includes(item.color) ? item.color : 'blue',
          weekMode: wm,
          weekStart: ws,
          weekEnd: we
        };
      });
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
        type: ['assignment', 'midterm', 'final', 'other'].includes(r.type) ? r.type : 'other',
        courseCode: String(r.courseCode || '').trim().slice(0, 24),
        courseName: String(r.courseName || '').trim().slice(0, 120),
        done: Boolean(r.done),
        createdAt: r.createdAt || new Date().toISOString()
      }));
  }

  function sanitizeNotifications(rawObj) {
    const base = { readIds: [], dismissedIds: [], unlockedMilestones: [], pushedBrowserIds: [], browserNotifEnabled: false };
    if (!rawObj || typeof rawObj !== 'object') return base;
    return {
      readIds: Array.isArray(rawObj.readIds) ? rawObj.readIds.map(String).slice(-120) : [],
      dismissedIds: Array.isArray(rawObj.dismissedIds) ? rawObj.dismissedIds.map(String).slice(-120) : [],
      unlockedMilestones: Array.isArray(rawObj.unlockedMilestones) ? rawObj.unlockedMilestones.map(String) : [],
      pushedBrowserIds: Array.isArray(rawObj.pushedBrowserIds) ? rawObj.pushedBrowserIds.map(String).slice(-120) : [],
      browserNotifEnabled: Boolean(rawObj.browserNotifEnabled)
    };
  }

  function sanitizeGradChecklist(rawObj) {
    const base = {
      gdtc: false,
      gdqp: false,
      english: false,
      englishNote: '',
      drlPassed: false,
      drlScore: null,
      minMandatoryCredits: null,
      minElectiveCredits: null
    };
    if (!rawObj || typeof rawObj !== 'object') return base;
    const drl = rawObj.drlScore !== null && rawObj.drlScore !== undefined && String(rawObj.drlScore).trim() !== '' ? Number(rawObj.drlScore) : null;
    const minMand = rawObj.minMandatoryCredits !== null && rawObj.minMandatoryCredits !== undefined && String(rawObj.minMandatoryCredits).trim() !== '' ? Number(rawObj.minMandatoryCredits) : null;
    const minElec = rawObj.minElectiveCredits !== null && rawObj.minElectiveCredits !== undefined && String(rawObj.minElectiveCredits).trim() !== '' ? Number(rawObj.minElectiveCredits) : null;
    return {
      gdtc: Boolean(rawObj.gdtc),
      gdqp: Boolean(rawObj.gdqp),
      english: Boolean(rawObj.english),
      englishNote: String(rawObj.englishNote || '').slice(0, 60),
      drlPassed: Boolean(rawObj.drlPassed),
      drlScore: Number.isFinite(drl) ? Math.max(0, Math.min(100, Math.round(drl))) : null,
      minMandatoryCredits: Number.isFinite(minMand) ? Math.max(0, Math.min(200, Math.round(minMand))) : null,
      minElectiveCredits: Number.isFinite(minElec) ? Math.max(0, Math.min(100, Math.round(minElec))) : null
    };
  }

  function mergeRawState(parsed) {
    const merged = createDefaultState();
    if (!parsed || typeof parsed !== 'object') return merged;

    if (Array.isArray(parsed.courses)) {
      merged.courses = sanitizeCoursesList(parsed.courses);
    }

    merged.statuses = {};
    merged.scores = {};
    merged.scoreHistory = {};

    merged.courses.forEach((c) => {
      const st = parsed.statuses?.[c.id];
      merged.statuses[c.id] = ['Chưa học', 'Đang học', 'Đã qua'].includes(st) ? st : c.trangThai || 'Chưa học';

      let hist = [];
      if (parsed.scoreHistory && Array.isArray(parsed.scoreHistory[c.id])) {
        hist = parsed.scoreHistory[c.id]
          .map((v) => convertScore10(v))
          .filter(Boolean)
          .map((x) => x.score10);
      }
      if (hist.length === 0 && parsed.scores && parsed.scores[c.id] !== null && parsed.scores[c.id] !== undefined) {
        const single = convertScore10(parsed.scores[c.id]);
        if (single) hist = [single.score10];
      }
      merged.scoreHistory[c.id] = hist;
      merged.scores[c.id] = hist.length > 0 ? Math.max(...hist) : null;
    });

    if (parsed.electives && typeof parsed.electives === 'object') {
      if (typeof parsed.electives[26] === 'string' && (parsed.electives[26] === '' || ELECTIVE_CATALOG.has(parsed.electives[26]))) {
        merged.electives[26] = parsed.electives[26];
      }
      if (typeof parsed.electives[32] === 'string' && (parsed.electives[32] === '' || ELECTIVE_CATALOG.has(parsed.electives[32]))) {
        merged.electives[32] = parsed.electives[32];
      }
    }
    if (parsed.capstoneMode === 'thesis' || parsed.capstoneMode === 'topics') merged.capstoneMode = parsed.capstoneMode;
    if (['', 'web', 'ai', 'sec'].includes(parsed.activeTrack)) merged.activeTrack = parsed.activeTrack;
    merged.timetable = sanitizeTimetable(parsed.timetable);
    merged.reminders = sanitizeReminders(parsed.reminders);
    merged.gradChecklist = sanitizeGradChecklist(parsed.gradChecklist);
    merged.notifications = sanitizeNotifications(parsed.notifications);
    merged.updatedAt = parsed.updatedAt || new Date().toISOString();
    return merged;
  }

  function createDefaultProfilesStore() {
    let migratedK50State = createDefaultState();
    try {
      const legacyRaw = localStorage.getItem(STORAGE_KEYS.STATE);
      if (legacyRaw) {
        migratedK50State = mergeRawState(JSON.parse(legacyRaw));
      }
    } catch {
      migratedK50State = createDefaultState();
    }

    return {
      activeProfileId: 'k50',
      profiles: {
        k50: { id: 'k50', name: 'CNTT K50 (2026–2030)', targetCredits: 127, builtin: true, state: migratedK50State },
        k49: { id: 'k49', name: 'CNTT K49 (2025–2029)', targetCredits: 127, builtin: true, state: createDefaultState() },
        k48: { id: 'k48', name: 'CNTT K48 (2024–2028)', targetCredits: 127, builtin: true, state: createDefaultState() },
        k51: { id: 'k51', name: 'CNTT K51 (2027–2031)', targetCredits: 127, builtin: true, state: createDefaultState() }
      }
    };
  }

  function loadProfilesStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PROFILES);
      if (!raw) return createDefaultProfilesStore();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.profiles || typeof parsed.profiles !== 'object') {
        return createDefaultProfilesStore();
      }
      const store = { activeProfileId: parsed.activeProfileId || 'k50', profiles: {} };
      Object.entries(parsed.profiles).forEach(([id, prof]) => {
        if (!prof || typeof prof !== 'object') return;
        store.profiles[id] = {
          id,
          name: String(prof.name || id).slice(0, 70),
          targetCredits: Math.max(60, Math.min(200, Math.round(Number(prof.targetCredits) || DEFAULT_GRADUATION_TARGET))),
          builtin: Boolean(prof.builtin),
          state: mergeRawState(prof.state)
        };
      });
      if (!store.profiles[store.activeProfileId]) {
        const firstKey = Object.keys(store.profiles)[0];
        if (!firstKey) return createDefaultProfilesStore();
        store.activeProfileId = firstKey;
      }
      return store;
    } catch {
      return createDefaultProfilesStore();
    }
  }

  let profilesStore = loadProfilesStore();
  let appState = profilesStore.profiles[profilesStore.activeProfileId].state;

  function getActiveProfile() {
    return profilesStore.profiles[profilesStore.activeProfileId];
  }

  function getGradTarget() {
    return getActiveProfile()?.targetCredits || DEFAULT_GRADUATION_TARGET;
  }

  function saveState() {
    if (sharePreviewBackup !== null) return; // Đang xem thử link chia sẻ: tuyệt đối không ghi đè localStorage
    appState.updatedAt = new Date().toISOString();
    profilesStore.profiles[profilesStore.activeProfileId].state = appState;
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(profilesStore));
      if (profilesStore.activeProfileId === 'k50') {
        localStorage.setItem(STORAGE_KEYS.STATE, JSON.stringify(appState));
      }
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
    if (cleaned) localStorage.setItem(STORAGE_KEYS.API_KEY, cleaned);
    else localStorage.removeItem(STORAGE_KEYS.API_KEY);
  }

  function sanitizeStoredModel() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MODEL);
      if (saved !== null && !VALID_MODELS.includes(saved)) {
        localStorage.setItem(STORAGE_KEYS.MODEL, DEFAULT_MODEL);
      }
    } catch { /* ignore */ }
  }

  function getSelectedModel() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MODEL);
      if (VALID_MODELS.includes(saved)) return saved;
      if (saved !== null) localStorage.setItem(STORAGE_KEYS.MODEL, DEFAULT_MODEL);
      return DEFAULT_MODEL;
    } catch {
      return DEFAULT_MODEL;
    }
  }

  function setSelectedModel(model) {
    const safeModel = VALID_MODELS.includes(model) ? model : DEFAULT_MODEL;
    try {
      localStorage.setItem(STORAGE_KEYS.MODEL, safeModel);
    } catch { /* ignore */ }
  }

  function sanitizeUserProfile(raw) {
    const base = { fullName: '', dob: '', currentTerm: 'Kỳ 1 - Năm 1' };
    if (!raw || typeof raw !== 'object') return base;
    const dobStr = typeof raw.dob === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.dob.trim()) ? raw.dob.trim() : '';
    const termStr = VALID_USER_TERMS.includes(raw.currentTerm) ? raw.currentTerm : 'Kỳ 1 - Năm 1';
    return {
      fullName: String(raw.fullName || '').trim().slice(0, 80),
      dob: dobStr,
      currentTerm: termStr
    };
  }

  function loadUserProfile() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
      return raw ? sanitizeUserProfile(JSON.parse(raw)) : sanitizeUserProfile(null);
    } catch {
      return sanitizeUserProfile(null);
    }
  }

  function saveUserProfile(nextProfile) {
    userProfile = sanitizeUserProfile(nextProfile);
    try {
      localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(userProfile));
    } catch { /* ignore */ }
    updateUserProfileButtonUi();
  }

  let userProfile = loadUserProfile();

  function updateUserProfileButtonUi() {
    const btn = document.getElementById('userProfileBtn');
    if (!btn) return;
    const hasName = Boolean(userProfile.fullName);
    btn.classList.toggle('has-profile', hasName);
    btn.setAttribute(
      'title',
      hasName
        ? `Thông tin cá nhân: ${userProfile.fullName} (${userProfile.currentTerm})`
        : `Thông tin cá nhân (${userProfile.currentTerm})`
    );
  }

  function syncUserProfileFormFields() {
    const nameEl = document.getElementById('userFullNameInput');
    const dobEl = document.getElementById('userDobInput');
    const termEl = document.getElementById('userCurrentTermSelect');
    if (nameEl) nameEl.value = userProfile.fullName || '';
    if (dobEl) dobEl.value = userProfile.dob || '';
    if (termEl) termEl.value = userProfile.currentTerm || 'Kỳ 1 - Năm 1';
  }

  function openUserProfileModal() {
    closeNotifDropdown();
    syncUserProfileFormFields();
    const backdrop = document.getElementById('userProfileModalBackdrop');
    const btn = document.getElementById('userProfileBtn');
    if (backdrop) backdrop.classList.remove('hidden');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    refreshIcons();
    setTimeout(() => document.getElementById('userFullNameInput')?.focus(), 40);
  }

  function closeUserProfileModal() {
    const backdrop = document.getElementById('userProfileModalBackdrop');
    const btn = document.getElementById('userProfileBtn');
    if (backdrop) backdrop.classList.add('hidden');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  // Runtime UI Variables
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
  let activeTimetableWeek = 'all'; // 'all' | 1..15
  let activeNotifTab = 'feed';
  let activeNotifCategory = 'all';
  let latestNotifications = [];
  let notifTickerId = null;

  // History Stack (Undo / Redo — max 20 steps), Command Palette, Privacy, Rescue & Share state
  const MAX_HISTORY_STEPS = 20;
  let undoStack = [];
  let redoStack = [];
  let skipNextGradeChangeId = null;
  let draggingScheduleId = null;
  let cmdPaletteOpen = false;
  let cmdPaletteItems = [];
  let cmdSelectedIndex = 0;
  let rescueFilterOnly = false;
  let privacyModeEnabled = false;
  let pendingSharedPayload = null;
  let sharePreviewBackup = null;
  let currentShareUrl = '';
  let currentShareScope = 'tkb';

  /* ========================================================================
     3B. HỆ THỐNG HOÀN TÁC / LÀM LẠI (UNDO / REDO HISTORY STACK — 20 BƯỚC)
     ======================================================================== */

  function cloneStateForHistory(stateObj) {
    return JSON.parse(JSON.stringify(stateObj));
  }

  function updateUndoButtonUi() {
    const btn = document.getElementById('headerUndoBtn');
    if (!btn) return;
    const hasUndo = undoStack.length > 0;
    btn.disabled = !hasUndo;
    btn.classList.toggle('has-history', hasUndo);
    if (hasUndo) {
      const top = undoStack[undoStack.length - 1];
      btn.setAttribute('title', `Hoàn tác: ${top.label} (Ctrl+Z · ${undoStack.length}/${MAX_HISTORY_STEPS})`);
      btn.setAttribute('aria-label', `Hoàn tác: ${top.label}`);
    } else {
      btn.setAttribute('title', 'Hoàn tác (Ctrl+Z)');
      btn.setAttribute('aria-label', 'Hoàn tác (Ctrl+Z)');
    }
  }

  function pushUndoSnapshot(label) {
    undoStack.push({
      label: label || 'Thay đổi gần nhất',
      snapshot: cloneStateForHistory(appState)
    });
    if (undoStack.length > MAX_HISTORY_STEPS) {
      undoStack.shift();
    }
    redoStack = [];
    updateUndoButtonUi();
  }

  function clearHistoryStacks() {
    undoStack = [];
    redoStack = [];
    updateUndoButtonUi();
  }

  function performUndo() {
    if (undoStack.length === 0) {
      showToast('Không còn thao tác nào trong lịch sử để hoàn tác.', 'info');
      return false;
    }
    const entry = undoStack.pop();
    redoStack.push({
      label: entry.label,
      snapshot: cloneStateForHistory(appState)
    });
    if (redoStack.length > MAX_HISTORY_STEPS) redoStack.shift();

    appState = mergeRawState(entry.snapshot);
    saveState();
    syncWhatIfFromStudying(true);
    renderAllViews();
    updateUndoButtonUi();
    showToast(`Đã hoàn tác: ${entry.label} (Ctrl+Y để làm lại).`, 'info');
    return true;
  }

  function performRedo() {
    if (redoStack.length === 0) {
      showToast('Không còn thao tác nào để làm lại.', 'info');
      return false;
    }
    const entry = redoStack.pop();
    undoStack.push({
      label: entry.label,
      snapshot: cloneStateForHistory(appState)
    });
    if (undoStack.length > MAX_HISTORY_STEPS) undoStack.shift();

    appState = mergeRawState(entry.snapshot);
    saveState();
    syncWhatIfFromStudying(true);
    renderAllViews();
    updateUndoButtonUi();
    showToast(`Đã làm lại: ${entry.label}.`, 'success');
    return true;
  }

  function isEditableElement(el) {
    if (!el) return false;
    if (el.isContentEditable) return true;
    const tag = (el.tagName || '').toUpperCase();
    if (tag === 'TEXTAREA') return true;
    if (tag === 'INPUT') {
      const type = (el.type || 'text').toLowerCase();
      return !['button', 'submit', 'reset', 'checkbox', 'radio', 'file', 'color', 'range'].includes(type);
    }
    return false;
  }

  /* ========================================================================
     4. XỬ LÝ HỌC PHẦN, LỊCH SỬ ĐIỂM, TUẦN HỌC & XUNG ĐỘT TKB
     ======================================================================== */

  function getScoreHistory(courseId) {
    const arr = appState.scoreHistory?.[courseId];
    return Array.isArray(arr) ? arr : [];
  }

  function getEffectiveScore10(courseId) {
    const hist = getScoreHistory(courseId).filter((v) => v !== null && v !== undefined && String(v).trim() !== '' && Number.isFinite(Number(v)));
    if (hist.length > 0) return Math.max(...hist.map(Number));
    const s = appState.scores?.[courseId];
    if (s === null || s === undefined || String(s).trim() === '') return null;
    const num = Number(s);
    return Number.isFinite(num) ? num : null;
  }

  function getResolvedCourses() {
    return (appState.courses || []).map((base) => {
      const history = getScoreHistory(base.id);
      const effectiveScore = getEffectiveScore10(base.id);
      const gradeInfo = convertScore10(effectiveScore);
      const semMeta = SEMESTER_MAP.get(base.hocKy);
      const course = {
        ...base,
        namHoc: semMeta ? semMeta.namHoc : base.namHoc,
        trangThai: appState.statuses[base.id] || base.trangThai || 'Chưa học',
        scoreHistory: history,
        diemHe10: gradeInfo ? gradeInfo.score10 : null,
        gradeInfo,
        isPrereq: CORE_PREREQUISITES.includes(base.maHP),
        isElectiveSlot: Boolean(base.isElectiveSlot),
        isCapstoneSlot: Boolean(base.isCapstoneSlot),
        selectedElectiveCode: ''
      };

      if (course.isElectiveSlot && (base.id === 26 || base.id === 32)) {
        const chosenCode = appState.electives[base.id] || '';
        course.selectedElectiveCode = chosenCode;
        if (chosenCode && ELECTIVE_CATALOG.has(chosenCode)) {
          const picked = ELECTIVE_CATALOG.get(chosenCode);
          course.maHP = picked.maHP;
          course.tenHP = picked.tenHP;
          course.ghiChu = `${picked.lyDo} (${picked.trackName})`;
        }
      }

      if (course.isCapstoneSlot && base.id === 44) {
        const cfg = CAPSTONE_CONFIG[appState.capstoneMode] || CAPSTONE_CONFIG.thesis;
        course.maHP = cfg.maHP;
        course.tenHP = cfg.tenHP;
        course.ghiChu = cfg.ghiChu;
      }

      return course;
    });
  }

  function computeStats(courses = getResolvedCourses()) {
    const gradTarget = getGradTarget();
    let totalCredits = 0;
    let passedCredits = 0;
    let studyingCredits = 0;
    let notStartedCredits = 0;
    let passedCount = 0;
    let studyingCount = 0;
    let notStartedCount = 0;

    let mandatoryTotalCredits = 0;
    let mandatoryPassedCredits = 0;
    let mandatoryTotalCount = 0;
    let mandatoryPassedCount = 0;
    let electiveTotalCredits = 0;
    let electivePassedCredits = 0;
    let electiveTotalCount = 0;
    let electivePassedCount = 0;

    let gradedCredits = 0;
    let qualityPoints4 = 0;
    let qualityPoints10 = 0;
    let gradedCourseCount = 0;
    let retakeCredits = 0;
    const retakeCourses = [];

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
        soMonBB: 0,
        soMonTC: 0,
        gradedCredits: 0,
        gradedCount: 0,
        qp4: 0,
        qp10: 0,
        gpa4: null,
        gpa10: null
      };
    });

    courses.forEach((c) => {
      totalCredits += c.soTC;
      const bucket = bySemester[c.hocKy] || bySemester['Kỳ 1'];
      bucket.totalCredits += c.soTC;
      bucket.totalCount += 1;
      if (c.loaiHP === 'Tự chọn') {
        bucket.soMonTC += 1;
        electiveTotalCredits += c.soTC;
        electiveTotalCount += 1;
        if (c.trangThai === 'Đã qua') {
          electivePassedCredits += c.soTC;
          electivePassedCount += 1;
        }
      } else {
        bucket.soMonBB += 1;
        mandatoryTotalCredits += c.soTC;
        mandatoryTotalCount += 1;
        if (c.trangThai === 'Đã qua') {
          mandatoryPassedCredits += c.soTC;
          mandatoryPassedCount += 1;
        }
      }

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

      if (c.scoreHistory.length > 1) {
        retakeCredits += c.soTC;
        retakeCourses.push(c);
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

    const hasGrades = gradedCredits > 0;
    const cpa4 = hasGrades ? qualityPoints4 / gradedCredits : null;
    const cpa10 = hasGrades ? qualityPoints10 / gradedCredits : null;
    const rank = hasGrades ? getAcademicRank(cpa4) : getAcademicRank(null);
    const isCpaWarning = hasGrades && cpa4 !== null && cpa4 < 2.0;

    const remainingCredits = Math.max(0, gradTarget - passedCredits);
    const surplusCredits = Math.max(0, passedCredits - gradTarget);
    const progressPercent = gradTarget > 0 ? (passedCredits / gradTarget) * 100 : 0;
    const projectedCredits = passedCredits + studyingCredits;
    const projectedPercent = gradTarget > 0 ? (projectedCredits / gradTarget) * 100 : 0;
    const remainingAfterStudying = Math.max(0, gradTarget - passedCredits - studyingCredits);
    const retakeRatioPercent = gradTarget > 0 ? (retakeCredits / gradTarget) * 100 : 0;

    const prereqCourses = CORE_PREREQUISITES.map((code) => courses.find((c) => c.maHP === code)).filter(Boolean);
    const unpassedPrereqs = prereqCourses.filter((c) => c.trangThai !== 'Đã qua');

    // Kiểm tra cơ cấu tín chỉ Bắt buộc & Tự chọn / Tốt nghiệp (chuẩn hóa 111 + 16 = 127 TC)
    const cl = appState.gradChecklist || {};
    const defaultElectiveTarget = electiveTotalCredits > 0 ? Math.min(gradTarget, electiveTotalCredits) : 16;
    const electiveTarget = cl.minElectiveCredits !== null && cl.minElectiveCredits !== undefined ? cl.minElectiveCredits : defaultElectiveTarget;
    const defaultMandatoryTarget = Math.max(0, gradTarget - electiveTarget);
    const mandatoryTarget = cl.minMandatoryCredits !== null && cl.minMandatoryCredits !== undefined ? cl.minMandatoryCredits : defaultMandatoryTarget;
    const mandatoryReserve = Math.max(0, mandatoryTotalCredits - mandatoryTarget);
    const mandatoryMissing = Math.max(0, mandatoryTarget - mandatoryPassedCredits);
    const electiveMissing = Math.max(0, electiveTarget - electivePassedCredits);
    const mandatoryRemainingCount = Math.max(0, mandatoryTotalCount - mandatoryPassedCount);
    const electiveRemainingCount = Math.max(0, electiveTotalCount - electivePassedCount);

    const totalCreditsOk = passedCredits >= gradTarget;
    const mandatoryOk = mandatoryPassedCredits >= mandatoryTarget && unpassedPrereqs.length === 0;
    const electiveOk = electivePassedCredits >= electiveTarget;
    const cpaOk = !hasGrades || (cpa4 !== null && cpa4 >= 2.0);
    const creditStructureOk = totalCreditsOk && mandatoryOk && electiveOk;
    const isEligible = creditStructureOk && cpaOk;

    return {
      gradTarget,
      totalCredits,
      passedCredits,
      studyingCredits,
      notStartedCredits,
      passedCount,
      studyingCount,
      notStartedCount,
      remainingCredits,
      remainingAfterStudying,
      surplusCredits,
      progressPercent,
      projectedCredits,
      projectedPercent,
      totalCreditsOk,
      mandatoryTotalCredits,
      mandatoryPassedCredits,
      mandatoryTotalCount,
      mandatoryPassedCount,
      mandatoryRemainingCount,
      defaultMandatoryTarget,
      mandatoryTarget,
      mandatoryReserve,
      mandatoryMissing,
      mandatoryOk,
      electiveTotalCredits,
      electivePassedCredits,
      electiveTotalCount,
      electivePassedCount,
      electiveRemainingCount,
      defaultElectiveTarget,
      electiveTarget,
      electiveMissing,
      electiveOk,
      cpaOk,
      creditStructureOk,
      isEligible,
      bySemester,
      prereqCourses,
      unpassedPrereqs,
      hasGrades,
      isCpaWarning,
      gradedCredits,
      gradedCourseCount,
      qualityPoints4,
      qualityPoints10,
      cpa4,
      cpa10,
      rank,
      highGradeCourses,
      lowGradeCourses,
      failedCourses,
      retakeCredits,
      retakeCourses,
      retakeRatioPercent
    };
  }

  // Phạm vi tuần học (1..15)
  function getWeeksSet(item) {
    const set = new Set();
    const mode = item?.weekMode || 'all';
    if (mode === 'all') {
      for (let w = 1; w <= 15; w += 1) set.add(w);
    } else if (mode === 'odd') {
      for (let w = 1; w <= 15; w += 2) set.add(w);
    } else if (mode === 'even') {
      for (let w = 2; w <= 14; w += 2) set.add(w);
    } else if (mode === 'range') {
      const s = Math.max(1, Math.min(15, Number(item.weekStart) || 1));
      const e = Math.max(s, Math.min(15, Number(item.weekEnd) || 15));
      for (let w = s; w <= e; w += 1) set.add(w);
    }
    return set;
  }

  function isItemActiveInWeek(item, weekNum) {
    if (weekNum === 'all') return true;
    return getWeeksSet(item).has(Number(weekNum));
  }

  function doWeeksOverlap(a, b) {
    const setA = getWeeksSet(a);
    const setB = getWeeksSet(b);
    for (const w of setA) {
      if (setB.has(w)) return true;
    }
    return false;
  }

  function formatWeekScope(item) {
    const mode = item?.weekMode || 'all';
    if (mode === 'all') return 'Tuần 1–15';
    if (mode === 'odd') return 'Tuần lẻ (1,3,...,15)';
    if (mode === 'even') return 'Tuần chẵn (2,4,...,14)';
    const s = Math.max(1, Math.min(15, Number(item.weekStart) || 1));
    const e = Math.max(s, Math.min(15, Number(item.weekEnd) || 15));
    return s === e ? `Tuần ${s}` : `Tuần ${s}–${e}`;
  }

  function formatWeekShort(item) {
    const mode = item?.weekMode || 'all';
    if (mode === 'all') return 'T1–15';
    if (mode === 'odd') return 'Tuần lẻ';
    if (mode === 'even') return 'Tuần chẵn';
    return `T${item.weekStart || 1}–${item.weekEnd || 15}`;
  }

  function findTimetableConflicts(list = appState.timetable) {
    const conflicts = [];
    const conflictIds = new Set();
    for (let i = 0; i < list.length; i += 1) {
      for (let j = i + 1; j < list.length; j += 1) {
        const a = list[i];
        const b = list[j];
        if (a.day === b.day && a.startPeriod <= b.endPeriod && a.endPeriod >= b.startPeriod && doWeeksOverlap(a, b)) {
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
        candidate.endPeriod >= item.startPeriod &&
        doWeeksOverlap(candidate, item)
    );
  }

  function computeTimetableStats(list = appState.timetable) {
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
    return { totalSessions, totalPeriods, uniqueCourseCount: uniqueCourses.size, periodsByDay, busiestDay, maxDayPeriods, conflicts, conflictIds };
  }

  /* ========================================================================
     5. TIỆN ÍCH CHUNG
     ======================================================================== */

  function normalizeVietnamese(str) {
    return (str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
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

  function getActiveRemindersForCourse(courseCode) {
    if (!courseCode) return [];
    const norm = courseCode.toUpperCase();
    return appState.reminders.filter((r) => !r.done && (r.courseCode || '').toUpperCase() === norm);
  }

  /* ========================================================================
     6. RENDER MODULE 1: DASHBOARD, HỒ SƠ KHÓA, CHECKLIST & 2 BIỂU ĐỒ
     ======================================================================== */

  function renderProfileSwitcher() {
    const select = document.getElementById('profileSelect');
    const active = getActiveProfile();
    if (!select || !active) return;

    select.innerHTML = Object.values(profilesStore.profiles)
      .map((p) => `<option value="${escapeHtml(p.id)}" ${p.id === active.id ? 'selected' : ''}>${escapeHtml(p.name)} (${p.targetCredits} TC)</option>`)
      .join('');

    const badgeText = document.getElementById('heroProfileBadgeText');
    if (badgeText) badgeText.textContent = `Khoa CNTT · HUSC · ${active.name}`;

    const brandSub = document.querySelector('.brand-sub');
    if (brandSub) brandSub.textContent = `${active.name} · ĐH Khoa học Huế`;
  }

  function renderDashboard() {
    const courses = getResolvedCourses();
    const stats = computeStats(courses);
    const target = stats.gradTarget;

    renderProfileSwitcher();
    renderTodayWidgets();

    const heroDesc = document.getElementById('heroDescText');
    if (heroDesc) {
      heroDesc.innerHTML = `Quản lý trọn vẹn <strong>${courses.length} học phần (${stats.totalCredits} tín chỉ)</strong> hướng tới mốc tốt nghiệp <strong>${target} TC</strong>, tự động tính <strong>GPA/CPA</strong>, sắp xếp <strong>Thời khóa biểu</strong> và tư vấn học vụ cá nhân hóa bằng AI.`;
    }

    // 4 KPI Cards
    const cappedPassedPct = Math.min(100, stats.progressPercent);
    document.getElementById('kpiPassedRatio').textContent = `${stats.passedCredits} / ${target} TC`;
    document.getElementById('kpiPassedSub').textContent = `${stats.passedCount} học phần đã qua · ${cappedPassedPct.toFixed(1)}% mốc ${target} TC`;

    document.getElementById('kpiStudyingCredits').textContent = `${stats.studyingCredits} TC`;
    document.getElementById('kpiStudyingSub').textContent = `${stats.studyingCount} học phần đang theo học`;

    document.getElementById('kpiRemainingCredits').textContent = `${stats.remainingCredits} TC`;
    document.getElementById('kpiRemainingSub').textContent = stats.isEligible
      ? stats.surplusCredits > 0
        ? `Đủ cơ cấu & mốc ${target} TC (dư +${stats.surplusCredits} TC)`
        : `Đủ cơ cấu & mốc tối thiểu ${target} tín chỉ!`
      : stats.totalCreditsOk
        ? `Đủ ${target} TC tổng nhưng còn thiếu cơ cấu BB/TC`
        : `Cần thêm để đạt mốc tối thiểu ${target} TC`;

    const cpa4El = document.getElementById('kpiCpa4');
    const rankBadge = document.getElementById('kpiRankBadge');
    const cpa10Sub = document.getElementById('kpiCpa10Sub');
    if (stats.gradedCredits > 0 && stats.cpa4 !== null) {
      cpa4El.textContent = stats.cpa4.toFixed(2);
      rankBadge.textContent = stats.rank.label;
      rankBadge.className = `rank-pill ${stats.rank.cls}`;
      cpa10Sub.textContent = `Hệ 10: ${stats.cpa10.toFixed(2)} · ${stats.gradedCredits} TC có điểm`;
    } else {
      cpa4El.textContent = '--';
      rankBadge.textContent = 'Chưa có điểm';
      rankBadge.className = 'rank-pill rank-none';
      cpa10Sub.textContent = 'Hệ 10: -- · Nhập điểm ở Học phần';
    }

    // Progress Bar — Mẫu số duy nhất là mốc tối thiểu xét tốt nghiệp (VD: 127 TC), tối đa 100%
    const progressTitleEl = document.getElementById('progressCardTitle');
    if (progressTitleEl) progressTitleEl.textContent = `Tiến độ tích lũy tín chỉ tốt nghiệp (Mốc ${target} TC)`;

    const passedBarWidth = Math.min(100, stats.progressPercent);
    const studyingBarWidth = Math.max(0, Math.min(100 - passedBarWidth, target > 0 ? (stats.studyingCredits / target) * 100 : 0));
    const remainingBarPct = Math.max(0, 100 - passedBarWidth - studyingBarWidth);
    const projectedCappedPct = Math.min(100, stats.projectedPercent);
    const pctText = `${passedBarWidth.toFixed(1)}%`;

    document.getElementById('progressPercentLabel').textContent = pctText;
    document.getElementById('progressBarPassed').style.width = `${passedBarWidth}%`;
    document.getElementById('progressBarStudying').style.width = `${studyingBarWidth}%`;
    document.getElementById('progressTrack').setAttribute('aria-valuenow', Math.round(passedBarWidth));
    document.getElementById('graduationEligibleBadge').classList.toggle('hidden', !stats.isEligible);

    document.getElementById('progressSummaryText').innerHTML = stats.isEligible
      ? `Chúc mừng! Bạn đã tích lũy <strong>${stats.passedCredits} / ${target} TC</strong> (đạt <strong>100%</strong> mốc tốt nghiệp, đủ cơ cấu Bắt buộc &amp; Tự chọn${stats.surplusCredits > 0 ? `, dư +${stats.surplusCredits} TC` : ''}).`
      : stats.totalCreditsOk
        ? `Đã đạt <strong>${stats.passedCredits} / ${target} TC</strong> tổng nhưng <strong>chưa đủ điều kiện xét tốt nghiệp</strong> (${[stats.mandatoryMissing > 0 ? `thiếu ${stats.mandatoryMissing} TC Bắt buộc` : '', stats.unpassedPrereqs.length > 0 ? `còn ${stats.unpassedPrereqs.length} môn tiên quyết cốt lõi` : '', stats.electiveMissing > 0 ? `thiếu ${stats.electiveMissing} TC Tự chọn` : '', !stats.cpaOk ? `CPA ${stats.cpa4.toFixed(2)} < 2.00` : ''].filter(Boolean).join(', ')}).`
        : stats.projectedCredits >= target
          ? `Đã tích lũy <strong>${stats.passedCredits} / ${target} TC</strong> (${pctText}). Nếu qua toàn bộ <strong>${stats.studyingCredits} TC</strong> đang học, bạn sẽ hoàn thành <strong>100% mốc tốt nghiệp ${target} TC</strong>${stats.projectedCredits > target ? ` (dư +${stats.projectedCredits - target} TC)` : ''}.`
          : `Đã tích lũy <strong>${stats.passedCredits} / ${target} TC</strong> (${pctText}). Nếu qua toàn bộ <strong>${stats.studyingCredits} TC</strong> đang học, bạn sẽ đạt <strong>${stats.projectedCredits} / ${target} TC</strong> (${projectedCappedPct.toFixed(1)}% mốc tốt nghiệp).`;

    document.getElementById('legendPassed').textContent = `${stats.passedCredits} TC · ${passedBarWidth.toFixed(1)}%`;
    document.getElementById('legendStudying').textContent =
      stats.studyingCredits > 0 && stats.passedCredits + stats.studyingCredits > target
        ? `${stats.studyingCredits} TC · +${studyingBarWidth.toFixed(1)}% (chạm 100%)`
        : `${stats.studyingCredits} TC · ${studyingBarWidth.toFixed(1)}%`;
    const remLabelEl = document.getElementById('legendRemainingLabel');
    if (remLabelEl) remLabelEl.textContent = `Còn thiếu (mốc ${target} TC)`;
    document.getElementById('legendNotStarted').textContent = `${stats.remainingAfterStudying} TC · ${remainingBarPct.toFixed(1)}%`;
    const activeTrackObj = CAREER_TRACKS.find((t) => t.id === appState.activeTrack);
    document.getElementById('activeTrackLabel').textContent = activeTrackObj ? activeTrackObj.shortName : 'Chưa chọn';

    // Dòng chú thích phụ riêng biệt cho tổng lộ trình chuẩn (139 TC) — không trộn vào mẫu số 127 TC
    const curriculumNoteEl = document.getElementById('progressCurriculumNote');
    if (curriculumNoteEl) {
      const diffTotal = stats.totalCredits - target;
      const diffText =
        diffTotal > 0
          ? `(dư dự phòng <strong>${diffTotal} TC</strong> so với mốc tốt nghiệp ${target} TC)`
          : diffTotal === 0
            ? `(vừa đủ mốc tốt nghiệp ${target} TC)`
            : `(hiện thiếu <strong>${Math.abs(diffTotal)} TC</strong> so với mốc tốt nghiệp ${target} TC)`;
      curriculumNoteEl.innerHTML = `<i data-lucide="info"></i><span>Tổng lộ trình chuẩn: <strong>${stats.totalCredits} TC</strong> (${courses.length} học phần) ${diffText}.</span>`;
    }

    // Graduation Checklist (5 tiêu chí)
    renderGradChecklist(stats);

    // Cảnh báo CPA < 2.0 (bắt buộc gradedCredits > 0 — ẩn hoàn toàn khi chưa có điểm)
    const cpaWarnBox = document.getElementById('cpaWarningBox');
    const isCpaWarning = stats.gradedCredits > 0 && stats.cpa4 !== null && stats.cpa4 < 2.0;
    if (cpaWarnBox) {
      cpaWarnBox.classList.toggle('hidden', !isCpaWarning);
      cpaWarnBox.hidden = !isCpaWarning;
      cpaWarnBox.style.display = isCpaWarning ? '' : 'none';
      if (isCpaWarning) {
        document.getElementById('cpaWarningTitle').textContent = `Cảnh báo học vụ: CPA tích lũy đang ở mức ${stats.cpa4.toFixed(2)} / 4.0 (< 2.00)`;
        const lowCodes = stats.lowGradeCourses.map((c) => `${c.maHP} (${c.gradeInfo.letter})`).join(', ');
        document.getElementById('cpaWarningDesc').textContent = lowCodes
          ? `CPA dưới 2.00 có nguy cơ bị giới hạn tín chỉ đăng ký (tối đa 14 TC/kỳ). Ưu tiên học lại/cải thiện: ${lowCodes}.`
          : 'CPA dưới 2.00 chưa đủ điều kiện xét tốt nghiệp. Hãy mở Công cụ GPA/CPA để lập kế hoạch kéo điểm.';
      }
    }

    const chartTotalChip = document.getElementById('creditsChartTotalChip');
    if (chartTotalChip) chartTotalChip.textContent = `${stats.totalCredits} TC lộ trình`;

    renderCreditsChart(stats);
    renderGpaTrendChart(stats);
    renderSemesterOverviewList(stats);
  }

  function renderGradChecklist(stats) {
    const cl = appState.gradChecklist;
    const creditsOk = stats.isEligible;
    const itemsDone = [creditsOk, cl.gdtc, cl.gdqp, cl.english, cl.drlPassed].filter(Boolean).length;
    const pct = Math.round((itemsDone / 5) * 100);

    const ratioEl = document.getElementById('gradChecklistRatio');
    ratioEl.textContent = `${itemsDone} / 5 tiêu chí (${pct}%)`;
    ratioEl.className = `chip ${itemsDone === 5 ? 'chip-emerald' : 'chip-blue'}`;
    document.getElementById('gradChecklistBar').style.width = `${pct}%`;

    // Auto Credit Structure Panel (Tổng 127 TC + Bắt buộc + Tự chọn & TN + CPA >= 2.00)
    const credPanel = document.getElementById('checkItemCredits');
    const hasMismatchWarning = (stats.totalCreditsOk && !stats.creditStructureOk) || !stats.cpaOk;
    credPanel.classList.toggle('completed', creditsOk);
    credPanel.classList.toggle('warning-state', !creditsOk && hasMismatchWarning);
    document.getElementById('checkIconCredits').innerHTML = `<i data-lucide="${creditsOk ? 'check-circle-2' : hasMismatchWarning ? 'alert-triangle' : 'circle-dashed'}"></i>`;
    document.getElementById('checkDescCredits').innerHTML = creditsOk
      ? `Đã đạt trọn vẹn cơ cấu tín chỉ (${stats.passedCredits}/${stats.gradTarget} TC · Bắt buộc ${stats.mandatoryPassedCredits}/${stats.mandatoryTarget} TC · Tự chọn ${stats.electivePassedCredits}/${stats.electiveTarget} TC) · CPA: <span class="privacy-sensitive">${stats.hasGrades ? stats.cpa4.toFixed(2) : 'Chưa có điểm'}</span>`
      : `Cần đạt đồng thời Tổng &ge; ${stats.gradTarget} TC, khối Bắt buộc &ge; ${stats.mandatoryTarget} TC (đủ môn tiên quyết cốt lõi), khối Tự chọn &amp; TN &ge; ${stats.electiveTarget} TC và CPA &ge; 2.00.`;
    document.getElementById('checkPillCredits').textContent = creditsOk ? 'Đủ điều kiện' : hasMismatchWarning ? 'Thiếu cơ cấu' : 'Chưa đạt';

    // Banner cảnh báo rõ ràng khi tổng >= 127 TC nhưng thiếu cơ cấu Bắt buộc / Tự chọn (hoặc CPA < 2.0)
    const warnEl = document.getElementById('creditStructureWarning');
    const warnTextEl = document.getElementById('creditStructureWarningText');
    const warnParts = [];
    if (stats.totalCreditsOk && !stats.creditStructureOk) {
      const missingDetails = [];
      if (stats.mandatoryMissing > 0) missingDetails.push(`${stats.mandatoryMissing} TC Bắt buộc${stats.mandatoryRemainingCount > 0 ? ` (${stats.mandatoryRemainingCount} môn chưa qua)` : ''}`);
      if (stats.unpassedPrereqs.length > 0) missingDetails.push(`${stats.unpassedPrereqs.length} môn tiên quyết cốt lõi (${stats.unpassedPrereqs.map((c) => c.maHP).join(', ')})`);
      if (stats.electiveMissing > 0) missingDetails.push(`${stats.electiveMissing} TC Tự chọn & TN`);
      warnParts.push(`Đã đủ ${stats.gradTarget} TC tổng (${stats.passedCredits} TC) nhưng còn thiếu ${missingDetails.join(' / ')} — chưa đủ điều kiện xét tốt nghiệp!`);
    }
    if (!stats.cpaOk && stats.gradedCredits > 0 && stats.cpa4 !== null) {
      warnParts.push(`CPA tích lũy hiện là ${stats.cpa4.toFixed(2)} (< 2.00) — cần cải thiện lên từ 2.00 trở lên.`);
    }
    if (warnParts.length > 0) {
      warnEl.classList.remove('hidden');
      warnTextEl.textContent = warnParts.join(' ');
    } else {
      warnEl.classList.add('hidden');
    }

    // Sub 1: Tổng tín chỉ tích lũy
    const totalPct = stats.gradTarget > 0 ? Math.min(100, (stats.passedCredits / stats.gradTarget) * 100) : 100;
    const subTotalCard = document.getElementById('subCreditTotal');
    subTotalCard.classList.toggle('passed', stats.totalCreditsOk && stats.cpaOk);
    subTotalCard.classList.toggle('missing-alert', !stats.cpaOk);
    document.getElementById('subTotalVal').textContent = `${stats.passedCredits} / ${stats.gradTarget} TC`;
    document.getElementById('subTotalBar').style.width = `${totalPct}%`;
    const subTotalBadge = document.getElementById('subTotalBadge');
    if (stats.totalCreditsOk && stats.cpaOk) {
      subTotalBadge.className = 'cs-sub-badge ok';
      subTotalBadge.textContent = 'Đạt';
    } else if (!stats.cpaOk) {
      subTotalBadge.className = 'cs-sub-badge alert';
      subTotalBadge.textContent = 'CPA < 2.00';
    } else {
      subTotalBadge.className = 'cs-sub-badge pending';
      subTotalBadge.textContent = `Thiếu ${stats.remainingCredits} TC`;
    }
    document.getElementById('subTotalMeta').innerHTML = `Tối thiểu ${stats.gradTarget} TC &middot; CPA: <span class="privacy-sensitive">${stats.hasGrades ? `${stats.cpa4.toFixed(2)} (${stats.rank.label})` : 'Chưa có điểm'}</span>`;

    // Sub 2: Khối kiến thức Bắt buộc
    const mandPct = stats.mandatoryTarget > 0 ? Math.min(100, (stats.mandatoryPassedCredits / stats.mandatoryTarget) * 100) : 100;
    const subMandCard = document.getElementById('subCreditMandatory');
    subMandCard.classList.toggle('passed', stats.mandatoryOk);
    subMandCard.classList.toggle('missing-alert', stats.totalCreditsOk && !stats.mandatoryOk);
    document.getElementById('subMandatoryVal').textContent = `${stats.mandatoryPassedCredits} / ${stats.mandatoryTarget} TC`;
    document.getElementById('subMandatoryBar').style.width = `${mandPct}%`;
    const subMandBadge = document.getElementById('subMandatoryBadge');
    if (stats.mandatoryOk) {
      subMandBadge.className = 'cs-sub-badge ok';
      subMandBadge.textContent = 'Đạt';
    } else if (stats.mandatoryMissing > 0) {
      subMandBadge.className = `cs-sub-badge ${stats.totalCreditsOk ? 'alert' : 'pending'}`;
      subMandBadge.textContent = `Thiếu ${stats.mandatoryMissing} TC`;
    } else {
      subMandBadge.className = 'cs-sub-badge alert';
      subMandBadge.textContent = `Nợ ${stats.unpassedPrereqs.length} tiên quyết`;
    }
    const mandReserveNote =
      stats.mandatoryReserve > 0
        ? ` · Lộ trình gợi ý ${stats.mandatoryTotalCredits} TC — dư ${stats.mandatoryReserve} TC dự phòng`
        : '';
    document.getElementById('subMandatoryMeta').textContent = `${stats.mandatoryPassedCount} / ${stats.mandatoryTotalCount} môn đã qua${mandReserveNote}`;

    const minMandInput = document.getElementById('minMandatoryInput');
    if (minMandInput) {
      minMandInput.placeholder = String(stats.defaultMandatoryTarget);
      if (document.activeElement !== minMandInput) {
        minMandInput.value = cl.minMandatoryCredits !== null && cl.minMandatoryCredits !== undefined ? String(cl.minMandatoryCredits) : '';
      }
    }

    // Sub 3: Khối kiến thức Tự chọn & Tốt nghiệp
    const elecPct = stats.electiveTarget > 0 ? Math.min(100, (stats.electivePassedCredits / stats.electiveTarget) * 100) : 100;
    const subElecCard = document.getElementById('subCreditElective');
    subElecCard.classList.toggle('passed', stats.electiveOk);
    subElecCard.classList.toggle('missing-alert', stats.totalCreditsOk && !stats.electiveOk);
    document.getElementById('subElectiveVal').textContent = `${stats.electivePassedCredits} / ${stats.electiveTarget} TC`;
    document.getElementById('subElectiveBar').style.width = `${elecPct}%`;
    const subElecBadge = document.getElementById('subElectiveBadge');
    if (stats.electiveOk) {
      subElecBadge.className = 'cs-sub-badge ok';
      subElecBadge.textContent = 'Đạt';
    } else {
      subElecBadge.className = `cs-sub-badge ${stats.totalCreditsOk ? 'alert' : 'pending'}`;
      subElecBadge.textContent = `Thiếu ${stats.electiveMissing} TC`;
    }
    const capstoneDesc = appState.capstoneMode === 'topics' ? '3 Chuyên đề TN 10 TC' : 'Khóa luận 10 TC';
    document.getElementById('subElectiveMeta').textContent = `${stats.electivePassedCount} / ${stats.electiveTotalCount} mục đã qua (gồm Tự chọn & ${capstoneDesc})`;

    const minElecInput = document.getElementById('minElectiveInput');
    if (minElecInput) {
      minElecInput.placeholder = String(stats.defaultElectiveTarget);
      if (document.activeElement !== minElecInput) {
        minElecInput.value = cl.minElectiveCredits !== null && cl.minElectiveCredits !== undefined ? String(cl.minElectiveCredits) : '';
      }
    }

    // Manual checkboxes
    const bindCardState = (chkId, pillId, done) => {
      const chk = document.getElementById(chkId);
      const pill = document.getElementById(pillId);
      if (!chk || !pill) return;
      chk.checked = Boolean(done);
      chk.closest('.check-card')?.classList.toggle('completed', Boolean(done));
      pill.textContent = done ? 'Đã hoàn thành' : 'Chưa hoàn thành';
    };

    bindCardState('chkGdtc', 'checkPillGdtc', cl.gdtc);
    bindCardState('chkGdqp', 'checkPillGdqp', cl.gdqp);
    bindCardState('chkEnglish', 'checkPillEnglish', cl.english);
    bindCardState('chkDrl', 'checkPillDrl', cl.drlPassed);

    const engNote = document.getElementById('englishNoteInput');
    if (engNote && document.activeElement !== engNote) engNote.value = cl.englishNote || '';

    const drlInput = document.getElementById('drlScoreInput');
    if (drlInput && document.activeElement !== drlInput) {
      drlInput.value = cl.drlScore !== null && cl.drlScore !== undefined ? String(cl.drlScore) : '';
    }
    const drlRank = getDrlRank(cl.drlScore);
    const drlBadge = document.getElementById('drlRankBadge');
    drlBadge.textContent = drlRank.label;
    drlBadge.className = `rank-pill ${drlRank.cls}`;
    document.getElementById('drlRankText').textContent =
      cl.drlScore !== null ? `ĐRL toàn khóa: ${cl.drlScore}/100 — Xếp loại ${drlRank.label}` : 'Nhập điểm rèn luyện TB (0–100) để tự xếp loại';
  }

  function getActiveChartSemesters(stats) {
    return SEMESTER_OVERVIEW.filter((s) => !s.isSummer || stats.bySemester[s.hocKy].totalCount > 0);
  }

  function renderCreditsChart(stats) {
    const canvas = document.getElementById('creditsChart');
    if (!canvas || typeof window.Chart === 'undefined') return;

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#CBD5E1' : '#475569';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(148, 163, 184, 0.24)';
    const unstartedBarColor = isDark ? '#334155' : '#CBD5E1';

    const semList = getActiveChartSemesters(stats);
    const labels = semList.map((s) => s.hocKy);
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
          { label: 'Đã qua', data: passedData, backgroundColor: '#10B981', borderRadius: 4, maxBarThickness: 32 },
          { label: 'Đang học', data: studyingData, backgroundColor: '#2563EB', borderRadius: 4, maxBarThickness: 32 },
          { label: 'Chưa học', data: notStartedData, backgroundColor: unstartedBarColor, borderRadius: 5, maxBarThickness: 32 }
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
            labels: { color: textColor, usePointStyle: true, pointStyle: 'rectRounded', padding: 12, font: { family: 'Inter, sans-serif', size: 11, weight: '600' } }
          },
          tooltip: {
            backgroundColor: '#0F172A',
            padding: 11,
            cornerRadius: 9,
            callbacks: {
              title: (items) => {
                const ky = items[0].label;
                const b = computeStats().bySemester[ky];
                return `${ky} (${b.namHoc}) — Tổng ${b.totalCredits} TC`;
              },
              afterBody: (items) => `\nMục tiêu: ${SEMESTER_MAP.get(items[0].label)?.mucTieu || ''}`
            }
          }
        },
        scales: {
          x: { stacked: true, grid: { display: false }, ticks: { color: textColor, font: { family: 'Plus Jakarta Sans, sans-serif', size: 11, weight: '700' } } },
          y: { stacked: true, beginAtZero: true, suggestedMax: 22, grid: { color: gridColor }, ticks: { color: textColor, stepSize: 5, callback: (v) => `${v} TC`, font: { size: 11 } } }
        },
        onClick: (_e, elements) => {
          if (elements && elements.length > 0) {
            const ky = creditsChartInstance.data.labels[elements[0].index];
            activeSemesterTab = ky;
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

    const semList = getActiveChartSemesters(stats);
    const labels = semList.map((s) => s.hocKy);
    const gpaSeries = labels.map((ky) => {
      const val = stats.bySemester[ky].gpa4;
      return val !== null ? Number(val.toFixed(2)) : null;
    });
    const targetLine = labels.map(() => 3.2);
    const warningLine = labels.map(() => 2.0);

    if (gpaChartInstance) {
      gpaChartInstance.data.labels = labels;
      gpaChartInstance.data.datasets[0].data = gpaSeries;
      gpaChartInstance.data.datasets[1].data = targetLine;
      gpaChartInstance.data.datasets[2].data = warningLine;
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
          { label: 'Mốc Giỏi (3.2)', data: targetLine, borderColor: '#10B981', borderWidth: 1.5, borderDash: [5, 5], pointRadius: 0, fill: false },
          { label: 'Ngưỡng Đạt (2.0)', data: warningLine, borderColor: '#EF4444', borderWidth: 1.3, borderDash: [4, 4], pointRadius: 0, fill: false }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'top', align: 'end', labels: { color: textColor, usePointStyle: true, padding: 12, font: { family: 'Inter, sans-serif', size: 11, weight: '600' } } },
          tooltip: {
            backgroundColor: '#0F172A',
            padding: 11,
            cornerRadius: 9,
            filter: (item) => item.datasetIndex === 0,
            callbacks: {
              label: (ctx) => {
                const ky = ctx.label;
                const b = computeStats().bySemester[ky];
                if (!b || b.gpa4 === null) return 'Chưa có điểm học kỳ này';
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
          x: { grid: { display: false }, ticks: { color: textColor, font: { family: 'Plus Jakarta Sans, sans-serif', size: 11, weight: '700' } } },
          y: { min: 0, max: 4.0, grid: { color: gridColor }, ticks: { color: textColor, stepSize: 0.5, callback: (v) => v.toFixed(1), font: { size: 11 } } }
        }
      }
    });
  }

  function renderSemesterOverviewList(stats) {
    const container = document.getElementById('semesterOverviewList');
    const semList = getActiveChartSemesters(stats);
    container.innerHTML = semList
      .map((sem) => {
        const b = stats.bySemester[sem.hocKy];
        const gpaText = b.gpa4 !== null ? `GPA: ${b.gpa4.toFixed(2)}` : 'Chưa điểm';
        return `
          <button type="button" class="sem-overview-item" data-open-sem="${escapeHtml(sem.hocKy)}">
            <div>
              <div class="sem-ov-top">
                <span class="sem-ov-title">${sem.isSummer ? '☀ ' : ''}${escapeHtml(sem.hocKy)} &middot; ${escapeHtml(sem.namHoc)}</span>
                <span class="sem-ov-tc">${b.totalCredits} TC</span>
              </div>
              <div class="sem-ov-goal" style="margin-top:4px;">${escapeHtml(sem.mucTieu)}</div>
            </div>
            <div class="sem-ov-foot">
              <span>Qua: <strong>${b.passedCredits}/${b.totalCredits} TC</strong></span>
              <span>${gpaText}</span>
            </div>
          </button>
        `;
      })
      .join('');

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
     7. RENDER MODULE 2: LỘ TRÌNH 4 NĂM, KỲ HÈ, HỌC CẢI THIỆN & CRUD MÔN
     ======================================================================== */

  function renderRoadmap() {
    const courses = getResolvedCourses();
    const stats = computeStats(courses);

    renderSemesterTabs(stats);
    renderSemesterFocusBanner(stats);
    renderSummerMovePanel(courses);
    renderCourseTable(courses);
    refreshIcons();
  }

  function renderSemesterTabs(stats) {
    const tabsEl = document.getElementById('semesterTabs');
    const tabsData = [
      { key: 'all', label: 'Tất cả', isSummer: false, count: `${stats.passedCredits}/${stats.totalCredits} TC` },
      ...SEMESTER_OVERVIEW.map((s) => {
        const b = stats.bySemester[s.hocKy];
        return { key: s.hocKy, label: s.isSummer ? `☀ ${s.hocKy}` : s.hocKy, isSummer: s.isSummer, count: `${b.passedCredits}/${b.totalCredits} TC` };
      })
    ];

    tabsEl.innerHTML = tabsData
      .map(
        (t) => `
          <button type="button"
            class="sem-tab ${t.isSummer ? 'summer-tab' : ''} ${activeSemesterTab === t.key ? 'active' : ''}"
            data-sem-tab="${escapeHtml(t.key)}"
            role="tab"
            aria-selected="${activeSemesterTab === t.key}">
            <span>${escapeHtml(t.label)}</span>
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
      badgeEl.textContent = `Toàn khóa (${appState.courses.length} môn)`;
      goalEl.textContent = `Tổng lộ trình ${appState.courses.length} học phần = ${stats.totalCredits} tín chỉ, hướng tới mốc tối thiểu ${stats.gradTarget} TC.`;
      statsEl.innerHTML = `
        <span class="focus-stat-pill">Đã qua: <strong>${stats.passedCredits} TC</strong></span>
        <span class="focus-stat-pill">Đang học: <strong>${stats.studyingCredits} TC</strong></span>
        <span class="focus-stat-pill">CPA Hệ 4: <strong>${stats.cpa4 !== null ? stats.cpa4.toFixed(2) : '--'}</strong></span>
      `;
    } else {
      const semInfo = SEMESTER_MAP.get(activeSemesterTab);
      const b = stats.bySemester[activeSemesterTab];
      badgeEl.innerHTML = `${escapeHtml(semInfo.hocKy)} &middot; ${escapeHtml(semInfo.namHoc)}`;
      goalEl.textContent = `Mục tiêu trọng tâm: ${semInfo.mucTieu}`;
      statsEl.innerHTML = `
        <span class="focus-stat-pill">${b.totalCount} môn (${b.totalCredits} TC)</span>
        <span class="focus-stat-pill">Đã qua: <strong>${b.passedCredits}/${b.totalCredits} TC</strong></span>
        <span class="focus-stat-pill">GPA kỳ: <strong>${b.gpa4 !== null ? b.gpa4.toFixed(2) : '--'}</strong></span>
      `;
    }
  }

  function renderSummerMovePanel(courses) {
    const panel = document.getElementById('summerMovePanel');
    const semMeta = SEMESTER_MAP.get(activeSemesterTab);
    const isSummer = Boolean(semMeta?.isSummer);
    panel.classList.toggle('hidden', !isSummer);
    if (!isSummer) return;

    document.getElementById('summerPanelTitle').textContent = `Chuyển nhanh môn học vượt vào ${activeSemesterTab}`;
    const picker = document.getElementById('summerCoursePicker');
    const candidates = courses.filter((c) => c.hocKy !== activeSemesterTab);
    const priorityCandidates = candidates.filter((c) => /^(LLCT|TOA|LUA|MTR|CTR|PDT)/i.test(c.maHP));
    const otherCandidates = candidates.filter((c) => !/^(LLCT|TOA|LUA|MTR|CTR|PDT)/i.test(c.maHP));

    let html = '';
    if (priorityCandidates.length > 0) {
      html += `<optgroup label="Khuyên học vượt (LLCT, Toán, Đại cương)">`;
      html += priorityCandidates.map((c) => `<option value="${c.id}">${escapeHtml(c.maHP)} — ${escapeHtml(c.tenHP)} (${c.soTC} TC · Đang ở ${c.hocKy})</option>`).join('');
      html += `</optgroup>`;
    }
    if (otherCandidates.length > 0) {
      html += `<optgroup label="Các học phần khác">`;
      html += otherCandidates.map((c) => `<option value="${c.id}">${escapeHtml(c.maHP)} — ${escapeHtml(c.tenHP)} (${c.soTC} TC · Đang ở ${c.hocKy})</option>`).join('');
      html += `</optgroup>`;
    }
    picker.innerHTML = html || '<option value="">Không có học phần nào khác</option>';
  }

  function buildElectiveSelectHtml(courseId, selectedCode) {
    const placeholder = courseId === 26 ? '-- Chọn môn Tự chọn 1 (Kỳ 4) --' : '-- Chọn môn Tự chọn 2 (Kỳ 5) --';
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

  function isRescueCourse(course) {
    return course && course.diemHe10 !== null && course.diemHe10 >= 4.0 && course.diemHe10 <= 6.4;
  }

  function computeRescueDeltaCpa(course, stats) {
    if (!isRescueCourse(course)) return 0;
    const denom = stats.gradedCredits > 0 ? stats.gradedCredits : course.soTC;
    const currGpa4 = course.gradeInfo ? course.gradeInfo.gpa4 : 0;
    return Math.max(0, ((4.0 - currGpa4) * course.soTC) / denom);
  }

  function tryImproveCourseInWhatIf(courseId) {
    const courses = getResolvedCourses();
    const course = courses.find((c) => c.id === courseId);
    if (!course || !course.gradeInfo) return;

    const improveRow = {
      id: `wi-improve-${course.id}`,
      name: `${course.maHP} — ${course.tenHP}`,
      credits: course.soTC,
      score10: 8.5,
      isImprovement: true,
      oldScore10: course.diemHe10,
      oldGpa4: course.gradeInfo.gpa4
    };

    // Giữ lại các dòng cải thiện khác nếu có, thay thế hoặc thêm mới dòng cải thiện môn này để ΔCPA khớp tuyệt đối công thức
    const existingImproves = whatIfRows.filter((r) => r.isImprovement && r.id !== improveRow.id);
    whatIfRows = [improveRow, ...existingImproves];

    switchSection('gpa');
    renderWhatIfCalculator(computeStats());
    setTimeout(() => {
      const card = document.querySelector('.whatif-card');
      card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const scoreInput = document.querySelector(`tr[data-wi-id="${improveRow.id}"] .js-wi-score`);
      if (scoreInput) {
        scoreInput.focus();
        scoreInput.select();
      }
    }, 90);
    showToast(`Đã nạp ${course.maHP} vào bảng Giả lập What-if với mức cải thiện 8.5 (A)!`, 'success');
  }

  function buildTermSelectHtml(courseId, currentHocKy, maHP) {
    const isSummer = Boolean(SEMESTER_MAP.get(currentHocKy)?.isSummer);
    const optionsHtml = SEMESTER_OVERVIEW.map((s) => {
      const label = s.isSummer ? `Kỳ ${s.hocKy}` : `${s.hocKy} (${s.namHoc})`;
      return `<option value="${escapeHtml(s.hocKy)}" ${s.hocKy === currentHocKy ? 'selected' : ''}>${escapeHtml(label)}</option>`;
    }).join('');
    return `
      <select class="term-select${isSummer ? ' is-summer' : ''}" data-select-term="${courseId}" aria-label="Chọn kỳ học môn ${escapeHtml(maHP)}" title="Đổi kỳ dự kiến học môn ${escapeHtml(maHP)}">
        ${optionsHtml}
      </select>
    `;
  }

  function renderCourseTable(courses) {
    const tbody = document.getElementById('courseTableBody');
    const emptyEl = document.getElementById('emptyCoursesState');
    const summaryEl = document.getElementById('filterResultSummary');
    const normQuery = normalizeVietnamese(searchQuery);
    const allStats = computeStats(courses);

    // Cập nhật bộ đếm nút lọc nhanh "Môn cần cứu (D, D+, C)"
    const totalRescueCount = courses.filter((c) => isRescueCourse(c)).length;
    const rescueBtn = document.getElementById('rescueFilterBtn');
    const rescueBadge = document.getElementById('rescueCountBadge');
    if (rescueBadge) rescueBadge.textContent = String(totalRescueCount);
    if (rescueBtn) {
      rescueBtn.classList.toggle('active', rescueFilterOnly);
      rescueBtn.setAttribute('aria-pressed', String(rescueFilterOnly));
    }

    const sorted = courses.slice().sort((a, b) => {
      const oa = SEMESTER_MAP.get(a.hocKy)?.order || 99;
      const ob = SEMESTER_MAP.get(b.hocKy)?.order || 99;
      return oa - ob || a.id - b.id;
    });

    const filtered = sorted.filter((c) => {
      if (activeSemesterTab !== 'all' && c.hocKy !== activeSemesterTab) return false;
      if (typeFilter !== 'all' && c.loaiHP !== typeFilter) return false;
      if (statusFilter !== 'all' && c.trangThai !== statusFilter) return false;
      if (rescueFilterOnly && !isRescueCourse(c)) return false;
      if (normQuery) {
        const haystack = normalizeVietnamese(`${c.maHP} ${c.tenHP} ${c.ghiChu} ${c.hocKy} ${c.namHoc}`);
        if (!haystack.includes(normQuery)) return false;
      }
      return true;
    });

    const filteredTC = filtered.reduce((sum, item) => sum + item.soTC, 0);
    summaryEl.textContent = rescueFilterOnly
      ? `Đang lọc Môn cần cứu (D, D+, C): ${filtered.length} học phần (${filteredTC} tín chỉ)`
      : `Hiển thị ${filtered.length} / ${courses.length} học phần (${filteredTC} tín chỉ)`;

    if (filtered.length === 0) {
      tbody.innerHTML = '';
      emptyEl.classList.remove('hidden');
      return;
    }

    emptyEl.classList.add('hidden');

    tbody.innerHTML = filtered
      .map((c, idx) => {
        const isFailed = c.gradeInfo && !c.gradeInfo.passed;
        const isRescue = isRescueCourse(c);
        const deltaCpa = isRescue ? computeRescueDeltaCpa(c, allStats) : 0;

        const rowClasses = [
          isFailed ? 'row-failed' : '',
          c.trangThai === 'Đã qua' ? 'row-passed' : '',
          c.trangThai === 'Đang học' ? 'row-studying' : '',
          c.isPrereq ? 'row-prereq' : '',
          isRescue ? 'row-rescue' : ''
        ]
          .filter(Boolean)
          .join(' ');

        const statusClass = getStatusClass(c.trangThai);
        const statusIcon = getStatusIcon(c.trangThai);
        const typeClass = c.loaiHP === 'Bắt buộc' ? 'type-bb' : 'type-tc';
        const prereqBadge = c.isPrereq ? `<span class="prereq-tag" title="Môn tiên quyết cốt lõi">Tiên quyết</span>` : '';
        const rescueTag = isRescue ? `<span class="rescue-tag" title="Điểm thuộc nhóm D, D+, C (4.0–6.4)">Cần cải thiện</span>` : '';
        const electivePicker = c.isElectiveSlot && (c.id === 26 || c.id === 32) ? buildElectiveSelectHtml(c.id, c.selectedElectiveCode) : '';
        const capstoneBreakdown =
          c.isCapstoneSlot && c.id === 44 && appState.capstoneMode === 'topics'
            ? `<div class="capstone-sub-chips">
                 <span class="capstone-sub-chip">TIN4054 (4 TC)</span>
                 <span class="capstone-sub-chip">TIN4713 (3 TC)</span>
                 <span class="capstone-sub-chip">TIN4723 (3 TC)</span>
               </div>`
            : '';

        const rescueCalloutHtml = isRescue
          ? `<div class="rescue-callout">
               <span>💡 Nếu học cải thiện môn <strong>${escapeHtml(c.maHP)}</strong> từ <strong>${c.diemHe10.toFixed(1)}</strong> lên <strong>8.5 (A)</strong>, CPA sẽ tăng thêm <strong>+${deltaCpa.toFixed(2)}</strong></span>
               <button type="button" class="btn-try-improve js-try-improve" data-id="${c.id}" title="Mở công cụ Giả lập GPA/CPA với môn này ở mức 8.5">
                 <i data-lucide="trending-up"></i><span>Thử cải thiện</span>
               </button>
             </div>`
          : '';

        const scoreVal = c.diemHe10 !== null ? c.diemHe10.toFixed(1) : '';
        const convertedHtml = c.gradeInfo
          ? `<span class="grade-pill ${c.gradeInfo.cls}">${c.gradeInfo.letter}</span>
             <span class="grade-gpa4-text">Hệ 4: ${c.gradeInfo.gpa4.toFixed(1)}</span>`
          : `<span class="grade-pill grade-empty">--</span>
             <span class="grade-gpa4-text">Hệ 4: --</span>`;

        const historyTrail =
          c.scoreHistory.length > 1
            ? `<span class="grade-history-pill" title="Lịch sử điểm (tự lấy cao nhất)">${c.scoreHistory.map((v) => v.toFixed(1)).join(' → ')}</span>`
            : '';

        const retakeBtnHtml = c.gradeInfo
          ? `<button type="button" class="row-mini-btn js-open-retake" data-id="${c.id}" title="Nhập điểm Học lại / Cải thiện">
               <i data-lucide="history"></i>
               <span>${c.scoreHistory.length > 1 ? `Lần ${c.scoreHistory.length + 1}` : 'Cải thiện'}</span>
             </button>`
          : '';

        const courseDeadlines = getActiveRemindersForCourse(c.maHP);
        const dlBadgeClass = courseDeadlines.length > 0 ? 'deadline-count-badge' : '';
        const dlLabel = courseDeadlines.length > 0 ? `Deadline (${courseDeadlines.length})` : 'Deadline';

        const isSummerCandidate = /^(LLCT|TOA)/i.test(c.maHP) && !SEMESTER_MAP.get(c.hocKy)?.isSummer;
        const summerQuickBtn = isSummerCandidate
          ? `<button type="button" class="row-mini-btn summer-quick js-quick-summer" data-id="${c.id}" title="Chuyển nhanh sang Học kỳ Hè">
               <i data-lucide="sun"></i><span>Học hè</span>
             </button>`
          : '';

        return `
          <tr class="${rowClasses}" data-course-id="${c.id}">
            <td class="col-stt">${idx + 1}</td>
            <td class="col-term">
              ${buildTermSelectHtml(c.id, c.hocKy, c.maHP)}
            </td>
            <td class="col-code">
              <span class="course-code-pill">${escapeHtml(c.maHP)}</span>
            </td>
            <td class="col-name">
              <div class="course-name-main">
                ${escapeHtml(c.tenHP)}
                ${prereqBadge}
                ${rescueTag}
              </div>
              ${electivePicker}
              ${capstoneBreakdown}
              ${rescueCalloutHtml}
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
              ${historyTrail || retakeBtnHtml ? `<div class="grade-extra-row">${historyTrail}${retakeBtnHtml}</div>` : ''}
            </td>
            <td class="col-note">
              <span class="course-note-text">${escapeHtml(c.ghiChu)}</span>
              <div class="row-action-bar">
                <button type="button" class="row-mini-btn ${dlBadgeClass} js-course-deadline" data-code="${escapeHtml(c.maHP)}" data-name="${escapeHtml(c.tenHP)}" title="Thêm Deadline bài tập / Lịch thi">
                  <i data-lucide="alarm-clock"></i><span>${dlLabel}</span>
                </button>
                ${summerQuickBtn}
                <button type="button" class="row-mini-btn js-edit-course" data-id="${c.id}" title="Chỉnh sửa học phần">
                  <i data-lucide="pencil"></i><span>Sửa</span>
                </button>
                <button type="button" class="row-mini-btn danger js-del-course" data-id="${c.id}" title="Xóa học phần">
                  <i data-lucide="trash-2"></i>
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');

    // Events on Roadmap rows
    tbody.querySelectorAll('[data-select-term]').forEach((sel) => {
      sel.addEventListener('change', () => updateCourseSemester(Number(sel.dataset.selectTerm), sel.value));
    });
    tbody.querySelectorAll('.js-try-improve').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        tryImproveCourseInWhatIf(Number(btn.dataset.id));
      });
    });
    tbody.querySelectorAll('[data-cycle-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.cycleStatus);
        updateCourseStatus(id, getNextStatus(appState.statuses[id] || 'Chưa học'));
      });
    });

    tbody.querySelectorAll('[data-select-status]').forEach((sel) => {
      sel.addEventListener('change', () => updateCourseStatus(Number(sel.dataset.selectStatus), sel.value));
    });

    tbody.querySelectorAll('[data-grade-input]').forEach((input) => {
      const cid = Number(input.dataset.gradeInput);
      input.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        e.preventDefault();
        const visibleInputs = Array.from(tbody.querySelectorAll('[data-grade-input]'));
        const curIdx = visibleInputs.indexOf(input);
        const step = e.key === 'ArrowUp' ? -1 : 1;
        const targetEl = visibleInputs[curIdx + step];
        const targetId = targetEl ? Number(targetEl.dataset.gradeInput) : cid;
        const rawNow = input.value.trim();
        const rawOrig = (input.defaultValue || '').trim();

        if (rawNow !== rawOrig) {
          skipNextGradeChangeId = cid;
          handleCourseGradeChange(cid, input.value, { focusCourseId: targetId });
          setTimeout(() => {
            if (skipNextGradeChangeId === cid) skipNextGradeChangeId = null;
          }, 0);
        } else if (targetEl) {
          targetEl.focus();
          targetEl.select();
          targetEl.scrollIntoView({ block: 'nearest' });
        }
      });

      input.addEventListener('change', () => {
        if (skipNextGradeChangeId === cid) {
          skipNextGradeChangeId = null;
          return;
        }
        handleCourseGradeChange(cid, input.value);
      });
    });

    tbody.querySelectorAll('.js-open-retake').forEach((btn) => {
      btn.addEventListener('click', () => openRetakeModal(Number(btn.dataset.id)));
    });

    tbody.querySelectorAll('.js-course-deadline').forEach((btn) => {
      btn.addEventListener('click', () => openCourseDeadlineModal(btn.dataset.code, btn.dataset.name));
    });

    tbody.querySelectorAll('.js-quick-summer').forEach((btn) => {
      btn.addEventListener('click', () => quickMoveCourseToSummer(Number(btn.dataset.id)));
    });

    tbody.querySelectorAll('.js-edit-course').forEach((btn) => {
      btn.addEventListener('click', () => openCourseModal(Number(btn.dataset.id)));
    });

    tbody.querySelectorAll('.js-del-course').forEach((btn) => {
      btn.addEventListener('click', () => deleteCourseById(Number(btn.dataset.id)));
    });

    tbody.querySelectorAll('[data-elective-slot]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const slotId = Number(sel.dataset.electiveSlot);
        const code = sel.value;
        pushUndoSnapshot(`Đổi môn ${slotId === 26 ? 'Tự chọn 1' : 'Tự chọn 2'}`);
        appState.electives[slotId] = code;
        const e1 = ELECTIVE_CATALOG.get(appState.electives[26]);
        const e2 = ELECTIVE_CATALOG.get(appState.electives[32]);
        if (e1 && e2 && e1.trackId === e2.trackId) appState.activeTrack = e1.trackId;
        else if (!e1 && !e2) appState.activeTrack = '';
        saveState();
        renderAllViews();
        if (code) {
          const picked = ELECTIVE_CATALOG.get(code);
          showToast(`Đã chọn ${picked.maHP} — ${picked.tenHP} cho ${slotId === 26 ? 'Tự chọn 1' : 'Tự chọn 2'}.`, 'success', { showUndo: true });
        }
      });
    });
  }

  function focusGradeInputById(courseId) {
    if (!courseId) return;
    const el = document.querySelector(`#courseTableBody [data-grade-input="${courseId}"]`);
    if (el) {
      el.focus();
      el.select();
      el.scrollIntoView({ block: 'nearest' });
    }
  }

  function updateCourseSemester(courseId, newHocKy) {
    const course = appState.courses.find((c) => c.id === courseId);
    const semMeta = SEMESTER_MAP.get(newHocKy);
    if (!course || !semMeta || course.hocKy === newHocKy) return;

    const label = semMeta.isSummer ? `Kỳ ${semMeta.hocKy}` : `${semMeta.hocKy} (${semMeta.namHoc})`;
    pushUndoSnapshot(`Đổi kỳ học ${course.maHP} → ${label}`);
    course.hocKy = semMeta.hocKy;
    course.namHoc = semMeta.namHoc;
    saveState();
    renderAllViews();
    showToast(`Đã chuyển ${course.maHP} sang ${label}.`, 'success', { showUndo: true });
  }

  function updateCourseStatus(courseId, newStatus) {
    const course = appState.courses.find((c) => c.id === courseId);
    if (!course || appState.statuses[courseId] === newStatus) return;
    pushUndoSnapshot(`Đổi trạng thái ${course.maHP} → ${newStatus}`);
    appState.statuses[courseId] = newStatus;
    saveState();
    syncWhatIfFromStudyingIfDefault();
    renderAllViews();
    showToast(`Đã cập nhật ${course.maHP} sang trạng thái "${newStatus}".`, newStatus === 'Đã qua' ? 'success' : 'info', { showUndo: true });
  }

  function handleCourseGradeChange(courseId, rawValue, options = {}) {
    const trimmed = String(rawValue ?? '').trim();
    const course = appState.courses.find((c) => c.id === courseId);
    if (!course) return;

    if (trimmed === '') {
      if (getEffectiveScore10(courseId) === null) {
        if (options.focusCourseId) focusGradeInputById(options.focusCourseId);
        return;
      }
      pushUndoSnapshot(`Xóa điểm ${course.maHP}`);
      appState.scores[courseId] = null;
      appState.scoreHistory[courseId] = [];
      saveState();
      renderAllViews();
      if (options.focusCourseId) focusGradeInputById(options.focusCourseId);
      showToast(`Đã xóa điểm môn ${course.maHP}.`, 'info', { showUndo: true });
      return;
    }

    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 10) {
      showToast('Điểm hệ 10 phải nằm trong khoảng từ 0.0 đến 10.0.', 'warning');
      renderRoadmap();
      if (options.focusCourseId) focusGradeInputById(courseId);
      return;
    }

    const conv = convertScore10(parsed);
    const prevScore = getEffectiveScore10(courseId);
    pushUndoSnapshot(`Sửa điểm ${course.maHP} (${prevScore !== null ? prevScore.toFixed(1) + ' → ' : ''}${conv.score10.toFixed(1)})`);

    const hist = getScoreHistory(courseId).slice();
    if (hist.length === 0) {
      hist.push(conv.score10);
    } else {
      hist[hist.length - 1] = conv.score10;
    }
    appState.scoreHistory[courseId] = hist;
    const bestScore = Math.max(...hist);
    const bestConv = convertScore10(bestScore);
    appState.scores[courseId] = bestScore;

    let toastMsg = '';
    let toastType = 'success';
    if (bestConv.passed && appState.statuses[courseId] !== 'Đã qua') {
      appState.statuses[courseId] = 'Đã qua';
      toastMsg = `${course.maHP}: ${bestConv.score10.toFixed(1)} → Điểm ${bestConv.letter} (${bestConv.gpa4.toFixed(1)}) — Tự chuyển sang "Đã qua"!`;
    } else if (!bestConv.passed) {
      if (appState.statuses[courseId] === 'Đã qua') appState.statuses[courseId] = 'Đang học';
      toastMsg = `${course.maHP}: ${bestConv.score10.toFixed(1)} → Điểm F (0.0) — Chưa qua môn, cần học lại.`;
      toastType = 'warning';
    } else {
      toastMsg = `Đã lưu điểm ${course.maHP}: ${bestConv.score10.toFixed(1)} → ${bestConv.letter} (Hệ 4: ${bestConv.gpa4.toFixed(1)}).`;
    }

    saveState();
    syncWhatIfFromStudyingIfDefault();
    renderAllViews();
    if (options.focusCourseId) focusGradeInputById(options.focusCourseId);
    showToast(toastMsg, toastType, { showUndo: true });
  }

  function quickMoveCourseToSummer(courseId, targetSummer = null) {
    const course = appState.courses.find((c) => c.id === courseId);
    if (!course) return;
    let dest = targetSummer;
    if (!dest) {
      const order = SEMESTER_MAP.get(course.hocKy)?.order || 2;
      dest = order <= 3 ? 'Hè Năm 1' : order <= 5 ? 'Hè Năm 2' : 'Hè Năm 3';
    }
    pushUndoSnapshot(`Chuyển ${course.maHP} sang ${dest}`);
    course.hocKy = dest;
    course.namHoc = SEMESTER_MAP.get(dest)?.namHoc || course.namHoc;
    saveState();
    renderAllViews();
    showToast(`Đã chuyển ${course.maHP} (${course.tenHP}) sang ${dest}!`, 'success', { showUndo: true });
  }

  // Modal Học lại / Học cải thiện điểm
  function openRetakeModal(courseId) {
    const course = getResolvedCourses().find((c) => c.id === courseId);
    if (!course) return;

    document.getElementById('retakeCourseId').value = String(courseId);
    document.getElementById('retakeModalTitle').textContent = `Học lại / Cải thiện: ${course.maHP}`;
    document.getElementById('retakeModalSubtitle').textContent = `${course.tenHP} (${course.soTC} TC) — Tự động lấy điểm cao nhất tính CPA`;
    document.getElementById('retakeNewScoreInput').value = '';

    renderRetakeModalBody(courseId);
    document.getElementById('retakeModalBackdrop').classList.remove('hidden');
    refreshIcons();
  }

  function renderRetakeModalBody(courseId) {
    const course = getResolvedCourses().find((c) => c.id === courseId);
    if (!course) return;
    const stats = computeStats();
    const hist = course.scoreHistory;
    const bestVal = hist.length > 0 ? Math.max(...hist) : null;

    // Kiểm tra cảnh báo quy chế tín chỉ
    const warnBox = document.getElementById('retakeRegWarning');
    const warnings = [];
    if (stats.totalCreditsOk && !stats.creditStructureOk) {
      const missParts = [];
      if (stats.mandatoryMissing > 0) missParts.push(`${stats.mandatoryMissing} TC Bắt buộc`);
      if (stats.electiveMissing > 0) missParts.push(`${stats.electiveMissing} TC Tự chọn & TN`);
      if (stats.unpassedPrereqs.length > 0) missParts.push(`${stats.unpassedPrereqs.length} môn tiên quyết cốt lõi`);
      items.push({
        id: `acad-credit-structure-${stats.mandatoryMissing}-${stats.electiveMissing}-${stats.unpassedPrereqs.length}`,
        category: 'academic',
        priority: 92,
        title: `Đủ ${stats.gradTarget} TC tổng nhưng thiếu cơ cấu Bắt buộc / Tự chọn`,
        desc: `Còn thiếu: ${missParts.join(', ')}. Hoàn tất đủ cơ cấu mới đạt điều kiện xét tốt nghiệp.`,
        timeText: 'Chưa đủ cơ cấu TN',
        targetSection: 'dashboard'
      });
    }

    if (stats.retakeRatioPercent > 5) {
      warnings.push(
        `<strong>Cảnh báo giới hạn 5%:</strong> Tổng tín chỉ học lại/cải thiện hiện là <strong>${stats.retakeCredits} TC (${stats.retakeRatioPercent.toFixed(1)}%)</strong>, vượt quá 5% tổng tín chỉ (${stats.gradTarget} TC). Theo quy chế tín chỉ, hạng tốt nghiệp Giỏi / Xuất sắc sẽ bị giảm 1 bậc!`
      );
    }
    if (hist.length >= 2) {
      warnings.push(`Môn này đã ghi nhận <strong>${hist.length} lần học</strong>. Hầu hết quy chế tín chỉ khuyến nghị chỉ học cải thiện tối đa 1 lần cho môn điểm dưới B.`);
    }
    if (bestVal !== null && bestVal >= 8.0) {
      warnings.push(`Điểm cao nhất hiện tại đã là <strong>${bestVal.toFixed(1)} (${convertScore10(bestVal).letter})</strong> — thường chỉ nên đăng ký cải thiện cho các môn điểm D, D+, C hoặc C+.`);
    }

    if (warnings.length > 0) {
      warnBox.innerHTML = warnings.join('<br>');
      warnBox.classList.remove('hidden');
      warnBox.classList.toggle('danger', stats.retakeRatioPercent > 5);
    } else {
      warnBox.classList.add('hidden');
    }

    const listEl = document.getElementById('retakeAttemptList');
    if (hist.length === 0) {
      listEl.innerHTML = '<p style="font-size:0.82rem;color:var(--text-muted);">Chưa có điểm nào cho học phần này.</p>';
    } else {
      listEl.innerHTML = hist
        .map((score, i) => {
          const conv = convertScore10(score);
          const isBest = score === bestVal;
          return `
            <div class="retake-attempt-row ${isBest ? 'best' : ''}">
              <div>
                <strong>Lần ${i + 1}: ${score.toFixed(1)}</strong>
                <span class="grade-pill ${conv.cls}" style="margin-left:6px;">${conv.letter} (${conv.gpa4.toFixed(1)})</span>
                ${isBest ? '<span class="chip chip-emerald" style="margin-left:6px;padding:1px 7px;font-size:0.69rem;">Cao nhất (Tính CPA)</span>' : ''}
              </div>
              <button type="button" class="whatif-del-btn js-del-attempt" data-idx="${i}" title="Xóa lần điểm này" aria-label="Xóa lần điểm">
                <i data-lucide="trash-2"></i>
              </button>
            </div>
          `;
        })
        .join('');

      listEl.querySelectorAll('.js-del-attempt').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.idx);
          pushUndoSnapshot(`Xóa lần điểm ${idx + 1} môn ${course.maHP}`);
          const updated = getScoreHistory(courseId).filter((_, i) => i !== idx);
          appState.scoreHistory[courseId] = updated;
          appState.scores[courseId] = updated.length > 0 ? Math.max(...updated) : null;
          if (appState.scores[courseId] !== null && appState.scores[courseId] < 4.0 && appState.statuses[courseId] === 'Đã qua') {
            appState.statuses[courseId] = 'Đang học';
          }
          saveState();
          renderAllViews();
          renderRetakeModalBody(courseId);
          showToast('Đã xóa lần điểm khỏi lịch sử.', 'info', { showUndo: true });
        });
      });
    }
    refreshIcons();
  }

  function closeRetakeModal() {
    document.getElementById('retakeModalBackdrop').classList.add('hidden');
  }

  // Modal CRUD Thêm / Sửa học phần
  function openCourseModal(courseId = null) {
    const isEdit = courseId !== null;
    const course = isEdit ? appState.courses.find((c) => c.id === courseId) : null;

    document.getElementById('courseModalTitle').textContent = isEdit ? `Chỉnh sửa học phần ${course.maHP}` : 'Thêm học phần mới';
    document.getElementById('courseEditId').value = isEdit ? String(course.id) : '';
    document.getElementById('deleteCourseModalBtn').classList.toggle('hidden', !isEdit);

    document.getElementById('courseCodeInput').value = course ? course.maHP : '';
    document.getElementById('courseNameInput').value = course ? course.tenHP : '';
    document.getElementById('courseCreditsInput').value = course ? String(course.soTC) : '3';
    document.getElementById('courseSemesterSelect').value = course ? course.hocKy : activeSemesterTab !== 'all' ? activeSemesterTab : 'Kỳ 1';
    document.getElementById('courseTypeSelect').value = course ? course.loaiHP : 'Bắt buộc';
    document.getElementById('courseNoteInput').value = course ? course.ghiChu : '';

    document.getElementById('courseModalBackdrop').classList.remove('hidden');
    refreshIcons();
  }

  function closeCourseModal() {
    document.getElementById('courseModalBackdrop').classList.add('hidden');
  }

  function deleteCourseById(courseId) {
    const course = appState.courses.find((c) => c.id === courseId);
    if (!course) return;
    if (!window.confirm(`Bạn có chắc muốn xóa học phần "${course.maHP} — ${course.tenHP}" khỏi lộ trình hiện tại?`)) return;

    pushUndoSnapshot(`Xóa học phần ${course.maHP}`);
    appState.courses = appState.courses.filter((c) => c.id !== courseId);
    delete appState.statuses[courseId];
    delete appState.scores[courseId];
    delete appState.scoreHistory[courseId];
    saveState();
    renderAllViews();
    showToast(`Đã xóa học phần ${course.maHP} khỏi lộ trình.`, 'info', { showUndo: true });
  }

  function fillSampleKy1Grades() {
    pushUndoSnapshot('Điền điểm mẫu Kỳ 1');
    Object.entries(SAMPLE_KY1_SCORES).forEach(([idStr, score]) => {
      const id = Number(idStr);
      if (appState.courses.some((c) => c.id === id)) {
        appState.scores[id] = score;
        appState.scoreHistory[id] = [score];
        appState.statuses[id] = 'Đã qua';
      }
    });
    const ky2Courses = appState.courses.filter((c) => c.hocKy === 'Kỳ 2');
    if (ky2Courses.length > 0 && ky2Courses.every((c) => appState.statuses[c.id] === 'Chưa học')) {
      ky2Courses.slice(0, 5).forEach((c) => {
        appState.statuses[c.id] = 'Đang học';
      });
    }
    saveState();
    syncWhatIfFromStudying(true);
    renderAllViews();
    showToast('Đã nạp điểm mẫu Kỳ 1 & chuyển các môn Kỳ 2 sang "Đang học"!', 'success', { showUndo: true });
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
        { id: 'wi-custom-1', name: 'Môn dự kiến 1 (VD: TIN3084)', credits: 4, score10: 8.5 },
        { id: 'wi-custom-2', name: 'Môn dự kiến 2 (VD: TIN3073)', credits: 3, score10: 8.0 }
      ];
    }
  }

  function syncWhatIfFromStudyingIfDefault() {
    if (whatIfRows.length === 0) syncWhatIfFromStudying(true);
  }

  function renderGpaModule() {
    const courses = getResolvedCourses();
    const stats = computeStats(courses);

    const cpa4El = document.getElementById('gpaSummaryCpa4');
    const rankEl = document.getElementById('gpaSummaryRank');
    const creditsSubEl = document.getElementById('gpaSummaryCreditsSub');
    const cpa10El = document.getElementById('gpaSummaryCpa10');

    if (stats.gradedCredits > 0 && stats.cpa4 !== null) {
      cpa4El.textContent = stats.cpa4.toFixed(2);
      rankEl.textContent = stats.rank.label;
      rankEl.className = `rank-pill ${stats.rank.cls}`;
      creditsSubEl.textContent = `Dựa trên ${stats.gradedCredits} TC (${stats.gradedCourseCount} môn · lấy điểm cao nhất)`;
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

    const semTbody = document.getElementById('semesterGpaTableBody');
    const activeSems = getActiveChartSemesters(stats);
    const semRowsHtml = activeSems
      .map((s) => {
        const b = stats.bySemester[s.hocKy];
        const rank = getAcademicRank(b.gpa4);
        return `
          <tr>
            <td><strong>${s.isSummer ? '☀ ' : ''}${escapeHtml(s.hocKy)}</strong> <span style="color:var(--text-muted);font-size:0.75rem;">(${s.namHoc})</span></td>
            <td>${b.gradedCount} / ${b.totalCount}</td>
            <td>${b.gradedCredits} / ${b.totalCredits} TC</td>
            <td><strong>${b.gpa10 !== null ? b.gpa10.toFixed(2) : '--'}</strong></td>
            <td><strong>${b.gpa4 !== null ? b.gpa4.toFixed(2) : '--'}</strong></td>
            <td><span class="rank-pill ${rank.cls}">${rank.label}</span></td>
          </tr>
        `;
      })
      .join('');

    const totalRowHtml = `
      <tr style="background:var(--husc-tint);font-weight:700;">
        <td><strong>TOÀN KHÓA (CPA)</strong></td>
        <td>${stats.gradedCourseCount} / ${courses.length}</td>
        <td>${stats.gradedCredits} TC</td>
        <td><strong>${stats.cpa10 !== null ? stats.cpa10.toFixed(2) : '--'}</strong></td>
        <td><strong>${stats.cpa4 !== null ? stats.cpa4.toFixed(2) : '--'}</strong></td>
        <td><span class="rank-pill ${stats.rank.cls}">${stats.rank.label}</span></td>
      </tr>
    `;
    semTbody.innerHTML = semRowsHtml + totalRowHtml;

    const remInput = document.getElementById('targetRemainingCreditsInput');
    const defaultRem = Math.max(1, stats.gradTarget - stats.gradedCredits);
    if (!targetRemainingOverridden) remInput.value = String(defaultRem);
    document.getElementById('targetRemainingHint').textContent = `Gợi ý theo mốc ${stats.gradTarget} TC: còn ${defaultRem} TC chưa có điểm`;
    renderTargetCpaResult(stats);

    syncWhatIfFromStudyingIfDefault();
    renderWhatIfCalculator(stats);
  }

  function renderTargetCpaResult(stats = computeStats()) {
    const targetInput = document.getElementById('targetCpaInput');
    const remInput = document.getElementById('targetRemainingCreditsInput');
    const box = document.getElementById('targetCpaResultBox');

    const targetCpa = Math.min(4.0, Math.max(2.0, Number(targetInput.value) || 3.2));
    const remCredits = Math.max(1, Math.min(180, Math.round(Number(remInput.value) || 1)));

    const totalPlannedCredits = stats.gradedCredits + remCredits;
    const neededRemQP = targetCpa * totalPlannedCredits - stats.qualityPoints4;
    const requiredAvgGpa4 = neededRemQP / remCredits;

    box.classList.remove('achieved', 'infeasible');
    if (requiredAvgGpa4 <= 0) {
      box.classList.add('achieved');
      box.innerHTML = `
        <div><strong>Mục tiêu CPA ${targetCpa.toFixed(2)}:</strong></div>
        <div class="target-big-num">Đã vượt mốc an toàn!</div>
        <p>Với điểm tích lũy hiện tại (<strong>${stats.cpa4 !== null ? stats.cpa4.toFixed(2) : '--'}</strong>), bạn đã tạo khoảng đệm rất lớn.</p>
      `;
      return;
    }

    if (requiredAvgGpa4 > 4.0) {
      box.classList.add('infeasible');
      const maxReachable = (stats.qualityPoints4 + remCredits * 4.0) / totalPlannedCredits;
      const improveHint =
        stats.lowGradeCourses.length > 0
          ? ` Hãy dùng tính năng <strong>Học lại / Cải thiện</strong> cho các môn điểm thấp (${stats.lowGradeCourses.map((c) => c.maHP).join(', ')})!`
          : ' Hãy tăng số tín chỉ dự kiến hoặc cải thiện các môn dưới B+.';
      box.innerHTML = `
        <div><strong>Không thể đạt CPA ${targetCpa.toFixed(2)} chỉ với ${remCredits} TC mới</strong></div>
        <div class="target-big-num">Cần ${requiredAvgGpa4.toFixed(2)} / 4.0 (&gt; 4.00)</div>
        <p>Kể cả đạt toàn bộ <strong>A (4.0)</strong>, CPA tối đa là <strong>${maxReachable.toFixed(2)}</strong>.${improveHint}</p>
      `;
      return;
    }

    const eqRank = getAcademicRank(targetCpa).label;
    box.innerHTML = `
      <div>Để đạt <strong>CPA ${targetCpa.toFixed(2)} (Bằng ${eqRank})</strong> với ${remCredits} TC sắp tới:</div>
      <div class="target-big-num">Tối thiểu ${requiredAvgGpa4.toFixed(2)} / 4.0</div>
      <p>Bạn cần duy trì trung bình <strong>${describeRequiredGpa4(requiredAvgGpa4)}</strong> cho <strong>${remCredits} tín chỉ</strong> học tiếp.</p>
    `;
  }

  function renderWhatIfCalculator(stats = computeStats()) {
    const tbody = document.getElementById('whatIfTableBody');
    const resultPanel = document.getElementById('whatIfResultPanel');

    if (whatIfRows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:20px;">Chưa có dòng giả lập nào. Nhấn <strong>"Thêm môn giả lập"</strong>.</td></tr>`;
    } else {
      tbody.innerHTML = whatIfRows
        .map((row) => {
          const conv = convertScore10(row.score10);
          const convHtml = conv
            ? `<span class="grade-pill ${conv.cls}">${conv.letter}</span> <span class="privacy-sensitive" style="font-size:0.76rem;color:var(--text-muted);">(${conv.gpa4.toFixed(1)})</span>`
            : '<span class="grade-pill grade-empty">--</span>';
          const improveTag = row.isImprovement && row.oldScore10 !== undefined
            ? `<span class="wi-improve-pill privacy-sensitive">Cải thiện từ ${Number(row.oldScore10).toFixed(1)} (${convertScore10(row.oldScore10)?.letter || '--'})</span>`
            : '';
          return `
            <tr data-wi-id="${row.id}">
              <td>
                <input type="text" class="whatif-input js-wi-name" value="${escapeHtml(row.name)}" placeholder="Tên học phần..." />
                ${improveTag}
              </td>
              <td><input type="number" class="whatif-input whatif-num js-wi-credits" min="1" max="10" step="1" value="${row.credits}" /></td>
              <td><input type="number" class="whatif-input whatif-num js-wi-score" min="0" max="10" step="0.1" value="${row.score10 !== null && row.score10 !== '' ? row.score10 : ''}" placeholder="0-10" /></td>
              <td>${convHtml}</td>
              <td style="text-align:center;"><button type="button" class="whatif-del-btn js-wi-del" aria-label="Xóa dòng"><i data-lucide="x"></i></button></td>
            </tr>
          `;
        })
        .join('');

      tbody.querySelectorAll('tr[data-wi-id]').forEach((tr) => {
        const rowId = tr.dataset.wiId;
        const rowObj = whatIfRows.find((r) => r.id === rowId);
        if (!rowObj) return;
        tr.querySelector('.js-wi-name').addEventListener('input', (e) => { rowObj.name = e.target.value; });
        tr.querySelector('.js-wi-credits').addEventListener('change', (e) => {
          rowObj.credits = Math.max(1, Math.min(10, Math.round(Number(e.target.value) || 3)));
          renderWhatIfCalculator(computeStats());
        });
        tr.querySelector('.js-wi-score').addEventListener('change', (e) => {
          const v = String(e.target.value).trim();
          rowObj.score10 = v === '' ? '' : convertScore10(v)?.score10 ?? 0;
          renderWhatIfCalculator(computeStats());
        });
        tr.querySelector('.js-wi-del').addEventListener('click', () => {
          whatIfRows = whatIfRows.filter((r) => r.id !== rowId);
          renderWhatIfCalculator(computeStats());
        });
      });
    }

    let simCredits = 0;
    let simQp4 = 0;
    let simQp10 = 0;
    let newAddCredits = 0;
    let deltaQp4 = 0;
    let deltaQp10 = 0;

    whatIfRows.forEach((r) => {
      const conv = convertScore10(r.score10);
      const tc = Number(r.credits) || 0;
      if (conv && tc > 0) {
        simCredits += tc;
        simQp4 += conv.gpa4 * tc;
        simQp10 += conv.score10 * tc;

        if (r.isImprovement && r.oldGpa4 !== undefined && stats.gradedCredits > 0) {
          // Học cải thiện: giữ nguyên tổng tín chỉ đã tích lũy, thay điểm hệ 4 & hệ 10 nếu cao hơn
          deltaQp4 += (Math.max(conv.gpa4, Number(r.oldGpa4)) - Number(r.oldGpa4)) * tc;
          deltaQp10 += (Math.max(conv.score10, Number(r.oldScore10)) - Number(r.oldScore10)) * tc;
        } else {
          newAddCredits += tc;
          deltaQp4 += conv.gpa4 * tc;
          deltaQp10 += conv.score10 * tc;
        }
      }
    });

    const simGpa4 = simCredits > 0 ? simQp4 / simCredits : null;
    const simGpa10 = simCredits > 0 ? simQp10 / simCredits : null;
    const newTotalCredits = stats.gradedCredits + newAddCredits;
    const newCpa4 = newTotalCredits > 0 ? (stats.qualityPoints4 + deltaQp4) / newTotalCredits : null;
    const newCpa10 = newTotalCredits > 0 ? (stats.qualityPoints10 + deltaQp10) / newTotalCredits : null;

    let deltaHtml = '<span class="delta-badge delta-flat">Mới</span>';
    if (stats.cpa4 !== null && newCpa4 !== null) {
      const diff = newCpa4 - stats.cpa4;
      deltaHtml = Math.abs(diff) < 0.005 ? '<span class="delta-badge delta-flat">0.00</span>' : diff > 0 ? `<span class="delta-badge delta-up">+${diff.toFixed(2)}</span>` : `<span class="delta-badge delta-down">${diff.toFixed(2)}</span>`;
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
    `;
    refreshIcons();
  }

  /* ========================================================================
     9. RENDER MODULE 4: TKB THEO TUẦN, XUẤT EXCEL (.XLSX) & DEADLINE MÔN
     ======================================================================== */

  function getTodayDayNum(now = new Date()) {
    const d = now.getDay();
    return d === 0 ? 8 : d + 1;
  }

  function formatMinutesSpan(totalMins) {
    const mins = Math.max(1, Math.round(totalMins));
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h > 0 && m > 0) return `${h} giờ ${m} phút`;
    if (h > 0) return `${h} giờ`;
    return `${m} phút`;
  }

  function getTodayClassStatus(item, now = new Date()) {
    const nowMins = now.getHours() * 60 + now.getMinutes();
    const startP = PERIOD_TIMES[item.startPeriod];
    const endP = PERIOD_TIMES[item.endPeriod];
    const startM = startP ? parseHHMMToMinutes(startP.start) : 0;
    const endM = endP ? parseHHMMToMinutes(endP.end) : 0;
    const roomLabel = item.room ? `Phòng ${item.room}` : 'chưa ghi phòng';

    if (nowMins >= startM && nowMins <= endM) {
      return {
        state: 'live',
        badge: 'Đang học',
        diffMins: endM - nowMins,
        countdown: `Đang diễn ra (còn ${formatMinutesSpan(endM - nowMins)} kết thúc) — ${roomLabel}`
      };
    }
    if (nowMins < startM) {
      const diff = startM - nowMins;
      return {
        state: 'upcoming',
        badge: diff <= 30 ? 'Sắp vào học' : 'Sắp tới',
        diffMins: diff,
        countdown: `Còn ${formatMinutesSpan(diff)} nữa vào Tiết ${item.startPeriod} — ${roomLabel}`
      };
    }
    return {
      state: 'done',
      badge: 'Đã xong',
      diffMins: Infinity,
      countdown: `Đã kết thúc lúc ${endP ? endP.end : '--:--'} — ${roomLabel}`
    };
  }

  function getNearestExamBadgeForScheduleItem(ev, now = new Date()) {
    const codeKey = (ev.maHP || '').trim().toUpperCase();
    const nameKey = (ev.tenHP || '').trim().toUpperCase();
    const matched = appState.reminders.filter((r) => {
      if (r.done) return false;
      const rc = (r.courseCode || '').trim().toUpperCase();
      const rn = (r.courseName || '').trim().toUpperCase();
      return (codeKey && rc === codeKey) || (!codeKey && nameKey && (rc === nameKey || rn === nameKey));
    });
    if (matched.length === 0) return null;

    // Ưu tiên lịch thi Giữa kỳ / Cuối kỳ gần nhất; nếu chưa có thì hiển thị hạn bài tập gần nhất
    const exams = matched.filter((r) => r.type === 'midterm' || r.type === 'final');
    const pool = (exams.length > 0 ? exams : matched)
      .slice()
      .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());
    const top = pool[0];
    const due = new Date(top.dueAt);
    if (Number.isNaN(due.getTime())) return null;

    const diffMs = due.getTime() - now.getTime();
    const suffix = top.type === 'midterm' ? 'thi GK' : top.type === 'final' ? 'thi CK' : top.type === 'assignment' ? 'hạn BT' : 'hạn';

    if (diffMs < 0) {
      return { text: `Đã quá ${suffix}`, cls: 'overdue', title: `${top.title} (${formatDateTimeVi(top.dueAt)})`, count: matched.length };
    }
    const totalHours = diffMs / (1000 * 60 * 60);
    const daysCeil = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    const isUrgent = diffMs <= 3 * 24 * 60 * 60 * 1000; // <= 3 ngày -> đỏ

    let label = '';
    if (totalHours < 1) {
      const mins = Math.max(1, Math.round(diffMs / 60000));
      label = `Còn ${mins} phút ${suffix}`;
    } else if (totalHours < 24) {
      label = `Còn ${Math.ceil(totalHours)} giờ ${suffix}`;
    } else {
      label = `Còn ${daysCeil} ngày ${suffix}`;
    }
    return {
      text: label,
      cls: isUrgent ? 'urgent' : 'normal',
      title: `${top.title} — ${formatDateTimeVi(top.dueAt)}`,
      count: matched.length
    };
  }

  function renderTodayWidgets(now = new Date()) {
    const todayNum = getTodayDayNum(now);
    const todayName = DAY_LABELS[todayNum];
    const dateStr = now.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const clockStr = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

    const todayItems = appState.timetable
      .filter((ev) => ev.day === todayNum && isItemActiveInWeek(ev, activeTimetableWeek))
      .sort((a, b) => a.startPeriod - b.startPeriod);

    let firstUpcomingId = null;
    const enriched = todayItems.map((ev) => {
      const status = getTodayClassStatus(ev, now);
      if (status.state === 'upcoming' && !firstUpcomingId) firstUpcomingId = ev.id;
      return { ev, status };
    });

    const buildBodyHtml = (isCompact) => {
      const headerHtml = `
        <div class="today-header">
          <div class="today-title-group">
            <span class="today-icon-badge"><i data-lucide="calendar-check-2"></i></span>
            <div>
              <h2>Hôm nay học gì? (${todayName}, ${dateStr})</h2>
              <p>${
                enriched.length > 0
                  ? `Có <strong>${enriched.length} buổi học</strong> theo lịch hôm nay · Cập nhật lúc ${clockStr}`
                  : `Không có lớp học trên TKB hôm nay · Cập nhật lúc ${clockStr}`
              }</p>
            </div>
          </div>
          <div class="today-header-right">
            <span class="chip chip-blue">${todayName} · ${clockStr}</span>
            ${
              isCompact
                ? `<button type="button" class="btn btn-secondary btn-sm js-today-open-tt">
                     <i data-lucide="calendar-days"></i><span>Mở TKB</span>
                   </button>`
                : `<button type="button" class="btn btn-secondary btn-sm js-today-add-class" data-day="${todayNum}">
                     <i data-lucide="plus"></i><span>Thêm lịch hôm nay</span>
                   </button>`
            }
          </div>
        </div>
      `;

      if (enriched.length === 0) {
        return `
          ${headerHtml}
          <div class="today-empty">
            <span>Hôm nay (${todayName}) bạn chưa có buổi học nào${appState.timetable.length === 0 ? ' — hãy bấm "Tạo TKB mẫu Kỳ 1" hoặc tự thêm lịch học.' : ' — thời gian lý tưởng để ôn tập hoặc làm đồ án!'}</span>
            ${
              appState.timetable.length === 0
                ? `<button type="button" class="btn btn-primary btn-sm js-today-load-sample">
                     <i data-lucide="sparkles"></i><span>Tạo TKB mẫu Kỳ 1</span>
                   </button>`
                : ''
            }
          </div>
        `;
      }

      const itemsHtml = enriched
        .map(({ ev, status }) => {
          const isNext = ev.id === firstUpcomingId;
          const cardCls = status.state === 'live' ? 'is-live' : isNext ? 'is-next' : status.state === 'done' ? 'is-done' : '';
          const timeStr = getPeriodTimeRange(ev.startPeriod, ev.endPeriod);
          const examBadge = getNearestExamBadgeForScheduleItem(ev, now);
          return `
            <div class="today-class-item ${cardCls}">
              <div class="today-item-top">
                <span class="today-item-period">Tiết ${ev.startPeriod}–${ev.endPeriod} (${timeStr})</span>
                <span class="today-state-pill ${status.state}">${status.badge}</span>
              </div>
              <div class="today-item-name">${ev.maHP ? `<code>${escapeHtml(ev.maHP)}</code> ` : ''}${escapeHtml(ev.tenHP)}</div>
              <div class="today-countdown-line">
                <span>⏱ ${escapeHtml(status.countdown)}</span>
              </div>
              ${
                examBadge
                  ? `<div><button type="button" class="tt-exam-badge ${examBadge.cls} js-today-exam" data-code="${escapeHtml(ev.maHP || ev.tenHP)}" data-name="${escapeHtml(ev.tenHP)}" title="${escapeHtml(examBadge.title)}"><i data-lucide="alarm-clock"></i><span>${escapeHtml(examBadge.text)}</span></button></div>`
                  : ''
              }
            </div>
          `;
        })
        .join('');

      return `${headerHtml}<div class="today-list">${itemsHtml}</div>`;
    };

    const bindWidgetActions = (container) => {
      if (!container) return;
      container.querySelector('.js-today-open-tt')?.addEventListener('click', () => switchSection('timetable'));
      container.querySelector('.js-today-add-class')?.addEventListener('click', () => openScheduleModal({ day: todayNum, startPeriod: 1, endPeriod: 3 }));
      container.querySelector('.js-today-load-sample')?.addEventListener('click', loadSampleKy1Timetable);
      container.querySelectorAll('.js-today-exam').forEach((btn) => {
        btn.addEventListener('click', () => openCourseDeadlineModal(btn.dataset.code, btn.dataset.name, 'midterm'));
      });
    };

    const ttWidget = document.getElementById('timetableTodayWidget');
    if (ttWidget) {
      ttWidget.innerHTML = buildBodyHtml(false);
      bindWidgetActions(ttWidget);
    }

    const dashWidget = document.getElementById('dashboardTodayWidget');
    if (dashWidget) {
      dashWidget.innerHTML = buildBodyHtml(true);
      bindWidgetActions(dashWidget);
    }
  }

  function populateWeekFilterSelect() {
    const sel = document.getElementById('timetableWeekFilter');
    if (!sel) return;
    let html = '<option value="all">Tất cả các tuần (Tuần 1–15)</option>';
    for (let w = 1; w <= 15; w += 1) {
      html += `<option value="${w}">Tuần thứ ${w} (${w % 2 === 0 ? 'Chẵn' : 'Lẻ'})</option>`;
    }
    sel.innerHTML = html;
    sel.value = String(activeTimetableWeek);
  }

  function renderTimetable() {
    const now = new Date();
    const todayNum = getTodayDayNum(now);
    const filteredList = appState.timetable.filter((ev) => isItemActiveInWeek(ev, activeTimetableWeek));
    const ttStats = computeTimetableStats(filteredList);
    const allStats = computeTimetableStats(appState.timetable);

    renderTodayWidgets(now);

    // Highlight cột ngày hôm nay trên phần tiêu đề lưới TKB
    document.querySelectorAll('#timetableGrid thead th[data-day-col]').forEach((th) => {
      const colDay = Number(th.dataset.dayCol);
      const isToday = colDay === todayNum;
      th.classList.toggle('tt-today-col', isToday);
      th.innerHTML = `${DAY_LABELS[colDay]}${isToday ? '<span class="tt-today-pill">Hôm nay</span>' : ''}`;
    });

    const badge = document.getElementById('ttActiveWeekBadge');
    if (badge) {
      badge.textContent =
        activeTimetableWeek === 'all'
          ? 'Đang xem: Cả học kỳ (Tuần 1–15)'
          : `Đang xem: Tuần thứ ${activeTimetableWeek} (${Number(activeTimetableWeek) % 2 === 0 ? 'Tuần chẵn' : 'Tuần lẻ'})`;
    }

    const busiestLabel = ttStats.busiestDay ? `${DAY_LABELS[ttStats.busiestDay]} (${ttStats.maxDayPeriods} tiết)` : 'Trống lịch';
    const hasConflict = allStats.conflicts.length > 0;

    document.getElementById('timetableSummaryStrip').innerHTML = `
      <div class="tt-stat-card">
        <span class="tt-stat-icon"><i data-lucide="calendar-clock"></i></span>
        <div>
          <div class="tt-stat-label">${activeTimetableWeek === 'all' ? 'Tổng buổi / tiết' : `Lịch Tuần ${activeTimetableWeek}`}</div>
          <div class="tt-stat-val">${ttStats.totalSessions} buổi (${ttStats.totalPeriods} tiết)</div>
        </div>
      </div>
      <div class="tt-stat-card">
        <span class="tt-stat-icon"><i data-lucide="book-open"></i></span>
        <div>
          <div class="tt-stat-label">Số môn hiển thị</div>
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
          <div class="tt-stat-label">Kiểm tra trùng (Thứ·Tiết·Tuần)</div>
          <div class="tt-stat-val">${hasConflict ? `${allStats.conflicts.length} cặp trùng!` : 'Không trùng lịch'}</div>
        </div>
      </div>
    `;

    const conflictBanner = document.getElementById('timetableConflictBanner');
    conflictBanner.classList.toggle('hidden', !hasConflict);
    if (hasConflict) {
      document.getElementById('timetableConflictDetails').textContent = allStats.conflicts
        .map(([a, b]) => `${DAY_LABELS[a.day]}: "${a.maHP || a.tenHP}" (T${a.startPeriod}–${a.endPeriod}, ${formatWeekShort(a)}) trùng "${b.maHP || b.tenHP}" (T${b.startPeriod}–${b.endPeriod}, ${formatWeekShort(b)})`)
        .join(' | ');
    }

    // Xác định tiết sắp học kế tiếp hôm nay để đánh dấu nổi bật trên lưới
    let nextTodayUpcomingId = null;
    filteredList
      .filter((ev) => ev.day === todayNum)
      .sort((a, b) => a.startPeriod - b.startPeriod)
      .forEach((ev) => {
        if (!nextTodayUpcomingId && getTodayClassStatus(ev, now).state === 'upcoming') {
          nextTodayUpcomingId = ev.id;
        }
      });

    const tbody = document.getElementById('timetableGridBody');
    const days = [2, 3, 4, 5, 6, 7, 8];

    tbody.innerHTML = TIMETABLE_SESSIONS.map((session) => {
      const dayCellsHtml = days
        .map((day) => {
          const isTodayCol = day === todayNum;
          const cellCls = `tt-cell${isTodayCol ? ' tt-today-col' : ''}`;
          const items = filteredList
            .filter((item) => item.day === day && item.startPeriod >= session.min && item.startPeriod <= session.max)
            .sort((a, b) => a.startPeriod - b.startPeriod);

          if (items.length === 0) {
            return `
              <td class="${cellCls}" data-day="${day}" data-session="${session.key}">
                <button type="button" class="tt-empty-slot" data-quick-add-day="${day}" data-quick-add-start="${session.min}" title="Thêm lịch vào ${DAY_LABELS[day]} (${session.label}) hoặc kéo-thả thẻ môn vào đây">
                  + Thêm lịch
                </button>
              </td>
            `;
          }

          const cardsHtml = items
            .map((ev) => {
              const isConf = allStats.conflictIds.has(ev.id);
              const timeStr = getPeriodTimeRange(ev.startPeriod, ev.endPeriod);
              const examBadge = getNearestExamBadgeForScheduleItem(ev, now);
              const todayState = isTodayCol ? getTodayClassStatus(ev, now) : null;
              const isLiveNow = todayState && todayState.state === 'live';
              const isUpcomingNext = ev.id === nextTodayUpcomingId;

              const liveStripHtml = isLiveNow
                ? `<div class="tt-live-strip live">● Đang học</div>`
                : isUpcomingNext
                  ? `<div class="tt-live-strip upcoming">⏱ Còn ${formatMinutesSpan(todayState.diffMins)}</div>`
                  : '';

              const examBadgeHtml = examBadge
                ? `<button type="button" class="tt-exam-badge ${examBadge.cls} js-tt-deadline" data-code="${escapeHtml(ev.maHP || ev.tenHP)}" data-name="${escapeHtml(ev.tenHP)}" title="${escapeHtml(examBadge.title)}">
                     <i data-lucide="alarm-clock"></i><span>${escapeHtml(examBadge.text)}</span>
                   </button>`
                : '';

              return `
                <div class="tt-event-card tt-color-${ev.color} ${isConf ? 'tt-conflict' : ''} ${isLiveNow ? 'tt-live-now' : ''} ${isUpcomingNext ? 'tt-upcoming-soon' : ''}" data-edit-tt="${ev.id}" draggable="true" title="Kéo-thả sang ô khác để đổi lịch nhanh">
                  ${liveStripHtml}
                  <div class="tt-event-top">
                    <span class="tt-event-period">Tiết ${ev.startPeriod}–${ev.endPeriod}</span>
                    <div class="tt-event-actions">
                      <button type="button" class="tt-mini-btn dup js-tt-dup" data-id="${ev.id}" title="Nhân bản buổi học (đổi thứ / phòng)" aria-label="Nhân bản lịch học">
                        <i data-lucide="copy"></i>
                      </button>
                      <button type="button" class="tt-mini-btn js-tt-deadline" data-code="${escapeHtml(ev.maHP || ev.tenHP)}" data-name="${escapeHtml(ev.tenHP)}" title="Gắn ngày thi GK / CK hoặc Deadline" aria-label="Gắn lịch thi môn học">
                        <i data-lucide="alarm-clock"></i>
                      </button>
                      <button type="button" class="tt-mini-btn js-tt-edit" data-id="${ev.id}" title="Chỉnh sửa" aria-label="Sửa lịch học">
                        <i data-lucide="pencil"></i>
                      </button>
                      <button type="button" class="tt-mini-btn del js-tt-del" data-id="${ev.id}" title="Xóa lịch" aria-label="Xóa lịch học">
                        <i data-lucide="trash-2"></i>
                      </button>
                    </div>
                  </div>
                  <span class="tt-event-weeks">${escapeHtml(formatWeekShort(ev))}</span>
                  ${ev.maHP ? `<div class="tt-event-code">${escapeHtml(ev.maHP)}</div>` : ''}
                  <div class="tt-event-name">${escapeHtml(ev.tenHP)}</div>
                  <div class="tt-event-meta">
                    ${timeStr ? `<span>🕒 ${timeStr}</span>` : ''}
                    ${ev.room ? `<span>📍 ${escapeHtml(ev.room)}</span>` : ''}
                    ${ev.lecturer ? `<span>👤 ${escapeHtml(ev.lecturer)}</span>` : ''}
                  </div>
                  ${examBadgeHtml}
                </div>
              `;
            })
            .join('');

          return `<td class="${cellCls}" data-day="${day}" data-session="${session.key}"><div class="tt-cell-stack">${cardsHtml}</div></td>`;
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

    tbody.querySelectorAll('[data-quick-add-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const day = Number(btn.dataset.quickAddDay);
        const start = Number(btn.dataset.quickAddStart);
        openScheduleModal({
          day,
          startPeriod: start,
          endPeriod: Math.min(start + 2, start <= 5 ? 5 : start <= 10 ? 10 : 12),
          weekMode: activeTimetableWeek === 'all' ? 'all' : 'range',
          weekStart: activeTimetableWeek === 'all' ? 1 : Number(activeTimetableWeek),
          weekEnd: activeTimetableWeek === 'all' ? 15 : Number(activeTimetableWeek)
        });
      });
    });

    tbody.querySelectorAll('.js-tt-dup').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        duplicateScheduleItem(btn.dataset.id);
      });
    });

    tbody.querySelectorAll('.js-tt-deadline').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openCourseDeadlineModal(btn.dataset.code, btn.dataset.name, 'midterm');
      });
    });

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

      // HTML5 Drag & Drop: Drag Source
      card.addEventListener('dragstart', (e) => {
        draggingScheduleId = card.dataset.editTt;
        card.classList.add('dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', draggingScheduleId);
        }
      });

      card.addEventListener('dragend', () => {
        draggingScheduleId = null;
        card.classList.remove('dragging');
        tbody.querySelectorAll('.tt-cell.tt-drop-target').forEach((c) => c.classList.remove('tt-drop-target'));
      });
    });

    // HTML5 Drag & Drop: Drop Targets (every Day × Session cell)
    tbody.querySelectorAll('.tt-cell[data-day][data-session]').forEach((cell) => {
      cell.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
        cell.classList.add('tt-drop-target');
      });

      cell.addEventListener('dragleave', (e) => {
        if (!cell.contains(e.relatedTarget)) {
          cell.classList.remove('tt-drop-target');
        }
      });

      cell.addEventListener('drop', (e) => {
        e.preventDefault();
        cell.classList.remove('tt-drop-target');
        const draggedId = draggingScheduleId || (e.dataTransfer ? e.dataTransfer.getData('text/plain') : '');
        draggingScheduleId = null;
        if (!draggedId) return;
        const targetDay = Number(cell.dataset.day);
        const targetSessionKey = cell.dataset.session;
        handleTimetableDrop(draggedId, targetDay, targetSessionKey, cell);
      });
    });

    refreshIcons();
  }

  function handleTimetableDrop(itemId, targetDay, targetSessionKey, cellEl = null) {
    const item = appState.timetable.find((x) => x.id === itemId);
    const targetSession = TIMETABLE_SESSIONS.find((s) => s.key === targetSessionKey);
    if (!item || !targetSession) return;

    const currentSession = TIMETABLE_SESSIONS.find((s) => item.startPeriod >= s.min && item.startPeriod <= s.max);
    const duration = Math.max(0, item.endPeriod - item.startPeriod);
    let newStart = item.startPeriod;
    let newEnd = item.endPeriod;

    if (!currentSession || currentSession.key !== targetSession.key) {
      newStart = targetSession.min;
      newEnd = Math.min(targetSession.max, newStart + duration);
    }

    if (item.day === targetDay && item.startPeriod === newStart && item.endPeriod === newEnd) {
      return;
    }

    const candidate = {
      day: targetDay,
      startPeriod: newStart,
      endPeriod: newEnd,
      weekMode: item.weekMode,
      weekStart: item.weekStart,
      weekEnd: item.weekEnd
    };

    const conflicts = findConflictsForCandidate(candidate, item.id);
    if (conflicts.length > 0) {
      if (cellEl) {
        cellEl.classList.add('tt-drop-conflict');
        setTimeout(() => cellEl.classList.remove('tt-drop-conflict'), 900);
      }
      const cNames = conflicts.map((c) => `${c.maHP || c.tenHP} (T${c.startPeriod}–${c.endPeriod}, ${formatWeekShort(c)})`).join('; ');
      showToast(`Không thể chuyển sang ${DAY_LABELS[targetDay]} (T${newStart}–${newEnd}): Trùng với ${cNames}!`, 'error');
      return;
    }

    pushUndoSnapshot(`Chuyển lịch ${item.maHP || item.tenHP} sang ${DAY_LABELS[targetDay]} (T${newStart}–${newEnd})`);
    item.day = targetDay;
    item.startPeriod = newStart;
    item.endPeriod = newEnd;
    saveState();
    renderTimetable();
    renderDashboard();
    renderAiContextSidebar();
    evaluateAndRenderNotifications(false);
    showToast(`Đã chuyển "${item.maHP || item.tenHP}" sang ${DAY_LABELS[targetDay]} (Tiết ${newStart}–${newEnd}).`, 'success', { showUndo: true });
  }

  function duplicateScheduleItem(id) {
    const src = appState.timetable.find((x) => x.id === id);
    if (!src) return;

    // Tự tìm thứ tiếp theo chưa bị trùng để gợi ý nhân bản (VD: buổi Thực hành)
    let suggestedDay = src.day;
    for (let offset = 1; offset <= 7; offset += 1) {
      const candidateDay = ((src.day - 2 + offset) % 7) + 2;
      const conflicts = findConflictsForCandidate({ ...src, day: candidateDay }, '');
      if (conflicts.length === 0) {
        suggestedDay = candidateDay;
        break;
      }
    }

    openScheduleModal({
      ...src,
      id: '',
      day: suggestedDay,
      _isDuplicate: true
    });
  }

  // Xuất Thời khóa biểu ra file Excel (.xlsx) gồm 2 sheet bằng SheetJS
  function exportTimetableToXlsx() {
    if (typeof window.XLSX === 'undefined') {
      showToast('Không tải được thư viện SheetJS. Vui lòng kiểm tra kết nối Internet rồi thử lại.', 'error');
      return;
    }
    if (appState.timetable.length === 0) {
      showToast('Thời khóa biểu đang trống! Hãy thêm lịch học hoặc nhấn "Tạo TKB mẫu Kỳ 1" trước khi xuất Excel.', 'warning');
      return;
    }

    const wb = window.XLSX.utils.book_new();
    const days = [2, 3, 4, 5, 6, 7, 8];

    // SHEET 1: Lưới TKB
    const gridRows = [
      ['THỜI KHÓA BIỂU TUẦN — ' + getActiveProfile().name.toUpperCase() + ' (HUSC)'],
      ['Buổi / Tiết', ...days.map((d) => DAY_LABELS[d])]
    ];

    TIMETABLE_SESSIONS.forEach((session) => {
      const row = [`${session.label}\n(${session.range})`];
      days.forEach((day) => {
        const items = appState.timetable
          .filter((ev) => ev.day === day && ev.startPeriod >= session.min && ev.startPeriod <= session.max)
          .sort((a, b) => a.startPeriod - b.startPeriod);
        if (items.length === 0) {
          row.push('');
        } else {
          const text = items
            .map((ev) => {
              const title = ev.maHP ? `${ev.tenHP} (${ev.maHP})` : ev.tenHP;
              return `${title} - Phòng ${ev.room || 'N/A'} - Tiết ${ev.startPeriod}-${ev.endPeriod} - ${formatWeekScope(ev)}`;
            })
            .join('\n---\n');
          row.push(text);
        }
      });
      gridRows.push(row);
    });

    const wsGrid = window.XLSX.utils.aoa_to_sheet(gridRows);
    wsGrid['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 7 } }];
    wsGrid['!cols'] = [{ wch: 18 }, { wch: 28 }, { wch: 28 }, { wch: 28 }, { wch: 28 }, { wch: 28 }, { wch: 24 }, { wch: 22 }];
    window.XLSX.utils.book_append_sheet(wb, wsGrid, 'Lưới TKB');

    // SHEET 2: Danh sách chi tiết
    const sorted = appState.timetable.slice().sort((a, b) => a.day - b.day || a.startPeriod - b.startPeriod);
    const detailRows = [
      ['STT', 'Mã HP', 'Tên học phần', 'Thứ', 'Tiết học', 'Tuần học', 'Phòng học', 'Giảng viên'],
      ...sorted.map((ev, idx) => [
        idx + 1,
        ev.maHP || '',
        ev.tenHP,
        DAY_LABELS[ev.day],
        `Tiết ${ev.startPeriod}–${ev.endPeriod} (${getPeriodTimeRange(ev.startPeriod, ev.endPeriod)})`,
        formatWeekScope(ev),
        ev.room || '',
        ev.lecturer || ''
      ])
    ];

    const wsDetail = window.XLSX.utils.aoa_to_sheet(detailRows);
    wsDetail['!cols'] = [{ wch: 6 }, { wch: 12 }, { wch: 36 }, { wch: 11 }, { wch: 24 }, { wch: 22 }, { wch: 16 }, { wch: 24 }];
    window.XLSX.utils.book_append_sheet(wb, wsDetail, 'Danh sách chi tiết');

    window.XLSX.writeFile(wb, 'Thoi_khoa_bieu_HUSC.xlsx');
    showToast('Đã xuất tệp Excel Thoi_khoa_bieu_HUSC.xlsx (2 sheet) thành công!', 'success');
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
      html += studying.map((c) => `<option value="${escapeHtml(c.maHP)}" ${c.maHP === selectedCode ? 'selected' : ''}>${escapeHtml(c.maHP)} — ${escapeHtml(c.tenHP)} (${c.soTC} TC)</option>`).join('');
      html += `</optgroup>`;
    }
    if (others.length > 0) {
      html += `<optgroup label="Các học phần khác trong lộ trình">`;
      html += others.slice(0, 24).map((c) => `<option value="${escapeHtml(c.maHP)}" ${c.maHP === selectedCode ? 'selected' : ''}>${escapeHtml(c.maHP)} — ${escapeHtml(c.tenHP)} (${c.hocKy})</option>`).join('');
      html += `</optgroup>`;
    }
    sel.innerHTML = html;
  }

  function updateWeekRangeVisibility() {
    const mode = document.getElementById('scheduleWeekModeSelect').value;
    document.getElementById('scheduleWeekRangeRow').classList.toggle('hidden', mode !== 'range');
  }

  function updateScheduleConflictPreview() {
    const editId = document.getElementById('scheduleEditId').value;
    const day = Number(document.getElementById('scheduleDaySelect').value);
    const startPeriod = Number(document.getElementById('scheduleStartSelect').value);
    const endPeriod = Number(document.getElementById('scheduleEndSelect').value);
    const weekMode = document.getElementById('scheduleWeekModeSelect').value;
    const weekStart = Math.max(1, Math.min(15, Number(document.getElementById('scheduleWeekStartInput').value) || 1));
    const weekEnd = Math.max(1, Math.min(15, Number(document.getElementById('scheduleWeekEndInput').value) || 15));

    const previewEl = document.getElementById('scheduleConflictPreview');
    const textEl = document.getElementById('scheduleConflictPreviewText');
    const saveBtn = document.getElementById('saveScheduleBtn');

    if (endPeriod < startPeriod) {
      previewEl.classList.remove('hidden');
      textEl.textContent = 'Tiết kết thúc phải lớn hơn hoặc bằng Tiết bắt đầu.';
      saveBtn.disabled = true;
      return true;
    }

    if (weekMode === 'range' && weekEnd < weekStart) {
      previewEl.classList.remove('hidden');
      textEl.textContent = 'Tuần kết thúc phải lớn hơn hoặc bằng Tuần bắt đầu.';
      saveBtn.disabled = true;
      return true;
    }

    const hits = findConflictsForCandidate({ day, startPeriod, endPeriod, weekMode, weekStart, weekEnd }, editId);
    if (hits.length > 0) {
      const names = hits.map((h) => `${h.maHP ? h.maHP + ' - ' : ''}${h.tenHP} (T${h.startPeriod}–${h.endPeriod}, ${formatWeekScope(h)})`).join('; ');
      previewEl.classList.remove('hidden');
      textEl.textContent = `Trùng lịch (cùng Thứ, Tiết và Tuần học) vào ${DAY_LABELS[day]} với: ${names}.`;
      saveBtn.disabled = true;
      return true;
    }

    previewEl.classList.add('hidden');
    saveBtn.disabled = false;
    return false;
  }

  function openScheduleModal(preset = {}) {
    const isEdit = Boolean(preset && preset.id);
    const isDup = Boolean(preset && preset._isDuplicate);
    document.getElementById('scheduleModalTitle').textContent = isEdit
      ? 'Chỉnh sửa lịch học'
      : isDup
        ? 'Nhân bản buổi học (Đổi thứ / phòng)'
        : 'Thêm lịch học mới';
    const saveBtnSpan = document.querySelector('#saveScheduleBtn span');
    if (saveBtnSpan) {
      saveBtnSpan.textContent = isDup ? 'Lưu bản sao vào TKB' : 'Lưu lịch học';
    }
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
    document.getElementById('scheduleWeekModeSelect').value = preset.weekMode || 'all';
    document.getElementById('scheduleWeekStartInput').value = String(preset.weekStart || 1);
    document.getElementById('scheduleWeekEndInput').value = String(preset.weekEnd || 15);
    updateWeekRangeVisibility();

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
    const target = appState.timetable.find((item) => item.id === id);
    if (!target) return;
    pushUndoSnapshot(`Xóa lịch học ${target.maHP || target.tenHP}`);
    appState.timetable = appState.timetable.filter((item) => item.id !== id);
    saveState();
    renderTimetable();
    renderDashboard();
    renderAiContextSidebar();
    evaluateAndRenderNotifications(false);
    showToast(`Đã xóa lịch học "${target.maHP || target.tenHP}" khỏi TKB.`, 'info', { showUndo: true });
  }

  function loadSampleKy1Timetable() {
    pushUndoSnapshot('Tạo TKB mẫu Kỳ 1');
    appState.timetable = SAMPLE_KY1_TIMETABLE.map((item) => ({ ...item }));
    activeTimetableWeek = 'all';
    const sel = document.getElementById('timetableWeekFilter');
    if (sel) sel.value = 'all';
    saveState();
    renderTimetable();
    renderDashboard();
    renderAiContextSidebar();
    evaluateAndRenderNotifications(true);
    showToast('Đã tạo Thời khóa biểu mẫu Kỳ 1 (6 buổi học theo tuần, 0 trùng lịch)!', 'success', { showUndo: true });
  }

  /* ========================================================================
     10. DEADLINE GẮN MÔN HỌC (2 CHIỀU) & SƠ ĐỒ TIÊN QUYẾT & HỒ SƠ ĐA KHÓA
     ======================================================================== */

  function openCourseDeadlineModal(courseCode, courseName, defaultType = 'assignment') {
    document.getElementById('cdCourseCode').value = courseCode;
    document.getElementById('cdCourseName').value = courseName;
    document.getElementById('courseDeadlineModalTitle').textContent = `Deadline & Lịch thi: ${courseCode}`;
    document.getElementById('courseDeadlineSubtitle').textContent = `${courseName} — Tự đồng bộ lên Quả chuông Thông báo & thẻ TKB`;
    document.getElementById('cdTitleInput').value = '';
    const typeSel = document.getElementById('cdTypeSelect');
    if (typeSel && ['assignment', 'midterm', 'final', 'other'].includes(defaultType)) {
      typeSel.value = defaultType;
    }

    const d = new Date();
    d.setDate(d.getDate() + 3);
    d.setHours(9, 0, 0, 0);
    const pad = (n) => String(n).padStart(2, '0');
    document.getElementById('cdDueInput').value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

    renderCourseDeadlineList(courseCode);
    document.getElementById('courseDeadlineModalBackdrop').classList.remove('hidden');
    refreshIcons();
  }

  function renderCourseDeadlineList(courseCode) {
    const container = document.getElementById('cdExistingList');
    const norm = (courseCode || '').toUpperCase();
    const list = appState.reminders.filter((r) => (r.courseCode || '').toUpperCase() === norm);

    if (list.length === 0) {
      container.innerHTML = '<p style="font-size:0.8rem;color:var(--text-muted);">Chưa có deadline hoặc lịch thi nào gắn cho môn này.</p>';
      return;
    }

    const typeLabels = { assignment: 'Bài tập/Đồ án', midterm: 'Giữa kỳ', final: 'Cuối kỳ', other: 'Khác' };
    const now = new Date();
    container.innerHTML = list
      .map((r) => {
        const cd = formatCountdownVi(r.dueAt, now);
        return `
          <div class="cd-item">
            <div>
              <div style="font-weight:700;${r.done ? 'text-decoration:line-through;color:var(--text-muted);' : ''}">[${typeLabels[r.type] || 'Khác'}] ${escapeHtml(r.title)}</div>
              <div style="font-size:0.74rem;color:var(--text-secondary);">${formatDateTimeVi(r.dueAt)} · <strong>${r.done ? 'Đã xong' : cd.text}</strong></div>
            </div>
            <div style="display:flex;gap:4px;">
              <button type="button" class="row-mini-btn js-cd-toggle" data-id="${escapeHtml(r.id)}">${r.done ? 'Mở lại' : 'Xong'}</button>
              <button type="button" class="row-mini-btn danger js-cd-del" data-id="${escapeHtml(r.id)}"><i data-lucide="trash-2"></i></button>
            </div>
          </div>
        `;
      })
      .join('');

    container.querySelectorAll('.js-cd-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleReminderDone(btn.dataset.id);
        renderCourseDeadlineList(courseCode);
      });
    });

    container.querySelectorAll('.js-cd-del').forEach((btn) => {
      btn.addEventListener('click', () => {
        deletePersonalReminder(btn.dataset.id);
        renderCourseDeadlineList(courseCode);
      });
    });

    refreshIcons();
  }

  function closeCourseDeadlineModal() {
    document.getElementById('courseDeadlineModalBackdrop').classList.add('hidden');
  }

  // Sơ đồ phụ thuộc môn tiên quyết (Prerequisite Map)
  function openPrereqMapModal() {
    const courses = getResolvedCourses();
    const byCode = new Map(courses.map((c) => [c.maHP, c]));

    // Tìm học kỳ cao nhất mà sinh viên đã học hoặc đang học để xác định cảnh báo nghẽn môn
    let maxActiveOrder = 1;
    courses.forEach((c) => {
      if (c.trangThai === 'Đang học' || c.trangThai === 'Đã qua') {
        const ord = SEMESTER_MAP.get(c.hocKy)?.order || 1;
        if (ord > maxActiveOrder) maxActiveOrder = ord;
      }
    });

    const getNodeVisualState = (code) => {
      const course = byCode.get(code);
      if (!course) {
        return { cls: 'pm-pending', stateText: 'Không có trong hồ sơ', course: null };
      }

      if (course.gradeInfo && !course.gradeInfo.passed) {
        return { cls: 'pm-locked', stateText: 'Rớt môn (Điểm F) — Cảnh báo!', course };
      }
      if (course.trangThai === 'Đã qua') {
        const gr = course.gradeInfo ? ` (${course.gradeInfo.letter})` : '';
        return { cls: 'pm-passed', stateText: `Đã mở khóa / Đã qua${gr}`, course };
      }

      const prereqs = PREREQ_DEPENDENCIES[code] || [];
      const failedUpstream = prereqs.filter((p) => byCode.get(p)?.gradeInfo && !byCode.get(p).gradeInfo.passed);
      const unpassedUpstream = prereqs.filter((p) => {
        const pc = byCode.get(p);
        return pc && pc.trangThai !== 'Đã qua';
      });

      if (failedUpstream.length > 0) {
        return { cls: 'pm-locked', stateText: `Bị khóa (rớt ${failedUpstream.join(', ')})`, course };
      }

      const myOrder = SEMESTER_MAP.get(course.hocKy)?.order || 1;
      if (unpassedUpstream.length > 0 && (course.trangThai === 'Đang học' || maxActiveOrder >= myOrder)) {
        return { cls: 'pm-locked', stateText: `Bị khóa bởi: ${unpassedUpstream.join(', ')}`, course };
      }

      if (course.trangThai === 'Đang học') {
        return { cls: 'pm-studying', stateText: 'Đang theo học', course };
      }

      if (unpassedUpstream.length > 0) {
        return { cls: 'pm-pending', stateText: `Cần qua: ${unpassedUpstream.join(', ')}`, course };
      }
      return { cls: 'pm-pending', stateText: 'Sẵn sàng đăng ký', course };
    };

    const arrowSvg = `
      <span class="pm-arrow" aria-hidden="true">
        <svg width="26" height="20" viewBox="0 0 26 20" fill="none">
          <path d="M2 10H22M22 10L15 4M22 10L15 16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </span>
    `;

    const container = document.getElementById('prereqMapContainer');
    container.innerHTML = PREREQ_CHAINS.map((chain) => {
      const stagesHtml = chain.stages
        .map((stageCodes, idx) => {
          const nodesHtml = stageCodes
            .map((code) => {
              const info = getNodeVisualState(code);
              const name = info.course ? info.course.tenHP : code;
              const term = info.course ? `${info.course.hocKy} · ${info.course.soTC}TC` : '';
              return `
                <button type="button" class="pm-node ${info.cls}" data-pm-code="${escapeHtml(code)}" data-pm-sem="${escapeHtml(info.course?.hocKy || 'all')}">
                  <div class="pm-node-top">
                    <span class="pm-node-code">${escapeHtml(code)}</span>
                    <span class="pm-node-term">${escapeHtml(term)}</span>
                  </div>
                  <div class="pm-node-name">${escapeHtml(name)}</div>
                  <div class="pm-node-state">${escapeHtml(info.stateText)}</div>
                </button>
              `;
            })
            .join('');
          return `<div class="pm-stage">${nodesHtml}</div>${idx < chain.stages.length - 1 ? arrowSvg : ''}`;
        })
        .join('');

      return `
        <div class="pm-track-card">
          <div class="pm-track-title">
            <i data-lucide="${chain.icon}" style="width:17px;height:17px;"></i>
            <span>${escapeHtml(chain.title)}</span>
          </div>
          <div class="pm-chain-scroll">
            <div class="pm-chain">${stagesHtml}</div>
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.pm-node').forEach((btn) => {
      btn.addEventListener('click', () => {
        closePrereqMapModal();
        activeSemesterTab = btn.dataset.pmSem || 'all';
        searchQuery = btn.dataset.pmCode;
        typeFilter = 'all';
        statusFilter = 'all';
        syncFilterInputs();
        switchSection('roadmap');
      });
    });

    document.getElementById('prereqMapModalBackdrop').classList.remove('hidden');
    refreshIcons();
  }

  function closePrereqMapModal() {
    document.getElementById('prereqMapModalBackdrop').classList.add('hidden');
  }

  // Modal Quản lý Hồ sơ Đa khóa / Ngành
  function openProfileModal() {
    renderProfileList();
    document.getElementById('profileModalBackdrop').classList.remove('hidden');
    refreshIcons();
  }

  function renderProfileList() {
    const container = document.getElementById('profileListContainer');
    const activeId = profilesStore.activeProfileId;

    container.innerHTML = Object.values(profilesStore.profiles)
      .map((p) => {
        const isAct = p.id === activeId;
        const count = p.state?.courses?.length || 0;
        return `
          <div class="profile-row ${isAct ? 'active-prof' : ''}">
            <div>
              <strong>${escapeHtml(p.name)}</strong>
              <div style="font-size:0.74rem;color:var(--text-secondary);">Mục tiêu: ${p.targetCredits} TC · ${count} học phần</div>
            </div>
            <div style="display:flex;gap:6px;align-items:center;">
              ${
                isAct
                  ? '<span class="chip chip-emerald">Đang chọn</span>'
                  : `<button type="button" class="btn btn-secondary btn-sm js-switch-prof" data-id="${escapeHtml(p.id)}">Chọn</button>`
              }
              ${
                !p.builtin
                  ? `<button type="button" class="row-mini-btn danger js-del-prof" data-id="${escapeHtml(p.id)}" title="Xóa hồ sơ"><i data-lucide="trash-2"></i></button>`
                  : ''
              }
            </div>
          </div>
        `;
      })
      .join('');

    container.querySelectorAll('.js-switch-prof').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchActiveProfile(btn.dataset.id);
        renderProfileList();
      });
    });

    container.querySelectorAll('.js-del-prof').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const prof = profilesStore.profiles[id];
        if (!prof || prof.builtin) return;
        if (!window.confirm(`Xóa hoàn toàn hồ sơ "${prof.name}"?`)) return;
        delete profilesStore.profiles[id];
        if (profilesStore.activeProfileId === id) {
          profilesStore.activeProfileId = 'k50';
          appState = profilesStore.profiles.k50.state;
        }
        saveState();
        renderAllViews();
        renderProfileList();
        showToast(`Đã xóa hồ sơ "${prof.name}".`, 'info');
      });
    });

    refreshIcons();
  }

  function switchActiveProfile(profileId) {
    if (!profilesStore.profiles[profileId]) return;
    saveState();
    profilesStore.activeProfileId = profileId;
    appState = profilesStore.profiles[profileId].state;
    clearHistoryStacks();
    activeSemesterTab = 'all';
    searchQuery = '';
    typeFilter = 'all';
    statusFilter = 'all';
    activeTimetableWeek = 'all';
    targetRemainingOverridden = false;
    syncFilterInputs();
    populateWeekFilterSelect();
    syncWhatIfFromStudying(true);
    saveState();
    renderAllViews();
    initWelcomeMessage();
    showToast(`Đã chuyển sang hồ sơ: ${profilesStore.profiles[profileId].name}!`, 'success');
  }

  function closeProfileModal() {
    document.getElementById('profileModalBackdrop').classList.add('hidden');
  }

  /* ========================================================================
     11. MODULE 5: TRỢ LÝ AI GEMINI & CẨM NANG QUY CHẾ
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

    filterHandbookContent();
  }

  function filterHandbookContent() {
    const inputEl = document.getElementById('handbookSearchInput');
    const clearBtn = document.getElementById('clearHandbookSearchBtn');
    const metaEl = document.getElementById('handbookSearchMeta');
    const emptyEl = document.getElementById('handbookEmptyState');
    if (!inputEl) return;

    const raw = inputEl.value.trim();
    const q = normalizeVietnamese(raw);
    if (clearBtn) clearBtn.classList.toggle('hidden', !raw);

    const filterItems = (selector, blockId) => {
      const nodes = Array.from(document.querySelectorAll(selector));
      let visible = 0;
      nodes.forEach((node) => {
        const match = !q || normalizeVietnamese(node.textContent || '').includes(q);
        node.classList.toggle('hidden', !match);
        if (match) visible += 1;
      });
      const block = document.getElementById(blockId);
      if (block) block.classList.toggle('hidden', Boolean(q) && visible === 0);
      return visible;
    };

    const visTracks = filterItems('#careerTracksGrid .track-card', 'handbookBlockTracks');
    const visPrinciples = filterItems('#goldenPrinciplesGrid .principle-card', 'handbookBlockPrinciples');
    const visRegs = filterItems('#regulationsCardsGrid .reg-item', 'handbookBlockRegs');
    const totalVis = visTracks + visPrinciples + visRegs;

    if (emptyEl) {
      emptyEl.classList.toggle('hidden', !(totalVis === 0 && q));
    }

    if (metaEl) {
      metaEl.textContent = q
        ? `Tìm thấy ${totalVis} mục phù hợp (${visTracks} định hướng · ${visPrinciples} nguyên tắc · ${visRegs} quy chế)`
        : 'Đang hiển thị toàn bộ 3 định hướng, 3 nguyên tắc vàng & 8 mục quy chế';
    }
  }

  function applyCareerTrack(trackId) {
    const track = CAREER_TRACKS.find((t) => t.id === trackId);
    if (!track) return;
    pushUndoSnapshot(`Áp dụng định hướng ${track.shortName}`);
    appState.activeTrack = track.id;
    appState.electives[26] = track.defaultElective1;
    appState.electives[32] = track.defaultElective2;
    saveState();
    renderAllViews();
    showToast(`Đã áp dụng hướng ${track.shortName}: Tự chọn 1 = ${track.defaultElective1}, Tự chọn 2 = ${track.defaultElective2}!`, 'success', { showUndo: true });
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
    aiBanner.classList.toggle('online', isOnline);
    aiBanner.classList.toggle('offline', !isOnline);
    aiDot.classList.toggle('online', isOnline);
    aiDot.classList.toggle('offline', !isOnline);

    if (isOnline) {
      document.getElementById('aiModeTitle').textContent = 'Đã kết nối Google Gemini AI';
      document.getElementById('aiModeSubtitle').textContent = `Mô hình ${model} (tự động chuyển dự phòng nếu cao tải 503).`;
      document.getElementById('bannerOpenApiBtn').innerHTML = '<i data-lucide="settings"></i><span>Đổi Key / Mô hình</span>';
      document.getElementById('chatModelBadge').textContent = `Gemini Live · ${model}`;
    } else {
      document.getElementById('aiModeTitle').textContent = 'Chế độ Demo thông minh (Offline)';
      document.getElementById('aiModeSubtitle').textContent = 'Phân tích trực tiếp lộ trình, CPA, TKB & Deadline. Nhập Gemini API Key để mở khóa tư vấn chuyên sâu.';
      document.getElementById('bannerOpenApiBtn').innerHTML = '<i data-lucide="key-round"></i><span>Nhập Gemini API Key</span>';
      document.getElementById('chatModelBadge').textContent = 'Offline Demo Engine';
    }
  }

  function renderAiContextSidebar() {
    const courses = getResolvedCourses();
    const stats = computeStats(courses);
    const ttStats = computeTimetableStats();
    const activeTrackObj = CAREER_TRACKS.find((t) => t.id === appState.activeTrack);
    const cl = appState.gradChecklist;
    const clDone = [stats.isEligible, cl.gdtc, cl.gdqp, cl.english, cl.drlPassed].filter(Boolean).length;

    const cpaLabel = stats.gradedCredits > 0 && stats.cpa4 !== null ? `${stats.cpa4.toFixed(2)} (${stats.rank.label})` : 'Chưa có điểm';
    const ttLabel = ttStats.totalSessions > 0 ? `${ttStats.totalSessions} buổi · ${ttStats.totalPeriods} tiết` : 'Chưa tạo TKB';

    const studentRow = userProfile.fullName
      ? `<li><span>Sinh viên</span><strong>${escapeHtml(userProfile.fullName)}</strong></li>`
      : '';

    document.getElementById('aiContextMetrics').innerHTML = `
      ${studentRow}
      <li><span>Kỳ hiện tại</span><strong>${escapeHtml(userProfile.currentTerm)}</strong></li>
      <li><span>Hồ sơ / Khóa</span><strong>${escapeHtml(getActiveProfile().name)}</strong></li>
      <li><span>Tín chỉ tích lũy</span><strong>${stats.passedCredits} / ${stats.gradTarget} TC (${stats.progressPercent.toFixed(1)}%)</strong></li>
      <li><span>CPA Hệ 4</span><strong class="privacy-sensitive">${cpaLabel}</strong></li>
      <li><span>Điều kiện TN</span><strong>${clDone} / 5 tiêu chí</strong></li>
      <li><span>Thời khóa biểu</span><strong>${ttLabel}</strong></li>
      <li><span>Định hướng</span><strong>${activeTrackObj ? activeTrackObj.shortName : 'Chưa chọn'}</strong></li>
      <li><span>Kho Quy chế HUSC</span><strong>${window.HUSC_REGULATIONS_KB ? `${window.HUSC_REGULATIONS_KB.documents.length} văn bản (${window.HUSC_REGULATIONS_KB.chunks.length} mục)` : 'Đang tải...'}</strong></li>
    `;

    document.getElementById('aiContextPrereqs').innerHTML = stats.prereqCourses
      .map((c) => `<div class="ctx-prereq-row"><span><strong>${escapeHtml(c.maHP)}</strong> (${c.soTC} TC)</span><span class="ctx-prereq-tag ${getStatusClass(c.trangThai)}">${c.trangThai}</span></div>`)
      .join('');
  }

  const RAG_STOPWORDS = new Set([
    'la', 'cua', 'va', 'cho', 'voi', 'thi', 'bao', 'nhieu', 'nhu', 'the', 'nao', 'co', 'khong',
    'duoc', 'hay', 'tai', 'trong', 've', 'de', 'bi', 'gi', 'toi', 'minh', 'em', 'ban', 'hoi',
    'xin', 'biet', 'mot', 'cac', 'nhung', 'nay', 'kia', 'khi', 'neu', 'phai', 'can', 'den',
    'tu', 'sau', 'truoc', 'theo', 'quy', 'dinh', 'muc', 'sao', 'nhe', 'nha', 'husc', 'truong',
    'sinh', 'vien', 'moi', 'thang', 'nam', 'ngay', 'ky', 'tien', 'hoc', 'phan'
  ]);

  const OUT_OF_KB_TOPIC_RE = /(ky tuc xa|\bktx\b|bao hiem y te|\bbhyt\b|bao hiem than the|gui xe|xe buyt|vay von|mien giam hoc phi|tro cap xa hoi|phong tro|can tin|doan phi|hoi phi|diem ren luyen|noi tru|ngoai tru|the thu vien mat|hoan nghia vu quan su|muc hoc phi 1 tin chi|bao nhieu tien 1 tin chi|gia 1 tin chi)/;

  const CONFLICT_TOPIC_GROUPS = [
    {
      triggers: ['hoc bong', 'khuyen khich', '14 tc', '14 tin chi', '15 tc', '15 tin chi'],
      chunkIds: ['st-dkhp-hocbong-dieuchinh', 'qd673-thoigian-molop-dkhp'],
      conflictIdx: [2]
    },
    {
      triggers: ['ha bac', 'xep hang', 'giam bac', '5%', '10%', 'hoc lai', 'xuat sac', 'gioi', 'liem chinh'],
      chunkIds: ['qd673-kltn-totnghiep-vipham', 'qd1277-canhbao-chuyendoi-totnghiep', 'tt56-totnghiep-liemchinh-ai'],
      conflictIdx: [0]
    },
    {
      triggers: ['canh bao', 'buoc thoi hoc', 'lien tiep', '2 lan', '3 lan', 'no dong', '24 tc', '24 tin chi'],
      chunkIds: ['qd673-canhbao-2ct-traodoi-chuyennganh', 'qd1277-canhbao-chuyendoi-totnghiep', 'tt56-danhgia-thangdiem-canhbao'],
      conflictIdx: [1]
    },
    {
      triggers: ['thang diem', 'lam tron', 'diem chu', '5 bac', 'thanh phan', 'phan tram', 'b+', 'c+', 'd+', 'hoc cai thien', 'diem cao nhat'],
      chunkIds: ['qd673-thangdiem-chuyendoi', 'qd673-hoclai-nghiom-tructuyen', 'qd1277-chung-daotao', 'tt56-danhgia-thangdiem-canhbao'],
      conflictIdx: [3, 7]
    },
    {
      triggers: ['rut ngan', 'thoi gian dao tao', 'toi da', 'toi thieu', '2/3', '3/2', 'vuot 3/2', 'vlvh', 'thuong xuyen', 'khoi luong'],
      chunkIds: ['qd673-thoigian-molop-dkhp', 'qd1277-chung-daotao', 'tt56-hieuluc-thoigian-dkhp'],
      conflictIdx: [4, 6]
    },
    {
      triggers: ['trao doi', '25%', '50%', 'chuyen doi tin chi', 'cong nhan tin chi', '75%'],
      chunkIds: ['qd673-canhbao-2ct-traodoi-chuyennganh', 'qd673-thangdiem-chuyendoi', 'qd1277-canhbao-chuyendoi-totnghiep', 'tt56-totnghiep-liemchinh-ai'],
      conflictIdx: [5]
    }
  ];

  function retrieveRegulationChunks(userMessage, options = {}) {
    const kb = window.HUSC_REGULATIONS_KB;
    if (!kb || !Array.isArray(kb.chunks) || kb.chunks.length === 0) {
      return { chunks: [], conflictNotes: [], matched: false, topScore: 0 };
    }

    const maxChars = options.maxChars || 20000;
    const rawQuery = String(userMessage || '').trim();
    const qNorm = normalizeVietnamese(rawQuery);
    const tokens = qNorm
      .replace(/[^a-z0-9/.\s-]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 2 && !RAG_STOPWORDS.has(t));

    const codeMatches = (rawQuery.toUpperCase().match(/\b(?:TIN|TOA|LLCT|KNM|LUA|MTR|PDT|CTR)[0-9A-Z]{2,5}\b/g) || []).map((c) => c.toLowerCase());
    const dieuMatches = Array.from(qNorm.matchAll(/\bdieu\s+(\d+)\b/g)).map((m) => m[1]);

    const boostedIds = new Set();
    const matchedConflictIdxs = new Set();
    CONFLICT_TOPIC_GROUPS.forEach((grp) => {
      if (grp.triggers.some((tr) => qNorm.includes(tr))) {
        grp.chunkIds.forEach((id) => boostedIds.add(id));
        grp.conflictIdx.forEach((i) => matchedConflictIdxs.add(i));
      }
    });

    const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const hasWord = (haystack, word) => new RegExp(`(?:^|[^a-z0-9])${escapeRegex(word)}(?:$|[^a-z0-9])`).test(haystack);

    const scored = kb.chunks.map((chunk) => {
      let score = 0;
      let strongScore = 0;
      const titleNorm = normalizeVietnamese(chunk.title || '');
      const sourceNorm = normalizeVietnamese(chunk.source || '');
      const contentNorm = normalizeVietnamese(chunk.content || '');
      const tagsNorm = (chunk.tags || []).map((t) => normalizeVietnamese(t));

      // 1. Exact course code match
      codeMatches.forEach((code) => {
        if (tagsNorm.includes(code) || hasWord(contentNorm, code)) {
          score += 90;
          strongScore += 90;
        }
      });

      // 2. Exact Điều number match
      dieuMatches.forEach((dNum) => {
        const re = new RegExp(`\\b(dieu\\s*${dNum}|d${dNum})\\b`);
        if (re.test(sourceNorm) || re.test(contentNorm)) {
          score += 35;
          strongScore += 35;
        }
      });

      // 3. Document identifier match
      if (qNorm.includes('673') && chunk.docId === 'qd673-dhkh') { score += 28; strongScore += 28; }
      if (qNorm.includes('1277') && chunk.docId === 'qd1277-dhh') { score += 28; strongScore += 28; }
      if ((qNorm.includes('tt 56') || qNorm.includes('56/2026') || qNorm.includes('thong tu 56')) && chunk.docId === 'tt56-bgddt') { score += 28; strongScore += 28; }
      if ((qNorm.includes('331') || qNorm.includes('ctdt') || qNorm.includes('chuong trinh dao tao') || qNorm.includes('122')) && chunk.docId === 'ctdt-cntt-2024') { score += 28; strongScore += 28; }
      if ((qNorm.includes('so tay') || qNorm.includes('hk2') || qNorm.includes('2026-2027') || qNorm.includes('2027')) && chunk.docId === 'sotay-hk2-2627') { score += 22; strongScore += 22; }

      // 4. Tag phrase / keyword match (word-boundary safe)
      tagsNorm.forEach((tag) => {
        if (!tag) return;
        if (tag.includes(' ')) {
          if (qNorm.includes(tag)) {
            score += 24;
            strongScore += 24;
          }
        } else if (tag.length >= 2 && !RAG_STOPWORDS.has(tag)) {
          if (hasWord(qNorm, tag)) {
            score += 14;
            strongScore += 14;
          }
        }
      });

      // 5. Word-boundary token overlap against title & content
      let contentHits = 0;
      tokens.forEach((tok) => {
        if (hasWord(titleNorm, tok)) score += 6;
        if (hasWord(sourceNorm, tok)) score += 4;
        if (hasWord(contentNorm, tok)) contentHits += 1;
      });
      score += Math.min(contentHits * 3, 18);

      // 6. Cross-document conflict boost
      if (boostedIds.has(chunk.id)) {
        score += 28;
        strongScore += 28;
      }

      return { chunk, score, strongScore };
    });

    scored.sort((a, b) => b.score - a.score);
    const topScore = scored[0]?.score || 0;
    const topStrongScore = scored[0]?.strongScore || 0;
    const matched = topStrongScore >= 12 || topScore >= 18;

    const selected = [];
    let usedChars = 0;
    const candidates = matched
      ? scored.filter((item) => item.strongScore >= 12 || item.score >= 12)
      : scored.filter((item) => !item.chunk.id.startsWith('st-tkb-'));

    for (const item of candidates) {
      const len = (item.chunk.content || '').length + (item.chunk.title || '').length + 80;
      if (selected.length > 0 && usedChars + len > maxChars) continue;
      selected.push(item);
      usedChars += len;
      if (usedChars >= maxChars) break;
    }

    const conflictNotes = matchedConflictIdxs.size > 0
      ? Array.from(matchedConflictIdxs).map((i) => kb.conflictMatrix[i]).filter(Boolean)
      : (kb.conflictMatrix || []);

    return {
      chunks: selected.map((s) => s.chunk),
      scoredChunks: selected,
      conflictNotes,
      matched,
      topScore,
      topStrongScore
    };
  }

  function buildSystemInstruction(userMessage = '') {
    const courses = getResolvedCourses();
    const stats = computeStats(courses);
    const ttStats = computeTimetableStats();
    const cl = appState.gradChecklist;

    const studyingList = courses.filter((c) => c.trangThai === 'Đang học').map((c) => `${c.maHP} - ${c.tenHP} (${c.soTC} TC, ${c.hocKy})`).join('; ');
    const gradedList = courses.filter((c) => c.gradeInfo).map((c) => `${c.maHP}(${c.soTC}TC): ${c.gradeInfo.score10.toFixed(1)}/${c.gradeInfo.letter}`).join(', ');
    const lowScoreList = courses.filter((c) => c.gradeInfo && c.gradeInfo.score10 < 6.5).map((c) => `${c.maHP}: ${c.gradeInfo.score10.toFixed(1)} (${c.gradeInfo.letter})`).join('; ');
    const unpassedPrereqs = stats.unpassedPrereqs.map((c) => `${c.maHP} (${c.trangThai})`).join(', ');
    const timetableLines =
      appState.timetable.length > 0
        ? appState.timetable.map((ev) => `- ${DAY_LABELS[ev.day]} | T${ev.startPeriod}–${ev.endPeriod} | ${formatWeekScope(ev)} | ${ev.maHP} ${ev.tenHP} | Phòng ${ev.room}`).join('\n')
        : 'Chưa có lịch học.';
    const activeReminders = appState.reminders.filter((r) => !r.done).map((r) => `- ${r.courseCode ? '[' + r.courseCode + '] ' : ''}${r.title} (${formatDateTimeVi(r.dueAt)})`).join('\n') || 'Không có.';

    const studentIntro = userProfile.fullName
      ? `sinh viên ${userProfile.fullName}${userProfile.dob ? ` (sinh ngày ${userProfile.dob.split('-').reverse().join('/')})` : ''}, đang học ${userProfile.currentTerm}, thuộc hồ sơ "${getActiveProfile().name}"`
      : `sinh viên đang học ${userProfile.currentTerm}, thuộc hồ sơ "${getActiveProfile().name}"`;

    // Client-side RAG retrieval from 5 official HUSC/MoET documents (window.HUSC_REGULATIONS_KB)
    const kb = window.HUSC_REGULATIONS_KB;
    const rag = retrieveRegulationChunks(userMessage, { maxChars: 20000 });
    const docsListText = kb?.documents
      ? kb.documents.map((d, idx) => `${idx + 1}. ${d.shortName}: ${d.fullName} (${d.effective}).`).join('\n')
      : '';
    const conflictText = (kb?.conflictMatrix || []).map((line) => `- ${line}`).join('\n');
    const chunksText = rag.chunks
      .map((ch) => `### [${ch.source}] — ${ch.title}\n${ch.content}`)
      .join('\n\n');

    return `Bạn là Trợ lý Cố vấn Học tập & Tra cứu Quy chế AI của Khoa CNTT, Trường Đại học Khoa học – Đại học Huế (HUSC), hỗ trợ ${studentIntro}.
Hãy xưng hô thân thiện (gọi tên sinh viên nếu có) và phân biệt rõ 2 nhóm câu hỏi:
- Nếu sinh viên hỏi về **tiến độ cá nhân, điểm số, CPA, lộ trình học hoặc Thời khóa biểu cá nhân**, hãy tham chiếu chính xác phần HỒ SƠ CÁ NHÂN SINH VIÊN bên dưới.
- Nếu sinh viên hỏi về **quy chế, quy định học vụ, lịch học vụ, mẫu đơn, học phí, khung CTĐT CNTT hoặc TKB dự kiến HK2 2026–2027**, BẮT BUỘC TUÂN THỦ TUYỆT ĐỐI 6 NGUYÊN TẮC CỨNG SAU:
  1. Chỉ trả lời dựa trên nội dung trong dữ liệu quy chế được cung cấp (HUSC_REGULATIONS_KB bên dưới), tuyệt đối không dùng kiến thức bên ngoài, không suy đoán.
  2. Nếu câu hỏi về quy chế nằm ngoài dữ liệu hoặc không chắc chắn 100%, bắt buộc trả lời nguyên văn: "Thông tin này nằm ngoài dữ liệu tôi được cung cấp, bạn vui lòng liên hệ phòng Đào tạo/Công tác sinh viên."
  3. Mọi câu trả lời về quy chế phải trích dẫn rõ nguồn ở cuối theo mẫu: [Tên văn bản, Điều/Khoản/Trang].
  4. Nếu các văn bản có quy định khác nhau/mâu thuẫn (VD: học lại > 5% vs > 10%; cảnh báo 2 lần vs 3 lần; học bổng 14 TC vs 15 TC; làm tròn 1 vs 2 chữ số), phải nêu đầy đủ cả hai văn bản, tuyệt đối không tự chọn một bên.
  5. Giữ nguyên văn mọi con số (điểm, tín chỉ, tỷ lệ %, thời hạn, mã học phần, mốc ngày).
  6. Trả lời bằng tiếng Việt, ngắn gọn, rõ ràng, ưu tiên gạch đầu dòng.

===== HỒ SƠ CÁ NHÂN SINH VIÊN (ĐỒNG BỘ THỜI GIAN THỰC) =====
- Kỳ học & Năm học hiện tại: ${userProfile.currentTerm}.
- Mục tiêu TN: ${stats.gradTarget} TC | Đã qua: ${stats.passedCredits} TC (${stats.progressPercent.toFixed(1)}%) | Bắt buộc: ${stats.mandatoryPassedCredits}/${stats.mandatoryTarget} TC | Tự chọn & TN: ${stats.electivePassedCredits}/${stats.electiveTarget} TC | Đang học: ${stats.studyingCredits} TC (${studyingList || 'Không có'}).
- CPA hiện tại: ${stats.cpa4 !== null ? `${stats.cpa4.toFixed(2)}/4.0 (Hệ 10: ${stats.cpa10.toFixed(2)}, ${stats.rank.label})` : 'Chưa có điểm'}. Điểm chi tiết: ${gradedList || 'Chưa có'}. Môn điểm thấp: ${lowScoreList || 'Không có'}.
- Tổng TC học lại/cải thiện: ${stats.retakeCredits} TC (${stats.retakeRatioPercent.toFixed(1)}% so với mốc 5%).
- Điều kiện TN phụ: GDTC=${cl.gdtc ? 'Đạt' : 'Chưa'}, GDQP-AN=${cl.gdqp ? 'Đạt' : 'Chưa'}, Ngoại ngữ=${cl.english ? 'Đạt' : 'Chưa'} (${cl.englishNote || 'chưa ghi'}), ĐRL=${cl.drlScore ?? 'chưa nhập'}.
- 4 môn tiên quyết chưa qua: ${unpassedPrereqs || 'Đã qua hết!'}.
- TKB cá nhân (${ttStats.totalSessions} buổi, ${ttStats.totalPeriods} tiết, ${ttStats.conflicts.length} trùng):
${timetableLines}
- Deadline / Lịch thi sắp tới:
${activeReminders}

===== DỮ LIỆU QUY CHẾ CHÍNH THỨC (HUSC_REGULATIONS_KB — 5 VĂN BẢN) =====
Danh mục 5 văn bản nguồn:
${docsListText}

Bảng đối chiếu các điểm khác biệt/mâu thuẫn giữa các văn bản (BẮT BUỘC nêu đủ khi câu hỏi liên quan):
${conflictText}

Các mục quy chế trích xuất liên quan trực tiếp nhất tới câu hỏi hiện tại:
${chunksText}`;
  }

  async function fetchGeminiSingleModel(model, apiKey, payload) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    let response;
    try {
      response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    } catch {
      const err = new Error('Không thể kết nối tới máy chủ Google Gemini. Vui lòng kiểm tra Internet rồi thử lại.');
      err.code = 'NETWORK';
      throw err;
    }
    let data = null;
    try { data = await response.json(); } catch { data = null; }
    if (!response.ok) {
      const apiMsg = data?.error?.message || '';
      const err = new Error(apiMsg || `HTTP ${response.status}`);
      err.status = response.status;
      if (response.status === 401 || response.status === 403 || (response.status === 400 && /API_KEY_INVALID|API key not valid/i.test(apiMsg))) {
        err.code = 'AUTH';
        err.message = 'API Key không hợp lệ hoặc chưa được cấp quyền truy cập Gemini API.';
      } else if ([500, 503, 504].includes(response.status)) {
        err.code = 'OVERLOADED';
        err.retryable = true;
        err.message = `Máy chủ Gemini (${model}) đang quá tải tạm thời (HTTP ${response.status}).`;
      } else if (response.status === 429) {
        err.code = 'RATE_LIMIT';
        err.retryable = true;
        err.message = `Mô hình ${model} đã chạm giới hạn miễn phí (HTTP 429).`;
      } else if (response.status === 404) {
        err.code = 'NOT_FOUND';
        err.retryable = true;
        err.message = `Mô hình "${model}" không khả dụng (HTTP 404).`;
      } else {
        err.code = 'OTHER';
        err.message = `Lỗi Gemini (HTTP ${response.status}): ${apiMsg || 'Vui lòng thử lại.'}`;
      }
      throw err;
    }
    const replyText = (data?.candidates?.[0]?.content?.parts || []).map((p) => (typeof p.text === 'string' ? p.text : '')).join('').trim();
    if (!replyText) {
      const err = new Error('Không nhận được nội dung văn bản từ Gemini.');
      err.code = 'EMPTY';
      throw err;
    }
    return replyText;
  }

  async function callGeminiApi(userMessage, onStatusUpdate) {
    const apiKey = getApiKey();
    const primaryModel = getSelectedModel();
    const modelChain = [primaryModel, ...VALID_MODELS.filter((m) => m !== primaryModel)];
    const recentHistory = chatHistory.slice(-10).map((turn) => ({ role: turn.role, parts: [{ text: turn.text }] }));
    recentHistory.push({ role: 'user', parts: [{ text: userMessage }] });
    const payload = { systemInstruction: { parts: [{ text: buildSystemInstruction(userMessage) }] }, contents: recentHistory, generationConfig: { maxOutputTokens: 2048 } };

    let lastError = null;
    for (let i = 0; i < modelChain.length; i += 1) {
      const candidateModel = modelChain[i];
      const maxAttempts = i === 0 ? 2 : 1;
      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
          if (i > 0 && typeof onStatusUpdate === 'function') onStatusUpdate(`Đang chuyển sang mô hình dự phòng ${candidateModel}`);
          else if (attempt > 1 && typeof onStatusUpdate === 'function') onStatusUpdate(`${candidateModel} đang cao tải — đang thử lại`);
          const replyText = await fetchGeminiSingleModel(candidateModel, apiKey, payload);
          return { text: replyText, usedModel: candidateModel, isFallback: candidateModel !== primaryModel };
        } catch (err) {
          lastError = err;
          if (err.code === 'AUTH' || err.code === 'NETWORK' || !err.retryable) throw err;
          if (attempt < maxAttempts && err.code === 'OVERLOADED') {
            await new Promise((r) => setTimeout(r, 1200));
            continue;
          }
          break;
        }
      }
    }
    throw lastError || new Error('Không thể nhận phản hồi từ Gemini API.');
  }

  function generateOfflineDemoReply(userMessage) {
    const courses = getResolvedCourses();
    const stats = computeStats(courses);
    const ttStats = computeTimetableStats();
    const norm = normalizeVietnamese(userMessage);

    // 1. Personal course code lookup (enriched with CTĐT 2024 & TKB HK2 2026-2027 KB if present)
    const codeMatch = userMessage.toUpperCase().match(/\b(TIN|PDT|TOA|LLCT|CTR|LUA|MTR|KNM)[A-Z0-9]{2,5}\b/);
    if (codeMatch) {
      const code = codeMatch[0];
      const found = courses.find((c) => c.maHP.includes(code));
      const ragCode = retrieveRegulationChunks(code, { maxChars: 6000 });
      const tkbLine = ragCode.chunks
        .filter((ch) => ch.id.startsWith('st-tkb-'))
        .flatMap((ch) => ch.content.split('\n').filter((l) => l.toUpperCase().includes(code)))
        .slice(0, 2);

      if (found) {
        const gradeStr = found.gradeInfo ? `**${found.gradeInfo.score10.toFixed(1)}** (${found.gradeInfo.letter})` : 'Chưa nhập điểm';
        const histStr = found.scoreHistory.length > 1 ? ` (Lịch sử: ${found.scoreHistory.join(' → ')})` : '';
        const tkbExtra = tkbLine.length > 0 ? `\n- **Lịch mở lớp dự kiến HK2 2026–2027:**\n${tkbLine.join('\n')}\n  [Sổ tay học vụ HK2 2026–2027, TKB dự kiến]` : '';
        return `### Thông tin học phần \`${found.maHP}\`
- **Tên môn:** ${found.tenHP}
- **Phân bổ:** ${found.hocKy} (${found.namHoc}) — **${found.soTC} TC** (${found.loaiHP})
- **Trạng thái / Điểm:** **${found.trangThai}** | ${gradeStr}${histStr}
- **Ghi chú:** ${found.ghiChu}${tkbExtra}`;
      }
      if (ragCode.matched && ragCode.chunks.length > 0) {
        const lines = [];
        ragCode.chunks.slice(0, 2).forEach((ch) => {
          const hitLines = ch.content.split('\n').filter((l) => l.toUpperCase().includes(code));
          lines.push(`- **${ch.title}:** ${hitLines.length ? hitLines.join(' ') : ch.content.slice(0, 320)}\n  [${ch.source}]`);
        });
        return `### Tra cứu học phần \`${code}\` từ dữ liệu chính thức\n${lines.join('\n')}`;
      }
    }

    // 2. Personal TKB analysis (only when asking about personal timetable, not Sổ tay TKB dự kiến)
    if (
      (norm.includes('lich hoc tuan nay') || norm.includes('day qua') || norm.includes('trung lich') || norm.includes('tkb cua minh') || norm.includes('thoi khoa bieu cua minh'))
    ) {
      if (ttStats.totalSessions === 0) {
        return `### Đánh giá Thời khóa biểu\nHiện TKB cá nhân đang trống. Hãy vào tab **Thời khóa biểu** nhấn **"Tạo TKB mẫu Kỳ 1"** hoặc thêm lịch học theo tuần rồi hỏi lại mình nhé!`;
      }
      const dayLines = Object.entries(ttStats.periodsByDay)
        .filter(([, c]) => c > 0)
        .map(([d, c]) => `- **${DAY_LABELS[d]}:** ${c} tiết`)
        .join('\n');
      return `### Phân tích Thời khóa biểu (${ttStats.totalSessions} buổi · ${ttStats.totalPeriods} tiết/tuần)\n- **Kiểm tra trùng (Thứ·Tiết·Tuần):** ${ttStats.conflicts.length === 0 ? '**An toàn — 0 trùng lịch**' : `**Có ${ttStats.conflicts.length} cặp trùng!**`}\n${dayLines}\n- Mẹo: Bạn có thể bấm **"Xuất TKB (.xlsx)"** hoặc lọc **"Xem theo Tuần thứ..."** ngay trên mục Thời khóa biểu!`;
    }

    // 3. Personal CPA/GPA goal advice
    if ((norm.includes('cpa') || norm.includes('gpa') || norm.includes('3.2') || norm.includes('keo diem') || norm.includes('phan tich diem')) && !norm.includes('quy che') && !norm.includes('673') && !norm.includes('1277') && !norm.includes('tt 56')) {
      if (stats.gradedCredits === 0) {
        return `### Kế hoạch đạt Bằng Giỏi (CPA 3.20)\nHiện bạn chưa nhập điểm. Hãy nhập điểm ở **Danh sách học phần & Điểm** (hỗ trợ cả **Học lại / Cải thiện** lấy điểm cao nhất) rồi mở tab **GPA / CPA** để mô phỏng What-if!`;
      }
      const rem = Math.max(1, stats.gradTarget - stats.gradedCredits);
      const req = (3.2 * (stats.gradedCredits + rem) - stats.qualityPoints4) / rem;
      return `### Báo cáo CPA hiện tại (**${stats.cpa4.toFixed(2)}/4.0** — ${stats.rank.label})\n- Đã tính trên **${stats.gradedCredits} TC** (Hệ 10: **${stats.cpa10.toFixed(2)}**).\n- Môn dưới 5.5 cần cân nhắc cải thiện: **${stats.lowGradeCourses.length} môn**.\n- Để đạt **CPA 3.20** trong **${rem} TC** còn lại: ${req <= 4.0 ? `cần trung bình tối thiểu **${Math.max(0, req).toFixed(2)}/4.0** (${describeRequiredGpa4(req)}).` : 'cần kết hợp học cải thiện các môn điểm thấp.'}`;
    }

    // 4. Summer acceleration personal hint (unless asking official dates/regulations)
    if ((norm.includes('ky he nam 1') || norm.includes('3.5 nam') || norm.includes('hoc vuot mon gi')) && !norm.includes('ngay')) {
      return `### Chiến lược Học kỳ Hè để ra trường sớm 3.5 năm\n- Hệ thống đã hỗ trợ sẵn 3 tab **☀ Hè Năm 1**, **☀ Hè Năm 2**, **☀ Hè Năm 3** trong mục **Danh sách học phần & Điểm**!\n- Bấm nút **☀ Học hè** ngay trên dòng các môn \`LLCT...\` hoặc \`TOA...\` để chuyển nhanh sang Kỳ Hè nhằm giảm tải năm 3–4 còn 12–14 TC/kỳ.`;
    }

    // 5. Personal elective track choice (not AI cheating regulation)
    if ((norm.includes('tu chon') || (/\bai\b/.test(norm) && !norm.includes('gian lan') && !norm.includes('liem chinh') && !norm.includes('tt 56') && !norm.includes('vi pham')) || norm.includes('dinh huong web') || norm.includes('attt')) && !norm.includes('ctdt') && !norm.includes('331')) {
      return `### Gợi ý môn Tự chọn 3 Định hướng CNTT HUSC\n- **AI / Dữ liệu:** \`TIN4623\` (Học máy), \`TIN4633\` (NLP), \`TIN4213\` (Xử lý ảnh số), \`TIN4943\` (Big Data).\n- **Web / Phần mềm:** \`TIN4613\` (Lập trình Web), \`TIN4483\` (.NET), \`TIN4893\` (API), \`TIN4903\` (Di động), \`TIN4253\` (Mẫu thiết kế).\n- **Mạng / ATTT:** \`TIN3193\` (Lập trình an toàn), \`TIN4513\` (Bảo mật TT), \`TIN4803\` (Bảo mật Web), \`TIN4933\` (Cloud).`;
    }

    // 6. Explicit out-of-scope regulation topics (not covered in the 5 official PDFs)
    if (OUT_OF_KB_TOPIC_RE.test(norm)) {
      return 'Thông tin này nằm ngoài dữ liệu tôi được cung cấp, bạn vui lòng liên hệ phòng Đào tạo/Công tác sinh viên.';
    }

    // 7. Client-side RAG over the 5 official HUSC/MoET documents (window.HUSC_REGULATIONS_KB)
    const rag = retrieveRegulationChunks(userMessage, { maxChars: 6500 });
    if (rag.matched && rag.topStrongScore >= 12 && rag.chunks.length > 0) {
      const topChunks = rag.chunks.slice(0, 3);
      const bodyParts = topChunks.map((ch) => `### ${ch.title}\n${ch.content}\n- **Nguồn:** [${ch.source}]`);
      const conflictBlock =
        rag.conflictNotes.length > 0 && rag.conflictNotes.length <= 3
          ? `\n\n### Lưu ý điểm khác biệt giữa các văn bản\n${rag.conflictNotes.map((c) => `- ${c}`).join('\n')}`
          : '';
      return `${bodyParts.join('\n\n')}${conflictBlock}`;
    }

    // Strict out-of-scope fallback for any unmatched policy/procedure query
    const looksLikePolicyQuery = /(quy che|quy dinh|hoc phi|mien giam|ky tuc xa|bao hiem|the sinh vien|diem ren luyen|noi tru|chinh sach|ho so|thu tuc|giay xac nhan|hoan nghia vu|xe buyt|tai chinh|vay von|bao nhieu tien|le phi)/.test(norm);
    if (looksLikePolicyQuery) {
      return 'Thông tin này nằm ngoài dữ liệu tôi được cung cấp, bạn vui lòng liên hệ phòng Đào tạo/Công tác sinh viên.';
    }

    return `Chào bạn! Đang dùng **Demo Offline** (đã nạp **5 văn bản quy chế HUSC**) cho hồ sơ **${getActiveProfile().name}**:\n- Tiến độ: **${stats.passedCredits}/${stats.gradTarget} TC** | CPA: **${stats.cpa4 !== null ? stats.cpa4.toFixed(2) : 'Chưa có'}** | TKB: **${ttStats.totalSessions} buổi**.\nHãy thử hỏi về **lịch đăng ký HK2 2026–2027**, **điều kiện học bổng**, **cảnh báo học tập**, **phúc khảo**, **thang điểm 5 bậc**, **liêm chính AI (TT 56/2026)**, **16 mẫu đơn**, **khung CTĐT 122 TC**, hoặc nhập mã môn (VD: \`TIN3084\`)!`;
  }

  function renderSafeMarkdown(text) {
    const escaped = escapeHtml(text || '');
    const lines = escaped.split(/\r?\n/);
    const htmlBlocks = [];
    let listType = null;
    const closeList = () => { if (listType) { htmlBlocks.push(`</${listType}>`); listType = null; } };
    const formatInline = (line) => line.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
    lines.forEach((rawLine) => {
      const line = rawLine.trim();
      if (!line) { closeList(); return; }
      if (/^###\s+/.test(line)) { closeList(); htmlBlocks.push(`<h4>${formatInline(line.replace(/^###\s+/, ''))}</h4>`); return; }
      if (/^##\s+/.test(line)) { closeList(); htmlBlocks.push(`<h3>${formatInline(line.replace(/^##\s+/, ''))}</h3>`); return; }
      if (/^[-*•]\s+/.test(line)) { if (listType !== 'ul') { closeList(); htmlBlocks.push('<ul>'); listType = 'ul'; } htmlBlocks.push(`<li>${formatInline(line.replace(/^[-*•]\s+/, ''))}</li>`); return; }
      if (/^\d+\.\s+/.test(line)) { if (listType !== 'ol') { closeList(); htmlBlocks.push('<ol>'); listType = 'ol'; } htmlBlocks.push(`<li>${formatInline(line.replace(/^\d+\.\s+/, ''))}</li>`); return; }
      closeList();
      htmlBlocks.push(`<p>${formatInline(line)}</p>`);
    });
    closeList();
    return htmlBlocks.join('');
  }

  function appendChatMessage({ role, text, isDemo = false, isError = false, modelLabel = null, retryPrompt = null }) {
    const feed = document.getElementById('chatMessages');
    const timeLabel = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    const msgDiv = document.createElement('div');
    msgDiv.className = `chat-msg ${role}${isError ? ' error' : ''}`;
    const avatarIcon = role === 'user' ? 'user' : isError ? 'alert-circle' : 'bot';
    const contentHtml = role === 'user' ? `<p>${escapeHtml(text).replace(/\n/g, '<br>')}</p>` : renderSafeMarkdown(text);
    const demoCta =
      isDemo && !getApiKey()
        ? `<div class="msg-demo-cta"><span>Đang dùng <strong>Demo Offline</strong>. Nhập Gemini API Key miễn phí để mở khóa tư vấn chuyên sâu!</span><button type="button" class="btn btn-secondary btn-sm js-open-api-inline">Nhập API Key</button></div>`
        : '';
    const errorActions =
      isError && retryPrompt
        ? `<div class="msg-error-actions"><button type="button" class="btn btn-secondary btn-sm js-retry-prompt"><i data-lucide="refresh-cw"></i><span>Thử gửi lại</span></button><button type="button" class="btn btn-outline btn-sm js-fallback-offline"><i data-lucide="cpu"></i><span>Trả lời bằng Demo Offline</span></button></div>`
        : '';
    const modeTag = role === 'assistant' ? (isError ? 'Lỗi kết nối' : isDemo ? 'Demo Offline' : modelLabel || `Gemini · ${getSelectedModel()}`) : 'Bạn';

    msgDiv.innerHTML = `
      <div class="msg-avatar"><i data-lucide="${avatarIcon}"></i></div>
      <div class="msg-bubble">
        <div class="msg-content">${contentHtml}</div>
        ${demoCta}${errorActions}
        <div class="msg-meta"><span>${escapeHtml(modeTag)}</span><span>&middot;</span><span>${timeLabel}</span></div>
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
        const reply = generateOfflineDemoReply(retryPrompt);
        appendChatMessage({ role: 'assistant', text: reply, isDemo: true });
        chatHistory.push({ role: 'user', text: retryPrompt }, { role: 'model', text: reply });
      }
    });
    refreshIcons();
    return msgDiv;
  }

  function appendThinkingIndicator(statusText = 'Đang suy nghĩ') {
    const feed = document.getElementById('chatMessages');
    const el = document.createElement('div');
    el.className = 'chat-msg assistant';
    el.innerHTML = `<div class="msg-avatar"><i data-lucide="bot"></i></div><div class="msg-bubble"><div class="thinking-dots"><span class="js-thinking-label">${escapeHtml(statusText)}</span><span class="dots-anim"><span></span><span></span><span></span></span></div></div>`;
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
    const greetingTarget = userProfile.fullName
      ? `**${userProfile.fullName}** (${userProfile.currentTerm} · ${getActiveProfile().name})`
      : `sinh viên **${getActiveProfile().name} – HUSC** (${userProfile.currentTerm})`;
    const welcomeText = `Xin chào ${greetingTarget}! Mình đã đồng bộ **Lộ trình ${appState.courses.length} môn**, **CPA** (${cpaStr}), **Checklist tốt nghiệp** và **Thời khóa biểu** (${ttStats.totalSessions} buổi). Hãy chọn gợi ý bên trên hoặc đặt câu hỏi bất kỳ nhé!`;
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
        await new Promise((r) => setTimeout(r, 360));
        thinkingEl.remove();
        const demoReply = generateOfflineDemoReply(text);
        appendChatMessage({ role: 'assistant', text: demoReply, isDemo: true });
        chatHistory.push({ role: 'user', text }, { role: 'model', text: demoReply });
      } else {
        const result = await callGeminiApi(text, updateThinkingLabel);
        thinkingEl.remove();
        const label = result.isFallback ? `Gemini · ${result.usedModel} (dự phòng)` : `Gemini · ${result.usedModel}`;
        appendChatMessage({ role: 'assistant', text: result.text, isDemo: false, modelLabel: label });
        chatHistory.push({ role: 'user', text }, { role: 'model', text: result.text });
      }
    } catch (err) {
      thinkingEl.remove();
      appendChatMessage({
        role: 'assistant',
        text: `**Không thể gọi Gemini API:** ${err.message}\n\nBạn có thể nhấn **Thử gửi lại** hoặc dùng ngay **Demo Offline**.`,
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
     12. SAO LƯU / NHẬP JSON & KHÔI PHỤC MẶC ĐỊNH
     ======================================================================== */

  function exportBackupJson() {
    const prof = getActiveProfile();
    const payload = {
      app: 'HUSC-CNTT-K50-Study-Planner',
      version: 4,
      exportedAt: new Date().toISOString(),
      profileName: prof.name,
      targetCredits: prof.targetCredits,
      userProfile,
      data: {
        courses: appState.courses,
        statuses: appState.statuses,
        scores: appState.scores,
        scoreHistory: appState.scoreHistory,
        electives: appState.electives,
        capstoneMode: appState.capstoneMode,
        activeTrack: appState.activeTrack,
        timetable: appState.timetable,
        reminders: appState.reminders,
        gradChecklist: appState.gradChecklist
      }
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `HUSC_StudyPlanner_${prof.id}_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Đã xuất tệp sao lưu đầy đủ (.json) thành công!', 'success');
  }

  function importBackupJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        const source = parsed && parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
        if (!source || (!source.statuses && !source.courses)) throw new Error('Tệp JSON không đúng định dạng sao lưu.');

        const nextState = mergeRawState(source);
        nextState.notifications = appState.notifications;
        appState = nextState;
        if (parsed.targetCredits) {
          profilesStore.profiles[profilesStore.activeProfileId].targetCredits = Math.max(60, Math.min(200, Math.round(Number(parsed.targetCredits))));
        }
        if (parsed.userProfile && typeof parsed.userProfile === 'object') {
          saveUserProfile(parsed.userProfile);
          syncUserProfileFormFields();
        }
        targetRemainingOverridden = false;
        saveState();
        syncWhatIfFromStudying(true);
        renderAllViews();
        showToast(`Đã khôi phục (${appState.courses.length} môn, ${appState.timetable.length} lịch TKB, ${appState.reminders.length} nhắc nhở)!`, 'success');
      } catch (err) {
        showToast(`Nhập sao lưu thất bại: ${err.message}`, 'error');
      }
    };
    reader.readAsText(file, 'utf-8');
  }

  function resetAllStudyData() {
    if (!window.confirm(`Khôi phục toàn bộ dữ liệu hồ sơ "${getActiveProfile().name}" về mặc định ban đầu? (API Key và các hồ sơ khác vẫn được giữ nguyên.)`)) return;
    pushUndoSnapshot('Khôi phục mặc định');
    appState = createDefaultState();
    targetRemainingOverridden = false;
    activeSemesterTab = 'all';
    activeTimetableWeek = 'all';
    searchQuery = '';
    typeFilter = 'all';
    statusFilter = 'all';
    saveState();
    syncFilterInputs();
    populateWeekFilterSelect();
    syncWhatIfFromStudying(true);
    renderAllViews();
    initWelcomeMessage();
    showToast('Đã khôi phục hồ sơ hiện tại về mặc định ban đầu.', 'info', { showUndo: true });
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
    return d.toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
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
    if (diffMs < 0) return { text: `Đã quá hạn ${span}`, state: 'overdue', diffMs };
    if (diffMs <= 60 * 60 * 1000) return { text: `Gấp! Còn ${span}`, state: 'urgent', diffMs };
    if (diffMs <= 24 * 60 * 60 * 1000) return { text: `Sắp đến hạn · Còn ${span}`, state: 'urgent', diffMs };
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
      showToast('Trình duyệt không hỗ trợ Web Notification API.', 'warning');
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
      try { perm = await window.Notification.requestPermission(); } catch { perm = 'denied'; }
    }
    if (perm === 'granted') {
      appState.notifications.browserNotifEnabled = true;
      saveState();
      syncBrowserNotifUi();
      sendBrowserNotification('HUSC IT K50 — Đã bật thông báo trình duyệt!', 'Tự nhắc trước giờ vào lớp 15–30 phút và khi Deadline sắp đến hạn.', 'husc-welcome-notif');
      showToast('Đã bật thông báo trình duyệt thành công!', 'success');
    } else {
      appState.notifications.browserNotifEnabled = false;
      saveState();
      syncBrowserNotifUi();
      showToast('Trình duyệt chưa cấp quyền thông báo.', 'warning');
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
      if (alsoToast) showToast(`${title} — ${body}`, toastType);
    }
  }

  function generateSmartNotifications(allowSideEffects = false) {
    const courses = getResolvedCourses();
    const stats = computeStats(courses);
    const ttStats = computeTimetableStats();
    const now = new Date();
    const todayKey = now.toISOString().slice(0, 10);
    const jsDay = now.getDay();
    const todayTkbDay = jsDay === 0 ? 8 : jsDay + 1;
    const nowMins = now.getHours() * 60 + now.getMinutes();
    const items = [];

    // 1. LỊCH HỌC TỪ THỜI KHÓA BIỂU
    if (ttStats.conflicts.length > 0) {
      items.push({
        id: `sched-conflict-${ttStats.conflicts.length}`,
        category: 'schedule',
        priority: 100,
        title: `Phát hiện ${ttStats.conflicts.length} cặp lịch học trùng (Thứ·Tiết·Tuần)`,
        desc: 'Hãy kiểm tra lại Thời khóa biểu để điều chỉnh các môn bị giao nhau.',
        timeText: 'Cần xử lý ngay',
        targetSection: 'timetable'
      });
    }

    const todayClasses = appState.timetable.filter((ev) => ev.day === todayTkbDay).sort((a, b) => a.startPeriod - b.startPeriod);
    todayClasses.forEach((ev) => {
      const startTimeStr = PERIOD_TIMES[ev.startPeriod]?.start || '07:00';
      const endTimeStr = PERIOD_TIMES[ev.endPeriod]?.end || '09:40';
      const minsUntilStart = parseHHMMToMinutes(startTimeStr) - nowMins;
      const minsUntilEnd = parseHHMMToMinutes(endTimeStr) - nowMins;

      if (minsUntilStart > 0 && minsUntilStart <= 30) {
        const urgentId = `sched-soon-${todayKey}-${ev.id}`;
        const title = `Sắp vào lớp sau ${minsUntilStart} phút: ${ev.maHP || ev.tenHP}`;
        const desc = `${ev.tenHP} · Tiết ${ev.startPeriod}–${ev.endPeriod} (${formatWeekShort(ev)}) · Phòng ${ev.room || 'N/A'}.`;
        items.push({ id: urgentId, category: 'schedule', priority: 98, title, desc, timeText: `Bắt đầu lúc ${startTimeStr}`, targetSection: 'timetable' });
        if (allowSideEffects) pushBrowserOnce(`push-${urgentId}`, title, desc, true, 'info');
      } else if (minsUntilStart <= 0 && minsUntilEnd > 0) {
        items.push({
          id: `sched-now-${todayKey}-${ev.id}`,
          category: 'schedule',
          priority: 92,
          title: `Đang trong giờ học: ${ev.maHP || ev.tenHP}`,
          desc: `Phòng ${ev.room || 'N/A'} · Tiết ${ev.startPeriod}–${ev.endPeriod} (còn ${minsUntilEnd} phút).`,
          timeText: `${startTimeStr}–${endTimeStr}`,
          targetSection: 'timetable'
        });
      }
    });

    if (todayClasses.length > 0) {
      const listSummary = todayClasses.map((ev) => `${ev.maHP || ev.tenHP} (T${ev.startPeriod}–${ev.endPeriod}, ${formatWeekShort(ev)}${ev.room ? ', ' + ev.room : ''})`).join(' · ');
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
      const tomorrowClasses = appState.timetable.filter((ev) => ev.day === tomorrowDay).sort((a, b) => a.startPeriod - b.startPeriod);
      if (tomorrowClasses.length > 0) {
        items.push({
          id: `sched-tomorrow-${todayKey}-${tomorrowClasses.length}`,
          category: 'schedule',
          priority: 52,
          title: `Lịch ngày mai (${DAY_LABELS[tomorrowDay]}): ${tomorrowClasses.length} buổi`,
          desc: `Hôm nay trống lịch. Ngày mai: ${tomorrowClasses.map((ev) => `${ev.maHP || ev.tenHP} (T${ev.startPeriod}–${ev.endPeriod})`).join(', ')}.`,
          timeText: 'Ngày mai',
          targetSection: 'timetable'
        });
      }
    }

    // 2. CẢNH BÁO HỌC VỤ (CPA < 2.0 chỉ khi gradedCredits > 0, Điểm F, Học lại > 5%, 4 Môn tiên quyết)
    if (stats.gradedCredits > 0 && stats.cpa4 !== null && stats.cpa4 < 2.0) {
      items.push({
        id: `acad-cpa-low-${stats.cpa4.toFixed(2)}`,
        category: 'academic',
        priority: 96,
        title: `Cảnh báo học vụ: CPA hiện là ${stats.cpa4.toFixed(2)} / 4.0 (< 2.00)`,
        desc: 'CPA dưới 2.00 có nguy cơ bị giới hạn tín chỉ đăng ký (tối đa 14 TC/kỳ). Hãy mở công cụ GPA/CPA để lập kế hoạch cải thiện.',
        timeText: 'Mức cảnh báo cao',
        targetSection: 'gpa'
      });
    }

    if (stats.gradedCredits > 0 && stats.failedCourses.length > 0) {
      const failCodes = stats.failedCourses.map((c) => c.maHP).join(', ');
      items.push({
        id: `acad-failed-${failCodes}`,
        category: 'academic',
        priority: 95,
        title: `Có ${stats.failedCourses.length} học phần điểm F (< 4.0) cần học lại`,
        desc: `Danh sách: ${failCodes}. Hãy ưu tiên đăng ký học lại để tránh trễ tiến độ.`,
        timeText: 'Cần đăng ký học lại',
        targetSection: 'roadmap'
      });
    }

    if (stats.totalCreditsOk && !stats.creditStructureOk) {
      const missParts = [];
      if (stats.mandatoryMissing > 0) missParts.push(`${stats.mandatoryMissing} TC Bắt buộc`);
      if (stats.electiveMissing > 0) missParts.push(`${stats.electiveMissing} TC Tự chọn & TN`);
      if (stats.unpassedPrereqs.length > 0) missParts.push(`${stats.unpassedPrereqs.length} môn tiên quyết cốt lõi`);
      items.push({
        id: `acad-credit-structure-${stats.mandatoryMissing}-${stats.electiveMissing}-${stats.unpassedPrereqs.length}`,
        category: 'academic',
        priority: 92,
        title: `Đủ ${stats.gradTarget} TC tổng nhưng thiếu cơ cấu Bắt buộc / Tự chọn`,
        desc: `Còn thiếu: ${missParts.join(', ')}. Hoàn tất đủ cơ cấu mới đạt điều kiện xét tốt nghiệp.`,
        timeText: 'Chưa đủ cơ cấu TN',
        targetSection: 'dashboard'
      });
    }

    if (stats.retakeRatioPercent > 5) {
      items.push({
        id: `acad-retake-limit-${stats.retakeCredits}`,
        category: 'academic',
        priority: 86,
        title: `Tín chỉ học lại/cải thiện vượt 5% (${stats.retakeCredits} TC)`,
        desc: `Chiếm ${stats.retakeRatioPercent.toFixed(1)}% mốc ${stats.gradTarget} TC — theo quy chế tín chỉ, bằng Giỏi / Xuất sắc sẽ bị giảm 1 bậc.`,
        timeText: 'Quy chế xếp hạng bằng',
        targetSection: 'gpa'
      });
    }

    if (stats.unpassedPrereqs.length > 0) {
      const prereqCodes = stats.unpassedPrereqs.map((c) => c.maHP).join(', ');
      items.push({
        id: `acad-prereq-${prereqCodes}`,
        category: 'academic',
        priority: 72,
        title: `Còn ${stats.unpassedPrereqs.length}/${stats.prereqCourses.length} môn tiên quyết cốt lõi chưa qua`,
        desc: `Các môn mở khóa đồ án Năm 3–4: ${prereqCodes}. Tuyệt đối không để nợ môn!`,
        timeText: 'Nguyên tắc vàng #1',
        targetSection: 'roadmap'
      });
    }

    // 3. DEADLINE / LỊCH THI CÁ NHÂN & GẮN MÔN HỌC
    const typeTag = { assignment: 'Bài tập', midterm: 'Thi GK', final: 'Thi CK', other: '' };
    appState.reminders
      .filter((r) => !r.done)
      .slice()
      .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime())
      .forEach((r) => {
        const cd = formatCountdownVi(r.dueAt, now);
        const prioLabel = r.priority === 'high' ? 'Ưu tiên Cao' : r.priority === 'medium' ? 'Trung bình' : 'Thấp';
        const prefix = r.courseCode ? `[${r.courseCode}${typeTag[r.type] ? ' · ' + typeTag[r.type] : ''}] ` : '';
        items.push({
          id: `rem-${r.id}`,
          reminderId: r.id,
          category: 'deadline',
          priority: cd.state === 'overdue' || cd.state === 'urgent' ? 94 : r.priority === 'high' ? 84 : 68,
          title: `${prefix}${r.title}`,
          desc: `${prioLabel} · Hạn: ${formatDateTimeVi(r.dueAt)}`,
          timeText: cd.text,
          isUrgentTime: cd.state === 'urgent' || cd.state === 'overdue',
          targetTab: 'reminders'
        });

        if (allowSideEffects && cd.diffMs > 0) {
          if (cd.diffMs <= 30 * 60 * 1000) pushBrowserOnce(`push-rem-30m-${r.id}`, `Deadline gấp: ${prefix}${r.title}`, `${cd.text}`, true, 'warning');
          else if (cd.diffMs <= 24 * 60 * 60 * 1000) pushBrowserOnce(`push-rem-24h-${r.id}`, `Sắp đến hạn: ${prefix}${r.title}`, `${cd.text}`, false);
        }
      });

    // 4. CỘT MỐC THÀNH TÍCH
    const milestones = [
      { id: 'ms-127', reached: stats.passedCredits >= stats.gradTarget, title: `Chúc mừng! Đạt mốc tốt nghiệp (${stats.gradTarget}+ TC)`, desc: `Đã tích lũy ${stats.passedCredits}/${stats.gradTarget} TC (${stats.progressPercent.toFixed(1)}%).`, priority: 90 },
      { id: 'ms-80', reached: stats.progressPercent >= 80, title: 'Cột mốc 80% — Sắp chạm đích tốt nghiệp!', desc: `Đã hoàn thành ${stats.passedCredits}/${stats.gradTarget} TC.`, priority: 82 },
      { id: 'ms-50', reached: stats.progressPercent >= 50, title: 'Cột mốc 50% — Đi được nửa chặng đường!', desc: `Đã tích lũy ${stats.passedCredits}/${stats.gradTarget} TC.`, priority: 76 },
      { id: 'ms-prereq-all', reached: stats.prereqCourses.length > 0 && stats.unpassedPrereqs.length === 0, title: 'Hoàn thành 4/4 môn tiên quyết cốt lõi!', desc: 'Mở khóa an toàn toàn bộ đồ án Năm 3–4.', priority: 80 }
    ];

    let unlockedChanged = false;
    milestones.forEach((m) => {
      if (!m.reached) return;
      items.push({ id: m.id, category: 'milestone', priority: m.priority, title: m.title, desc: m.desc, timeText: 'Cột mốc đạt được', targetSection: 'dashboard' });
      if (!appState.notifications.unlockedMilestones.includes(m.id)) {
        appState.notifications.unlockedMilestones.push(m.id);
        unlockedChanged = true;
        if (allowSideEffects) {
          showToast(`🏆 ${m.title}`, 'success');
          sendBrowserNotification(`🏆 ${m.title}`, m.desc, m.id);
        }
      }
    });
    if (unlockedChanged) saveState();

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
    const filtered = activeNotifCategory === 'all' ? latestNotifications : latestNotifications.filter((n) => n.category === activeNotifCategory);

    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="notif-empty"><i data-lucide="bell-off"></i><p>Không có thông báo nào trong mục này.</p></div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((n) => {
        const meta = NOTIF_CATEGORY_META[n.category] || NOTIF_CATEGORY_META.schedule;
        const isUnread = !readSet.has(n.id);
        return `
          <div class="notif-item ${isUnread ? 'unread' : ''}" data-notif-id="${escapeHtml(n.id)}">
            <span class="notif-cat-icon notif-cat-${n.category}"><i data-lucide="${meta.icon}"></i></span>
            <div class="notif-item-body">
              <div class="notif-item-top">
                <span class="notif-cat-tag ${n.category}">${meta.label}</span>
                ${isUnread ? '<span class="notif-unread-dot" title="Chưa đọc"></span>' : ''}
              </div>
              <div class="notif-item-title">${escapeHtml(n.title)}</div>
              <div class="notif-item-desc">${escapeHtml(n.desc)}</div>
              <div class="notif-item-time" ${n.isUrgentTime ? 'style="color:var(--danger);font-weight:700;"' : ''}>${escapeHtml(n.timeText)}</div>
            </div>
            <button type="button" class="notif-dismiss-btn js-notif-dismiss" data-dismiss-id="${escapeHtml(n.id)}" data-rem-id="${escapeHtml(n.reminderId || '')}" title="Xóa thông báo" aria-label="Xóa thông báo">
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
        if (btn.dataset.remId) deletePersonalReminder(btn.dataset.remId);
        else dismissNotification(btn.dataset.dismissId);
      });
    });
  }

  function renderPersonalReminders() {
    const listEl = document.getElementById('personalReminderList');
    if (!listEl) return;
    if (appState.reminders.length === 0) {
      listEl.innerHTML = `<div class="notif-empty"><i data-lucide="calendar-check-2"></i><p>Chưa có nhắc nhở cá nhân nào. Tạo nhanh hạn ĐK tín chỉ hoặc lịch thi ở trên!</p></div>`;
      return;
    }

    const now = new Date();
    const sorted = appState.reminders.slice().sort((a, b) => Number(a.done) - Number(b.done) || new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());
    const prioMap = { high: { label: 'Cao', cls: 'prio-high' }, medium: { label: 'Trung bình', cls: 'prio-medium' }, low: { label: 'Thấp', cls: 'prio-low' } };
    const typeMap = { assignment: 'Bài tập', midterm: 'Thi GK', final: 'Thi CK', other: '' };

    listEl.innerHTML = sorted
      .map((r) => {
        const p = prioMap[r.priority] || prioMap.medium;
        const cd = formatCountdownVi(r.dueAt, now);
        const cdCls = r.done ? '' : cd.state === 'overdue' ? 'overdue' : cd.state === 'urgent' ? 'urgent' : '';
        const tagCourse = r.courseCode ? `<span class="prio-pill prio-low">${escapeHtml(r.courseCode)}${typeMap[r.type] ? ' · ' + typeMap[r.type] : ''}</span>` : '';
        return `
          <div class="reminder-item ${r.done ? 'done' : ''}">
            <button type="button" class="reminder-check-btn js-rem-toggle" data-id="${escapeHtml(r.id)}" aria-label="Hoàn thành nhắc nhở"><i data-lucide="check"></i></button>
            <div class="reminder-info">
              <div class="reminder-title">${escapeHtml(r.title)}</div>
              <div class="reminder-meta">
                ${tagCourse}
                <span class="prio-pill ${p.cls}">${p.label}</span>
                <span>${formatDateTimeVi(r.dueAt)}</span>
                <span class="countdown-badge ${cdCls}">${r.done ? 'Đã xong' : cd.text}</span>
              </div>
            </div>
            <button type="button" class="notif-dismiss-btn js-rem-del" data-id="${escapeHtml(r.id)}" aria-label="Xóa nhắc nhở"><i data-lucide="trash-2"></i></button>
          </div>
        `;
      })
      .join('');

    listEl.querySelectorAll('.js-rem-toggle').forEach((btn) => btn.addEventListener('click', () => toggleReminderDone(btn.dataset.id)));
    listEl.querySelectorAll('.js-rem-del').forEach((btn) => btn.addEventListener('click', () => deletePersonalReminder(btn.dataset.id)));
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
      if (!appState.notifications.readIds.includes(n.id)) appState.notifications.readIds.push(n.id);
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

  function addPersonalReminder(title, dueAt, priority, extras = {}) {
    pushUndoSnapshot(`Thêm nhắc nhở "${title.trim()}"`);
    const newRem = {
      id: `rem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: title.trim(),
      dueAt,
      priority: ['high', 'medium', 'low'].includes(priority) ? priority : 'medium',
      type: ['assignment', 'midterm', 'final', 'other'].includes(extras.type) ? extras.type : 'other',
      courseCode: String(extras.courseCode || '').trim(),
      courseName: String(extras.courseName || '').trim(),
      done: false,
      createdAt: new Date().toISOString()
    };
    appState.reminders.push(newRem);
    saveState();
    renderRoadmap();
    renderTimetable();
    renderDashboard();
    evaluateAndRenderNotifications(true);
    showToast(`Đã tạo nhắc nhở "${newRem.title}" và đồng bộ lên Quả chuông!`, 'success', { showUndo: true });
  }

  function toggleReminderDone(id) {
    pushUndoSnapshot('Cập nhật trạng thái nhắc nhở');
    appState.reminders = appState.reminders.map((r) => (r.id === id ? { ...r, done: !r.done } : r));
    saveState();
    renderRoadmap();
    renderTimetable();
    renderDashboard();
    evaluateAndRenderNotifications(false);
  }

  function deletePersonalReminder(id) {
    const found = appState.reminders.find((r) => r.id === id);
    if (!found) return;
    pushUndoSnapshot(`Xóa nhắc nhở "${found.title}"`);
    appState.reminders = appState.reminders.filter((r) => r.id !== id);
    saveState();
    renderRoadmap();
    renderTimetable();
    renderDashboard();
    evaluateAndRenderNotifications(false);
    showToast('Đã xóa nhắc nhở.', 'info', { showUndo: true });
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
    if (dd) { dd.classList.remove('hidden'); dd.classList.add('open'); }
    if (btn) btn.setAttribute('aria-expanded', 'true');
    evaluateAndRenderNotifications(false);
  }

  function closeNotifDropdown() {
    const dd = document.getElementById('notifDropdown');
    const btn = document.getElementById('notifBellBtn');
    if (dd) { dd.classList.remove('open'); dd.classList.add('hidden'); }
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  /* ========================================================================
     13. ĐIỀU HƯỚNG, DARK/LIGHT MODE, MODAL & TOAST
     ======================================================================== */

  function switchSection(sectionId) {
    const resolvedId = sectionId === 'ai-handbook' ? 'ai' : sectionId;
    currentSection = resolvedId;
    document.querySelectorAll('.app-section').forEach((sec) => sec.classList.toggle('active', sec.id === `section-${resolvedId}`));
    document.querySelectorAll('.nav-link, .mobile-nav-btn').forEach((btn) => btn.classList.toggle('active', btn.dataset.section === resolvedId));

    if (resolvedId === 'dashboard') renderDashboard();
    else if (resolvedId === 'roadmap') renderRoadmap();
    else if (resolvedId === 'gpa') renderGpaModule();
    else if (resolvedId === 'timetable') renderTimetable();
    else if (resolvedId === 'ai') { renderAiContextSidebar(); updateApiStatusUi(); }
    else if (resolvedId === 'handbook') { renderHandbook(); }

    refreshIcons();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function initTheme() {
    let saved = 'light';
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.THEME);
      if (stored === 'dark' || stored === 'light') saved = stored;
      else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) saved = 'dark';
    } catch { saved = 'light'; }
    applyTheme(saved);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(STORAGE_KEYS.THEME, theme); } catch { /* ignore */ }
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
    const keyInput = document.getElementById('geminiApiKeyInput');
    keyInput.value = getApiKey();
    keyInput.type = 'password';
    document.getElementById('geminiModelSelect').value = getSelectedModel();
    updateApiStatusUi();
    document.getElementById('apiModalBackdrop').classList.remove('hidden');
    refreshIcons();
    setTimeout(() => keyInput.focus(), 60);
  }

  function closeApiModal() {
    document.getElementById('apiModalBackdrop').classList.add('hidden');
  }

  /* ========================================================================
     13B. COMMAND PALETTE (TÌM KIẾM NHANH TOÀN CỤC — Ctrl+K)
     ======================================================================== */

  function jumpToCourseRow(courseId) {
    const course = getResolvedCourses().find((c) => c.id === courseId);
    if (!course) return;
    activeSemesterTab = course.hocKy;
    searchQuery = '';
    typeFilter = 'all';
    statusFilter = 'all';
    syncFilterInputs();
    switchSection('roadmap');

    setTimeout(() => {
      const row = document.querySelector(`#courseTableBody tr[data-course-id="${courseId}"]`);
      if (row) {
        row.scrollIntoView({ behavior: 'smooth', block: 'center' });
        row.classList.remove('course-row-flash');
        void row.offsetWidth;
        row.classList.add('course-row-flash');
        const gradeEl = row.querySelector('[data-grade-input]');
        if (gradeEl) {
          gradeEl.focus();
          gradeEl.select();
        }
      }
    }, 80);
  }

  function openTargetGpaGoal(targetGpa) {
    switchSection('gpa');
    const val = Number(targetGpa).toFixed(2);
    const input = document.getElementById('targetCpaInput');
    if (input) input.value = val;
    document.querySelectorAll('[data-target-cpa]').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.targetCpa).toFixed(2) === val);
    });
    renderTargetCpaResult();
    setTimeout(() => {
      document.querySelector('.target-cpa-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
    const label = targetGpa >= 3.6 ? 'Xuất sắc' : targetGpa >= 3.2 ? 'Giỏi' : 'Khá';
    showToast(`Đã tính mục tiêu tốt nghiệp bằng ${label} (CPA ${val}).`, 'success');
  }

  function buildCommandItems() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const navItems = [
      {
        id: 'nav-dashboard',
        group: 'Chuyển tab nhanh',
        icon: 'layout-dashboard',
        title: 'Mở Tổng quan (Dashboard)',
        sub: 'KPI tín chỉ, CPA, Checklist tốt nghiệp & Biểu đồ',
        badge: 'Tab',
        keywords: 'dashboard tong quan trang chu kpi bieu do dieu kien tot nghiep',
        action: () => switchSection('dashboard')
      },
      {
        id: 'nav-roadmap',
        group: 'Chuyển tab nhanh',
        icon: 'map',
        title: 'Mở Danh sách học phần & Điểm',
        sub: 'Danh sách học phần 4 năm, Kỳ Hè, nhập điểm & học cải thiện',
        badge: 'Tab',
        keywords: 'danh sach hoc phan diem so lo trinh mon hoc ky he hoc lai cai thien roadmap',
        action: () => switchSection('roadmap')
      },
      {
        id: 'nav-gpa',
        group: 'Chuyển tab nhanh',
        icon: 'calculator',
        title: 'Mở Công cụ tính GPA / CPA',
        sub: 'Bảng GPA từng học kỳ, giả lập What-if & Mục tiêu tốt nghiệp',
        badge: 'Tab',
        keywords: 'gpa cpa tinh diem what if gia lap xep loai',
        action: () => switchSection('gpa')
      },
      {
        id: 'nav-timetable',
        group: 'Chuyển tab nhanh',
        icon: 'calendar-days',
        title: 'Mở Thời khóa biểu (TKB)',
        sub: 'Hôm nay học gì, lưới TKB theo tuần, kéo-thả & xuất Excel',
        badge: 'Tab',
        keywords: 'mo tkb thoi khoa bieu lich hoc hom nay tuan',
        action: () => switchSection('timetable')
      },
      {
        id: 'nav-ai',
        group: 'Chuyển tab nhanh',
        icon: 'sparkles',
        title: 'Mở Trợ lý AI Học vụ',
        sub: 'Chatbot Gemini AI tư vấn lộ trình, CPA, điểm thấp & TKB',
        badge: 'Tab',
        keywords: 'ai tro ly gemini chatbot hoi dap tu van',
        action: () => switchSection('ai')
      },
      {
        id: 'nav-handbook',
        group: 'Chuyển tab nhanh',
        icon: 'book-open',
        title: 'Mở Quy chế & Cẩm nang HUSC',
        sub: '3 định hướng nghề nghiệp, 3 nguyên tắc vàng & tra cứu quy chế tín chỉ',
        badge: 'Tab',
        keywords: 'quy che cam nang dinh huong nguyen tac vang tin chi',
        action: () => switchSection('handbook')
      }
    ];

    const quickCommands = [
      {
        id: 'cmd-target-gioi',
        group: 'Lệnh nhanh',
        icon: 'target',
        title: 'Tính mục tiêu bằng Giỏi (CPA 3.20)',
        sub: 'Tính điểm tối thiểu cần đạt cho các tín chỉ còn lại',
        badge: 'GPA',
        keywords: 'tinh muc tieu gioi bang gioi 3.2 3.20 cpa',
        action: () => openTargetGpaGoal(3.2)
      },
      {
        id: 'cmd-target-xuatsac',
        group: 'Lệnh nhanh',
        icon: 'award',
        title: 'Tính mục tiêu bằng Xuất sắc (CPA 3.60)',
        sub: 'Tính điểm tối thiểu cần đạt cho bằng Xuất sắc',
        badge: 'GPA',
        keywords: 'tinh muc tieu xuat sac bang xuat sac 3.6 3.60 cpa',
        action: () => openTargetGpaGoal(3.6)
      },
      {
        id: 'cmd-target-kha',
        group: 'Lệnh nhanh',
        icon: 'check-circle-2',
        title: 'Tính mục tiêu bằng Khá (CPA 2.50)',
        sub: 'Tính điểm tối thiểu cần đạt cho bằng Khá',
        badge: 'GPA',
        keywords: 'tinh muc tieu kha bang kha 2.5 2.50 cpa',
        action: () => openTargetGpaGoal(2.5)
      },
      {
        id: 'cmd-export-xlsx',
        group: 'Lệnh nhanh',
        icon: 'file-spreadsheet',
        title: 'Xuất Thời khóa biểu ra Excel (.xlsx)',
        sub: 'Tải file Thoi_khoa_bieu_HUSC.xlsx gồm 2 sheet chi tiết',
        badge: 'Excel',
        keywords: 'xuat excel xlsx tai tkb thoi khoa bieu',
        action: () => exportTimetableToXlsx()
      },
      {
        id: 'cmd-toggle-theme',
        group: 'Lệnh nhanh',
        icon: isDark ? 'sun' : 'moon',
        title: isDark ? 'Đổi sang giao diện Light Mode (Sáng)' : 'Đổi sang giao diện Dark Mode (Tối)',
        sub: 'Chuyển đổi nhanh chế độ hiển thị Sáng / Tối',
        badge: 'Theme',
        keywords: 'doi dark mode light mode giao dien toi sang theme',
        action: () => applyTheme(isDark ? 'light' : 'dark')
      },
      {
        id: 'cmd-prereq-map',
        group: 'Lệnh nhanh',
        icon: 'network',
        title: 'Mở Sơ đồ Tiên quyết (Prerequisite Map)',
        sub: 'Xem cây phụ thuộc các học phần cốt lõi CNTT HUSC',
        badge: 'Sơ đồ',
        keywords: 'so do tien quyet phu thuoc cay mon hoc',
        action: () => openPrereqMapModal()
      },
      {
        id: 'cmd-add-schedule',
        group: 'Lệnh nhanh',
        icon: 'calendar-plus',
        title: 'Thêm lịch học mới vào Thời khóa biểu',
        sub: 'Mở hộp thoại thêm buổi học kèm chọn phạm vi tuần',
        badge: 'TKB',
        keywords: 'them lich hoc moi tkb',
        action: () => { switchSection('timetable'); openScheduleModal(); }
      },
      {
        id: 'cmd-sample-tkb',
        group: 'Lệnh nhanh',
        icon: 'sparkles',
        title: 'Tạo Thời khóa biểu mẫu Kỳ 1',
        sub: 'Nạp nhanh 6 buổi học mẫu có đủ tuần chẵn / lẻ / khoảng tuần',
        badge: 'TKB',
        keywords: 'tao tkb mau ky 1 thoi khoa bieu mau',
        action: () => { switchSection('timetable'); loadSampleKy1Timetable(); }
      },
      {
        id: 'cmd-add-course',
        group: 'Lệnh nhanh',
        icon: 'book-plus',
        title: 'Thêm học phần mới vào lộ trình',
        sub: 'Tùy chỉnh chương trình đào tạo theo khóa / chuyên ngành',
        badge: 'Lộ trình',
        keywords: 'them hoc phan moi tao mon hoc',
        action: () => { switchSection('roadmap'); openCourseModal(null); }
      },
      {
        id: 'cmd-user-profile',
        group: 'Lệnh nhanh',
        icon: 'user-circle-2',
        title: 'Mở Thông tin cá nhân (User Profile)',
        sub: userProfile.fullName ? `${userProfile.fullName} · ${userProfile.currentTerm}` : `Cập nhật họ tên, ngày sinh & kỳ học hiện tại (${userProfile.currentTerm})`,
        badge: 'Hồ sơ',
        keywords: 'thong tin ca nhan ho ten ngay sinh user profile ky hoc hien tai',
        action: () => openUserProfileModal()
      },
      {
        id: 'cmd-open-api',
        group: 'Lệnh nhanh',
        icon: 'key-round',
        title: 'Cài đặt Gemini API Key',
        sub: 'Nhập / xóa khóa API cá nhân hoặc chọn mô hình Gemini',
        badge: 'AI',
        keywords: 'cai dat gemini api key khoa ai',
        action: () => openApiModal()
      },
      {
        id: 'cmd-open-notif',
        group: 'Lệnh nhanh',
        icon: 'bell',
        title: 'Mở Trung tâm Thông báo & Nhắc nhở',
        sub: 'Xem lịch học hôm nay, cảnh báo học vụ & deadline thi',
        badge: 'Chuông',
        keywords: 'thong bao nhac nho chuong deadline lich thi',
        action: () => openNotifDropdown()
      },
      {
        id: 'cmd-toggle-privacy',
        group: 'Lệnh nhanh',
        icon: privacyModeEnabled ? 'eye' : 'eye-off',
        title: privacyModeEnabled ? 'Tắt chế độ riêng tư (Hiện lại điểm số)' : 'Bật chế độ riêng tư (Privacy Blur — Ẩn điểm số)',
        sub: 'Làm mờ CPA, điểm chữ, điểm hệ 10 & biểu đồ GPA khi chiếu màn hình',
        badge: 'Privacy',
        keywords: 'an diem rieng tu privacy blur mat eye che diem',
        action: () => togglePrivacyMode()
      },
      {
        id: 'cmd-rescue-filter',
        group: 'Lệnh nhanh',
        icon: 'life-buoy',
        title: 'Lọc các môn cần cứu (D, D+, C)',
        sub: 'Xem ngay các môn 4.0–6.4 kèm mức tăng CPA nếu cải thiện lên 8.5 (A)',
        badge: 'Cải thiện',
        keywords: 'mon can cuu cai thien diem thap d c loc',
        action: () => {
          rescueFilterOnly = true;
          activeSemesterTab = 'all';
          searchQuery = '';
          typeFilter = 'all';
          statusFilter = 'all';
          syncFilterInputs();
          switchSection('roadmap');
        }
      },
      {
        id: 'cmd-share-qr',
        group: 'Lệnh nhanh',
        icon: 'qr-code',
        title: 'Chia sẻ Thời khóa biểu / Lộ trình qua Link & Mã QR',
        sub: 'Tạo link rút gọn nén URL Hash và mã QR quét nhanh bằng điện thoại',
        badge: 'QR',
        keywords: 'chia se link qr code ma qr gui tkb lo trinh',
        action: () => openShareModal('tkb')
      },
      {
        id: 'cmd-export-json',
        group: 'Lệnh nhanh',
        icon: 'download',
        title: 'Xuất tệp sao lưu dữ liệu (.json)',
        sub: 'Sao lưu toàn bộ hồ sơ học tập, điểm số và TKB',
        badge: 'Backup',
        keywords: 'xuat sao luu json backup du lieu',
        action: () => exportBackupJson()
      }
    ];

    if (undoStack.length > 0) {
      quickCommands.unshift({
        id: 'cmd-undo',
        group: 'Lệnh nhanh',
        icon: 'undo-2',
        title: `Hoàn tác: ${undoStack[undoStack.length - 1].label}`,
        sub: 'Khôi phục trạng thái ngay trước đó (Ctrl+Z)',
        badge: 'Ctrl+Z',
        keywords: 'hoan tac undo quay lai ctrl z',
        action: () => performUndo()
      });
    }
    if (redoStack.length > 0) {
      quickCommands.unshift({
        id: 'cmd-redo',
        group: 'Lệnh nhanh',
        icon: 'redo-2',
        title: `Làm lại: ${redoStack[redoStack.length - 1].label}`,
        sub: 'Áp dụng lại bước vừa hoàn tác (Ctrl+Y)',
        badge: 'Ctrl+Y',
        keywords: 'lam lai redo ctrl y',
        action: () => performRedo()
      });
    }

    const courseItems = getResolvedCourses().map((c) => {
      const scoreInfo = c.diemHe10 !== null && c.gradeInfo ? ` · Điểm ${c.diemHe10.toFixed(1)} (${c.gradeInfo.letter})` : '';
      return {
        id: `course-${c.id}`,
        group: 'Học phần',
        icon: 'book-open',
        title: `${c.maHP} — ${c.tenHP}`,
        sub: `${c.hocKy} (${c.namHoc}) · ${c.soTC} TC · ${c.trangThai}${scoreInfo}`,
        badge: c.hocKy,
        keywords: `${c.maHP} ${c.tenHP} ${c.hocKy} ${c.loaiHP} ${c.trangThai}`,
        action: () => jumpToCourseRow(c.id)
      };
    });

    return [...quickCommands, ...navItems, ...courseItems];
  }

  function renderCmdPaletteResults(rawQuery = '') {
    const container = document.getElementById('cmdPaletteResults');
    const metaEl = document.getElementById('cmdPaletteMeta');
    if (!container) return;

    const q = normalizeVietnamese(rawQuery.trim());
    const allItems = buildCommandItems();

    let filtered = [];
    if (!q) {
      // Hiển thị gọn: 6 lệnh nhanh nổi bật + 5 tab + 5 môn đầu (ưu tiên môn đang học)
      const cmds = allItems.filter((x) => x.group === 'Lệnh nhanh').slice(0, 6);
      const navs = allItems.filter((x) => x.group === 'Chuyển tab nhanh');
      const courses = allItems.filter((x) => x.group === 'Học phần').slice(0, 6);
      filtered = [...cmds, ...navs, ...courses];
    } else {
      const tokens = q.split(/\s+/).filter(Boolean);
      filtered = allItems
        .map((item) => {
          const hay = normalizeVietnamese(`${item.title} ${item.sub} ${item.keywords}`);
          const matchesAll = tokens.every((tok) => hay.includes(tok));
          if (!matchesAll) return null;
          let score = 0;
          const titleNorm = normalizeVietnamese(item.title);
          if (titleNorm.startsWith(q)) score += 100;
          else if (titleNorm.includes(q)) score += 60;
          if (item.group === 'Lệnh nhanh') score += 18;
          else if (item.group === 'Chuyển tab nhanh') score += 14;
          else score += 10;
          return { item, score };
        })
        .filter(Boolean)
        .sort((a, b) => b.score - a.score)
        .slice(0, 18)
        .map((x) => x.item);
    }

    cmdPaletteItems = filtered;
    cmdSelectedIndex = 0;
    if (metaEl) {
      metaEl.textContent = q ? `Tìm thấy ${filtered.length} kết quả` : `Gợi ý nhanh · ${allItems.length} mục`;
    }

    if (filtered.length === 0) {
      container.innerHTML = `<div class="cmd-empty">Không tìm thấy học phần hoặc lệnh phù hợp với "<strong>${escapeHtml(rawQuery)}</strong>". Thử gõ mã môn (VD: <code>TIN3084</code>), <code>mở TKB</code>, <code>xuất Excel</code> hoặc <code>Dark Mode</code>.</div>`;
      return;
    }

    let html = '';
    let lastGroup = '';
    filtered.forEach((item, idx) => {
      if (item.group !== lastGroup) {
        html += `<div class="cmd-group-label">${escapeHtml(item.group)}</div>`;
        lastGroup = item.group;
      }
      html += `
        <button type="button" class="cmd-item ${idx === 0 ? 'active' : ''}" data-cmd-idx="${idx}" role="option" aria-selected="${idx === 0 ? 'true' : 'false'}">
          <span class="cmd-item-icon"><i data-lucide="${item.icon}"></i></span>
          <span class="cmd-item-text">
            <div class="cmd-item-title">${escapeHtml(item.title)}</div>
            <div class="cmd-item-sub">${escapeHtml(item.sub)}</div>
          </span>
          <span class="cmd-item-badge">${escapeHtml(item.badge)}</span>
        </button>
      `;
    });

    container.innerHTML = html;
    container.querySelectorAll('.cmd-item').forEach((btn) => {
      const idx = Number(btn.dataset.cmdIdx);
      btn.addEventListener('mouseenter', () => setCmdActiveIndex(idx, false));
      btn.addEventListener('click', () => executeCmdAtIndex(idx));
    });
    refreshIcons();
  }

  function setCmdActiveIndex(newIdx, shouldScroll = true) {
    if (cmdPaletteItems.length === 0) return;
    cmdSelectedIndex = ((newIdx % cmdPaletteItems.length) + cmdPaletteItems.length) % cmdPaletteItems.length;
    const container = document.getElementById('cmdPaletteResults');
    if (!container) return;
    container.querySelectorAll('.cmd-item').forEach((el) => {
      const isAct = Number(el.dataset.cmdIdx) === cmdSelectedIndex;
      el.classList.toggle('active', isAct);
      el.setAttribute('aria-selected', String(isAct));
      if (isAct && shouldScroll) {
        el.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function executeCmdAtIndex(idx) {
    const item = cmdPaletteItems[idx];
    if (!item) return;
    closeCmdPalette();
    try {
      item.action();
    } catch {
      showToast('Không thể thực thi lệnh này.', 'error');
    }
  }

  function openCmdPalette() {
    closeNotifDropdown();
    const backdrop = document.getElementById('cmdPaletteBackdrop');
    const input = document.getElementById('cmdPaletteInput');
    if (!backdrop || !input) return;
    cmdPaletteOpen = true;
    backdrop.classList.remove('hidden');
    input.value = '';
    renderCmdPaletteResults('');
    setTimeout(() => input.focus(), 20);
  }

  function closeCmdPalette() {
    const backdrop = document.getElementById('cmdPaletteBackdrop');
    if (!backdrop) return;
    cmdPaletteOpen = false;
    backdrop.classList.add('hidden');
  }

  function toggleCmdPalette() {
    if (cmdPaletteOpen) closeCmdPalette();
    else openCmdPalette();
  }

  /* ========================================================================
     13C. CHẾ ĐỘ RIÊNG TƯ (PRIVACY BLUR) & CHIA SẺ LINK / MÃ QR (URL HASH)
     ======================================================================== */

  function initPrivacyMode() {
    let saved = false;
    try {
      saved = localStorage.getItem(STORAGE_KEYS.PRIVACY) === '1';
    } catch { saved = false; }
    applyPrivacyMode(saved, false);
  }

  function applyPrivacyMode(enabled, notify = false) {
    privacyModeEnabled = Boolean(enabled);
    document.body.classList.toggle('privacy-mode', privacyModeEnabled);
    try {
      localStorage.setItem(STORAGE_KEYS.PRIVACY, privacyModeEnabled ? '1' : '0');
    } catch { /* ignore */ }

    const btn = document.getElementById('privacyToggleBtn');
    if (btn) {
      btn.classList.toggle('active', privacyModeEnabled);
      btn.setAttribute('aria-pressed', String(privacyModeEnabled));
      btn.setAttribute('title', privacyModeEnabled ? 'Đang ẩn điểm số — Nhấn để hiện lại (Privacy Blur)' : 'Ẩn/Hiện điểm số (Privacy Blur)');
      btn.innerHTML = `<i data-lucide="${privacyModeEnabled ? 'eye-off' : 'eye'}"></i>`;
      refreshIcons();
    }

    if (notify) {
      showToast(
        privacyModeEnabled
          ? 'Đã bật Chế độ riêng tư (Privacy Blur): Toàn bộ CPA, điểm số và biểu đồ GPA đã được làm mờ.'
          : 'Đã tắt Chế độ riêng tư: Hiển thị lại đầy đủ điểm số.',
        'info'
      );
    }
  }

  function togglePrivacyMode() {
    applyPrivacyMode(!privacyModeEnabled, true);
  }

  // Mã hóa & giải nén dữ liệu chia sẻ vào URL Hash (#share=tkb:... hoặc #share=all:...)
  const STATUS_TO_CODE = { 'Chưa học': 0, 'Đang học': 1, 'Đã qua': 2 };
  const CODE_TO_STATUS = ['Chưa học', 'Đang học', 'Đã qua'];

  function packTimetableForShare(list) {
    return (list || []).map((ev) => [
      ev.maHP || '',
      ev.tenHP || '',
      ev.day,
      ev.startPeriod,
      ev.endPeriod,
      ev.room || '',
      ev.lecturer || '',
      ev.color || 'blue',
      ev.weekMode || 'all',
      ev.weekStart || 1,
      ev.weekEnd || 15
    ]);
  }

  function unpackTimetableFromShare(tuples) {
    if (!Array.isArray(tuples)) return [];
    const raw = tuples
      .filter((t) => Array.isArray(t) && t.length >= 5)
      .map((t, idx) => ({
        id: `share-tt-${Date.now()}-${idx}`,
        maHP: String(t[0] || ''),
        tenHP: String(t[1] || ''),
        day: Number(t[2]) || 2,
        startPeriod: Number(t[3]) || 1,
        endPeriod: Number(t[4]) || 3,
        room: String(t[5] || ''),
        lecturer: String(t[6] || ''),
        color: String(t[7] || 'blue'),
        weekMode: String(t[8] || 'all'),
        weekStart: Number(t[9]) || 1,
        weekEnd: Number(t[10]) || 15
      }));
    return sanitizeTimetable(raw);
  }

  function encodeSharePayload(scope) {
    if (typeof window.LZString === 'undefined') {
      throw new Error('Thư viện nén LZ-String chưa sẵn sàng.');
    }
    const profile = getActiveProfile();
    let payload;

    if (scope === 'tkb') {
      payload = {
        v: 1,
        s: 'tkb',
        p: profile.name,
        tt: packTimetableForShare(appState.timetable)
      };
    } else {
      const defMap = new Map(INITIAL_COURSES.map((c) => [c.id, c]));
      const curIds = new Set(appState.courses.map((c) => c.id));
      const deletedDefaultIds = INITIAL_COURSES.filter((c) => !curIds.has(c.id)).map((c) => c.id);

      const movedSemesters = [];
      const customOrEditedCourses = [];
      appState.courses.forEach((c) => {
        const def = defMap.get(c.id);
        if (!def) {
          customOrEditedCourses.push([c.id, c.hocKy, c.maHP, c.tenHP, c.loaiHP === 'Tự chọn' ? 1 : 0, c.soTC, c.ghiChu || '']);
        } else if (def.maHP !== c.maHP || def.tenHP !== c.tenHP || def.soTC !== c.soTC || def.loaiHP !== c.loaiHP || def.ghiChu !== c.ghiChu) {
          customOrEditedCourses.push([c.id, c.hocKy, c.maHP, c.tenHP, c.loaiHP === 'Tự chọn' ? 1 : 0, c.soTC, c.ghiChu || '']);
        } else if (def.hocKy !== c.hocKy) {
          movedSemesters.push([c.id, c.hocKy]);
        }
      });

      const statusDiff = {};
      appState.courses.forEach((c) => {
        const defStatus = defMap.get(c.id)?.trangThai || 'Chưa học';
        const curStatus = appState.statuses[c.id] || 'Chưa học';
        if (curStatus !== defStatus) {
          statusDiff[c.id] = STATUS_TO_CODE[curStatus] ?? 0;
        }
      });

      const scoreHistDiff = {};
      Object.entries(appState.scoreHistory || {}).forEach(([id, arr]) => {
        if (Array.isArray(arr) && arr.length > 0) scoreHistDiff[id] = arr;
      });

      const cl = appState.gradChecklist || {};
      payload = {
        v: 1,
        s: 'all',
        p: profile.name,
        tg: getGradTarget(),
        st: statusDiff,
        sh: scoreHistDiff,
        el: appState.electives || {},
        cp: appState.capstoneMode === 'topics' ? 1 : 0,
        tk: appState.activeTrack || '',
        mv: movedSemesters,
        cc: customOrEditedCourses,
        dc: deletedDefaultIds,
        gc: [cl.gdtc ? 1 : 0, cl.gdqp ? 1 : 0, cl.english ? 1 : 0, cl.englishNote || '', cl.drlPassed ? 1 : 0, cl.drlScore ?? null],
        tt: packTimetableForShare(appState.timetable)
      };
    }

    const compressed = window.LZString.compressToEncodedURIComponent(JSON.stringify(payload));
    const baseUrl = window.location.href.split('#')[0];
    return {
      url: `${baseUrl}#share=${scope}:${compressed}`,
      compressedLength: compressed.length,
      payload
    };
  }

  function decodeShareHash(hashStr) {
    if (!hashStr || typeof window.LZString === 'undefined') return null;
    const match = String(hashStr).match(/^#share=(tkb|all):(.+)$/);
    if (!match) return null;

    const scope = match[1];
    const encoded = match[2];
    const jsonStr = window.LZString.decompressFromEncodedURIComponent(encoded);
    if (!jsonStr) return null;

    const data = JSON.parse(jsonStr);
    if (!data || typeof data !== 'object') return null;

    const timetable = unpackTimetableFromShare(data.tt);
    const profileName = String(data.p || 'CNTT K50 (2026–2030)').slice(0, 60);

    if (scope === 'tkb') {
      return { scope: 'tkb', profileName, timetable };
    }

    // Reconstruct full Roadmap + TKB state from compact diff payload
    const baseState = createDefaultState(false);
    const deletedSet = new Set(Array.isArray(data.dc) ? data.dc.map(Number) : []);
    let courses = cloneInitialCourses().filter((c) => !deletedSet.has(c.id));
    const byId = new Map(courses.map((c) => [c.id, c]));

    if (Array.isArray(data.mv)) {
      data.mv.forEach(([id, hk]) => {
        const target = byId.get(Number(id));
        if (target && SEMESTER_MAP.has(hk)) {
          target.hocKy = hk;
          target.namHoc = SEMESTER_MAP.get(hk).namHoc;
        }
      });
    }

    if (Array.isArray(data.cc)) {
      data.cc.forEach((tuple) => {
        if (!Array.isArray(tuple) || tuple.length < 6) return;
        const id = Number(tuple[0]);
        const hocKy = SEMESTER_MAP.has(tuple[1]) ? tuple[1] : 'Kỳ 1';
        const obj = {
          id,
          hocKy,
          namHoc: SEMESTER_MAP.get(hocKy)?.namHoc || 'Năm 1',
          maHP: String(tuple[2] || '').slice(0, 24),
          tenHP: String(tuple[3] || '').slice(0, 140),
          loaiHP: tuple[4] === 1 ? 'Tự chọn' : 'Bắt buộc',
          soTC: Math.max(1, Math.min(15, Number(tuple[5]) || 3)),
          trangThai: 'Chưa học',
          diemHe10: null,
          ghiChu: String(tuple[6] || '').slice(0, 160)
        };
        if (byId.has(id)) {
          const existing = byId.get(id);
          Object.assign(existing, obj);
        } else {
          courses.push(obj);
          byId.set(id, obj);
        }
      });
    }

    const statuses = { ...baseState.statuses };
    if (data.st && typeof data.st === 'object') {
      Object.entries(data.st).forEach(([id, code]) => {
        statuses[Number(id)] = CODE_TO_STATUS[Number(code)] || 'Chưa học';
      });
    }

    const scoreHistory = {};
    const scores = {};
    courses.forEach((c) => {
      scoreHistory[c.id] = [];
      scores[c.id] = null;
    });
    if (data.sh && typeof data.sh === 'object') {
      Object.entries(data.sh).forEach(([id, arr]) => {
        if (Array.isArray(arr) && arr.length > 0) {
          const clean = arr.map((v) => convertScore10(v)?.score10).filter((v) => v !== null && v !== undefined);
          if (clean.length > 0) {
            scoreHistory[Number(id)] = clean;
            scores[Number(id)] = Math.max(...clean);
          }
        }
      });
    }

    const gc = Array.isArray(data.gc) ? data.gc : [];
    const fullState = mergeRawState({
      courses,
      statuses,
      scores,
      scoreHistory,
      electives: data.el || {},
      capstoneMode: data.cp === 1 ? 'topics' : 'thesis',
      activeTrack: typeof data.tk === 'string' ? data.tk : '',
      timetable,
      gradChecklist: {
        gdtc: Boolean(gc[0]),
        gdqp: Boolean(gc[1]),
        english: Boolean(gc[2]),
        englishNote: String(gc[3] || ''),
        drlPassed: Boolean(gc[4]),
        drlScore: gc[5] !== undefined && gc[5] !== null ? Number(gc[5]) : null
      },
      reminders: []
    });

    return { scope: 'all', profileName, targetCredits: Number(data.tg) || 127, timetable, fullState };
  }

  function updateShareModalContent(scope = currentShareScope) {
    currentShareScope = scope === 'all' ? 'all' : 'tkb';

    const radioTkb = document.getElementById('shareScopeTkb');
    const radioAll = document.getElementById('shareScopeAll');
    if (radioTkb) radioTkb.checked = currentShareScope === 'tkb';
    if (radioAll) radioAll.checked = currentShareScope === 'all';
    document.querySelectorAll('.share-scope-card').forEach((card) => {
      const input = card.querySelector('input[name="shareScope"]');
      card.classList.toggle('active', Boolean(input && input.checked));
    });

    const urlInput = document.getElementById('shareUrlInput');
    const metaStrip = document.getElementById('shareMetaStrip');
    const qrBox = document.getElementById('shareQrBox');
    const qrHint = document.getElementById('shareQrHint');
    const dlBtn = document.getElementById('downloadShareQrBtn');

    if (typeof window.LZString === 'undefined') {
      urlInput.value = '';
      metaStrip.textContent = 'Không tải được thư viện nén LZ-String. Vui lòng kiểm tra kết nối mạng.';
      qrBox.innerHTML = '<span style="font-size:0.78rem;color:#64748B;text-align:center;">Cần kết nối Internet để tạo mã QR.</span>';
      if (dlBtn) dlBtn.disabled = true;
      return;
    }

    if (currentShareScope === 'tkb' && appState.timetable.length === 0) {
      metaStrip.textContent = 'Lưu ý: Thời khóa biểu hiện đang trống (0 buổi). Bạn có thể bấm "Tạo TKB mẫu Kỳ 1" trước hoặc chuyển sang chia sẻ Toàn bộ Lộ trình.';
    }

    const encoded = encodeSharePayload(currentShareScope);
    currentShareUrl = encoded.url;
    urlInput.value = currentShareUrl;

    if (currentShareScope === 'tkb') {
      if (appState.timetable.length > 0) {
        metaStrip.textContent = `Phạm vi: Chỉ Thời khóa biểu (${appState.timetable.length} buổi học · KHÔNG kèm điểm số) · Độ dài link: ${currentShareUrl.length} ký tự`;
      }
    } else {
      const stats = computeStats();
      metaStrip.textContent = `Phạm vi: Toàn bộ Lộ trình (${appState.courses.length} môn · ${stats.passedCredits} TC đã qua) & TKB (${appState.timetable.length} buổi) · Độ dài link: ${currentShareUrl.length} ký tự`;
    }

    qrBox.innerHTML = '';
    if (typeof window.QRCode === 'undefined') {
      qrBox.innerHTML = '<span style="font-size:0.78rem;color:#64748B;text-align:center;padding:12px;">Thư viện QRCodeJS chưa tải xong. Bạn vẫn có thể sao chép Link ở trên.</span>';
      if (dlBtn) dlBtn.disabled = true;
      return;
    }

    if (currentShareUrl.length > 2600) {
      qrBox.innerHTML = '<span style="font-size:0.78rem;color:#B45309;text-align:center;padding:14px;max-width:200px;">Dữ liệu toàn khóa vượt quá dung lượng tối đa của Mã QR. Hãy dùng nút <strong>Sao chép Link</strong> hoặc chuyển sang chế độ <strong>Chỉ chia sẻ TKB</strong>!</span>';
      if (qrHint) qrHint.textContent = 'Đường dẫn phía trên vẫn hoạt động đầy đủ khi sao chép và gửi trực tiếp.';
      if (dlBtn) dlBtn.disabled = true;
      return;
    }

    try {
      new window.QRCode(qrBox, {
        text: currentShareUrl,
        width: 192,
        height: 192,
        colorDark: '#0F172A',
        colorLight: '#FFFFFF',
        correctLevel: window.QRCode.CorrectLevel.L
      });
      if (qrHint) qrHint.textContent = 'Quét mã QR bằng camera điện thoại hoặc Zalo để mở ngay Thời khóa biểu / Lộ trình.';
      if (dlBtn) dlBtn.disabled = false;
    } catch {
      qrBox.innerHTML = '<span style="font-size:0.78rem;color:#B45309;text-align:center;padding:14px;max-width:200px;">Không thể vẽ mã QR cho độ dài dữ liệu này — vui lòng dùng nút <strong>Sao chép Link</strong>.</span>';
      if (dlBtn) dlBtn.disabled = true;
    }
  }

  function openShareModal(defaultScope = 'tkb') {
    currentShareScope = defaultScope === 'all' ? 'all' : 'tkb';
    document.getElementById('shareModalBackdrop').classList.remove('hidden');
    updateShareModalContent(currentShareScope);
    refreshIcons();
  }

  function closeShareModal() {
    document.getElementById('shareModalBackdrop').classList.add('hidden');
  }

  async function copyShareUrl() {
    if (!currentShareUrl) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(currentShareUrl);
      } else {
        const input = document.getElementById('shareUrlInput');
        input.select();
        document.execCommand('copy');
      }
      showToast('Đã sao chép đường dẫn chia sẻ vào bộ nhớ tạm!', 'success');
    } catch {
      const input = document.getElementById('shareUrlInput');
      input.select();
      showToast('Hãy nhấn Ctrl+C để sao chép đường dẫn đang bôi đen.', 'info');
    }
  }

  function downloadShareQrPng() {
    const qrBox = document.getElementById('shareQrBox');
    const srcCanvas = qrBox.querySelector('canvas');
    const srcImg = qrBox.querySelector('img');
    const source = srcCanvas || srcImg;
    if (!source) {
      showToast('Chưa có mã QR để tải xuống.', 'warning');
      return;
    }

    const pad = 24;
    const size = 240;
    const out = document.createElement('canvas');
    out.width = size + pad * 2;
    out.height = size + pad * 2;
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(source, pad, pad, size, size);

    const a = document.createElement('a');
    a.href = out.toDataURL('image/png');
    a.download = currentShareScope === 'tkb' ? 'HUSC_QR_Thoi_khoa_bieu.png' : 'HUSC_QR_Lo_trinh_va_TKB.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('Đã tải xuống ảnh mã QR (.png)!', 'success');
  }

  function openReceiveShareModal(decoded) {
    pendingSharedPayload = decoded;
    const isTkb = decoded.scope === 'tkb';
    document.getElementById('receiveShareTitle').textContent = isTkb
      ? 'Bạn nhận được Thời khóa biểu được chia sẻ!'
      : 'Bạn nhận được Toàn bộ Lộ trình & TKB được chia sẻ!';
    document.getElementById('receiveShareSubtitle').textContent = `Nguồn hồ sơ: ${decoded.profileName} — Bạn muốn xem thử hay nhập đè vào dữ liệu hiện tại?`;

    const box = document.getElementById('receiveSharePreviewBox');
    if (isTkb) {
      const listHtml =
        decoded.timetable.length > 0
          ? `<ul class="receive-preview-list">${decoded.timetable
              .slice(0, 8)
              .map((ev) => `<li><strong>${DAY_LABELS[ev.day]} (T${ev.startPeriod}–${ev.endPeriod}):</strong> ${escapeHtml(ev.maHP ? ev.maHP + ' — ' : '')}${escapeHtml(ev.tenHP)}${ev.room ? ` · Phòng ${escapeHtml(ev.room)}` : ''} (${formatWeekShort(ev)})</li>`)
              .join('')}${decoded.timetable.length > 8 ? `<li>... và ${decoded.timetable.length - 8} buổi học khác.</li>` : ''}</ul>`
          : '<p style="margin-top:6px;color:var(--text-muted);">Thời khóa biểu chia sẻ không có buổi học nào.</p>';
      box.innerHTML = `
        <div><strong>Phạm vi:</strong> Chỉ Thời khóa biểu (${decoded.timetable.length} buổi học — <em>không ảnh hưởng điểm số &amp; lộ trình của bạn</em>).</div>
        ${listHtml}
      `;
    } else {
      const tempCourses = decoded.fullState.courses || [];
      const passedCount = tempCourses.filter((c) => decoded.fullState.statuses[c.id] === 'Đã qua').length;
      const gradedCount = tempCourses.filter((c) => decoded.fullState.scores[c.id] !== null && decoded.fullState.scores[c.id] !== undefined).length;
      box.innerHTML = `
        <div><strong>Phạm vi:</strong> Toàn bộ Lộ trình học tập &amp; Thời khóa biểu.</div>
        <ul class="receive-preview-list">
          <li><strong>Hồ sơ chia sẻ:</strong> ${escapeHtml(decoded.profileName)} (Mục tiêu ${decoded.targetCredits} TC)</li>
          <li><strong>Tổng học phần:</strong> ${tempCourses.length} môn (${passedCount} môn Đã qua · ${gradedCount} môn có điểm)</li>
          <li><strong>Thời khóa biểu đính kèm:</strong> ${decoded.timetable.length} buổi học</li>
        </ul>
      `;
    }

    document.getElementById('receiveShareModalBackdrop').classList.remove('hidden');
    refreshIcons();
  }

  function closeReceiveShareModal() {
    document.getElementById('receiveShareModalBackdrop').classList.add('hidden');
  }

  function enterSharePreviewMode(decoded) {
    if (!decoded) return;
    if (sharePreviewBackup === null) {
      sharePreviewBackup = {
        state: cloneStateForHistory(appState),
        profileName: getActiveProfile().name
      };
    }

    if (decoded.scope === 'tkb') {
      appState = mergeRawState({ ...cloneStateForHistory(sharePreviewBackup.state), timetable: decoded.timetable });
    } else {
      appState = mergeRawState(cloneStateForHistory(decoded.fullState));
    }

    const banner = document.getElementById('sharePreviewBanner');
    document.getElementById('sharePreviewTitle').textContent =
      decoded.scope === 'tkb'
        ? `Đang xem thử Thời khóa biểu chia sẻ từ "${decoded.profileName}" (${decoded.timetable.length} buổi)`
        : `Đang xem thử Lộ trình & TKB chia sẻ từ "${decoded.profileName}"`;
    document.getElementById('sharePreviewDesc').textContent = 'Dữ liệu cá nhân của bạn trong trình duyệt vẫn nguyên vẹn — bấm "Thoát xem thử" bất cứ lúc nào để quay lại.';
    banner.classList.remove('hidden');

    closeReceiveShareModal();
    activeTimetableWeek = 'all';
    populateWeekFilterSelect();
    switchSection(decoded.scope === 'tkb' ? 'timetable' : 'roadmap');
    renderAllViews();
    showToast('Đang mở ở Chế độ Xem thử an toàn (chưa ghi đè dữ liệu gốc).', 'info');
  }

  function exitSharePreviewMode() {
    if (sharePreviewBackup === null) return;
    appState = mergeRawState(sharePreviewBackup.state);
    sharePreviewBackup = null;
    pendingSharedPayload = null;
    document.getElementById('sharePreviewBanner').classList.add('hidden');
    syncWhatIfFromStudying(true);
    renderAllViews();
    showToast('Đã thoát chế độ xem thử — Dữ liệu gốc của bạn vẫn nguyên vẹn!', 'success');
  }

  function applySharedPayloadOverwrite(decoded) {
    if (!decoded) return;
    // Nếu đang ở chế độ xem thử, khôi phục trạng thái gốc trước để Undo snapshot lưu đúng dữ liệu cũ của người nhận
    if (sharePreviewBackup !== null) {
      appState = mergeRawState(sharePreviewBackup.state);
      sharePreviewBackup = null;
      document.getElementById('sharePreviewBanner').classList.add('hidden');
    }

    pushUndoSnapshot(decoded.scope === 'tkb' ? 'Nhập TKB từ link chia sẻ' : 'Nhập Lộ trình & TKB từ link chia sẻ');

    if (decoded.scope === 'tkb') {
      appState.timetable = decoded.timetable.map((item) => ({ ...item }));
    } else {
      appState = mergeRawState(cloneStateForHistory(decoded.fullState));
    }

    pendingSharedPayload = null;
    saveState();
    closeReceiveShareModal();
    activeTimetableWeek = 'all';
    populateWeekFilterSelect();
    syncWhatIfFromStudying(true);
    switchSection(decoded.scope === 'tkb' ? 'timetable' : 'roadmap');
    renderAllViews();
    showToast(
      decoded.scope === 'tkb'
        ? `Đã nhập ${decoded.timetable.length} buổi Thời khóa biểu từ link chia sẻ!`
        : `Đã nhập toàn bộ Lộ trình & TKB từ "${decoded.profileName}"!`,
      'success',
      { showUndo: true }
    );
  }

  function checkUrlShareHash() {
    const rawHash = window.location.hash || '';
    if (!rawHash.startsWith('#share=')) return;
    try {
      const decoded = decodeShareHash(rawHash);
      // Xóa sạch hash trên thanh địa chỉ để tải lại trang không mở lại hộp thoại cũ
      try {
        window.history.replaceState(null, '', window.location.href.split('#')[0]);
      } catch { /* ignore */ }

      if (!decoded) {
        showToast('Đường dẫn chia sẻ không hợp lệ hoặc đã bị cắt xén.', 'error');
        return;
      }
      openReceiveShareModal(decoded);
    } catch {
      try {
        window.history.replaceState(null, '', window.location.href.split('#')[0]);
      } catch { /* ignore */ }
      showToast('Không thể giải mã dữ liệu chia sẻ từ đường dẫn này.', 'error');
    }
  }

  function showToast(message, type = 'info', options = {}) {
    const container = document.getElementById('toastContainer');
    const iconMap = { success: 'check-circle-2', info: 'info', warning: 'alert-triangle', error: 'x-circle' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const canUndo = Boolean(options.showUndo && undoStack.length > 0);
    const duration = options.duration || (canUndo ? 5500 : 3400);

    toast.innerHTML = `
      <i data-lucide="${iconMap[type] || 'info'}"></i>
      <span class="toast-msg">${escapeHtml(message)}</span>
      ${canUndo ? '<button type="button" class="toast-undo-btn">Hoàn tác</button>' : ''}
    `;

    const dismiss = () => {
      if (!toast.isConnected) return;
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    };

    if (canUndo) {
      toast.querySelector('.toast-undo-btn')?.addEventListener('click', () => {
        dismiss();
        performUndo();
      });
    }

    container.appendChild(toast);
    refreshIcons();
    setTimeout(dismiss, duration);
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
     14. GẮN TOÀN BỘ SỰ KIỆN & KHỞI CHẠY
     ======================================================================== */

  function bindEvents() {
    // Navigation
    document.querySelectorAll('[data-section]').forEach((btn) => btn.addEventListener('click', () => switchSection(btn.dataset.section)));
    document.querySelectorAll('[data-jump-section]').forEach((btn) => btn.addEventListener('click', () => switchSection(btn.dataset.jumpSection)));
    document.querySelector('.brand')?.addEventListener('click', (e) => { e.preventDefault(); switchSection('dashboard'); });

    // Theme, User Profile, Privacy Blur, Command Palette & Undo
    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
    document.getElementById('userProfileBtn').addEventListener('click', openUserProfileModal);
    document.getElementById('closeUserProfileBtn').addEventListener('click', closeUserProfileModal);
    document.getElementById('userProfileModalBackdrop').addEventListener('click', (e) => {
      if (e.target.id === 'userProfileModalBackdrop') closeUserProfileModal();
    });
    document.getElementById('userProfileForm').addEventListener('submit', (e) => {
      e.preventDefault();
      saveUserProfile({
        fullName: document.getElementById('userFullNameInput').value,
        dob: document.getElementById('userDobInput').value,
        currentTerm: document.getElementById('userCurrentTermSelect').value
      });
      closeUserProfileModal();
      renderAiContextSidebar();
      showToast('Đã lưu thông tin cá nhân!', 'success');
    });
    document.getElementById('privacyToggleBtn').addEventListener('click', togglePrivacyMode);
    document.getElementById('openCmdPaletteBtn').addEventListener('click', openCmdPalette);
    document.getElementById('headerUndoBtn').addEventListener('click', performUndo);

    // Share Link / QR & Receive Shared Data Modals
    document.getElementById('openShareRoadmapBtn').addEventListener('click', () => openShareModal('tkb'));
    document.getElementById('openShareTimetableBtn').addEventListener('click', () => openShareModal('tkb'));
    document.getElementById('closeShareModalBtn').addEventListener('click', closeShareModal);
    document.getElementById('doneShareModalBtn').addEventListener('click', closeShareModal);
    document.getElementById('shareModalBackdrop').addEventListener('click', (e) => { if (e.target.id === 'shareModalBackdrop') closeShareModal(); });
    document.querySelectorAll('input[name="shareScope"]').forEach((rad) => {
      rad.addEventListener('change', (e) => updateShareModalContent(e.target.value));
    });
    document.getElementById('copyShareUrlBtn').addEventListener('click', copyShareUrl);
    document.getElementById('downloadShareQrBtn').addEventListener('click', downloadShareQrPng);

    document.getElementById('closeReceiveShareBtn').addEventListener('click', () => { pendingSharedPayload = null; closeReceiveShareModal(); });
    document.getElementById('dismissSharedBtn').addEventListener('click', () => { pendingSharedPayload = null; closeReceiveShareModal(); });
    document.getElementById('receiveShareModalBackdrop').addEventListener('click', (e) => { if (e.target.id === 'receiveShareModalBackdrop') { pendingSharedPayload = null; closeReceiveShareModal(); } });
    document.getElementById('previewSharedBtn').addEventListener('click', () => enterSharePreviewMode(pendingSharedPayload));
    document.getElementById('importSharedOverwriteBtn').addEventListener('click', () => applySharedPayloadOverwrite(pendingSharedPayload));
    document.getElementById('applyPreviewToLocalBtn').addEventListener('click', () => applySharedPayloadOverwrite(pendingSharedPayload));
    document.getElementById('exitSharePreviewBtn').addEventListener('click', exitSharePreviewMode);
    window.addEventListener('hashchange', checkUrlShareHash);

    const cmdBackdrop = document.getElementById('cmdPaletteBackdrop');
    const cmdInput = document.getElementById('cmdPaletteInput');
    cmdBackdrop.addEventListener('click', (e) => { if (e.target === cmdBackdrop) closeCmdPalette(); });
    cmdInput.addEventListener('input', (e) => renderCmdPaletteResults(e.target.value));
    cmdInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setCmdActiveIndex(cmdSelectedIndex + 1, true);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setCmdActiveIndex(cmdSelectedIndex - 1, true);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        executeCmdAtIndex(cmdSelectedIndex);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeCmdPalette();
      }
    });

    // Profile / Cohort Switcher
    document.getElementById('profileSelect').addEventListener('change', (e) => switchActiveProfile(e.target.value));
    document.getElementById('openProfileModalBtn').addEventListener('click', openProfileModal);
    document.getElementById('closeProfileModalBtn').addEventListener('click', closeProfileModal);
    document.getElementById('profileModalBackdrop').addEventListener('click', (e) => { if (e.target.id === 'profileModalBackdrop') closeProfileModal(); });

    document.getElementById('createProfileForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('newProfileNameInput').value.trim();
      const target = Math.max(60, Math.min(200, Math.round(Number(document.getElementById('newProfileTargetInput').value) || 127)));
      const template = document.getElementById('newProfileTemplateSelect').value;
      if (!name) return;

      const id = `custom-${Date.now()}`;
      profilesStore.profiles[id] = {
        id,
        name,
        targetCredits: target,
        builtin: false,
        state: createDefaultState(template === 'empty')
      };
      document.getElementById('newProfileNameInput').value = '';
      switchActiveProfile(id);
      closeProfileModal();
    });

    // Graduation Checklist events (Custom Mandatory/Elective thresholds + 4 criteria)
    document.getElementById('minMandatoryInput')?.addEventListener('change', (e) => {
      pushUndoSnapshot('Đổi ngưỡng TC Bắt buộc');
      const raw = e.target.value.trim();
      appState.gradChecklist.minMandatoryCredits = raw === '' ? null : Math.max(0, Math.min(200, Math.round(Number(raw))));
      saveState();
      renderAllViews();
      showToast(
        appState.gradChecklist.minMandatoryCredits === null
          ? 'Ngưỡng TC Bắt buộc đã trở về tự động (= Tổng mục tiêu − Tự chọn tối thiểu).'
          : `Đã đặt ngưỡng tối thiểu khối Bắt buộc: ${appState.gradChecklist.minMandatoryCredits} TC.`,
        'info'
      );
    });
    document.getElementById('minElectiveInput')?.addEventListener('change', (e) => {
      pushUndoSnapshot('Đổi ngưỡng TC Tự chọn');
      const raw = e.target.value.trim();
      appState.gradChecklist.minElectiveCredits = raw === '' ? null : Math.max(0, Math.min(100, Math.round(Number(raw))));
      saveState();
      renderAllViews();
      showToast(
        appState.gradChecklist.minElectiveCredits === null
          ? 'Ngưỡng TC Tự chọn đã trở về tự động theo tổng lộ trình.'
          : `Đã đặt ngưỡng tối thiểu khối Tự chọn & TN: ${appState.gradChecklist.minElectiveCredits} TC.`,
        'info'
      );
    });
    document.getElementById('chkGdtc').addEventListener('change', (e) => {
      pushUndoSnapshot('Cập nhật điều kiện GDTC');
      appState.gradChecklist.gdtc = e.target.checked;
      saveState();
      renderDashboard();
      renderAiContextSidebar();
      showToast(`GDTC: ${e.target.checked ? 'Đã hoàn thành' : 'Chưa hoàn thành'}.`, e.target.checked ? 'success' : 'info');
    });
    document.getElementById('chkGdqp').addEventListener('change', (e) => {
      pushUndoSnapshot('Cập nhật điều kiện GDQP-AN');
      appState.gradChecklist.gdqp = e.target.checked;
      saveState();
      renderDashboard();
      renderAiContextSidebar();
      showToast(`GDQP-AN: ${e.target.checked ? 'Đã hoàn thành' : 'Chưa hoàn thành'}.`, e.target.checked ? 'success' : 'info');
    });
    document.getElementById('chkEnglish').addEventListener('change', (e) => {
      pushUndoSnapshot('Cập nhật chuẩn Ngoại ngữ');
      appState.gradChecklist.english = e.target.checked;
      saveState();
      renderDashboard();
      renderAiContextSidebar();
      showToast(`Chuẩn đầu ra Ngoại ngữ: ${e.target.checked ? 'Đã hoàn thành' : 'Chưa hoàn thành'}.`, e.target.checked ? 'success' : 'info');
    });
    document.getElementById('englishNoteInput').addEventListener('change', (e) => {
      appState.gradChecklist.englishNote = e.target.value.trim();
      saveState();
      showToast('Đã lưu ghi chú chứng chỉ Ngoại ngữ.', 'info');
    });
    document.getElementById('chkDrl').addEventListener('change', (e) => {
      pushUndoSnapshot('Cập nhật Điểm rèn luyện');
      appState.gradChecklist.drlPassed = e.target.checked;
      saveState();
      renderDashboard();
      renderAiContextSidebar();
    });
    document.getElementById('drlScoreInput').addEventListener('change', (e) => {
      pushUndoSnapshot('Cập nhật Điểm rèn luyện');
      const val = e.target.value.trim();
      if (val === '') {
        appState.gradChecklist.drlScore = null;
      } else {
        const num = Math.max(0, Math.min(100, Math.round(Number(val))));
        appState.gradChecklist.drlScore = num;
        appState.gradChecklist.drlPassed = num >= 50;
      }
      saveState();
      renderDashboard();
      renderAiContextSidebar();
      if (appState.gradChecklist.drlScore !== null) {
        const r = getDrlRank(appState.gradChecklist.drlScore);
        showToast(`Điểm rèn luyện: ${appState.gradChecklist.drlScore}/100 (${r.label}).`, r.passed ? 'success' : 'warning');
      }
    });

    // Data Dropdown & Notification Center
    const dataMenuBtn = document.getElementById('dataMenuBtn');
    const dataDropdown = document.getElementById('dataDropdown');
    const importInput = document.getElementById('importFileInput');
    const notifBellBtn = document.getElementById('notifBellBtn');
    const notifDropdown = document.getElementById('notifDropdown');

    dataMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeNotifDropdown();
      const open = dataDropdown.classList.toggle('open');
      dataMenuBtn.setAttribute('aria-expanded', String(open));
    });

    notifBellBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dataDropdown.classList.remove('open');
      dataMenuBtn.setAttribute('aria-expanded', 'false');
      const isCurrentlyOpen = notifDropdown.classList.contains('open') && !notifDropdown.classList.contains('hidden');
      if (isCurrentlyOpen) closeNotifDropdown();
      else openNotifDropdown();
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
    document.querySelectorAll('[data-notif-tab]').forEach((btn) => btn.addEventListener('click', () => switchNotifTab(btn.dataset.notifTab)));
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

    document.getElementById('browserNotifToggle').addEventListener('change', (e) => handleBrowserNotifToggle(e.target.checked));
    document.getElementById('testBrowserNotifBtn').addEventListener('click', () => {
      if (sendBrowserNotification('HUSC IT K50 — Thông báo thử nghiệm', 'Hệ thống thông báo đẩy trình duyệt đang hoạt động ổn định!', `test-${Date.now()}`)) {
        showToast('Đã gửi thông báo thử ra trình duyệt!', 'success');
      }
    });

    document.getElementById('exportJsonBtn').addEventListener('click', () => { dataDropdown.classList.remove('open'); exportBackupJson(); });
    document.getElementById('quickExportBtn').addEventListener('click', exportBackupJson);
    document.getElementById('importJsonBtn').addEventListener('click', () => { dataDropdown.classList.remove('open'); importInput.value = ''; importInput.click(); });
    importInput.addEventListener('change', (e) => { if (e.target.files?.[0]) importBackupJson(e.target.files[0]); });
    document.getElementById('resetDataBtn').addEventListener('click', () => { dataDropdown.classList.remove('open'); resetAllStudyData(); });

    // Sample Grades & Prerequisite Map buttons
    document.getElementById('dashFillSampleGradesBtn').addEventListener('click', fillSampleKy1Grades);
    document.getElementById('fillSampleGradesBtn').addEventListener('click', fillSampleKy1Grades);
    document.getElementById('openPrereqMapBtn').addEventListener('click', openPrereqMapModal);
    document.getElementById('closePrereqMapBtn').addEventListener('click', closePrereqMapModal);
    document.getElementById('prereqMapModalBackdrop').addEventListener('click', (e) => { if (e.target.id === 'prereqMapModalBackdrop') closePrereqMapModal(); });

    // Summer Quick Move button
    document.getElementById('moveCourseToSummerBtn').addEventListener('click', () => {
      const id = Number(document.getElementById('summerCoursePicker').value);
      if (id && SEMESTER_MAP.get(activeSemesterTab)?.isSummer) {
        quickMoveCourseToSummer(id, activeSemesterTab);
      }
    });

    // Course CRUD Modal
    document.getElementById('openAddCourseBtn').addEventListener('click', () => openCourseModal(null));
    document.getElementById('closeCourseModalBtn').addEventListener('click', closeCourseModal);
    document.getElementById('cancelCourseModalBtn').addEventListener('click', closeCourseModal);
    document.getElementById('courseModalBackdrop').addEventListener('click', (e) => { if (e.target.id === 'courseModalBackdrop') closeCourseModal(); });
    document.getElementById('deleteCourseModalBtn').addEventListener('click', () => {
      const id = Number(document.getElementById('courseEditId').value);
      if (id) { closeCourseModal(); deleteCourseById(id); }
    });
    document.getElementById('courseCrudForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const editId = document.getElementById('courseEditId').value;
      const maHP = document.getElementById('courseCodeInput').value.trim().toUpperCase();
      const tenHP = document.getElementById('courseNameInput').value.trim();
      const soTC = Math.max(1, Math.min(15, Math.round(Number(document.getElementById('courseCreditsInput').value) || 3)));
      const hocKy = document.getElementById('courseSemesterSelect').value;
      const namHoc = SEMESTER_MAP.get(hocKy)?.namHoc || 'Năm 1';
      const loaiHP = document.getElementById('courseTypeSelect').value;
      const ghiChu = document.getElementById('courseNoteInput').value.trim();

      if (editId) {
        pushUndoSnapshot(`Sửa học phần ${maHP}`);
        const idNum = Number(editId);
        const target = appState.courses.find((c) => c.id === idNum);
        if (target) {
          target.maHP = maHP;
          target.tenHP = tenHP;
          target.soTC = soTC;
          target.hocKy = hocKy;
          target.namHoc = namHoc;
          target.loaiHP = loaiHP;
          target.ghiChu = ghiChu;
        }
        showToast(`Đã cập nhật học phần ${maHP} (${tenHP}).`, 'success', { showUndo: true });
      } else {
        pushUndoSnapshot(`Thêm học phần ${maHP}`);
        const maxId = appState.courses.reduce((m, c) => Math.max(m, Number(c.id) || 0), 100);
        const newId = maxId + 1;
        appState.courses.push({ id: newId, namHoc, hocKy, maHP, tenHP, loaiHP, soTC, trangThai: 'Chưa học', ghiChu });
        appState.statuses[newId] = 'Chưa học';
        appState.scores[newId] = null;
        appState.scoreHistory[newId] = [];
        showToast(`Đã thêm học phần mới ${maHP} (${soTC} TC) vào ${hocKy}!`, 'success', { showUndo: true });
      }
      saveState();
      closeCourseModal();
      renderAllViews();
    });

    // Retake / Grade History Modal
    document.getElementById('closeRetakeModalBtn').addEventListener('click', closeRetakeModal);
    document.getElementById('doneRetakeModalBtn').addEventListener('click', closeRetakeModal);
    document.getElementById('retakeModalBackdrop').addEventListener('click', (e) => { if (e.target.id === 'retakeModalBackdrop') closeRetakeModal(); });
    document.getElementById('retakeAddForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const courseId = Number(document.getElementById('retakeCourseId').value);
      const val = Number(document.getElementById('retakeNewScoreInput').value);
      if (!courseId || !Number.isFinite(val) || val < 0 || val > 10) return;

      const conv = convertScore10(val);
      const targetCourse = appState.courses.find((c) => c.id === courseId);
      pushUndoSnapshot(`Thêm điểm cải thiện ${targetCourse ? targetCourse.maHP : ''}`);
      const hist = getScoreHistory(courseId).slice();
      hist.push(conv.score10);
      appState.scoreHistory[courseId] = hist;
      const best = Math.max(...hist);
      appState.scores[courseId] = best;
      if (best >= 4.0) appState.statuses[courseId] = 'Đã qua';

      saveState();
      document.getElementById('retakeNewScoreInput').value = '';
      renderAllViews();
      renderRetakeModalBody(courseId);
      showToast(`Đã thêm điểm lần ${hist.length}: ${conv.score10.toFixed(1)} (${conv.letter}). CPA dùng điểm cao nhất: ${best.toFixed(1)}!`, 'success', { showUndo: true });
    });

    // Course Deadline Modal (2-way sync with Header Bell)
    document.getElementById('closeCourseDeadlineBtn').addEventListener('click', closeCourseDeadlineModal);
    document.getElementById('courseDeadlineModalBackdrop').addEventListener('click', (e) => { if (e.target.id === 'courseDeadlineModalBackdrop') closeCourseDeadlineModal(); });
    document.getElementById('courseDeadlineForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const courseCode = document.getElementById('cdCourseCode').value;
      const courseName = document.getElementById('cdCourseName').value;
      const type = document.getElementById('cdTypeSelect').value;
      const priority = document.getElementById('cdPrioritySelect').value;
      const title = document.getElementById('cdTitleInput').value.trim();
      const dueAt = document.getElementById('cdDueInput').value;
      if (!title || !dueAt) return;
      addPersonalReminder(title, dueAt, priority, { type, courseCode, courseName });
      document.getElementById('cdTitleInput').value = '';
      renderCourseDeadlineList(courseCode);
    });

    // Roadmap search & filters
    const searchInput = document.getElementById('courseSearchInput');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      clearSearchBtn.classList.toggle('hidden', !searchQuery);
      renderRoadmap();
    });
    clearSearchBtn.addEventListener('click', () => { searchQuery = ''; syncFilterInputs(); renderRoadmap(); searchInput.focus(); });
    document.getElementById('typeFilterSelect').addEventListener('change', (e) => { typeFilter = e.target.value; renderRoadmap(); });
    document.getElementById('statusFilterSelect').addEventListener('change', (e) => { statusFilter = e.target.value; renderRoadmap(); });
    document.getElementById('rescueFilterBtn').addEventListener('click', () => {
      rescueFilterOnly = !rescueFilterOnly;
      if (rescueFilterOnly && activeSemesterTab !== 'all') {
        const allCourses = getResolvedCourses();
        const inCurrentTab = allCourses.some((c) => c.hocKy === activeSemesterTab && isRescueCourse(c));
        const inAnyTab = allCourses.some((c) => isRescueCourse(c));
        if (!inCurrentTab && inAnyTab) activeSemesterTab = 'all';
      }
      renderRoadmap();
    });
    const resetFilters = () => { searchQuery = ''; typeFilter = 'all'; statusFilter = 'all'; rescueFilterOnly = false; syncFilterInputs(); renderRoadmap(); };
    document.getElementById('resetFiltersBtn').addEventListener('click', resetFilters);
    document.getElementById('emptyResetFiltersBtn').addEventListener('click', resetFilters);

    document.getElementById('markSemesterPassedBtn').addEventListener('click', () => {
      if (activeSemesterTab === 'all') return;
      pushUndoSnapshot(`Đánh dấu cả ${activeSemesterTab} Đã qua`);
      appState.courses.forEach((c) => { if (c.hocKy === activeSemesterTab) appState.statuses[c.id] = 'Đã qua'; });
      saveState();
      renderAllViews();
      showToast(`Đã đánh dấu toàn bộ học phần ${activeSemesterTab} là "Đã qua"!`, 'success', { showUndo: true });
    });

    // GPA / CPA events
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
    document.getElementById('targetRemainingCreditsInput').addEventListener('input', () => { targetRemainingOverridden = true; renderTargetCpaResult(); });
    document.getElementById('syncStudyingWhatIfBtn').addEventListener('click', () => {
      syncWhatIfFromStudying(true);
      renderWhatIfCalculator(computeStats());
      showToast('Đã đồng bộ lại các môn Đang học vào bảng giả lập.', 'info');
    });
    document.getElementById('addWhatIfRowBtn').addEventListener('click', () => {
      whatIfRows.push({ id: `wi-add-${Date.now()}`, name: `Môn giả lập #${whatIfRows.length + 1}`, credits: 3, score10: 8.5 });
      renderWhatIfCalculator(computeStats());
    });

    // Timetable + Week Filter + Excel Export events
    populateScheduleFormSelects();
    populateWeekFilterSelect();

    document.getElementById('exportTimetableXlsxBtn').addEventListener('click', exportTimetableToXlsx);
    document.getElementById('timetableWeekFilter').addEventListener('change', (e) => {
      activeTimetableWeek = e.target.value === 'all' ? 'all' : Number(e.target.value);
      renderTimetable();
    });
    document.getElementById('prevWeekBtn').addEventListener('click', () => {
      activeTimetableWeek = activeTimetableWeek === 'all' ? 15 : activeTimetableWeek <= 1 ? 'all' : activeTimetableWeek - 1;
      document.getElementById('timetableWeekFilter').value = String(activeTimetableWeek);
      renderTimetable();
    });
    document.getElementById('nextWeekBtn').addEventListener('click', () => {
      activeTimetableWeek = activeTimetableWeek === 'all' ? 1 : activeTimetableWeek >= 15 ? 'all' : activeTimetableWeek + 1;
      document.getElementById('timetableWeekFilter').value = String(activeTimetableWeek);
      renderTimetable();
    });

    document.getElementById('openAddScheduleBtn').addEventListener('click', () => openScheduleModal());
    document.getElementById('loadSampleTimetableBtn').addEventListener('click', loadSampleKy1Timetable);
    document.getElementById('clearTimetableBtn').addEventListener('click', () => {
      if (appState.timetable.length === 0) return;
      if (!window.confirm('Xóa toàn bộ Thời khóa biểu hiện tại?')) return;
      pushUndoSnapshot('Xóa toàn bộ TKB');
      appState.timetable = [];
      saveState();
      renderTimetable();
      renderDashboard();
      renderAiContextSidebar();
      evaluateAndRenderNotifications(false);
      showToast('Đã xóa toàn bộ Thời khóa biểu.', 'info', { showUndo: true });
    });

    document.getElementById('closeScheduleModalBtn').addEventListener('click', closeScheduleModal);
    document.getElementById('cancelScheduleModalBtn').addEventListener('click', closeScheduleModal);
    document.getElementById('scheduleModalBackdrop').addEventListener('click', (e) => { if (e.target.id === 'scheduleModalBackdrop') closeScheduleModal(); });

    document.getElementById('scheduleCourseSelect').addEventListener('change', (e) => {
      const code = e.target.value;
      if (!code) return;
      const found = getResolvedCourses().find((c) => c.maHP === code);
      if (found) {
        document.getElementById('scheduleCodeInput').value = found.maHP;
        document.getElementById('scheduleNameInput').value = found.tenHP;
      }
    });

    document.getElementById('scheduleWeekModeSelect').addEventListener('change', () => {
      updateWeekRangeVisibility();
      updateScheduleConflictPreview();
    });

    ['scheduleDaySelect', 'scheduleStartSelect', 'scheduleEndSelect', 'scheduleWeekStartInput', 'scheduleWeekEndInput'].forEach((id) => {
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
      if (editId) { deleteScheduleItem(editId); closeScheduleModal(); }
    });

    document.getElementById('scheduleForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (updateScheduleConflictPreview()) {
        showToast('Không thể lưu vì lịch học đang bị trùng Thứ, Tiết và Tuần học!', 'error');
        return;
      }
      const editId = document.getElementById('scheduleEditId').value;
      const weekMode = document.getElementById('scheduleWeekModeSelect').value;
      const weekStart = Math.max(1, Math.min(15, Number(document.getElementById('scheduleWeekStartInput').value) || 1));
      const weekEnd = Math.max(weekStart, Math.min(15, Number(document.getElementById('scheduleWeekEndInput').value) || 15));

      const entry = {
        id: editId || `tt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        maHP: document.getElementById('scheduleCodeInput').value.trim().toUpperCase(),
        tenHP: document.getElementById('scheduleNameInput').value.trim(),
        day: Number(document.getElementById('scheduleDaySelect').value),
        startPeriod: Number(document.getElementById('scheduleStartSelect').value),
        endPeriod: Number(document.getElementById('scheduleEndSelect').value),
        room: document.getElementById('scheduleRoomInput').value.trim(),
        lecturer: document.getElementById('scheduleLecturerInput').value.trim(),
        color: selectedScheduleColor,
        weekMode,
        weekStart: weekMode === 'range' ? weekStart : 1,
        weekEnd: weekMode === 'range' ? weekEnd : 15
      };

      if (editId) {
        pushUndoSnapshot(`Sửa lịch học ${entry.maHP || entry.tenHP}`);
        appState.timetable = appState.timetable.map((item) => (item.id === editId ? entry : item));
        showToast(`Đã cập nhật lịch học "${entry.tenHP}" (${formatWeekScope(entry)}).`, 'success', { showUndo: true });
      } else {
        pushUndoSnapshot(`Thêm lịch học ${entry.maHP || entry.tenHP}`);
        appState.timetable.push(entry);
        showToast(`Đã thêm "${entry.tenHP}" vào ${DAY_LABELS[entry.day]} (T${entry.startPeriod}–${entry.endPeriod}, ${formatWeekScope(entry)}).`, 'success', { showUndo: true });
      }
      saveState();
      closeScheduleModal();
      renderTimetable();
      renderDashboard();
      renderAiContextSidebar();
      evaluateAndRenderNotifications(true);
    });

    // Gemini API Settings Modal
    document.getElementById('openApiModalBtn').addEventListener('click', openApiModal);
    document.getElementById('aiSettingsShortcutBtn').addEventListener('click', openApiModal);
    document.getElementById('bannerOpenApiBtn').addEventListener('click', openApiModal);
    document.getElementById('closeApiModalBtn').addEventListener('click', closeApiModal);
    document.getElementById('cancelApiModalBtn').addEventListener('click', closeApiModal);
    document.getElementById('apiModalBackdrop').addEventListener('click', (e) => { if (e.target.id === 'apiModalBackdrop') closeApiModal(); });

    document.addEventListener('keydown', (e) => {
      const keyLower = (e.key || '').toLowerCase();
      const mod = e.ctrlKey || e.metaKey;

      if (e.key === 'Escape') {
        closeCmdPalette();
        closeApiModal();
        closeScheduleModal();
        closeNotifDropdown();
        closeRetakeModal();
        closeCourseDeadlineModal();
        closePrereqMapModal();
        closeCourseModal();
        closeProfileModal();
        closeShareModal();
        closeReceiveShareModal();
        closeUserProfileModal();
        return;
      }

      // Command Palette: Ctrl+K (không xung đột khi đang gõ trong ô chat AI hoặc ô nhập/tìm kiếm khác)
      if (mod && keyLower === 'k') {
        if (cmdPaletteOpen && document.activeElement === cmdInput) {
          e.preventDefault();
          closeCmdPalette();
          return;
        }
        if (isEditableElement(document.activeElement)) return;
        e.preventDefault();
        toggleCmdPalette();
        return;
      }

      // Undo: Ctrl+Z / Redo: Ctrl+Y hoặc Ctrl+Shift+Z (không xung đột khi đang gõ văn bản)
      if (mod && keyLower === 'z' && !e.shiftKey) {
        if (isEditableElement(document.activeElement)) return;
        e.preventDefault();
        performUndo();
        return;
      }

      if (mod && (keyLower === 'y' || (keyLower === 'z' && e.shiftKey))) {
        if (isEditableElement(document.activeElement)) return;
        e.preventDefault();
        performRedo();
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
      showToast(keyVal ? `Đã lưu Gemini API Key (${modelVal})!` : 'Đã lưu cài đặt — Demo Offline.', keyVal ? 'success' : 'info');
    });

    document.getElementById('deleteApiKeyBtn').addEventListener('click', () => {
      setApiKey('');
      document.getElementById('geminiApiKeyInput').value = '';
      updateApiStatusUi();
      showToast('Đã xóa Gemini API Key khỏi trình duyệt.', 'warning');
    });

    // Handbook Quick Search
    const hbSearchInput = document.getElementById('handbookSearchInput');
    const hbClearBtn = document.getElementById('clearHandbookSearchBtn');
    if (hbSearchInput) {
      hbSearchInput.addEventListener('input', filterHandbookContent);
    }
    if (hbClearBtn && hbSearchInput) {
      hbClearBtn.addEventListener('click', () => {
        hbSearchInput.value = '';
        filterHandbookContent();
        hbSearchInput.focus();
      });
    }

    // AI Chat
    const chatForm = document.getElementById('chatForm');
    const chatInput = document.getElementById('chatInput');
    chatForm.addEventListener('submit', (e) => { e.preventDefault(); handleSendChatMessage(chatInput.value); });
    chatInput.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendChatMessage(chatInput.value); } });
    chatInput.addEventListener('input', () => { chatInput.style.height = 'auto'; chatInput.style.height = `${Math.min(chatInput.scrollHeight, 120)}px`; });
    document.querySelectorAll('.quick-prompt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (currentSection !== 'ai') switchSection('ai');
        handleSendChatMessage(btn.dataset.prompt);
      });
    });
    document.getElementById('clearChatBtn').addEventListener('click', () => { initWelcomeMessage(); showToast('Đã làm mới cuộc hội thoại.', 'info'); });
  }

  function bootstrap() {
    sanitizeStoredModel();
    initTheme();
    initPrivacyMode();
    updateUserProfileButtonUi();
    syncUserProfileFormFields();
    bindEvents();
    updateUndoButtonUi();
    syncWhatIfFromStudying(true);
    renderAllViews();
    initWelcomeMessage();
    checkUrlShareHash();

    if (notifTickerId) clearInterval(notifTickerId);
    notifTickerId = setInterval(() => {
      renderTodayWidgets();
      if (currentSection === 'timetable') renderTimetable();
      evaluateAndRenderNotifications(true);
    }, 30000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootstrap);
  else bootstrap();
})();
