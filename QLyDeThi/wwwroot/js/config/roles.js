/* config/roles.js - vai trò, menu theo vai trò, tiêu đề từng màn hình.
   Thêm/bớt một mục menu: sửa ở đây, rồi đăng ký màn hình tương ứng trong views/registry.js.
   Menu chỉ gồm những mục mà máy chủ .NET hiện có API để làm. */

/* Giá trị cột VaiTro trong CSDL  ->  khóa vai trò của giao diện */
export const ROLE_MAP = { QuanTriVien: 'admin', GiaoVien: 'teacher', TruongBoMon: 'approver', BoKhaoThi: 'examiner' };
export const ROLE_REV = { admin: 'QuanTriVien', teacher: 'GiaoVien', approver: 'TruongBoMon', examiner: 'BoKhaoThi' };

/* menu: [khóa màn hình, biểu tượng, nhãn] */
export const ROLES = {
  admin: {
    name: 'Quản trị viên', icon: '🛡️', desc: 'Tài khoản, môn học, phân công',
    menu: [['home', '▦', 'Tổng quan'], ['users', '👥', 'Quản lý tài khoản'], ['subjects', '📚', 'Môn học'], ['assign', '🔗', 'Phân công môn']]
  },
  teacher: {
    name: 'Giáo viên', icon: '✏️', desc: 'Soạn câu hỏi, tạo đề thi',
    menu: [['home', '▦', 'Tổng quan'], ['mysubjects', '📚', 'Môn phụ trách'], ['chapters', '📑', 'Chương'], ['questions', '❓', 'Ngân hàng câu hỏi'], ['create', '🧩', 'Tạo đề thi'], ['myexams', '📝', 'Đề của tôi'], ['stats', '📊', 'Thống kê']]
  },
  approver: {
    name: 'Trưởng bộ môn', icon: '✅', desc: 'Xem xét và duyệt đề',
    menu: [['home', '▦', 'Tổng quan'], ['mysubjects', '📚', 'Môn phụ trách'], ['pending', '⏳', 'Đề chờ duyệt'], ['history', '🗂️', 'Lịch sử duyệt'], ['stats', '📊', 'Thống kê']]
  },
  examiner: {
    name: 'Bộ khảo thí', icon: '🖨️', desc: 'Xuất đề Word, PDF',
    menu: [['home', '▦', 'Tổng quan'], ['approved', '✅', 'Đề đã duyệt'], ['exports', '🕘', 'Lịch sử xuất'], ['stats', '📊', 'Thống kê']]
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
