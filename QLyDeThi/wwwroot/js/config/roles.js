/* config/roles.js - vai trò, menu theo vai trò, tiêu đề từng màn hình.
   Thêm/bớt một mục menu: sửa ở đây, rồi đăng ký màn hình tương ứng trong views/registry.js.
   Menu chỉ gồm những mục mà máy chủ .NET hiện có API để làm. */

/* Giá trị cột VaiTro trong CSDL  ->  khóa vai trò của giao diện */
export const ROLE_MAP = { QuanTriVien: 'admin', GiaoVien: 'teacher', TruongBoMon: 'approver', BoKhaoThi: 'examiner' };
export const ROLE_REV = { admin: 'QuanTriVien', teacher: 'GiaoVien', approver: 'TruongBoMon', examiner: 'BoKhaoThi' };

/* menu: [khóa màn hình, biểu tượng Phosphor, nhãn] */
export const ROLES = {
  admin: {
    name: 'Quản trị viên', icon: '<i class="ph ph-shield-check" aria-hidden="true"></i>', desc: 'Tài khoản, môn học, phân công',
    menu: [['home', '<i class="ph ph-squares-four" aria-hidden="true"></i>', 'Tổng quan'], ['users', '<i class="ph ph-users" aria-hidden="true"></i>', 'Quản lý tài khoản'], ['subjects', '<i class="ph ph-books" aria-hidden="true"></i>', 'Môn học'], ['assign', '<i class="ph ph-link-simple" aria-hidden="true"></i>', 'Phân công môn']]
  },
  teacher: {
    name: 'Giáo viên', icon: '<i class="ph ph-pencil-simple" aria-hidden="true"></i>', desc: 'Soạn câu hỏi, tạo đề thi',
    menu: [['home', '<i class="ph ph-squares-four" aria-hidden="true"></i>', 'Tổng quan'], ['mysubjects', '<i class="ph ph-books" aria-hidden="true"></i>', 'Môn phụ trách'], ['chapters', '<i class="ph ph-bookmarks" aria-hidden="true"></i>', 'Chương'], ['questions', '<i class="ph ph-question" aria-hidden="true"></i>', 'Ngân hàng câu hỏi'], ['create', '<i class="ph ph-puzzle-piece" aria-hidden="true"></i>', 'Tạo đề thi'], ['myexams', '<i class="ph ph-note-pencil" aria-hidden="true"></i>', 'Đề của tôi'], ['stats', '<i class="ph ph-chart-bar" aria-hidden="true"></i>', 'Thống kê']]
  },
  approver: {
    name: 'Trưởng bộ môn', icon: '<i class="ph ph-check-circle" aria-hidden="true"></i>', desc: 'Xem xét và duyệt đề',
    menu: [['home', '<i class="ph ph-squares-four" aria-hidden="true"></i>', 'Tổng quan'], ['mysubjects', '<i class="ph ph-books" aria-hidden="true"></i>', 'Môn phụ trách'], ['pending', '<i class="ph ph-hourglass-medium" aria-hidden="true"></i>', 'Đề chờ duyệt'], ['history', '<i class="ph ph-folder-open" aria-hidden="true"></i>', 'Lịch sử duyệt'], ['stats', '<i class="ph ph-chart-bar" aria-hidden="true"></i>', 'Thống kê']]
  },
  examiner: {
    name: 'Bộ khảo thí', icon: '<i class="ph ph-printer" aria-hidden="true"></i>', desc: 'Xuất đề Word, PDF',
    menu: [['home', '<i class="ph ph-squares-four" aria-hidden="true"></i>', 'Tổng quan'], ['approved', '<i class="ph ph-check-circle" aria-hidden="true"></i>', 'Đề đã duyệt'], ['exports', '<i class="ph ph-clock-counter-clockwise" aria-hidden="true"></i>', 'Lịch sử xuất'], ['stats', '<i class="ph ph-chart-bar" aria-hidden="true"></i>', 'Thống kê']]
  }
};

/* khóa màn hình -> [tiêu đề, mô tả phụ] hiện ở thanh trên cùng */
export const TITLES = {
  home: ['Tổng quan', 'Chào mừng bạn đến với hệ thống quản lý đề thi'],
  users: ['Quản lý tài khoản', 'Thêm, sửa, khóa và mở khóa tài khoản'],
  subjects: ['Môn học', 'Danh sách môn học trong hệ thống'],
  assign: ['Phân công môn', 'Người dùng chỉ thấy dữ liệu của môn được phân công'],
  exports: ['Lịch sử xuất', 'Các lần xuất file đề thi và đáp án'],
  mysubjects: ['Môn phụ trách', 'Các môn bạn được quản trị viên phân công'],
  chapters: ['Chương', 'Chương của các môn bạn được phân công'],
  questions: ['Ngân hàng câu hỏi', 'Lọc theo môn, độ khó và loại câu hỏi'],
  create: ['Tạo đề thi', 'Lập ma trận đề theo chương, loại và độ khó'],
  myexams: ['Đề của tôi', 'Theo dõi trạng thái và gửi duyệt'],
  pending: ['Đề chờ duyệt', 'Xem xét từng đề rồi duyệt hoặc từ chối'],
  history: ['Lịch sử duyệt', 'Các đề đã được xử lý'],
  approved: ['Đề đã duyệt', 'Chọn đề để xuất Word hoặc PDF'],
  stats: ['Thống kê', 'Số liệu câu hỏi và đề thi']
};
